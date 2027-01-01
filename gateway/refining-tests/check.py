"""Project-specific checks for the dual-engine delivery gateway."""
import hashlib
import json
import math
import re
import subprocess
from pathlib import Path
from shared.render_inputs import write_json


ECHO_PROFILE = "echo-v1"
ECHO_LANDSCAPE_PROFILE = "echo-landscape-v1"
DEXON_PROFILE = "dexon-v1"
DEXON_VERTICAL_PROFILE = "dexon-vertical-v1"
CHARACTER_PROFILE = "character-stills-v1"
ECHO_ACTIVE_RECT = [0, 656.25, 1080, 607.5]
ECHO_LANDSCAPE_ACTIVE_RECT = [0, 0, 1920, 1080]
DEXON_ACTIVE_RECT = [0, 656.25, 1080, 607.5]
DEXON_VERTICAL_ACTIVE_RECT = [0, 0, 1080, 1920]
ECHO_PROFILES = frozenset({ECHO_PROFILE, ECHO_LANDSCAPE_PROFILE})
DEXON_PROFILES = frozenset({DEXON_PROFILE, DEXON_VERTICAL_PROFILE})
WIDE_PROFILES = frozenset({ECHO_PROFILE, ECHO_LANDSCAPE_PROFILE, DEXON_PROFILE, DEXON_VERTICAL_PROFILE})


class GateError(ValueError):
    pass


def resolve_profile(project, profile=None):
    if profile in {"default", ECHO_PROFILE, ECHO_LANDSCAPE_PROFILE, DEXON_PROFILE, DEXON_VERTICAL_PROFILE, CHARACTER_PROFILE}:
        return profile
    if project is not None:
        p = Path(project).resolve()
        if p.parent.name == "echo-engine":
            script_path = p / "script.json"
            if script_path.is_file():
                try:
                    sc = read_json(script_path)
                    if sc.get("picture") == "16:9":
                        return ECHO_LANDSCAPE_PROFILE
                except (OSError, ValueError, GateError):
                    pass
            return ECHO_PROFILE
        if p.parent.name == "character-engine":
            return CHARACTER_PROFILE
        if p.parent.name == "minimalism-engine":
            script_path = p / "script.json"
            if script_path.is_file():
                try:
                    sc = read_json(script_path)
                    fmt = (sc.get("quality") or {}).get("format")
                    if sc.get("picture") == "9:16":
                        return DEXON_VERTICAL_PROFILE
                    if sc.get("picture") == "16:9" or fmt in {"dexon-editorial-v1", "cypher-editorial-v1"}:
                        return DEXON_PROFILE
                except (OSError, ValueError, GateError):
                    pass
    return "default"


def read_json(path):
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raise GateError(f"{path}: remove the UTF-8 BOM")
    return json.loads(raw.decode("utf-8"))


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def shallow_span(sample):
    foreground = [(y, w, h) for _, y, w, h in sample.get("shapes", [])
                  if 288 <= y <= 1290 and 160 <= w <= 1000 and 75 <= h <= 950
                  and y + h < 1410]
    if foreground and any(w > 650 for _, w, _ in foreground):
        height = max(y+h for y, _, h in foreground) - min(y for y, _, _ in foreground)
        if height < 350:
            return height
    return None


