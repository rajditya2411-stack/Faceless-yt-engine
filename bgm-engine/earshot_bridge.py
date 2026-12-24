"""Bridge between bgm-engine and Leonxlnx/earshot 1.0.0.

Provides access to earshot's:
  - 922 catalogue designs (309 learned from public-domain CC0 recordings)
  - 252 bank film SFX (183 forge v2, 51 launch 0.4, 3 tuned kalimba plucks, 15 fitted CC0)
  - 99 cookbook recipes (`earshot recipe`)
  - 4 curated film/UI kit presets (`calm`, `crisp`, `minimal`, `launch`)

All making/rendering operations are pure CPU DSP with zero ML model downloads.
Optional listening features (`describe`, `match`, `timeline`, `critique`) require
installing `earshot[listen]` (torch, transformers, librosa).
"""
from __future__ import annotations

import io
import json
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

import numpy as np

ENGINE_DIR = Path(__file__).resolve().parent
VENDOR_EARSHOT_DIR = ENGINE_DIR / "vendor" / "earshot"
DEFAULT_SR = 48000

# Ensure editable/vendored earshot is importable even if called from a different interpreter
if VENDOR_EARSHOT_DIR.is_dir() and str(VENDOR_EARSHOT_DIR) not in sys.path:
    sys.path.insert(0, str(VENDOR_EARSHOT_DIR))

# Curated, non-comedy mapping from bgm-engine's 31 Type-2 cues -> earshot 1.0.0 sources.
# Each entry is (source_kind, id_or_params):
#   ("bank", "<category>/<member>", optional_kwargs)
#   ("catalogue", "<family>/<name>", optional_kwargs)
CUE_TO_EARSHOT: dict[str, tuple[str, str, dict[str, Any]]] = {
    # Transitions & Momentum
    "whoosh_tight": ("bank", "whoosh_fast/crisp", {"dur": 0.30}),
    "whoosh_low": ("bank", "whoosh_big/thump", {"dur": 0.48}),
    "shutter_snap": ("bank", "shutter/dslr", {}),
    "wipe_clean": ("bank", "swish/bright", {"dur": 0.28}),
    "riser_short": ("bank", "riser/dark", {"dur": 0.75}),
    "riser_tension": ("bank", "riser/build", {"dur": 1.40}),
    "reverse_swell": ("bank", "reverse_swell/dark", {"dur": 0.55}),
    # Impacts & Emphasis
    "sub_drop": ("bank", "cut_hit/sub", {}),
    "boom_soft": ("bank", "pro_impact/air", {}),
    "thump_editorial": ("catalogue", "thump/door", {}),
    "hit_verdict": ("bank", "cut_hit/punch", {}),
    "strike_slash": ("bank", "swish/flick", {"dur": 0.20}),
    "slam_stamp": ("bank", "knock/desk", {}),
    # UI / Tech / Evidence
    "key_tick": ("bank", "pro_hover_tick/ping", {}),
    "type_mech": ("bank", "fit/key/medium", {}),
    "cursor_click": ("bank", "fit/click/floss_lid", {}),
    "scroll_blip": ("bank", "pro_hover_tick/soft", {}),
    "data_ping": ("bank", "notify/mid_tine", {}),
    "glitch_micro": ("bank", "glitch/burst", {"dur": 0.14}),
    "card_deal": ("catalogue", "slide/paper", {}),
    "scan_sweep": ("bank", "swipe/velvet", {"dur": 0.42}),
    "terminal_lock": ("bank", "fit/snap/switch_flip", {}),
    # Clock / Tension / Mechanism
    "tick_clock": ("bank", "fit/tick/domino", {}),
    "heartbeat_sub": ("bank", "pro_pop_in/deep", {}),
    "switch_toggle": ("bank", "fit/snap/switch_flip", {}),
    "metal_latch": ("bank", "toggle/latch", {}),
    "paper_slide": ("catalogue", "slide/paper", {}),
    "ink_mark": ("catalogue", "hover/fingertip", {}),
    "glass_chime": ("bank", "mallet/celesta", {}),
    "resolve_tone": ("bank", "mallet/marimba", {}),
    "bell_soft": ("bank", "pluck/kalimba_soft", {"pitch": "E5"}),
}

# Recommended earshot kit presets per channel
CHANNEL_KIT_PRESET: dict[str, str] = {
    "dexon": "launch",   # Crisp, fast, music-led newsroom & evidence cuts
    "minimalism": "launch",
    "echo": "calm",      # Tactile, restrained, real-world foley for psychology storytelling
}


def is_available() -> bool:
    try:
        import earshot  # noqa: F401
        return True
    except Exception:
        return False


def doctor() -> dict[str, Any]:
    from earshot.doctor import check
    return check()


def _to_mono_pcm16_wav_bytes(sig: np.ndarray, sr: int = DEFAULT_SR) -> bytes:
    arr = np.asarray(sig, dtype=np.float64)
    if arr.ndim == 2:
        arr = np.mean(arr, axis=1)
    peak = float(np.max(np.abs(arr))) if arr.size else 1.0
    if peak > 0.99:
        arr = arr * (0.95 / peak)
    pcm = np.clip(arr * 32767.0, -32768, 32767).astype("<i2")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wv:
        wv.setnchannels(1)
        wv.setsampwidth(2)
        wv.setframerate(sr)
        wv.writeframes(pcm.tobytes())
    return buf.getvalue()


