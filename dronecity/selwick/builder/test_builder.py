"""Regression checks on the exported B22 set and deliberate bad edits."""
from copy import deepcopy
import json
from pathlib import Path
import tempfile
import unittest

from build import BLUEPRINT, HERE, build, validate
from scene_glb import inspect, parse_glb, save


class ShopTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.temp.cleanup)
        cls.out = Path(cls.temp.name)
        cls.config = json.loads((HERE/"shops.json").read_text())
        cls.site = json.loads(BLUEPRINT.read_text(encoding="utf-8-sig"))["sites"]["P"]
        cls.report = build(cls.config, cls.out)
        cls.file = cls.out/cls.report["generation"]/"full.glb"
        cls.boxes, _ = inspect(cls.file, 20000)
        cls.opened, _ = inspect(cls.file, 20000, True)

    def test_failures(self):
        for part, axis, error in [
            ("P_floor",0,"survey"), ("B22_walk",1,"seam"),
            ("B22_light_0_base",2,"Floating"), ("Cafe_bay_0_0_pane",1,"Floating")
        ]:
            boxes = deepcopy(self.boxes)
            for point in boxes[part]:
                point[axis] += 1
            with self.subTest(part=part), self.assertRaisesRegex(ValueError, error):
                validate(boxes,self.opened,self.site,self.config["views"])
        blocked = dict(self.boxes, obstruction=[[299,289.5,6],[302,290,9]])
        with self.assertRaisesRegex(ValueError, "camera blocked by obstruction"):
            validate(blocked,self.opened,self.site,self.config["views"])
        with self.assertRaisesRegex(ValueError, "Nell path blocked"):
            validate(self.boxes,dict(self.opened, crate=[[299,286,6],[301,287,7]]),
                     self.site,self.config["views"])
        doc, data = parse_glb(self.file)
        doc["nodes"][0]["name"] = doc["nodes"][1]["name"]
        bad = self.out/"duplicate.glb"
        save(bad,doc,data)
        with self.assertRaisesRegex(ValueError, "Duplicate ID"):
            inspect(bad,20000)

    def test_incremental(self):
        existing = {p:p.stat().st_mtime_ns for p in (self.out/"cells").glob("*/cell.glb")}
        changed = deepcopy(self.config)
        changed["shops"]["P"]["trim"] = "rose"
        result = build(changed,self.out)
        self.assertEqual(result["sockets"],self.report["sockets"])
        self.assertEqual(result["moving"],self.report["moving"])
        self.assertEqual(result["collision"],self.report["collision"])
        self.assertEqual({p:p.stat().st_mtime_ns for p in existing},existing)
        self.assertEqual({k for k,v in result["cells"].items() if self.report["cells"][k]!=v},
                         set())
        self.assertNotEqual(result["variants"]["full"]["sha256"],self.report["variants"]["full"]["sha256"])
        self.assertEqual(inspect(self.out/result["generation"]/"full.glb",20000)[0],self.boxes)

    def test_failed_build_retains_previous(self):
        latest = (self.out/"current").read_text()
        previous = self.out/latest/"full.glb"
        before = previous.read_bytes()
        with self.assertRaisesRegex(ValueError,"Oversize mesh"):
            build(dict(self.config,triangle_limit=1),self.out)
        self.assertEqual((self.out/"current").read_text(),latest)
        self.assertEqual(previous.read_bytes(),before)

    def test_single_cell_and_baseline(self):
        edited = deepcopy(self.config)
        edited["shops"]["Cafe"]["roof"] = "stepped"
        result = build(edited,self.out)
        changed = {key for key,value in result["cells"].items() if self.report["cells"][key]!=value}
        self.assertEqual(changed, {"full/Cafe","street/Cafe"})
        from scene_glb import ROOT
        baseline, _ = inspect(ROOT/"sculta-upgrade/phase-one/v047/assets/P_printshop.glb",20000,actor=True)
        for name in ("P_floor","P_counter_top","P_photo_half_L","P_photo_half_R","P_till_drawer",
                     "P_originals_drawer_closed","P_stair_0","P_stair_13"):
            for old,new in zip(baseline[name], self.boxes[name]):
                for a,b in zip(old,new):
                    self.assertAlmostEqual(a,b,delta=.001,msg=name)

    def test_roundtrip(self):
        doc, data = parse_glb(self.file)
        target = self.out/"reimport.glb"
        save(target,doc,data)
        self.assertEqual(target.read_bytes(),self.file.read_bytes())
        self.assertEqual(inspect(target,20000,True)[0],self.opened)
        self.assertLess(self.report["variants"]["street"]["triangles"],
                        self.report["variants"]["full"]["triangles"])
        self.assertLess(self.report["variants"]["full"]["meshes"],len(self.boxes))


if __name__ == "__main__":
    unittest.main()
