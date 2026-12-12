import tempfile
import unittest
from pathlib import Path

from shared.render_inputs import read, write_json

from . import feedback, guidance, model
from .history import digest, entries, save
from .schema import VERSION


class SIETests(unittest.TestCase):
    def setUp(self):
        scratch = self.enterContext(tempfile.TemporaryDirectory())
        self.root = Path(scratch)
        self.db = self.root / "history.sqlite3"

    def packet(self):
        folder = self.root / "packet"
        folder.mkdir()
        video = folder / "candidate.mp4"
        video.write_bytes(b"stable candidate fixture")
        sha = digest(video)
        report = {"sha256": sha, "version": VERSION, "status": "candidate",
                  "engine": "minimalism", "format": "characterless", "project": "demo", "story_sha256": "script",
                  "render_profile": "production", "script_beats": [{"text": "He bought a boarding pass."}],
                  "findings": [{"code": "panel_safe_zone_risk", "level": "review", "shot": "S01",
                                "at": 1.0, "evidence": {"width": 830}}]}
        write_json(folder / "quality-report.json", report)
        write_json(folder / "refining-pass.json", {"sha256": sha, "target": "34-test.mp4",
                                                 "technical": {"duration": 4}})
        write_json(folder / "review.json", {"sha256": sha, "reviewer": "Fixture",
                                          "decision": "fail", "full_playback_with_audio": False})
        path = feedback.template(folder)
        form = read(path)
        form["findings"][0].update(verdict="confirmed", observation="The essential label is outside the frame.")
        write_json(path, form)
        return folder, report, form

    def test_requires_exact_completed_playback_and_records_revisions(self):
        folder, report, form = self.packet()
        with self.assertRaisesRegex(ValueError, "full playback"):
            feedback.record(folder, self.db)
        write_json(folder / "review.json", {"sha256": report["sha256"], "reviewer": "Fixture",
                                          "decision": "fail", "full_playback_with_audio": True})
        first = feedback.record(folder, self.db)
        self.assertEqual(feedback.record(folder, self.db)["status"], "already_recorded")
        form["findings"][0]["verdict"] = "dismissed"
        write_json(folder / feedback.FEEDBACK, form)
        feedback.record(folder, self.db)
        form["findings"][0]["verdict"] = "confirmed"
        write_json(folder / feedback.FEEDBACK, form)
        self.assertNotEqual(feedback.record(folder, self.db)["event"], first["event"])
        self.assertEqual(len(feedback.latest(entries(self.db))), 1)
        (folder / "candidate.mp4").write_bytes(b"different bytes")
        with self.assertRaisesRegex(ValueError, "exact candidate"):
            feedback.record(folder, self.db)

    def sample(self, index, *, project=None, story=None, draft=False, positive="z"):
        style = "neubrutalism"
        payload = {"version": VERSION, "engine": style, "format": "characterless", "draft": draft,
                   "project": project or f"story-{index}", "story_sha256": story or f"script-{index}",
                   "delivery": f"{index:02d}-story.mp4", "candidate": f"story/{index}/candidate.mp4",
                   "additional_checks": [],
                   "findings": [{"code": key, "level": "review", "area": "engine", "at": 1.0,
                                 "verdict": "confirmed" if key == positive else "dismissed",
                                 "observation": "Independent reviewed finding."} for key in ("a", "b", "c", "z")]}
        save("sie_feedback", payload, media=str(index), event_id=f"feedback-{index}", db=self.db)

    def test_staged_feedback_requires_approval_of_exact_bytes(self):
        folder, report, form = self.packet()
        path = folder / feedback.FEEDBACK
        path.unlink()
        feedback.template(folder, require_approval=True)
        staged = read(path)
        staged["findings"] = form["findings"]
        write_json(path, staged)
        write_json(folder / "review.json", {"sha256": report["sha256"], "reviewer": "Fixture",
                                            "decision": "pass", "full_playback_with_audio": True})
        with self.assertRaisesRegex(ValueError, "requires user approval"):
            feedback.record(folder, self.db)
        with self.assertRaisesRegex(ValueError, "staged feedback changed"):
            feedback.record(folder, self.db, approval=(report["sha256"], "stale"))
        self.assertEqual(entries(self.db, read_only=True), [])
        approval = (report["sha256"], digest(path))
        first = feedback.record(folder, self.db, approval=approval)
        retry = feedback.record(folder, self.db, approval=approval)
        self.assertEqual(first["event"], retry["event"])
        self.assertEqual(len(feedback.latest(entries(self.db))), 1)

    def test_groups_linked_stories_and_excludes_drafts(self):
        self.sample(1, story="same")
        self.sample(2, story="same")
        self.sample(3, project="story-2")
        self.sample(4, draft=True)
        events = entries(self.db)
        train, holdout = model.datasets(events)
        self.assertEqual(len(train) + len(holdout), 1)
        self.assertEqual(model.control("train", db=self.db)["status"], "collecting_evidence")

    def test_dictionary_lead_uses_the_pinned_narration_beat(self):
        folder, report, form = self.packet()
        write_json(folder / "review.json", {"sha256": report["sha256"], "reviewer": "Fixture",
                                          "decision": "pass", "full_playback_with_audio": True})
        lead = {"area": "dictionary", "issue": "Missing phrase mapping", "beat": 1, "phrase": "train",
                "verdict": "confirmed", "at": 1.5, "observation": "The reusable ticket should be checked."}
        form["additional_checks"] = [lead]
        write_json(folder / feedback.FEEDBACK, form)
        with self.assertRaisesRegex(ValueError, "exact phrase"):
            feedback.record(folder, self.db)
        lead["phrase"] = "boarding pass"
        write_json(folder / feedback.FEEDBACK, form)
        feedback.record(folder, self.db)
        evidence = next(row["evidence"][0] for row in guidance.backlog(self.db)["issues"]
                        if row["area"] == "dictionary")
        self.assertEqual(evidence["tokenizer_evidence"]["text"], "He bought a boarding pass.")

    def test_training_promotion_scoped_fallback_and_rollback(self):
        for index in range(40):
            self.sample(index)
        result = model.control("train", db=self.db)
        self.assertEqual(result["status"], "eligible")
        self.assertGreater(result["model"]["precision"], result["rules"]["precision"])
        self.assertEqual(model.control("status", db=self.db)["mode"], "rules")
        self.assertEqual(model.control("activate", result["model_id"], self.db)["mode"], "model")
        rows = [{"code": code, "level": "review", "area": "engine", "at": 1.0} for code in ("a", "b", "c", "z")]
        snapshot = entries(self.db)
        ranked, mode = guidance.priorities(rows, "neubrutalism/characterless", snapshot)
        self.assertEqual(ranked[0]["code"], "z")
        self.assertEqual(mode["mode"], "model")
        self.assertEqual(guidance.priorities(rows, "minimalism/characterless", snapshot)[1]["mode"], "rules")
        self.assertEqual(model.control("rollback", db=self.db)["mode"], "rules")
        self.sample(41)
        with self.assertRaisesRegex(ValueError, "evidence changed"):
            model.control("activate", result["model_id"], self.db)

    def test_backlog_requires_distinct_release_proof_for_specific_floor_practice(self):
        for index in (1, 2):
            self.sample(index)
        for row in entries(self.db):
            payload, media = row["payload"], row["media"]
            payload["additional_checks"] = [{
                "area": "floor", "issue": "Repeatable quality practice", "practice": "Verify the first label at phone size",
                "at": 1.0, "observation": "The hook label is readable.", "verdict": "confirmed",
            }]
            save("sie_feedback", payload, media=media, db=self.db)
            save("released", {"sha256": media, "release": {"sha256": media, "review_sha256": "review",
                                                           "lessons_sha256": "lessons"}}, media=media, db=self.db)
        rows = guidance.backlog(self.db)["issues"]
        floor = next(row for row in rows if row["area"] == "floor")
        self.assertEqual(floor["status"], "propose_floor_review")
        self.assertEqual(floor["confirmed_releases"], 2)

    def test_model_that_ties_rules_cannot_activate(self):
        for index in range(30):
            self.sample(index, positive="a")
        result = model.control("train", db=self.db)
        self.assertEqual(result["status"], "rules_retained")
        with self.assertRaisesRegex(ValueError, "beat the rules"):
            model.control("activate", result["model_id"], self.db)
