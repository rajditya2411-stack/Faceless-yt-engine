"""Track unapproved rendered videos and trigger a reminder every 10 pending videos."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUEUE_PATH = ROOT / "pipeline" / "approval-queue.json"
REMIND_EVERY = 10


def _now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def load_queue(path: Path = QUEUE_PATH) -> dict:
    if not path.is_file():
        return {"remind_every": REMIND_EVERY, "last_reminded_count": 0, "items": []}
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    data.setdefault("remind_every", REMIND_EVERY)
    data.setdefault("last_reminded_count", 0)
    data.setdefault("items", [])
    return data


def save_queue(data: dict, path: Path = QUEUE_PATH) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def pending_items(data: dict) -> list[dict]:
    return [row for row in data.get("items", []) if row.get("status") == "unapproved"]


def record_video(
    engine: str,
    slug: str,
    video_path: str,
    sha256: str,
    *,
    packet: str = "",
    status: str = "unapproved",
    path: Path = QUEUE_PATH,
) -> tuple[dict, str | None]:
    """Add or update a built video in approval-queue.json and return optional 10-video reminder."""
    data = load_queue(path)
    items = data["items"]
    existing = next((row for row in items if row.get("sha256") == sha256), None)
    if existing is not None:
        existing.update(engine=engine, slug=slug, video=video_path, packet=packet or existing.get("packet", ""))
        if status != "unapproved":
            existing["status"] = status
            existing["resolved_at"] = _now_iso()
    else:
        items.append({
            "engine": engine,
            "slug": slug,
            "video": video_path,
            "sha256": sha256,
            "packet": packet,
            "status": status,
            "created_at": _now_iso(),
        })
    reminder = maybe_reminder(data)
    save_queue(data, path)
    return data, reminder


def mark_status(sha256_or_slug: str, status: str, *, path: Path = QUEUE_PATH) -> int:
    """Mark matching video(s) 'approved' (fed to SIE) or 'discarded'."""
    if status not in {"approved", "discarded", "unapproved"}:
        raise ValueError(f"Unsupported approval status: {status}")
    data = load_queue(path)
    updated = 0
    for row in data["items"]:
        if row.get("sha256") == sha256_or_slug or row.get("slug") == sha256_or_slug:
            row["status"] = status
            row["resolved_at"] = _now_iso()
            updated += 1
    if status != "unapproved" and len(pending_items(data)) < data.get("last_reminded_count", 0):
        data["last_reminded_count"] = (len(pending_items(data)) // data.get("remind_every", REMIND_EVERY)) * data.get("remind_every", REMIND_EVERY)
    save_queue(data, path)
    return updated


def maybe_reminder(data: dict) -> str | None:
    every = int(data.get("remind_every") or REMIND_EVERY)
    pending = pending_items(data)
    count = len(pending)
    if count >= every and count % every == 0 and count != data.get("last_reminded_count", 0):
        data["last_reminded_count"] = count
        names = ", ".join(f"{r['engine']}/{r['slug']}" for r in pending[-every:])
        return (
            f"APPROVAL REMINDER: {count} unapproved videos are waiting for your verdict "
            f"(feed to SIE vs discard). Recent batch: {names}"
        )
    return None
