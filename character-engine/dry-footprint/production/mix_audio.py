"""Build the pilot's audio from its aligned voice and authored Foley cues."""

import argparse
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt


RATE = 48000
VOICE_OFFSET = 0.2
ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / "REMOTION/public/character-engine/dry-footprint/pilot-mix.wav"


def decode_voice(narration):
    data = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(narration), "-ar",
         str(RATE), "-ac", "1", "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(data, dtype=np.float32)


def band(signal, low, high):
    return sosfilt(butter(2, (low, high), btype="bandpass", fs=RATE, output="sos"), signal)


def time(duration):
    return np.arange(round(duration * RATE)) / RATE


def place(mix, sound, at, pan=0.0):
    start = round(at * RATE)
    end = start + len(sound)
    if start < 0 or end > len(mix):
        raise ValueError(f"Sound placed at {at}s extends beyond the pilot.")
    mix[start:end, 0] += sound * (1 - pan)
    mix[start:end, 1] += sound * (1 + pan)


def mix_audio(narration, duration, click, scrape):
    rng = np.random.default_rng(44)
    t = time(duration)
    fade = np.minimum(1, t / 0.13) * np.minimum(1, (duration - t) / 0.25)
    room = band(rng.standard_normal(len(t)), 85, 920) * 0.019
    hum = np.sin(2 * np.pi * 60 * t) * 0.0017
    mix = np.stack(((room + hum) * fade, (room + hum) * fade), axis=-1)

    drops = time(0.15)
    for at, pan in [(1.35, -0.35), (4.9, 0.14), (9.55, -0.2), (13.75, 0.15)]:
        ripple = np.sin(2 * np.pi * (1160 * drops - 1380 * drops ** 2))
        place(mix, 0.039 * ripple * (1 - np.exp(-450 * drops)) * np.exp(-35 * drops), at, pan)

    tick = time(0.22)
    ring = np.sin(2 * np.pi * 1890 * tick) + 0.46 * np.sin(2 * np.pi * 2710 * tick)
    place(mix, ring * 0.086 * np.exp(-43 * tick), click, 0.32)

    rub = time(0.68)
    friction = band(rng.standard_normal(len(rub)), 420, 3600)
    metal = 0.13 * np.sin(2 * np.pi * (1020 * rub - 230 * rub ** 2))
    contour = np.sin(np.pi * rub / rub[-1]) ** 1.4
    grit = 0.68 + 0.27 * np.sin(2 * np.pi * (16 * rub + 18 * rub ** 2))
    place(mix, (friction + metal) * contour * grit * 0.25, scrape, 0.32)

    place(mix, decode_voice(narration) * 0.82, VOICE_OFFSET)
    return mix.astype(np.float32)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--duration", type=float, required=True)
    parser.add_argument("--click", type=float, required=True)
    parser.add_argument("--scrape", type=float, required=True)
    parser.add_argument("--voice", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    mix = mix_audio(args.voice, args.duration, args.click, args.scrape)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
         "-ac", "2", "-i", "-", "-af",
         "loudnorm=I=-16:TP=-1.8:LRA=8", "-ar", str(RATE), "-c:a",
         "pcm_s16le", str(args.output)],
        input=mix.tobytes(), check=True,
    )


if __name__ == "__main__":
    main()