def lint_canvas(trace, *, profile="default"):
    """Flag recurring page chrome using settled Canvas samples as review leads."""
    if not trace:
        return {"sampled_shots": 0, "warnings": []}
    is_wide = profile in WIDE_PROFILES or trace.get("version") in {"dexon-trace-v1", "echo-trace-v1"}
    if is_wide:
        ax, ay, aw, ah = trace.get("active_rect") or DEXON_ACTIVE_RECT
        warnings = []
        for shot, samples in zip(trace.get("shots", []), trace.get("frames", [])):
            if not samples:
                continue
            sample = samples[len(samples) // 2]
            overflow = {
                label["text"] for label in sample.get("labels", []) if label.get("bounds")
                and (
                    label["bounds"][0] < ax - 1
                    or label["bounds"][1] < ay - 1
                    or label["bounds"][0] + label["bounds"][2] > ax + aw + 1
                    or label["bounds"][1] + label["bounds"][3] > ay + ah + 1
                )
            } if trace.get("version") in {"dexon-trace-v1", "echo-trace-v1"} else set()
            if overflow:
                warnings.append({"check": "text_outside_active_picture", "shot": shot["id"],
                                 "at": sample["t"], "labels": sorted(overflow)})
        return {"sampled_shots": len(trace.get("frames", [])), "warnings": warnings}
    warnings, corners, tracks = [], {}, {}
    for shot, samples in zip(trace["shots"], trace["frames"]):
        sample = samples[len(samples) // 2]
        overflow = {label["text"] for label in sample["labels"] if label.get("bounds")
                    and 288 <= label["y"] <= 1498
                    and (label["bounds"][0] < 60 or label["bounds"][2] > 950 or label["bounds"][3] > 1498)}
        if overflow:
            warnings.append({"check": "possible_text_safe_zone_overlap", "shot": shot["id"],
                             "at": sample["t"], "labels": sorted(overflow)})
        spans = [shallow_span(frame) for frame in samples]
        if all(span is not None for span in spans):
            warnings.append({"check": "shallow_foreground_band", "shot": shot["id"],
                             "at": sample["t"], "visible_panel_span_px": max(spans)})
        micro = [label for label in sample["labels"] if 0 < label["size"] <= 26
                 and 0 <= label["x"] <= 1080 and 0 <= label["y"] <= 1920
                 and re.fullmatch(r"[A-Z][A-Z0-9 /&.-]{2,23}", label["text"].strip())]
        labels = {label["text"].strip() for label in micro
                  if 360 <= label["y"] <= 1300}
        if len(labels) >= 7:
            warnings.append({"check": "dense_micro_labels", "shot": shot["id"], "labels": sorted(labels)})
        for label in micro:
            if (label["x"] < 230 or label["x"] > 850) and (label["y"] < 380 or label["y"] > 1520):
                corners.setdefault(label["text"].strip(), set()).add(shot["id"])
        for x, y, width in sample.get("bars", []):
            key = (round(x / 24) * 24, round(y / 24) * 24)
            widths = tracks.setdefault(key, {})
            widths[shot["id"]] = max(width, widths.get(shot["id"], 0))
    for label, shots in sorted(corners.items()):
        if len(shots) >= 3:
            warnings.append({"check": "recurring_corner_label", "label": label, "shots": sorted(shots)})
    for (x, y), widths in sorted(tracks.items()):
        if len(widths) >= 3 and max(widths.values()) - min(widths.values()) >= 50:
            warnings.append({"check": "recurring_progress_like_strip", "position": [x, y], "shots": sorted(widths)})
    return {"sampled_shots": len(trace["frames"]), "warnings": warnings}


def check_timeline(duration, shots, captions, cameras, *, profile="default", trace=None):
    problems = []
    if not math.isfinite(duration) or duration <= 0 or not shots:
        raise GateError("Missing or invalid shot timeline")
    ids = [shot.get("id") for shot in shots]
    if any(not isinstance(key, str) or not key.strip() for key in ids) or len(set(ids)) != len(ids):
        problems.append("Assign every shot a unique ID")
    if abs(shots[0]["at"]) > 0.002 or abs(shots[-1]["end"] - duration) > 0.002:
        problems.append("Timeline must cover the whole video from zero to its end")
    for index, shot in enumerate(shots):
        if not 0 <= shot["at"] < shot["end"] <= duration + 0.002:
            problems.append(f'{shot["id"]}: invalid shot interval')
        if index and abs(shots[index - 1]["end"] - shot["at"]) > 0.002:
            problems.append(f'{shot["id"]}: gap or overlap in shot timing')

    if profile in WIDE_PROFILES:
        expected_rect = (
            DEXON_VERTICAL_ACTIVE_RECT if profile == DEXON_VERTICAL_PROFILE
            else DEXON_ACTIVE_RECT if profile == DEXON_PROFILE
            else (ECHO_LANDSCAPE_ACTIVE_RECT if profile == ECHO_LANDSCAPE_PROFILE else ECHO_ACTIVE_RECT)
        )
        label_name = "DEXON" if profile in DEXON_PROFILES else "ECHO"
        if not isinstance(trace, dict) or trace.get("active_rect") != expected_rect:
            raise GateError(f"{label_name} trace missing or invalid active_rect (expected {expected_rect})")
        own = trace.get("caption_ownership") or {}
        if not own or own.get("totalWords", 0) <= 0:
            problems.append(f"{label_name} trace missing caption_ownership coverage")
        if own.get("duplicatedWords", 0) > 0 or own.get("uncoveredWords", 0) > 0:
            problems.append(f"{label_name} caption ownership violation: {own}")
        problems.extend(trace.get("caption_issues") or [])
        if not captions and own.get("motionCount", 0) != own.get("totalWords", -1):
            problems.append("No ordinary captions and motion captions do not cover all spoken words")
    elif not captions:
        problems.append("No captions returned by the project")

    if isinstance(trace, dict):
        def _is_finite_num(value):
            return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)

        def _validate_rect(raw, label):
            if isinstance(raw, (list, tuple)):
                if len(raw) != 4 or not all(_is_finite_num(v) for v in raw):
                    problems.append(f"{label}: expected 4 finite numbers [x, y, w, h]")
                    return False
                if raw[2] <= 0 or raw[3] <= 0:
                    problems.append(f"{label}: width and height must be positive")
                    return False
                return True
            if isinstance(raw, dict):
                coords = [raw.get(k) for k in ("x", "y", "w", "h")]
                if not all(_is_finite_num(v) for v in coords):
                    problems.append(f"{label}: rect object must have finite x, y, w, h")
                    return False
                if coords[2] <= 0 or coords[3] <= 0:
                    problems.append(f"{label}: rect width and height must be positive")
                    return False
                return True
            problems.append(f"{label}: malformed rect/bounds {raw!r}")
            return False

        def _validate_quality_cue(cue, label):
            cue_id = cue.get("id")
            if not isinstance(cue_id, str) or not cue_id.strip():
                problems.append(f"{label}: missing non-empty cue id")
            for key in ("at", "by"):
                if key not in cue or not _is_finite_num(cue.get(key)):
                    problems.append(f"{label}: '{key}' must be a finite number")
            if _is_finite_num(cue.get("at")) and _is_finite_num(cue.get("by")):
                if cue["at"] < 0 or cue["by"] <= cue["at"]:
                    problems.append(f"{label}: invalid cue window [at={cue['at']}, by={cue['by']}]")
            for opt_key in ("t", "start", "settle", "dur"):
                if opt_key in cue and cue[opt_key] is not None and not _is_finite_num(cue[opt_key]):
                    problems.append(f"{label}: '{opt_key}' must be a finite number")
            has_bounds = "bounds" in cue and cue["bounds"] is not None
            has_rect = "rect" in cue and cue["rect"] is not None
            if not has_bounds and not has_rect:
                problems.append(f"{label}: missing required 'bounds' [x, y, w, h]")
            else:
                if has_bounds:
                    if not isinstance(cue["bounds"], (list, tuple)):
                        problems.append(f"{label}.bounds: must be a 4-element [x, y, w, h] list")
                    else:
                        _validate_rect(cue["bounds"], f"{label}.bounds")
                if has_rect:
                    _validate_rect(cue["rect"], f"{label}.rect")
                    if not has_bounds:
                        problems.append(f"{label}: un-normalized 'rect' without 'bounds'")

        if "quality_cues" in trace and trace["quality_cues"] is not None:
            raw_quality_cues = trace["quality_cues"]
            if not isinstance(raw_quality_cues, list):
                problems.append("Trace quality_cues must be a list")
            else:
                for idx, cue in enumerate(raw_quality_cues):
                    if not isinstance(cue, dict):
                        problems.append(f"quality_cues[{idx}] must be an object")
                    else:
                        _validate_quality_cue(cue, f"quality_cues[{idx}]")

        if "cues" in trace and trace["cues"] is not None:
            raw_cues = trace["cues"]
            if not isinstance(raw_cues, list):
                problems.append("Trace cues must be a list")
            else:
                for idx, cue in enumerate(raw_cues):
                    if not isinstance(cue, dict):
                        problems.append(f"cues[{idx}] must be an object")
                        continue
                    is_sfx_cue = (
                        "type" in cue
                        and "t" in cue
                        and not any(k in cue for k in ("id", "at", "by", "bounds", "rect", "start", "settle"))
                    )
                    if is_sfx_cue:
                        cue_type = cue.get("type")
                        if not isinstance(cue_type, str) or not cue_type.strip():
                            problems.append(f"cues[{idx}]: SFX cue 'type' must be a non-empty string")
                        if not _is_finite_num(cue.get("t")) or cue["t"] < 0:
                            problems.append(f"cues[{idx}]: SFX cue 't' must be a finite non-negative number")
                        if "gain" in cue and cue["gain"] is not None and not _is_finite_num(cue["gain"]):
                            problems.append(f"cues[{idx}]: SFX cue 'gain' must be a finite number")
                    else:
                        _validate_quality_cue(cue, f"cues[{idx}]")

    for caption in captions:
        if not 0 <= caption["s"] < caption["e"] <= duration + 0.08 or not caption["text"].strip():
            problems.append(f"Empty or invalid caption near {caption['s']:.2f}s")

    if profile in WIDE_PROFILES:
        def wide_staged(samples):
            if not samples:
                return False
            first = samples[0]
            if trace.get("renderer") == "canvas2d":
                return any(abs(s["zoom"] - first["zoom"]) >= .025
                           or abs(s["x"] - first["x"]) >= 18 or abs(s["y"] - first["y"]) >= 18
                           or abs(s["zoom"] - 1) >= .035
                           for s in samples)
            if first.get("mode") in {"push", "pullback", "detailInsert", "twoPoint"}:
                return any(
                    sum(abs(a - b) for a, b in zip(s.get("pos", []), first.get("pos", []))) >= 0.15
                    or sum(abs(a - b) for a, b in zip(s.get("lookAt", []), first.get("lookAt", []))) >= 0.08
                    or abs(s.get("fov", 42) - first.get("fov", 42)) >= 2
                    for s in samples[1:]
                )
            return False

        staged = [key for key, samples in zip(ids, cameras) if wide_staged(samples)]
    else:
        # Require actual evaluated framing, not a search for the word 'zoom' in source code.
        staged = [key for key, samples in zip(ids, cameras) if any(
            abs(cam["zoom"] - 1) >= .035 or abs(cam["x"] - 540) >= 20
            or abs(cam["y"] - 960) >= 20 or cam["rot"] >= 1
            for cam in samples)]
    required = math.ceil(len(shots) / 2)
    if len(cameras) != len(shots) or len(staged) < required:
        problems.append(
            f"Camera staging: {len(staged)}/{len(shots)} shots have non-identity framing; "
            f"need {required}. Restage the wide, macro or comparison beats. "
            "A changed camera setting must also visibly affect the exported frame."
        )
    if problems:
        raise GateError("\n".join(problems))
    return staged


def check_project(project, duration):
    for path in (project / "script.json", project / "data/words.json"):
        read_json(path)
    lines = read_json(project / "data/lines.json")["lines"]
    if not lines:
        raise GateError("Narration has no timed lines")
    margin = lines[0]["start"] + duration - lines[-1]["end"]
    if not 0 <= margin <= 0.655:
        raise GateError(f"Loop silence {margin:.3f}s is outside the 0.65s target; trim narration lead/tail")
    if not (project / "data/narration.wav").is_file():
        raise GateError("Missing narration.wav; generate and align narration before rendering")
    return margin


def check_export(video, probe, duration, narration, *, profile="default"):
    videos = [s for s in probe["streams"] if s["codec_type"] == "video"]
    audio = [s for s in probe["streams"] if s["codec_type"] == "audio"]
    if len(videos) != 1 or len(audio) != 1:
        raise GateError("Expected one video and one audio stream")
    stream = videos[0]
    fields = ("width", "height", "r_frame_rate", "codec_name", "pix_fmt")
    expected_w, expected_h = (1920, 1080) if profile == ECHO_LANDSCAPE_PROFILE else (1080, 1920)
    if tuple(stream.get(key) for key in fields) != (expected_w, expected_h, "30/1", "h264", "yuv420p") or audio[0].get("codec_name") != "aac":
        raise GateError(f"Expected {expected_w}×{expected_h}, 30 fps, H.264/yuv420p and AAC")
    actual = float(probe["format"]["duration"])
    voice = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", str(narration)], text=True))
    if max(abs(actual - duration), abs(actual - voice)) > .2:
        raise GateError(f"Duration mismatch: export {actual:.3f}s, timeline {duration:.3f}s, voice {voice:.3f}s")
    frames = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_frames", "-show_entries",
         "frame=best_effort_timestamp_time", "-of", "json", str(video)], text=True, timeout=120))["frames"]
    stamps = [float(frame["best_effort_timestamp_time"]) for frame in frames]
    expected = round(30 * duration)
    if len(stamps) != expected or any(abs(at - index/30) > .002 for index, at in enumerate(stamps)):
        raise GateError(f"Encoded frame clock mismatch: expected {expected} ordered frames, decoded {len(stamps)}")
    result = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-xerror", "-i", str(video),
         "-map", "0:v:0", "-map", "0:a:0", "-fps_mode", "passthrough",
         "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True)
    integrated = re.findall(r"I:\s+(-?\d+\.\d+)\s+LUFS", result.stderr)
    peaks = re.findall(r"Peak:\s+(-?\d+\.\d+)\s+dBFS", result.stderr)
    if not integrated or not peaks or not -14.5 <= float(integrated[-1]) <= -13.5 or float(peaks[-1]) > -.9:
        raise GateError(f"Export loudness/peak out of range: {integrated[-1:]} LUFS, {peaks[-1:]} dBTP")
    standalone = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-xerror", "-i", str(narration),
         "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, check=True, timeout=60).stderr
    peak = re.search(r"max_volume:\s+(-?\d+(?:\.\d+)?) dB", standalone)
    if not peak or float(peak[1]) < -55:
        raise GateError("Narration is missing or effectively silent")
    streams = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,duration,start_time",
         "-of", "json", str(video)], text=True, timeout=60))["streams"]
    av = {s["codec_type"]: (float(s["start_time"]), float(s["duration"])) for s in streams}
    if any(abs(start) > .05 or abs(length - duration) > .12 for start, length in av.values()):
        raise GateError(f"Encoded audio/video stream timing does not match the timeline: {av}")
    return {"duration": actual, "lufs": float(integrated[-1]), "true_peak": float(peaks[-1]),
            "decoded_frames": len(stamps), "media_integrity": "pass", "stream_timing": av}
