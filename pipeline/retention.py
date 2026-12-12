"""Rotate authored production source while retaining review and delivery evidence."""

import json
import re
from pathlib import Path

from shared.render_inputs import digest, read, write_json

ROOT = Path(__file__).resolve().parents[1]
ENGINES = ("minimalism", "neubrutalism", "echo")
ROTATED_ENGINES = ("minimalism", "neubrutalism")
FIXTURES = {"demo", "library-showcase"}
ARCHIVE = ROOT / "pipeline/source-retention-archive.json"
LEDGER = ROOT / "pipeline/source-retention.json"
RETAIN_COUNT = 8
SOURCE_SUFFIXES = {".js", ".mjs", ".cjs", ".ts", ".jsx", ".tsx", ".css", ".html", ".py"}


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
    if (path.resolve() != path or path.parent not in {ROOT / f"{e}-engine" for e in ENGINES}
            or path.name in FIXTURES | {"core", "scripts", "assets"}):
        raise ValueError(f"Invalid production project {name}")
    return path


def record_build(project, candidate, target):
    """Call after a successful non-draft build, while holding the production lock."""
    origin = project.relative_to(ROOT).as_posix()
    if project.name in FIXTURES or project.parent.name not in {f"{e}-engine" for e in ROTATED_ENGINES}:
        return []
    project_path(origin)
    ledger = read(LEDGER)
    for item in ledger["retiring"]:
        remove_sources(project_path(item["project"]), item["sources"])
    ledger["retiring"] = []
    order = ledger["kept"]
    prefix = re.match(r"^(\d+)[-_]", target.stem)
    video = str(int(prefix[1])) if prefix else target.relative_to(ROOT).as_posix().casefold()
    record = {"video": video, "project": origin, "candidate": candidate.relative_to(ROOT).as_posix()}
    if any(row["project"] == origin and row["video"] != video for row in order):
        raise ValueError("Use the same delivery ID when building a revision of a retained project")
    same_video = next((row for row in order if row["video"] == video), None)
    replaced = []
    if same_video:
        if same_video["project"] != origin:
            replaced.append(same_video)
        order[order.index(same_video)] = record
    else:
        order.append(record)
    retiring, ledger["kept"] = replaced + order[:-RETAIN_COUNT], order[-RETAIN_COUNT:]
    for item in retiring:
        path = project_path(item["project"])
        files = source_inventory(path)
        item["sources"] = files
        story = path / "story.js"
        if story.is_file():
            code = story.read_text(encoding="utf-8")
            shots = re.findall(r"""\bid\s*:\s*['"](S\d+[\w-]*)['"]""", code)
            entities = re.findall(r"""\bregisterEntity\(\s*['"]([\w-]+)['"]""", code)
        else:
            shots, entities = [], []
        item["code_inventory"] = {"shot_ids": shots, "local_entities": entities}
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
        remove_sources(project_path(item["project"]), item["sources"])
    ledger["retiring"] = []
    write_json(LEDGER, ledger)
    return [item["project"] for item in retiring]
