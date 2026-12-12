import importlib
import json
import importlib.util
import tempfile
import unittest
import wave
from pathlib import Path

from gateway.review import check as review
from shared import render_inputs

refining = importlib.import_module("gateway.refining-tests.check")


class ProductionInputsTests(unittest.TestCase):
    def test_snapshot_keeps_the_original_generation_and_refuses_stale_audio(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            project, pinned = base / "project", base / "pinned"
            data = project / "data"
            data.mkdir(parents=True)
            pinned.mkdir()
            script = {"voice": "am_michael", "lines": [{"text": "The note."}]}
            render_inputs.write_json(project / "script.json", script)
            with wave.open(str(data / "narration.wav"), "wb") as wav:
                wav.setparams((1, 2, 8000, 8000, "NONE", "not compressed"))
                wav.writeframes(bytes(16000))
            render_inputs.write_json(data / "lines.json", {"duration": 1,
                "lines": [{"text": "The note.", "start": .1, "end": .8}]})
            render_inputs.write_json(data / "words.json", [
                {"w": "The", "line": 0, "s": .1, "e": .2},
                {"w": "note.", "line": 0, "s": .3, "e": .8},
            ])
            provenance = {"method": "whisper", "voice_sha256": render_inputs.voice_identity(script),
                          "files": {name: render_inputs.digest(data/name) for name in render_inputs.DATA_FILES}}
            render_inputs.write_json(data / render_inputs.PROVENANCE, provenance)
            self.assertEqual(render_inputs.snapshot(project, pinned), provenance)
            script["voice"] = "am_puck"
            render_inputs.write_json(project / "script.json", script)
            with self.assertRaisesRegex(ValueError, "Stale narration"):
                render_inputs.verify_bundle(project)
            self.assertEqual(render_inputs.verify_bundle(pinned), provenance)
            render_inputs.write_json(data / render_inputs.PROVENANCE, {"pending": True})
            with self.assertRaisesRegex(ValueError, "Interrupted narration"):
                render_inputs.verify_bundle(project)

    def test_release_repair_cannot_overwrite_a_competing_delivery(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            target, new = root / "out.mp4", root / "candidate.mp4"
            target.write_bytes(b"old")
            new.write_bytes(b"new")
            manifest = {"sha256": refining.digest(new), "prior_target_sha256": refining.digest(target)}
            target.write_bytes(b"competing")
            with self.assertRaisesRegex(refining.GateError, "destination changed"):
                review.publish(root, new, target, manifest, {})
            self.assertEqual(target.read_bytes(), b"competing")
            target.write_bytes(b"new")
            review.publish(root, new, target, manifest, {"sha256": manifest["sha256"]})
            self.assertEqual(json.loads((root / "released.json").read_text())["sha256"], manifest["sha256"])

    def test_wide_but_shallow_is_an_advisory(self):
        def trace(shapes):
            return {"shots": [{"id": "S01"}], "frames": [[{"t": 1, "labels": [], "shapes": shapes}]]}
        self.assertEqual(refining.lint_canvas(trace([[80, 650, 870, 180]]))["warnings"][0]["check"],
                         "shallow_foreground_band")
        self.assertFalse(refining.lint_canvas(trace([[80, 490, 870, 700]]))["warnings"])

    def test_interpolation_preserves_source_order_when_asr_boundaries_overlap(self):
        spec = importlib.util.spec_from_file_location("fixture_words", render_inputs.WORDS_SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        estimated = []
        result = module.align(["a", "missing", "note"], [("a", .1, .45), ("note", .4, .8)],
                              0, 1, estimated)
        self.assertEqual(result, [(.1, .45), (.45, .45), (.45, .8)])
        self.assertEqual(estimated, [1, 2])

    def test_retention_keeps_eight_projects_and_archives_without_editing_analysis_md(self):
        from unittest.mock import patch
        from pipeline import retention
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            ledger = root / "source-retention.json"
            archive = root / "source-retention-archive.json"
            kept = []
            for i in range(1, 9):
                proj = root / "minimalism-engine" / f"proj-{i}"
                proj.mkdir(parents=True)
                (proj / "story.js").write_text(f"// story {i}\n", encoding="utf-8")
                kept.append({"video": str(i), "project": f"minimalism-engine/proj-{i}", "candidate": f"c{i}"})
            ledger.write_text(json.dumps({"kept": kept, "retiring": []}), encoding="utf-8")
            proj9 = root / "minimalism-engine" / "proj-9"
            proj9.mkdir(parents=True)
            (proj9 / "story.js").write_text("// story 9\n", encoding="utf-8")
            with patch.object(retention, "ROOT", root), patch.object(retention, "LEDGER", ledger), \
                    patch.object(retention, "ARCHIVE", archive):
                retired = retention.record_build(proj9, root / "c9", root / "YT-videos/09-proj.mp4")
            self.assertEqual(retired, ["minimalism-engine/proj-1"])
            self.assertEqual(len(json.loads(ledger.read_text(encoding="utf-8"))["kept"]), 8)
            self.assertFalse((root / "minimalism-engine/proj-1/story.js").exists())
            self.assertTrue((root / "minimalism-engine/proj-2/story.js").exists())
            self.assertEqual(json.loads(archive.read_text(encoding="utf-8"))[0]["project"], "minimalism-engine/proj-1")
