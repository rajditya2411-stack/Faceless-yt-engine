"""Build 48 kHz stereo mix (voice + ambience + piano/sub bed + action-locked foley)
and write timed captions + script.json for The Dry Footprint — Part 2 (Three.js)."""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly

here = Path(__file__).resolve().parent
repo = here.parents[2]
lines_meta = json.loads((here / "data/lines.json").read_text(encoding="utf8"))
part2 = json.loads((repo / "robloxweek1.json").read_text(encoding="utf8"))["stories"][0]["parts"][1]
assert " ".join(x["text"] for x in lines_meta["lines"]) == part2["full_narration_script"]

SR = 48000
FRAMES = lines_meta["frames"]
N = FRAMES * (SR // 30)
rng = np.random.default_rng(202)
track = np.zeros((N, 2), dtype=np.float64)


def clock(length):
    return np.arange(max(1, round(length * SR)), dtype=np.float64) / SR


def put(at, data, pan=0.0):
    i = round(at * SR)
    if i >= N or i + len(data) <= 0:
        return
    if i < 0:
        data = data[-i:]
        i = 0
    m = min(len(data), N - i)
    left = np.clip(1.0 - pan, 0.0, 1.5)
    right = np.clip(1.0 + pan, 0.0, 1.5)
    track[i:i + m, 0] += data[:m] * left
    track[i:i + m, 1] += data[:m] * right


def air(t, low, high):
    w = sosfilt(butter(2, [low, high], fs=SR, btype="bandpass", output="sos"), rng.normal(size=len(t)))
    return w / (w.std() + 1e-8)


def note(at, length, hz, amp, pan=0.0, rise=0.015):
    t = clock(length)
    sig = amp * np.sin(2.0 * np.pi * hz * t) * np.exp(-3.4 * t / length) * (1.0 - np.exp(-t / rise))
    put(at, sig, pan)


def thud(at, base=82, gain=0.14, pan=0.0):
    t = clock(0.38)
    sig = gain * (0.32 * air(t, 160, 3200) * np.exp(-52 * t) + np.sin(2 * np.pi * t * (base + 70 * np.exp(-28 * t))) * np.exp(-19 * t))
    put(at, sig, pan)


def wash(at, length, gain, low, high, pan=0.0):
    t = clock(length)
    env = np.sin(np.pi * t / length) ** 2
    put(at, gain * air(t, low, high) * env, pan)


def sizzle(at, length, gain, pan=0.0):
    t = clock(length)
    env = (1.0 - np.exp(-t / 0.018)) * np.exp(-2.2 * t / length)
    put(at, gain * air(t, 2400, 10800) * env, pan)


# 1. Atmospheric rain / interior attic / harbor bed
t_full = clock(N / SR)
rain_env = np.interp(
    t_full,
    [0, 1.2, 5.5, 6.2, 12.2, 14.2, 25.4, 26.0, 26.5, 30.6, 31.2, 41.2, 46.5, 52.8, 54.5],
    [1.0, 0.85, 0.72, 0.25, 0.20, 0.14, 0.10, 0.02, 0.08, 0.16, 0.95, 1.05, 0.78, 0.45, 0.0],
)
for side in (-1.0, 1.0):
    put(0, rain_env * (0.008 * air(t_full, 1200, 9200) + 0.010 * air(t_full, 95, 520)), side * 0.78)
for _ in range(380):
    at = float(rng.uniform(0.0, 53.5))
    idx = min(int(at * SR), N - 1)
    note(at, 0.055, float(rng.uniform(560, 4400)), 0.010 * rain_env[idx], float(rng.uniform(-0.9, 0.9)), 0.001)

# 2. Moody midnight piano / sub-bass harmonic bed
chords = [
    (0.0,  5.6, [73.42, 146.83, 220.0]),
    (6.2,  3.8, [58.27, 116.54, 174.61]),
    (10.1, 4.0, [55.00, 110.00, 164.81]),
    (14.2, 5.8, [73.42, 110.00, 174.61]),
    (20.3, 5.4, [65.41, 130.81, 196.00]),
    (26.4, 4.2, [55.00, 110.00, 138.59]),
    (30.8, 5.0, [87.31, 130.81, 220.00]),
    (36.0, 5.2, [73.42, 146.83, 220.00, 293.66]),
    (41.5, 5.0, [87.31, 130.81, 261.63]),
    (46.7, 7.6, [73.42, 110.00, 146.83, 220.00, 293.66]),
]
for at, dur, freqs in chords:
    for idx, hz in enumerate(freqs):
        note(at + idx * 0.06, dur, hz, 0.019 if idx == 0 else 0.014, -0.22 if idx % 2 else 0.22, 0.26)

# 3. Action-locked Foley Cues
wash(0.35, 0.72, 0.052, 180, 920, -0.15)
for at in (1.45, 2.25, 3.85, 4.65):
    thud(at, 96, 0.09, -0.05)

for at in (6.45, 7.05, 7.65, 8.35, 8.95):
    thud(at, 108, 0.11, 0.06)
    wash(at + 0.04, 0.20, 0.022, 260, 1100, 0.08)
note(6.82, 0.28, 2240, 0.028, 0.15, 0.002)

note(10.65, 0.34, 1980, 0.045, 0.12, 0.002)
note(10.74, 0.28, 2640, 0.030, 0.14, 0.002)
wash(12.20, 0.65, 0.036, 150, 780, 0.0)
for at in (12.8, 13.5, 14.9, 15.8, 16.9):
    wash(at, 0.09, 0.022, 1400, 5200, 0.2)

note(16.10, 2.8, 55.0, 0.11, 0.0, 0.06)
sizzle(16.35, 1.85, 0.085, 0.08)
sizzle(18.10, 1.10, 0.045, -0.04)

wash(20.65, 0.48, 0.055, 1400, 6200, -0.08)
note(23.95, 2.4, 220.0, 0.024, -0.35, 0.25)
note(24.02, 2.3, 277.18, 0.015, -0.35, 0.28)

thud(26.25, 76, 0.20, 0.18)
wash(26.32, 0.24, 0.045, 650, 3200, 0.18)
wash(27.85, 0.32, 0.062, 190, 1650, 0.0)
thud(28.20, 58, 0.16, 0.0)

sizzle(31.85, 1.75, 0.095, 0.0)
thud(31.85, 92, 0.13, 0.0)

for at in (36.8, 37.55, 38.3, 39.05, 39.8, 40.55):
    thud(at, 84, 0.085, -0.1)
    wash(at, 0.16, 0.024, 800, 4800, -0.1)
note(39.4, 2.8, 392.0, 0.026, 0.42, 0.008)

wash(41.90, 0.28, 0.055, 900, 5400, -0.25)
note(43.88, 0.22, 2120, 0.048, 0.15, 0.002)
wash(44.55, 0.42, 0.042, 1200, 5200, 0.12)

wash(47.2, 4.6, 0.028, 120, 680, 0.0)
sizzle(49.6, 1.4, 0.040, -0.12)
for hz, delay in [(293.66, 0.0), (440.0, 0.14), (587.33, 0.28)]:
    note(50.8 + delay, 3.2, hz, 0.028, 0.0, 0.04)

track *= np.interp(t_full, [25.6, 25.85, 26.2, 26.24, 54.0, 54.48], [1.0, 0.08, 0.08, 1.0, 1.0, 0.0])[:, None]

# 4. Layer narrator voice cleanly on top & build word-proportional chunk captions!
phrases = [
    "Last night, bone-dry|footprints climbed through|pouring rain to my door—|wearing my coat.",
    "I grabbed the lamp|and climbed.|They passed my room.",
    "They led straight|to the attic Edda|always keeps padlocked.",
    "Inside wasn't a ghost.|Two flat iron boot-plates|glowed red on the stove.",
    "Beside them lay a|dredge-boat debt warrant—|bearing my name,|stamped VOID.",
    "Wet boots creaked|behind me. I spun around|with the lamp.",
    "Edda wasn't haunting|Lamp Stair. She invented|the rule ten years ago.",
    "When Selwick stares at|the cobbles, nobody sees|who slips past the watch.",
    "At the Fish Sheds,|Malik heard me splash—|and turned his lantern|away.",
    "I caught the dawn boat.|Behind me, one last|dry print steamed.",
]

captions = []
for i, line in enumerate(lines_meta["lines"]):
    rate, y = wavfile.read(here / f"data/{i}.wav")
    y = resample_poly(y.astype(np.float64), SR, rate)
    rms = np.sqrt(np.mean(y * y)) + 1e-9
    put(line["at"], y * (0.145 / rms), 0.0)

    chunks = phrases[i].split("|")
    norm_chunks = "".join(c.replace(" ", "") for c in chunks)
    norm_text = line["text"].replace(" ", "")
    assert norm_chunks == norm_text, f"Caption mismatch line {i}: {norm_chunks!r} != {norm_text!r}"
    weights = [max(4, len(c.replace(" ", ""))) for c in chunks]
    total_w = float(sum(weights))
    cur = line["at"]
    for idx, (chunk, w) in enumerate(zip(chunks, weights)):
        span = line["dur"] * (w / total_w)
        end = line["at"] + line["dur"] + 0.08 if idx == len(chunks) - 1 else cur + span
        captions.append({
            "start": int(round(cur * 30)),
            "end": int(round(end * 30)),
            "text": chunk,
        })
        cur += span

peak = float(np.max(np.abs(track))) + 1e-9
target_peak = 0.84
out = np.clip(track * (target_peak / peak), -0.99, 0.99)
wavfile.write(here / "data/mix.wav", SR, (out * 32767.0).astype(np.int16))
print(f"Wrote data/mix.wav ({N/SR:.3f}s, {N} samples @ {SR}Hz, peak_raw={peak:.3f})")

cuts = [0, 108, 182, 244, 300, 360, 420, 480, 602, 780, 845, 920, 1076, 1238, 1316, 1394]
samples = [42, 146, 212, 272, 330, 390, 450, 540, 690, 812, 882, 995, 1155, 1276, 1354, 1510, 1605]

script = {
    "title": "The Dry Footprint — Part 2",
    "renderer": "threejs",
    "renderProfile": "production",
    "duration": round(FRAMES / 30.0, 3),
    "frames": FRAMES,
    "audio": "data/mix.wav",
    "captionTop": 932,
    "quality": {
        "format": "character-roblox-3d-v1",
        "autoFaces": True,
        "shotCache": False,
        "cleanup": True,
    },
    "cast": ["kiran", "edda", "malik"],
    "sculta": {
        "generation": "9377d1a8251041338282a48cc1867eb1",
        "variant": "street",
    },
    "cuts": cuts,
    "tenseCuts": [300, 420, 480, 602, 780, 845, 1238],
    "samples": samples,
    "lines": lines_meta["lines"],
    "captions": captions,
    "sounds": [
        [490, 1980, 0.25, 0.04],
        [620, 160, 0.35, 0.05],
        [846, 68, 0.55, 0.06],
        [1316, 2120, 0.20, 0.04],
    ],
}
(here / "script.json").write_text(json.dumps(script, indent=2), encoding="utf8")
print(f"Wrote script.json ({len(cuts)} cuts, {len(captions)} captions, {FRAMES} frames)")
