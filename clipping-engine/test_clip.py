import json
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

import clip
from captions import normalize, sections, select


class ClippingTests(unittest.TestCase):
    def test_phrase_selection_and_revision(self):
        with TemporaryDirectory() as folder:
            job = Path(folder)
            source = job / "source.mp4"
            source.write_bytes(b"fixture")
            state = dict(job="fixture", media=source.name, durationMs=30000,
                         sourceSha256=clip.digest(source))
            srt = job / "test.srt"
            srt.write_text("1\n00:00:00,100 --> 00:00:12,000\nWhat happened?\n\n"
                           "2\n00:00:12,200 --> 00:00:28,000\nWe solved it.\n")
            clip.analyze(job, state, SimpleNamespace(captions=srt))
            self.assertEqual(state["timing"], "phrase")
            path = job / "picks.json"
            args = SimpleNamespace(captions=None, picks=path)
            pick = dict(first=1, last=2, title="Solved", reason="Complete answer")
            clip.save(path, dict(revision="stale", picks=[pick]))
            with self.assertRaises(ValueError):
                clip.analyze(job, state, args)
            clip.save(path, dict(revision=state["revision"], picks=[pick, pick]))
            clip.analyze(job, state, args)
            plan = clip.read(Path(state["plan"]))
            self.assertEqual(plan["clips"][0]["startMs"], 100)
            self.assertEqual(plan["clips"][0]["endMs"], 28000)
            self.assertEqual(plan["skipped"][0]["reason"], "overlap")
            source.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                clip.analyze(job, state, args)

    def test_long_episode(self):
        units = [dict(startMs=i*10000, endMs=(i+1)*10000, text="Same sentence.")
                 for i in range(180)]
        parts = sections(units)
        self.assertEqual(parts[0][-6:], parts[1][:6])
        self.assertEqual(parts[-1][-1], units[-1])
        pick = dict(first=1, last=3, title="A", reason="B")
        clips, skipped = select(units, [pick, dict(pick, first=5, last=7), dict(pick, last=1)])
        self.assertEqual(len(clips), 1)
        self.assertEqual(len(skipped), 2)
        with self.assertRaises(ValueError):
            select(units, [dict(pick, first=0)])

    def test_words(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "words.json"
            path.write_text(json.dumps({"words": [{"w": "Hi", "s": 0.12, "e": 0.3}]}))
            self.assertEqual(normalize(path, 300)["items"][0]["startMs"], 120)
            with self.assertRaises(ValueError):
                normalize(path, 299)

