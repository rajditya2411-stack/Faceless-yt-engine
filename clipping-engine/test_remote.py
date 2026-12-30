"""Exercise the download boundaries without contacting YouTube."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

import clip
import remote


URL = "https://youtu.be/M7lc1UVf-VE"


class RemoteClippingTests(TestCase):
    def test_native_captions_do_not_fetch_media(self):
        with TemporaryDirectory() as scratch, patch.object(clip, "JOBS", Path(scratch)), \
                patch.object(remote, "metadata", return_value=({"duration": 90}, "en")), \
                patch.object(remote, "captions", return_value=[
                    dict(text="A useful thought.", startMs=12500, endMs=43000)
                ]), patch.object(remote, "audio_only") as audio, patch.object(remote, "section") as video:
            state = clip.prepare(URL)
            audio.assert_not_called()
            video.assert_not_called()
            self.assertEqual(state["status"], "needs-ranking")
            self.assertEqual(state["captionOrigin"], "youtube")
            self.assertNotIn("media", state)

    def test_caption_fallback_downloads_audio_and_retries_without_downloading(self):
        with TemporaryDirectory() as scratch, patch.object(clip, "JOBS", Path(scratch)), \
                patch.object(remote, "metadata", return_value=({"duration": 90}, "en")), \
                patch.object(remote, "captions", return_value=[]), \
                patch.object(remote, "audio_only", return_value=Path("only-audio.m4a")) as audio, \
                patch.object(remote, "section") as video:
            attempts = 0

            def run(command, **kwargs):
                nonlocal attempts
                if command[0] == "ffmpeg":
                    Path(command[-1]).touch()
                    return
                self.assertEqual(Path(command[2]).name, "speech.wav")
                attempts += 1
                if attempts == 1:
                    raise ValueError("Unavailable model")
                clip.save(Path(command[3]), {"words": [
                    dict(text="Original dialogue.", startMs=20010, endMs=50000)]})

            with patch.object(clip.subprocess, "run", side_effect=run):
                pending = clip.prepare(URL)
                self.assertEqual(pending["status"], "needs-captions")
                self.assertIn("Unavailable model", pending["captionError"])
                ready = clip.transcribe(Path(pending["directory"]), pending)
            audio.assert_called_once()
            video.assert_not_called()
            self.assertEqual(ready["captionOrigin"], "local-whisper")

    def test_section_is_bounded_and_cached(self):
        from render import clip_source

        def downloader(video, *options):
            self.assertEqual(options[options.index("--download-sections") + 1], "*40.125-72.450")
            self.assertIn("ba[language=en]", options[options.index("-f") + 1])
            Path(options[-1]).with_name("section.mkv").write_bytes(b"audio and video")

        probe = b'{"streams":[{"codec_type":"audio"},{"codec_type":"video"}],"format":{"duration":"32.325"}}'
        with TemporaryDirectory() as scratch, patch.object(remote, "yt", side_effect=downloader) as fetch, \
                patch.object(remote.subprocess, "check_output", return_value=probe):
            job = Path(scratch)
            state = dict(videoId="M7lc1UVf-VE", language="en")
            chosen = dict(startMs=40125, endMs=72450)
            first = clip_source(job, state, chosen)
            self.assertEqual(first, clip_source(job, state, chosen))
            self.assertEqual(fetch.call_count, 1)

    def test_rolling_cues_stay_on_source_clock(self):
        cues = remote.json3_cues({"events": [
            {"tStartMs": 12000, "dDurationMs": 3200, "segs": [{"utf8": "First sentence."}]},
            {"tStartMs": 14500, "dDurationMs": 3800, "segs": [{"utf8": "Second sentence."}]},
            {"tStartMs": 15000, "dDurationMs": 10},
        ]}, 16000)
        self.assertEqual([(c["startMs"], c["endMs"]) for c in cues], [(12000, 14500), (14500, 16000)])

