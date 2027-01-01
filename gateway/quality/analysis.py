"""Local measurements. Scores describe observable proxies, not editorial taste."""
import json
import math
import re
import subprocess

import numpy as np

from .schema import DIMENSIONS, VERSION

FPS, WIDTH, HEIGHT = 4, 90, 160
ECHO_ACTIVE_RECT = (0.0, 656.25, 1080.0, 607.5)
ECHO_LANDSCAPE_ACTIVE_RECT = (0.0, 0.0, 1920.0, 1080.0)
DEXON_ACTIVE_RECT = (0.0, 656.25, 1080.0, 607.5)
DEXON_VERTICAL_ACTIVE_RECT = (0.0, 0.0, 1080.0, 1920.0)


def is_echo_trace(trace):
    return isinstance(trace, dict) and (
        trace.get("version") == "echo-trace-v1"
        or ("quality_cues" in trace and "active_rect" in trace and trace.get("version") != "dexon-trace-v1")
    )


def is_dexon_trace(trace):
    return isinstance(trace, dict) and trace.get("version") == "dexon-trace-v1"


def finding(code, dimension, evidence, *, shot=None, at=None, level="review"):
    return {"code": code, "dimension": dimension, "level": level,
            "shot": shot, "at": at, "evidence": evidence}


def score(passed, total, measure, coverage=None):
    return {"value": round(100 * passed / total, 2) if total else None,
            "observations": total, "measure": measure, "coverage": coverage or []}


def significant_shapes(sample):
    """Deduplicate panel, outline and shadow paths using their rendered footprint."""
    boxes = []
    for x, y, width, height in sample.get("shapes", []):
        if not (210 <= width <= 980 and 105 <= height <= 1000 and 355 <= y < 1290
                and y + height <= 1498 and x + width > 0 and x < 1080):
            continue
        rect = (x, y, width, height)
        if not any(max(abs(a-b) for a, b in zip(rect, other)) <= 18 for other in boxes):
            boxes.append(rect)
    return boxes


