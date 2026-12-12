import shutil
import subprocess
import tempfile
import unittest
import wave
from pathlib import Path

from PIL import Image

from pipeline.character import encode, still_name
from tokenizer.tokenize import analyze_script


class CharacterTokenizerTests(unittest.TestCase):
    def test_resolved_plates_are_not_reported_as_missing_art(self):
        report = analyze_script(None, "The sprinklers soaked the footprint.", "character", 0)
        beat = report["beats"][0]
        self.assertEqual({match["id"] for match in beat["character_assets"]},
                         {"annex.sprinkler", "annex.basementWet"})
        self.assertTrue({"sprinklers", "footprint"}.isdisjoint(
            token["token"] for token in beat["online_tokens"]))


@unittest.skipUnless(shutil.which("ffmpeg"), "requires FFmpeg")
class CharacterExportTests(unittest.TestCase):
    def test_hold_lengths_are_exact_at_every_cut(self):
        rows = [(1, 35), (7, 220), (2, 65), (33, 180)]
        with tempfile.TemporaryDirectory() as name:
            folder = Path(name)
            shots, start = [], 0
            for count, gray in rows:
                Image.new("RGB", (32, 32), (gray,) * 3).save(folder / still_name(start))
                shots.append({"frame": start, "frames": count})
                start += count
            soundtrack = folder / "source.wav"
            with wave.open(str(soundtrack), "wb") as audio:
                audio.setparams((1, 2, 48000, 0, "NONE", "not compressed"))
                audio.writeframes(bytes(start * 1600 * 2))
            export = folder / "cut.mp4"
            encode(shots, folder, soundtrack, export)
            decoded = subprocess.check_output(
                ["ffmpeg", "-v", "error", "-i", str(export), "-map", "0:v:0",
                 "-vf", "scale=2:2:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
            )
            self.assertEqual(len(decoded), start * 12)
            expected = [gray for count, gray in rows for _ in range(count)]
            for index, gray in enumerate(expected):
                self.assertAlmostEqual(decoded[index * 12], gray, delta=4)


if __name__ == "__main__":
    unittest.main()
