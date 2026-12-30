import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("visual_tokenizer", Path(__file__).with_name("tokenize.py"))
visual = importlib.util.module_from_spec(spec)
spec.loader.exec_module(visual)


class VisualTokenizerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.registry = visual.load_json(visual.REGISTRY_PATH, {})
        cls.dictionary = visual.load_json(visual.DICTIONARY_PATH, {})
        cls.catalogs = {engine: visual.inventory(engine) for engine in ("minimalism", "neubrutalism", "echo")}

    def beat(self, text, engine="minimalism", history=None):
        return visual.match_beat(text, self.registry, history or {}, engine, self.dictionary, self.catalogs[engine])

    def test_state_fit_respects_clause_negation_and_known_asset_capability(self):
        for engine in ("minimalism", "neubrutalism"):
            with self.subTest(engine=engine):
                rows = self.beat("The shop honored the paper money. The flight pass was revoked.", engine)
                money, ticket = rows["asset_recommendations"]
                self.assertEqual((money["component"], money["fit"]), ("paymentArtifact", "object_and_state"))
                self.assertEqual((ticket["component"], ticket["fit"]), ("ticketPassKit", "state_gap"))
                self.assertEqual(money["source"], "shared/evidence.js")
                negative = self.beat("The sales receipt was not refunded.", engine)["asset_recommendations"][0]
                self.assertEqual(negative["fit"], "needs_review")
                separated = self.beat("The cargo box arrived, but a court order was stamped.", engine)
                self.assertEqual([item["fit"] for item in separated["asset_recommendations"]],
                                 ["literal_object", "object_and_state"])

    def test_spoken_numbers_percentages_and_exact_source_spans(self):
        text = "Forty-five spins, 99 smartphones, 25%, 2.5-mile, and one hundred ten thousand two hundred thirty-seven dollars."
        metrics = visual.extract_metrics(text)
        self.assertEqual([m["kind"] for m in metrics], ["count", "count", "percentage", "dimensions", "currency"])
        for metric in metrics:
            self.assertEqual(text[slice(*metric["span"])].lower(), metric["value"])

    def test_literal_vcr_and_replay_survive_separately_from_widget(self):
        available, _ = self.catalogs["minimalism"]
        report = visual.match_beat("They froze the VCR and replayed forty-five spins.",
                                   self.registry, {}, "minimalism", self.dictionary,
                                   (available, {"vcrAnalyzer": ["example/story.js"]}))
        self.assertEqual([(term["concept"], term["status"]) for term in report["visual_tokens"]],
                         [("vcr", "ONLINE / NEW")])
        self.assertTrue(any(cue["action"] == "show a repeated sequence" for cue in report["action_cues"]))
        self.assertTrue(any("vcrAnalyzer" in row["story_examples"] for row in report["reference_matches"]))
        self.assertFalse(any("vcrAnalyzer" in row["recommended_widgets"] for row in report["library_matches"]))

    def test_longest_phrase_and_engine_availability(self):
        text = "Boarding passes, a backpack, and three smartphones."
        minimal = self.beat(text)
        brutal = self.beat(text, "neubrutalism")
        self.assertEqual([item["concept"] for item in minimal["visual_tokens"]],
                         ["boarding pass", "backpack", "smartphone"])
        self.assertEqual(minimal["visual_tokens"][1]["status"], "LIBRARY")
        self.assertEqual(brutal["visual_tokens"][1]["status"], "ONLINE / NEW")

    def test_terms_do_not_match_substrings_or_distant_pairs(self):
        report = self.beat("A freeway skirts the hillside.")
        self.assertFalse(report["library_matches"])
        registry = {"archetypes": [{"id": "test", "pairs": [["phone", "dial"]], "engines": {"minimalism": ["prop"]}}]}
        for text in ["The saxophone sat near the dial.", "The phone was beside the long empty road where they saw a dial."]:
            self.assertFalse(visual.match_beat(text, registry, {}, "minimalism",
                                              catalog=self.catalogs["minimalism"])["library_matches"])

    def test_cooldown_resolves_widget_names_and_zero_disables_it(self):
        history = {"videos": [{"video_id": "video-14", "archetypes": ["statCard"]}]}
        self.assertEqual(visual.get_recent_cooldown_ids(history, 0), {})
        report = self.beat("He was paid $300.", history=visual.get_recent_cooldown_ids(history, 2))
        match = next(row for row in report["library_matches"] if row["id"] == "finance_money_kpi")
        self.assertEqual(match["cooldown_videos"], ["video-14"])
        self.assertEqual(match["widget_cooldowns"], {"statCard": ["video-14"]})
        self.assertEqual(match["recommended_widgets"], ["trendPill", "statCard"])

    def test_new_library_symbols_resolve_in_their_intended_engine(self):
        additions = {"routed_evidence_chain", "tracked_artifact_transfer", "evidence_axis_cut",
                     "evidence_shutter", "newspaper_front", "signed_banknote", "merchant_terminal",
                     "imprint_press", "filmstrip_evidence", "shipping_manifest"}
        new_entries = [entry for entry in self.registry["archetypes"]
                       if entry["id"] in additions or
                       entry["id"].startswith(("artifact_", "stage_venue", "evidence_", "motion_"))]
        names = set()
        for engine, (available, _) in ((e, self.catalogs[e]) for e in ("minimalism", "neubrutalism")):
            for entry in new_entries:
                widgets = entry["engines"].get(engine) or entry["engines"].get("shared") or []
                self.assertLessEqual(set(widgets), available, entry["id"])
                names.update(widgets)
        self.assertEqual(len(names), 40)

    def test_motion_is_guidance_and_not_primary_evidence(self):
        report = self.beat("The same ticket goes through the handoff.")
        self.assertIn("motion_match", [row["id"] for row in report["choreography"]])
        self.assertNotIn("motion_match", [row["id"] for row in report["library_matches"]])
        self.assertIn("tracked_artifact_transfer", [row["id"] for row in report["choreography"]])

    def test_echo_inventory_isolation_and_positive_negative_pairs(self):
        echo_avail, echo_examples = self.catalogs["echo"]
        # Bounded ECHO exports; no Canvas-only exports like statCard/brutalWindow
        self.assertIn("createPhoneProp", echo_avail)
        self.assertIn("splitFlapCounter", echo_avail)
        self.assertNotIn("statCard", echo_avail)
        self.assertNotIn("brutalWindow", echo_avail)
        # Local showcase prop stays in examples, not reusable inventory
        self.assertNotIn("createLocalPendulumProp", echo_avail)
        self.assertIn("createLocalPendulumProp", echo_examples)

        pairs = [
            ("She checked her phone.", "They phoned it in.", "echo_phone_evidence"),
            ("Your brain kept replaying the last reply.", "They brainstormed a plan.", "echo_brain_replay"),
            ("Delivered at 2:14, still no reply.", "They delivered a speech at 2:14.", "echo_delivered_timestamp"),
            ("She waited another 47 minutes.", "They talked for minutes.", "echo_elapsed_wait"),
            ("He kept counting the months he’d already spent.", "They counted on each other.", "echo_sunk_cost_counter"),
        ]
        for pos, neg, arch_id in pairs:
            with self.subTest(arch=arch_id):
                pos_ids = [m["id"] for m in self.beat(pos, "echo")["library_matches"]]
                neg_ids = [m["id"] for m in self.beat(neg, "echo")["library_matches"]]
                self.assertIn(arch_id, pos_ids)
                self.assertNotIn(arch_id, neg_ids)

    def test_echo_timed_report_resolves_showcase(self):
        showcase = Path(__file__).resolve().parents[1] / "echo-engine/library-showcase/script.json"
        report = visual.analyze_script(showcase, None, "echo", 2)
        visual.attach_timing(report, showcase.parent)
        echo_avail, _ = self.catalogs["echo"]
        self.assertTrue(any(b.get("timing") for b in report["beats"]))
        matched_widgets = {
            w for b in report["beats"] for m in b["library_matches"] for w in m["recommended_widgets"]
        }
        self.assertTrue(matched_widgets)
        self.assertLessEqual(matched_widgets, echo_avail)

    def test_record_project_usage_and_extract_archetypes(self):
        import json
        import tempfile
        with tempfile.TemporaryDirectory() as td:
            hist = Path(td) / "usage_history.json"
            hist.write_text('{"videos": []}', encoding="utf-8")
            report = self.beat("They built a timeline over 9 years and paid $300.")
            report = {"engine": "minimalism", "summary": {"library_archetypes_matched": ["timeline_span"]}}
            used = visual.extract_used_archetypes(report, "drawIllustratedMap(c, ...); statCard(c, ...);")
            self.assertIn("drawIllustratedMap", used)
            self.assertIn("statCard", used)
            visual.record_project_usage("video-99", "minimalism", used, history_path=hist)
            saved = json.loads(hist.read_text(encoding="utf-8"))
            self.assertEqual(saved["videos"][-1]["video_id"], "video-99")
            self.assertIn("statCard", saved["videos"][-1]["archetypes"])

    def test_echo_stitch_sheets_01_to_09_registry_and_dictionary_coverage(self):
        import re

        root = Path(__file__).resolve().parents[1]
        library_js = (root / "echo-engine/core/library.js").read_text(encoding="utf-8")
        batch_block = re.search(
            r"//\s*Batch 8: Stitch Sheet 01.*?\n(.*?)\]\);",
            library_js,
            re.S,
        )
        self.assertIsNotNone(batch_block, "Could not locate Batches 8-16 in echo-engine/core/library.js")
        sheet_exports = re.findall(r"'([^']+)'", batch_block.group(1))
        self.assertEqual(len(sheet_exports), 77)

        echo_avail, _ = self.catalogs["echo"]
        min_avail, _ = self.catalogs["minimalism"]
        neu_avail, _ = self.catalogs["neubrutalism"]
        self.assertLessEqual(set(sheet_exports), echo_avail)
        self.assertFalse(set(sheet_exports) & min_avail)
        self.assertFalse(set(sheet_exports) & neu_avail)

        # Every Stitch Sheet 01-09 export must be indexed in library_registry.json with valid source & tags
        arch_by_widget = {}
        for arch in self.registry.get("archetypes", []):
            for widget in arch.get("engines", {}).get("echo", []):
                arch_by_widget.setdefault(widget, []).append(arch)

        # Every Stitch Sheet 01-09 export must also be indexed in visual_dictionary.json
        dict_phrases = {
            phrase for phrases in self.dictionary.get("categories", {}).values() for phrase in phrases
        }
        cap_by_widget = {}
        for concept, spec in self.dictionary.get("capabilities", {}).items():
            cap_by_widget.setdefault(spec.get("component"), []).append((concept, spec))

        for widget in sheet_exports:
            with self.subTest(widget=widget):
                archs = arch_by_widget.get(widget, [])
                self.assertTrue(archs, f"{widget} missing from library_registry.json echo engines")
                sheet_arch = next((a for a in archs if a.get("source")), archs[0])
                source_path = root / sheet_arch["source"]
                self.assertTrue(source_path.is_file(), f"Missing source file: {sheet_arch.get('source')}")
                self.assertTrue(sheet_arch.get("tags"), f"{widget} missing tags in library_registry.json")
                self.assertTrue(sheet_arch.get("stems"), f"{widget} missing stems in library_registry.json")

                caps = cap_by_widget.get(widget, [])
                self.assertTrue(caps, f"{widget} missing from visual_dictionary.json capabilities")
                concept, spec = caps[0]
                self.assertEqual(spec.get("engine"), "echo")
                self.assertEqual(spec.get("source"), sheet_arch["source"])
                self.assertTrue((root / spec["source"]).is_file())
                self.assertIn(concept, dict_phrases)

                # Verify beat matching in ECHO resolves cleanly, while Min/Neu treats concept as ONLINE/NEW
                echo_report = self.beat(f"Show the {concept}.", "echo")
                matched_widgets = {
                    w
                    for item in (echo_report["library_matches"] + echo_report["choreography"])
                    for w in item.get("recommended_widgets", [])
                }
                self.assertIn(widget, matched_widgets)
                self.assertTrue(
                    any(vt["concept"] == concept and vt["status"] == "LIBRARY" and vt.get("component") == widget
                        for vt in echo_report["visual_tokens"])
                )
                self.assertTrue(
                    any(rec["component"] == widget and rec.get("source") == spec["source"]
                        for rec in echo_report["asset_recommendations"])
                )
                min_report = self.beat(f"Show the {concept}.", "minimalism")
                self.assertTrue(
                    any(vt["concept"] == concept and vt["status"] == "ONLINE / NEW"
                        for vt in min_report["visual_tokens"])
                )

    def test_echo_structural_matches_use_actions_metrics_and_ignore_cooldown(self):
        result = self.beat("They delivered the proof in thirty seconds.", "echo",
                           {"endpointcontactacknowledge": ["prior"]})
        matches = {widget: row for row in result["library_matches"] + result["choreography"]
                   for widget in row["recommended_widgets"]}
        self.assertIn("action:show a handoff", matches["endpointContactAcknowledge"]["signals"])
        self.assertEqual(matches["endpointContactAcknowledge"]["cooldown_videos"], [])
        self.assertIn("metric:duration", matches["dualTrackChronoRuler"]["signals"])
        self.assertNotIn("paperDeformationProp", matches)

    def test_engine_scoped_cooldown_isolation_and_legacy_compatibility(self):
        import json
        import tempfile
        from unittest.mock import patch

        mixed_history = {
            "videos": [
                {"video_id": "echo-01", "engine": "echo", "archetypes": ["flatPackChassisProp", "echo_sheet01_flat_pack_chassis"]},
                {"video_id": "legacy-00", "archetypes": ["statCard"]},
                {"video_id": "min-01", "engine": "minimalism", "archetypes": ["statCard", "flatPackChassisProp"]},
                {"video_id": "min-02", "engine": "minimalism", "archetypes": ["hatchedBarCard"]},
                {"video_id": "neu-01", "engine": "neubrutalism", "archetypes": ["brutalWindow"]},
                {"video_id": "neu-02", "engine": "neubrutalism", "archetypes": ["statBadge"]},
            ]
        }

        # 1-arg and 2-arg legacy calls (engine=None) preserve trailing window across all entries
        unscoped = visual.get_recent_cooldown_ids(mixed_history, 2)
        self.assertEqual(unscoped, {"brutalwindow": ["neu-01"], "statbadge": ["neu-02"]})
        default_window = visual.get_recent_cooldown_ids(mixed_history)
        self.assertEqual(default_window, unscoped)
        self.assertEqual(visual.get_recent_cooldown_ids({"videos": [{"video_id": "legacy", "archetypes": ["statCard"]}]})["statcard"], ["legacy"])

        # engine="echo" scopes strictly to ECHO entries and is not evicted by subsequent Min/Neu builds
        echo_cd = visual.get_recent_cooldown_ids(mixed_history, window=2, engine="echo")
        self.assertEqual(
            echo_cd,
            {
                "flatpackchassisprop": ["echo-01"],
                "echo_sheet01_flat_pack_chassis": ["echo-01"],
            },
        )
        min_cd = visual.get_recent_cooldown_ids(mixed_history, window=2, engine="minimalism")
        self.assertEqual(
            min_cd,
            {"statcard": ["min-01"], "flatpackchassisprop": ["min-01"], "hatchedbarcard": ["min-02"]},
        )
        neu_cd = visual.get_recent_cooldown_ids(mixed_history, window=2, engine="neubrutalism")
        self.assertEqual(neu_cd, {"brutalwindow": ["neu-01"], "statbadge": ["neu-02"]})

        beat_report = self.beat("Inspect the flat pack chassis.", "echo", history=echo_cd)
        chassis_match = next(row for row in beat_report["library_matches"] if row["id"] == "echo_sheet01_flat_pack_chassis")
        self.assertEqual(chassis_match["status"], "LIBRARY [COOLDOWN]")
        self.assertEqual(chassis_match["cooldown_videos"], ["echo-01"])

        # analyze_script must pass engine=engine to get_recent_cooldown_ids
        with tempfile.TemporaryDirectory() as td:
            hist_path = Path(td) / "usage_history.json"
            hist_path.write_text(json.dumps(mixed_history), encoding="utf-8")
            with patch.object(visual, "HISTORY_PATH", hist_path):
                echo_analysis = visual.analyze_script(None, "Inspect the flat pack chassis.", "echo", 2)
                min_analysis = visual.analyze_script(None, "He was paid $300.", "minimalism", 2)
        self.assertEqual(echo_analysis["cooldown_active_archetypes"], echo_cd)
        self.assertIn("echo_sheet01_flat_pack_chassis", echo_analysis["summary"]["cooldown_warnings"])
        self.assertEqual(min_analysis["cooldown_active_archetypes"], min_cd)
        self.assertIn("finance_money_kpi", min_analysis["summary"]["cooldown_warnings"])


if __name__ == "__main__":
    unittest.main()
