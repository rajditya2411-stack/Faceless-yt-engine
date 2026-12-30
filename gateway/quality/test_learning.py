import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from .history import ROOT, save
from .learning import authoring_context, learning_report
from .refinement import choose_trial
from .test_refinement import FINDING, candidate


class LearningTests(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.db = Path(scratch.name) / "history.sqlite3"

    def log(self, kind, report, sequence):
        save(kind, report, event_id=str(sequence), media=report.get("sha256"),
             at=f"2026-01-01T00:00:{sequence:02}Z", db=self.db)

    def baseline(self, name, *, engine="minimalism", format_name="characterless", story=None):
        return {**candidate(f"baseline:{name}", 70, [FINDING, FINDING]), "engine": engine,
                "format": format_name, "project": name, "attempt": f"attempt:{name}",
                "story_sha256": story or f"story:{name}",
                "visual_gaps": {"vcr": {"beat": 2, "category": "devices"}}}

    def release(self, report, sequence):
        receipt = {"sha256": report["sha256"], "review_sha256": "review", "lessons_sha256": "lessons"}
        self.log("released", {**report, "status": "released", "release": receipt}, sequence)

    def trial(self, baseline, sequence):
        plan = choose_trial(baseline)
        retry = {**baseline, "attempt": f"retry:{baseline['project']}", "baseline_attempt": baseline["attempt"],
                 "sha256": f"trial:{baseline['project']}", "applied_tuning": plan, "findings": [],
                 "scores": candidate("new", 100, [])["scores"]}
        self.log("candidate", baseline, sequence)
        self.log("candidate", retry, sequence + 1)
        self.log("refinement", {"policy": "refinement-v1", "status": "selected", "plan": plan,
                                "baseline_attempt": baseline["attempt"], "trial_attempt": retry["attempt"]},
                 sequence + 2)
        return retry

    def test_scope_and_story_deduplication_with_read_only_missing_history(self):
        self.assertEqual(learning_report(self.db)["scopes"], [])
        self.assertFalse(self.db.exists())
        self.log("candidate", self.baseline("one"), 1)
        self.log("candidate", self.baseline("one-copy", story="story:one"), 2)
        self.log("candidate", self.baseline("two"), 3)
        self.log("candidate", self.baseline("neub", engine="neubrutalism"), 4)
        self.log("candidate", self.baseline("phone", format_name="device"), 5)
        self.log("legacy", self.baseline("archive"), 6)
        scope, = learning_report(self.db, engine="minimalism", format_name="characterless")["scopes"]
        item, = scope["findings"]
        self.assertEqual((scope["observed_stories"], item["status"], item["stories"]), (2, "recurring", 2))
        self.assertEqual([row["event"] for row in item["examples"]], ["3", "2"])
        self.assertFalse(authoring_context("minimalism", "characterless", {}, db=self.db,
                                           exclude_project="two")["findings"])
        self.assertFalse(authoring_context("minimalism", "unknown", {}, db=self.db)["findings"])

    def test_pending_trials_and_unverified_releases_supply_no_reviewed_wins(self):
        first = self.trial(self.baseline("uno"), 1)
        second = self.trial(self.baseline("dos"), 5)
        self.log("released", {**second, "release": {"sha256": second["sha256"]}}, 8)
        self.release(first, 9)
        scope, = learning_report(self.db)["scopes"]
        refinement, = scope["refinements"]
        self.assertEqual(refinement["outcomes"], {"reviewed_win": 1, "pending_review": 1})
        self.assertEqual(refinement["status"], "collecting_evidence")
        self.assertEqual(scope["visual_demand"][0]["status"], "observed")

        self.release(second, 10)
        scope, = learning_report(self.db)["scopes"]
        self.assertEqual(scope["refinements"][0]["status"], "ready_for_validation")
        self.assertEqual(scope["released_stories"], 2)
        self.assertEqual(scope["visual_demand"][0]["stories"], 2)
        context = authoring_context("minimalism", "characterless", {"vcr": {}}, db=self.db)
        self.assertEqual(context["visual_demand"][0]["concept"], "vcr")
        self.assertFalse(authoring_context("minimalism", "characterless", {}, db=self.db)["visual_demand"])

        third = self.baseline("tres")
        plan = choose_trial(third)
        self.log("candidate", third, 11)
        self.log("refinement", {"policy": "refinement-v1", "status": "trial_failed", "plan": plan,
                                "baseline_attempt": third["attempt"], "trial_attempt": "failed"}, 12)
        scope, = learning_report(self.db)["scopes"]
        self.assertEqual(scope["refinements"][0]["status"], "collecting_evidence")

    def test_release_for_same_bytes_from_another_attempt_does_not_confirm_a_trial(self):
        baseline = self.baseline("one")
        trial = self.trial(baseline, 1)
        self.release({**trial, "attempt": "unrelated-attempt"}, 4)
        scope, = learning_report(self.db)["scopes"]
        self.assertEqual(scope["refinements"][0]["outcomes"], {"pending_review": 1})
        self.release(baseline, 5)
        scope, = learning_report(self.db)["scopes"]
        self.assertEqual(scope["refinements"][0]["outcomes"], {"baseline_released": 1})

    def test_tokenizer_cli_shows_the_relevant_watchlist(self):
        self.release(self.baseline("first"), 1)
        self.release(self.baseline("second"), 2)
        result = subprocess.run(
            [sys.executable, "-B", str(ROOT / "tokenizer/tokenize.py"), "--json",
             "--quality-db", str(self.db), "--quality-format", "characterless",
             "--text", "They froze the VCR."], cwd=self.db.parent, capture_output=True, check=True)
        report = json.loads(result.stdout)
        self.assertEqual(report["quality_history"]["visual_demand"][0]["concept"], "vcr")
        self.assertEqual(report["quality_history"]["findings"][0]["code"], "repeated_panel_placement")
        self.assertEqual(report["beats"][0]["visual_tokens"][0]["status"], "ONLINE / NEW")
        self.assertLess(len(json.dumps(report["quality_history"])), 1500)
