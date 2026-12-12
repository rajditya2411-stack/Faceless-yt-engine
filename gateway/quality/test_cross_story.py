import json
import tempfile
import unittest
from pathlib import Path

from gateway.quality.cross_story import compare_echo_story_recipes, discover_recent_echo_traces
from shared.media_paths import ROOT


def _make_trace(project, shots, frames):
    return {"project": project, "shots": shots, "frames": frames}


class CrossStoryTests(unittest.TestCase):
    def test_missing_baseline_reports_gap(self):
        cur = _make_trace("ikea-effect", [{"id": "S04", "at": 9.9, "layout": "network"}], [[{"t": 11.0, "panels": [[60, 740, 320, 420], [420, 740, 580, 180]]}]])
        res = compare_echo_story_recipes(cur, [])
        self.assertEqual(res["status"], "baseline_missing")
        self.assertEqual(res["leads"], [])

    def test_reproduced_layout_caught_despite_renamed_layout_and_timing_shift(self):
        prior_shapes = [[60, 740, 320, 420], [420, 740, 580, 180], [420, 960, 580, 200]]
        prior = _make_trace(
            "confirmation-loop",
            [{"id": "S04_Filter", "at": 7.86, "layout": "network", "transition": {"type": "push"}}],
            [[{"t": 10.1, "shapes": prior_shapes}]],
        )
        # Renamed layout ("custom-workbench"), shifted timing (12.43s), same panel geometry & push transition
        cur = _make_trace(
            "ikea-effect",
            [{"id": "S04_Origami", "at": 9.9, "layout": "custom-workbench", "transition": {"type": "push"}}],
            [[{"t": 12.43, "shapes": [[64, 742, 318, 418], [418, 742, 582, 182], [422, 958, 578, 198]]}]],
        )
        res = compare_echo_story_recipes(cur, [prior])
        self.assertEqual(res["status"], "leads_found")
        self.assertEqual(len(res["leads"]), 1)
        self.assertEqual(res["leads"][0]["code"], "cross_story_repetition_lead")

    def test_reproduced_widget_choreography_caught_with_different_text_and_recolor(self):
        prior = _make_trace(
            "confirmation-loop",
            [{"id": "S05", "at": 12.3, "widgets": ["evidenceStack", "evidencePlate", "binarySplitVerdict"]}],
            [[{"t": 14.9, "shapes": []}]],
        )
        cur = _make_trace(
            "ikea-effect",
            [{"id": "S05_Boundary", "at": 14.95, "layout": "recolored-grid", "widgets": ["binarySplitVerdict", "evidencePlate", "evidenceStack"]}],
            [[{"t": 16.7, "shapes": []}]],
        )
        res = compare_echo_story_recipes(cur, [prior])
        self.assertEqual(res["status"], "leads_found")

    def test_novel_scene_is_distinct(self):
        prior = _make_trace(
            "confirmation-loop",
            [{"id": "S04", "at": 7.86, "widgets": ["recallFilter", "attentionWeighting"], "transition": {"type": "push"}}],
            [[{"t": 10.1, "shapes": [[60, 740, 320, 420], [420, 740, 580, 180], [420, 960, 580, 200]]}]],
        )
        cur = _make_trace(
            "ikea-effect",
            [{"id": "S04_Origami", "at": 9.9, "widgets": ["origamiFoldSpecimen"], "transition": {"type": "cut"}}],
            [[{"t": 12.4, "shapes": [[100, 740, 880, 400]]}]],
        )
        res = compare_echo_story_recipes(cur, [prior])
        self.assertEqual(res["status"], "distinct")
        self.assertEqual(res["leads"], [])

    def test_intentional_callback_suppressed(self):
        prior = _make_trace(
            "confirmation-loop",
            [{"id": "S06_Mirror", "at": 17.5, "widgets": ["mirrorCard", "splitFlapCounter"]}],
            [[{"t": 20.0, "shapes": []}]],
        )
        cur = _make_trace(
            "ikea-effect",
            [{"id": "S06_Mirror", "at": 18.5, "widgets": ["mirrorCard", "splitFlapCounter"], "note": "intentional_callback: brand payoff"}],
            [[{"t": 21.0, "shapes": []}]],
        )
        res = compare_echo_story_recipes(cur, [prior])
        self.assertEqual(res["status"], "distinct")

    def test_same_story_excluded_and_malformed_sparse_handled(self):
        same = _make_trace(
            "ikea-effect",
            [{"id": "S04", "at": 9.9, "transition": {"type": "cut"}}],
            [[{"t": 12.0, "panels": [[420, 740, 610, 150], [430, 750, 286, 130]]}]],
        )
        res_same = compare_echo_story_recipes(same, [same])
        self.assertEqual(res_same["status"], "baseline_missing")

        sparse = _make_trace("ikea-effect", [{"id": "S01", "at": 0}], [[]])
        res_sparse = compare_echo_story_recipes(sparse, [same])
        self.assertEqual(res_sparse["status"], "sparse_trace")

        malformed = {"shots": "not-a-list"}
        res_mal = compare_echo_story_recipes(malformed, [same])
        self.assertEqual(res_mal["status"], "malformed_trace")

    def test_retained_ikea_vs_confirmation_loop_traces_detected(self):
        ikea_rp = ROOT / "echo-engine/ikea-effect/renders/gateway/render-awetnuow/refining-pass.json"
        if not ikea_rp.is_file():
            self.skipTest("Retained ikea-effect packet not present")
        ikea = json.loads(ikea_rp.read_text(encoding="utf-8"))
        cur_trace = {**ikea["technical"]["echo_trace"], "project": "ikea-effect"}
        priors = discover_recent_echo_traces(ROOT / "echo-engine", exclude_project="ikea-effect", repo_root=ROOT)
        res = compare_echo_story_recipes(cur_trace, priors)
        self.assertEqual(res["status"], "leads_found")
        matched_shots = {(l["current_shot"], l["prior_story"], l["prior_shot"]) for l in res["leads"]}
        self.assertIn(("S04_OrigamiBias", "confirmation-loop", "S04_FilterAndWeight"), matched_shots)
        self.assertIn(("S05_Boundary", "confirmation-loop", "S05_ToneAndVerdict"), matched_shots)

    def test_review_packet_includes_echo_cross_story_summary(self):
        from pipeline import produce

        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            proj = root / "echo-engine" / "ikea-effect"
            folder = proj / "renders" / "gateway" / "render-test"
            (proj / "data").mkdir(parents=True)
            folder.mkdir(parents=True)
            (proj / "script.json").write_text('{"lines":[{"text":"Hook"}]}', encoding="utf-8")
            (proj / "data" / "narration.wav").write_bytes(b"RIFFfake")
            cand = folder / "candidate.mp4"
            cand.write_bytes(b"fake-echo-bytes")
            sha = produce.digest(cand)
            manifest = {
                "sha256": sha,
                "profile": "echo-v1",
                "target": str(root / "echo vids" / "out.mp4"),
                "checks": {"media_integrity": "pass"},
                "technical": {
                    "duration": 20.0,
                    "echo_trace": {
                        "active_rect": [0, 656.25, 1080, 607.5],
                        "shots": [{"id": "S04_OrigamiBias", "at": 9.9, "transition": {"type": "cut"}}],
                        "frames": [[{"t": 12.68, "panels": [[422, 734, 610, 158], [436, 746, 286, 135]]}]],
                    },
                },
            }
            (folder / "refining-pass.json").write_text(json.dumps(manifest), encoding="utf-8")
            (folder / "review.json").write_text(json.dumps({
                "sha256": sha, "decision": "pending", "full_playback_with_audio": False,
            }), encoding="utf-8")
            (folder / "quality-report.json").write_text(json.dumps({
                "sha256": sha,
                "echo_cross_story": {
                    "status": "leads_found",
                    "leads": [{"code": "cross_story_repetition_lead", "current_shot": "S04_OrigamiBias",
                               "current_at": 12.68, "prior_story": "confirmation-loop",
                               "prior_shot": "S04_FilterAndWeight", "prior_at": 10.322,
                               "reason": "Matched panel geometry"}],
                    "note": "Review lead only",
                },
            }), encoding="utf-8")
            build_inputs = {
                (proj / "script.json").relative_to(ROOT).as_posix() if False else "echo-engine/ikea-effect/script.json": "s",
                "echo-engine/ikea-effect/data/narration.wav": "n",
            }
            # Patch ROOT in produce to temp root
            orig_root = produce.ROOT
            produce.ROOT = root
            try:
                (root / "boundary.md").write_text("# b\n", encoding="utf-8")
                (root / "echo-engine" / "boundary.md").write_text("# eb\n", encoding="utf-8")
                produce.review_packet(folder, manifest, proj, {
                    "echo-engine/ikea-effect/script.json": "s",
                    "echo-engine/ikea-effect/data/narration.wav": "n",
                })
            finally:
                produce.ROOT = orig_root
            pkt = json.loads((folder / "normal-review.json").read_text(encoding="utf-8"))
            self.assertEqual(pkt["echo_cross_story"]["status"], "leads_found")
            self.assertEqual(pkt["echo_cross_story"]["leads"][0]["prior_story"], "confirmation-loop")


if __name__ == "__main__":
    unittest.main()
