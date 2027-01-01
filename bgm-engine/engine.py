"""BGM Engine — Deterministic 48 kHz studio SFX & full-reel BGM synthesizer for ECHO & DEXON.

Strictly distinguishes TWO sound types:
  - Type 1 ("bed"): Full-reel background music (or section-scoped segment beds),
    stereo 48 kHz, voice-band EQ-carved (300 Hz - 3 kHz gently dipped), instant attack.
  - Type 2 ("cue"): Targeted SFX firing on specific words, cuts, transitions, or reveals.

Zero funny/comedy/cartoon sounds. Pure NumPy + stdlib (zero extra dependencies).
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import math
import sys
import wave
from pathlib import Path

import numpy as np

ENGINE_DIR = Path(__file__).resolve().parent
REGISTRY_PATH = ENGINE_DIR / "registry.json"
CACHE_DIR = ENGINE_DIR / ".cache"
LIBRARY_DIR = ENGINE_DIR / "library"
LIBRARY_MANIFEST_PATH = LIBRARY_DIR / "manifest.json"
DEFAULT_SR = 48000


def load_library_manifest() -> dict:
    if not LIBRARY_MANIFEST_PATH.is_file():
        return {"tracks": []}
    return json.loads(LIBRARY_MANIFEST_PATH.read_text(encoding="utf-8"))


def list_library_tracks(channel: str | None = None) -> list[dict]:
    tracks = load_library_manifest().get("tracks", [])
    if channel:
        ch = channel.lower()
        tracks = [t for t in tracks if ch in [c.lower() for c in t.get("channels", [])]]
    return tracks


def _resolve_library_track(name: str) -> dict | None:
    key = (name or "").strip().lower()
    if key.startswith("library:"):
        key = key[len("library:"):].strip()
    for tr in load_library_manifest().get("tracks", []):
        if tr.get("id", "").lower() == key:
            return tr
    return None


def load_registry() -> dict:
    return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))


def list_ids(kind: str | None = None, channel: str | None = None) -> list[dict]:
    reg = load_registry()
    rows = []
    if kind in (None, "bed"):
        rows.extend(reg["beds"])
    if kind in (None, "cue"):
        rows.extend(reg["cues"])
    if channel:
        ch = channel.lower()
        rows = [r for r in rows if ch in [c.lower() for c in r.get("channels", [])]]
    return rows


def resolve_cue_id(name: str) -> str | None:
    reg = load_registry()
    key = (name or "").strip().lower()
    cue_ids = {c["id"] for c in reg["cues"]}
    if key in cue_ids:
        return key
    mapped = reg.get("aliases", {}).get(key)
    if mapped in cue_ids:
        return mapped
    return None


def resolve_bed_id(name: str) -> str | None:
    reg = load_registry()
    key = (name or "").strip().lower()
    bed_ids = {b["id"] for b in reg["beds"]}
    if key in bed_ids:
        return key
    tr = _resolve_library_track(key)
    if tr is not None:
        return f"library:{tr['id']}"
    return None


def _rng(tag: str) -> np.random.Generator:
    seed = int(hashlib.sha256(f"bgm-v1:{tag}".encode()).hexdigest()[:8], 16)
    return np.random.default_rng(seed)


def _db_to_lin(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def _fft_filter(x: np.ndarray, sr: int, *, low_hz: float = 0.0, high_hz: float = 0.0, notch: tuple[float, float, float] | None = None) -> np.ndarray:
    """Zero-phase FFT shaping filter (works cleanly on 1D mono or 2D (n, 2) stereo)."""
    n = x.shape[0]
    if n < 8:
        return x
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    mag = np.ones_like(freqs, dtype=np.float64)
    if low_hz > 0:
        # Smooth 2nd-order-like high-pass rolloff
        ratio = np.maximum(freqs, 1e-3) / low_hz
        mag *= (ratio ** 2) / (1.0 + ratio ** 2)
    if high_hz > 0:
        ratio = freqs / high_hz
        mag *= 1.0 / (1.0 + ratio ** 2)
    if notch is not None:
        f_lo, f_hi, cut_db = notch
        center = math.sqrt(f_lo * f_hi)
        width = math.log(max(1.01, f_hi / max(1.0, f_lo)))
        lf = np.log(np.maximum(freqs, 1.0) / center)
        bell = np.exp(-0.5 * (lf / (width * 0.55)) ** 2)
        mag *= 10.0 ** ((cut_db * bell) / 20.0)
    if x.ndim == 1:
        spec = np.fft.rfft(x)
        return np.fft.irfft(spec * mag, n=n)
    out = np.empty_like(x, dtype=np.float64)
    for ch in range(x.shape[1]):
        out[:, ch] = np.fft.irfft(np.fft.rfft(x[:, ch]) * mag, n=n)
    return out


def _plate_verb(x: np.ndarray, sr: int, decay_s: float = 0.6, wet: float = 0.18) -> np.ndarray:
    """Compact deterministic stereo/mono Schroeder-style convolution shimmer."""
    ir_len = max(64, int(round(sr * decay_s)))
    rng = _rng(f"verb:{decay_s:.2f}")
    t = np.arange(ir_len, dtype=np.float64) / sr
    env = np.exp(-t / max(0.05, decay_s * 0.34))
    if x.ndim == 1:
        ir = _fft_filter(rng.standard_normal(ir_len) * env, sr, low_hz=180, high_hz=5500)
        ir /= (np.sqrt(np.sum(ir ** 2)) or 1.0)
        pad_n = 1 << (x.shape[0] + ir_len - 1).bit_length()
        wet_sig = np.fft.irfft(np.fft.rfft(x, pad_n) * np.fft.rfft(ir, pad_n), pad_n)[:x.shape[0]]
        return (1.0 - wet) * x + wet * wet_sig
    out = np.empty_like(x, dtype=np.float64)
    for ch in range(x.shape[1]):
        ir = _fft_filter(_rng(f"verb:{decay_s:.2f}:{ch}").standard_normal(ir_len) * env, sr, low_hz=180, high_hz=5200)
        ir /= (np.sqrt(np.sum(ir ** 2)) or 1.0)
        pad_n = 1 << (x.shape[0] + ir_len - 1).bit_length()
        wet_sig = np.fft.irfft(np.fft.rfft(x[:, ch], pad_n) * np.fft.rfft(ir, pad_n), pad_n)[:x.shape[0]]
        out[:, ch] = (1.0 - wet) * x[:, ch] + wet * wet_sig
    return out


def _soft_clip(x: np.ndarray, drive: float = 1.25) -> np.ndarray:
    return np.tanh(x * drive) / math.tanh(drive)


def _normalize_peak(x: np.ndarray, target_db: float = -1.2) -> np.ndarray:
    peak = float(np.max(np.abs(x))) or 1.0
    return x * (_db_to_lin(target_db) / peak)


def _to_wav_bytes(sig: np.ndarray, sr: int = DEFAULT_SR) -> bytes:
    """Encode float64 [-1, 1] mono (N,) or stereo (N, 2) array to PCM16 WAV bytes."""
    channels = 1 if sig.ndim == 1 else sig.shape[1]
    pcm = np.clip(sig * 32767.0, -32768, 32767).astype("<i2")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wv:
        wv.setnchannels(channels)
        wv.setsampwidth(2)
        wv.setframerate(sr)
        wv.writeframes(pcm.tobytes())
    return buf.getvalue()


def _pink_noise(rng: np.random.Generator, n: int) -> np.ndarray:
    w = rng.standard_normal(n)
    freqs = np.fft.rfftfreq(n, d=1.0)
    scale = 1.0 / np.sqrt(np.maximum(freqs, 1e-4))
    scale[0] = 0.0
    y = np.fft.irfft(np.fft.rfft(w) * scale, n=n)
    return y / (np.std(y) or 1.0)


def _note_hz(semi_from_a4: float) -> float:
    return 440.0 * (2.0 ** (semi_from_a4 / 12.0))


# ---------------------------------------------------------------------------
# TYPE 2 — TARGETED PART SFX ("cue") SYNTHESIZERS (48 kHz mono float64)
# ---------------------------------------------------------------------------

def synthesize_cue(cue_id: str, *, sr: int = DEFAULT_SR, duration: float | None = None) -> np.ndarray:
    resolved = resolve_cue_id(cue_id)
    if resolved is None:
        raise ValueError(f"Unknown bgm-engine cue: {cue_id!r}")
    reg = load_registry()
    meta = next(c for c in reg["cues"] if c["id"] == resolved)
    dur = float(duration if duration is not None else meta["duration"])
    n = max(256, int(round(dur * sr)))
    t = np.arange(n, dtype=np.float64) / sr
    u = t / max(1e-4, dur)
    rng = _rng(f"cue:{resolved}")
    white = rng.standard_normal(n)
    pink = _pink_noise(rng, n)

    if resolved == "whoosh_tight":
        env = np.exp(-0.5 * ((u - 0.42) / 0.19) ** 2)
        body = _fft_filter(pink, sr, low_hz=260, high_hz=3600)
        sweep = np.sin(2 * np.pi * np.cumsum(260 + 2100 * (u ** 1.3)) / sr)
        y = env * (0.82 * body + 0.18 * sweep)
    elif resolved == "whoosh_low":
        env = np.exp(-0.5 * ((u - 0.46) / 0.22) ** 2)
        body = _fft_filter(pink, sr, low_hz=55, high_hz=680)
        sub = np.sin(2 * np.pi * np.cumsum(95 + 160 * np.sin(np.pi * u)) / sr)
        y = env * (0.70 * body + 0.30 * sub)
    elif resolved == "shutter_snap":
        c1 = np.exp(-t / 0.007) * (0.68 * _fft_filter(white, sr, low_hz=900, high_hz=6500) + 0.32 * np.sin(2 * np.pi * 2450 * t))
        t2 = np.maximum(0.0, t - 0.048)
        c2 = np.where(t >= 0.048, np.exp(-t2 / 0.011) * (0.64 * _fft_filter(white, sr, low_hz=700, high_hz=5200) + 0.36 * np.sin(2 * np.pi * 1780 * t2)), 0.0)
        y = c1 + 0.82 * c2
    elif resolved == "wipe_clean":
        env = np.sin(np.pi * np.clip(u, 0, 1)) ** 1.5
        body = _fft_filter(white, sr, low_hz=1200, high_hz=7200)
        y = env * body * 0.85
    elif resolved == "riser_short":
        env = (u ** 2.4) * np.clip((1.0 - u) / 0.05, 0.0, 1.0)
        f = 160.0 * (8.0 ** u)
        tone = np.sin(2 * np.pi * np.cumsum(f) / sr)
        air = _fft_filter(pink, sr, low_hz=600, high_hz=6000)
        y = env * (0.55 * air + 0.45 * tone)
    elif resolved == "riser_tension":
        env = (u ** 2.0) * np.clip((1.0 - u) / 0.04, 0.0, 1.0)
        # Shepard-style stacked octaves gliding upward
        y = np.zeros(n, dtype=np.float64)
        for oct_off in range(-2, 3):
            pos = (u + oct_off * 0.25) % 1.0
            hz = 55.0 * (2.0 ** (pos * 4.0))
            weight = np.sin(np.pi * pos) ** 2
            y += weight * np.sin(2 * np.pi * np.cumsum(hz) / sr)
        y = _fft_filter(y / 3.0, sr, low_hz=70, high_hz=3200) + 0.42 * _fft_filter(pink, sr, low_hz=900, high_hz=6500)
        y *= env
    elif resolved == "reverse_swell":
        env = (u ** 3.2) * np.clip((1.0 - u) / 0.03, 0.0, 1.0)
        chord = (np.sin(2 * np.pi * 220 * t) + 0.7 * np.sin(2 * np.pi * 330 * t) + 0.5 * np.sin(2 * np.pi * 440 * t)) / 2.2
        y = _plate_verb(env * (0.65 * chord + 0.35 * _fft_filter(pink, sr, low_hz=400, high_hz=4500)), sr, 0.35, 0.25)
    elif resolved == "sub_drop":
        f = 92.0 * np.exp(-t / 0.16) + 32.0
        env = np.clip(t / 0.008, 0, 1) * np.exp(-t / 0.28)
        y = _soft_clip(env * (np.sin(2 * np.pi * np.cumsum(f) / sr) + 0.18 * np.sin(2 * np.pi * np.cumsum(f * 2) / sr)), 1.3)
    elif resolved == "boom_soft":
        f = 84.0 * np.exp(-t / 0.18) + 38.0
        env = np.clip(t / 0.010, 0, 1) * np.exp(-t / 0.34)
        low = np.sin(2 * np.pi * np.cumsum(f) / sr)
        rumble = _fft_filter(pink, sr, low_hz=40, high_hz=260) * np.exp(-t / 0.28)
        y = _plate_verb(_soft_clip(env * low + 0.32 * rumble, 1.2), sr, 0.7, 0.26)
    elif resolved == "thump_editorial":
        f = 135.0 * np.exp(-t / 0.038) + 48.0
        env = np.clip(t / 0.003, 0, 1) * np.exp(-t / 0.068)
        click = _fft_filter(white, sr, low_hz=300, high_hz=1800) * np.exp(-t / 0.006)
        y = _soft_clip(env * np.sin(2 * np.pi * np.cumsum(f) / sr) + 0.24 * click, 1.25)
    elif resolved == "hit_verdict":
        f = 105.0 * np.exp(-t / 0.09) + 52.0
        low = np.exp(-t / 0.22) * np.sin(2 * np.pi * np.cumsum(f) / sr)
        metal = np.exp(-t / 0.16) * (0.42 * np.sin(2 * np.pi * 622.25 * t) + 0.30 * np.sin(2 * np.pi * 933.0 * t) + 0.18 * np.sin(2 * np.pi * 1410.0 * t))
        transient = np.exp(-t / 0.008) * _fft_filter(white, sr, low_hz=700, high_hz=5000)
        y = _plate_verb(_soft_clip(low + 0.48 * metal + 0.35 * transient, 1.3), sr, 0.5, 0.22)
    elif resolved == "strike_slash":
        env = np.exp(-u / 0.24) * np.clip(u / 0.05, 0, 1)
        slash = _fft_filter(white, sr, low_hz=1600, high_hz=7500)
        snap = np.exp(-t / 0.012) * np.sin(2 * np.pi * np.cumsum(1400 * np.exp(-t / 0.03) + 320) / sr)
        y = 0.72 * env * slash + 0.38 * snap
    elif resolved == "slam_stamp":
        low = np.exp(-t / 0.045) * np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t / 0.028) + 58) / sr)
        snap = np.exp(-t / 0.009) * _fft_filter(white, sr, low_hz=450, high_hz=3200)
        y = _soft_clip(0.82 * low + 0.55 * snap, 1.35)
    elif resolved == "key_tick":
        y = np.exp(-t / 0.0045) * (0.55 * _fft_filter(white, sr, low_hz=1800, high_hz=7000) + 0.45 * np.sin(2 * np.pi * 2100 * t))
    elif resolved == "type_mech":
        c1 = np.exp(-t / 0.0055) * (0.48 * _fft_filter(white, sr, low_hz=1200, high_hz=5800) + 0.35 * np.sin(2 * np.pi * 1850 * t) + 0.22 * np.sin(2 * np.pi * 380 * t))
        t2 = np.maximum(0.0, t - 0.038)
        c2 = np.where(t >= 0.038, np.exp(-t2 / 0.004) * _fft_filter(white, sr, low_hz=900, high_hz=4200) * 0.32, 0.0)
        y = c1 + c2
    elif resolved == "cursor_click":
        y = np.exp(-t / 0.0038) * (0.5 * np.sin(2 * np.pi * np.cumsum(2600 * np.exp(-t / 0.007) + 900) / sr) + 0.4 * _fft_filter(white, sr, low_hz=2000, high_hz=7500))
    elif resolved == "scroll_blip":
        y = np.exp(-t / 0.011) * np.sin(2 * np.pi * np.cumsum(720 - 240 * u) / sr)
    elif resolved == "data_ping":
        y = np.exp(-t / 0.095) * (0.68 * np.sin(2 * np.pi * 1318.5 * t) + 0.32 * np.sin(2 * np.pi * 2637.0 * t))
        y = _plate_verb(y, sr, 0.26, 0.16)
    elif resolved == "glitch_micro":
        # Restrained 3-slice digital packet click (never harsh ear-rape)
        slices = np.sin(2 * np.pi * np.where(u < 0.33, 1480, np.where(u < 0.66, 2220, 990)) * t)
        gate = ((np.floor(u * 9) % 2) == 0).astype(np.float64)
        nz = _fft_filter(white, sr, low_hz=1500, high_hz=6800)
        y = np.exp(-u / 0.65) * (0.45 * slices * gate + 0.35 * nz * gate)
    elif resolved == "card_deal":
        env = np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.028)
        y = env * (0.76 * _fft_filter(pink, sr, low_hz=700, high_hz=5200) + 0.24 * np.sin(2 * np.pi * 420 * t))
    elif resolved == "scan_sweep":
        env = np.sin(np.pi * np.clip(u, 0, 1)) ** 1.1
        f = 880.0 + 1800.0 * u
        tone = np.sin(2 * np.pi * np.cumsum(f) / sr) * 0.42
        air = _fft_filter(white, sr, low_hz=1400, high_hz=5200) * 0.28
        y = env * (tone + air)
    elif resolved == "terminal_lock":
        t2 = np.maximum(0.0, t - 0.075)
        n1 = np.exp(-t / 0.065) * np.sin(2 * np.pi * 659.25 * t)
        n2 = np.where(t >= 0.075, np.exp(-t2 / 0.095) * np.sin(2 * np.pi * 987.77 * t2), 0.0)
        y = _plate_verb(n1 + 0.9 * n2, sr, 0.22, 0.14)
    elif resolved == "tick_clock":
        body = np.exp(-t / 0.0042) * np.sin(2 * np.pi * 3200 * t)
        wood = np.exp(-t / 0.009) * np.sin(2 * np.pi * 880 * t)
        air = np.exp(-t / 0.003) * _fft_filter(white, sr, low_hz=2000, high_hz=7200)
        y = 0.48 * body + 0.36 * wood + 0.32 * air
    elif resolved == "heartbeat_sub":
        t2 = np.maximum(0.0, t - 0.19)
        lub = np.exp(-t / 0.065) * np.sin(2 * np.pi * np.cumsum(78 * np.exp(-t / 0.04) + 42) / sr)
        dub = np.where(t >= 0.19, 0.72 * np.exp(-t2 / 0.055) * np.sin(2 * np.pi * np.cumsum(68 * np.exp(-t2 / 0.04) + 38) / sr), 0.0)
        y = _fft_filter(_soft_clip(lub + dub, 1.25), sr, low_hz=28, high_hz=190)
    elif resolved == "switch_toggle":
        c1 = np.exp(-t / 0.006) * (0.55 * _fft_filter(white, sr, low_hz=900, high_hz=4800) + 0.45 * np.sin(2 * np.pi * 1100 * t))
        th = np.exp(-t / 0.018) * np.sin(2 * np.pi * 240 * t) * 0.65
        y = c1 + th
    elif resolved == "metal_latch":
        c1 = np.exp(-t / 0.012) * (0.55 * _fft_filter(white, sr, low_hz=1100, high_hz=5600) + 0.45 * np.sin(2 * np.pi * 1450 * t))
        t2 = np.maximum(0.0, t - 0.06)
        c2 = np.where(t >= 0.06, np.exp(-t2 / 0.025) * (0.45 * np.sin(2 * np.pi * 520 * t2) + 0.35 * np.sin(2 * np.pi * 2180 * t2)), 0.0)
        y = _soft_clip(c1 + 0.85 * c2, 1.2)
    elif resolved == "paper_slide":
        env = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.9
        y = env * _fft_filter(pink, sr, low_hz=350, high_hz=2800)
    elif resolved == "ink_mark":
        env = np.clip(u / 0.12, 0, 1) * np.clip((1.0 - u) / 0.25, 0, 1)
        flutter = 0.82 + 0.18 * np.sin(2 * np.pi * 34 * t)
        y = env * flutter * _fft_filter(pink, sr, low_hz=900, high_hz=4600)
    elif resolved == "glass_chime":
        env = np.exp(-t / 0.26) * np.clip(t / 0.004, 0, 1)
        y = env * (0.52 * np.sin(2 * np.pi * 1760 * t) + 0.28 * np.sin(2 * np.pi * 2637 * t) + 0.20 * np.sin(2 * np.pi * 4186 * t))
        y = _plate_verb(y, sr, 0.45, 0.24)
    elif resolved == "resolve_tone":
        env = np.clip(t / 0.035, 0, 1) * np.exp(-t / 0.48)
        chord = (0.45 * np.sin(2 * np.pi * 220 * t) + 0.32 * np.sin(2 * np.pi * 329.63 * t) + 0.23 * np.sin(2 * np.pi * 440 * t))
        y = _plate_verb(_fft_filter(env * chord, sr, low_hz=90, high_hz=2600), sr, 0.65, 0.28)
    elif resolved == "low_rise":
        # Deep resonant sub-bass harmonic swell building smoothly without harsh top fizz
        env = (u ** 2.15) * np.clip((1.0 - u) / 0.04, 0.0, 1.0)
        f = 48.0 * (3.6 ** (u ** 1.15))
        sub = np.sin(2 * np.pi * np.cumsum(f) / sr)
        h2 = 0.34 * np.sin(2 * np.pi * np.cumsum(f * 2.0) / sr)
        air = 0.16 * _fft_filter(pink, sr, low_hz=90, high_hz=680)
        y = _soft_clip(env * (sub + h2 + air), 1.25)
    elif resolved == "inertia_ramp":
        # Velocity-ramped ease-in-out whoosh terminating in a damped low-end settle
        speed = np.sin(np.pi * np.clip(u, 0.0, 1.0)) ** 1.8
        air = _fft_filter(pink, sr, low_hz=180, high_hz=4200) * speed
        sweep_f = 130.0 + 980.0 * (u ** 2.2) * np.clip(1.0 - (u - 0.72) * 2.4, 0.18, 1.0)
        body = 0.28 * speed * np.sin(2 * np.pi * np.cumsum(sweep_f) / sr)
        t_hit = np.maximum(0.0, t - 0.68 * dur)
        hit = np.where(t >= 0.68 * dur, np.exp(-t_hit / 0.075) * np.sin(2 * np.pi * np.cumsum(115.0 * np.exp(-t_hit / 0.05) + 46.0) / sr), 0.0)
        y = _soft_clip(0.76 * air + body + 0.62 * hit, 1.2)
    elif resolved == "apple_keyboard":
        # Crisp low-travel laptop scissor-switch burst (softer, faster than mechanical thock)
        offsets = [0.0, 0.088, 0.162, 0.268, 0.348, 0.432]
        y = np.zeros(n, dtype=np.float64)
        for idx_k, off in enumerate(offsets):
            tk = t - off
            mask = tk >= 0.0
            tk_s = np.maximum(0.0, tk)
            scale = 0.85 + 0.15 * ((idx_k * 37) % 5) / 4.0
            pitch = 1650.0 + 180.0 * ((idx_k * 19) % 3 - 1)
            tap = np.exp(-tk_s / 0.0038) * (0.58 * _fft_filter(white, sr, low_hz=1400, high_hz=6800) + 0.30 * np.sin(2 * np.pi * pitch * tk_s))
            thock = np.exp(-tk_s / 0.0085) * 0.22 * np.sin(2 * np.pi * 430.0 * tk_s)
            y += np.where(mask, scale * (tap + thock), 0.0)
    elif resolved == "glass_shine":
        # Crystalline high-frequency sheen sweep + clean airy chime glisten
        env = np.sin(np.pi * np.clip(u, 0.0, 1.0)) ** 1.3
        shimmer = _fft_filter(white, sr, low_hz=3200, high_hz=11500) * env * 0.34
        ping_env = np.clip(t / 0.014, 0.0, 1.0) * np.exp(-t / 0.17)
        p1 = 0.46 * np.sin(2 * np.pi * 2489.0 * t)   # D#7 / crisp glass
        p2 = 0.30 * np.sin(2 * np.pi * 3729.3 * t)
        p3 = 0.22 * np.sin(2 * np.pi * 4978.0 * t)
        y = _plate_verb(shimmer + ping_env * (p1 + p2 + p3), sr, 0.38, 0.24)
    elif resolved == "gear_click":
        # Rapid damped metallic watch-gear ratchet burst for orbiting wheels / counters
        n_clicks = 8
        y = np.zeros(n, dtype=np.float64)
        for idx_g in range(n_clicks):
            off = 0.012 + idx_g * 0.044
            tg = t - off
            mask = tg >= 0.0
            tg_s = np.maximum(0.0, tg)
            env_g = 0.72 + 0.28 * (idx_g / max(1, n_clicks - 1))
            click_hz = 2500.0 + idx_g * 120.0
            metal = np.exp(-tg_s / 0.0032) * (0.58 * np.sin(2 * np.pi * click_hz * tg_s) + 0.42 * _fft_filter(white, sr, low_hz=2200, high_hz=8800))
            detent = np.exp(-tg_s / 0.0065) * 0.26 * np.sin(2 * np.pi * 760.0 * tg_s)
            y += np.where(mask, env_g * (metal + detent), 0.0)
    else:  # bell_soft
        env = np.exp(-t / 0.22) * np.clip(t / 0.003, 0, 1)
        y = env * (0.58 * np.sin(2 * np.pi * 1396.9 * t) + 0.26 * np.sin(2 * np.pi * 2793.8 * t) + 0.16 * np.sin(2 * np.pi * 3729.0 * t))
        y = _plate_verb(y, sr, 0.4, 0.2)

    return _normalize_peak(y, target_db=-1.2)


# ---------------------------------------------------------------------------
# TYPE 1 — FULL-REEL BGM ("bed") SYNTHESIZERS (48 kHz stereo float64)
# ---------------------------------------------------------------------------

def _add_stereo_note(buf: np.ndarray, start_s: float, dur_s: float, hz: float, *, sr: int, amp: float, pan: float = 0.0, kind: str = "sine", attack: float = 0.012, decay_s: float = 0.25) -> None:
    i0 = int(round(start_s * sr))
    n = int(round(dur_s * sr))
    if i0 >= buf.shape[0] or n <= 4:
        return
    i1 = min(buf.shape[0], i0 + n)
    m = i1 - i0
    t = np.arange(m, dtype=np.float64) / sr
    if kind == "tri":
        osc = (2.0 / np.pi) * np.arcsin(np.sin(2 * np.pi * hz * t))
    elif kind == "saw_soft":
        osc = (np.sin(2 * np.pi * hz * t) + 0.42 * np.sin(4 * np.pi * hz * t) + 0.20 * np.sin(6 * np.pi * hz * t)) / 1.4
    else:
        osc = np.sin(2 * np.pi * hz * t)
    env = np.clip(t / max(0.002, attack), 0.0, 1.0) * np.exp(-t / max(0.02, decay_s))
    sig = osc * env * amp
    lg = math.sqrt(0.5 * (1.0 - max(-1.0, min(1.0, pan))))
    rg = math.sqrt(0.5 * (1.0 + max(-1.0, min(1.0, pan))))
    buf[i0:i1, 0] += sig * lg
    buf[i0:i1, 1] += sig * rg


def _add_tick(buf: np.ndarray, start_s: float, sr: int, amp: float, hz: float = 2800.0, pan: float = 0.0) -> None:
    i0 = int(round(start_s * sr))
    m = min(buf.shape[0] - i0, int(0.025 * sr))
    if i0 >= buf.shape[0] or m <= 4:
        return
    t = np.arange(m, dtype=np.float64) / sr
    sig = np.exp(-t / 0.0038) * np.sin(2 * np.pi * hz * t) * amp
    lg = math.sqrt(0.5 * (1.0 - pan))
    rg = math.sqrt(0.5 * (1.0 + pan))
    buf[i0:i0 + m, 0] += sig * lg
    buf[i0:i0 + m, 1] += sig * rg


def synthesize_bed(bed_id: str, duration_s: float, *, sr: int = DEFAULT_SR, gain_db: float | None = None, fade_in: float = 0.22, fade_out: float = 0.55) -> np.ndarray:
    resolved = resolve_bed_id(bed_id)
    if resolved is None:
        raise ValueError(f"Unknown bgm-engine bed: {bed_id!r}")
    reg = load_registry()
    meta = next(b for b in reg["beds"] if b["id"] == resolved)
    dur = max(0.5, float(duration_s))
    n = int(round(dur * sr))
    t = np.arange(n, dtype=np.float64) / sr
    buf = np.zeros((n, 2), dtype=np.float64)
    rng = _rng(f"bed:{resolved}")
    bpm = float(meta["bpm"])
    beat = 60.0 / bpm
    step = beat / 2.0

    if resolved == "echo_pulse":
        chords = [[-19, -16, -12], [-23, -19, -16], [-21, -17, -14], [-22, -19, -14]]  # Dm, Bb, C, Am-ish low
        roots = [-31, -35, -33, -34]
        bar = beat * 4
        bi = 0
        tb = 0.0
        while tb < dur:
            ch, rt = chords[bi % len(chords)], roots[bi % len(roots)]
            for k, semi in enumerate(ch):
                _add_stereo_note(buf, tb, min(bar + 0.4, dur - tb + 0.1), _note_hz(semi), sr=sr, amp=0.075, pan=(k - 1) * 0.42, kind="sine", attack=0.18, decay_s=bar * 0.9)
            for s in range(4):
                ts = tb + s * beat
                if ts >= dur:
                    break
                _add_stereo_note(buf, ts, beat * 0.72, _note_hz(rt), sr=sr, amp=0.34 if s == 0 else 0.22, kind="tri", attack=0.015, decay_s=beat * 0.42)
                _add_tick(buf, ts + beat * 0.5, sr, amp=0.045, hz=2450 if s % 2 == 0 else 2100, pan=-0.22 if s % 2 == 0 else 0.22)
            tb += bar
            bi += 1
        buf = _plate_verb(buf, sr, 0.75, 0.22)

    elif resolved == "echo_drift":
        for k, semi in enumerate([-24, -17, -12, -5]):  # A minor wide ambient drone
            drift = 1.0 + 0.002 * np.sin(2 * np.pi * (0.11 + k * 0.03) * t + k)
            wave_l = np.sin(2 * np.pi * np.cumsum(_note_hz(semi) * drift) / sr)
            wave_r = np.sin(2 * np.pi * np.cumsum(_note_hz(semi) * (1.0 - 0.0018 * np.sin(2 * np.pi * (0.09 + k * 0.025) * t))) / sr)
            breath = 0.72 + 0.28 * np.sin(2 * np.pi * (0.08 + 0.02 * k) * t)
            amp = 0.16 if k == 0 else 0.075
            buf[:, 0] += wave_l * breath * amp
            buf[:, 1] += wave_r * breath * amp
        # Sparse felt-piano high pings
        notes = [0, -2, -5, 3, -7]
        idx = 0
        tp = 0.35
        while tp < dur:
            _add_stereo_note(buf, tp, 2.2, _note_hz(notes[idx % len(notes)]), sr=sr, amp=0.09, pan=(-0.35 if idx % 2 == 0 else 0.35), attack=0.02, decay_s=0.95)
            tp += beat * 3.0
            idx += 1
        buf = _plate_verb(buf, sr, 1.1, 0.32)

    elif resolved == "echo_tension":
        # Subtle Shepard-style continuous tension drone (never harsh)
        cycle = max(12.0, min(28.0, dur * 0.85))
        shep = np.zeros(n, dtype=np.float64)
        for o_idx in range(-2, 3):
            pos = ((t / cycle) + o_idx * 0.25) % 1.0
            hz = 55.0 * (2.0 ** (pos * 3.5))
            w = np.sin(np.pi * pos) ** 2
            shep += w * np.sin(2 * np.pi * np.cumsum(hz) / sr)
        shep /= 3.0
        buf[:, 0] += shep * 0.16
        buf[:, 1] += np.roll(shep, int(0.014 * sr)) * 0.16
        ts = 0.0
        idx = 0
        while ts < dur:
            _add_tick(buf, ts, sr, amp=0.068 if idx % 2 == 0 else 0.042, hz=3000 if idx % 2 == 0 else 2550, pan=-0.18 if idx % 2 == 0 else 0.18)
            if idx % 4 == 0:
                _add_stereo_note(buf, ts, beat * 0.8, _note_hz(-33), sr=sr, amp=0.28, kind="sine", attack=0.006, decay_s=beat * 0.38)
            ts += step
            idx += 1
        buf = _plate_verb(buf, sr, 0.5, 0.16)

    elif resolved == "echo_clarity":
        arp = [-16, -12, -9, -5, -12, -9, -4, -9]  # Fmaj / clean upward felt arp
        roots = [-28, -28, -31, -24]
        ts = 0.0
        idx = 0
        while ts < dur:
            semi = arp[idx % len(arp)]
            _add_stereo_note(buf, ts, beat * 0.9, _note_hz(semi), sr=sr, amp=0.095, pan=math.sin(idx * 0.8) * 0.36, kind="tri", attack=0.01, decay_s=0.38)
            if idx % 4 == 0:
                _add_stereo_note(buf, ts, beat * 3.2, _note_hz(roots[(idx // 4) % len(roots)]), sr=sr, amp=0.18, kind="sine", attack=0.08, decay_s=1.4)
            ts += step
            idx += 1
        buf = _plate_verb(buf, sr, 0.85, 0.26)

    elif resolved == "dexon_newsroom":
        roots = [-31, -31, -28, -26]  # E minor investigative drive
        bar = beat * 4
        ts = 0.0
        idx = 0
        while ts < dur:
            bi = int(ts // bar) % len(roots)
            rt = roots[bi]
            # Crisp 8th-note sub pulse + muted 16th newsroom tick
            _add_stereo_note(buf, ts, step * 0.9, _note_hz(rt), sr=sr, amp=0.30 if idx % 2 == 0 else 0.19, kind="saw_soft", attack=0.005, decay_s=step * 0.55)
            _add_tick(buf, ts, sr, amp=0.055 if idx % 2 == 0 else 0.032, hz=3300 if idx % 4 == 0 else 2700, pan=0.2 if idx % 2 else -0.2)
            if idx % 4 == 0:
                _add_stereo_note(buf, ts, beat * 1.6, _note_hz(rt + 12), sr=sr, amp=0.08, kind="tri", attack=0.01, decay_s=0.45)
            ts += step
            idx += 1
        # Quiet server-room harmonic hum far below speech clarity
        hum = 0.045 * np.sin(2 * np.pi * 82.41 * t) + 0.02 * _fft_filter(_pink_noise(rng, n), sr, low_hz=90, high_hz=320)
        buf[:, 0] += hum
        buf[:, 1] += hum
        buf = _plate_verb(buf, sr, 0.45, 0.14)

    elif resolved == "dexon_benchmark":
        seq = [-26, -14, -19, -14, -26, -14, -21, -14]  # Gm tight analytical analog pluck
        ts = 0.0
        idx = 0
        while ts < dur:
            _add_stereo_note(buf, ts, step * 0.72, _note_hz(seq[idx % len(seq)]), sr=sr, amp=0.14 if idx % 2 == 0 else 0.095, pan=-0.28 if idx % 2 == 0 else 0.28, kind="saw_soft", attack=0.004, decay_s=step * 0.36)
            if idx % 2 == 0:
                _add_stereo_note(buf, ts, beat * 0.45, _note_hz(-38), sr=sr, amp=0.28, kind="sine", attack=0.003, decay_s=0.16)
            _add_tick(buf, ts + step * 0.5, sr, amp=0.036, hz=3800, pan=0.15 if idx % 2 else -0.15)
            ts += step
            idx += 1
        buf = _plate_verb(buf, sr, 0.42, 0.14)

    elif resolved == "dexon_verdict":
        # Cold low editorial drone + sparse glass sonar pulse
        drone = 0.18 * np.sin(2 * np.pi * 61.74 * t) + 0.09 * np.sin(2 * np.pi * 92.50 * t)
        mod = 0.78 + 0.22 * np.sin(2 * np.pi * 0.14 * t)
        buf[:, 0] += drone * mod
        buf[:, 1] += drone * np.roll(mod, int(0.05 * sr))
        tp = 0.2
        idx = 0
        while tp < dur:
            _add_stereo_note(buf, tp, 1.4, _note_hz(14 if idx % 2 == 0 else 9), sr=sr, amp=0.055, pan=0.32 if idx % 2 == 0 else -0.32, attack=0.006, decay_s=0.55)
            tp += beat * 2.0
            idx += 1
        buf = _plate_verb(buf, sr, 0.9, 0.28)

    else:  # dexon_signal
        sub = 0.22 * np.sin(2 * np.pi * 73.42 * t) + 0.08 * np.sin(2 * np.pi * 146.83 * t)
        shimmer = _fft_filter(_pink_noise(rng, n), sr, low_hz=4500, high_hz=9000) * 0.018 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.22 * t))
        buf[:, 0] += sub + shimmer
        buf[:, 1] += sub + np.roll(shimmer, int(0.02 * sr))
        ts = 0.0
        idx = 0
        while ts < dur:
            if idx % 2 == 0:
                _add_stereo_note(buf, ts, beat * 0.9, _note_hz(-24 if (idx // 4) % 2 == 0 else -26), sr=sr, amp=0.14, kind="tri", attack=0.015, decay_s=0.38)
            ts += step
            idx += 1
        buf = _plate_verb(buf, sr, 0.7, 0.22)

    # Voice-band carve: keep 300 Hz - 3 kHz gently dipped (-5.5 dB) so narration stays razor sharp
    buf = _fft_filter(buf, sr, low_hz=38, high_hz=9200, notch=(320.0, 2900.0, -5.5))
    buf = _soft_clip(buf, 1.15)
    target_db = float(meta["recommended_gain_db"] if gain_db is None else gain_db)
    # Normalize RMS roughly around target_db so beds are consistently balanced against narration
    rms = float(np.sqrt(np.mean(buf ** 2))) or 1.0
    buf *= _db_to_lin(target_db) / rms
    peak = float(np.max(np.abs(buf)))
    if peak > 0.85:
        buf *= 0.85 / peak

    # Smooth fade-in (instant engagement <= 0.25s) and clean fade-out
    fi = min(n // 2, max(1, int(round(fade_in * sr))))
    fo = min(n // 2, max(1, int(round(fade_out * sr))))
    if fi > 1:
        buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    if fo > 1:
        buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    return buf


def _decode_audio_to_stereo(path: Path, sr: int = DEFAULT_SR) -> np.ndarray:
    """Decode any audio file (mp3/wav/flac/m4a/ogg) to float64 (N, 2) stereo via ffmpeg."""
    import shutil
    import subprocess
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg is required on PATH to decode library audio files")
    cmd = [
        ffmpeg, "-v", "error", "-i", str(path),
        "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "2", "-ar", str(sr), "pipe:1",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    pcm = np.frombuffer(res.stdout, dtype="<f4").astype(np.float64)
    return pcm.reshape(-1, 2)


def _fit_loop_duration(stereo: np.ndarray, target_n: int, sr: int = DEFAULT_SR, xfade_s: float = 1.5) -> np.ndarray:
    """Trim or crossfade-loop stereo audio to exactly target_n samples."""
    if stereo.shape[0] >= target_n:
        return stereo[:target_n].copy()
    if stereo.shape[0] < 16:
        return np.zeros((target_n, 2), dtype=np.float64)
    xf = min(int(round(xfade_s * sr)), stereo.shape[0] // 4)
    out = stereo.copy()
    while out.shape[0] < target_n:
        if xf > 1:
            ramp = np.linspace(0.0, 1.0, xf)[:, None]
            overlap = out[-xf:] * (1.0 - ramp) + stereo[:xf] * ramp
            out = np.concatenate([out[:-xf], overlap, stereo[xf:]], axis=0)
        else:
            out = np.concatenate([out, stereo], axis=0)
    return out[:target_n].copy()


def _synthesize_library_bed(track: dict, duration_s: float, *, sr: int = DEFAULT_SR, gain_db: float | None = None, fade_in: float = 0.18, fade_out: float = 0.65) -> np.ndarray:
    rel = track.get("file", "")
    audio_path = (LIBRARY_DIR / rel).resolve()
    if not audio_path.is_file():
        raise FileNotFoundError(f"Library BGM file not found: {audio_path}")
    n = max(1, int(round(duration_s * sr)))
    raw = _decode_audio_to_stereo(audio_path, sr=sr)
    start_s = float(track.get("start_s", 0.0) or 0.0)
    if start_s > 0.0:
        i0 = min(max(0, int(round(start_s * sr))), max(0, raw.shape[0] - sr))
        raw = raw[i0:]
    buf = _fit_loop_duration(raw, n, sr=sr)
    buf = _fft_filter(buf, sr, low_hz=38, high_hz=9200, notch=(320.0, 2900.0, -5.5))
    buf = _soft_clip(buf, 1.12)
    target_db = float(track.get("recommended_gain_db", -22.5) if gain_db is None else gain_db)
    rms = float(np.sqrt(np.mean(buf ** 2))) or 1.0
    buf *= _db_to_lin(target_db) / rms
    peak = float(np.max(np.abs(buf)))
    if peak > 0.85:
        buf *= 0.85 / peak
    fi = min(n // 2, max(1, int(round(fade_in * sr))))
    fo = min(n // 2, max(1, int(round(fade_out * sr))))
    if fi > 1:
        buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    if fo > 1:
        buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    return buf


def render_bgm_track(duration_s: float, *, bed_id: str | None = None, bed_gain_db: float | None = None, segments: list[dict] | None = None, sr: int = DEFAULT_SR) -> np.ndarray:
    """Compose a full-reel Type-1 bed (synth or downloaded library track) + optional section segments."""
    def _build_bed(bid: str, dur_s: float, gdb: float | None, fi: float = 0.18, fo: float = 0.65) -> np.ndarray:
        resolved = resolve_bed_id(bid)
        if resolved and resolved.startswith("library:"):
            tr = _resolve_library_track(resolved)
            assert tr is not None
            return _synthesize_library_bed(tr, dur_s, sr=sr, gain_db=gdb, fade_in=fi, fade_out=fo)
        return synthesize_bed(bid, dur_s, sr=sr, gain_db=gdb, fade_in=fi, fade_out=fo)

    n = max(1, int(round(duration_s * sr)))
    mix = np.zeros((n, 2), dtype=np.float64)
    if bed_id and bed_id != "none":
        mix += _build_bed(bed_id, duration_s, bed_gain_db)
    for seg in segments or []:
        sid = seg.get("id") or seg.get("bed")
        if not sid or sid == "none":
            continue
        at = max(0.0, float(seg.get("at", 0.0)))
        end = min(duration_s, float(seg.get("end", duration_s)))
        if end - at < 0.25:
            continue
        fade = float(seg.get("fade", 0.35))
        sg = seg.get("gain_db")
        chunk = _build_bed(sid, end - at, float(sg) if sg is not None else None, fi=fade, fo=fade)
        i0 = int(round(at * sr))
        i1 = min(n, i0 + chunk.shape[0])
        mix[i0:i1] += chunk[:i1 - i0]
    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        mix *= 0.89 / peak
    return mix


def _load_earshot_bridge():
    import importlib.util
    bridge_path = ENGINE_DIR / "earshot_bridge.py"
    if not bridge_path.is_file():
        return None
    spec = importlib.util.spec_from_file_location("bgm_earshot_bridge", bridge_path)
    if spec is None or spec.loader is None:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def render_cue_wav_bytes(cue_id: str, *, sr: int = DEFAULT_SR, use_cache: bool = True, backend: str = "numpy") -> bytes:
    """Render a Type-2 cue WAV.

    backend:
      - "numpy" (default): deterministic pure-NumPy studio synthesis
      - "earshot": render via Leonxlnx/earshot 1.0.0 curated real/fitted sounds
      - "auto": prefer earshot when installed, fall back to numpy
    """
    resolved = resolve_cue_id(cue_id)
    if resolved is None:
        raise ValueError(f"Unknown bgm-engine cue: {cue_id!r}")
    if backend in ("earshot", "auto"):
        cache_path = CACHE_DIR / f"cue-earshot-{resolved}-{sr}.wav"
        if use_cache and cache_path.is_file() and cache_path.stat().st_size > 100:
            return cache_path.read_bytes()
        bridge = _load_earshot_bridge()
        if bridge is not None and bridge.is_available():
            rendered = bridge.render_cue_via_earshot(resolved, sr=sr, mono=True)
            if rendered is not None:
                raw, _meta = rendered
                if use_cache:
                    CACHE_DIR.mkdir(parents=True, exist_ok=True)
                    cache_path.write_bytes(raw)
                return raw
        if backend == "earshot":
            raise RuntimeError(f"earshot backend unavailable for cue {resolved!r}")
    if use_cache:
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        path = CACHE_DIR / f"cue-{resolved}-{sr}.wav"
        if path.is_file() and path.stat().st_size > 100:
            return path.read_bytes()
        raw = _to_wav_bytes(synthesize_cue(resolved, sr=sr), sr=sr)
        path.write_bytes(raw)
        return raw
    return _to_wav_bytes(synthesize_cue(resolved, sr=sr), sr=sr)


def render_bgm_from_script(script: dict, duration_s: float, out_wav: Path, *, engine: str = "echo", sr: int = DEFAULT_SR) -> Path | None:
    """Resolve script.json 'bgm' config (full-reel bed + optional section segments) into a stereo WAV."""
    bgm = script.get("bgm")
    if bgm is None:
        return None
    if isinstance(bgm, str):
        bed_id = bgm
        bed_gain = None
        segments = []
    elif isinstance(bgm, dict):
        bed_id = bgm.get("bed")
        bed_gain = bgm.get("bed_gain_db")
        segments = bgm.get("segments") or []
    else:
        return None
    if (not bed_id or bed_id == "none") and not segments:
        return None
    audio = render_bgm_track(duration_s, bed_id=bed_id, bed_gain_db=bed_gain, segments=segments, sr=sr)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    out_wav.write_bytes(_to_wav_bytes(audio, sr=sr))
    return out_wav


def main() -> None:
    ap = argparse.ArgumentParser(description="BGM Engine — Full-reel beds & targeted SFX cues for ECHO and DEXON")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_list = sub.add_parser("list", help="List available beds and/or cues")
    p_list.add_argument("--type", choices=("bed", "cue"), default=None)
    p_list.add_argument("--channel", choices=("echo", "dexon", "minimalism"), default=None)

    p_bed = sub.add_parser("bed", help="Render a full-reel Type-1 BGM bed WAV")
    p_bed.add_argument("id")
    p_bed.add_argument("--duration", type=float, required=True)
    p_bed.add_argument("--gain-db", type=float, default=None)
    p_bed.add_argument("--out", type=Path, required=True)

    p_cue = sub.add_parser("cue", help="Render a targeted Type-2 SFX cue WAV")
    p_cue.add_argument("id")
    p_cue.add_argument("--backend", choices=("numpy", "earshot", "auto"), default="numpy")
    p_cue.add_argument("--out", type=Path, required=True)

    p_lib = sub.add_parser("library-list", help="List downloaded real BGM tracks in bgm-engine/library/")
    p_lib.add_argument("--channel", choices=("echo", "dexon", "minimalism"), default=None)

    sub.add_parser("earshot-doctor", help="Inspect embedded Leonxlnx/earshot 1.0.0 installation")

    p_elist = sub.add_parser("earshot-list", help="List earshot bank sounds or catalogue designs")
    p_elist.add_argument("--source", choices=("bank", "catalogue"), default="bank")
    p_elist.add_argument("--category", default=None)
    p_elist.add_argument("--kind", default=None)
    p_elist.add_argument("--search", default=None)
    p_elist.add_argument("--limit", type=int, default=40)

    p_emake = sub.add_parser("earshot-make", help="Generate any SFX via earshot from a natural-language prompt")
    p_emake.add_argument("prompt")
    p_emake.add_argument("--sound", default=None)
    p_emake.add_argument("--dur", type=float, default=None)
    p_emake.add_argument("--seed", type=int, default=0)
    p_emake.add_argument("--mono", action="store_true")
    p_emake.add_argument("--out", type=Path, required=True)

    p_esfx = sub.add_parser("earshot-sfx", help="Render a specific earshot bank SFX ID")
    p_esfx.add_argument("id")
    p_esfx.add_argument("--dur", type=float, default=None)
    p_esfx.add_argument("--apex", type=float, default=None)
    p_esfx.add_argument("--pitch", default=None)
    p_esfx.add_argument("--seed", type=int, default=None)
    p_esfx.add_argument("--mono", action="store_true")
    p_esfx.add_argument("--out", type=Path, required=True)

    p_ekit = sub.add_parser("earshot-kit", help="Render an earshot kit preset (calm, crisp, minimal, launch)")
    p_ekit.add_argument("preset", choices=("calm", "crisp", "minimal", "launch"))
    p_ekit.add_argument("--out-dir", type=Path, required=True)

    args = ap.parse_args()
    if args.cmd == "list":
        rows = list_ids(kind=args.type, channel=args.channel)
        print(json.dumps(rows, indent=2))
    elif args.cmd == "bed":
        resolved = resolve_bed_id(args.id)
        if resolved and resolved.startswith("library:"):
            tr = _resolve_library_track(resolved)
            assert tr is not None
            audio = _synthesize_library_bed(tr, args.duration, gain_db=args.gain_db)
        else:
            audio = synthesize_bed(args.id, args.duration, gain_db=args.gain_db)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_bytes(_to_wav_bytes(audio))
        print(f"Wrote bed {args.id} ({args.duration:.2f}s stereo 48kHz) -> {args.out}")
    elif args.cmd == "cue":
        raw = render_cue_wav_bytes(args.id, use_cache=False, backend=args.backend)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_bytes(raw)
        print(f"Wrote cue {args.id} (backend={args.backend}, mono 48kHz) -> {args.out}")
    elif args.cmd == "library-list":
        print(json.dumps(list_library_tracks(channel=args.channel), indent=2))
    elif args.cmd == "earshot-doctor":
        bridge = _load_earshot_bridge()
        print(json.dumps(bridge.doctor(), indent=2))
    elif args.cmd == "earshot-list":
        bridge = _load_earshot_bridge()
        if args.source == "bank":
            rows = bridge.list_bank(category=args.category, kind=args.kind)[: args.limit]
        else:
            rows = bridge.list_catalogue(search=args.search, limit=args.limit)
        print(json.dumps(rows, indent=2))
    elif args.cmd == "earshot-make":
        bridge = _load_earshot_bridge()
        meta = bridge.make_sfx(args.prompt, args.out, seed=args.seed, dur=args.dur, sound_id=args.sound, mono=args.mono)
        print(json.dumps(meta, indent=2, default=str))
    elif args.cmd == "earshot-sfx":
        bridge = _load_earshot_bridge()
        _raw, meta = bridge.render_bank_sfx(
            args.id, args.out, seed=args.seed, dur=args.dur, apex=args.apex, pitch=args.pitch, mono=args.mono
        )
        print(json.dumps(meta, indent=2, default=str))
    elif args.cmd == "earshot-kit":
        bridge = _load_earshot_bridge()
        lock = bridge.render_kit_preset(args.preset, args.out_dir)
        print(f"Rendered earshot kit {args.preset!r} -> {args.out_dir} ({len(lock.get('roles', {}))} roles)")


if __name__ == "__main__":
    main()
