import json
import tempfile
import unittest
from functools import partial
from pathlib import Path
from unittest.mock import patch

import numpy as np

from gateway.quality.analysis import DIMENSIONS, VERSION, build_report, decoded_metrics, score
from gateway.quality.history import baselines, compare, entries, save
from gateway.quality.integration import record_release


def scored(**values):
    return {"version": VERSION, "engine": "minimalism", "format": "characterless",
            "project": "fixture", "story_sha256": "story", "narration_sha256": "voice",
            "findings": [], "scores": {key: score(values[key], 100, key) if key in values else score(0, 0, key)
                                        for key in DIMENSIONS}}


class QualityTests(unittest.TestCase):
    def test_video17_shape_pattern_and_camera_failures(self):
        shots = [{"id": f"S{i}", "at": i*6, "end": (i+1)*6} for i in range(6)]
        samples = [[{"t": shot["at"]+3, "shapes": [[320,540,440,240], [323,544,440,240]],
                     "labels": [{"text": "METRIC", "y": 580}, {"text": "100", "y": 650}]}] for shot in shots]
        trace = {"shots": shots, "frames": samples,
                 "cameras": [[{"x":540, "y":960, "zoom":1, "rot":0}]]*6}
        report = build_report(trace, technical={"failure": "preflight rejected"})
        codes = [finding["code"] for finding in report["findings"]]
        self.assertEqual(codes.count("narrow_center_group"), 6)
        self.assertEqual(codes.count("repeated_panel_placement"), 5)
        self.assertEqual(codes.count("default_metric_text"), 6)
        self.assertIn("insufficient_camera_staging", codes)
        self.assertIn("pipeline_failure", codes)
        fixed = [[{**sample, "labels": [{"text": "PRIZE", "y": 580}, {"text": "110,237", "y": 650}]}
                  for sample in shot_samples] for shot_samples in samples]
        corrected = build_report({**trace, "frames": fixed})
        before = report["scores"]["widgets"]
        after = corrected["scores"]["widgets"]
        self.assertEqual(before["observations"], after["observations"])
        self.assertGreater(after["value"], before["value"])

    def test_diagnostic_motion_is_not_rewarded_without_declared_cue(self):
        frames = np.zeros((24,160,90,3), dtype=np.int16)
        frames[5:12, 45:78, 20:54] = 255
        editing = {"duration": 6, "audio": {"lufs": -14, "peak_dbtp": -1.1}}
        shots = [{"id":"S1", "at":0, "end":6}]
        motion, _, _ = decoded_metrics(frames, shots, [], [], editing)
        self.assertIsNone(motion["value"])
        cue = {"id":"handoff", "at":1.25, "by":1.7, "bounds":[240,540,408,396]}
        measured, _, _ = decoded_metrics(frames, shots, [cue, cue, {"id":"bad"}], [], editing)
        self.assertEqual((measured["value"], measured["observations"]), (100, 1))

    def test_scorecard_handles_improvement_regression_and_missing_evidence(self):
        before = scored(graphics=60, editing=80, widgets=55)
        better = scored(graphics=61, editing=80, widgets=55)
        self.assertEqual(compare(better, before, same_story=True)["status"], "measured_proxy_improvement")
        worse = scored(graphics=61, editing=79, widgets=55)
        self.assertEqual(compare(worse, before, same_story=True)["status"], "regression_or_defect")
        missing = scored(graphics=62, editing=80)
        self.assertEqual(compare(missing, before, same_story=True)["status"], "insufficient_evidence")
        better["narration_sha256"] = "different audio"
        self.assertEqual(compare(better, before, same_story=True)["status"], "different_story_or_narration")
        better["version"] = "other"
        self.assertEqual(compare(better, before)["status"], "version_mismatch")
        self.assertEqual(compare({**scored(graphics=61, editing=80), "sha256":"same"},
                                 {**before, "sha256":"same"})["status"], "identical_media")

    def test_different_editing_measure_sets_are_not_compared(self):
        a, b = scored(editing=90), scored(editing=60)
        a["scores"]["editing"]["coverage"] = ["audio"]
        b["scores"]["editing"]["coverage"] = ["audio", "caption_coverage"]
        self.assertIsNone(compare(a,b)["delta_points"]["editing"])

    def test_comparison_does_not_promote_incomplete_reports(self):
        before = scored(graphics=60, widgets=55)
        later = scored(graphics=90, widgets=60)
        later.pop("findings")
        self.assertEqual(compare(later, before, same_story=True)["status"], "insufficient_evidence")
        later["findings"] = []
        later["scores"]["graphics"]["value"] = float("nan")
        self.assertEqual(compare(later, before, same_story=True)["status"], "insufficient_evidence")

    def test_history_deduplicates_release_and_uses_correct_baseline(self):
        with tempfile.TemporaryDirectory() as scratch:
            db = Path(scratch)/"quality.sqlite3"
            previous = scored(graphics=60)
            another = {**previous, "engine":"neubrutalism"}
            save("released", previous, db=db, media="one", event_id="one", at="2026-01-01")
            self.assertFalse(save("released", previous, db=db, event_id="one"))
            save("released", another, db=db, media="two", event_id="two", at="2026-01-02")
            save("failed", previous, db=db, media="three", event_id="three", at="2026-01-03")
            result = baselines({**previous, "sha256":"next"}, db)
            self.assertEqual(result["last_release"]["event"], "two")
            self.assertEqual(result["last_comparable"]["event"], "one")
            self.assertEqual(baselines({**previous, "sha256":"one"}, db, before="2026-01-04")
                             ["last_comparable"]["event"], "one")
            self.assertEqual(len(entries(db)), 3)

    def test_release_hook_records_only_matching_candidate_and_is_idempotent(self):
        with tempfile.TemporaryDirectory() as scratch:
            folder = Path(scratch)
            db = folder/"quality.sqlite3"
            path = folder/"quality-report.json"
            receipt = {"sha256":"released-media", "output":str(folder/"final.mp4")}
            report = {**scored(graphics=60), "status":"candidate", "sha256":"other-media"}
            path.write_text(json.dumps(report), encoding="utf-8")
            with patch("gateway.quality.integration.save", side_effect=partial(save, db=db)), \
                    patch("gateway.quality.integration.warn") as warning:
                record_release(folder, receipt)
                warning.assert_called_once()
                self.assertEqual(entries(db), [])
                path.write_text(json.dumps({**report, "sha256":receipt["sha256"]}), encoding="utf-8")
                record_release(folder, receipt)
                record_release(folder, receipt)
            release, = entries(db)
            self.assertEqual((release["kind"], release["media"]), ("released", receipt["sha256"]))
            self.assertEqual(release["payload"]["release"], receipt)

    def test_bespoke_vector_art_and_shadow_overhang_not_penalized(self):
        shots = [{"id": "S1", "at": 0, "end": 4}, {"id": "S2", "at": 4, "end": 8}]
        samples = [
            [{"t": 2.0, "shapes": [[340, 540, 400, 240]], "vector_ops": 12,
              "vector_bounds": [200, 500, 680, 500],
              "labels": [{"text": "BARREL", "y": 580, "bounds": [380, 560, 520, 595]}]}],
            [{"t": 6.0, "shapes": [[48, 520, 910, 400], [80, 600, 380, 200], [500, 600, 380, 200]],
              "vector_ops": 4, "vector_bounds": [70, 520, 860, 400],
              "labels": [{"text": "WAREHOUSE", "y": 560, "bounds": [80, 540, 320, 575]},
                         {"text": "SHACK", "y": 760, "bounds": [520, 740, 680, 775]}]}],
        ]
        trace = {"shots": shots, "frames": samples,
                 "cameras": [[{"x": 540, "y": 960, "zoom": 1.1, "rot": 0}]] * 2}
        report = build_report(trace)
        codes = [f["code"] for f in report["findings"]]
        self.assertNotIn("narrow_center_group", codes)
        self.assertNotIn("panel_safe_zone_risk", codes)
        self.assertEqual(report["scores"]["graphics"]["value"], 100.0)

    def test_distinct_content_prevents_repeated_panel_false_positive(self):
        shots = [{"id": "S1", "at": 0, "end": 4}, {"id": "S2", "at": 4, "end": 8}]
        samples = [
            [{"t": 2.0, "shapes": [[80, 420, 860, 480]], "vector_ops": 14,
              "labels": [{"text": "NETWORK", "y": 460}, {"text": "NODE A", "y": 600},
                         {"text": "NODE B", "y": 760}, {"text": "ROUTE", "y": 860}]}],
            [{"t": 6.0, "shapes": [[80, 420, 860, 480], [90, 450, 400, 380], [510, 450, 400, 380]], "vector_ops": 2,
              "labels": [{"text": "SPLIT", "y": 460}, {"text": "LEFT", "y": 540}]}],
        ]
        trace = {"shots": shots, "frames": samples,
                 "cameras": [[{"x": 540, "y": 960, "zoom": 1.05, "rot": 0}]] * 2}
        report = build_report(trace)
        self.assertEqual(report["scores"]["widgets"]["value"], 100.0)
        self.assertNotIn("repeated_panel_placement", [f["code"] for f in report["findings"]])


if __name__ == "__main__":
    unittest.main()