def trace_metrics(trace, findings):
    shapes_seen = graphic_checks = graphic_passes = 0
    widget_checks = widget_passes = 0
    previous = None
    for shot, frames in zip(trace.get("shots", []), trace.get("frames", [])):
        # Median evidence across a settled portion of the shot.
        observations = [(s, significant_shapes(s)) for s in frames]
        candidates = [(s, b) for s, b in observations if b]
        if not candidates:
            previous = None
            continue
        sample, boxes = candidates[len(candidates)//2]
        shot_id, at = shot["id"], sample["t"]
        dominant = max(boxes, key=lambda b: b[2]*b[3])
        x, _, w, _ = dominant
        vector_ops = int(sample.get("vector_ops") or 0)
        vector_bounds = sample.get("vector_bounds")
        labels_in_band = [row for row in sample.get("labels", []) if 288 <= row.get("y", 0) <= 1498]
        text_overflow = any(
            row.get("bounds") and (row["bounds"][0] < 56 or row["bounds"][2] > 954 or row["bounds"][3] > 1498)
            for row in labels_in_band
        )
        # Allow ~16px for Neu hard-offset shadows and subtle camera zoom when labels stay clear.
        if text_overflow or x < 44 or x + w > 966:
            findings.append(finding("panel_safe_zone_risk", "graphics",
                {"dominant_rect_px": list(dominant), "safe_region_px": [60,288,950,1498],
                 "text_overflow": text_overflow,
                 "method": "path and label bounds; verify required content rather than decorative borders/shadows"},
                shot=shot_id, at=at))
        left, right = min(b[0] for b in boxes), max(b[0]+b[2] for b in boxes)
        if isinstance(vector_bounds, list) and len(vector_bounds) == 4:
            left = min(left, vector_bounds[0])
            right = max(right, vector_bounds[0] + vector_bounds[2])
        shapes_seen += len(boxes)
        narrow = (right-left) < 600 and abs((right+left)/2-540) <= 95
        has_bespoke_art = vector_ops >= 4 or len(labels_in_band) >= 4 or len(boxes) >= 2
        if narrow and not has_bespoke_art:
            findings.append(finding("narrow_center_group", "graphics",
                {"span_px": [left, right], "dominant_rect_px": list(dominant),
                 "method": "rounded panel paths with no supporting vector art"},
                shot=shot_id, at=at))
        graphic_checks += 1
        graphic_passes += not (narrow and not has_bespoke_art)
        y_bands = tuple(sorted({round(row.get("y", 0) / 140) for row in labels_in_band}))
        cur_sig = (len(boxes), len(labels_in_band), vector_ops, y_bands)
        if previous:
            prior_id, prior, prev_sig = previous
            geom_match = abs(dominant[0]-prior[0]) <= 45 and abs(dominant[1]-prior[1]) <= 55 and abs(dominant[2]-prior[2]) <= 50
            distinct_content = (
                (vector_ops >= 6 and abs(vector_ops - prev_sig[2]) >= 4)
                or abs(len(boxes) - prev_sig[0]) >= 2
                or (y_bands != prev_sig[3] and abs(len(labels_in_band) - prev_sig[1]) >= 2)
            )
            repeat = geom_match and not distinct_content
            if repeat:
                findings.append(finding("repeated_panel_placement", "widgets",
                    {"previous_shot": prior_id, "previous_rect_px": list(prior),
                     "dominant_rect_px": list(dominant)}, shot=shot_id, at=at))
            widget_checks += 1
            widget_passes += not repeat
        previous = (shot_id, dominant, cur_sig)
        raw_texts = [row["text"].strip().upper() for row in sample.get("labels", []) if 460 <= row["y"] <= 1280]
        text = set(raw_texts)
        has_default_label = "METRIC" in text
        repeated_100 = raw_texts.count("100") >= 2
        has_obj_bug = any("[OBJECT OBJECT]" in lbl or "UNDEFINED" == lbl or "NAN" == lbl for lbl in text)
        has_you_hub = "YOU" in text and any(d in text for d in ("1", "2", "3", "4"))
        placeholder = (has_default_label and "100" in text) or repeated_100 or has_obj_bug or has_you_hub
        if placeholder:
            evidence_labels = (
                ["METRIC", "100"] if (has_default_label and "100" in text)
                else sorted(lbl for lbl in text if lbl in {"100", "YOU", "UNDEFINED", "NAN"} or "[OBJECT OBJECT]" in lbl)
            )
            findings.append(finding("default_metric_text", "widgets",
                {"observed_labels": evidence_labels, "check": "verify these are intended values"},
                shot=shot_id, at=at))
        if text:
            widget_checks += 1
            widget_passes += not placeholder
    return (score(graphic_passes, graphic_checks, "rounded panel groups avoiding bare narrow centered placement"),
            score(widget_passes, widget_checks, "adjacent panel placements and default metric label checks"),
            shapes_seen)


def camera_findings(trace, findings):
    shots, cameras = trace.get("shots", []), trace.get("cameras", [])
    if not shots or len(shots) != len(cameras):
        return
    unstaged = []
    for shot, states in zip(shots, cameras):
        if not any(abs(cam["zoom"]-1) >= .035 or abs(cam["x"]-540) >= 20
                   or abs(cam["y"]-960) >= 20 or abs(cam["rot"]) >= 1 for cam in states):
            unstaged.append({"shot": shot["id"], "start": shot["at"]})
    if len(shots)-len(unstaged) < math.ceil(len(shots)/2):
        findings.append(finding("insufficient_camera_staging", "graphics",
            {"staged_shots": len(shots)-len(unstaged), "total_shots": len(shots), "unstaged": unstaged},
            at=shots[0]["at"], level="defect"))


def run_media(cmd):
    return subprocess.run(cmd, capture_output=True, check=True, timeout=180)


def decode(video, *, known_media=None):
    if known_media and all(known_media.get(k) is not None for k in ("duration", "width", "height", "fps", "audio")):
        duration = float(known_media["duration"])
        if not 0 < duration <= 180:
            raise ValueError("Analyzer expects a short of at most 180 seconds")
        dw, dh = (HEIGHT, WIDTH) if known_media["width"] > known_media["height"] else (WIDTH, HEIGHT)
        data = run_media(["ffmpeg", "-v", "error", "-xerror", "-threads", "1", "-i", str(video),
                          "-an", "-sn", "-vf", f"fps={FPS},scale={dw}:{dh}:flags=area",
                          "-pix_fmt", "rgb24", "-threads", "1", "-f", "rawvideo", "-"]).stdout
        frames = np.frombuffer(data, dtype=np.uint8).reshape((-1, dh, dw, 3)).astype(np.int16)
        if len(frames) < 2:
            raise ValueError("Too few decoded frames for analysis")
        return frames, {
            "duration": duration, "width": known_media["width"], "height": known_media["height"],
            "fps": known_media["fps"], "audio": known_media["audio"],
        }
    probe = json.loads(run_media(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                                 "-of", "json", str(video)]).stdout)
    duration = float(probe["format"]["duration"])
    stream = next(s for s in probe["streams"] if s["codec_type"] == "video")
    if not 0 < duration <= 180:
        raise ValueError("Analyzer expects a short of at most 180 seconds")
    dw, dh = (HEIGHT, WIDTH) if stream["width"] > stream["height"] else (WIDTH, HEIGHT)
    data = run_media(["ffmpeg", "-v", "error", "-xerror", "-threads", "1", "-i", str(video),
                      "-an", "-sn", "-vf", f"fps={FPS},scale={dw}:{dh}:flags=area",
                      "-pix_fmt", "rgb24", "-threads", "1", "-f", "rawvideo", "-"]).stdout
    frames = np.frombuffer(data, dtype=np.uint8).reshape((-1, dh, dw, 3)).astype(np.int16)
    if len(frames) < 2:
        raise ValueError("Too few decoded frames for analysis")
    audio = None
    if any(s["codec_type"] == "audio" for s in probe["streams"]):
        out = run_media(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video),
                         "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.decode(errors="replace")
        levels = re.findall(r"I:\s+(-?\d+(?:\.\d+)?)\s+LUFS", out)
        peaks = re.findall(r"Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS", out)
        audio = {"lufs": float(levels[-1]) if levels else None, "peak_dbtp": float(peaks[-1]) if peaks else None}
    return frames, {"duration": duration, "width": stream["width"], "height": stream["height"],
                    "fps": stream.get("r_frame_rate"), "audio": audio}


