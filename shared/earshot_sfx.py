"""Optional, seeded Earshot WAV cache for the engines' existing audio bus."""
import base64
from hashlib import sha256
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import wave


SOUNDS = {
    "shutter": ("camera/shutter", .45),
    "type": ("keyboard/mechanical", .30),
    "bell": ("bell/desk", .75),
    "whoosh": ("whoosh/airy", .55),
    "thump": ("thump/door", .32),
    "cash": ("cash_register/open", .75),
    "stamp": ("stamp/press", .36),
}


def wav_bytes(path):
    with wave.open(str(path), "rb") as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, 48000):
            raise ValueError("Expected 48 kHz mono PCM16 Foley")
        frames = wav.getnframes()
        if not 0 < frames <= 48000 * 3 or len(wav.readframes(frames)) != frames * 2:
            raise ValueError("Incomplete or oversized Foley sample")
    return path.read_bytes()


def load_samples(cue_types, cache: Path):
    requested = sorted(SOUNDS.keys() & set(cue_types))
    if not requested:
        return {}
    try:
        from earshot.make import make
        try:
            release = version("earshot")
        except PackageNotFoundError:
            release = "local"
        cache.mkdir(parents=True, exist_ok=True)
    except Exception as exc:
        print(f"Foley unavailable, using built-in sounds: {exc}", file=sys.stderr)
        return {}

    samples = {}
    for cue in requested:
        sound, duration = SOUNDS[cue]
        key = sha256(f"v1:{release}:{sound}:{duration}:seed0:mono:48k:pcm16".encode()).hexdigest()[:16]
        path = cache / f"{cue}-{key}.wav"
        try:
            try:
                raw = wav_bytes(path)
            except (OSError, EOFError, ValueError, wave.Error):
                with TemporaryDirectory(dir=cache) as scratch:
                    fresh = Path(scratch) / "sound.wav"
                    make(sound=sound, out=str(fresh), dur=duration, seed=0,
                         mono=True, sr=48000, bits=16)
                    raw = wav_bytes(fresh)
                    fresh.replace(path)
            samples[cue] = base64.b64encode(raw).decode("ascii")
        except Exception as exc:
            print(f"Foley {cue!r} unavailable, using built-in sound: {exc}", file=sys.stderr)
    return samples
