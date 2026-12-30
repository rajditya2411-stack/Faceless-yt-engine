import unittest

from editing import (
    build_segments,
    build_zoom_plan,
    compact_caption_pages,
    compact_track,
    ffmpeg_cut_filter,
    map_time_ms,
    total_duration_ms,
)


class EditingTests(unittest.TestCase):
    def test_smart_pause_removal_keeps_natural_breath(self):
        items = [
            dict(text="First", startMs=1000, endMs=1300),
            dict(text="thought.", startMs=1350, endMs=1700),
            # 1300ms pause -> trimmed to 220ms (keeps 110ms on each side)
            dict(text="Next", startMs=3000, endMs=3400),
            # 300ms pause -> untouched
            dict(text="line.", startMs=3700, endMs=4000),
        ]
        segs = build_segments(items, 1000, 4000, pause_threshold_ms=650, keep_pause_ms=220)
        self.assertEqual(len(segs), 2)
        self.assertEqual(segs[0]["srcEndMs"], 810)      # 700 + 110
        self.assertEqual(segs[1]["srcStartMs"], 1890)   # 2000 - 110
        self.assertTrue(segs[1]["cutBefore"])
        # Total compacted duration = 810 + (3000 - 1890) = 1920ms
        self.assertEqual(total_duration_ms(segs), 1920)
        # Mapping word timestamps stays continuous
        self.assertEqual(map_time_ms(2000, segs), 810 + 110)

    def test_no_long_pauses_returns_single_segment(self):
        items = [
            dict(text="Fast", startMs=0, endMs=300),
            dict(text="talk.", startMs=450, endMs=900),
        ]
        segs = build_segments(items, 0, 1000)
        self.assertEqual(len(segs), 1)
        self.assertEqual(total_duration_ms(segs), 1000)

    def test_compact_pages_and_track(self):
        segs = [
            dict(srcStartMs=0, srcEndMs=1000, dstStartMs=0, dstEndMs=1000, cutBefore=False),
            dict(srcStartMs=2000, srcEndMs=4000, dstStartMs=1000, dstEndMs=3000, cutBefore=True),
        ]
        pages = [
            [dict(text="Hello", startMs=100, endMs=500)],
            [dict(text="World", startMs=2100, endMs=2600)],
        ]
        remapped = compact_caption_pages(pages, segs)
        self.assertEqual(remapped[1][0]["startMs"], 1100)
        self.assertEqual(remapped[1][0]["endMs"], 1600)

        points = [
            dict(frame=0, centers=[0.5]),
            dict(frame=45, centers=[0.2]),   # inside cut -> dropped
            dict(frame=60, centers=[0.6]),   # at dst 1000ms -> frame 30
        ]
        tracked = compact_track(points, segs, fps=30)
        self.assertEqual([p["frame"] for p in tracked], [0, 30])

    def test_zoom_plan_respects_min_hold_and_alternates(self):
        segs = [
            dict(srcStartMs=0, srcEndMs=4200, dstStartMs=0, dstEndMs=4200, cutBefore=False),
            dict(srcStartMs=5000, srcEndMs=9200, dstStartMs=4200, dstEndMs=8400, cutBefore=True),
            dict(srcStartMs=10000, srcEndMs=15000, dstStartMs=8400, dstEndMs=13400, cutBefore=True),
        ]
        pages = [
            [dict(text="One.", startMs=0, endMs=2000)],
            [dict(text="Two.", startMs=2100, endMs=4000)],  # too soon (<3500ms)
            [dict(text="Three.", startMs=4200, endMs=8000)],
            [dict(text="Four.", startMs=8400, endMs=12000)],
        ]
        keys = build_zoom_plan(segs, pages, fps=30, punch_zoom=1.08, min_hold_ms=3500)
        self.assertEqual([k["zoom"] for k in keys], [1.0, 1.08, 1.0])
        self.assertTrue(keys[1]["instant"])
        self.assertTrue(keys[2]["instant"])

    def test_ffmpeg_filter_generation(self):
        segs = [
            dict(srcStartMs=0, srcEndMs=2000, dstStartMs=0, dstEndMs=2000, cutBefore=False),
            dict(srcStartMs=3000, srcEndMs=6000, dstStartMs=2000, dstEndMs=5000, cutBefore=True),
        ]
        fc = ffmpeg_cut_filter(segs)
        self.assertIn("concat=n=2:v=1:a=0", fc)
        self.assertIn("concat=n=2:v=0:a=1", fc)
        self.assertIn("afade=t=out", fc)
        self.assertIn("afade=t=in", fc)


if __name__ == "__main__":
    unittest.main()
