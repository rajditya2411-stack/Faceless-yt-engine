"""Deterministic DSP & integration tests for bgm-engine."""
from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np

ENGINE_DIR = Path(__file__).resolve().parent
REPO_ROOT = ENGINE_DIR.parent
sys.path.insert(0, str(REPO_ROOT))


def _load_engine():
    spec = importlib.util.spec_from_file_location("bgm_engine", ENGINE_DIR / "engine.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


bgm = _load_engine()


class TestBGMEngine(unittest.TestCase):
    def test_registry_two_types_and_no_comedy(self):
        reg = bgm.load_registry()
        beds = reg["beds"]
        cues = reg["cues"]
        self.assertEqual(len(beds), 8)
        self.assertEqual(len(cues), 31)
        self.assertTrue(all(b["type"] == "bed" for b in beds))
        self.assertTrue(all(c["type"] == "cue" for c in cues))
        banned = set(reg["policy"]["banned_styles"])
        all_ids = {x["id"] for x in beds + cues}
        for bad in banned:
            self.assertFalse(any(bad in i for i in all_ids), f"Banned comedy token {bad} found")
        # Both channels have default full-reel beds
        self.assertIn("echo_pulse", {b["id"] for b in beds})
        self.assertIn("dexon_newsroom", {b["id"] for b in beds})

    def test_all_cues_synthesize_clean_deterministic_wav(self):
        reg = bgm.load_registry()
        for entry in reg["cues"]:
            cid = entry["id"]
            a = bgm.synthesize_cue(cid)
            b = bgm.synthesize_cue(cid)
            self.assertEqual(a.ndim, 1)
            self.assertTrue(np.isfinite(a).all(), f"Non-finite samples in cue {cid}")
            self.assertTrue(np.array_equal(a, b), f"Non-deterministic cue {cid}")
            peak = float(np.max(np.abs(a)))
            self.assertGreater(peak, 0.5, f"Silent cue {cid}")
            self.assertLessEqual(peak, 0.90, f"Hot cue {cid}: {peak}")
            wav = bgm.render_cue_wav_bytes(cid, use_cache=False)
            self.assertTrue(wav.startswith(b"RIFF"), cid)

    def test_all_beds_synthesize_stereo_voice_carved(self):
        reg = bgm.load_registry()
        for entry in reg["beds"]:
            bid = entry["id"]
            buf = bgm.synthesize_bed(bid, 3.0)
            self.assertEqual(buf.shape, (48000 * 3, 2))
            self.assertTrue(np.isfinite(buf).all(), f"Non-finite samples in bed {bid}")
            self.assertLessEqual(float(np.max(np.abs(buf))), 0.86, f"Clip risk in bed {bid}")
            rms = float(np.sqrt(np.mean(buf ** 2)))
            self.assertGreater(rms, 0.01, f"Too quiet bed {bid}")
            # Confirm fade-in starts silent and fade-out settles to zero
            self.assertLess(abs(buf[0, 0]), 1e-4)
            self.assertLess(abs(buf[-1, 0]), 1e-4)

    def test_full_reel_bed_plus_segment_overlay(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "bgm_bed.wav"
            script = {
                "bgm": {
                    "bed": "dexon_newsroom",
                    "bed_gain_db": -21.5,
                    "segments": [
                        {"id": "dexon_verdict", "at": 2.0, "end": 4.0, "gain_db": -20.0, "fade": 0.3}
                    ],
                }
            }
            res = bgm.render_bgm_from_script(script, 5.0, out, engine="dexon")
            self.assertEqual(res, out)
            with wave.open(str(out), "rb") as wv:
                self.assertEqual(wv.getnchannels(), 2)
                self.assertEqual(wv.getframerate(), 48000)
                self.assertAlmostEqual(wv.getnframes() / 48000, 5.0, places=2)

    def test_aliases_and_earshot_bridge(self):
        from shared.earshot_sfx import load_samples
        self.assertEqual(bgm.resolve_cue_id("click"), "cursor_click")
        self.assertEqual(bgm.resolve_cue_id("slam"), "slam_stamp")
        self.assertEqual(bgm.resolve_cue_id("hit_verdict"), "hit_verdict")
        with tempfile.TemporaryDirectory() as td:
            samples = load_samples(["hit_verdict", "glass_chime", "scan_sweep", "shutter"], Path(td))
            for key in ("hit_verdict", "glass_chime", "scan_sweep", "shutter"):
                self.assertIn(key, samples)
                self.assertGreater(len(samples[key]), 1000)

    def test_cli_list_and_render(self):
        res = subprocess.run([sys.executable, str(ENGINE_DIR / "engine.py"), "list", "--type", "bed", "--channel", "dexon"], capture_output=True, text=True, check=True)
        rows = json.loads(res.stdout)
        self.assertEqual(len(rows), 4)
        self.assertTrue(all(r["type"] == "bed" for r in rows))

    def test_earshot_bridge_and_cue_mapping(self):
        bridge = bgm._load_earshot_bridge()
        self.assertIsNotNone(bridge)
        self.assertTrue(bridge.is_available())
        reg = bgm.load_registry()
        cue_ids = {c["id"] for c in reg["cues"]}
        # Every bgm-engine Type-2 cue has a curated earshot mapping
        self.assertEqual(cue_ids, set(bridge.CUE_TO_EARSHOT.keys()))
        wav = bgm.render_cue_wav_bytes("shutter_snap", use_cache=False, backend="earshot")
        self.assertTrue(wav.startswith(b"RIFF"))
        self.assertGreater(len(wav), 2000)


if __name__ == "__main__":
    unittest.main()
