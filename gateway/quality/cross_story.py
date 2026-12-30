"""Cross-story ECHO scene-recipe review leads (separate from same-story SIE 1% scores)."""
from __future__ import annotations

import json
from pathlib import Path

from shared.media_paths import MediaResolutionError, MissingMediaError, index_allowed_media, resolve_candidate_media


def _valid_box(raw):
    if not isinstance(raw, (list, tuple)) or len(raw) != 4:
        return None
    try:
        x, y, w, h = (float(v) for v in raw)
    except (TypeError, ValueError):
        return None
    if w < 40 or h < 12 or y < 355 or y >= 1290:
        return None
    return (x, y, w, h)


def _boxes_match(b1, b2, tol=50):
    if max(abs(x - y) for x, y in zip(b1, b2)) <= tol:
        return True
    # Also match aligned column/row panels when right-column width adjusts slightly
    x1, y1, w1, h1 = b1
    x2, y2, w2, h2 = b2
    ix1, iy1 = max(x1, x2), max(y1, y2)
    ix2, iy2 = min(x1 + w1, x2 + w2), min(y1 + h1, y2 + h2)
    if ix2 > ix1 and iy2 > iy1:
        inter = (ix2 - ix1) * (iy2 - iy1)
        union = w1 * h1 + w2 * h2 - inter
        if union > 0 and inter / union >= 0.55:
            return True
    if abs(y1 - y2) <= 25 and abs(h1 - h2) <= 25 and abs(x1 - x2) <= 85 and abs((x1 + w1) - (x2 + w2)) <= 45:
        return True
    return False


def _shot_frames(frames, idx):
    if not isinstance(frames, list) or idx >= len(frames):
        return []
    entry = frames[idx]
    if isinstance(entry, list):
        return [f for f in entry if isinstance(f, dict)]
    if isinstance(entry, dict):
        return [entry]
    return []


