"""Delivery regressions. Uses fake bytes for release tests, not as media evidence."""
import importlib
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from gateway.review import check as review

refining = importlib.import_module("gateway.refining-tests.check")


class GatewayTests(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.folder = Path(scratch.name)
        self.target = self.folder / "approved.mp4"
        self.target.write_bytes(b"previous release")
        self.video = self.folder / "candidate.mp4"
        self.video.write_bytes(b"test candidate")
        self.shots = [{"id": f"S{index}", "at": index * 5, "end": (index + 1) * 5}
                      for index in range(6)]
        self.manifest = {"sha256": refining.digest(self.video), "target": str(self.target),
                         "technical": {"duration": 30}, "shots": self.shots}
        refining.write_json(self.folder / "refining-pass.json", self.manifest)
        layouts = ["close-up", "split", "timeline", "grid", "network", "full-bleed"]
        tags = ["hero", "comparison", "living-metric"]
        self.notes = {
            "sha256": self.manifest["sha256"], "reviewer": "Synthetic test fixture",
            "decision": "pass", "full_playback_with_audio": True,
            "whole_clip": {key: f"Synthetic evidence for {key}." for key in review.WHOLE_CLIP},
            "shots": [
                {"id": shot["id"], "timestamp": shot["at"] + 1, "layout": layout,
                 "focal_span_px": [120, 960], "isolated_card": False,
                 "paradigms": [tags[index]] if index < len(tags) else [],
                 "observations": {key: f"Fixture evidence for {key} at {shot['id']}." for key in review.CHECKS}}
                for index, (shot, layout) in enumerate(zip(self.shots, layouts))
            ],
        }

    def approve(self):
        refining.write_json(self.folder / "review.json", self.notes)
        review.approve_review(self.folder)

    def test_video_17_camera_pattern_is_rejected(self):
        identity = {"x": 540, "y": 960, "zoom": 1, "rot": 0}
        with self.assertRaisesRegex(refining.GateError, "0/6.*need 3"):
            refining.check_timeline(30, self.shots, [{"s": 0, "e": 1, "text": "Hook"}], [[identity]] * 6)

    def test_layout_and_width_mistakes_are_reported_together(self):
        for row in self.notes["shots"][:3]:
            row.update(layout="centered-card", isolated_card=True, focal_span_px=[340, 740])
        with self.assertRaises(refining.GateError) as caught:
            review.review_checks(self.notes, self.manifest)
        self.assertIn("repeats preceding", str(caught.exception))
        self.assertIn("isolated 400px card", str(caught.exception))

    def test_relaxed_non_echo_gates_and_scoped_lessons(self):
        manifest_32s = {**self.manifest, "technical": {"duration": 32.0}}
        relaxed = {
            **self.notes,
            "shots": [
                {**row, "layout": "centered-card" if i < 2 else ("split" if i < 4 else "centered-card"),
                 "isolated_card": i == 0, "focal_span_px": [290, 790] if i == 0 else [100, 940],
                 "paradigms": []}
                for i, row in enumerate(self.notes["shots"])
            ],
        }
        review.review_checks(relaxed, manifest_32s)
        raw_lessons = review.LESSONS.read_bytes()
        default_items = review.lesson_items(raw_lessons, profile="default")
        echo_items = review.lesson_items(raw_lessons, profile="echo-v1")
        self.assertFalse(any("ECHO" in item for item in default_items))
        self.assertTrue(any("ECHO" in item for item in echo_items))

    def test_release_requires_both_reviews_and_exact_candidate(self):
        with self.assertRaisesRegex(refining.GateError, "review is pending"):
            review.release(self.folder)
        self.approve()
        with self.assertRaisesRegex(refining.GateError, "Complete the current lessons"):
            review.release(self.folder)
        audit_path = self.folder / "lessons-audit.json"
        audit = refining.read_json(audit_path)
        audit.update(decision="pass", read_current_lessons=True)
        self.assertGreaterEqual(len(audit["checks"]), 5)
        for row in audit["checks"].values():
            row.update(timestamp=2, evidence="Fixture evidence for this prevention rule.")
        refining.write_json(audit_path, audit)
        self.video.write_bytes(b"wrong candidate")
        with self.assertRaisesRegex(refining.GateError, "Candidate changed"):
            review.release(self.folder)
        self.assertEqual(self.target.read_bytes(), b"previous release")
        self.video.write_bytes(b"test candidate")
        review.release(self.folder)
        self.assertEqual(self.target.read_bytes(), self.video.read_bytes())
        self.assertTrue((self.folder / "released.json").is_file())

    def test_new_lesson_invalidates_previous_review_handoff(self):
        snapshot = self.folder / "lessons-fixture.md"
        snapshot.write_text("## Blunder 01: Unreadable text\n", encoding="utf-8")
        with patch.object(review, "LESSONS", snapshot):
            self.approve()
            snapshot.write_text("## Blunder 01: Unreadable text\n## Blunder 02: Clipped titles\n",
                                encoding="utf-8")
            with self.assertRaisesRegex(refining.GateError, "lessons changed"):
                review.release(self.folder)
            self.assertEqual(self.target.read_bytes(), b"previous release")
            self.approve()
            audit = refining.read_json(self.folder / "lessons-audit.json")
            self.assertIn("Blunder 02: Clipped titles", audit["checks"])

    def test_character_release_keeps_a_newer_delivery(self):
        self.manifest.update(profile=refining.CHARACTER_PROFILE,
                             prior_target_sha256=refining.digest(self.target))
        refining.write_json(self.folder / "refining-pass.json", self.manifest)
        self.notes["shots"][0]["layout"] = "character-action"
        self.approve()
        audit_path = self.folder / "lessons-audit.json"
        audit = refining.read_json(audit_path)
        audit.update(decision="pass", read_current_lessons=True)
        for row in audit["checks"].values():
            row.update(timestamp=2, evidence="Synthetic still-frame prevention evidence.")
        refining.write_json(audit_path, audit)
        self.target.write_bytes(b"newer approved release")
        with self.assertRaisesRegex(refining.GateError, "destination changed"):
            review.release(self.folder)
        self.assertEqual(self.target.read_bytes(), b"newer approved release")
        self.assertFalse((self.folder / "released.json").exists())
        self.target.write_bytes(b"previous release")
        review.release(self.folder)
        receipt = refining.read_json(self.folder / "released.json")
        self.assertEqual(receipt["sha256"], refining.digest(self.target))
        self.assertEqual(self.target.read_bytes(), self.video.read_bytes())

    def test_echo_profile_active_rect_ownership_and_camera_regressions(self):
        echo_shots = [
            {"id": "S01", "at": 0.0, "end": 2.5},
            {"id": "S02", "at": 2.5, "end": 5.0},
            {"id": "S03", "at": 5.0, "end": 7.5},
        ]
        good_cams = [
            [{"mode": "push", "pos": [0, 0, 6], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "push", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42}],
            [{"mode": "twoPoint", "pos": [-0.5, 0, 5.5], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "twoPoint", "pos": [0.4, 0, 5.0], "lookAt": [0.2, 0, 0], "fov": 42}],
            [{"mode": "static", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "static", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42}],
        ]
        good_trace = {
            "active_rect": [0, 656.25, 1080, 607.5],
            "caption_ownership": {"totalWords": 20, "ordinaryCount": 8, "motionCount": 12, "duplicatedWords": 0, "uncoveredWords": 0},
        }
        staged = refining.check_timeline(7.5, echo_shots, [{"s": 2.6, "e": 3.4, "text": "Bridge"}], good_cams,
                                         profile="echo-v1", trace=good_trace)
        self.assertEqual(staged, ["S01", "S02"])

        with self.assertRaisesRegex(refining.GateError, "active_rect"):
            refining.check_timeline(7.5, echo_shots, [{"s": 2.6, "e": 3.4, "text": "Bridge"}], good_cams,
                                    profile="echo-v1", trace={"active_rect": [0, 0, 1080, 1920]})

        bad_own = {
            "active_rect": [0, 656.25, 1080, 607.5],
            "caption_ownership": {"totalWords": 20, "ordinaryCount": 12, "motionCount": 12, "duplicatedWords": 4, "uncoveredWords": 0},
        }
        with self.assertRaisesRegex(refining.GateError, "caption ownership"):
            refining.check_timeline(7.5, echo_shots, [{"s": 2.6, "e": 3.4, "text": "Bridge"}], good_cams,
                                    profile="echo-v1", trace=bad_own)

        echo_manifest = {**self.manifest, "profile": "echo-v1", "shots": echo_shots, "technical": {"duration": 7.5}}
        echo_review = {
            "sha256": self.manifest["sha256"], "reviewer": "Synthetic ECHO Reviewer",
            "decision": "pass", "full_playback_with_audio": True,
            "whole_clip": {key: f"Observed ECHO {key} cleanly." for key in review.WHOLE_CLIP},
            "shots": [
                {"id": s["id"], "timestamp": s["at"] + 1.0, "layout": lay, "focal_span_px": [120, 960],
                 "isolated_card": False, "paradigms": [],
                 "observations": {k: f"ECHO observation for {k} in {s['id']}." for k in review.CHECKS}}
                for s, lay in zip(echo_shots, ["editorial", "split", "mirror"])
            ],
        }
        review.review_checks(echo_review, echo_manifest)
        with self.assertRaisesRegex(refining.GateError, "Canvas 2D"):
            review.enforce_echo_boundary(echo_manifest)
        echo_manifest["technical"]["echo_trace"] = {"renderer": "canvas2d"}
        review.enforce_echo_boundary(echo_manifest)
        with self.assertRaisesRegex(refining.GateError, "boundary comparison"):
            review.review_checks(echo_review, echo_manifest)
        echo_review["whole_clip"]["echo_boundary"] = "At 1.0 s the reference shows an empty panel; the candidate opens on the evidence."
        for row in echo_review["shots"]:
            row["observations"]["entry_and_depth"] = "The readable evidence plate sits in front of a distinct flat support field."
        review.review_checks(echo_review, echo_manifest)

    def test_check_timeline_validates_quality_cues_and_cues_without_breaking_synthetic_traces(self):
        echo_shots = [
            {"id": "S01", "at": 0.0, "end": 2.5},
            {"id": "S02", "at": 2.5, "end": 5.0},
            {"id": "S03", "at": 5.0, "end": 7.5},
        ]
        good_cams = [
            [{"mode": "push", "pos": [0, 0, 6], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "push", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42}],
            [{"mode": "twoPoint", "pos": [-0.5, 0, 5.5], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "twoPoint", "pos": [0.4, 0, 5.0], "lookAt": [0.2, 0, 0], "fov": 42}],
            [{"mode": "static", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42},
             {"mode": "static", "pos": [0, 0, 5], "lookAt": [0, 0, 0], "fov": 42}],
        ]
        caps = [{"s": 2.6, "e": 3.4, "text": "Bridge"}]
        base_trace = {
            "active_rect": [0, 656.25, 1080, 607.5],
            "caption_ownership": {"totalWords": 20, "ordinaryCount": 8, "motionCount": 12, "duplicatedWords": 0, "uncoveredWords": 0},
        }

        # Synthetic trace without quality_cues/cues continues to pass.
        self.assertEqual(
            refining.check_timeline(7.5, echo_shots, caps, good_cams, profile="echo-v1", trace=base_trace),
            ["S01", "S02"],
        )

        # Valid quality_cues + valid SFX cues pass.
        valid_echo_trace = {
            **base_trace,
            "quality_cues": [{"id": "q_hook", "at": 0.5, "by": 1.0, "bounds": [100, 700, 300, 200]}],
            "cues": [{"t": 0.08, "type": "thump", "gain": 0.4}],
        }
        self.assertEqual(
            refining.check_timeline(7.5, echo_shots, caps, good_cams, profile="echo-v1", trace=valid_echo_trace),
            ["S01", "S02"],
        )

        # Valid quality-style cues exposed under trace["cues"] (e.g. quality-probe.js) also pass.
        probe_trace = {
            **base_trace,
            "cues": [{"id": "probe-cue", "at": 0.6, "by": 1.1, "bounds": [120, 710, 280, 180]}],
        }
        self.assertEqual(
            refining.check_timeline(7.5, echo_shots, caps, good_cams, profile="echo-v1", trace=probe_trace),
            ["S01", "S02"],
        )

        invalid_quality_cues = [
            [{"id": "nan-bounds", "at": 0.5, "by": 1.0, "bounds": [float("nan"), 700, 300, 200]}],
            [{"id": "inf-at", "at": float("inf"), "by": 1.0, "bounds": [100, 700, 300, 200]}],
            [{"id": "neg-inf-by", "at": 0.5, "by": float("-inf"), "bounds": [100, 700, 300, 200]}],
            [{"id": "q_hook_strike", "shot": "S01_Hook", "start": 0.5, "settle": 0.8,
              "rect": [float("nan"), float("nan"), float("nan"), float("nan")]}],
            [{"id": "bad-rect-obj", "at": 0.5, "by": 1.0, "bounds": [100, 700, 300, 200],
              "rect": {"x": 100, "y": 700, "w": float("nan"), "h": 200}}],
            [{"id": "zero-width", "at": 0.5, "by": 1.0, "bounds": [100, 700, 0, 200]}],
            [{"id": "bool-time", "at": True, "by": 1.0, "bounds": [100, 700, 300, 200]}],
            [{"id": "", "at": 0.5, "by": 1.0, "bounds": [100, 700, 300, 200]}],
            [{"id": "missing-bounds", "at": 0.5, "by": 1.0}],
            "not-a-list",
        ]
        for bad_q in invalid_quality_cues:
            with self.subTest(bad_quality_cues=bad_q):
                with self.assertRaises(refining.GateError):
                    refining.check_timeline(
                        7.5, echo_shots, caps, good_cams, profile="echo-v1",
                        trace={**base_trace, "quality_cues": bad_q},
                    )

        invalid_cues = [
            [{"t": float("nan"), "type": "thump", "gain": 0.4}],
            [{"t": 0.2, "type": "thump", "gain": float("inf")}],
            [{"t": 0.2, "type": ""}],
            [{"id": "bad-probe", "at": 0.5, "by": 1.0, "bounds": [100, 700, float("nan"), 200]}],
            [{"id": "bad-probe-rect", "rect": [100, 700, -10, 200]}],
        ]
        for bad_c in invalid_cues:
            with self.subTest(bad_cues=bad_c):
                with self.assertRaises(refining.GateError):
                    refining.check_timeline(
                        7.5, echo_shots, caps, good_cams, profile="echo-v1",
                        trace={**base_trace, "cues": bad_c},
                    )

    def test_lessons_md_has_no_dead_handoff_link(self):
        lessons_text = review.LESSONS.read_text(encoding="utf-8")
        self.assertNotIn("ANTI_REPEAT_AND_LIBRARY_HANDOFF.md", lessons_text)
        self.assertTrue((review.LESSONS.parent / "../tokenizer/ENGINE_HANDOFF.md").resolve().is_file())
        self.assertTrue((review.LESSONS.parent / "../echo-engine/SKILL.md").resolve().is_file())


if __name__ == "__main__":
    unittest.main()
