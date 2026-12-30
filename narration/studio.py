"""Local narration worker. Run from the repository with python -m narration.studio."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import uuid

from shared import render_inputs as inputs, voice, words

LOCAL = Path(__file__).resolve().parent / "local"
VOICES = {**voice.GOOD, **{k: v.get("description", k) for k, v in voice.cloned_voices().items()}}
DEFAULT = "af_heart"


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(uuid.uuid4().hex + ".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")
    temp.replace(path)


def load_script(path):
    raw = path.read_text(encoding="utf-8-sig")
    if path.suffix.lower() == ".json":
        return json.loads(raw)["lines"]
    return [{"text": text.strip()} for text in raw.splitlines() if text.strip()]


def synth(voice_id):
    clones = voice.cloned_voices()
    if voice_id in clones:
        def speak(text, speed):
            try:
                return voice.make_omnivoice_say(clones[voice_id], speed)(text)
            except subprocess.CalledProcessError as error:
                raise RuntimeError(error.stderr.decode(errors="replace")[-1200:]) from error
        return speak
    from kokoro_onnx import Kokoro
    engine = Kokoro(*(str(voice.KDIR / f) for f in voice.FILES))
    def speak(text, speed):
        samples, rate = engine.create(text, voice=voice_id, speed=speed,
                                      lang="en-gb" if voice_id.startswith("b") else "en-us")
        if rate != voice.SR:
            raise ValueError("Unexpected sample rate")
        return voice.trim(samples)
    return speak


def generate(data, lines, voice_id, retry):
    import numpy as np
    from scipy.io import wavfile
    speak = None
    timeline, audio = [], []
    offset = 0
    for i, row in enumerate(lines):
        destination = data / f"line-{i+1}.wav"
        if retry and i != retry[1]:
            shutil.copyfile(retry[0] / "data" / destination.name, destination)
            _, x = wavfile.read(destination)
        else:
            print(f"Generating line {i+1} of {len(lines)}", flush=True)
            if speak is None:
                speak = synth(voice_id)
            x = speak(row.get("pronunciation") or row["text"], row["speed"])
            if not len(x) or not np.isfinite(x).all() or np.abs(x).max() < 0.001:
                raise ValueError(f"Empty line {i+1}")
            x = (np.clip(x, -1, 1) * 32767).astype(np.int16)
            wavfile.write(destination, voice.SR, x)
        timeline.append(dict(i=i, text=row["text"], start=offset/voice.SR, end=(offset+len(x))/voice.SR))
        gap = np.zeros(round(voice.SR * row["gap"]), dtype=np.int16)
        audio.extend([x, gap])
        offset += len(x)+len(gap)
    wavfile.write(data / "narration.wav", voice.SR, np.concatenate(audio))
    save(data / "lines.json", dict(duration=offset/voice.SR, lines=timeline))


def build(rows, voice_id=DEFAULT, source=None, retry=None, output=LOCAL / "takes"):
    started = time.monotonic()
    if not rows or any(not words.norm(r["text"]) for r in rows):
        raise ValueError("Provide English speech on each line")
    lines = [dict(text=r["text"].strip(), speed=float(r.get("speed", 1)),
                  pronunciation=r.get("pronunciation", "").strip(), gap=float(r.get("gap", .22))) for r in rows]
    if any(not .5 <= r["speed"] <= 2 or not 0 <= r["gap"] <= 10 for r in lines):
        raise ValueError("Use speed 0.5–2 and gaps of 0–10 seconds")
    if retry:
        parent, index = retry
        prior = inputs.read(parent / "script.json")
        provenance = inputs.verify_bundle(parent)
        if provenance.get("script_sha256") != inputs.digest(parent / "script.json"):
            raise ValueError("Prior script changed. Open the original take to retry.")
        if source or prior["voice"] != voice_id or not 0 <= index < len(lines) or len(lines) != len(prior["lines"]):
            raise ValueError("Retry requires the same generated voice and line count")
        for i, old in enumerate(prior["lines"]):
            if i != index and lines[i] != old:
                raise ValueError("Only edit the line being retried")
            if inputs.digest(parent / "data" / f"line-{i+1}.wav") != prior["line_hashes"][i]:
                raise ValueError("Original line changed")
    take = uuid.uuid4().hex
    folder = output / (".pending-" + take)
    data = folder / "data"
    data.mkdir(parents=True)
    try:
        script = dict(voice="imported" if source else voice_id, lines=lines, take=take)
        if retry:
            script.update(parent=prior["take"], retried_line=index+1)
        if source:
            source = Path(source).resolve(strict=True)
            script["recording"] = str(source)
            original = inputs.digest(source)
        else:
            generate(data, lines, voice_id, retry)
            script["line_hashes"] = [inputs.digest(data / f"line-{i+1}.wav") for i in range(len(lines))]
        save(folder / "script.json", script)
        print("Aligning speech", flush=True)
        cmd = [sys.executable, "-B", words.__file__, str(folder)]
        if source:
            cmd.extend(["--audio", str(source)])
        subprocess.run(cmd, check=True, env={**os.environ, "HF_HUB_OFFLINE":"1"})
        manifest = inputs.read(data / inputs.PROVENANCE)
        if source:
            count = len(inputs.read(data / "words.json"))
            if len(manifest["estimated_word_indices"]) > count * .6:
                raise ValueError("Too few matching words. Check the recording and script.")
            if original != inputs.digest(source):
                raise ValueError("Recording changed during import")
            manifest.update(mode="imported", source_path=str(source), source_sha256=original)
        manifest.update(take=take, voice=script["voice"], script_sha256=inputs.digest(folder / "script.json"),
                        voice_sha256=inputs.voice_identity(script), elapsed=time.monotonic()-started,
                        files={name: inputs.digest(data/name) for name in inputs.DATA_FILES})
        save(data / inputs.PROVENANCE, manifest)
        inputs.verify_bundle(folder)
        inputs.verify_audio_source(folder, script, manifest)
        result = output / take
        folder.rename(result)
        return result
    except BaseException:
        shutil.rmtree(folder, ignore_errors=True)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("script", type=Path)
    parser.add_argument("--voice", choices=VOICES, default=DEFAULT)
    parser.add_argument("--audio", type=Path)
    parser.add_argument("--audition", action="store_true")
    parser.add_argument("--retry", type=Path)
    parser.add_argument("--line", type=int)
    parser.add_argument("--out", type=Path, default=LOCAL / "takes")
    args = parser.parse_args()
    if bool(args.retry) != (args.line is not None):
        parser.error("Specify both --retry TAKE_DIRECTORY and --line NUMBER")
    rows = load_script(args.script)
    if args.audition:
        if len(rows) != 1 or args.retry or args.audio:
            parser.error("Audition requires one generated line")
        target = LOCAL / "auditions" / uuid.uuid4().hex
        (target / "data").mkdir(parents=True)
        row = rows[0]
        rate = float(row.get("speed", 1))
        if not .5 <= rate <= 2:
            parser.error("Choose a speed between 0.5 and 2")
        generate(target / "data", [dict(row, speed=rate, gap=0)], args.voice, None)
        print(target)
        sys.exit(0)
    print(build(rows, args.voice, args.audio,
                (args.retry, args.line-1) if args.retry else None, args.out))
