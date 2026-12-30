"""Render, stage and release a ranked local podcast batch."""
import hashlib
import json
import os
import shutil
from pathlib import Path
import subprocess
import sys
import tempfile
import remote
from clip import verify_source
from ffmpeg_reel import mix_music, picture as render_picture
from reel_styles import MUSIC_DIR, REFERENCE, caption_script, credit

from editing import (DEFAULT_PAUSE_THRESHOLD_MS, build_segments, build_zoom_plan, compact_caption_pages,
                     ffmpeg_cut_filter, total_duration_ms)
from framing import caption_pages, track, MODEL
from gateway.review import check as gateway
from gateway.quality.analysis import build_report
from gateway.quality.guidance import write_candidate_guidance
from pipeline.character import master_audio
from shared.render_inputs import digest, read, write_json
from shared.media_paths import validate_delivery_target

ROOT = Path(__file__).resolve().parents[1]
REMOTION = ROOT / "REMOTION"


def identity(data):
    return hashlib.sha256(json.dumps(data).encode()).hexdigest()


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True)


def prepare_edit(directory, source, clip, transcript, *, section_input=False, renderer="ffmpeg"):
    start, end = clip["startMs"], clip["endMs"]
    raw_duration = end - start
    seek = 0 if section_input else start
    # Hosted phrase cues may begin late or omit speech, so don't use their gaps as cut points.
    style = clip.get("captionStyle", "newsprint")
    reference = style in REFERENCE
    pause_threshold = (float("inf") if reference or (section_input and transcript["timing"] == "phrase")
                       else DEFAULT_PAUSE_THRESHOLD_MS)
    segments = build_segments(transcript["items"], start, end, pause_threshold_ms=pause_threshold)
    compacted_ms = total_duration_ms(segments)
    frames = max(30, round(compacted_ms * .03))
    public = directory / "public"
    public.mkdir()
    movie = public / "range.mp4"
    raw_movie = directory / "raw_range.mp4"
    # Extract the exact continuous slice once, preserving original podcast audio.
    if len(segments) <= 1:
        ffmpeg("-ss", str(seek / 1000), "-i", source, "-t", str(raw_duration / 1000),
               "-map", "0:v:0", "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1",
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p",
               "-g", "30", movie, "-map", "0:a:0", "-t", str(frames / 30),
               "-ar", "48000", "-ac", "2", directory / "dialogue.wav")
    else:
        ffmpeg("-ss", str(seek / 1000), "-i", source, "-t", str(raw_duration / 1000),
               "-map", "0:v:0", "-map", "0:a:0", "-c:v", "libx264", "-preset", "veryfast",
               "-crf", "13", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000",
               "-ac", "2", raw_movie)
        fc = ffmpeg_cut_filter(segments)
        ffmpeg("-i", raw_movie, "-filter_complex", fc,
               "-map", "[vout]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14",
               "-pix_fmt", "yuv420p", "-g", "30", "-t", str(frames / 30), movie,
               "-map", "[aout]", "-ar", "48000", "-ac", "2", "-t", str(frames / 30),
               directory / "dialogue.wav")
    music = clip.get("musicBed", "none")
    dialogue = directory / "dialogue.wav"
    if music == "none":
        master_audio(dialogue, directory / "master.wav")
    else:
        voice = directory / "voice.wav"
        mix = directory / "mix.wav"
        master_audio(dialogue, voice)
        mix_music(voice, music, frames / 30, mix, ffmpeg, style)
        master_audio(mix, directory / "master.wav")
    wide = renderer == "ffmpeg" and style in ("briefing", "keepsake")
    aspect, points = (16/9, [dict(frame=0, centers=[])]) if wide else track(movie)
    pages = compact_caption_pages(caption_pages(transcript, start, end), segments)
    if reference and transcript["timing"] == "word":
        pages = [page[i:i+3] for page in pages for i in range(0, len(page), 3)]
    zooms = [] if reference else build_zoom_plan(segments, pages, fps=30)
    props = dict(source=movie.name, frames=frames, aspect=aspect, track=points,
                 pages=pages, zooms=zooms)
    if reference:
        props.update(headline=clip["title"], emphasis=clip.get("emphasis", {}))
    longest = max(pages, key=lambda page: sum(len(word["text"]) for word in page))
    focus = min(frames - 1, round(longest[0]["startMs"] * .03) + 2)
    for previous, point in zip(points, points[1:]):
        if len(previous["centers"]) != len(point["centers"]):
            focus = min(frames - 1, point["frame"])
            break
    edit_stats = dict(
        rawDurationMs=raw_duration,
        compactedDurationMs=compacted_ms,
        trimmedMs=max(0, raw_duration - compacted_ms),
        cuts=max(0, len(segments) - 1),
        zoomShifts=max(0, len(zooms) - 1),
    )
    edit = dict(props=props, focus=focus, editStats=edit_stats, renderer=renderer,
                captionStyle=clip.get("captionStyle", "newsprint"), musicBed=music,
                musicCredit=credit(music))
    if section_input:
        edit["sectionSha256"] = digest(source)
    write_json(directory / "edit.json", edit)
    return edit


