from pathlib import Path
import json
import sys
import numpy as np
from kokoro_onnx import Kokoro
from scipy.io import wavfile

root = Path(__file__).resolve().parent
repo = root.parents[2]
sys.path.insert(0, str(repo))
from shared import voice

data = root / "data"
data.mkdir(exist_ok=True)
engine = Kokoro(str(voice.KDIR / "kokoro-v1.0.onnx"), str(voice.KDIR / "voices-v1.0.bin"))

part2 = json.loads((repo / "robloxweek1.json").read_text(encoding="utf8"))["stories"][0]["parts"][1]
expected = part2["full_narration_script"]

takes = [
    (0.18, 0.90, 0.55, "Last night, bone-dry footprints climbed through pouring rain to my door—wearing my coat."),
    (0.0,  0.91, 0.45, "I grabbed the lamp and climbed. They passed my room."),
    (0.0,  0.88, 0.72, "They led straight to the attic Edda always keeps padlocked."),
    (0.0,  0.88, 0.65, "Inside wasn't a ghost. Two flat iron boot-plates glowed red on the stove."),
    (0.0,  0.86, 0.88, "Beside them lay a dredge-boat debt warrant—bearing my name, stamped VOID."),
    (0.0,  0.92, 0.62, "Wet boots creaked behind me. I spun around with the lamp."),
    (0.0,  0.89, 0.58, "Edda wasn't haunting Lamp Stair. She invented the rule ten years ago."),
    (0.0,  0.90, 0.62, "When Selwick stares at the cobbles, nobody sees who slips past the watch."),
    (0.0,  0.88, 0.75, "At the Fish Sheds, Malik heard me splash—and turned his lantern away."),
    (0.0,  0.85, 2.80, "I caught the dawn boat. Behind me, one last dry print steamed."),
]

joined = " ".join(t[3] for t in takes)
assert joined == expected, f"Script mismatch!\nGOT: {joined}\nEXP: {expected}"

lines = []
cursor = 0.0
for i, (min_at, speed, gap, words) in enumerate(takes):
    spoken = words.replace("—", ", ")
    wave, sr = engine.create(spoken, voice="am_michael", speed=speed, lang="en-us")
    wave = voice.trim(np.asarray(wave, dtype=float))
    dur = len(wave) / sr
    start = max(min_at, cursor)
    wavfile.write(data / f"{i}.wav", sr, wave.astype("float32"))
    print(f"take {i:02d}: start={start:.3f}s dur={dur:.3f}s end={start+dur:.3f}s | {words}", flush=True)
    lines.append(dict(at=round(start, 3), dur=round(dur, 3), text=words, speaker="kiran"))
    cursor = start + dur + gap

frames = int(round(cursor * 30))
total_dur = round(frames / 30.0, 3)
meta = {
    "title": "The Dry Footprint — Part 2",
    "voice": "am_michael",
    "duration": total_dur,
    "frames": frames,
    "lines": lines,
}
(data / "lines.json").write_text(json.dumps(meta, indent=2), encoding="utf8")
print(f"TOTAL DURATION: {total_dur:.3f}s ({frames} frames @ 30fps)")
