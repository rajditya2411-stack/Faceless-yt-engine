"""Failure-path and recovery tests for phase 10. No browser needed."""
import copy
import os
from pathlib import Path
import tempfile
import unittest
import wave
from unittest.mock import patch
from types import SimpleNamespace

from pipeline import roblox as r, roblox_actions as actions, roblox_cache as cache, roblox_preflight as qa
from pipeline.test_roblox_three import FakePage


class Preflight(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.spec = dict(frames=2,cuts=[0],renderer="threejs")
        self.row = dict(frame=0,shot="S01",actors=[],camera=dict(
            eye=[0,1,3],forward=[0,0,-1],up=[0,1,0],fov=45))
        self.trace = dict(samples=[self.row,dict(self.row,frame=1)],models={})

    def check(self):
        return qa.check_trace(self.trace,self.spec,set(),r.audit_frame_data)

    def test_timeline_audio(self):
        for invalid in [dict(sounds=[[1,330,1,.1]]),dict(words=[dict(s=0,e=1)]),
                        dict(music=dict(start=1,end=1,path="x.wav")),dict(budget={"maxCaptureMs":0})]:
            with self.assertRaises(ValueError):
                qa.timeline(dict(self.spec,**invalid))
        with wave.open(str(self.root/"bad.wav"),"wb") as out:
            out.setparams((2,2,48000,0,"NONE",""))
            out.writeframes(bytes(4000))
        with self.assertRaises(ValueError):
            qa.check_audio(self.root/"bad.wav",self.spec)

    def test_music_window(self):
        with wave.open(str(self.root/"bed.wav"),"wb") as out:
            out.setparams((2,2,48000,0,"NONE",""))
            out.writeframes(b"\x01\x02"*3200)
        self.spec.update(frames=3,music=dict(path="bed.wav",start=1,end=2))
        with patch.object(r,"master_audio"):
            r.mix(self.root,self.spec,self.root)
        with wave.open(str(self.root/"mix.wav")) as stream:
            self.assertFalse(any(stream.readframes(1600)))
            self.assertTrue(any(stream.readframes(1600)))
            self.assertFalse(any(stream.readframes(1600)))

    def test_camera_and_missing_frame(self):
        self.check()
        self.row["evidence"]={"targets":[dict(name="prop",point=[0,1,0],
            blockers=[dict(lo=[-1,0,1],hi=[1,2,2])])]}
        with self.assertRaisesRegex(ValueError,"occluded"):
            self.check()
        self.row["evidence"]={"centerInView":False}
        with self.assertRaisesRegex(ValueError,"out of view"):
            self.check()
        self.row["evidence"]={"contacts":{"handle":.08}}
        with self.assertRaisesRegex(ValueError,"detached contact handle"):
            self.check()
        self.trace["samples"].pop()
        with self.assertRaisesRegex(ValueError,"Incomplete"):
            self.check()

    def test_joints_and_cuts(self):
        joint=dict(tip=[0,0,0],mid=[0,0,0],angle=1)
        limbs=dict(left=joint,right=joint)
        actor=dict(id="a",arms=limbs,feet=limbs,head=[0,1,0],position=[0,0,0])
        for row in self.trace["samples"]:
            row["actors"]=[copy.deepcopy(actor)]
        self.check()
        a=self.trace["samples"][1]["actors"][0]
        a["position"]=[2,0,0]
        with self.assertRaisesRegex(ValueError,"Discontinuous"):
            self.check()
        self.spec["cuts"]=[0,1]
        self.check()
        a["arms"]["left"]["angle"]=float("nan")
        with self.assertRaisesRegex(ValueError,"Invalid joint"):
            self.check()

    def test_assets(self):
        path=self.root/"empty.glb"
        path.write_bytes(b"glTF")
        with self.assertRaisesRegex(ValueError,"geometry"):
            qa.geometry(path)
        with self.assertRaisesRegex(ValueError,"not loaded"):
            qa.check_trace(self.trace,self.spec,{"models/missing.glb"},r.audit_frame_data)

    def test_budget(self):
        self.spec["budget"]=dict(maxCaptureMs=40,maxTotalSeconds=60)
        self.assertEqual(qa.budget(self.spec,[32,39,55],20),39)
        for ms,elapsed in [(45,20),(30,61)]:
            with self.assertRaisesRegex(ValueError,"budget"):
                qa.budget(self.spec,[ms],elapsed)

    def test_output(self):
        v=dict(codec_type="video",width=1080,height=1920,nb_frames="30",r_frame_rate="30/1",
               avg_frame_rate="30/1",codec_name="h264",pix_fmt="yuv420p",duration="1.0")
        a=dict(codec_type="audio",codec_name="aac",duration="1.0")
        qa.check_output(dict(streams=[v,a]),30)
        for bad in [dict(height=1080),dict(avg_frame_rate="24/1"),dict(duration=".5"),dict(nb_frames="29")]:
            with self.assertRaises(ValueError):
                qa.check_output(dict(streams=[dict(v,**bad),a]),30)
        with self.assertRaises(ValueError):
            qa.check_output(dict(streams=[v]),30)

    def test_faces(self):
        with patch("pipeline.roblox_visuals.frame"),patch("pipeline.roblox_visuals.feature_pixels",
                return_value={"mouth":3,"head_eye_0":12,"head_eye_1":10}):
            with self.assertRaisesRegex(ValueError,"Unreadable"):
                qa.face_checks(None,self.root,self.spec,[("a",1)])
            production = self.root/"production"
            production.mkdir()
            plan = production/"visual-checks.json"
            config = {"faceExclusions":[{"actor":"a","frames":[0,2],"reason":"Behind the door"}]}
            r.write_json(plan,config)
            self.assertEqual(qa.face_checks(None,self.root,self.spec,[("a",1)]),{})
            config["faces"] = {"a":[1/30]}
            r.write_json(plan,config)
            with self.assertRaisesRegex(ValueError,"Unreadable"):
                qa.face_checks(None,self.root,self.spec,[])

    def test_build_action_contract(self):
        with self.assertRaisesRegex(ValueError,"require production/action-checks"):
            actions.load_plan(self.root,self.spec)
        with patch.object(r,"config",return_value=self.spec), patch.object(r,"browser_scene") as browser:
            with self.assertRaisesRegex(ValueError,"require production/action-checks"):
                r.render(SimpleNamespace(stage="build"),self.root,None,None,None)
            browser.assert_not_called()
        path=self.root/"production/action-checks.json"
        path.parent.mkdir()
        check=dict(type="contact",actor="a",hand="right",anchor="door",frames=[0,2])
        r.write_json(path,dict(limbs="rigid",shots=[dict(start=0,checks=[check])]))
        plan=actions.load_plan(self.root,self.spec)
        a=dict(id="a",limbStyle="rigid",arms={"right":{"tip":[0,1,0],"contactError":0}})
        rows=[dict(frame=f,actors=[a],evidence={"actionPoints":{"door":[0,1,.01]}}) for f in range(2)]
        self.assertEqual(actions.verify(dict(samples=rows),plan)[0]["maxGapMetres"],.01)
        rows[1]["evidence"]={}
        with self.assertRaisesRegex(ValueError,"Missing measured anchor"):
            actions.verify(dict(samples=rows),plan)
        rows[1]["evidence"]={"actionPoints":{"door":[0,1,1]}}
        with self.assertRaisesRegex(ValueError,"Detached contact"):
            actions.verify(dict(samples=rows),plan)
        a.pop("limbStyle")
        with self.assertRaisesRegex(ValueError,"shared rigid performer"):
            actions.verify(dict(samples=rows),plan)

    def test_walk_requires_travel_and_planted_feet(self):
        plan=dict(limbs="rigid",shots=[dict(start=0,checks=[
            dict(type="walk",actor="a",axis="y",minMetres=.1,frames=[0,2])])])
        feet=dict(left=dict(sole=[0,0,0],floor=0,planted=True),
                  right=dict(sole=[.2,.05,0],floor=0,planted=False))
        start=dict(id="a",limbStyle="rigid",position=[0,0,0],feet=feet)
        end=copy.deepcopy(start)
        rows=[dict(frame=0,actors=[start]),dict(frame=1,actors=[end])]
        with self.assertRaisesRegex(ValueError,"Insufficient motion"):
            actions.verify(dict(samples=rows),plan)
        end["position"][1]=.19
        self.assertEqual(actions.verify(dict(samples=rows),plan)[0]["travelMetres"],.19)
        end["feet"]["left"]["sole"][0]=.06
        with self.assertRaisesRegex(ValueError,"Planted foot slides"):
            actions.verify(dict(samples=rows),plan)

    def test_abandoned_scratch_only(self):
        stale=self.root/("a"*20)/"scratch"
        active=self.root/("b"*20)/"scratch"
        paths=[stale/"capture.mp4",active/"mix.wav",active/"active",stale.parent/"master.wav",
               self.root/"gateway"/"scratch"/"capture.mp4",stale/"unknown.wav",
               self.root/"three-cache"/"frames.bin",self.root/"approved.mp4"]
        for p in paths:
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_bytes(b"x")
            os.utime(p,(1,1))
        (stale/"mix.wav").touch()
        self.assertEqual(qa.sweep(self.root),1)
        self.assertTrue(all(p.exists() for p in paths[1:]+[stale/"mix.wav"]))
        self.assertFalse(paths[0].exists())

    def test_interrupted_shot(self):
        page=FakePage()
        frames=self.root/"frames"
        def cut(page,f):
            if f==3:
                raise RuntimeError("interrupted")
            return bytes([f])
        self.spec["frames"]=5
        with self.assertRaisesRegex(RuntimeError,"interrupted"):
            cache.capture_shots(page,self.spec,frames,self.root/"cache",cut)
        (frames/"000001.jpg").write_bytes(b"tampered")
        called=[]
        def recover(page,f):
            called.append(f)
            return bytes([f])
        self.assertEqual(cache.capture_shots(page,self.spec,frames,self.root/"cache",recover),2)
        self.assertEqual(called,[1,3,4])
        self.assertEqual(cache.capture_shots(page,self.spec,frames,self.root/"cache",recover),5)
        self.assertFalse(list(frames.glob("*.resume")))

