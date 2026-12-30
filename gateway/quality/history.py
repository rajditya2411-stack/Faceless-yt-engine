"""Append-only local quality history and versioned, advisory comparisons."""
import hashlib
import json
import math
import os
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

from .schema import DIMENSIONS, VERSION

ROOT = Path(__file__).resolve().parents[2]
DB = Path(os.environ.get("FACELESS_QUALITY_DB", ROOT / "gateway/quality/history.sqlite3")).resolve()
COMPARISON_VERSION = "comparison-v1"


def now():
    return datetime.now(timezone.utc).isoformat()


def digest(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def project_metadata(project):
    script_path = project / "script.json"
    script = json.loads(script_path.read_text(encoding="utf-8-sig")) if script_path.is_file() else {}
    narration = project / "data/narration.wav"
    lines_path = project / "data/lines.json"
    clock = json.loads(lines_path.read_text(encoding="utf-8-sig")) if lines_path.is_file() else {}
    lines = clock.get("lines", [])
    script_lines = [line if isinstance(line, str) else line.get("text") for line in script.get("lines", [])]
    story_hash = (hashlib.sha256(json.dumps(script_lines, ensure_ascii=False).encode()).hexdigest()
                  if script_lines and all(isinstance(line, str) and line.strip() for line in script_lines) else None)
    quality = script.get("quality") or {}
    fmt = quality.get("format", "unknown")
    timing = {name: digest(project / "data" / name) for name in ("lines.json", "words.json")
              if (project / "data" / name).is_file()}
    inputs = {name: digest(project / name) for name in ("script.json", "story.js", "index.html", "scene.js")
              if (project / name).is_file()}
    if not script_lines and fmt == "character-roblox-3d-v1":
        story_hash = inputs.get("scene.js")
    audio_hash = digest(narration) if narration.is_file() else None
    if fmt == "character-roblox-3d-v1" and script.get("audio"):
        track = (project / script["audio"]).resolve()
        if track.is_relative_to(project.resolve()) and track.is_file():
            inputs[script["audio"]] = digest(track)
    revision = hashlib.sha256(json.dumps([inputs, timing, audio_hash], sort_keys=True).encode()).hexdigest()
    return {"revision_id": quality.get("revision_id") or revision,
            **({"story_family_id": quality["story_family_id"]} if "story_family_id" in quality else {}),
            "fixture": quality.get("fixture", False), "engine": project.parent.name.removesuffix("-engine"), "project": project.name,
            "title": script.get("title", project.name), "format": fmt,
            "refinement_enabled": quality.get("refine") if isinstance(quality.get("refine"), bool) else None,
            "origin": str(project), "narration_sha256": audio_hash,
            "story_sha256": story_hash,
            "timing_inputs": timing, "render_inputs": inputs,
            "hook_lead": lines[0]["start"] if lines else None,
            "loop_silence": (lines[0]["start"] + clock["duration"]
                             - lines[-1]["end"]) if lines else None}


def connect(db=DB):
    db.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(db, timeout=10)
    connection.row_factory = sqlite3.Row
    try:
        connection.execute("""CREATE TABLE IF NOT EXISTS events (
            seq INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, at TEXT NOT NULL,
            kind TEXT NOT NULL, media TEXT, payload TEXT NOT NULL)""")
        connection.execute("CREATE INDEX IF NOT EXISTS events_kind_time ON events(kind, at, seq)")
    except Exception:
        connection.close()
        raise
    return connection


def save(kind, payload, *, event_id=None, media=None, at=None, db=DB):
    with closing(connect(db)) as connection, connection:
        row = connection.execute(
            "INSERT OR IGNORE INTO events(id,at,kind,media,payload) VALUES(?,?,?,?,?)",
            (event_id or uuid.uuid4().hex, at or now(), kind, media,
             json.dumps(payload, ensure_ascii=False, allow_nan=False)))
        return bool(row.rowcount)


def entries(db=DB, limit=None, *, read_only=False):
    if read_only and not db.is_file():
        return []
    connection = (sqlite3.connect(db.resolve().as_uri() + "?mode=ro", uri=True, timeout=3)
                  if read_only else connect(db))
    with closing(connection):
        connection.row_factory = sqlite3.Row
        query = "SELECT * FROM events ORDER BY at DESC, seq DESC"
        rows = connection.execute(query + " LIMIT ?", (limit,)) if limit is not None else connection.execute(query)
        return [{**dict(row), "payload": json.loads(row["payload"])} for row in rows]


def compare(current, previous, *, same_story=False):
    current_scores = current.get("scores") or {}
    previous_scores = previous.get("scores") or {}
    current_scores = current_scores if isinstance(current_scores, dict) else {}
    previous_scores = previous_scores if isinstance(previous_scores, dict) else {}
    current_findings = current.get("findings")
    previous_findings = previous.get("findings")
    valid_findings = all(isinstance(items, list) and all(
        isinstance(f, dict) and isinstance(f.get("code"), str) and f.get("level") in ("review", "defect")
        and (f.get("shot") is None or isinstance(f["shot"], str))
        and (f.get("at") is None or type(f["at"]) in (int, float) and math.isfinite(f["at"]))
        for f in items) for items in (current_findings, previous_findings))
    identical_media = current.get("sha256") and current["sha256"] == previous.get("sha256")

    def metric_delta(key):
        a_result, b_result = current_scores.get(key, {}), previous_scores.get(key, {})
        if not all(isinstance(result, dict) and type(result.get("observations")) is int
                   and result["observations"] > 0 for result in (a_result, b_result)):
            return None
        if a_result.get("measure") != b_result.get("measure"):
            return None
        if key == "editing" or (same_story and (key == "motion" or
                key in {"graphics", "widgets"} and current.get("engine") in ("echo", "roblox"))):
            if a_result.get("coverage") != b_result.get("coverage"):
                return None
        a, b = a_result.get("value"), b_result.get("value")
        if any(type(number) not in (int, float) or not math.isfinite(number) or not 0 <= number <= 100
               for number in (a, b)):
            return None
        return 0.0 if identical_media else round(a-b, 2)

    same_version = current.get("version") == previous.get("version") == VERSION
    same_engine = current.get("engine") == previous.get("engine")
    same_format = current.get("format") not in (None, "unknown") and current.get("format") == previous.get("format")
    same_source = same_engine and all(current.get(key) and current.get(key) == previous.get(key)
                                     for key in ("story_sha256", "narration_sha256"))
    timing_differs = (current.get("timing_inputs") is not None or previous.get("timing_inputs") is not None) and (
        not current.get("timing_inputs") or current["timing_inputs"] != previous.get("timing_inputs"))
    deltas = {key: metric_delta(key) if same_version else None for key in DIMENSIONS}
    improved = [key for key, change in deltas.items() if change is not None and change >= 1]
    worse = [key for key, change in deltas.items() if change is not None and change <= -1]
    missing = [key for key, change in deltas.items() if change is None]
    def observations(scores, dimension):
        result = scores.get(dimension)
        value = result.get("observations") if isinstance(result, dict) else 0
        return value if type(value) is int and value > 0 else 0

    coverage_losses = [key for key in DIMENSIONS if observations(previous_scores, key)
                       > observations(current_scores, key)] if same_story else []
    blockers = [f["code"] for f in current_findings if f["level"] == "defect"] if valid_findings else []
    if not same_version:
        status = "version_mismatch"
    elif same_story and (not same_source or timing_differs):
        status = "different_story_or_narration"
    elif blockers or worse:
        status = "regression_or_defect"
    elif identical_media:
        status = "identical_media"
    elif not (same_source if same_story else same_engine and same_format):
        status = "context_only"
    elif not valid_findings or coverage_losses or len(missing) >= len(DIMENSIONS)-1:
        status = "insufficient_evidence"
    elif improved:
        status = "measured_proxy_improvement"
    else:
        status = "no_measured_improvement"
    def advisories(report):
        return {(f["code"], f.get("shot") or "", f.get("at")) for f in report["findings"]
                if f["level"] == "review"}

    before, after = (advisories(previous), advisories(current)) if valid_findings else (set(), set())
    def sorted_advisories(items):
        return [{"code": code, "shot": shot, "at": at}
                for code, shot, at in sorted(items, key=lambda item: (item[0], item[1], repr(item[2])))]

    return {"version": COMPARISON_VERSION, "status": status, "delta_points": deltas,
            "improved": improved, "regressed": worse, "unmeasured": missing,
            "reduced_observation_counts": coverage_losses, "defects": blockers,
            "previous_sha256": previous.get("sha256"), "previous_project": previous.get("project"),
            "basis": "same_story" if same_story else "prior_release",
            "advisories_added": sorted_advisories(after - before),
            "advisories_cleared": sorted_advisories(before - after)}


def baselines(report, db=DB, before=None):
    candidates = [row for row in entries(db) if row["kind"] in {"released", "legacy"}
                  and (row["at"] < before if before is not None else row["media"] != report.get("sha256"))]
    # Exact gateway receipts are preferred to imported files, whose order is approximate.
    candidates.sort(key=lambda row: row["kind"] == "released", reverse=True)
    def summarize(row):
        if not row:
            return None
        return {"event": row["id"], "baseline_kind": row["kind"], "at": row["at"],
                **compare(report, row["payload"])}
    comparable = next((row for row in candidates if report.get("format") not in (None, "unknown")
                       and all(row["payload"].get(key) == report.get(key) for key in ("engine", "format"))), None)
    engine_only = next((row for row in candidates if row["payload"].get("engine") == report.get("engine")), None)
    return {"last_release": summarize(next(iter(candidates), None)),
            "last_comparable": summarize(comparable),
            "same_engine_context": summarize(engine_only) if comparable is None else None}
