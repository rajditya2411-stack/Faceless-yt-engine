"""Shared candidate-media resolution, permitted roots, and video inventory."""
from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALLOWED_MEDIA_ROOTS = ("trial vids", "echo vids", "dexon vids", "clipping vids", "roblox vids")
VIDEO_EXTENSIONS = frozenset({".mp4", ".mov", ".mkv", ".webm", ".avi", ".mts", ".ogv"})


class MediaResolutionError(ValueError):
    """Base error for candidate media resolution and path validation."""


class MissingMediaError(MediaResolutionError):
    """Raised when a packet's exact encoded media cannot be located."""


class HashMismatchError(MediaResolutionError):
    """Raised when a located media file does not match the packet SHA-256."""


class ForbiddenDestinationError(MediaResolutionError):
    """Raised when a target path escapes permitted roots or violates engine policy."""


@dataclass(frozen=True)
class MediaResolution:
    path: Path
    sha256: str
    source: str  # "explicit" | "stored_ref" | "legacy_adjacent" | "root_lookup"
    root: str | None = None


def file_sha256(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def _read_json_if_exists(path: Path) -> dict:
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def is_within_root(path: Path, root: Path) -> bool:
    try:
        path.resolve().relative_to(root.resolve())
        return True
    except ValueError:
        return False


def permitted_root_name(path: Path, *, repo_root: Path = ROOT) -> str | None:
    resolved = path.resolve()
    for name in ALLOWED_MEDIA_ROOTS:
        root_dir = (repo_root / name).resolve()
        if resolved.parent == root_dir or is_within_root(resolved, root_dir):
            return name
    return None


def validate_delivery_target(
    target: Path,
    *,
    engine: str | None = None,
    allow_trial: bool = True,
    repo_root: Path = ROOT,
) -> Path:
    """Validate an MP4 destination, including episode/job subfolders for clipping."""
    resolved = target.resolve()
    if resolved.suffix.lower() != ".mp4":
        raise ForbiddenDestinationError(f"Delivery target must be an .mp4 file: {target}")
    if engine == "clipping":
        root = (repo_root / "clipping vids").resolve()
        if resolved.parents[2:3] != (root,) or not is_within_root(root, repo_root):
            raise ForbiddenDestinationError("Expected clipping vids/<episode>/<job>/<reel>.mp4")
        return resolved
    allowed_parents = {
        "dexon vids": (repo_root / "dexon vids").resolve(),
        "echo vids": (repo_root / "echo vids").resolve(),
        "roblox vids": (repo_root / "roblox vids").resolve(),
        "trial vids": (repo_root / "trial vids").resolve(),
    }
    matched_name = None
    for name, parent in allowed_parents.items():
        if resolved.parent == parent:
            matched_name = name
            break
    if matched_name is None:
        raise ForbiddenDestinationError(
            f"Target {target} is outside permitted media roots ({', '.join(ALLOWED_MEDIA_ROOTS)})"
        )
    if matched_name == "trial vids" and not allow_trial:
        raise ForbiddenDestinationError("Trial staging folder is not an approved final delivery destination")
    if matched_name == "echo vids" and engine is not None and engine != "echo":
        raise ForbiddenDestinationError(f"Engine '{engine}' cannot deliver to 'echo vids'")
    if matched_name == "dexon vids" and engine is not None and engine != "minimalism":
        raise ForbiddenDestinationError(f"Engine '{engine}' cannot deliver to 'dexon vids'")
    if matched_name == "roblox vids" and engine is not None and engine != "roblox":
        raise ForbiddenDestinationError(f"Engine '{engine}' cannot deliver to 'roblox vids'")
    return resolved


def default_staging_path(
    engine: str,
    project_name: str,
    attempt_id: str,
    *,
    repo_root: Path = ROOT,
) -> Path:
    """Return a collision-safe persisted candidate path in trial vids."""
    safe_engine = "".join(c if c.isalnum() or c in "-_" else "-" for c in engine)
    safe_proj = "".join(c if c.isalnum() or c in "-_" else "-" for c in project_name)
    safe_attempt = "".join(c if c.isalnum() or c in "-_" else "-" for c in attempt_id)
    return (repo_root / "trial vids" / f"{safe_engine}--{safe_proj}--{safe_attempt}.mp4").resolve()


def _packet_sha256(folder: Path) -> str | None:
    for name in ("refining-pass.json", "review.json", "quality-report.json", "normal-review.json"):
        data = _read_json_if_exists(folder / name)
        for key in ("sha256", "candidate_sha256", "media_sha256"):
            val = data.get(key)
            if isinstance(val, str) and len(val) == 64:
                return val
    return None


def _stored_media_refs(folder: Path, *, repo_root: Path = ROOT) -> list[Path]:
    refs: list[Path] = []
    for name in ("refining-pass.json", "normal-review.json", "quality-report.json"):
        data = _read_json_if_exists(folder / name)
        for key in ("media_path", "candidate_path", "candidate"):
            val = data.get(key)
            if isinstance(val, str) and val.strip():
                p = Path(val)
                if not p.is_absolute():
                    p = (repo_root / p).resolve()
                else:
                    p = p.resolve()
                if p not in refs:
                    refs.append(p)
    return refs


def index_allowed_media(*, repo_root: Path = ROOT) -> dict[str, list[Path]]:
    """Index video files in permitted media roots by SHA-256 in deterministic precedence order."""
    by_hash: dict[str, list[Path]] = {}
    for root_name in ALLOWED_MEDIA_ROOTS:
        root_dir = repo_root / root_name
        if not root_dir.is_dir():
            continue
        files = sorted(
            (p for p in root_dir.rglob("*") if p.is_file() and p.suffix.lower() in VIDEO_EXTENSIONS),
            key=lambda p: p.relative_to(repo_root).as_posix().casefold(),
        )
        for path in files:
            by_hash.setdefault(file_sha256(path), []).append(path.resolve())
    return by_hash


def resolve_candidate_media(
    folder: Path,
    *,
    explicit_path: Path | None = None,
    expected_sha256: str | None = None,
    repo_root: Path = ROOT,
    media_index: dict[str, list[Path]] | None = None,
) -> MediaResolution:
    """Resolve the exact encoded media file belonging to a Gateway packet folder.

    Precedence:
    1. Explicit caller-provided path (must exist and match expected SHA-256).
    2. Stored media reference in packet metadata (must match expected SHA-256).
    3. Legacy adjacent ``folder / "candidate.mp4"`` (must match expected SHA-256).
    4. Verified SHA-256 lookup scoped to permitted media roots.
    """
    folder = folder.resolve()
    sha = expected_sha256 or _packet_sha256(folder)
    if not sha:
        raise MissingMediaError(f"Packet {folder} has no recorded SHA-256")

    if explicit_path is not None:
        cand = explicit_path.resolve()
        if not cand.is_file():
            raise MissingMediaError(f"Explicit media path does not exist: {cand}")
        actual = file_sha256(cand)
        if actual != sha:
            raise HashMismatchError(
                f"Explicit media {cand.name} has SHA-256 {actual[:12]}..., expected {sha[:12]}..."
            )
        return MediaResolution(path=cand, sha256=sha, source="explicit", root=permitted_root_name(cand, repo_root=repo_root))

    for ref in _stored_media_refs(folder, repo_root=repo_root):
        if ref.is_file():
            actual = file_sha256(ref)
            if actual != sha:
                raise HashMismatchError(
                    f"Stored media reference {ref} has SHA-256 {actual[:12]}..., expected {sha[:12]}..."
                )
            return MediaResolution(
                path=ref,
                sha256=sha,
                source="stored_ref",
                root=permitted_root_name(ref, repo_root=repo_root),
            )

    legacy = folder / "candidate.mp4"
    if legacy.is_file():
        actual = file_sha256(legacy)
        if actual != sha:
            raise HashMismatchError(
                f"Adjacent candidate.mp4 in {folder.name} has SHA-256 {actual[:12]}..., expected {sha[:12]}..."
            )
        return MediaResolution(path=legacy.resolve(), sha256=sha, source="legacy_adjacent", root=None)

    index = media_index if media_index is not None else index_allowed_media(repo_root=repo_root)
    matches = index.get(sha, [])
    if matches:
        chosen = matches[0]
        return MediaResolution(
            path=chosen,
            sha256=sha,
            source="root_lookup",
            root=permitted_root_name(chosen, repo_root=repo_root),
        )

    raise MissingMediaError(
        f"Exact candidate media ({sha[:12]}...) for packet {folder.name} is missing from packet and permitted roots"
    )


def inventory_videos(*, repo_root: Path = ROOT) -> dict:
    """Inventory all video files in the workspace without modifying anything."""
    allowed: dict[str, list[str]] = {name: [] for name in ALLOWED_MEDIA_ROOTS}
    outside: dict[str, list[str]] = {}
    for path in sorted(repo_root.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in VIDEO_EXTENSIONS:
            continue
        rel = path.relative_to(repo_root)
        top = rel.parts[0]
        rel_posix = rel.as_posix()
        if top in allowed:
            allowed[top].append(rel_posix)
        else:
            outside.setdefault(top, []).append(rel_posix)
    return {
        "allowed": allowed,
        "outside": outside,
        "allowed_counts": {k: len(v) for k, v in allowed.items()},
        "outside_counts": {k: len(v) for k, v in outside.items()},
    }