def _shot_signature(shot, shot_frames):
    """Build a timing/label/palette-agnostic structural signature for one shot."""
    if not isinstance(shot, dict):
        return None
    tr = shot.get("transition") or {}
    tr_type = tr.get("type", "cut") if isinstance(tr, dict) else "cut"
    note = str(shot.get("note") or "")
    intentional = (
        "intentional_callback" in note.lower()
        or "intentional_motif" in note.lower()
        or bool(shot.get("intentional_callback"))
        or bool(shot.get("intentional_motif"))
    )
    panel_boxes = []
    sample_t = shot.get("at")
    if shot_frames:
        mid = shot_frames[len(shot_frames) // 2]
        if isinstance(mid.get("t"), (int, float)):
            sample_t = round(float(mid["t"]), 3)
        raw_boxes = mid.get("panels")
        if raw_boxes is None:
            raw_boxes = mid.get("shapes")
        if isinstance(raw_boxes, list):
            for raw in raw_boxes:
                rect = _valid_box(raw)
                if rect is not None and not any(_boxes_match(rect, prev, tol=18) for prev in panel_boxes):
                    panel_boxes.append(rect)
    raw_widgets = list(shot.get("widgets") or [])
    if shot_frames:
        for f in shot_frames:
            if isinstance(f.get("widgets"), list):
                raw_widgets.extend(f["widgets"])
    widgets = tuple(sorted({str(w).strip() for w in raw_widgets if str(w).strip()}))
    return {
        "id": shot.get("id"),
        "transition": tr_type,
        "widgets": widgets,
        "panel_boxes": tuple(panel_boxes),
        "panel_count": len(panel_boxes),
        "intentional": intentional,
        "at": shot.get("at"),
        "sample_t": sample_t,
        "sparse": not shot_frames or (len(panel_boxes) == 0 and len(widgets) == 0),
    }


def _signatures_match(a, b):
    """Detect structural recipe reuse independent of layout name, timing, palette, or text."""
    if a is None or b is None or a["intentional"] or b["intentional"]:
        return None
    if len(a["widgets"]) >= 2 and len(b["widgets"]) >= 2:
        shared = set(a["widgets"]) & set(b["widgets"])
        union = set(a["widgets"]) | set(b["widgets"])
        if len(shared) >= 2 and len(shared) / len(union) >= 0.75:
            return f"Matched widget progression {sorted(shared)} (transition={a['transition']})"
    if a["panel_count"] >= 2 and b["panel_count"] >= 2 and a["transition"] == b["transition"]:
        overlap = sum(
            1 for ba in a["panel_boxes"]
            if any(_boxes_match(ba, bb, tol=50) for bb in b["panel_boxes"])
        )
        max_panels = max(a["panel_count"], b["panel_count"])
        if overlap >= 2 and overlap / max_panels >= 0.65:
            return f"Matched {overlap}/{max_panels} panel-geometry rects with transition={a['transition']}"
    return None


def compare_echo_story_recipes(current_trace, prior_traces):
    """Return cross-story review leads without affecting same-story numeric SIE scores."""
    if not isinstance(current_trace, dict) or not isinstance(current_trace.get("shots"), list):
        return {
            "status": "malformed_trace",
            "leads": [],
            "skipped_baselines": [],
            "note": "Current ECHO trace is missing or malformed; cannot verify cross-story distinctness.",
        }

    cur_project = current_trace.get("project")
    cur_story_sha = current_trace.get("story_sha256")
    cur_shots = current_trace.get("shots", [])
    cur_frames = current_trace.get("frames", [])
    cur_sigs = [_shot_signature(s, _shot_frames(cur_frames, i)) for i, s in enumerate(cur_shots)]
    valid_cur = [s for s in cur_sigs if s is not None]

    if not valid_cur or all(s["sparse"] for s in valid_cur):
        return {
            "status": "sparse_trace",
            "leads": [],
            "skipped_baselines": [],
            "note": "Current trace has sparse or empty panel/widget data; not reported as distinct.",
        }

    if not prior_traces:
        return {
            "status": "baseline_missing",
            "leads": [],
            "skipped_baselines": [],
            "note": "No prior ECHO story trace supplied; record this gap rather than inventing a baseline.",
        }

    leads = []
    skipped_baselines = []
    compared_count = 0

    for prior in prior_traces:
        if not isinstance(prior, dict) or not isinstance(prior.get("shots"), list):
            skipped_baselines.append({"project": getattr(prior, "get", lambda *_: "unknown")("project") if isinstance(prior, dict) else "invalid", "reason": "malformed_baseline"})
            continue
        prior_id = prior.get("project") or prior.get("sha256") or "prior-echo"
        if cur_project and prior.get("project") == cur_project:
            skipped_baselines.append({"project": prior_id, "reason": "same_story_project"})
            continue
        if cur_story_sha and prior.get("story_sha256") == cur_story_sha:
            skipped_baselines.append({"project": prior_id, "reason": "same_story_sha256"})
            continue

        p_shots = prior.get("shots", [])
        p_frames = prior.get("frames", [])
        p_sigs = [_shot_signature(s, _shot_frames(p_frames, i)) for i, s in enumerate(p_shots)]
        valid_p = [s for s in p_sigs if s is not None]
        if not valid_p or all(s["sparse"] for s in valid_p):
            skipped_baselines.append({"project": prior_id, "reason": "sparse_baseline"})
            continue

        compared_count += 1
        for cs in valid_cur:
            if cs["sparse"]:
                continue
            for ps in valid_p:
                if ps["sparse"]:
                    continue
                reason = _signatures_match(cs, ps)
                if reason:
                    leads.append({
                        "code": "cross_story_repetition_lead",
                        "level": "review",
                        "current_shot": cs["id"],
                        "current_at": cs["sample_t"] if cs["sample_t"] is not None else cs["at"],
                        "prior_story": prior_id,
                        "prior_candidate": prior.get("sha256"),
                        "prior_shot": ps["id"],
                        "prior_at": ps["sample_t"] if ps["sample_t"] is not None else ps["at"],
                        "trace_only": bool(prior.get("trace_only")),
                        "reason": reason,
                    })
                    break

    if compared_count == 0:
        return {
            "status": "baseline_missing",
            "leads": [],
            "skipped_baselines": skipped_baselines,
            "note": "No compatible cross-story ECHO baseline traces available after filtering.",
        }

    return {
        "status": "leads_found" if leads else "distinct",
        "leads": leads,
        "compared_baselines": compared_count,
        "skipped_baselines": skipped_baselines,
        "note": "Review lead only; separate from same-story SIE 1% score and automatic approval.",
    }


def discover_recent_echo_traces(echo_root, exclude_project=None, *, repo_root=None):
    """Discover the latest ECHO refining-pass trace per prior project, including pending candidates."""
    root = Path(echo_root)
    base_root = Path(repo_root) if repo_root is not None else root.parent
    index = None
    by_project: dict[str, tuple[tuple[int, float], dict]] = {}
    for rp in sorted(root.glob("*/renders/gateway/render-*/refining-pass.json")):
        proj = rp.parts[-5]
        if exclude_project and proj == exclude_project:
            continue
        try:
            data = json.loads(rp.read_text(encoding="utf-8"))
            mtime = rp.stat().st_mtime
        except (OSError, ValueError):
            continue
        trace = (data.get("technical") or {}).get("echo_trace")
        if not isinstance(trace, dict):
            continue
        trace = dict(trace)
        trace["project"] = proj
        trace["sha256"] = data.get("sha256")
        trace["packet"] = rp.parent.name
        try:
            try:
                resolve_candidate_media(rp.parent, expected_sha256=data.get("sha256"),
                                        repo_root=base_root, media_index=index or {})
            except MissingMediaError:
                if index is not None:
                    raise
                index = index_allowed_media(repo_root=base_root)
                resolve_candidate_media(rp.parent, expected_sha256=data.get("sha256"),
                                        repo_root=base_root, media_index=index)
            trace["trace_only"] = False
        except MediaResolutionError:
            trace["trace_only"] = True
        rank = (0 if trace["trace_only"] else 1, mtime)
        if proj not in by_project or rank > by_project[proj][0]:
            by_project[proj] = (rank, trace)
    return [entry[1] for entry in by_project.values()]
