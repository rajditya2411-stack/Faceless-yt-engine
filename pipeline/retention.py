"""Rolling 5-project retention across active engines, ARCHIVE.md logging, and scratch MP4 cleanup."""
from __future__ import annotations

import datetime as dt
import json
import re
import shutil
from pathlib import Path

from shared.render_inputs import digest, read, write_json

ROOT = Path(__file__).resolve().parents[1]
ENGINES = ("minimalism", "neubrutalism", "echo")
ROTATED_ENGINES = ("minimalism", "neubrutalism", "echo", "roblox", "clipping")
FIXTURES = {"demo", "library-showcase", "fluid-link", "cypher-showcase", "cypher-foundation", "cypher-evidence", "three", "shared", "assets", "core", "scripts"}
ARCHIVE = ROOT / "pipeline/source-retention-archive.json"
LEDGER = ROOT / "pipeline/source-retention.json"
RETAIN_COUNT = 5
SOURCE_SUFFIXES = {".js", ".mjs", ".cjs", ".ts", ".jsx", ".tsx", ".css", ".html", ".py"}


def engine_root(engine: str) -> Path:
    if engine == "roblox":
        return ROOT / "character-engine" / "roblox"
    return ROOT / f"{engine}-engine"


def engine_archive_md(engine: str) -> Path:
    return engine_root(engine) / "ARCHIVE.md"


def cleanup_scratch_mp4s(packet_folder: Path) -> list[str]:
    """Remove intermediate video_raw.mp4 and any stray .mp4 inside an engine packet folder."""
    removed = []
    if not packet_folder.is_dir():
        return removed
    for mp4 in sorted(packet_folder.rglob("*.mp4")):
        try:
            mp4.unlink()
            removed.append(mp4.relative_to(ROOT).as_posix() if mp4.is_relative_to(ROOT) else str(mp4))
        except OSError:
            pass
    return removed


def source_inventory(project):
    """List authored code, keeping scripts, media and Gateway packets as evidence."""
    if project.resolve() != project or not project.is_relative_to(ROOT):
        raise ValueError(f"Unexpected project path {project}")
    evidence_dirs = {"data", "production", "renders", "stills", "__pycache__"}
    files = {}
    for path in sorted(project.rglob("*")):
        if path.relative_to(project).parts[0] in evidence_dirs:
            continue
        if path.is_file() and path.suffix.lower() in SOURCE_SUFFIXES:
            if path.resolve() != path:
                raise ValueError(f"Linked source path {path}")
            files[path.relative_to(project).as_posix()] = digest(path)
    return files


def summarize_project(engine: str, project: Path, *, packet_folder: Path | None = None, target: Path | None = None, status: str = "archived") -> str:
    """Build a compact ~8-line Markdown archive block for <engine>/ARCHIVE.md before retiring a project."""
    title = project.name
    hook = ""
    words_n = 0
    voice = ""
    speed = ""
    lines_n = 0
    script_path = project / "script.json"
    if script_path.is_file():
        try:
            sc = json.loads(script_path.read_text(encoding="utf-8-sig"))
            title = sc.get("title") or title
            lines = sc.get("lines") or []
            lines_n = len(lines)
            if lines:
                first = lines[0]
                hook = (first.get("text", "") if isinstance(first, dict) else str(first)).strip()
            words_n = sum(len((l.get("text", "") if isinstance(l, dict) else str(l)).split()) for l in lines)
            voice = str(sc.get("voice") or "")
            speed = str(sc.get("speed") or "1.0")
        except (OSError, ValueError):
            pass
    dur = ""
    sha = ""
    scores_str = ""
    findings_str = ""
    if packet_folder is None:
        qrs = sorted(project.glob("renders/gateway/render-*/quality-report.json"), key=lambda p: p.stat().st_mtime)
        if qrs:
            packet_folder = qrs[-1].parent
    if packet_folder is not None and (packet_folder / "quality-report.json").is_file():
        try:
            qr = json.loads((packet_folder / "quality-report.json").read_text(encoding="utf-8-sig"))
            dval = (qr.get("technical") or {}).get("duration") or qr.get("duration")
            dur = f"{float(dval):.2f}s" if dval else ""
            sha = (qr.get("sha256") or "")[:12]
            sc_map = {k: v.get("value") for k, v in (qr.get("scores") or {}).items() if isinstance(v, dict) and v.get("value") is not None}
            if sc_map:
                scores_str = ", ".join(f"{k}:{v}" for k, v in sc_map.items())
            f_codes = [f.get("code") for f in qr.get("findings") or [] if isinstance(f, dict) and f.get("code")]
            findings_str = ", ".join(sorted(set(f_codes))) if f_codes else "none"
        except (OSError, ValueError, TypeError):
            pass
    lesson = ""
    lp = project / "production" / "learning.md"
    if lp.is_file():
        try:
            body = [ln.strip() for ln in lp.read_text(encoding="utf-8-sig").splitlines() if ln.strip() and not ln.strip().startswith("#")]
            lesson = (body[0][:180] + "…") if body and len(body[0]) > 180 else (body[0] if body else "")
        except OSError:
            pass
    date = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
    out_str = target.relative_to(ROOT).as_posix() if (target and target.is_relative_to(ROOT)) else (str(target) if target else "—")
    meta_bits = [b for b in [f"{lines_n} lines / {words_n}w" if words_n else "", dur, f"voice:{voice} ({speed}x)" if voice else "", f"sha:{sha}" if sha else ""] if b]
    rows = [
        f"## `{project.name}` — {title} ({date}, `{status}`)",
        f"- **Meta:** {' · '.join(meta_bits) if meta_bits else '—'} | **Output:** `{out_str}`",
    ]
    if hook:
        rows.append(f"- **Hook:** {hook}")
    if scores_str or findings_str:
        rows.append(f"- **SIE:** {scores_str or 'unscored'} | **Findings:** {findings_str or '—'}")
    if lesson:
        rows.append(f"- **Lesson:** {lesson}")
    rows.append("")
    return "\n".join(rows)


