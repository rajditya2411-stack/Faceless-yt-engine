"""Compare a shot sheet to exact decoded frames. Runs locally with Pillow and FFmpeg."""
import argparse
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

from shared.render_inputs import digest

PHONE = (270, 480)
INK = "#101924"
TEXT = "#f0f4fa"
COLORS = ("#62f1cf", "#ffbd60", "#99baff", "#fc91cc")


def rectangle(values, size, label):
    if not isinstance(values, list) or len(values) != 4 or any(type(v) is not int for v in values):
        raise ValueError(f"{label} needs [left, top, width, height] in pixels")
    x, y, w, h = values
    if x < 0 or y < 0 or min(w,h) < 1 or x+w > size[0] or y+h > size[1]:
        raise ValueError(f"{label} {values} outside {size}")
    return x, y, x+w, y+h


def extract(movie, frames, scratch, role):
    if not movie.is_file():
        raise ValueError(f"Missing {role} video {movie}")
    expression = "+".join(f"eq(n\\,{n})" for n in frames)
    command = ["ffmpeg", "-v", "error", "-xerror", "-i", str(movie), "-map", "0:v:0",
               "-vf", "select="+expression, "-fps_mode", "passthrough", "-frames:v", str(len(frames)),
               str(scratch/(role+"-%d.png"))]
    result = subprocess.run(command, capture_output=True, text=True, errors="replace")
    if result.returncode:
        raise ValueError(f"{role} {movie.name}: {result.stderr.strip()}")
    files = {}
    for i, frame in enumerate(frames, 1):
        file = scratch/f"{role}-{i}.png"
        if not file.exists():
            raise ValueError(f"{role} {movie.name} ends before frame {frame}")
        files[frame] = file
    return files


def fit(image, size):
    return ImageOps.pad(image, size, method=Image.Resampling.LANCZOS, color=INK)


def comparison(out, names, rows, label):
    width = len(names)*278+8
    board = Image.new("RGB", (width, 36+512*len(rows)), INK)
    pen = ImageDraw.Draw(board)
    for col, name in enumerate(names):
        pen.text((8+col*278,10), name, fill=TEXT)
    for index,(number,images,features) in enumerate(rows):
        y = 36+512*index
        pen.text((8,y), f"Frame {number}", fill=TEXT)
        crops = Image.new("RGB",(width, 32+235*len(features)), INK)
        detail = ImageDraw.Draw(crops)
        for col,(name,img) in enumerate(zip(names,images)):
            x = 8+col*278
            detail.text((x,8),name,fill=TEXT)
            phone = fit(img,PHONE)
            for j,(key,bounds) in enumerate(features.items()):
                color = COLORS[j%len(COLORS)]
                ratio = min(PHONE[0]/img.width,PHONE[1]/img.height)
                rect = [round((PHONE[k%2]-img.size[k%2]*ratio)/2+v*ratio)
                        for k,v in enumerate(bounds)]
                ImageDraw.Draw(phone).rectangle(rect,outline=color,width=1)
                top = 32+j*235
                detail.text((x,top),key,fill=color)
                crops.paste(fit(img.crop(bounds),(270,208)),(x,top+19))
            board.paste(phone,(x,y+20))
        if len(names) == len(images):
            crops.save(out/f"features-{number}.png")
    board.save(out/f"{label}.png")


def run(map_file, revision=None):
    spec = json.loads(map_file.read_text(encoding="utf-8-sig"))
    if not isinstance(spec,dict):
        raise ValueError("Expected a JSON shot map object")
    base = map_file.resolve().parent
    reference = base/spec["reference"]
    videos = {"Baseline":base/spec["baseline"]}
    if revision:
        videos["Revision"] = revision.resolve()
    with Image.open(reference) as source:
        sheet = ImageOps.exif_transpose(source).convert("RGB")
    panels = spec["panels"]
    if not isinstance(panels,list) or not panels:
        raise ValueError("Specify at least one panel")
    prepared = {}
    for i, panel in enumerate(panels,1):
        if not isinstance(panel,dict):
            raise ValueError(f"Invalid panel {i}")
        n = panel.get("frame")
        if type(n) is not int or n<0 or n in prepared:
            raise ValueError(f"Panel {i} needs a unique nonnegative frame, got {n}")
        box = rectangle(panel.get("crop",[0,0,*sheet.size]),sheet.size,f"Frame {n} panel")
        image = sheet.crop(box)
        features = panel.get("features",spec.get("features"))
        if not isinstance(features,dict) or not features:
            raise ValueError(f"Frame {n} needs named feature boxes")
        prepared[n] = image,{name:rectangle(value,image.size,f"Frame {n} {name}")
                             for name,value in features.items()}
    frames = sorted(prepared)
    inputs = [map_file, reference, *videos.values(), Path(__file__)]
    for role, movie in videos.items():
        if not movie.is_file():
            raise ValueError(f"Missing {role} video {movie} for frames {frames}")
    key = hashlib.sha256("".join(digest(file) for file in inputs).encode()).hexdigest()[:20]
    root = base.parent/"stills"/"shot-match" if base.name=="production" else base/"shot-match"
    root.mkdir(parents=True, exist_ok=True)
    target = root/key
    if (target/"helium.md").is_file():
        return target
    with tempfile.TemporaryDirectory(dir=root) as temp:
        scratch = Path(temp)
        files = {name:extract(video,frames,scratch,name) for name,video in videos.items()}
        out = scratch/"report"
        out.mkdir()
        rows = []
        brief = ["# Shot review", "", "[Reference and baseline](baseline.png)"]
        if revision:
            brief.append("[All three versions](revision.png)")
        brief += ["", "Check the marked targets at phone size. Adjust camera and blocking first, "
                  "then expression and lighting. Play the entire shot to check occlusion and drift.", ""]
        for n in frames:
            ref,features = prepared[n]
            images = [ref]
            for name, paths in files.items():
                with Image.open(paths[n]) as image:
                    images.append(fit(image.convert("RGB"),ref.size))
            rows.append((n,images,features))
            brief.append(f"- [Frame {n} details](features-{n}.png) — {', '.join(features)}")
        comparison(out,["Reference","Baseline"],rows,"baseline")
        if revision:
            comparison(out,["Reference",*videos],rows,"revision")
        brief += ["",spec.get("direction",""),"", "## Helium review notes","",
                  "- Largest mismatch and frame", "- Scene edit and expected result",
                  "- Revision evidence and motion check"]
        (out/"helium.md").write_text("\n".join(brief)+"\n",encoding="utf-8")
        try:
            out.rename(target)
        except OSError:
            if not (target/"helium.md").is_file():
                raise
    return target


def compare(map_file, revision=None):
    try:
        report = run(map_file, revision)
    except (KeyError, TypeError, OSError, ValueError, Image.DecompressionBombError) as error:
        raise ValueError(f"Shot map {map_file}: {error}") from error
    print("Shot matching report",report/"helium.md")
    return report


def on_video(project, video):
    config=project/"production/shot-match.json"
    if config.is_file():
        compare(config,video)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map",type=Path)
    parser.add_argument("--revision",type=Path)
    args=parser.parse_args()
    try:
        compare(args.map,args.revision)
    except ValueError as error:
        parser.error(str(error))
