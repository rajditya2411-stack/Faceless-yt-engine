"""Optional, seeded Earshot WAV cache for the engines' existing audio bus.

When the external `earshot` package is unavailable, synthesizes crisp deterministic
48 kHz mono PCM16 foley WAVs using NumPy and caches them in the project's foley folder.
"""
import base64
from hashlib import sha256
from importlib.metadata import PackageNotFoundError, version
import os
from pathlib import Path
import struct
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


def _synth_builtin_pcm16(cue: str, duration: float, sr: int = 48000) -> bytes:
    """Synthesize deterministic 48 kHz mono PCM16 foley WAV bytes via NumPy."""
    import io
    import numpy as np

    n = max(256, int(round(duration * sr)))
    t = np.arange(n, dtype=np.float64) / sr
    rng = np.random.default_rng(abs(hash(("foley-v1", cue))) % (2**32))
    noise = rng.standard_normal(n)

    if cue == "shutter":
        c1 = np.exp(-t / 0.008) * (noise * 0.7 + np.sin(2 * np.pi * 2400 * t) * 0.3)
        t2 = np.maximum(0.0, t - 0.055)
        c2 = np.where(t >= 0.055, np.exp(-t2 / 0.012) * (noise * 0.65 + np.sin(2 * np.pi * 1750 * t2) * 0.35), 0.0)
        y = (c1 + 0.8 * c2) * 0.85
    elif cue == "type":
        y = np.exp(-t / 0.006) * (noise * 0.45 + np.sin(2 * np.pi * 1900 * t) * 0.4 + np.sin(2 * np.pi * 420 * t) * 0.25) * 0.85
    elif cue == "bell":
        env = np.exp(-t / 0.22)
        y = env * (0.55 * np.sin(2 * np.pi * 1568 * t) + 0.30 * np.sin(2 * np.pi * 3136 * t) + 0.15 * np.sin(2 * np.pi * 4120 * t))
    elif cue == "whoosh":
        center = duration * 0.45
        env = np.exp(-0.5 * ((t - center) / (duration * 0.18)) ** 2)
        sweep = np.sin(2 * np.pi * (140 + 480 * (t / max(0.01, duration))) * t)
        k = np.ones(12) / 12.0
        lp = np.convolve(noise, k, mode="same")
        y = env * (0.75 * lp + 0.25 * sweep) * 0.85
    elif cue == "thump":
        freq = 120 * np.exp(-t / 0.05) + 48
        y = np.exp(-t / 0.065) * np.sin(2 * np.pi * freq * t) * 0.9
    elif cue == "cash":
        ding_t = np.maximum(0.0, t - 0.08)
        drawer = np.exp(-t / 0.03) * (noise * 0.5 + np.sin(2 * np.pi * 340 * t) * 0.4)
        ding = np.where(t >= 0.08, np.exp(-ding_t / 0.24) * (0.65 * np.sin(2 * np.pi * 2217 * ding_t) + 0.35 * np.sin(2 * np.pi * 4435 * ding_t)), 0.0)
        y = (0.55 * drawer + 0.8 * ding) * 0.85
    else:  # stamp
        y = (np.exp(-t / 0.028) * np.sin(2 * np.pi * 140 * t) * 0.75 + np.exp(-t / 0.010) * noise * 0.4) * 0.9

    peak = float(np.max(np.abs(y))) or 1.0
    pcm = np.clip(y / max(1.0, peak) * 0.88 * 32767.0, -32768, 32767).astype("<i2")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wv:
        wv.setnchannels(1)
        wv.setsampwidth(2)
        wv.setframerate(sr)
        wv.writeframes(pcm.tobytes())
    return buf.getvalue()


def _load_bgm_engine():
    """Lazily import bgm-engine/engine.py so both engines can load all 31 studio cues."""
    import importlib.util
    mod_path = Path(__file__).resolve().parents[1] / "bgm-engine" / "engine.py"
    if not mod_path.is_file():
        return None
    spec = importlib.util.spec_from_file_location("bgm_engine_mod", mod_path)
    if spec is None or spec.loader is None:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def load_samples(cue_types, cache: Path):
    req_set = set(cue_types or ())
    requested = sorted(SOUNDS.keys() & req_set)
    extra_cues = sorted(req_set - SOUNDS.keys())
    bgm_mod = _load_bgm_engine() if extra_cues else None
    bgm_resolved = {}
    if bgm_mod is not None:
        for cue in extra_cues:
            rid = bgm_mod.resolve_cue_id(cue)
            if rid is not None:
                bgm_resolved[cue] = rid
    if not requested and not bgm_resolved:
        return {}
    make = None
    release = "builtin-v1"
    try:
        from earshot.make import make as _earshot_make
        make = _earshot_make
        try:
            release = version("earshot")
        except PackageNotFoundError:
            release = "local"
    except Exception:
        make = None
    try:
        cache.mkdir(parents=True, exist_ok=True)
    except Exception as exc:
        print(f"Foley cache unavailable, using built-in sounds: {exc}", file=sys.stderr)
        return {}

    samples = {}
    for cue in requested:
        sound, duration = SOUNDS[cue]
        mode_tag = "earshot" if make is not None else "builtin"
        key = sha256(f"v1:{mode_tag}:{release}:{sound}:{duration}:seed0:mono:48k:pcm16".encode()).hexdigest()[:16]
        path = cache / f"{cue}-{key}.wav"
        try:
            try:
                raw = wav_bytes(path)
            except (OSError, EOFError, ValueError, wave.Error):
                with TemporaryDirectory(dir=cache) as scratch:
                    fresh = Path(scratch) / "sound.wav"
                    if make is not None:
                        make(sound=sound, out=str(fresh), dur=duration, seed=0,
                             mono=True, sr=48000, bits=16)
                    else:
                        fresh.write_bytes(_synth_builtin_pcm16(cue, duration))
                    raw = wav_bytes(fresh)
                    fresh.replace(path)
            samples[cue] = base64.b64encode(raw).decode("ascii")
        except Exception as exc:
            print(f"Foley {cue!r} unavailable, using built-in sound: {exc}", file=sys.stderr)
    # Load any targeted Type-2 cue IDs from bgm-engine (prefer earshot when installed)
    sfx_backend = os.environ.get("ECHO_SFX_BACKEND", "auto").strip().lower() or "auto"
    for cue, rid in sorted(bgm_resolved.items()):
        try:
            raw = bgm_mod.render_cue_wav_bytes(rid, sr=48000, use_cache=True, backend=sfx_backend)
            key = sha256(f"bgm-v2:{sfx_backend}:{rid}".encode()).hexdigest()[:16]
            path = cache / f"{rid}-{key}.wav"
            if not path.is_file():
                path.write_bytes(raw)
            samples[cue] = base64.b64encode(wav_bytes(path)).decode("ascii")
        except Exception as exc:
            print(f"BGM cue {cue!r} unavailable: {exc}", file=sys.stderr)
    return samples