def changed_area(before, after):
    # Reject translation-independent washes and isolated twinkles. This is a change proxy.
    delta = after-before
    delta -= np.median(delta, axis=(0, 1)).astype(np.int16)
    return float(np.mean(np.max(np.abs(delta), axis=2) >= 28))


def decoded_metrics(frames, shots, cues, findings, technical, *, echo=False, active_rect=None):
    duration = technical["duration"]
    fh, fw = frames.shape[1], frames.shape[2]
    time = lambda i: (i + .5) / FPS
    if echo:
        ax, ay, aw, ah = active_rect or (ECHO_LANDSCAPE_ACTIVE_RECT if fw > fh else ECHO_ACTIVE_RECT)
        focal = frames[:, max(0, int(ay/12)):min(fh, math.ceil((ay+ah)/12)),
                       max(0, int(ax/12)):min(fw, math.ceil((ax+aw)/12))]
    else:
        ax, ay, aw, ah = 0.0, 0.0, 1080.0, 1320.0
        focal = frames[:, 44:106, 5:79]  # Exclude ordinary caption band and edges.
    changes = [changed_area(a, b) for a, b in zip(focal, focal[2:])]
    # Diagnostic evidence only. More movement or more cuts cannot improve a score.
    for shot in shots:
        a, b = shot["at"], min(duration, shot["end"])
        settled = [(time(i), delta) for i, delta in enumerate(changes)
                   if a+.75 <= time(i) and time(i)+.50 <= b-.30]
        if b-a >= 5 and settled and max(v for _, v in settled) < .065:
            findings.append(finding("long_low_change_hold", "editing",
                {"start": a, "end": b, "max_changed_fraction": round(max(v for _, v in settled), 4)},
                shot=shot["id"], at=round((a+b)/2, 3)))
    # One pass/fail observation per declared spoken cue, never per animation frame.
    motion_count = motion_pass = 0
    measured_cues = set()
    for cue in cues:
        if not isinstance(cue, dict) or not isinstance(cue.get("id"), str) or cue["id"] in measured_cues:
            continue
        bounds = cue.get("bounds")
        if not isinstance(bounds, list) or len(bounds) != 4 or not all(
            isinstance(value, (int, float)) and math.isfinite(value)
            for value in [*bounds, cue.get("at"), cue.get("by")]
        ):
            continue
        x,y,w,h = bounds
        start, end = cue.get("at", -1), cue.get("by", -1)
        tol = 1e-3 if echo else 0.0
        if not (ax - tol <= x and ay - tol <= y and w >= 48 and h >= 48
                and x+w <= ax+aw+tol and y+h <= ay+ah+tol
                and .375 <= start < end < duration and .25 <= end-start <= 1.25):
            continue
        ry0, ry1 = max(0, int(y/12)), min(fh, math.ceil((y+h)/12))
        rx0, rx1 = max(0, int(x/12)), min(fw, math.ceil((x+w)/12))
        if ry1 <= ry0 or rx1 <= rx0:
            continue
        region = frames[:, ry0:ry1, rx0:rx1]
        indexes = [i for i in range(len(frames)) if start+.07 <= time(i) <= end+.125]
        before = [i for i in range(len(frames)) if time(i) <= start-.12]
        if not before or not indexes:
            continue
        measured_cues.add(cue["id"])
        if any(float(np.mean(np.max(np.abs(region[before[-1]]-region[i]), axis=2) >= 28)) >= .11
               for i in indexes):
            motion_pass += 1
        else:
            findings.append(finding("cue_without_visible_change", "motion", {"cue": cue.get("id"), "bounds": cue["bounds"]},
                                    at=start))
        motion_count += 1

    edit_count = edit_pass = 0
    edit_coverage = []
    audio = technical["audio"]
    if audio and audio["lufs"] is not None and audio["peak_dbtp"] is not None:
        edit_count += 1
        edit_coverage.append("audio")
        good = -14.5 <= audio["lufs"] <= -13.5 and audio["peak_dbtp"] <= -.9
        edit_pass += good
        if not good:
            findings.append(finding("audio_mastering", "editing", audio, level="defect"))
    elif audio is None:
        findings.append(finding("missing_audio", "editing", {}, level="defect"))
        edit_count += 1
        edit_coverage.append("audio")
    for key, upper in (("hook_lead", .65), ("loop_silence", .655)):
        value = technical.get(key)
        if value is not None:
            edit_count += 1
            edit_coverage.append(key)
            good = 0 <= value <= upper
            edit_pass += good
            if not good:
                findings.append(finding(key, "editing", {"seconds": value, "target_max": upper}, at=0))
    if "caption_issues" in technical:
        edit_count += 1
        edit_coverage.append("caption_coverage")
        edit_pass += not technical["caption_issues"]
        if technical["caption_issues"]:
            findings.append(finding("caption_mismatch", "editing", {"issues": technical["caption_issues"]}, level="defect"))
    background_checks = background_pass = 0
    if not echo and technical.get("engine") != "roblox":
        # Side regions with dense, sharp edges need inspection. Only evaluate when a
        # visible central subject exists. This is a separation proxy, not art grading.
        for shot in shots:
            at = .5*(shot["at"]+shot["end"])
            frame = frames[min(len(frames)-1, max(0, int(at*FPS))), 42:107]
            edge = np.max(np.abs(np.diff(frame, axis=1)), axis=2) >= 42
            sides, core = np.hstack((edge[:, :10], edge[:, -10:])), edge[:, 23:65]
            side_density, core_density = float(sides.mean()), float(core.mean())
            if core_density < .025:
                continue
            background_checks += 1
            busy = side_density > .18 and side_density > core_density*1.4
            background_pass += not busy
            if busy:
                findings.append(finding("busy_side_regions", "backgrounds",
                    {"side_edge_density": round(side_density, 3), "center_edge_density": round(core_density, 3),
                     "limitation": "Side details may be intentional foreground evidence."}, shot=shot["id"], at=round(at,3)))
    bg_measure = "canvas background proxy unavailable for echo" if echo else "side-region edge density relative to central evidence"
    return (score(motion_pass, motion_count, "observable state changes at declared cues", sorted(measured_cues)),
            score(edit_pass, edit_count, "available mastering, caption coverage and narration margins", edit_coverage),
            score(background_pass, background_checks, bg_measure))


