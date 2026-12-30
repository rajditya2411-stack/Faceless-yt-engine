"""Cache contract tests and opt-in real Chromium integration checks."""
import os
import shutil
import tempfile
import unittest
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace

from PIL import Image

from pipeline import roblox as r, roblox_cache as cache


class FakePage:
    def __init__(self):
        self.context = SimpleNamespace(browser=SimpleNamespace(version="test"))
        self.shots = {0:"a"*64,2:"b"*64}

    def evaluate(self, expression, args=None):
        return self.shots[args[0]] if args else None

    def expose_function(self, name, fn):
        setattr(self,name,fn)


class CacheContract(unittest.TestCase):
    def test_shared_acting_dependencies_and_comparison(self):
        base = r.ROOT / "character-engine/roblox"
        project = base / "after-hours-webgl"
        spec = r.config(project)
        self.assertNotIn("renderer", spec)
        inputs = r.inputs(project, spec)
        ordinary = r.inputs(project, dict(spec, sharedActing=False))
        for path in ("acting/rig.js","acting/face.js","acting/motion.js","acting/cast.json",
                     "package-lock.json","node_modules/three/build/three.module.min.js"):
            key = "character-engine/roblox/three/" + path
            self.assertIn(key, inputs)
            self.assertNotIn(key, ordinary)
        other = base / "after-hours"
        for name in ("scene.js","rain.wav","index.html"):
            self.assertEqual(r.digest(project/name), r.digest(other/name))
        for key in ("frames","cuts","samples","cast","sculta","sounds","renderProfile"):
            self.assertEqual(spec[key], r.config(other)[key])

    def test_corruption_edit_and_rebuild(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            page=FakePage()
            def render(rebuild=False):
                return cache.capture_shots(page,dict(cuts=[0,2],frames=4),root/"out",root/"cache",
                                           lambda p,f:bytes([f]),rebuild)
            self.assertEqual(render(),0)
            self.assertEqual(render(),4)
            (root/"cache"/page.shots[2]/"frames.bin").write_bytes(bytes([42,3]))
            self.assertEqual(render(),3)
            self.assertEqual((root/"out/000002.jpg").read_bytes(),bytes([2]))
            page.shots[0]="c"*64
            self.assertEqual(render(),2)
            self.assertEqual(render(True),0)

    def test_resource_keys(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            page=FakePage()
            key="a"*64
            original=cache.install(page,root,{"engine":"1"},"production")
            page.savePrepared(key,"encoded")
            self.assertNotEqual(original,cache.install(page,root,{"engine":"1"},"draft"))
            self.assertEqual(page.readPrepared(key),"encoded")
            with self.assertRaises(ValueError):
                page.readPrepared("../file")
            self.assertNotEqual(original,cache.install(page,root,{"engine":"2"},"production"))
            self.assertIsNone(page.readPrepared(key))


@unittest.skipUnless(os.getenv("ROBLOX_BROWSER_TESTS"),"requires local Chrome")
class ThreeIntegration(unittest.TestCase):
    root=r.ROOT/"character-engine/roblox"

    def test_shared_rigid_walk(self):
        from gateway.quality import roblox as trace
        from pipeline import roblox_actions
        with r.browser_scene(self.root/"part2-rigid-preflight",profile="draft") as page:
            page.evaluate("""async()=>{
              const {aim,play,box,pack,draw}=await import('../runtime.js');
              const {rigidAct,rigidCharacter,rigidWalk}=await import('../three/acting/rigid.js');
              const kiran=await rigidCharacter('kiran');
              box(0,-.06,0,3,.12,4,'594332');const floor=pack();
              play({frames:61,cuts:[0]},f=>{
                aim([0,1.2,3],[0,1,0],55);draw(floor);
                rigidAct(kiran,f,{...rigidWalk([0,0,.5],[0,0,-.5],f/60,'walk',kiran.profile.scale),
                  target:[0,1,-3]});
              });
            }""")
            data=trace.capture(page,dict(renderer="threejs",frames=61,cuts=[0]),{})
            plan=dict(limbs="rigid",shots=[dict(start=0,checks=[
                dict(type="walk",actor="kiran",frames=[0,61],minMetres=.9)])])
            result=roblox_actions.verify(data,plan)[0]
            self.assertAlmostEqual(result["travelMetres"],1)
            self.assertLess(result["maxPlantedSlipMetres"],.012)

    def test_authored_detail_and_curves(self):
        template=r.ROOT/".agents/skills/threejs-roblox-cinematic/templates/project"
        with tempfile.TemporaryDirectory(dir=self.root) as tmp:
            project=Path(tmp)
            shutil.copytree(template,project,dirs_exist_ok=True)
            spec=r.config(project)
            spec["cuts"]=[0,20,40]
            prior=r.read(self.root/"three/acting/cast.json")["mara"]
            prior["continuity"]={"prop":"key"}
            spec["profiles"]={"maya":prior}
            r.write_json(project/"script.json",spec)
            (project/"scene.js").write_text("""
                import {createScene} from './author.js';
                const scene=await createScene({world:'home',lighting:'warm-interior'});
                const maya=await scene.actor('maya',{model:'mara',position:[0,0,0]});
                maya.walkTo({target:[0,0,.3],frames:[0,20]});
                for(const [index,z] of [2,6,15].entries()){
                  scene.camera.shot({type:'tracking',eye:[0,0,z],to:[0,0,z+2],
                    subject:maya,frames:[index*20,index*20+20]});
                }
                window.saved=scene.profiles.maya;
                await scene.start();
            """,encoding="utf8")
            files=r.inputs(project,spec)
            for repeat in range(2):
                with r.browser_scene(project,cache_inputs=files,profile="draft") as page:
                    self.assertEqual(page.evaluate("saved.continuity.prop"),"key")
                    self.assertEqual(page.evaluate("saved.voice"),"selwick-mara")
                    levels=page.evaluate("[0,19,20,39,40,59].map(f=>qualityFrame(f).evidence.detail.actors.maya)")
                    self.assertEqual(levels,["close"]*2+["medium"]*2+["background"]*2)
                    images=[r.capture(page,f) for f in (6,22,45)]
                    if repeat:
                        self.assertGreaterEqual(page.evaluate("window.assetHits"),5)
                        self.assertEqual(images,original)
                    original=images

    def test_profiles_and_backend(self):
        for project in ("platform-transfer","selwick-street"):
            for profile,width in (("draft",360),("preview",540),("production",720),("ultra",1080)):
                with self.subTest(project=project,profile=profile), r.browser_scene(
                        self.root/project,renderer="threejs",profile=profile,software=True) as page:
                    backend=page.evaluate("""()=>{const gl=window.renderContext;
                      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}""")
                    self.assertIn("SwiftShader",backend)
                    raw=r.capture(page,45)
                    with Image.open(BytesIO(raw)) as image:
                        self.assertEqual(image.size,(width,width*16//9))
                        self.assertGreater(max(b-a for a,b in image.getextrema()),100)
                    r.capture(page,11)
                    self.assertEqual(raw,r.capture(page,45))
                    print(project,profile,backend,flush=True)

    def test_resources(self):
        with r.browser_scene(self.root/"platform-transfer",renderer="threejs") as page:
            values=page.evaluate("""async ()=>{
              const {shotLibrary,atlas}=await import('../three/resources.js');
              const freed=[], seen=[];
              const library=shotLibrary(value=>freed.push(value));
              const levels=['near','far'].map((key,i)=>({key,until:i?100:5,load:()=>{seen.push(key);return key}}));
              for(const distance of [1,2,8]) await library.enter([{id:'lamp',distance,levels}]);
              await library.enter([]);
              const a=atlas([new OffscreenCanvas(2,2),new OffscreenCanvas(2,2)],8);
              const width=a.bitmap.width;
              a.bitmap.close();
              return [seen,freed,width,window.renderStats.calls];
            }""")
            self.assertEqual(values[:3],[["near","far"],["near","far"],16])
            self.assertGreater(values[3],0)

    def test_cached_motion_and_contacts(self):
        for name in ("selwick-street","platform-transfer"):
            project=self.root/name
            spec=dict(r.config(project),renderer="threejs")
            files=r.inputs(project,spec)
            with tempfile.TemporaryDirectory() as temp:
                for repeat in range(2):
                    with r.browser_scene(project,renderer="threejs",cache_inputs=files) as page:
                        if repeat:
                            self.assertGreater(page.evaluate("window.assetHits||0"),0)
                        start=spec["cuts"][1]
                        shot=dict(spec,cuts=[start],frames=start+4)
                        expected=[r.capture(page,i) for i in range(start,start+4)]
                        got=cache.capture_shots(page,shot,Path(temp)/"out",Path(temp)/"cache",r.capture)
                        self.assertEqual(got,4*repeat)
                        self.assertEqual(expected,[p.read_bytes() for p in sorted((Path(temp)/"out").glob("*.jpg"))])
                        self.assertEqual(r.audit_frames(page,spec),[])
