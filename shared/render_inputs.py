"""Prepare and snapshot the narration inputs consumed by both renderers."""
import hashlib
import json
import math
import shutil
import sqlite3
import subprocess
import tempfile
import time
import wave
from contextlib import closing, contextmanager
from pathlib import Path


DATA_FILES = ("narration.wav", "lines.json", "words.json")
VOICE_SCRIPT = Path(__file__).resolve().with_name("voice.py")
WORDS_SCRIPT = Path(__file__).resolve().with_name("words.py")
PROVENANCE = "audio-provenance.json"
AUDIO_FIELDS = ("voice", "speed", "lead", "outro", "gap")


def build_atempo_filter(speed):
    """Build a pitch-preserving FFmpeg atempo filter chain for imported audio."""
    try:
        factor = float(speed)
    except (TypeError, ValueError):
        return []
    if not math.isfinite(factor) or factor <= 0:
        raise ValueError(f"Invalid audio speed factor: {speed}")
    if abs(factor - 1.0) < 1e-3:
        return []
    if not 0.5 <= factor <= 2.5:
        raise ValueError(f"Audio speed {factor}x is outside safe range [0.5, 2.5]")
    stages = []
    remaining = factor
    while remaining > 2.0:
        stages.append("atempo=2.0")
        remaining /= 2.0
    while remaining < 0.5:
        stages.append("atempo=0.5")
        remaining /= 0.5
    stages.append(f"atempo={remaining:.4f}")
    return ["-af", ",".join(stages)]


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, value):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as file:
        temporary = Path(file.name)
        try:
            file.write((json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode())
        except BaseException:
            file.close()
            temporary.unlink(missing_ok=True)
            raise
    try:
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


@contextmanager
def workspace_lock(file):
    with closing(sqlite3.connect(file, timeout=30)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        yield


def voice_identity(script):
    fields = {key: script.get(key) for key in AUDIO_FIELDS}
    fields["lines"] = [
        {key: line.get(key) for key in ("text", "break", "gap")} for line in script["lines"]
    ]
    return hashlib.sha256(json.dumps(fields, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def audio_source(project, script, provenance):
    name = script.get("audioSource") or provenance.get("source_path")
    return (project / name).resolve() if name else None


def verify_audio_source(project, script, provenance):
    source = audio_source(project, script, provenance)
    if source is None and provenance.get("mode") != "imported":
        return
    if source is None or not source.is_file():
        raise ValueError(f"Imported narration source is missing: {source}")
    if provenance.get("mode") != "imported" or digest(source) != provenance.get("source_sha256"):
        raise ValueError("Imported audio source changed or needs alignment")


def verify_bundle(root, *, data_dir=None):
    script, data = read(root / "script.json"), data_dir if data_dir is not None else root / "data"
    timing, words = read(data / "lines.json"), read(data / "words.json")
    manifest = data / PROVENANCE
    provenance = read(manifest) if manifest.exists() else {"method": "legacy_unknown"}
    if provenance.get("pending"):
        raise ValueError("Interrupted narration preparation. Run --audio to rebuild the bundle.")
    if "voice_sha256" in provenance and (
        provenance["voice_sha256"] != voice_identity(script) or
        any(provenance["files"].get(name) != digest(data / name) for name in DATA_FILES)
    ):
        raise ValueError("Stale narration or timing bundle. Run --audio to rebuild it.")
    lines = timing["lines"]
    spoken = [line["text"] for line in script["lines"]]
    if not lines or any("text" in line for line in lines) and [line.get("text") for line in lines] != spoken:
        raise ValueError("Narration lines differ from the script. Run --audio.")
    if len(lines) != len(spoken) or not words:
        raise ValueError("Narration timing has incomplete line or word coverage.")
    duration = timing["duration"]
    with wave.open(str(data / "narration.wav"), "rb") as wav:
        audio_duration = wav.getnframes() / wav.getframerate()
    if not math.isfinite(duration) or duration <= 0 or abs(audio_duration-duration) > .025:
        raise ValueError("Narration audio duration does not match lines.json.")
    end = 0
    for line in lines:
        start, stop = line["start"], line["end"]
        if not end <= start < stop <= duration + .002:
            raise ValueError("Narration line timing is out of order or outside the audio.")
        end = stop
    previous, seen = (-1, 0), set()
    legacy_drift = []
    for word in words:
        index, start, stop = word["line"], word["s"], word["e"]
        if (type(index) is not int or not 0 <= index < len(lines) or
                not lines[index]["start"]-.002 <= start <= stop <= lines[index]["end"]+.002 or
                index < previous[0] or not str(word["w"]).strip()):
            raise ValueError(f"Invalid word timing at line {index}: {word}")
        if index == previous[0] and start < previous[1]:
            if provenance.get("method") != "legacy_unknown" or previous[1]-start > .05:
                raise ValueError(f"Word timing runs backwards at line {index}: {word}")
            legacy_drift.append({"line": index, "word": word["w"], "at": start})
        previous = index, max(previous[1], start) if index == previous[0] else start
        seen.add(index)
    if seen != set(range(len(lines))):
        raise ValueError("At least one narration line has no word timings.")
    return {**provenance, "legacy_clock_advisories": legacy_drift} if legacy_drift else provenance


def prepare_audio(project, python, voice, words):
    data = project / "data"
    data.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="faceless-audio-") as folder:
        root = Path(folder)
        shutil.copyfile(project / "script.json", root / "script.json")
        profile = {}
        for name, step in (("voice_s", voice), ("alignment_s", words)):
            started = time.perf_counter()
            subprocess.run([str(python), str(step), str(root)], check=True)
            profile[name] = round(time.perf_counter()-started, 3)
        staged = root / "data"
        provenance_file = staged / PROVENANCE
        provenance = read(provenance_file) if provenance_file.exists() else {"method": "unknown"}
        provenance.update(voice_sha256=voice_identity(read(root / "script.json")), preparation=profile,
                          files={name: digest(staged / name) for name in DATA_FILES})
        write_json(provenance_file, provenance)
        verify_bundle(root)
        with workspace_lock(data / ".audio.sqlite"):
            if voice_identity(read(project / "script.json")) != provenance["voice_sha256"]:
                raise ValueError("The narration script changed during audio preparation. Run --audio again.")
            write_json(data / PROVENANCE, {"pending": True})
            for name in (*DATA_FILES, "words.txt", PROVENANCE):
                atomic_copy(staged / name, data / name)


def atomic_copy(source, target):
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as file:
        temporary = Path(file.name)
        file.close()
    try:
        shutil.copyfile(source, temporary)
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)


def snapshot(project, root):
    data = project / "data"
    (root / "data").mkdir()
    with workspace_lock(data / ".audio.sqlite"):
        shutil.copyfile(project / "script.json", root / "script.json")
        for name in (*DATA_FILES, PROVENANCE):
            if name != PROVENANCE or (data / name).is_file():
                shutil.copyfile(data / name, root / "data" / name)
        for name in ("story.js", "index.html"):
            if (project / name).is_file():
                shutil.copyfile(project / name, root / name)
    return verify_bundle(root)


def publish_preview(project, root, mix):
    data = project / "data"
    with workspace_lock(data / ".audio.sqlite"):
        if (digest(project / "script.json") == digest(root / "script.json") and
                all(digest(data / name) == digest(root / "data" / name) for name in DATA_FILES)):
            atomic_copy(mix, data / "mix.wav")
