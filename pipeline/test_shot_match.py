import json
import subprocess
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from pipeline.shot_match import compare, on_video


class ShotMatch(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.project = Path(temp.name)
        base = self.project/"production"
        base.mkdir()
        self.config = base/"shot-match.json"
        self.movie = base/"two frames.mp4"
        self.spec = dict(reference="ref.png",baseline=self.movie.name,
                         panels=[dict(frame=1)],features={"face":[0,0,16,16]})
        for i,color in enumerate(["red","blue"]):
            Image.new("RGB",(32,32),color).save(base/f"{i}.png")
        self.spec["reference"]="0.png"
        subprocess.run(["ffmpeg","-v","error","-i",str(base/"%d.png"),str(self.movie)],check=True)

    def save(self):
        self.config.write_text(json.dumps(self.spec))

    def test_exact_frame_and_cache(self):
        self.save()
        report=compare(self.config,self.movie)
        on_video(self.project,self.movie)
        self.assertEqual(report,compare(self.config,self.movie))
        with Image.open(report/"revision.png") as img:
            self.assertGreater(img.getpixel((420,290))[2],230)
            self.assertGreater(img.getpixel((140,290))[0],230)
            self.assertEqual(img.getpixel((419,60)),(16,25,36))
        self.assertTrue((report/"features-1.png").exists())

    def test_invalid_inputs(self):
        for panel,reason in [({"frame":2},"ends before frame 2"),
                             ({"frame":1,"crop":[0,0,33,32]},"Frame 1 panel"),
                             ({"frame":0,"features":{"eye":[0,0,0,1]}},"Frame 0 eye")]:
            self.spec["panels"]=[panel]
            self.save()
            with self.assertRaisesRegex(ValueError,reason):
                compare(self.config)
        self.spec.update(baseline="missing.mp4",panels=[{"frame":0}])
        self.save()
        with self.assertRaisesRegex(ValueError,"Missing Baseline"):
            compare(self.config)
