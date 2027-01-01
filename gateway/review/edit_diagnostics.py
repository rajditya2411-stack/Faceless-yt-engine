"""Advisory diagnostics for the exact encoded MP4 and its declared shot cuts."""
import subprocess

import numpy as np


FPS = 30
WIDTH, HEIGHT = 54, 96
HOP = .010
WINDOW = .080
HOLD_THRESHOLD = .35


def decode(video, *options):
    return subprocess.run(
        ["ffmpeg", "-v", "error", "-threads", "1", "-i", str(video), *options, "-"],
        capture_output=True, check=True, timeout=60,
    ).stdout


def audio_onsets(samples):
    block = 80  # 10 ms at 8 kHz
    usable = len(samples) // block * block
    if not usable:
        return []
    chunks = samples[:usable].astype(np.float32).reshape(-1, block) / 32768
    levels = 20 * np.log10(np.maximum(1e-6, np.sqrt(np.mean(chunks ** 2, axis=1))))
    onsets = []
    for i in range(1, len(levels)):
        at = i * HOP
        if levels[i] >= -38 and levels[i] - np.median(levels[max(0, i - 7):i]) >= 8:
            if not onsets or at - onsets[-1] >= WINDOW:
                onsets.append(at)
    return onsets


def wave_onsets(path):
    audio = decode(path, "-vn", "-sn", "-ac", "1", "-ar", "8000", "-f", "s16le")
    return audio_onsets(np.frombuffer(audio, dtype="<i2"))


def measure(video, shots, *, sfx=None, profile="default"):
    is_landscape = profile == "echo-landscape-v1"
    w, h = (96, 54) if is_landscape else (WIDTH, HEIGHT)
    pixels = decode(video, "-an", "-sn", "-vf", f"fps={FPS},scale={w}:{h}:flags=area,format=gray",
                    "-threads", "1", "-f", "rawvideo")
    frames = np.frombuffer(pixels, dtype=np.uint8).reshape(-1, h, w)
    if len(frames) < 2:
        raise ValueError("Too few frames for edit diagnostics")
    is_vertical_dexon = profile == "dexon-vertical-v1"
    is_wide = profile in {"echo-v1", "echo-landscape-v1", "dexon-v1", "dexon-vertical-v1"}
    if is_landscape:
        # Native 16:9 frame; exclude bottom ordinary caption strip (rows 46..54) when measuring motion/hold.
        luma = frames[:, :46, :].astype(np.int16)
        active = frames
        bar_leaks = []
        blank_active = np.flatnonzero((active.mean(axis=(1, 2)) < 4.0) & (active.std(axis=(1, 2)) < 1.5)).astype(int).tolist()
    elif is_vertical_dexon:
        # Native full-bleed 9:16 DEXON frame; exclude bottom Shorts caption strip (rows 68..96) when measuring hold.
        luma = frames[:, :68, :].astype(np.int16)
        active = frames
        bar_leaks = []
        blank_active = np.flatnonzero((active.mean(axis=(1, 2)) < 4.0) & (active.std(axis=(1, 2)) < 1.5)).astype(int).tolist()
    elif is_wide:
        # 16:9 active picture occupies rows 33..63 on a 54x96 thumbnail; exclude rows 58..63 ordinary captions.
        luma = frames[:, 33:58, :].astype(np.int16)
        active = frames[:, 33:63, :]
        top_bar = frames[:, :31, :].mean(axis=(1, 2))
        bot_bar = frames[:, 65:, :].mean(axis=(1, 2))
        bar_leaks = np.flatnonzero((top_bar > 5.0) | (bot_bar > 5.0)).astype(int).tolist()
        blank_active = np.flatnonzero((active.mean(axis=(1, 2)) < 4.0) & (active.std(axis=(1, 2)) < 1.5)).astype(int).tolist()
    else:
        # Measure the picture above the karaoke band. Captions shouldn't conceal a still hold.
        luma = frames[:, :66, :].astype(np.int16)
        bar_leaks = []
        blank_active = []
    differences = np.abs(np.diff(luma, axis=0)).mean(axis=(1, 2))
    moving = np.flatnonzero(differences >= HOLD_THRESHOLD)
    still_frames = len(differences) - int(moving[-1]) - 1 if len(moving) else len(frames)
    end_hold = still_frames / FPS

    onsets = wave_onsets(video)
    bus_onsets = wave_onsets(sfx) if sfx else []
    cuts = []
    for shot in shots[1:]:
        cut = shot["at"]
        offset = min((onset - cut for onset in onsets), key=abs, default=None)
        bus_offset = min((onset-cut for onset in bus_onsets), key=abs, default=None)
        cuts.append({"shot": shot["id"], "cut_s": cut,
                     "nearest_onset_ms": round(offset * 1000) if offset is not None else None,
                     "unmixed_sfx_and_music_onset_ms": round(bus_offset * 1000) if bus_offset is not None else None,
                     "within_80ms": offset is not None and abs(offset) <= WINDOW + 1e-9})
    hits = sum(cut["within_80ms"] for cut in cuts)
    result = {
        "end_hold_s": round(end_hold, 3),
        "long_end_hold": end_hold > 1.4,
        "mean_luma_change": round(float(differences.mean()), 3),
        "audio_onsets": len(onsets),
        "black_frames": blank_active if is_wide else np.flatnonzero(frames.mean(axis=(1, 2)) < 19).astype(int).tolist(),
        "cuts_with_onset": hits,
        "cut_sync_percent": round(100 * hits / len(cuts), 1) if cuts else None,
        "cuts": cuts,
    }
    if is_wide:
        result["bar_leak_frames"] = bar_leaks
        result["dark_ink_frames"] = np.flatnonzero(
            (active.mean(axis=(1, 2)) < 24.0) & (active.std(axis=(1, 2)) >= 1.5)
        ).astype(int).tolist()
    return result
