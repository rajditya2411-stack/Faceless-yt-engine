"""Reproduce a controlled A/B on the same timeline, labels and audio."""
import json
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

from .analysis import build_report, run_media
from .history import ROOT, compare, digest


def main():
    # Calibrate a single intended change so unrelated differences cannot explain the score.
    from .__main__ import renderer

    renderer("minimalism").ensure_ffmpeg_path()
    output = ROOT / "gateway/quality/calibration"
    output.mkdir(exist_ok=True)
    shots = [{"id": "S1", "at": 0, "end": 3}, {"id": "S2", "at": 3, "end": 6}]
    source = ROOT / "minimalism-engine/demo/data/narration.wav"
    reports = {}
    with tempfile.TemporaryDirectory(dir=output) as scratch:
        scratch = Path(scratch)
        narration = scratch/"narration.wav"
        run_media(["ffmpeg", "-v", "error", "-t", "6", "-i", str(source),
                   "-af", "acompressor=threshold=0.08:ratio=6:attack=2:release=100,"
                   "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,volume=0.7dB,"
                   "alimiter=limit=0.81:level=false:latency=true", str(narration)])
        for name, widths in (("before", (440,440)), ("after", (820,440))):
            frame_paths, traces = [], []
            for shot, width, caption in zip(shots, widths, ("Original pass", "Same record at Desk B")):
                x = (1080-width)//2
                image = Image.new("RGB", (1080,1920), "#eceef1")
                draw = ImageDraw.Draw(image)
                draw.rounded_rectangle((x,540,x+width,1000), radius=18, fill="#ffffff", outline="#111827", width=6)
                draw.text((x+32,600), caption, fill="#111827", font_size=38)
                draw.line((x+32,680,x+width-32,680), fill="#596679", width=5)
                draw.text((x+32,745), "Ticket A17", fill="#111827", font_size=42)
                for offset in range(0, 144, 24):
                    draw.rectangle((468+offset, 800, 479+offset, 940), fill="#111827")
                path = scratch/f"{name}-{shot['id']}.png"
                image.save(path)
                frame_paths.append(path)
                traces.append([{"t":shot["at"]+1.5, "shapes":[[x,540,width,460]], "labels": []}])
            video = scratch/f"{name}.mp4"
            run_media(["ffmpeg", "-v", "error", "-loop", "1", "-t", "3", "-i", str(frame_paths[0]),
                       "-loop", "1", "-t", "3", "-i", str(frame_paths[1]), "-i", str(narration),
                       "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
                       "-map", "[v]", "-map", "2:a", "-r", "30", "-pix_fmt", "yuv420p",
                       "-c:v", "libx264", "-preset", "ultrafast", "-threads", "2", "-c:a", "aac",
                       "-shortest", str(video)])
            reports[name] = {**build_report({"shots":shots, "frames":traces}, video),
                             "story_sha256": "controlled-layout-fixture", "narration_sha256": digest(narration),
                             "sha256":digest(video), "engine":"minimalism", "format":"characterless"}
    result = compare(reports["after"], reports["before"], same_story=True)
    assert result["status"] == "measured_proxy_improvement", (result, reports["after"]["technical"])
    assert result["delta_points"]["graphics"] == 50
    assert not result["regressed"], result
    artifact = {"description":"Widen only the first centered panel from 440 to 820 pixels.",
                "comparison":result, "before":reports["before"], "after":reports["after"]}
    (output/"layout-ab.json").write_text(json.dumps(artifact, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
