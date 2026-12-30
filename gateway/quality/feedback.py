"""Bind explicit review judgments to one encoded candidate."""

import hashlib
import json
import math
from pathlib import Path

from shared.media_paths import MediaResolutionError, resolve_candidate_media
from shared.render_inputs import read, write_json

from .history import DB, digest, entries, save
from .learning import FINDINGS, in_scope

FEEDBACK = "sie-feedback.json"
DOMAINS = {
    "dictionary": ("Wrong phrase match", "Missing phrase mapping"),
    "tokenizer": ("Wrong script beat", "Wrong prop match", "Missing prop match"),
    "library": ("Missing reusable prop", "Reusable prop renders incorrectly"),
    "engine": ("Renderer behavior",),
    "floor": ("Repeatable quality practice",),
}


def identity(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def candidate(folder):
    report = read(folder / "quality-report.json")
    manifest = read(folder / "refining-pass.json")
    try:
        resolved = resolve_candidate_media(folder, expected_sha256=manifest.get("sha256"))
    except MediaResolutionError as exc:
        raise ValueError(f"SIE needs the exact candidate and matching quality and refining reports: {exc}") from exc
    sha = resolved.sha256
    if report.get("sha256") != sha or manifest.get("sha256") != sha:
        raise ValueError("SIE needs the exact candidate and matching quality and refining reports")
    if report.get("status") != "candidate" or not in_scope(report, None, None) or not report.get("story_sha256"):
        raise ValueError("SIE feedback requires a successful build with a known engine, format and story")
    return report, manifest


def checks(report):
    result = {}
    duration = report.get("technical", {}).get("duration")
    for finding in report.get("findings") or []:
        code = finding["code"]
        area, instruction, _ = FINDINGS.get(code, ("gateway", "Inspect this diagnostic in the exact candidate.", ""))
        at = finding.get("at")
        if type(at) not in (int, float) or not math.isfinite(at) or at < 0 or (duration and at >= duration):
            at = None
        row = {"code": code, "area": area, "level": finding["level"], "shot": finding.get("shot"),
               "at": at, "source": finding.get("evidence"), "check": instruction}
        result.setdefault(identity(row)[:16], row)
    return [{"id": key, **row} for key, row in result.items()]


def template(folder, report=None, *, require_approval=False):
    if report is None:
        report, _ = candidate(folder)
    path = folder / FEEDBACK
    if not path.exists():
        write_json(path, {
            "sha256": report["sha256"],
            **({"approval_required": True, "engine": report["engine"],
                "format": report["format"], "story_sha256": report["story_sha256"],
                **{key: report[key] for key in ("story_family_id", "revision_id") if key in report}}
               if require_approval else {}),
            "findings": [
                {"id": row["id"], "code": row["code"], "shot": row["shot"], "at": row["at"],
                 "verdict": "unresolved", "observation": ""} for row in checks(report)],
            "additional_checks": [],
        })
    return path


def review_state(folder, sha):
    review = read(folder / "review.json")
    if (review.get("sha256") != sha or review.get("full_playback_with_audio") is not True
            or review.get("decision") not in {"pass", "fail", "reject"}
            or not str(review.get("reviewer", "")).strip()):
        raise ValueError("Record full playback with sound and a pass or fail verdict in review.json")
    return review


def observation(row):
    text = row.get("observation")
    if not isinstance(text, str) or len(text.strip()) < 12:
        raise ValueError("Each resolved check needs a concrete observation")
    return text.strip()


def timestamp(at, duration):
    if type(at) not in (int, float) or not math.isfinite(at) or not 0 <= at < duration:
        raise ValueError("Each resolved check needs a timestamp inside the encode")
    return at


def record(folder, db=DB, *, approval=None):
    report, manifest = candidate(folder)
    sha = report["sha256"]
    for name in ("sie-guidance.json", "quality-trace.json"):
        path = folder / name
        if path.exists() and read(path).get("sha256") != sha:
            raise ValueError(f"{name} belongs to a different candidate")
    critique = folder / "critique.md"
    if critique.exists() and sha not in critique.read_text(encoding="utf-8-sig"):
        raise ValueError("Critique lacks the candidate SHA-256")
    review = review_state(folder, sha)
    staged_bytes = (folder / FEEDBACK).read_bytes()
    feedback = json.loads(staged_bytes)
    if feedback.get("sha256") != sha:
        raise ValueError("Feedback SHA-256 differs from the exact candidate")
    if any(key in feedback and feedback[key] != report.get(key)
           for key in ("engine", "format", "story_sha256", "story_family_id", "revision_id")):
        raise ValueError("Feedback scope or revision differs from packet")
    if approval is None and feedback.get("approval_required") is True:
        raise ValueError("Staged feedback requires user approval through sie approve")
    if approval is not None:
        if approval != (sha, hashlib.sha256(staged_bytes).hexdigest()):
            raise ValueError("Approved video or staged feedback changed; ask for approval again")
        if review["decision"] != "pass" or report.get("render_profile") != "production":
            raise ValueError("User approval requires a passed review of a production encode")
    duration = manifest["technical"]["duration"]
    known = {check["id"]: check for check in checks(report)}
    rows, seen = [], set()
    verdicts = {"confirmed", "dismissed", "unresolved"}
    for item in feedback["findings"]:
        key, verdict = item["id"], item["verdict"]
        if key not in known or key in seen or verdict not in verdicts:
            raise ValueError("Use the generated finding IDs once with a supported verdict")
        seen.add(key)
        if verdict == "unresolved":
            continue
        row = known[key]
        rows.append({**row, "verdict": verdict, "observation": observation(item),
                     "at": timestamp(item.get("at") if item.get("at") is not None else row["at"], duration)})
    manual = []
    beats = report.get("script_beats", [])
    for item in feedback["additional_checks"]:
        area, code, verdict = item["area"], item["issue"], item["verdict"]
        if code not in DOMAINS.get(area, ()) or verdict not in verdicts:
            raise ValueError("Choose a supported additional check and verdict")
        if verdict == "unresolved":
            continue
        beat_number = item.get("beat")
        phrase = item.get("phrase")
        practice = item.get("practice")
        subject = item.get("subject")
        if phrase is not None and not isinstance(phrase, str):
            raise ValueError("A script phrase must be text")
        if area == "floor" and (not isinstance(practice, str) or len(practice.strip()) < 8):
            raise ValueError("A floor check needs the specific repeatable practice being evaluated")
        if area in {"library", "engine"} and (not isinstance(subject, str) or not subject.strip()):
            raise ValueError("Identify the prop or renderer behavior that was checked")
        if area in {"dictionary", "tokenizer"} and (
            type(beat_number) is not int or not 1 <= beat_number <= len(beats)
            or not isinstance(phrase, str) or not phrase.strip()
            or phrase.casefold() not in beats[beat_number - 1]["text"].casefold()
        ):
            raise ValueError("Tokenizer feedback needs an exact phrase from its recorded script beat")
        manual.append({"area": area, "issue": code, "verdict": verdict,
                       "beat": beat_number, "phrase": phrase, "practice": practice if area == "floor" else None,
                       "subject": subject if area in {"library", "engine"} else None,
                       "tokenizer_evidence": beats[beat_number - 1] if area in {"dictionary", "tokenizer"} else None,
                       "at": timestamp(item.get("at"), duration),
                       "observation": observation(item)})
    if not rows and not manual:
        if approval is not None:
            return {"status": "no_resolved_checks", "resolved_checks": 0, "additional_checks": 0,
                    "model_eligible": False}
        raise ValueError("Resolve at least one check before recording feedback")
    payload = {
        **{key: report[key] for key in ("version", "engine", "format", "project", "story_sha256")},
        **{key: report[key] for key in ("story_family_id", "revision_id", "fixture") if key in report},
        "sha256": sha, "delivery": Path(manifest["target"]).name.casefold(),
        "candidate": str(folder / "candidate.mp4"), "draft": report.get("render_profile") != "production",
        "reviewer": review["reviewer"], "decision": review["decision"], "review_sha256": digest(folder / "review.json"),
        "findings": rows, "additional_checks": manual,
    }
    prior = next((row for row in latest(entries(db, read_only=True)) if row["media"] == sha), None)
    if prior and prior["payload"] == payload:
        return {"status": "already_recorded", "event": prior["id"], "resolved_checks": len(rows),
                "additional_checks": len(manual), "model_eligible": not payload["draft"]}
    event_id = f"sie-feedback:{sha}:{identity([prior and prior['id'], payload])}"
    saved = save("sie_feedback", payload, media=sha, event_id=event_id, db=db)
    return {"status": "recorded" if saved else "already_recorded", "event": event_id,
            "resolved_checks": len(rows), "additional_checks": len(manual),
            "model_eligible": not payload["draft"]}


def latest(rows):
    """Use the newest recorded review per exact candidate."""
    by_candidate = {}
    for row in rows:
        if row["kind"] == "sie_feedback":
            by_candidate.setdefault(row["media"], row)
    return list(by_candidate.values())
