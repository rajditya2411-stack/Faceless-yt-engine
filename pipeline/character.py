"""Normal production adapter for authored Character Engine stills."""

import argparse
import json
import math
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

from gateway.review import check as gateway
from pipeline.retention import ROOT
from shared.media_paths import default_staging_path
from shared.render_inputs import DATA_FILES, PROVENANCE, digest, read, verify_bundle, voice_identity, write_json


REMOTION = ROOT / "REMOTION"
CATALOG = REMOTION / "src/character-engine/assets.json"
FPS = 30


def local_path(root, name):
    if not isinstance(name, str) or not name.strip():
        raise ValueError(f"Expected an asset or configuration path under {root}.")
    path = (root / name).resolve()
    if not path.is_relative_to(root):
        raise ValueError(f"Path escapes {root}: {name}")
    return path


def load_project(project):
    config = read(project / "production/remotion.json")
    cut = local_path(REMOTION, config["episode"])
    episode = read(cut)
    mix = local_path(REMOTION / "public", episode["narration"])
    data = local_path(project, config["voice_bundle"])
    offset = float(config["voice_offset_seconds"])
    if not math.isfinite(offset) or offset < 0:
        raise ValueError("The voice offset must be finite and nonnegative.")
    shots, start = [], 0
    for shot in episode["shots"]:
        frames = shot["frames"]
        if type(frames) is not int or frames < 1:
            raise ValueError(f"{shot['id']}: expected a positive integer frame count.")
        shots.append({"id": shot["id"], "at": start / FPS, "end": (start + frames) / FPS,
                      "frame": start, "frames": frames})
        start += frames
    if not shots:
        raise ValueError("The episode needs a shot.")
    return config, cut, episode, mix, data, offset, shots


def checked_audio(project, mix, data, offset, duration):
    verify_bundle(project, data_dir=data)
    lines = read(data / "lines.json")["lines"]
    if lines[-1]["end"] + offset > duration:
        raise ValueError("The timed narration extends beyond the episode.")
    try:
        with wave.open(str(mix)) as track:
            mix_duration = track.getnframes() / track.getframerate()
    except (wave.Error, EOFError) as exc:
        raise ValueError("The prepared episode mix must be a readable PCM WAV.") from exc
    if abs(mix_duration - duration) > 1 / FPS:
        raise ValueError("The supplied WAV mix must match the episode duration within one frame.")
    attachment = {
        "script_voice_sha256": voice_identity(read(project / "script.json")),
        "source": {name: digest(data / name) for name in DATA_FILES},
        "mix_sha256": digest(mix),
        "voice_offset_seconds": offset,
    }
    return attachment, lines


def assets(episode):
    catalog = read(CATALOG)
    sources = {}
    for shot in episode["shots"]:
        paths = [catalog["backgrounds"][shot["background"]]]
        paths += [catalog["poses"][layer["pose"]]["path"] for layer in shot["layers"]]
        for name in paths:
            sources[name] = local_path(REMOTION / "public", name)
    return sources


def fingerprint(project, cut, mix, data, sources):
    paths = [
        project / "script.json", project / "production/remotion.json",
        project / "production/audio-binding.json", cut, mix, CATALOG,
        *sources.values(), *(data / name for name in (*DATA_FILES, PROVENANCE)
                             if (data / name).is_file()),
        *sorted((REMOTION / "src/character-engine").glob("*.ts*")),
        REMOTION / "package.json", REMOTION / "package-lock.json", REMOTION / "render-character-stills.mjs",
        ROOT / "gateway/review/check.py", ROOT / "gateway/review/edit_diagnostics.py",
        ROOT / "gateway/refining-tests/check.py", Path(__file__).resolve(),
    ]
    return {path.relative_to(ROOT).as_posix(): digest(path) for path in sorted(set(paths))}


def still_name(frame):
    return f"frame-{frame}.png"


