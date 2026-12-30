"""Normal production checks for the optional Three.js route."""
from contextlib import contextmanager
import json
import math
import re
import struct
import time
import wave
from statistics import median

from shared.render_inputs import read, write_json


def positive(x):
    return type(x) in (float, int) and math.isfinite(x) and x > 0


def timeline(spec):
    n = spec["frames"]
    for line in spec.get("captions", []):
        if any(type(line[k]) is not int for k in ("start", "end")):
            raise ValueError("Caption boundaries must be frames")
    for frame, hz, duration, gain in spec.get("sounds", []):
        if (type(frame) is not int or frame < 0 or not all(map(positive, (hz, duration, gain)))
                or hz >= 24000 or not 1 <= round(duration*48000) <= (n-frame)*1600):
            raise ValueError(f"Invalid or truncated sound cue at frame {frame}")
    for word in spec.get("words", []):
        if not 0 <= word["s"] < word["e"] <= n/30:
            raise ValueError("Word timing outside frame clock")
    if "music" in spec:
        music = spec["music"]
        start, end = music.get("start",0), music.get("end",n)
        if (type(start) is not int or type(end) is not int or not 0 <= start < end <= n
                or not positive(music.get("gain",.12)) or not music.get("path")):
            raise ValueError("Invalid music cue")
    for key, value in spec.get("budget", {}).items():
        if key not in ("maxCaptureMs", "maxTotalSeconds") or not positive(value):
            raise ValueError(f"Invalid performance budget {key}")


def geometry(path):
    with path.open("rb") as stream:
        header = stream.read(20)
        if len(header) != 20:
            raise ValueError(f"Missing geometry in {path}")
        magic, version, size, length, kind = struct.unpack("<4sIII4s", header)
        if (magic != b"glTF" or version != 2 or size != path.stat().st_size
                or kind != b"JSON" or length > size-20):
            raise ValueError(f"Invalid GLB {path}")
        doc = json.loads(stream.read(length))
        primitives = [p for mesh in doc.get("meshes", []) for p in mesh.get("primitives", [])]
        if not primitives:
            raise ValueError(f"Missing geometry in {path}")
        try:
            def view(index):
                item = doc["bufferViews"][index]
                if item["byteLength"] <= 0 or item.get("byteOffset", 0)+item["byteLength"] > size-length-28:
                    raise ValueError(f"Missing GLB data in {path}")
            for p in primitives:
                attr = doc["accessors"][p["attributes"]["POSITION"]]
                if attr["count"] < 3:
                    raise ValueError(f"Empty mesh in {path}")
                view(attr["bufferView"])
            for tex in doc.get("textures", []):
                image = doc["images"][tex["source"]]
                view(image["bufferView"])
        except (IndexError, KeyError, TypeError) as exc:
            raise ValueError(f"Missing geometry or embedded texture in {path}") from exc


def cast_models(project, spec):
    library = project.parents[1]/"roblox-characters"
    catalog = read(library/"catalog.json")["characters"]
    models = set()
    for selector in spec.get("cast", []):
        matches = [a["model"] for a in catalog if selector in (a["id"], a["description"])]
        if len(matches) != 1:
            raise ValueError(f"Unknown or ambiguous model {selector}")
        models.add(matches[0])
    for name in models:
        geometry(library/name)
    return models


def check_audio(master, spec):
    with wave.open(str(master), "rb") as stream:
        if (stream.getframerate(), stream.getnchannels()) != (48000, 2) or abs(
                stream.getnframes() - spec["frames"]*1600) > 1:
            raise ValueError("Audio master does not match the 30 fps clock")


