"""Validate local screenshot evidence manifests and verify SHA-256 digests offline."""
from __future__ import annotations

import hashlib
import json
import math
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

REQUIRED_ENTRY_FIELDS = (
    "url",
    "captured_at",
    "sha256",
    "crop_rect",
    "source_dims",
    "shot",
    "purpose",
    "redactions",
)

_SHA256_RE = re.compile(r"^[0-9a-fA-F]{64}$")
_ALLOWED_URL_SCHEMES = ("http", "https", "file")
_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif"}


class EvidenceIntakeError(ValueError):
    """Raised when an evidence manifest or its local screenshot files fail validation."""


def sha256_file(path: Path) -> str:
    """Compute the lowercase hex SHA-256 digest of a local file."""
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def _read_json_no_bom(path: Path):
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raise EvidenceIntakeError(f"UTF-8 BOM is not allowed in {path}")
    try:
        return json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise EvidenceIntakeError(f"Invalid JSON in {path}: {exc}") from exc


def _is_finite_number(value) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def _parse_dims(raw, label: str) -> tuple[float, float]:
    if isinstance(raw, dict):
        w = raw.get("w", raw.get("width"))
        h = raw.get("h", raw.get("height"))
    elif isinstance(raw, (list, tuple)) and len(raw) == 2:
        w, h = raw[0], raw[1]
    else:
        raise EvidenceIntakeError(f"{label} must be {{w, h}} or [w, h], got {raw!r}")
    if not (_is_finite_number(w) and _is_finite_number(h)) or w <= 0 or h <= 0:
        raise EvidenceIntakeError(f"{label} must have positive finite dimensions, got {raw!r}")
    return float(w), float(h)


def _parse_rect(raw, label: str) -> tuple[float, float, float, float]:
    if isinstance(raw, dict):
        x, y, w, h = raw.get("x"), raw.get("y"), raw.get("w", raw.get("width")), raw.get("h", raw.get("height"))
    elif isinstance(raw, (list, tuple)) and len(raw) == 4:
        x, y, w, h = raw
    else:
        raise EvidenceIntakeError(f"{label} must be {{x, y, w, h}} or [x, y, w, h], got {raw!r}")
    if not all(_is_finite_number(v) for v in (x, y, w, h)):
        raise EvidenceIntakeError(f"{label} coordinates must be finite numbers, got {raw!r}")
    if x < 0 or y < 0 or w <= 0 or h <= 0:
        raise EvidenceIntakeError(f"{label} must have x>=0, y>=0, w>0, h>0, got {raw!r}")
    return float(x), float(y), float(w), float(h)


def _validate_url(url: object, idx: int) -> str:
    if not isinstance(url, str) or not url.strip():
        raise EvidenceIntakeError(f"Entry {idx}: 'url' must be a non-empty string")
    parsed = urlparse(url.strip())
    if parsed.scheme.lower() not in _ALLOWED_URL_SCHEMES:
        raise EvidenceIntakeError(
            f"Entry {idx}: 'url' scheme must be one of {_ALLOWED_URL_SCHEMES}, got {parsed.scheme!r}"
        )
    if parsed.scheme.lower() in ("http", "https") and not parsed.netloc:
        raise EvidenceIntakeError(f"Entry {idx}: 'url' missing host: {url!r}")
    return url.strip()


def _validate_captured_at(val: object, idx: int) -> str:
    if not isinstance(val, str) or not val.strip():
        raise EvidenceIntakeError(f"Entry {idx}: 'captured_at' must be a non-empty ISO-8601 string")
    text = val.strip()
    try:
        datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError as exc:
        raise EvidenceIntakeError(f"Entry {idx}: 'captured_at' is not valid ISO-8601: {val!r}") from exc
    return text


def _resolve_evidence_file(evidence_dir: Path, entry: dict, idx: int) -> Path:
    rel = entry.get("file") or entry.get("path")
    if not isinstance(rel, str) or not rel.strip():
        raise EvidenceIntakeError(f"Entry {idx}: missing local 'file' (or 'path') reference")
    rel_path = Path(rel.strip())
    if rel_path.is_absolute():
        raise EvidenceIntakeError(f"Entry {idx}: 'file' must be a relative path inside assets/evidence/, got {rel!r}")
    resolved_dir = evidence_dir.resolve()
    resolved_file = (resolved_dir / rel_path).resolve()
    if not resolved_file.is_relative_to(resolved_dir):
        raise EvidenceIntakeError(f"Entry {idx}: 'file' escapes assets/evidence/: {rel!r}")
    if not resolved_file.is_file():
        raise EvidenceIntakeError(f"Entry {idx}: local screenshot file not found: {resolved_file}")
    return resolved_file