def _to_stereo_pcm16_wav_bytes(sig: np.ndarray, sr: int = DEFAULT_SR) -> bytes:
    arr = np.asarray(sig, dtype=np.float64)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    peak = float(np.max(np.abs(arr))) if arr.size else 1.0
    if peak > 0.99:
        arr = arr * (0.95 / peak)
    pcm = np.clip(arr * 32767.0, -32768, 32767).astype("<i2")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wv:
        wv.setnchannels(2)
        wv.setsampwidth(2)
        wv.setframerate(sr)
        wv.writeframes(pcm.tobytes())
    return buf.getvalue()


def render_bank_sfx(
    bank_id: str,
    out_path: Path | None = None,
    *,
    seed: int | None = None,
    dur: float | None = None,
    apex: float | None = None,
    pitch: str | float | None = None,
    peak_db: float = -1.2,
    sr: int = DEFAULT_SR,
    mono: bool = True,
) -> tuple[bytes, dict[str, Any]]:
    from earshot.forge import bank
    y, meta = bank.render(
        bank_id,
        seed=seed,
        dur=dur,
        apex=apex,
        pitch=pitch,
        peak_db=peak_db,
        sr=sr,
    )
    raw = _to_mono_pcm16_wav_bytes(y, sr) if mono else _to_stereo_pcm16_wav_bytes(y, sr)
    if out_path is not None:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(raw)
    return raw, meta


def render_catalogue_sfx(
    design_id: str,
    out_path: Path | None = None,
    *,
    seed: int = 0,
    dur: float | None = None,
    sr: int = DEFAULT_SR,
    mono: bool = True,
) -> tuple[bytes, dict[str, Any]]:
    from earshot import sounds as catalogue
    kwargs: dict[str, Any] = {"seed": seed}
    if dur is not None:
        kwargs["dur"] = dur
    y, meta = catalogue.render(design_id, **kwargs)
    raw = _to_mono_pcm16_wav_bytes(y, sr) if mono else _to_stereo_pcm16_wav_bytes(y, sr)
    if out_path is not None:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(raw)
    return raw, meta


def make_sfx(
    prompt: str,
    out_path: Path,
    *,
    seed: int = 0,
    dur: float | None = None,
    sound_id: str | None = None,
    mono: bool = True,
    sr: int = DEFAULT_SR,
    bits: int = 16,
) -> dict[str, Any]:
    from earshot.make import make
    out_path.parent.mkdir(parents=True, exist_ok=True)
    kwargs: dict[str, Any] = {
        "out": str(out_path),
        "seed": seed,
        "mono": mono,
        "sr": sr,
        "bits": bits,
    }
    if dur is not None:
        kwargs["dur"] = dur
    if sound_id is not None:
        kwargs["sound"] = sound_id
    return make(prompt, **kwargs)


def render_cue_via_earshot(
    cue_id: str,
    *,
    sr: int = DEFAULT_SR,
    seed: int | None = None,
    mono: bool = True,
) -> tuple[bytes, dict[str, Any]] | None:
    """Render one of bgm-engine's 31 Type-2 cues using earshot's curated real/fitted sounds."""
    spec = CUE_TO_EARSHOT.get(cue_id)
    if spec is None or not is_available():
        return None
    kind, target_id, extra = spec
    if kind == "bank":
        return render_bank_sfx(
            target_id,
            seed=seed,
            dur=extra.get("dur"),
            apex=extra.get("apex"),
            pitch=extra.get("pitch"),
            sr=sr,
            mono=mono,
        )
    if kind == "catalogue":
        return render_catalogue_sfx(
            target_id,
            seed=0 if seed is None else seed,
            dur=extra.get("dur"),
            sr=sr,
            mono=mono,
        )
    return None


def list_bank(category: str | None = None, kind: str | None = None) -> list[dict[str, Any]]:
    from earshot.forge import bank
    return list(bank.list(category=category, kind=kind))


def list_catalogue(search: str | None = None, domain: str | None = None, limit: int = 50) -> list[dict[str, Any]]:
    from earshot.sounds import registry
    rows = []
    q = (search or "").strip().lower()
    d = (domain or "").strip().lower()
    for entry in registry.all_entries() if hasattr(registry, "all_entries") else []:
        eid = str(getattr(entry, "id", "") or (entry.get("id", "") if isinstance(entry, dict) else ""))
        edom = str(getattr(entry, "domain", "") or (entry.get("domain", "") if isinstance(entry, dict) else ""))
        if d and edom.lower() != d:
            continue
        if q and q not in eid.lower() and q not in str(entry).lower():
            continue
        rows.append({"id": eid, "domain": edom})
        if len(rows) >= limit:
            break
    return rows


def render_kit_preset(preset: str, out_dir: Path) -> dict[str, Any]:
    """Initialize and render an earshot kit preset (`calm`, `crisp`, `minimal`, `launch`)."""
    from earshot.forge import kit
    out_dir.mkdir(parents=True, exist_ok=True)
    kit_json = out_dir / "kit.json"
    kit.init(preset, str(kit_json))
    lock = kit.render(str(kit_json), str(out_dir))
    return lock
