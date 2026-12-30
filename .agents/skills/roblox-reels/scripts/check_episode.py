"""Read-only consistency check for Character Engine Roblox reels. Python 3.10+."""
import argparse
from array import array
import sys
import ast
import hashlib
import json
import math
from pathlib import Path
import subprocess
import wave


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def constants(path):
    values = {}
    for node in ast.parse(path.read_text(encoding="utf-8-sig")).body:
        if isinstance(node, ast.Assign) and isinstance(node.targets[0], ast.Name):
            key = node.targets[0].id
            if key in ("FPS", "LENGTH", "STARTS"):
                values[key] = ast.literal_eval(node.value)
    return values


def pacing(project, lines, seconds, tight):
    gaps = [(0, lines[0]["start"])] + [
        (a["end"], b["start"]) for a, b in zip(lines, lines[1:])
    ] + [(lines[-1]["end"], seconds)]
    print(f'First voice {gaps[0][1]:.3f}s | longest between takes '
          f'{max((b-a for a,b in gaps[1:-1]), default=0):.3f}s | tail {seconds-gaps[-1][0]:.3f}s')
    # Analyze the isolated voice, including pauses within a single performance.
    quiet = []
    with wave.open(str(project / "data/narration.wav"), "rb") as w:
        if w.getsampwidth() != 2:
            require(not tight, "Use 16-bit isolated PCM for --tight")
            return
        rate = w.getframerate()
        start = None
        while w.tell() < w.getnframes():
            at = w.tell()/rate
            samples = array("h", w.readframes(max(1, round(rate*.02))))
            if sys.byteorder == "big":
                samples.byteswap()
            if max(map(abs, samples), default=0) < 328:
                if start is None:
                    start = at
            elif start is not None:
                quiet.append((start, at))
                start = None
        if start is not None:
            quiet.append((start, w.getnframes()/rate))
    longest = max((b-a for a,b in quiet), default=0)
    print(f'Longest quiet voice interval {longest:.2f}s (20 ms windows, peak below -40 dBFS)')
    for a,b in quiet:
        if b-a >= .75:
            print(f'Review {a:.2f}-{b:.2f}s for a visible story change or sound cue')
    if tight:
        require(longest < 2, "Two seconds or more without voice. Tighten or document a deliberate story beat and review manually.")


def check_project(project, tight=False):
    script = load(project / "script.json")
    timed = load(project / "data/lines.json")
    config = constants(project / "render.py")
    seconds = config["LENGTH"]
    fps = config["FPS"]
    cuts = config["STARTS"]
    require(script["quality"]["format"] == "character-roblox-3d-v1", "Wrong engine format")
    require(0 < seconds <= 60 and seconds == script["duration"] == timed["duration"], "Duration mismatch")
    require(fps == 30 and seconds * fps % 1 == 0, "Expected a whole number of frames at 30 fps")
    require(cuts[0] == 0 and cuts[-1] == seconds and all(b > a for a, b in zip(cuts, cuts[1:])), "Check cut order and endpoints")
    lines = timed["lines"]
    require(lines and len(lines) == len(script["lines"]), "Timing count mismatch")
    require(len({line["speaker"] for line in lines}) == 1, "Expected one narrator")
    previous = 0
    for i, (source, line) in enumerate(zip(script["lines"], lines), 1):
        require(source["text"] == line["text"] and source["speaker"] == line["speaker"], f"Stale narration at passage {i}")
        require(previous <= line["start"] < line["end"] <= seconds, f"Overlap or overrun at passage {i}")
        previous = line["end"]
    for name in ("mix", "narration"):
        with wave.open(str(project / "data" / (name + ".wav")), "rb") as stream:
            require(math.isclose(stream.getnframes() / stream.getframerate(), seconds, abs_tol=1 / fps), f"Wrong {name} length")
    for name in ("index.html", "scene.js", "production/brief.md", "production/shot-plan.md", "production/tokenizer.json"):
        require((project / name).stat().st_size > 0, f"Empty {name}")
    require(load(project / "production/tokenizer.json")["summary"]["total_beats"] == len(lines), "Run tokenizer again")
    print(f"{seconds}s, {len(cuts)-1} shots, {len(lines)} passages, {int(seconds*fps)} expected frames")
    pacing(project, lines, seconds, tight)
    return seconds, fps


def check_video(video, report, seconds, fps):
    probe = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-of", "json", str(video)]))
    picture = next(s for s in probe["streams"] if s["codec_type"] == "video")
    audio = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    require((picture["width"], picture["height"], picture["codec_name"]) == (1080, 1920, "h264"), "Expected portrait H.264")
    require(audio["codec_name"] == "aac" and int(picture["nb_frames"]) == seconds*fps, "Audio codec or frame count mismatch")
    for stream in (picture, audio):
        require(abs(float(stream["duration"])-seconds) <= 1/fps, "Stream duration mismatch")
    with video.open("rb") as source:
        digest = hashlib.sha256()
        for chunk in iter(lambda: source.read(1024*1024), b""):
            digest.update(chunk)
    packet = load(report)
    require(digest.hexdigest() == packet["sha256"], "Packet points to different bytes")
    metrics = packet["technical"]
    require(metrics["decoded_frames"] == seconds*fps and metrics["media_integrity"] == "pass", "Decode failed")
    require(-14.5 <= metrics["lufs"] <= -13.5 and metrics["true_peak"] <= -.9, "Audio outside project limits")
    print(digest.hexdigest(), packet["checks"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    parser.add_argument("--video", type=Path)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--tight", action="store_true", help="Flag two-second voice gaps for recutting")
    args = parser.parse_args()
    if bool(args.video) != bool(args.report):
        parser.error("Supply --video and --report together")
    duration, rate = check_project(args.project, args.tight)
    if args.video:
        check_video(args.video, args.report, duration, rate)
