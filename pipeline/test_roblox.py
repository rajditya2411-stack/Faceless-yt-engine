"""Keep CLI dispatch and local media handling independent of the Remotion adapter."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from pipeline import produce, roblox


class Routes(unittest.TestCase):
    def route(self, engine, name, entry):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            folder = root/"character-engine"
            project = (folder/"roblox" if engine == "roblox" else folder)/name
            (project/entry).parent.mkdir(parents=True)
            (project/entry).touch()
            with patch.object(produce,"ROOT",root), patch("pipeline.character.produce",return_value=None) as painted, \
                 patch("pipeline.roblox.produce") as webgl, patch("sys.argv",["produce",engine,name,"--stage","preview"]):
                produce.main()
                chosen, other = (webgl,painted) if engine=="roblox" else (painted,webgl)
                other.assert_not_called()
                self.assertEqual(chosen.call_args.args[1],project)
                self.assertEqual(chosen.call_args.args[0].stage,"preview")

    def test_webgl(self):
        self.route("roblox","example","scene.js")

    def test_painted(self):
        self.route("character","example","production/remotion.json")

    def test_sculta_inputs(self):
        project = roblox.ROOT/"character-engine"/"roblox"/"selwick-street"
        spec = roblox.config(project)
        selection = spec["sculta"]
        for variant in ("street", "full"):
            assets = roblox.inputs(project, {**spec, "sculta": {**selection, "variant": variant}})
            base = "sculta-upgrade/phase-two/" + selection["generation"] + "/"
            self.assertIn(base + variant + ".glb", assets)
            self.assertIn(base + "manifest.json", assets)
            self.assertIn("character-engine/roblox/street-lighting.js", assets)
        for bad in ({"variant": "../other"}, {"generation": "g"*32}):
            with self.assertRaises(ValueError):
                roblox.inputs(project, {**spec, "sculta": {**selection, **bad}})
        with patch.object(roblox, "digest", return_value="changed"):
            with self.assertRaisesRegex(ValueError, "digest mismatch"):
                roblox.inputs(project, spec)

    def test_bad_clock_and_overlaps(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            base={"quality":{"format":"character-roblox-3d-v1"},"frames":12,"cuts":[0]}
            for bad in ({"cuts":[1]}, {"cuts":[0,0]}, {"samples":[12]},
                        {"captions":[{"start":1,"end":6,"text":"a"},{"start":4,"end":9,"text":"b"}]}):
                (p/"script.json").write_text(json.dumps({**base,**bad}))
                with self.assertRaises(ValueError):
                    roblox.config(p)

    def test_no_inherited_track(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            with self.assertRaises(ValueError):
                roblox.mix(folder,{"frames":30},folder)
            with self.assertRaises(ValueError):
                roblox.mix(folder,{"frames":30,"audio":"../old.wav"},folder)
            path=roblox.mix(folder,{"frames":30},folder,preview=True)
            with roblox.wave.open(str(path)) as audio:
                self.assertEqual(audio.getnframes(),48000)

    def test_resume(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp)
            (d/"000000.jpg").write_bytes(b"existing")
            with patch.object(roblox,"capture",return_value=b"new") as capture, patch("subprocess.run"):
                roblox.encode(None,{"frames":2},"master",d,d/"out.mp4")
                capture.assert_called_once_with(None,1)
                self.assertEqual((d/"000000.jpg").read_bytes(),b"existing")
                roblox.encode(None,{"frames":2},"master",d,d/"out.mp4",True)
                self.assertEqual((d/"000000.jpg").read_bytes(),b"new")

    def test_audit_checks_camera_expression_and_occlusion(self):
        spec = {
            "frames": 60, "cuts": [0, 30], "tenseCuts": [30],
            "visibilityChecks": [
                {"name": "suri_window", "start": 0, "end": 60, "point": [0, 1.5, -1.0],
                 "blockers": [{"name": "solid_wall", "lo": [-1, 0, -0.5], "hi": [1, 3, -0.3]}]}
            ]
        }
        qdata = {
            "camera": {"eye": [0, 1.0, 0.3]},
            "actors": [{"id": "kiran", "position": [0, 0, 0], "torso": [0, 1.0, 0], "worried": False}],
            "evidence": {}
        }
        warns = roblox.audit_frame_data(35, qdata, spec)
        types = {w["type"] for w in warns}
        self.assertEqual(types, {"camera_clip", "expression_unverified", "occlusion"})
        # Clear line of sight (in front of wall at z=-0.6) & safe distance & worried=True -> 0 warnings
        qdata_ok = {
            "camera": {"eye": [0, 1.5, -0.6]},
            "actors": [{"id": "kiran", "position": [0, 0, -2.0], "torso": [0, 1.0, -2.0], "worried": True}],
            "evidence": {}
        }
        self.assertEqual(roblox.audit_frame_data(35, qdata_ok, spec), [])

    def test_video_codec_args(self):
        x264 = roblox.video_codec_args(high_quality=True, encoder="libx264")
        self.assertIn("libx264", x264)
        self.assertIn("16M", x264)
        nv = roblox.video_codec_args(high_quality=True, encoder="h264_nvenc")
        self.assertIn("h264_nvenc", nv)
        self.assertIn("16M", nv)