def check_output(probe, frames):
    streams = probe["streams"]
    video = [s for s in streams if s["codec_type"] == "video"]
    audio = [s for s in streams if s["codec_type"] == "audio"]
    if len(video) != 1 or len(audio) != 1:
        raise ValueError("Expected one video and one audio stream")
    v, a = video[0], audio[0]
    if (v["width"], v["height"], v["codec_name"], v["pix_fmt"], v["r_frame_rate"],
            v["avg_frame_rate"], int(v["nb_frames"])) != (1080, 1920, "h264", "yuv420p", "30/1", "30/1", frames):
        raise ValueError("Incorrect output size, codec, rate or frame count")
    if a["codec_name"] != "aac" or any(not (abs(float(s["duration"])-frames/30) < 1/30
            and abs(float(s.get("start_time", 0))) < 1/30) for s in (v,a)):
        raise ValueError("Audio or video duration or start mismatch")


def point(p):
    return isinstance(p, list) and len(p) == 3 and all(type(x) in (int,float) and math.isfinite(x) for x in p)


def face_plan(project, spec):
    path = project/"production/visual-checks.json"
    config = read(path) if path.is_file() else {}
    for entry in config.get("faceExclusions", []):
        start,end = entry["frames"]
        reason = entry.get("reason")
        if (type(start) is not int or type(end) is not int or
                not 0 <= start < end <= spec["frames"] or not isinstance(reason,str) or not reason.strip()
                or not isinstance(entry.get("actor"), str) or not entry["actor"].strip()):
            raise ValueError("Invalid intentional face exclusion")
    return config


def face_excluded(config, ident, frame):
    return any(entry["actor"]==ident and entry["frames"][0]<=frame<entry["frames"][1]
               for entry in config.get("faceExclusions",[]))


def check_trace(trace, spec, models, audit, visual_plan=None):
    rows = trace["samples"]
    if len(rows) != spec["frames"]:
        raise ValueError("Incomplete frame trace")
    for model in models:
        if not any(p.endswith("/"+model) for p in trace["models"]):
            raise ValueError(f"Declared character was not loaded: {model}")
    previous = {}
    auto = {}
    for f, row in enumerate(rows):
        cam = row.get("camera") or {}
        if (row.get("frame") != f or not positive(cam.get("fov")) or cam["fov"] >= 180
                or not all(point(cam.get(k)) for k in ("eye","forward","up"))
                or any(abs(math.hypot(*cam[k])-1) > .001 for k in ("forward","up"))
                or abs(sum(a*b for a,b in zip(cam["forward"],cam["up"]))) > .001):
            raise ValueError(f"Invalid frame or camera at f{f}")
        warnings = audit(f,row,spec)
        if warnings:
            raise ValueError(warnings[0]["message"])
        data = row.get("evidence") or {}
        for label, gap in (data.get("contacts") or {}).items():
            if type(gap) not in (int,float) or not math.isfinite(gap) or not 0 <= gap <= .03:
                raise ValueError(f"Invalid or detached contact {label} at f{f}: {gap}")
        if any(data.get(k) is False for k in ("visible","centerInView")):
            raise ValueError(f"Subject out of view at f{f}")
        subject = data.get("subject")
        if isinstance(subject,list) and (not point(subject) or subject[2] <= 0
                or not 0 <= subject[0] < 720 or not 0 <= subject[1] < 1280):
            raise ValueError(f"Invalid projected subject at f{f}")
        if f in spec["cuts"]:
            previous = {}
        current = {}
        for actor in row["actors"]:
            if "arms" not in actor:
                continue
            ident = actor["id"]
            joints = [actor["position"],actor["head"]]
            for side in ("left","right"):
                for joint in (actor["arms"][side],actor["feet"][side]):
                    joints.extend([joint["tip"],joint["mid"]])
                    if not isinstance(joint["angle"],(float,int)) or not 0 <= joint["angle"] <= math.pi:
                        raise ValueError(f"Invalid joint at f{f} for {ident}")
            if ident in current or not all(map(point,joints)):
                raise ValueError(f"Duplicate actor or invalid pose at f{f} for {ident}")
            if ident in previous and any(math.dist(a,b) > .65 for a,b in zip(previous[ident],joints)):
                raise ValueError(f"Discontinuous pose at f{f} for {ident}")
            current[ident] = joints
            # Prefer the most frontal, largest face per actor and shot.
            normal = actor.get("faceNormal")
            if point(normal) and not face_excluded(visual_plan or {},ident,f):
                delta = [a-b for a,b in zip(cam["eye"],actor["head"])]
                distance = max(.001,math.hypot(*delta))
                facing = sum(a*b for a,b in zip(normal,delta))/distance
                depth = -sum(a*b for a,b in zip(cam["forward"],delta))
                half = depth*math.tan(math.radians(cam["fov"]/2))
                vertical = sum(a*b for a,b in zip(cam["up"],delta))
                lateral = math.sqrt(max(0,distance**2-depth**2-vertical**2))
                if (facing > .79 and abs(vertical) < half*.78 and lateral < half*.43
                        and .15 < half < 1.35 and actor.get("lid",1) > .5):
                    key = row["shot"],ident
                    auto[key] = max(auto.get(key,(-1,0)),(facing/half,f))
        previous = current
    return [(ident,f) for (_,ident),(_,f) in auto.items()]


