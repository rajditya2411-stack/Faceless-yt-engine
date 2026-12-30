"""Assemble portrait framing, captions and dialogue-first music in FFmpeg."""
import subprocess

from reel_styles import MUSIC_DIR, caption_script


def frame_expression(points, variable):
    """Hold the last value and interpolate only marked transitions."""
    terms = [str(points[0][1])]
    for (start, value, _), (end, next_value, ramp) in zip(points, points[1:]):
        if end <= start or next_value == value:
            continue
        delta = next_value - value
        progress = (f"clip(({variable}-{start})/{end-start},0,1)" if ramp
                    else f"gte({variable},{end})")
        terms.append(f"({delta:.7f}*{progress})")
    # FFmpeg's evaluator has a recursion limit. Keep the expression tree shallow
    # even when a minute of face tracking produces hundreds of keyframes.
    while len(terms) > 1:
        terms = [f"({a}+{b})" for a, b in zip(terms[::2], terms[1::2])] + (
            terms[-1:] if len(terms) % 2 else [])
    return terms[0]


def portrait_filters(props, offset=0, style=None):
    track = props["track"]
    aspect = props["aspect"]
    frames = props["frames"]
    modes = {len(point["centers"]) for point in track}
    streams = [f"mode{mode}src" for mode in sorted(modes)]
    src = f"[0:v]trim=start_frame={offset},setpts=PTS-STARTPTS,"
    if style in ("briefing", "keepsake"):
        bg = "black" if style == "briefing" else "0x141414"
        return [src + "scale=1080:608:force_original_aspect_ratio=decrease:force_divisible_by=2,"
                f"pad=1080:1920:(ow-iw)/2:(oh-ih)/2:{bg},setsar=1[portrait]"]
    filters = [src + "split=" + str(len(streams)) + "".join(f"[{s}]" for s in streams)
               if len(streams) > 1 else src + f"null[{streams[0]}]"]
    for mode in sorted(modes):
        label = f"mode{mode}src"
        if mode == 0:
            filters.append(f"[{label}]scale=1080:1920:force_original_aspect_ratio=decrease:"
                           "force_divisible_by=2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:0x10131a[mode0]")
            continue
        height = 960 if mode == 2 else (1472 if style == "contrast" else 1920)
        width = max(1080, round(height * aspect / 2) * 2)
        filters.append(f"[{label}]scale={width}:{height}[scaled{mode}]")
        names = ["upper", "lower"] if mode == 2 else [f"scaled{mode}"]
        if mode == 2:
            filters.append("[scaled2]split[upper][lower]")
        for index, name in enumerate(names):
            points = []
            for point in track:
                centers = point["centers"]
                x = centers[index] if len(centers) == mode else 0.5
                smooth = bool(points) and len(centers) == mode and abs(points[-1][1] - x) < .22
                points.append((point["frame"], x, smooth))
            center = frame_expression(points, f"(n+{offset})")
            dest = f"half{index}" if mode == 2 else "mode1"
            pad = ",pad=1080:1920:0:224:black" if height == 1472 else ""
            filters.append(f"[{name}]crop=1080:{height}:x='clip(iw*({center})-540,0,iw-1080)':y=0{pad}[{dest}]")
        if mode == 2:
            filters.append("[half0][half1]vstack[mode2]")
    active = f"mode{min(modes)}"
    for mode in sorted(modes - {min(modes)}):
        spans = []
        for point, following in zip(track, track[1:] + [{"frame": frames}]):
            if len(point["centers"]) == mode:
                if spans and spans[-1][1] == point["frame"]:
                    spans[-1] = spans[-1][0], following["frame"]
                else:
                    spans.append((point["frame"], following["frame"]))
        # A layout transition is a step in time, so use the same balanced expression.
        toggles = [(0, int(bool(spans and spans[0][0] == 0)), False)]
        for a, b in spans:
            if a:
                toggles.append((a, 1, False))
            toggles.append((b, 0, False))
        enabled = frame_expression(toggles, f"(round(t*30)+{offset})")
        filters.append(f"[{active}][mode{mode}]overlay=enable='{enabled}'[stack{mode}]")
        active = f"stack{mode}"
    zoom = []
    for point in props["zooms"]:
        frame, value = point["frame"], point["zoom"]
        if zoom and not point["instant"] and frame > zoom[-1][0]:
            start = max(zoom[-1][0], frame - 5)
            if start > zoom[-1][0]:
                zoom.append((start, zoom[-1][1], False))
        zoom.append((frame, value, not point["instant"]))
    if style == "contrast":
        filters.append(f"[{active}]setsar=1[portrait]")
        return filters
    zoom_expr = frame_expression(zoom or [(0, 1, False)], f"(on+{offset})")
    filters.append(f"[{active}]zoompan=z='{zoom_expr}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':"
                   "d=1:s=1080x1920:fps=30,setsar=1[portrait]")
    return filters


def picture(directory, edit, output, start, frames, preview):
    props = edit["props"]
    (directory / "captions.ass").write_text(caption_script(props, edit["captionStyle"]), encoding="utf-8")
    filters = portrait_filters(props, start, edit["captionStyle"])
    scale = ",scale=540:960" if preview else ""
    # Audio and video container clocks can differ by a fractional frame at the cut.
    filters.append(f"[portrait]tpad=stop_mode=clone:stop=1,settb=1/30,setpts=N+{start},ass=captions.ass,"
                   f"trim=end_frame={frames},"
                   f"setpts=PTS-STARTPTS{scale},format=yuv420p[out]")
    (directory / "portrait.ffgraph").write_text(";\n".join(filters), encoding="utf-8")
    subprocess.run([
        "ffmpeg", "-nostdin", "-v", "error", "-y", "-filter_complex_threads", "2",
        "-i", directory / "public/range.mp4", "-/filter_complex", "portrait.ffgraph",
        "-map", "[out]", "-frames:v", str(frames), "-an", "-c:v", "libx264",
        "-preset", "veryfast", "-crf", "17", "-color_range", "tv", output,
    ], cwd=directory, check=True)


def mix_music(dialogue, track, duration, output, ffmpeg, style=None):
    fade_out = max(0, duration - .65)
    # Bundled beds average ~-28 LUFS; lift so music sits warmly audible (~15-18 dB
    # under -14 LUFS dialogue during speech, lifting gently in pauses).
    gain, release = {"briefing": (4.0, 260), "contrast": (3.5, 480),
                     "keepsake": (4.0, 560)}.get(style, (3.0, 360))
    lift = (f"volume='1+0.32*clip((t-{max(0,duration-3)})/2,0,1)':eval=frame,"
            if style in ("briefing", "keepsake") else "")
    graph = (
        "[0:a]asplit[voice][key];"
        f"[1:a]equalizer=f=2300:t=q:w=1.2:g=-3,volume={gain}dB,{lift}"
        f"afade=t=in:d=0.35,afade=t=out:st={fade_out}:d=0.65[bed];"
        f"[bed][key]sidechaincompress=threshold=0.04:ratio=2.8:attack=25:release={release}[ducked];"
        "[voice][ducked]amix=inputs=2:duration=first:normalize=0[out]"
    )
    ffmpeg("-i", dialogue, "-stream_loop", "-1", "-i", MUSIC_DIR / f"{track}.ogg",
           "-filter_complex", graph, "-map", "[out]", "-t", str(duration),
           "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", output)