def preview_frames(shots, times):
    frames = [shot["frame"] for shot in shots]
    if times:
        duration = shots[-1]["end"]
        for value in times.split(","):
            seconds = float(value)
            if not 0 <= seconds < duration:
                raise ValueError(f"Preview time must be inside the episode: {value}")
            frames.append(math.floor(seconds * FPS))
    return sorted(set(frames))


def render_stills(episode, sources, frames, stills):
    from PIL import Image, ImageDraw

    stills.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="character-stills-") as name:
        scratch = Path(name)
        public = scratch / "public"
        for key, original in sources.items():
            destination = local_path(public, key)
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(original, destination)
        job = scratch / "job.json"
        write_json(job, {"episode": episode, "frames": frames, "publicDir": str(public)})
        subprocess.run(["node", "render-character-stills.mjs", str(job), str(scratch)],
                       cwd=REMOTION, check=True)
        columns = min(4, len(frames))
        contact = Image.new("RGB", (270 * columns, 506 * math.ceil(len(frames) / columns)), "#181a1f")
        draw = ImageDraw.Draw(contact)
        for index, frame in enumerate(frames):
            source = scratch / "frames" / still_name(frame)
            with Image.open(source) as image:
                if image.size != (1080, 1920):
                    raise ValueError(f"Remotion returned the wrong still size at frame {frame}.")
                x, y = index % columns * 270, index // columns * 506
                contact.paste(image.resize((270, 480), Image.Resampling.LANCZOS), (x, y))
                draw.text((x + 8, y + 484), f"{frame / FPS:.2f}s", fill="white")
            shutil.copyfile(source, stills / still_name(frame))
        contact.save(stills / "contact.png")


def master_audio(source, output):
    base = ["ffmpeg", "-hide_banner", "-nostats", "-v", "info", "-i", str(source)]
    settings = "loudnorm=I=-14:TP=-1.5:LRA=8"
    measured = subprocess.run([*base, "-af", f"{settings}:print_format=json", "-f", "null", "-"],
                              capture_output=True, text=True, check=True).stderr
    sample = json.loads(measured[measured.rfind("{"):measured.rfind("}") + 1])
    corrections = {"measured_I": "input_i", "measured_TP": "input_tp", "measured_LRA": "input_lra",
                   "measured_thresh": "input_thresh", "offset": "target_offset"}
    for option, field in corrections.items():
        value = float(sample[field])
        if not math.isfinite(value):
            raise ValueError("The supplied mix is silent or could not be measured.")
        settings += f":{option}={value}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(source), "-af", settings,
                    "-ar", "48000", "-c:a", "pcm_s16le", str(output)], check=True)


def encode(shots, stills, audio, output):
    with tempfile.TemporaryDirectory(prefix="character-encode-") as name:
        directory = Path(name)
        entries = ["ffconcat version 1.0"]
        for index, shot in enumerate(shots):
            filename = f"shot-{index}.png"
            shutil.copyfile(stills / still_name(shot["frame"]), directory / filename)
            entries += [f"file {filename}", f"option framerate {FPS}",
                        f"duration {shot['frames'] / FPS:.9f}"]
        entries += [f"file {filename}", f"option framerate {FPS}"]
        (directory / "shots.ffconcat").write_text("\n".join(entries) + "\n", encoding="ascii")
        subprocess.run([
            "ffmpeg", "-v", "error", "-xerror", "-f", "concat", "-safe", "0",
            "-i", str(directory / "shots.ffconcat"), "-i", str(audio),
            "-frames:v", str(sum(shot["frames"] for shot in shots)),
            "-vf", "fps=30,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p",
            "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-color_range", "tv",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(output),
        ], check=True)


def timed_tokenizer(project, lines, offset, sources):
    from tokenizer.tokenize import analyze_script, attach_character_timing

    report = analyze_script(project / "script.json", None, "character", 0)
    attach_character_timing(report, lines, offset)
    for beat in report["beats"]:
        for hint in beat["character_assets"]:
            hint["in_episode"] = hint["path"] in sources
    write_json(project / "production/tokenizer.json", report)