def face_checks(page, project, spec, automatic):
    from pipeline.roblox_visuals import frame, feature_pixels
    config = face_plan(project,spec)
    declared = config.get("faces",{})
    probes = {(id,round(t*30)) for id,times in declared.items() for t in times}
    if spec.get("quality",{}).get("autoFaces",True):
        probes.update((ident,f) for ident,f in automatic
                      if not face_excluded(config,ident,f))
    results = {}
    for ident,f in sorted(probes):
        if not 0 <= f < spec["frames"]:
            raise ValueError(f"Face probe outside timeline at f{f}")
        baseline = frame(page,f/30).resize((270,480))
        counts = feature_pixels(page,baseline,ident,f/30)
        results[f"{ident}@{f}"] = counts
        if min(counts.values()) < 5:
            raise ValueError(f"Unreadable face {ident} at f{f}: {counts}")
    return results


def budget(spec, times, elapsed):
    limits = spec.get("budget",{})
    ms = median(times)
    if ms > limits.get("maxCaptureMs",math.inf):
        raise ValueError(f"Capture budget exceeded ({ms:.2f} ms)")
    if elapsed > limits.get("maxTotalSeconds",math.inf):
        raise ValueError(f"Total time budget exceeded ({elapsed:.2f} s)")
    return ms


def sweep(renders, now=None):
    """Called under the Normal workspace lock. Only owned scratch files expire."""
    now = time.time() if now is None else now
    removed = 0
    renders = renders.resolve()
    for work in renders.iterdir():
        if not re.fullmatch("[0-9a-f]{20}", work.name) or not work.is_dir() or work.resolve()!=work:
            continue
        folder = work/"scratch"
        if not folder.is_dir() or folder.resolve()!=folder:
            continue
        # The Normal lock excludes concurrent jobs. Never clear a live lease,
        # a review packet or an unrecognised file.
        if (folder/"active").exists():
            continue
        for path in folder.iterdir():
            if (path.name in {"mix.wav","capture.mp4","master.wav"} and path.is_file()
                    and path.resolve()==path and now-path.stat().st_mtime > 7*86400):
                path.unlink()
                removed += 1
    return removed



@contextmanager
def record(work, report):
    path = work/"preflight.json"
    write_json(path,report)
    try:
        yield
    except Exception as exc:
        report["passed"] = False
        report["failure"] = str(exc)
        write_json(path,report)
        raise


def canvas(page,spec):
    dimensions = page.evaluate("()=>[renderContext.canvas.width,renderContext.canvas.height]")
    expected = {"draft":[360,640],"preview":[540,960],"production":[720,1280],"ultra":[1080,1920]}
    if dimensions != expected[spec.get("renderProfile","production")]:
        raise ValueError("Canvas resolution does not match render profile")
