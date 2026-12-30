"""Local podcast intake and Antigravity editorial handoff."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from types import SimpleNamespace
from uuid import uuid4

from captions import normalize, sentences, sections, select
import remote

LOCAL = Path(__file__).resolve().parent / ".local"
TEMP_DATA = LOCAL.parents[1] / "-clipping temp data"
JOBS = TEMP_DATA / "jobs"
sys.path.insert(0, str(LOCAL / "packages"))
sys.path.insert(0, str(LOCAL.parents[1]))


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def save(path, data):
    temp = path.with_name(uuid4().hex + ".tmp")
    try:
        temp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        temp.replace(path)
    finally:
        temp.unlink(missing_ok=True)


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def verify_source(job, state):
    if "videoId" not in state and digest(job / state["media"]) != state["sourceSha256"]:
        raise ValueError("Source changed. Prepare a fresh job.")


def import_captions(job, state, path, origin):
    result = analyze(job, state, SimpleNamespace(captions=path, picks=None))
    result["captionOrigin"] = origin
    result.pop("captionError", None)
    save(job / "status.json", result)
    return result


def transcribe(job, state):
    if state.get("revision"):
        return state
    verify_source(job, state)
    speech = job / "speech.wav"
    if not speech.exists():
        with tempfile.TemporaryDirectory(dir=job) as scratch:
            folder = Path(scratch)
            if "videoId" in state:
                audio = remote.audio_only(state["videoId"], state["language"], folder)
            else:
                audio = job / state["media"]
            wav = folder / speech.name
            subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", audio,
                            "-map", "0:a:0", "-ac", "1", "-ar", "16000", wav], check=True)
            wav.replace(speech)
    with tempfile.TemporaryDirectory(dir=job) as scratch:
        output = Path(scratch) / "words.json"
        python = os.environ.get("CLIPPING_WHISPER_PYTHON")
        if not python:
            existing = Path.home() / ".faceless-shorts/venv/Scripts/python.exe"
            python = str(existing) if not importlib.util.find_spec("faster_whisper") and existing.is_file() else sys.executable
        command = [python, str(LOCAL.parent / "transcribe.py"), str(speech), str(output),
                   str(TEMP_DATA / "models"), str(state["durationMs"])]
        if state.get("language"):
            command.extend(["--language", state["language"]])
        env = os.environ.copy()
        if python == sys.executable:
            env["PYTHONPATH"] = os.pathsep.join(filter(None, (str(LOCAL / "packages"), env.get("PYTHONPATH"))))
        env.update(TMP=scratch, TEMP=scratch, TMPDIR=scratch)
        subprocess.run(command, env=env, stdout=sys.stderr, check=True)
        path = job / "words.json"
        output.replace(path)
    state.pop("captionError", None)
    return import_captions(job, state, path, "local-whisper")


def prepare(source, supplied=None):
    JOBS.mkdir(parents=True, exist_ok=True)
    job = JOBS / uuid4().hex
    with tempfile.TemporaryDirectory(dir=JOBS) as scratch:
        folder = Path(scratch)
        state = dict(job=job.name, directory=str(job), source=source, status="needs-captions")
        caption_path = None
        if "://" in source:
            video = remote.video_id(source)
            meta, language = remote.metadata(video)
            duration = round(meta["duration"] * 1000)
            identity = hashlib.sha256(f"youtube:{video}:{duration}".encode()).hexdigest()
            state.update(videoId=video, language=language, durationMs=duration, sourceSha256=identity)
            if supplied is None:
                cues = remote.captions(video, meta, language, folder, duration)
                if cues:
                    caption_path = folder / "captions.json"
                    save(caption_path, {"cues": cues})
        else:
            original = Path(source).resolve(strict=True)
            media = folder / ("source" + original.suffix.lower())
            shutil.copyfile(original, media)
            info = json.loads(subprocess.check_output([
                "ffprobe", "-v", "error", "-show_entries",
                "format=duration:stream=codec_type:stream_disposition=attached_pic",
                "-of", "json", str(media)]))
            streams = {s["codec_type"] for s in info["streams"] if not s["disposition"]["attached_pic"]}
            duration = round(float(info["format"].get("duration", 0)) * 1000)
            if duration <= 0 or not {"video", "audio"} <= streams:
                raise ValueError("Expected finite video with a dialogue audio track.")
            state.update(media=media.name, sourceSha256=digest(media), durationMs=duration)
        save(folder / "status.json", state)
        folder.rename(job)
    try:
        if supplied:
            return import_captions(job, state, supplied, "imported")
        if caption_path:
            return import_captions(job, state, job / caption_path.name, "youtube")
        return transcribe(job, state)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        state["captionError"] = f"{error}. Retry with transcribe {job.name} or import timed captions."
        save(job / "status.json", state)
        return state


def analyze(job, state, args):
    previous = state.get("plan")
    verify_source(job, state)
    if args.captions:
        transcript = normalize(args.captions, state["durationMs"])
        transcript["sourceSha256"] = state["sourceSha256"]
        transcript["sentences"] = sentences(transcript["items"])
        revision = hashlib.sha256(json.dumps(transcript).encode()).hexdigest()
        if state.get("revision") == revision:
            return state
        folder = job / revision
        folder.mkdir(exist_ok=True)
        save(folder / "transcript.json", transcript)
        parts = sections(transcript["sentences"])
        for number, part in enumerate(parts, 1):
            save(folder / f"section-{number:04}.json", dict(revision=revision, sentences=part))
        state.update(status="needs-ranking", revision=revision, sectionCount=len(parts),
                     analysis=str(folder), timing=transcript["timing"])
        state.pop("plan", None)
    else:
        if "revision" not in state:
            raise ValueError("Provide timed captions first using analyze JOB --captions FILE.")
        folder = job / state["revision"]
        ranking = read(args.picks)
        if not isinstance(ranking, dict) or ranking.get("revision") != state["revision"]:
            raise ValueError("Use the revision from this job's current sections.")
        transcript = read(folder / "transcript.json")
        clips, skipped = select(transcript["sentences"], ranking.get("picks"))
        plan = dict(job=job.name, revision=state["revision"], sourceSha256=state["sourceSha256"],
                    clips=clips, skipped=skipped)
        path = folder / ("plan-" + hashlib.sha256(json.dumps(plan).encode()).hexdigest() + ".json")
        save(path, plan)
        state.update(status="planned" if clips else "no-highlights", plan=str(path))
    if previous != state.get("plan"):
        state.pop("renders", None)
    save(job / "status.json", state)
    return state


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    prepare_parser = commands.add_parser("prepare")
    prepare_parser.add_argument("source")
    prepare_parser.add_argument("--captions", type=Path)
    commands.add_parser("transcribe").add_argument("job")
    commands.add_parser("status").add_argument("job")
    render = commands.add_parser("render")
    render.add_argument("job")
    render.add_argument("--stage", choices=["preview", "build", "release"], default="preview")
    render.add_argument("--rank", type=int)
    render.add_argument("--renderer", choices=["ffmpeg", "remotion"], default="ffmpeg",
                        help="Use Remotion for a custom graphics pass.")
    render.add_argument("--rebuild", action="store_true")
    analysis = commands.add_parser("analyze")
    analysis.add_argument("job")
    inputs = analysis.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--captions", type=Path)
    inputs.add_argument("--picks", type=Path)
    args = parser.parse_args()
    try:
        if args.action == "prepare":
            state = prepare(args.source, args.captions)
        else:
            if not re.fullmatch("[0-9a-f]{32}", args.job):
                raise ValueError("Expected the job ID printed by prepare.")
            job = JOBS / args.job
            if not job.is_dir():
                job = LOCAL / "jobs" / args.job
            if not (job / "status.json").is_file():
                raise ValueError("Unknown job ID.")
            from shared.render_inputs import workspace_lock
            with workspace_lock(job / "lock.sqlite"):
                state = read(job / "status.json")
                if args.action == "analyze":
                    state = (import_captions(job, state, args.captions, "imported") if args.captions
                             else analyze(job, state, args))
                elif args.action == "transcribe":
                    state = transcribe(job, state)
                elif args.action == "render":
                    from render import run
                    run(job, state, args)
                elif args.action == "status":
                    for record in state.get("renders", {}).values():
                        if "packet" in record:
                            feedback = Path(record["packet"]) / "sie-feedback.json"
                            record["feedbackSha256"] = digest(feedback)
                            if digest(Path(record["candidate"])) != record["sha256"]:
                                raise ValueError("Staged candidate changed. Rebuild before review.")
        print(json.dumps(state, indent=2))
    except (ValueError, OSError, subprocess.CalledProcessError, OverflowError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