PREPARED = ("public/range.mp4", "master.wav", "edit.json")


def cached_edit(directory, source, clip, transcript, key, *, section_input, renderer):
    """One replaceable entry per locked rank. Only the manifest commits a set."""
    cache = directory.parent / "prepared"
    manifest = cache / "manifest.json"
    token = identity([key, digest(source)])
    try:
        entry = read(manifest)
        valid = (isinstance(entry, dict) and entry.get("key") == token and
                 entry.get("files") == {name: digest(cache / name) for name in PREPARED})
    except (OSError, ValueError):
        valid = False
    if not valid:
        edit = prepare_edit(directory, source, clip, transcript, section_input=section_input,
                            renderer=renderer)
        (cache / "public").mkdir(parents=True, exist_ok=True)
        manifest.unlink(missing_ok=True)
        for name in PREPARED:
            (directory / name).replace(cache / name)
        write_json(manifest, dict(key=token, files={name: digest(cache / name) for name in PREPARED}))
    else:
        edit = read(cache / "edit.json")
        (directory / "public").mkdir()
    for name in PREPARED:
        try:
            (directory / name).hardlink_to(cache / name)
        except OSError:
            shutil.copyfile(cache / name, directory / name)
    return edit, valid


def encode(directory, edit, stage, output, cache_key):
    project = directory.parent
    picture = project / "picture.mp4"
    checkpoint = project / "picture.json"
    cache = read(checkpoint) if checkpoint.is_file() else {}
    reusable = (stage == "build" and cache.get("key") == cache_key and picture.exists()
                and digest(picture) == cache.get("sha256"))
    duration = edit["props"]["frames"]
    frames = min(120, duration) if stage == "preview" else duration
    offset = max(0, min(duration - frames, edit["focus"] - frames // 2)) if stage == "preview" else 0
    if not reusable:
        if edit["renderer"] == "ffmpeg":
            render_picture(directory, edit, directory / "picture.mp4", offset, frames, stage == "preview")
        else:
            temp = directory / "remotion-temp"
            temp.mkdir()
            env = dict(os.environ, TEMP=str(temp), TMP=str(temp), TMPDIR=str(temp))
            subprocess.run(["node", "render-podcast.mjs", str(directory), stage],
                           cwd=REMOTION, check=True, stdout=sys.stderr, env=env)
            (directory / "captions.ass").write_text(
                caption_script(edit["props"], edit["captionStyle"]), encoding="utf-8")
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "picture.mp4", "-vf",
                            f"setpts=PTS+{offset/30}/TB,ass=captions.ass,setpts=PTS-STARTPTS,"
                            "scale=out_range=tv,format=yuv420p", "-an", "-c:v", "libx264", "-crf", "17",
                            "captioned.mp4"], cwd=directory, check=True)
            (directory / "captioned.mp4").replace(directory / "picture.mp4")
        if stage == "build":
            (directory / "picture.mp4").replace(picture)
            write_json(checkpoint, dict(key=cache_key, sha256=digest(picture)))
        else:
            picture = directory / "picture.mp4"
    if stage == "preview":
        for frame in (0, frames // 2, frames - 1):
            ffmpeg("-i", picture, "-vf", f"select=eq(n\\,{frame})", "-frames:v", "1",
                   directory / f"still-{offset + frame}.png")
    pixel_format = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt",
        "-of", "csv=p=0", picture], text=True).strip()
    video = ["-c:v", "copy"]
    if pixel_format != "yuv420p":
        video = ["-vf", "scale=out_range=tv,format=yuv420p", "-color_range", "tv",
                 "-c:v", "libx264", "-preset", "fast", "-crf", "16"]
    ffmpeg("-i", picture, "-ss", str(offset / 30),
           "-i", directory / "master.wav", "-map", "0:v", "-map", "1:a",
           "-t", str(frames / 30), *video, "-c:a", "aac", "-b:a", "192k",
           "-movflags", "+faststart", directory / "mux.mp4")
    (directory / "mux.mp4").replace(output)


