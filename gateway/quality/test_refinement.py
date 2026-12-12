import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from gateway.quality.integration import run_attempt
from gateway.quality.refinement import ACTION, TRIAL_FILE, choose_trial, evaluate_trial
from gateway.quality.test_quality import scored
from gateway.review import check as review


FINDING = {"code": "repeated_panel_placement", "shot": "S03", "level": "review", "evidence": {}}


def candidate(identity, widget_score, findings):
    return {**scored(widgets=widget_score, graphics=100), "sha256": identity, "status": "candidate",
            "findings": findings, "shots": [{"id":"S03", "at":0, "end":4}],
            "supported_tuning": {"S03": [ACTION]}}


class RefinementTests(unittest.TestCase):
    def test_requires_supported_finding_and_clean_baseline(self):
        baseline = candidate("before", 50, [FINDING])
        self.assertEqual(choose_trial(baseline)["action"], ACTION)
        self.assertIsNone(choose_trial({**baseline, "supported_tuning": {}}))
        self.assertIsNone(choose_trial({**baseline, "findings": [{**FINDING, "level":"defect"}]}))

    def test_selection_requires_same_story_and_cleared_finding_without_new_issues(self):
        baseline = candidate("before", 50, [FINDING])
        plan = choose_trial(baseline)
        trial = {**candidate("after", 100, []), "applied_tuning": plan}
        self.assertEqual(evaluate_trial(baseline, trial, plan)["status"], "selected")
        for change in (
            {"findings": [FINDING]}, {"findings": [{**FINDING, "shot": "S04"}]},
            {"sha256": "before"}, {"narration_sha256": "different"},
            {"shots": [{"id":"S03", "at":0, "end":5}]}, {"applied_tuning": None},
            {"scores": {**trial["scores"], "graphics": scored()["scores"]["graphics"]}},
        ):
            with self.subTest(change=change):
                self.assertEqual(evaluate_trial(baseline, {**trial, **change}, plan)["status"], "rejected")

    def test_failed_retry_keeps_baseline_and_blocks_pending_packet(self):
        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch)
            (root/"script.json").write_text('{"quality":{"refine":true}}', encoding="utf-8")
            baseline = candidate("before", 50, [FINDING])
            calls = []

            async def runner(_project, _args, tracker):
                folder = root / str(len(calls))
                folder.mkdir()
                tracker.stage(folder / "candidate.mp4")
                calls.append(tracker.plan)
                if tracker.plan:
                    raise review.refining.GateError("trial failed refining")

            with patch("gateway.quality.integration.save"), patch(
                    "gateway.quality.integration.Attempt.finish", side_effect=[baseline, None]):
                run_attempt(root, runner, SimpleNamespace(refine=None))
            self.assertEqual(calls, [None, choose_trial(baseline)])
            result = json.loads((root/"0/quality-refinement.json").read_text(encoding="utf-8"))
            self.assertEqual(result["status"], "trial_failed")
            self.assertEqual(Path(result["recommended"]).parent, root/"0")
            folder = root/"1"
            (folder/"candidate.mp4").write_bytes(b"example")
            identity = review.refining.digest(folder/"candidate.mp4")
            (folder/"refining-pass.json").write_text(json.dumps({"sha256":identity}), encoding="utf-8")
            with self.assertRaisesRegex(review.refining.GateError, "ineligible"):
                review.load_capture(folder)
            (folder/TRIAL_FILE).write_text(json.dumps({"status":"selected", "sha256":identity}), encoding="utf-8")
            self.assertEqual(review.load_capture(folder)[1]["sha256"], identity)
