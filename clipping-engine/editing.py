"""Smart pause removal and subtle punch-in zoom planning for podcast reels."""

DEFAULT_PAUSE_THRESHOLD_MS = 650
DEFAULT_KEEP_PAUSE_MS = 220
DEFAULT_CROSSFADE_S = 0.025
DEFAULT_MIN_HOLD_MS = 3500
DEFAULT_PUNCH_ZOOM = 1.075


def build_segments(items, clip_start_ms, clip_end_ms,
                   pause_threshold_ms=DEFAULT_PAUSE_THRESHOLD_MS,
                   keep_pause_ms=DEFAULT_KEEP_PAUSE_MS):
    """Build compacted keep-segments trimming long internal dead-air pauses.

    Pauses >= pause_threshold_ms between consecutive spoken cues are trimmed down
    to keep_pause_ms (split evenly before/after) so cuts retain a natural breath.
    Returns a list of dicts: {srcStartMs, srcEndMs, dstStartMs, dstEndMs, cutBefore}.
    """
    duration = max(0, clip_end_ms - clip_start_ms)
    if duration <= 0:
        return []
    keep_half = max(0, keep_pause_ms // 2)
    spans = []
    for item in items:
        s = item["startMs"]
        e = item["endMs"]
        if e <= clip_start_ms or s >= clip_end_ms:
            continue
        spans.append((max(clip_start_ms, s) - clip_start_ms,
                      min(clip_end_ms, e) - clip_start_ms))
    if not spans:
        return [dict(srcStartMs=0, srcEndMs=duration, dstStartMs=0, dstEndMs=duration, cutBefore=False)]

    # Merge any overlapping spans and collect internal trim cuts.
    merged = [spans[0]]
    for s, e in spans[1:]:
        prev_s, prev_e = merged[-1]
        if s <= prev_e:
            merged[-1] = (prev_s, max(prev_e, e))
        else:
            merged.append((s, e))

    cuts = []
    for (_, prev_e), (next_s, _) in zip(merged, merged[1:]):
        gap = next_s - prev_e
        if gap >= pause_threshold_ms:
            cut_s = prev_e + keep_half
            cut_e = next_s - keep_half
            if cut_e - cut_s >= 120:
                cuts.append((cut_s, cut_e))

    # Build contiguous retained segments on the clip-relative clock [0, duration].
    raw = []
    cursor = 0
    for cut_s, cut_e in cuts:
        if cut_s > cursor:
            raw.append((cursor, cut_s, cursor > 0))
        cursor = cut_e
    if cursor < duration:
        raw.append((cursor, duration, cursor > 0))
    if not raw:
        raw = [(0, duration, False)]

    segments = []
    dst = 0
    for src_s, src_e, cut_before in raw:
        length = src_e - src_s
        if length <= 0:
            continue
        segments.append(dict(
            srcStartMs=int(round(src_s)),
            srcEndMs=int(round(src_e)),
            dstStartMs=int(round(dst)),
            dstEndMs=int(round(dst + length)),
            cutBefore=bool(cut_before),
        ))
        dst += length
    return segments


def total_duration_ms(segments):
    return segments[-1]["dstEndMs"] if segments else 0


def map_time_ms(src_ms, segments):
    """Map a clip-relative source timestamp (ms) onto the compacted timeline."""
    if not segments:
        return src_ms
    for seg in segments:
        if src_ms < seg["srcStartMs"]:
            return seg["dstStartMs"]
        if src_ms <= seg["srcEndMs"]:
            return seg["dstStartMs"] + (src_ms - seg["srcStartMs"])
    return segments[-1]["dstEndMs"]


def compact_caption_pages(pages, segments):
    """Remap clip-relative caption pages onto the compacted timeline."""
    if len(segments) <= 1:
        return pages
    remapped = []
    for page in pages:
        new_page = []
        for cue in page:
            s = map_time_ms(cue["startMs"], segments)
            e = map_time_ms(cue["endMs"], segments)
            if e <= s:
                e = s + 60
            new_page.append({**cue, "startMs": int(round(s)), "endMs": int(round(e))})
        if new_page:
            remapped.append(new_page)
    return remapped


def compact_track(points, segments, fps=30):
    """Remap YuNet face-track samples onto the compacted frame timeline."""
    if not points:
        return points
    if len(segments) <= 1:
        return points
    out = []
    seen = set()
    for point in points:
        src_ms = point["frame"] * 1000 / fps
        # Skip points lying deep inside removed pauses.
        in_seg = any(seg["srcStartMs"] <= src_ms <= seg["srcEndMs"] for seg in segments)
        if not in_seg:
            continue
        dst_frame = round(map_time_ms(src_ms, segments) * fps / 1000)
        if dst_frame in seen:
            continue
        seen.add(dst_frame)
        out.append(dict(frame=int(dst_frame), centers=point["centers"]))
    if not out:
        out = [dict(frame=0, centers=points[0]["centers"])]
    elif out[0]["frame"] != 0:
        out.insert(0, dict(frame=0, centers=out[0]["centers"]))
    return out


def build_zoom_plan(segments, pages, fps=30,
                    punch_zoom=DEFAULT_PUNCH_ZOOM,
                    min_hold_ms=DEFAULT_MIN_HOLD_MS):
    """Plan subtle, natural punch-in zooms on trimmed-pause cuts and sentence beats.

    Returns keyframes: [{frame, zoom, instant}] sorted by frame.
    Alternates gently between 1.00 and punch_zoom (default 1.075) so edits stay
    dynamic without twitchy zooming or cropping faces.
    """
    dur_ms = total_duration_ms(segments)
    if dur_ms <= 0:
        return [dict(frame=0, zoom=1.0, instant=True)]

    # Candidate trigger points: (dstMs, instantCut)
    triggers = []
    for seg in segments[1:]:
        if seg.get("cutBefore"):
            triggers.append((seg["dstStartMs"], True))
    for i in range(1, len(pages)):
        prev_text = pages[i - 1][-1]["text"] if pages[i - 1] else ""
        if prev_text.endswith((".", "?", "!")):
            triggers.append((pages[i][0]["startMs"], False))

    triggers.sort(key=lambda x: (x[0], 0 if x[1] else 1))

    keys = [dict(frame=0, zoom=1.0, instant=True)]
    last_ms = 0
    zoomed = False
    for ms, instant in triggers:
        if ms <= 1000 or ms >= dur_ms - 800:
            continue
        if ms - last_ms < min_hold_ms:
            continue
        zoomed = not zoomed
        frame = max(keys[-1]["frame"] + 1, round(ms * fps / 1000))
        keys.append(dict(
            frame=int(frame),
            zoom=round(punch_zoom if zoomed else 1.0, 4),
            instant=bool(instant),
        ))
        last_ms = ms
    return keys


def ffmpeg_cut_filter(segments, crossfade_s=DEFAULT_CROSSFADE_S):
    """Return (video_filter, audio_filter) FFmpeg filter_complex strings."""
    n = len(segments)
    v_parts = []
    a_parts = []
    v_labels = []
    for i, seg in enumerate(segments):
        s = seg["srcStartMs"] / 1000.0
        e = seg["srcEndMs"] / 1000.0
        v_parts.append(f"[0:v:0]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS[v{i}]")
        v_labels.append(f"[v{i}]")
        # Short edge fade in/out inside each segment prevents clicks across concat splices.
        seg_dur = max(0.05, e - s)
        fd = min(crossfade_s, seg_dur / 4.0)
        fade_in = f",afade=t=in:st=0:d={fd:.4f}" if i > 0 else ""
        fade_out = f",afade=t=out:st={max(0.0, seg_dur - fd):.4f}:d={fd:.4f}" if i < n - 1 else ""
        a_parts.append(
            f"[0:a:0]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS{fade_in}{fade_out}[a{i}]"
        )
    v_concat = "".join(v_labels) + f"concat=n={n}:v=1:a=0,fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1[vout]"
    a_labels = "".join(f"[a{i}]" for i in range(n))
    a_concat = f"{a_labels}concat=n={n}:v=0:a=1[aout]"
    return ";".join(v_parts + [v_concat] + a_parts + [a_concat])
