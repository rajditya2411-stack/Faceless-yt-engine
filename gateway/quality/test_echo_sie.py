import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from shared.render_inputs import read, write_json

from . import feedback, guidance, integration, learning, policy, refinement
from .analysis import ECHO_ACTIVE_RECT, build_report
from .history import digest, entries, save
from .schema import VERSION


def make_test_mp4(path: Path):
    """Create a 3s 1080x1920 MP4 with a state change inside [0, 656.25, 1080, 607.5] at t=1.0s."""
    from .__main__ import renderer
    renderer("minimalism").ensure_ffmpeg_path()
    # Black 1080x1920 background with a white box at (200, 750, 300, 200) appearing at t>=1.0s.
    vf = "drawbox=x=200:y=750:w=300:h=200:color=white@1:t=fill:enable='gte(t,1.0)'"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y",
        "-f", "lavfi", "-i", "color=c=black:s=1080x1920:r=30:d=3",
        "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo:d=3",
        "-vf", vf,
        "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-shortest", str(path),
    ], check=True)


class EchoSIETests(unittest.TestCase):
    def setUp(self):
        scratch = self.enterContext(tempfile.TemporaryDirectory())
        self.root = Path(scratch)
        self.db = self.root / "scratch-quality.sqlite3"
        for mod, attr in (
            ("gateway.quality.history", "DB"),
            ("gateway.quality.learning", "DB"),
            ("gateway.quality.policy", "DB"),
            ("gateway.quality.feedback", "DB"),
            ("gateway.quality.guidance", "DB"),
        ):
            self.enterContext(patch(f"{mod}.{attr}", self.db))
        # Patch default DB argument on save/entries/authoring_context/baselines/control_policy/claim_deployment
        orig_save = save
        orig_entries = entries
        orig_ctx = learning.authoring_context
        orig_baselines = integration.baselines
        self.enterContext(patch("gateway.quality.integration.save", lambda *a, **kw: orig_save(*a, **{**kw, "db": kw.get("db", self.db)})))
        self.enterContext(patch("gateway.quality.integration.authoring_context", lambda *a, **kw: orig_ctx(*a, **{**kw, "db": kw.get("db", self.db)})))
        self.enterContext(patch("gateway.quality.integration.baselines", lambda *a, **kw: orig_baselines(*a, **{**kw, "db": kw.get("db", self.db)})))
        self.enterContext(patch("gateway.quality.policy.entries",
                                lambda db=None, **kw: orig_entries(db or self.db, **kw)))

    def make_echo_project(self, name="echo-fixture"):
        proj = self.root / "echo-engine" / name
        (proj / "data").mkdir(parents=True)
        (proj / "production").mkdir(parents=True)
        script = {
            "title": "Echo Test",
            "quality": {"format": "psychological"},
            "lines": [{"text": "She checked her phone."}],
        }
        write_json(proj / "script.json", script)
        (proj / "story.js").write_text("export default {};\n", encoding="utf-8")
        (proj / "index.html").write_text("<html></html>\n", encoding="utf-8")
        write_json(proj / "data/lines.json", {"duration": 3.0, "lines": [{"text": "She checked her phone.", "start": 0.1, "end": 2.8}]})
        write_json(proj / "data/words.json", [{"w": "She", "s": 0.1, "e": 0.4, "line": 0}])
        (proj / "data/narration.wav").write_bytes(b"RIFF0000WAVEfmt ")
        tok = {
            "title": "Echo Test",
            "engine": "echo",
            "beats": [{"text": "She checked her phone.", "visual_tokens": [], "asset_recommendations": [], "action_cues": []}],
        }
        write_json(proj / "production/tokenizer.json", tok)
        return proj

    def test_scratch_db_failed_attempt_and_tokenizer_retention(self):
        proj = self.make_echo_project("echo-fail")
        args = type("Args", (), {"draft": False, "refine": None})()

        async def failing_runner(project, run_args, tracker):
            tracker.bind_inputs(project)
            raise RuntimeError("simulated render crash")

        with self.assertRaisesRegex(RuntimeError, "simulated render crash"):
            integration.run_attempt(proj, failing_runner, args)

        rows = entries(self.db)
        failed = next(r for r in rows if r["kind"] == "failed")
        self.assertEqual(failed["payload"]["engine"], "echo")
        self.assertEqual(failed["payload"]["tokenizer_status"], "retained")
        self.assertTrue(any(f["code"] == "pipeline_failure" for f in failed["payload"]["findings"]))

        # Stale tokenizer.json is flagged
        write_json(proj / "production/tokenizer.json", {"engine": "minimalism", "beats": []})
        stale_attempt = integration.Attempt(proj)
        stale_attempt.bind_inputs(proj)
        self.assertEqual(stale_attempt.meta["tokenizer_status"], "stale")

        # Missing tokenizer.json is flagged
        (proj / "production/tokenizer.json").unlink()
        missing_attempt = integration.Attempt(proj)
        missing_attempt.bind_inputs(proj)
        self.assertEqual(missing_attempt.meta["tokenizer_status"], "missing")

    def test_unmeasured_echo_dimensions_stay_unavailable(self):
        mp4 = self.root / "echo-active.mp4"
        make_test_mp4(mp4)
        trace = {
            "version": "echo-trace-v1",
            "active_rect": list(ECHO_ACTIVE_RECT),
            "shots": [{"id": "S01", "at": 0.0, "end": 3.0}],
            "quality_cues": [
                {"id": "in-active", "at": 0.85, "by": 1.25, "bounds": [200, 750, 300, 200]},
                {"id": "out-of-active", "at": 0.85, "by": 1.25, "bounds": [200, 200, 300, 200]},
            ],
        }
        report = build_report(trace, mp4, {"hook_lead": 0.1, "loop_silence": 0.3, "caption_issues": []})
        scores = report["scores"]
        for dim in ("graphics", "widgets", "backgrounds"):
            self.assertIsNone(scores[dim]["value"], f"{dim} must stay unavailable for ECHO")
            self.assertEqual(scores[dim]["observations"], 0)
        self.assertEqual(scores["motion"]["value"], 100.0)
        self.assertEqual(scores["motion"]["observations"], 1)
        self.assertEqual(scores["motion"]["coverage"], ["in-active"])
        self.assertGreater(scores["editing"]["observations"], 0)
        canvas_codes = {"panel_safe_zone_risk", "narrow_center_group", "repeated_panel_placement",
                        "default_metric_text", "insufficient_camera_staging", "busy_side_regions"}
        self.assertFalse(canvas_codes & {f["code"] for f in report["findings"]})

    def test_echo_one_percent_with_equal_coverage(self):
        from gateway.quality.history import compare

        def report(sha, right):
            trace = {
                "version": "echo-trace-v1", "active_rect": list(ECHO_ACTIVE_RECT),
                "shots": [{"id": "S01", "at": 0, "end": 3}],
                "frames": [[{"t": 1, "labels": [{"text": "Evidence", "bounds": [right, 760, 180, 30]}]}]],
            }
            result = build_report(trace)
            result["scores"]["motion"] = {"value": 100, "observations": 1, "coverage": ["route"], "measure": "cue"}
            return {**result, "sha256": sha, "engine": "echo", "format": "echo-editorial",
                    "story_sha256": "script", "narration_sha256": "voice", "timing_inputs": {"words": "same"}}

        before, after = report("before", 1000), report("after", 800)
        self.assertEqual(compare(after, before, same_story=True)["status"], "measured_proxy_improvement")
        after["scores"]["graphics"]["coverage"] = ["different-sample"]
        self.assertEqual(compare(after, before, same_story=True)["status"], "insufficient_evidence")

    def test_echo_story_owned_stagger_uses_shared_gate(self):
        def report(sha, left):
            trace = {
                "version": "echo-trace-v1", "active_rect": list(ECHO_ACTIVE_RECT),
                "shots": [{"id": "A", "at": 0, "end": 1}, {"id": "B", "at": 1, "end": 2}],
                "frames": [[{"t": .8, "panels": [[80, 760, 300, 120]]}],
                           [{"t": 1.8, "panels": [[left, 760, 300, 120]]}]],
            }
            result = build_report(trace)
            result["scores"]["motion"] = {"value": 100, "observations": 1, "coverage": ["route"], "measure": "cue"}
            return {**result, "engine": "echo", "status": "candidate", "sha256": sha,
                    "story_sha256": "script", "narration_sha256": "voice", "timing_inputs": {"words": "same"}}

        before = report("before", 80)
        self.assertIsNone(refinement.choose_trial(before))
        before["supported_tuning"] = {"B": ["stagger-panel"]}
        plan = refinement.choose_trial(before)
        self.assertEqual(plan, {"shot": "B", "action": "stagger-panel", "finding": "repeated_panel_placement"})
        after = {**report("after", 500), "applied_tuning": plan}
        self.assertEqual(refinement.evaluate_trial(before, after, plan)["status"], "selected")

    def test_successful_candidate_sie_lifecycle_altered_refusal_and_idempotence(self):
        proj = self.make_echo_project("echo-pass")
        cand_dir = proj / "renders" / "gateway" / "render-test"
        cand_dir.mkdir(parents=True)
        cand_mp4 = cand_dir / "candidate.mp4"
        make_test_mp4(cand_mp4)
        args = type("Args", (), {"draft": False, "refine": None})()

        async def success_runner(project, run_args, tracker):
            tracker.bind_inputs(project)
            tracker.trace = {
                "version": "echo-trace-v1",
                "active_rect": list(ECHO_ACTIVE_RECT),
                "shots": [{"id": "S01", "at": 0.0, "end": 3.0}],
                "quality_cues": [{"id": "box-appear", "at": 0.85, "by": 1.25, "bounds": [200, 750, 300, 200]}],
                "caption_ownership": {"duplicatedWords": 0, "uncoveredWords": 0},
                "caption_issues": [],
            }
            tracker.stage(cand_mp4)

        integration.run_attempt(proj, success_runner, args)
        report = read(cand_dir / "quality-report.json")
        self.assertEqual(report["status"], "candidate")
        self.assertEqual(report["engine"], "echo")
        self.assertEqual(report["tokenizer_status"], "retained")
        self.assertIsNone(refinement.choose_trial(report))
        self.assertIsNone(policy.claim_deployment(report, db=self.db))
        self.assertEqual(policy.control_policy("status", "echo", "psychological", db=self.db)["status"], "inactive")
        self.assertEqual(len(policy.build_fingerprint("echo")), 64)

        sha = report["sha256"]
        write_json(cand_dir / "refining-pass.json", {
            "sha256": sha, "target": "echo-test.mp4", "technical": {"duration": 3.0},
        })

        # sie prepare & sie guidance via CLI against scratch --db
        for subcmd in ("prepare", "guidance"):
            res = subprocess.run([
                sys.executable, "-m", "gateway.quality", "--db", str(self.db),
                "sie", subcmd, str(cand_dir),
            ], capture_output=True, text=True, check=True)
            self.assertTrue(res.stdout.strip())

        self.assertTrue((cand_dir / "sie-feedback.json").is_file())
        self.assertTrue((cand_dir / "sie-guidance.json").is_file())

        # Resolve feedback and submit exact-candidate approval through the CLI.
        write_json(cand_dir / "review.json", {
            "sha256": sha, "reviewer": "EchoReviewer", "decision": "pass", "full_playback_with_audio": True,
        })
        form = read(cand_dir / "sie-feedback.json")
        for item in form["findings"]:
            item.update(
                verdict="confirmed",
                at=item["at"] if item.get("at") is not None else 0.5,
                observation="Verified in the encoded ECHO candidate.",
            )
        if not form["findings"]:
            form["additional_checks"].append({
                "area": "floor", "issue": "Repeatable quality practice",
                "practice": "active 16:9 picture cues", "verdict": "confirmed",
                "at": 1.0, "observation": "Verified active 16:9 picture cue in ECHO candidate.",
            })
        write_json(cand_dir / "sie-feedback.json", form)

        rec = subprocess.run([
            sys.executable, "-m", "gateway.quality", "--db", str(self.db),
            "sie", "approve", str(cand_dir), "--video-sha256", sha,
            "--feedback-sha256", digest(cand_dir / "sie-feedback.json"),
        ], capture_output=True, text=True)
        self.assertEqual(rec.returncode, 0, msg=rec.stderr)
        self.assertIn("recorded", rec.stdout)

        # Altered MP4 refusal
        original_bytes = cand_mp4.read_bytes()
        cand_mp4.write_bytes(b"altered mp4 bytes")
        with self.assertRaisesRegex(ValueError, "exact candidate"):
            guidance.write_candidate_guidance(cand_dir, db=self.db)
        with self.assertRaisesRegex(ValueError, "exact candidate"):
            feedback.record(cand_dir, db=self.db,
                            approval=(digest(cand_dir / "candidate.mp4"), digest(cand_dir / feedback.FEEDBACK)))

        # Restore exact MP4 and verify receipt idempotence
        cand_mp4.write_bytes(original_bytes)
        receipt = {
            "sha256": digest(cand_mp4),
            "output": str(proj / "renders" / "final.mp4"),
            "review_sha256": digest(cand_dir / "review.json"),
            "lessons_sha256": "lessons-ok",
        }
        integration.record_release(cand_dir, receipt)
        count_after_first = sum(1 for r in entries(self.db) if r["kind"] == "released")
        integration.record_release(cand_dir, receipt)
        count_after_second = sum(1 for r in entries(self.db) if r["kind"] == "released")
        self.assertEqual(count_after_first, 1)
        self.assertEqual(count_after_second, 1)
