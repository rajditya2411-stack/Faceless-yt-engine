import json
import tempfile
import unittest
from functools import partial
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from gateway.review import check as review

from .history import digest, entries, save
from .integration import run_attempt
from .policy import claim_deployment, control_policy, deployment_current
from .refinement import TRIAL_FILE, choose_trial
from .test_refinement import FINDING, candidate


class PolicyTests(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.db = self.root / "history.sqlite3"
        self.scope = ("minimalism", "characterless")
        build = patch("gateway.quality.policy.build_fingerprint", return_value="current")
        build.start()
        self.addCleanup(build.stop)

    def command(self, operation, **kwargs):
        return control_policy(operation, *self.scope, db=self.db, **kwargs)

    def log(self, kind, report):
        save(kind, report, media=report.get("sha256"), db=self.db)

    def create_candidate(self, project, suffix="base", *, findings=None, story=None, profile="production"):
        attempt = f"{project}-{suffix}"
        folder = self.root / attempt
        folder.mkdir()
        video = folder / "candidate.mp4"
        video.write_bytes(attempt.encode())
        identity = digest(video)
        (folder / "refining-pass.json").write_text(json.dumps({"sha256": identity}), encoding="utf-8")
        return {**candidate(identity, 80 if suffix == "base" else 95,
                            [FINDING] if findings is None else findings),
                "project": project, "attempt": attempt, "story_sha256": story or f"story:{project}",
                "path": str(video), "build_sha256": "current", "render_profile": profile}

    def record_trial(self, baseline, *, deployment=None):
        plan = choose_trial(baseline)
        report = {**self.create_candidate(baseline["project"], suffix="retry", findings=[]),
                  "story_sha256": baseline["story_sha256"], "baseline_attempt": baseline["attempt"],
                  "applied_tuning": plan}
        self.log("candidate", baseline)
        self.log("candidate", report)
        self.log("refinement", {"policy": "refinement-v1", "status": "selected", "plan": plan,
                                "baseline_attempt": baseline["attempt"], "baseline_sha256": baseline["sha256"],
                                "trial_attempt": report["attempt"], "trial_sha256": report["sha256"],
                                "deployment": deployment})
        return report

    def release(self, trial):
        self.log("released", {**trial, "status": "released",
                              "release": {"sha256": trial["sha256"], "review_sha256": "review",
                                          "lessons_sha256": "lessons"}})

    def qualify(self):
        self.release(self.record_trial(self.create_candidate("reviewed-a")))
        self.release(self.record_trial(self.create_candidate("reviewed-b")))
        self.record_trial(self.create_candidate("holdout"))
        control = self.create_candidate("healthy", findings=[])
        self.log("candidate", control)
        self.log("refinement", {"policy": "refinement-v1", "status": "no_eligible_adjustment",
                                "baseline_attempt": control["attempt"], "baseline_sha256": control["sha256"]})
        return self.command("validate", holdout="holdout", control="healthy")

    def test_missing_evidence_keeps_policy_inactive(self):
        result = self.command("validate", holdout="unseen", control="healthy")
        self.assertEqual((result["status"], len(result["reasons"])), ("blocked", 3))
        with self.assertRaisesRegex(ValueError, "successful validation"):
            self.command("activate")
        self.assertEqual(self.command("status"), {"status": "inactive"})

    def test_validation_is_bound_to_exact_files_and_build(self):
        result = self.qualify()
        self.assertEqual(result["status"], "validated")
        with patch("gateway.quality.policy.build_fingerprint", return_value="changed"):
            with self.assertRaisesRegex(ValueError, "build or evidence changed"):
                self.command("activate")
        (self.root / "holdout-retry/candidate.mp4").write_bytes(b"changed bytes")
        with self.assertRaisesRegex(ValueError, "build or evidence changed"):
            self.command("activate")

    def test_holdout_cannot_reuse_a_training_story(self):
        self.assertEqual(self.qualify()["status"], "validated")
        self.record_trial(self.create_candidate("copy", story="story:reviewed-a"))
        result = self.command("validate", holdout="copy", control="healthy")
        self.assertEqual(result["status"], "blocked")
        self.assertEqual(len(result["training"]), 1)

    def test_one_canary_expands_only_after_exact_review_then_rolls_back(self):
        self.assertEqual(self.qualify()["status"], "validated")
        deployment = self.command("activate")["event"]
        base = self.create_candidate("new-video")
        other = self.create_candidate("other")
        self.assertIsNone(claim_deployment({**base, "render_profile": "draft"}, db=self.db))
        self.assertIsNone(claim_deployment({**base, "format": "other"}, db=self.db))
        self.assertIsNone(claim_deployment({**base, "story_sha256": "story:holdout"}, db=self.db))
        self.assertEqual(claim_deployment(base, db=self.db), deployment)
        self.assertIsNone(claim_deployment(other, db=self.db))
        self.assertTrue(deployment_current(base, deployment, db=self.db))
        retry = self.record_trial(base, deployment=deployment)
        self.assertEqual(self.command("status")["status"], "canary_pending")
        self.release({**retry, "attempt": "not-the-trial"})
        self.assertEqual(self.command("status")["status"], "canary_pending")
        self.release(retry)
        self.assertEqual(self.command("status")["status"], "active")
        self.assertEqual(claim_deployment(other, db=self.db), deployment)
        folder = Path(retry["path"]).parent
        stamp = {"status": "selected", "sha256": retry["sha256"],
                 "deployment": {"event": deployment, "engine": base["engine"], "format": base["format"],
                                "attempt": base["attempt"]}}
        (folder / TRIAL_FILE).write_text(json.dumps(stamp), encoding="utf-8")
        with patch("gateway.quality.policy.deployment_current", partial(deployment_current, db=self.db)):
            review.load_capture(folder)
            self.command("rollback")
            with self.assertRaisesRegex(review.refining.GateError, "no longer active"):
                review.load_capture(folder)
        self.assertFalse(deployment_current(base, deployment, db=self.db))
        self.assertIsNone(claim_deployment(other, db=self.db))
        self.assertEqual(self.command("status")["status"], "rolled_back")
        self.assertEqual(len([row for row in entries(self.db) if row["kind"] == "policy_transition"]), 2)

    def test_a_deployed_regression_pauses_automatic_trials(self):
        self.assertEqual(self.qualify()["status"], "validated")
        event = self.command("activate")["event"]
        baseline = self.create_candidate("canary")
        self.assertEqual(claim_deployment(baseline, db=self.db), event)
        self.log("refinement", {"policy": "refinement-v1", "status": "trial_failed",
                                "trial_attempt": "failed", "deployment": event})
        self.assertEqual(self.command("status")["status"], "paused")
        self.assertFalse(deployment_current(baseline, event, db=self.db))
        self.assertIsNone(claim_deployment(self.create_candidate("next"), db=self.db))

    def test_render_dispatch_claims_canary_and_preserves_override(self):
        self.assertEqual(self.qualify()["status"], "validated")
        deployment = self.command("activate")["event"]
        base = self.create_candidate("runtime")
        plan = choose_trial(base)
        trial = {**self.create_candidate("runtime", "retry", findings=[]), "applied_tuning": plan}
        reports = iter((base, base, trial))

        def fake_render(_project, _runner, _args, tracker):
            report = next(reports)
            report["attempt"] = tracker.id
            tracker.stage(Path(report["path"]))
            self.log("candidate", report)
            return report

        with (patch("gateway.quality.integration.save", partial(save, db=self.db)),
              patch("gateway.quality.integration.render_once", side_effect=fake_render),
              patch("gateway.quality.integration.claim_deployment", partial(claim_deployment, db=self.db)),
              patch("gateway.quality.integration.deployment_current", partial(deployment_current, db=self.db))):
            run_attempt(self.root, None, SimpleNamespace(refine=False))
            self.assertEqual(self.command("status")["status"], "canary")
            run_attempt(self.root, None, SimpleNamespace(refine=None))
        folder = Path(trial["path"]).parent
        stamped = json.loads((folder / TRIAL_FILE).read_text(encoding="utf-8"))
        self.assertEqual(stamped["status"], "selected")
        self.assertEqual(stamped["deployment"]["event"], deployment)
        self.assertEqual(self.command("status")["status"], "canary_pending")