def stage_candidate(project, target, directory, edit, key):
    props = edit["props"]
    duration = props["frames"] / 30
    shots = []
    for point in props["track"]:
        layout = len(point["centers"])
        if shots and shots[-1]["faces"] == layout:
            continue
        at = point["frame"] / 30
        if shots:
            shots[-1]["end"] = at
        shots.append(dict(id=f"shot-{len(shots)+1}", at=at, end=duration, faces=layout))
    candidate = gateway.new_candidate(project, target)
    prior = digest(target) if target.exists() else None
    encode(directory, edit, "build", candidate, identity([key, edit]))
    probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams",
                                                "-show_format", "-of", "json", candidate]))
    technical = dict(renderer="podcast-" + edit["renderer"], caption_pages=len(props["pages"]),
                     caption_style=edit["captionStyle"], music_bed=edit["musicBed"],
                     music_credit=edit["musicCredit"],
                     input_sha256=key, canvas_lint={"sampled_shots": 0, "warnings": []},
                     caption_overlap_advisories=["Check captions against source text and faces"])
    gateway.prepare(candidate, target, project, duration, shots, probe, technical,
                    narration=directory / "master.wav", prior_target_sha256=prior)
    folder = candidate.parent
    write_json(folder / "edit.json", edit)
    video, manifest = gateway.load_capture(folder)
    report = build_report(video=video, technical=manifest["technical"])
    report.update(engine="clipping", format="podcast-reel-v1", project=project.name,
                  path=str(video), sha256=manifest["sha256"], status="candidate",
                  render_profile="production", story_sha256=key)
    write_json(folder / "quality-report.json", report)
    write_candidate_guidance(folder)
    (project / "picture.json").unlink(missing_ok=True)
    (project / "picture.mp4").unlink(missing_ok=True)
    return folder


def clip_source(job, state, clip):
    if "videoId" not in state:
        return job / state["media"]
    start, end = clip["startMs"], clip["endMs"]
    folder = job / "sections" / f"{start}-{end}"
    folder.mkdir(parents=True, exist_ok=True)
    receipt = folder / "download.json"
    if receipt.is_file():
        record = read(receipt)
        path = folder / record["file"]
        if path.is_file() and digest(path) == record["sha256"]:
            return path
    with tempfile.TemporaryDirectory(dir=folder) as scratch:
        media = remote.section(state["videoId"], state["language"], start, end, Path(scratch))
        result = folder / media.name
        media.replace(result)
        write_json(receipt, dict(file=result.name, sha256=digest(result)))
        return result