def validate_entry(entry: object, idx: int, evidence_dir: Path) -> dict:
    """Validate a single manifest entry and verify its local file existence and SHA-256."""
    if not isinstance(entry, dict):
        raise EvidenceIntakeError(f"Entry {idx}: expected object, got {type(entry).__name__}")
    missing = [k for k in REQUIRED_ENTRY_FIELDS if k not in entry]
    if missing:
        raise EvidenceIntakeError(f"Entry {idx}: missing required fields: {', '.join(missing)}")

    _validate_url(entry["url"], idx)
    _validate_captured_at(entry["captured_at"], idx)

    sha = entry["sha256"]
    if not isinstance(sha, str) or not _SHA256_RE.match(sha.strip()):
        raise EvidenceIntakeError(f"Entry {idx}: 'sha256' must be a 64-char hex digest, got {sha!r}")
    expected_sha = sha.strip().lower()

    sw, sh = _parse_dims(entry["source_dims"], f"Entry {idx} source_dims")
    cx, cy, cw, ch = _parse_rect(entry["crop_rect"], f"Entry {idx} crop_rect")
    if cx + cw > sw + 1e-6 or cy + ch > sh + 1e-6:
        raise EvidenceIntakeError(
            f"Entry {idx}: crop_rect ({cx}, {cy}, {cw}, {ch}) exceeds source_dims ({sw}, {sh})"
        )

    for key in ("shot", "purpose"):
        if not isinstance(entry[key], str) or not entry[key].strip():
            raise EvidenceIntakeError(f"Entry {idx}: '{key}' must be a non-empty string")

    if not isinstance(entry["redactions"], list):
        raise EvidenceIntakeError(f"Entry {idx}: 'redactions' must be a list")

    local_file = _resolve_evidence_file(evidence_dir, entry, idx)
    actual_sha = sha256_file(local_file)
    if actual_sha != expected_sha:
        raise EvidenceIntakeError(
            f"Entry {idx}: sha256 mismatch for {local_file.name}: expected {expected_sha}, got {actual_sha}"
        )

    return {
        "file": str(local_file.relative_to(evidence_dir.resolve()).as_posix()),
        "resolved_path": str(local_file),
        "url": entry["url"].strip(),
        "captured_at": entry["captured_at"].strip(),
        "sha256": actual_sha,
        "crop_rect": {"x": cx, "y": cy, "w": cw, "h": ch},
        "source_dims": {"w": sw, "h": sh},
        "shot": entry["shot"].strip(),
        "purpose": entry["purpose"].strip(),
        "redactions": list(entry["redactions"]),
    }


def verify_evidence_manifest(project: str | Path, required: bool = False) -> dict:
    """Validate <project>/assets/evidence/manifest.json offline without any network requests."""
    proj = Path(project)
    evidence_dir = proj / "assets" / "evidence"
    manifest_path = evidence_dir / "manifest.json"

    if not manifest_path.is_file():
        if required:
            raise EvidenceIntakeError(f"Missing evidence manifest: {manifest_path}")
        if evidence_dir.is_dir():
            stray = [
                p.name for p in evidence_dir.rglob("*")
                if p.is_file() and p.suffix.lower() in _IMAGE_EXTS
            ]
            if stray:
                raise EvidenceIntakeError(
                    f"Evidence images found in {evidence_dir} without manifest.json: {', '.join(stray)}"
                )
        return {"present": False, "manifest_path": str(manifest_path), "entries": []}

    raw = _read_json_no_bom(manifest_path)
    if isinstance(raw, list):
        entries_raw = raw
    elif isinstance(raw, dict) and isinstance(raw.get("entries"), list):
        entries_raw = raw["entries"]
    else:
        raise EvidenceIntakeError(f"{manifest_path} must be a JSON array or an object with an 'entries' list")

    validated = [validate_entry(item, idx, evidence_dir) for idx, item in enumerate(entries_raw)]
    return {
        "present": True,
        "manifest_path": str(manifest_path),
        "entries": validated,
    }


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    if not args:
        print("Usage: python -m shared.evidence_intake <project_dir> [--required]", file=sys.stderr)
        return 2
    project = Path(args[0])
    required = "--required" in args[1:]
    result = verify_evidence_manifest(project, required=required)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
