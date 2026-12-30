import unittest
import subprocess
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

import clip
import render
from captions import select
from gateway.review import check as gateway
from framing import caption_pages, centers
from ffmpeg_reel import frame_expression, picture
from reel_styles import STYLES, REFERENCE, caption_script
from shared.media_paths import ForbiddenDestinationError, validate_delivery_target


class RenderTests(unittest.TestCase):
    def test_prepared_rank_cache(self):
        with TemporaryDirectory() as folder:
            source = Path(folder) / "source"
            source.write_bytes(b"first")

            def prepare(directory, *args, **kwargs):
                (directory / "public").mkdir()
                for name in render.PREPARED:
                    (directory / name).write_bytes(b"{}")
                return {}

            def hit(key="key"):
                with TemporaryDirectory(dir=folder) as scratch:
                    return render.cached_edit(Path(scratch), source, {}, {}, key,
                                              section_input=True, renderer="ffmpeg")[1]

            with patch.object(render, "prepare_edit", side_effect=prepare) as prepare_mock:
                self.assertFalse(hit())
                self.assertTrue(hit())
                self.assertEqual(prepare_mock.call_count, 1)
                for name in render.PREPARED:
                    (Path(folder) / "prepared" / name).write_bytes(b"bad")
                    self.assertFalse(hit())
                source.write_bytes(b"second")
                self.assertFalse(hit())
                self.assertFalse(hit("different"))

    def test_short_quote(self):
        units = [dict(startMs=0, endMs=7967, text="Stay calm.")]
        pick = dict(first=1, last=1, title="Stay calm", reason="A complete response")
        self.assertFalse(select(units, [pick])[0])
        pick.update(captionStyle="contrast", emphasis={"calm": "green"})
        self.assertEqual(select(units, [pick])[0][0]["emphasis"], pick["emphasis"])

    def test_picture_fills_a_one_frame_source_shortfall(self):
        with TemporaryDirectory() as folder:
            directory = Path(folder)
            public = directory / "public"
            public.mkdir()
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
                            "color=size=64x36:rate=30", "-frames:v", "2", str(public / "range.mp4")],
                           check=True)
            props = dict(frames=3, aspect=16 / 9, track=[dict(frame=0, centers=[])], zooms=[],
                         pages=[[dict(text="Caption", startMs=0, endMs=100)]])
            output = directory / "result.mp4"
            picture(directory, dict(props=props, captionStyle="newsprint"), output, 0, 3, True)
            result = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                              "-show_entries", "stream=nb_frames,duration", "-of", "csv=p=0",
                                              str(output)], text=True)
            duration, frames = result.strip().split(",")
            self.assertEqual(int(frames), 3)
            self.assertAlmostEqual(float(duration), 0.1, places=3)

    def test_long_crop_expression_is_evaluable(self):
        points = [(index * 10, 0.3 + index / 1000, True) for index in range(180)]
        expression = frame_expression(points, "n")
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=size=64x64",
                        "-vf", f"crop=32:64:x='iw*({expression})-16'",
                        "-frames:v", "1", "-f", "null", "-"], check=True)

    def test_caption_templates_render_escaped_timed_cues(self):
        props = dict(track=[dict(frame=0, centers=[])], pages=[[
            dict(text=r"{cut}\N", startMs=0, endMs=500),
            dict(text="works.", startMs=500, endMs=1200),
        ]])
        scripts = [caption_script(props, name) for name in STYLES]
        self.assertEqual(len(set(scripts)), len(STYLES))
        for name, script in zip(STYLES, scripts):
            self.assertIn("0:00:01.20" if name in REFERENCE else "0:00:00.50", script)
            self.assertIn("｛CUT｝" if name in REFERENCE or name == "signal" else "｛cut｝", script)

    def test_release_binds_feedback_and_video(self):
        with TemporaryDirectory() as folder:
            root = Path(folder).resolve()
            packet = root / "packet"
            packet.mkdir()
            target = root / "clipping vids/episode/job/reel.mp4"
            target.parent.mkdir(parents=True)
            movie = packet / "candidate.mp4"
            movie.write_bytes(b"test payload")
            sha = clip.digest(movie)
            clip.save(packet / "refining-pass.json", dict(sha256=sha, target=str(target),
                      prior_target_sha256=None, technical=dict(renderer="podcast-remotion", duration=30)))
            clip.save(packet / "review.json", {})
            feedback = packet / "sie-feedback.json"
            clip.save(feedback, dict(sha256=sha))
            receipt = dict(sha256=sha, review_sha256=clip.digest(packet / "review.json"),
                           lessons_sha256=clip.digest(gateway.LESSONS))
            clip.save(packet / "review-pass.json", receipt)
            clip.save(packet / "lessons-audit.json", dict(**receipt, decision="pass", read_current_lessons=True))
            with patch.object(gateway, "ROOT", root), patch.object(gateway, "review_checks"), \
                    patch.object(gateway, "lesson_items", return_value=[]):
                with self.assertRaisesRegex(ValueError, "user-approved"):
                    gateway.release(packet)
                from gateway.quality.__main__ import sie_action
                clip.save(packet / "quality-report.json", dict(engine="clipping"))
                args = SimpleNamespace(folder=packet, db=root / "test.sqlite", sie_command="approve",
                                       video_sha256=sha, feedback_sha256=clip.digest(feedback))
                with patch("gateway.quality.feedback.record", return_value={"status": "no_resolved_checks"}):
                    sie_action(args)
                (packet / "quality-report.json").unlink()
                gateway.release(packet)
                self.assertEqual(clip.digest(target), sha)
                clip.save(feedback, dict(changed=True))
                with self.assertRaisesRegex(ValueError, "user-approved"):
                    gateway.release(packet)

    def test_framing(self):
        aspect = 16 / 9
        self.assertEqual(centers([], aspect), [])
        self.assertEqual(centers([(.7, .15)], aspect), [.7])
        self.assertEqual(centers([(.7, .45)], aspect), [])
        self.assertEqual(centers([(.8, .12), (.2, .13)], aspect), [.2, .8])
        self.assertEqual(centers([(.5, .12), (.6, .13)], aspect), [])

    def test_page_clock(self):
        transcript = dict(timing="word", items=[
            dict(text="previous", startMs=0, endMs=900),
            dict(text="First", startMs=1000, endMs=1200),
            dict(text="thought.", startMs=1250, endMs=1450),
            dict(text="Next", startMs=1500, endMs=1700)])
        pages = caption_pages(transcript, 1000, 1600)
        self.assertEqual([len(page) for page in pages], [2, 1])
        self.assertEqual(pages[0][0]["startMs"], 0)
        self.assertEqual(pages[-1][0]["endMs"], 600)
        transcript["timing"] = "phrase"
        self.assertEqual(len(caption_pages(transcript, 1000, 1600)), 3)

    def test_clipping_target(self):
        with TemporaryDirectory() as folder:
            root = Path(folder).resolve()
            target = root / "clipping vids/episode/job/reel.mp4"
            self.assertEqual(validate_delivery_target(target, engine="clipping", repo_root=root), target)
            for invalid in [root / "YT-videos/a.mp4", root / "clipping vids/a.mp4",
                            root / "clipping vids/../elsewhere/episode/job/a.mp4"]:
                with self.assertRaises(ForbiddenDestinationError):
                    validate_delivery_target(invalid, engine="clipping", repo_root=root)
            with self.assertRaises(ForbiddenDestinationError):
                validate_delivery_target(target, engine="echo", repo_root=root)