def append_archive_entry(engine: str, project: Path, *, packet_folder: Path | None = None, target: Path | None = None, status: str = "archived") -> Path:
    md_path = engine_archive_md(engine)
    md_path.parent.mkdir(parents=True, exist_ok=True)
    header = (
        f"# {engine.upper()} — Retired Episodes Archive\n\n"
        f"Compact log of projects rotated out of the rolling `{RETAIN_COUNT}`-project window. "
        "Permanent numeric/review history also lives in `gateway/quality/history.sqlite3`.\n\n"
    )
    existing = md_path.read_text(encoding="utf-8") if md_path.is_file() else header
    if f"## `{project.name}` " in existing:
        return md_path
    block = summarize_project(engine, project, packet_folder=packet_folder, target=target, status=status)
    md_path.write_text(existing.rstrip() + "\n\n" + block, encoding="utf-8")
    return md_path


def remove_sources(project, files):
    """Validate the entire source list before unlinking individual files."""
    if project.resolve() != project or not project.is_relative_to(ROOT):
        raise ValueError(f"Unexpected project path {project}")
    paths = []
    for name, expected in files.items():
        path = project / name
        if path.resolve() != path or not path.is_relative_to(project):
            raise ValueError(f"Unexpected source path {path}")
        if path.exists():
            if not path.is_file() or digest(path) != expected:
                raise ValueError(f"Source changed since inventory: {path}")
            paths.append(path)
    for path in paths:
        path.unlink()


def project_path(name):
    path = ROOT / name
    allowed_parents = {engine_root(e) for e in (*ENGINES, "roblox", "clipping")}
    if path.resolve() != path or path.parent not in allowed_parents or path.name in FIXTURES:
        raise ValueError(f"Invalid production project {name}")
    return path


def _engine_of(project: Path) -> str:
    if project.parent == ROOT / "character-engine" / "roblox":
        return "roblox"
    return project.parent.name.removesuffix("-engine")


def record_build(project, candidate, target, *, delete_retired_folder: bool = False):
    """Enforce rolling RETAIN_COUNT=5 per engine and log retired projects into ARCHIVE.md."""
    engine = _engine_of(project)
    origin = project.relative_to(ROOT).as_posix()
    if project.name in FIXTURES or engine not in ROTATED_ENGINES:
        return []
    project_path(origin)
    ledger = read(LEDGER) if LEDGER.is_file() else {"kept": [], "retiring": []}
    ledger.setdefault("kept", [])
    ledger.setdefault("retiring", [])
    for item in ledger["retiring"]:
        rp = project_path(item["project"])
        if rp.exists():
            if delete_retired_folder:
                shutil.rmtree(rp)
            else:
                remove_sources(rp, item.get("sources", {}))
    ledger["retiring"] = []

    prefix = re.match(r"^(\d+)[-_]", target.stem)
    video = str(int(prefix[1])) if prefix else target.relative_to(ROOT).as_posix().casefold()
    record = {"engine": engine, "video": video, "project": origin, "candidate": candidate.relative_to(ROOT).as_posix() if candidate.is_relative_to(ROOT) else str(candidate)}

    # Scope retention per engine so 5 active projects stay in EACH engine independently.
    same_engine = [row for row in ledger["kept"] if row.get("engine") == engine or (not row.get("engine") and row["project"].startswith(f"{engine}-engine/"))]
    other_engines = [row for row in ledger["kept"] if row not in same_engine]

    same_video = next((row for row in same_engine if row["video"] == video), None)
    replaced = []
    if same_video:
        if same_video["project"] != origin:
            replaced.append(same_video)
        same_engine[same_engine.index(same_video)] = record
    else:
        same_engine.append(record)

    retiring = replaced + same_engine[:-RETAIN_COUNT]
    kept_engine = same_engine[-RETAIN_COUNT:]
    ledger["kept"] = other_engines + kept_engine

    for item in retiring:
        rp = project_path(item["project"])
        if rp.exists():
            append_archive_entry(engine, rp, target=None, status="rotated")
            item["sources"] = source_inventory(rp)
        else:
            item["sources"] = {}
    if retiring:
        archive = read(ARCHIVE) if ARCHIVE.is_file() else []
        seen = {(row.get("project"), row.get("candidate")) for row in archive}
        for item in retiring:
            key = (item.get("project"), item.get("candidate"))
            if key not in seen:
                archive.append(item)
                seen.add(key)
        write_json(ARCHIVE, archive)
    ledger["retiring"] = retiring
    write_json(LEDGER, ledger)
    for item in retiring:
        rp = project_path(item["project"])
        if rp.exists():
            if delete_retired_folder:
                shutil.rmtree(rp)
            else:
                remove_sources(rp, item["sources"])
    ledger["retiring"] = []
    write_json(LEDGER, ledger)
    return [item["project"] for item in retiring]