def build_report(trace=None, video=None, technical=None):
    trace = trace or {}
    findings = []
    shots = trace.get("shots", [])
    echo = is_echo_trace(trace)
    dexon = is_dexon_trace(trace)
    wide = echo or dexon
    webgl = trace.get("version") == "roblox-trace-v1" or (technical or {}).get("engine") == "roblox"
    if webgl:
        echo = dexon = wide = False
        from .roblox import measure
        graphics = measure(trace, findings)
        widgets = score(0, 0, "no canvas panels in WebGL")
        shapes_seen = 0
    elif wide:
        graphics = echo_text_bounds(trace, findings, label_prefix="DEXON" if dexon else "ECHO")
        widgets = echo_panel_layout(trace, findings, label_prefix="DEXON" if dexon else "ECHO")
        shapes_seen = 0
    else:
        graphics, widgets, shapes_seen = trace_metrics(trace, findings)
        camera_findings(trace, findings)
    metadata = dict(technical or {})
    if webgl:
        metadata["engine"] = "roblox"
        metadata["webgl"] = {key: trace.get(key) for key in ("precision", "words", "lines", "models", "inputs")}
        metadata["webgl"]["sample_count"] = len(trace.get("samples", []))
    known_media = metadata.pop("_known_media", None)
    motion = editing = backgrounds = score(0, 0, "encoded evidence unavailable")
    if video is not None:
        frames, media = decode(video, known_media=known_media)
        metadata.update(media)
        if not shots:
            shots = infer_shots(frames, media["duration"])
        cues = [] if webgl else trace.get("quality_cues", []) if wide else trace.get("cues", [])
        active_rect = (trace.get("active_rect") if wide and isinstance(trace.get("active_rect"), list)
                       and len(trace.get("active_rect")) == 4 else (list(DEXON_ACTIVE_RECT if dexon else ECHO_ACTIVE_RECT) if wide else None))
        motion, editing, backgrounds = decoded_metrics(
            frames, shots, cues, findings, metadata, echo=wide, active_rect=active_rect)
        metadata["decoded_samples"] = len(frames)
    if metadata.get("failure"):
        findings.append(finding("pipeline_failure", "editing", {"reason": metadata["failure"]}, level="defect"))
    return {"version": VERSION, "technical": metadata, "shots": shots, "rounded_paths_observed": shapes_seen,
            "scores": dict(zip(DIMENSIONS, (graphics, motion, widgets, editing, backgrounds))), "findings": findings}