def process(job, state, args, clip, transcript, fingerprint, target):
    rank = str(clip["rank"])
    key = identity([fingerprint, clip])
    records = state.setdefault("renders", {})
    record = records.get(rank, {})
    if args.stage == "release" and record.get("packet"):
        key = record["key"]
    elif record.get("key") != key:
        record = dict(key=key, target=str(target))
    project = job / "clipping-engine" / f"rank-{rank}"
    project.mkdir(parents=True, exist_ok=True)
    if args.stage == "release" or (args.stage == "build" and record.get("packet") and not args.rebuild):
        if not record.get("packet"):
            raise ValueError("Build this rank before release.")
        folder = Path(record["packet"])
        video, manifest = gateway.load_capture(folder)
        if (manifest["technical"]["input_sha256"] != key or Path(manifest["target"]) != target
                or manifest["sha256"] != record["sha256"]):
            raise ValueError("Packet differs from this plan.")
        record["feedbackSha256"] = digest(folder / "sie-feedback.json")
        if args.stage == "release":
            validate_delivery_target(target, engine="clipping", allow_trial=False)
            target.parent.mkdir(parents=True, exist_ok=True)
            gateway.release(folder)
            receipt = read(folder / "released.json")
            if receipt["sha256"] != digest(target) or receipt["sha256"] != record["sha256"]:
                raise ValueError("Release digest mismatch.")
            record["status"] = "released"
    else:
        if args.stage == "build" and (not record.get("preview") or
                not Path(record["preview"]).is_file() or digest(Path(record["preview"])) != record["previewSha256"]):
            raise ValueError("Run render JOB --stage preview and inspect the preview first.")
        with tempfile.TemporaryDirectory(dir=project) as scratch:
            directory = Path(scratch)
            source = clip_source(job, state, clip)
            edit, hit = cached_edit(directory, source, clip, transcript, key,
                                   section_input="videoId" in state, renderer=args.renderer)
            record["preparationCache"] = "hit" if hit else "miss"
            if args.stage == "preview":
                preview = project / f"{key[:12]}-preview.mp4"
                encode(directory, edit, "preview", preview, None)
                stills = []
                for image in directory.glob("still-*.png"):
                    dest = project / image.name
                    image.replace(dest)
                    stills.append(str(dest))
                record.update(preview=str(preview), previewSha256=digest(preview), stills=stills,
                              editSha256=identity(edit), renderer=args.renderer)
                record.setdefault("status", "preview")
            else:
                if identity(edit) != record["editSha256"]:
                    raise ValueError("Framing changed. Preview again.")
                folder = stage_candidate(project, target, directory, edit, key)
                video, manifest = gateway.load_capture(folder)
                record.update(status="review", packet=str(folder), candidate=str(video),
                              sha256=manifest["sha256"], feedbackSha256=digest(folder / "sie-feedback.json"))
    records[rank] = record


def run(job, state, args):
    if not state.get("plan"):
        raise ValueError("Analyze the episode and submit ranked picks first.")
    plan = read(Path(state["plan"]))
    transcript = read(job / state["revision"] / "transcript.json")
    verify_source(job, state)
    if (identity(transcript) != state["revision"] or plan["revision"] != state["revision"]
            or Path(state["plan"]).stem != "plan-" + identity(plan)):
        raise ValueError("Source, transcript or plan changed. Refresh the analysis.")
    selected = [c for c in plan["clips"] if args.rank is None or args.rank == c["rank"]]
    if not selected:
        raise ValueError("No matching selected clips.")
    files = [Path(__file__), Path(__file__).with_name("editing.py"),
             Path(__file__).with_name("framing.py"), Path(__file__).with_name("ffmpeg_reel.py"),
             Path(__file__).with_name("reel_styles.py"), ROOT / "pipeline/character.py", MODEL]
    if args.renderer == "remotion":
        files.extend(REMOTION / name for name in ("src/PodcastReel.tsx", "src/podcast-entry.tsx",
                                                  "render-podcast.mjs", "package-lock.json"))
    fingerprint = [state["revision"], args.renderer, *map(digest, files)]
    destination = ROOT / "clipping vids" / ("episode-" + state["sourceSha256"][:12]) / job.name
    for clip in selected:
        target = destination / f"reel-{clip['rank']:02}.mp4"
        music = clip.get("musicBed", "none")
        assets = [digest(MUSIC_DIR / f"{music}.ogg")] if music != "none" and args.stage != "release" else []
        process(job, state, args, clip, transcript, fingerprint + assets, target)
        records = state["renders"]
        statuses = [records.get(str(c["rank"]), {}).get("status", "planned") for c in plan["clips"]]
        state["status"] = statuses[0] if len(set(statuses)) == 1 else "partial"
        if args.stage == "release":
            released = []
            for item in plan["clips"]:
                record = records.get(str(item["rank"]), {})
                if record.get("status") == "released":
                    released.append(dict(**item, file=Path(record["target"]).name, sha256=record["sha256"],
                                         musicCredit=credit(item.get("musicBed", "none"))))
            write_json(destination / "manifest.json", dict(job=job.name, sourceSha256=state["sourceSha256"],
                                                           clips=released))
        write_json(job / "status.json", state)