def produce(args, project, target, candidate_manifest):
    _, cut, episode, mix, data, offset, shots = load_project(project)
    duration = shots[-1]["end"]
    voice, lines = checked_audio(project, mix, data, offset, duration)
    binding = project / "production/audio-binding.json"
    if not binding.is_file() or read(binding) != voice:
        raise ValueError("Audio or timing changed. Recheck the edit and bind its prepared audio.")
    sources = assets(episode)
    timed_tokenizer(project, lines, offset, sources)
    current_inputs = fingerprint(project, cut, mix, data, sources)
    state_path = project / "production/normal-run.json"
    state = read(state_path) if state_path.is_file() else {}
    stills = project / "stills"
    frames = preview_frames(shots, args.times)
    preview_key = [current_inputs, frames]
    preview_names = ["contact.png", *(still_name(frame) for frame in frames)]
    previous_stills = state.get("preview_sha256", {})
    if (state.get("preview") != preview_key or any(
            not (stills / name).is_file() or digest(stills / name) != previous_stills.get(name)
            for name in preview_names)):
        render_stills(episode, sources, frames, stills)
        if fingerprint(project, cut, mix, data, sources) != current_inputs:
            raise ValueError("Episode inputs changed during preview.")
        state["preview"] = preview_key
        state["preview_sha256"] = {name: digest(stills / name) for name in preview_names}
        write_json(state_path, state)
    print(f"Character preview: {stills / 'contact.png'}")
    if args.stage == "preview":
        return None

    build_key = [current_inputs, target.relative_to(ROOT).as_posix()]
    if not args.rebuild and state.get("build") == build_key:
        try:
            folder = local_path(project / "renders/gateway", state["packet"])
            manifest, _ = candidate_manifest(folder, target)
        except (OSError, ValueError, KeyError):
            pass
        else:
            print("Reusing verified encoded Character Engine candidate.")
            return folder, manifest, current_inputs, mix

    prior = digest(target) if target.is_file() else None
    candidate = gateway.new_candidate(project, target)
    try:
        with tempfile.TemporaryDirectory(prefix="character-master-") as name:
            master = Path(name) / "master.wav"
            master_audio(mix, master)
            encode(shots, stills, master, candidate)
            probe = json.loads(subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(candidate)],
                text=True,
            ))
            if fingerprint(project, cut, mix, data, sources) != current_inputs:
                raise ValueError("Episode inputs changed during capture.")
            if any(digest(stills / name) != state["preview_sha256"][name] for name in preview_names):
                raise ValueError("Preview stills changed during capture.")
            gateway.prepare(candidate, target, project, duration, shots, probe,
                            {"renderer": "remotion-stills", "scene_samples": len(shots),
                             "mix_source_sha256": voice["mix_sha256"], "master_sha256": digest(master),
                             "caption_mode": "uncaptioned",
                             "tail_after_voice_seconds": round(duration - lines[-1]["end"] - offset, 3)},
                            narration=master, prior_target_sha256=prior)
    finally:
        if candidate.is_file():
            failed = default_staging_path("character", project.name, candidate.parent.name + "-failed")
            failed.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(candidate, failed)
    folder = candidate.parent
    manifest, _ = candidate_manifest(folder, target)
    write_json(folder / "production-inputs.json", {"files": current_inputs, "audio": voice})
    state.update(build=build_key, packet=folder.name)
    write_json(state_path, state)
    return folder, manifest, current_inputs, mix


def main():
    parser = argparse.ArgumentParser(description="Bind a Character Engine episode to its verified voice and prepared mix.")
    parser.add_argument("project", help="Direct project folder name inside character-engine")
    args = parser.parse_args()
    project = local_path(ROOT / "character-engine", args.project)
    if project.name != args.project:
        parser.error("Use a direct project folder.")
    _, _, _, mix, data, offset, shots = load_project(project)
    attachment, _ = checked_audio(project, mix, data, offset, shots[-1]["end"])
    write_json(project / "production/audio-binding.json", attachment)
    print(f"Bound prepared narration and mix for {project.name}.")


if __name__ == "__main__":
    main()