def echo_text_bounds(trace, findings, *, label_prefix="ECHO"):
    x, y, w, h = trace.get("active_rect", ECHO_ACTIVE_RECT)
    passed, coverage = 0, []
    for shot, samples in zip(trace.get("shots", ()), trace.get("frames", ())):
        for index, sample in enumerate(samples):
            labels = sample.get("labels", [])
            if not labels:
                continue
            coverage.append(f'{shot["id"]}:{index}')
            outside = []
            for label in labels:
                left, top, width, height = label["bounds"]
                if left < x - 1 or top < y - 1 or left + width > x + w + 1 or top + height > y + h + 1:
                    outside.append(label)
            if outside:
                findings.append(finding("echo_text_outside_active_picture", "graphics",
                    {"labels": outside, "active_rect": [x, y, w, h], "method": "glyph bounds before mask clipping"},
                    shot=shot["id"], at=round(sample["t"], 3)))
            passed += not outside
    return score(passed, len(coverage), f"{label_prefix} active-picture glyph bounds v1", coverage)


def echo_panel_layout(trace, findings, *, label_prefix="ECHO"):
    # Use the late settled sample. Count only a pair with visible plates on both sides.
    previous = None
    coverage, passed = [], 0
    for shot, samples in zip(trace.get("shots", ()), trace.get("frames", ())):
        sample = samples[-1] if samples else {}
        boxes = [box for box in sample.get("panels", ()) if box[2] >= 160 and box[3] >= 70]
        if not boxes:
            previous = None
            continue
        box = max(boxes, key=lambda rect: rect[2] * rect[3])
        if previous:
            prior, prior_box = previous
            repeat = all(abs(a - b) <= tolerance for a, b, tolerance in zip(box, prior_box, (30, 28, 40, 30)))
            coverage.append(f'{prior}->{shot["id"]}')
            passed += not repeat
            if repeat:
                findings.append(finding("repeated_panel_placement", "widgets", {
                    "previous_shot": prior, "previous_rect_px": prior_box, "dominant_rect_px": box,
                    "method": f"{label_prefix} widget plate bounds; inspect intentional evidence continuity",
                }, shot=shot["id"], at=round(sample["t"], 3)))
        previous = shot["id"], box
    return score(passed, len(coverage), f"{label_prefix} adjacent widget plate placement v1", coverage)


def infer_shots(frames, duration):
    """Conservative hard-cut hints for videos without a trusted shot manifest."""
    cuts = [0.0]
    for index in range(1, len(frames)-1):
        at = index/FPS
        if at-cuts[-1] < .75 or duration-at < .40:
            continue
        changed = np.mean(np.max(np.abs(frames[index]-frames[index-1]), axis=2) > 40)
        settles = np.mean(np.max(np.abs(frames[index+1]-frames[index]), axis=2) > 40)
        if changed >= .56 and settles < .34:
            cuts.append(at)
    return [{"id": f"inferred-{i+1}", "at": a, "end": b, "inferred": True}
            for i, (a,b) in enumerate(zip(cuts, [*cuts[1:], duration]))]
