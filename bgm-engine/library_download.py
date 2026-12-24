"""Download & deduplicate curated real BGM tracks into bgm-engine/library/.

Supports:
  - Direct HTTPS audio URLs (MP3/WAV/FLAC/OGG/M4A), verified via ffprobe
  - Exact deduplication by SHA-256 hash AND normalized (artist, title) slug
  - Persisting metadata + attribution in bgm-engine/library/manifest.json

Note: Audio files inside bgm-engine/library/ are gitignored (*.mp3/*.wav/etc.).
Only manifest.json (metadata + credits) is tracked in Git.
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

ENGINE_DIR = Path(__file__).resolve().parent
LIBRARY_DIR = ENGINE_DIR / "library"
MANIFEST_PATH = LIBRARY_DIR / "manifest.json"
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"


def slugify(text: str) -> str:
    s = (text or "").lower().strip()
    s = re.sub(r"\([^)]*\)|\[[^\]]*\]", "", s)
    s = re.sub(r"[^a-z0-9]+", "_", s)
    return re.sub(r"_+", "_", s).strip("_")


def load_manifest() -> dict[str, Any]:
    if not MANIFEST_PATH.is_file():
        return {"version": "bgm-library-v1", "tracks": []}
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def save_manifest(data: dict[str, Any]) -> None:
    LIBRARY_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def probe_duration(path: Path) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    try:
        res = subprocess.run(
            [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
            capture_output=True, text=True, check=True,
        )
        return round(float(res.stdout.strip()), 2)
    except Exception:
        return None


def download_track(
    *,
    track_id: str,
    title: str,
    artist: str,
    url: str,
    channels: list[str],
    mood: str,
    source: str,
    license_name: str,
    attribution: str = "",
    recommended_gain_db: float = -22.5,
    start_s: float = 0.0,
    from_short: str | None = None,
    notes: str = "",
) -> dict[str, Any]:
    manifest = load_manifest()
    tracks: list[dict[str, Any]] = manifest.setdefault("tracks", [])
    norm_key = (slugify(artist), slugify(title))

    # Dedupe check by ID or (artist, title)
    for existing in tracks:
        ekey = (slugify(existing.get("artist", "")), slugify(existing.get("title", "")))
        if existing.get("id") == track_id or ekey == norm_key:
            return {"status": "skipped_duplicate", "reason": f"matches {existing.get('id')}", "track": existing}

    ext = Path(urllib.parse.urlparse(url).path).suffix.lower() or ".mp3"
    if ext not in {".mp3", ".wav", ".flac", ".ogg", ".m4a"}:
        ext = ".mp3"

    folder = "shared" if ("dexon" in channels and "echo" in channels) else (channels[0] if channels else "shared")
    rel_path = f"{folder}/{track_id}{ext}"
    dest = LIBRARY_DIR / rel_path
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(ext + ".part")

    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    if len(data) < 40000:
        raise ValueError(f"Downloaded file too small ({len(data)} bytes) for {title} — likely HTML/error page")
    # Reject obvious HTML pages
    if data[:64].lstrip().lower().startswith((b"<!doctype", b"<html")):
        raise ValueError(f"Received HTML instead of audio for {title}")
    tmp.write_bytes(data)

    digest = _sha256_file(tmp)
    for existing in tracks:
        if existing.get("sha256") == digest:
            tmp.unlink(missing_ok=True)
            return {"status": "skipped_duplicate", "reason": f"identical sha256 to {existing.get('id')}", "track": existing}

    dur = probe_duration(tmp)
    if dur is None or dur < 10.0:
        tmp.unlink(missing_ok=True)
        raise ValueError(f"Invalid audio duration ({dur}) for {title}")

    tmp.replace(dest)
    entry: dict[str, Any] = {
        "id": track_id,
        "title": title,
        "artist": artist,
        "channels": channels,
        "mood": mood,
        "file": rel_path.replace("\\", "/"),
        "duration_s": dur,
        "size_mb": round(dest.stat().st_size / (1024 * 1024), 2),
        "sha256": digest,
        "source": source,
        "url": url,
        "license": license_name,
        "attribution": attribution,
        "recommended_gain_db": recommended_gain_db,
        "start_s": start_s,
    }
    if from_short:
        entry["from_short"] = from_short
    if notes:
        entry["notes"] = notes
    tracks.append(entry)
    save_manifest(manifest)
    return {"status": "downloaded", "track": entry}
