"""Frame-based WebGL projects. No Remotion, source rotation or training."""
import base64
import hashlib
import json
import os
import subprocess
import shutil
import argparse
import wave
from time import perf_counter
from pipeline import roblox_preflight as qa
from pipeline import roblox_actions
from contextlib import contextmanager
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, Error as BrowserError

from gateway.review import check as gate
from pipeline.character import master_audio, local_path
from shared.render_inputs import digest, read, write_json
from shared.media_paths import ROOT

import math

MIN_CAM_ACTOR_DIST = 0.65
_NVENC_CACHE = None


def ray_aabb_hit(eye, target, lo, hi):
    """Exact slab intersection matching character-engine/roblox/visibility.js."""
    delta = [target[i] - eye[i] for i in range(3)]
    enter, leave = 0.0, 1.0 - 1e-6
    for i in range(3):
        if abs(delta[i]) < 1e-9:
            if eye[i] < lo[i] or eye[i] > hi[i]:
                return False
        else:
            a = (lo[i] - eye[i]) / delta[i]
            b = (hi[i] - eye[i]) / delta[i]
            enter = max(enter, min(a, b))
            leave = min(leave, max(a, b))
    return enter <= leave


def audit_frame_data(frame_idx, qdata, spec, min_dist=MIN_CAM_ACTOR_DIST):
    """Point 4 checks: camera-to-actor clip distance, tense expression lint, and AABB occlusion."""
    warnings = []
    cam = (qdata or {}).get("camera")
    eye = cam.get("eye") if cam else None
    actors = (qdata or {}).get("actors") or []
    evidence = (qdata or {}).get("evidence") or {}
    warnings.extend({"frame":frame_idx,"type":"composition","message":f"f{frame_idx}: {finding}"}
                    for finding in evidence.get("composition",[]))
    tense_cuts = set(spec.get("tenseCuts", []))
    is_tense = bool(evidence.get("tense")) or any(
        c <= frame_idx for c in tense_cuts
    ) and max([c for c in spec.get("cuts", [0]) if c <= frame_idx], default=0) in tense_cuts

    if eye:
        for actor in actors:
            torso = actor.get("torso") or [actor["position"][0], actor["position"][1] + 1.0, actor["position"][2]]
            dist = math.sqrt(sum((eye[i] - torso[i]) ** 2 for i in range(3)))
            if dist < min_dist:
                warnings.append({
                    "frame": frame_idx, "type": "camera_clip", "actor": actor.get("id"),
                    "distance_m": round(dist, 3),
                    "message": f"f{frame_idx}: camera {dist:.2f}m from actor {actor.get('id')} torso (< {min_dist}m)"
                })
            if is_tense and not actor.get("worried"):
                warnings.append({
                    "frame": frame_idx, "type": "expression_unverified", "actor": actor.get("id"),
                    "message": f"f{frame_idx}: tense shot actor {actor.get('id')} missing worried=true"
                })
        # Check line-of-sight targets declared in evidence.targets or spec.visibilityChecks
        targets = list(evidence.get("targets") or []) + [
            t for t in (spec.get("visibilityChecks") or [])
            if t.get("start", 0) <= frame_idx < t.get("end", spec.get("frames", 0))
        ]
        for target in targets:
            pt = target.get("point")
            if not pt:
                continue
            for blk in target.get("blockers") or []:
                if ray_aabb_hit(eye, pt, blk["lo"], blk["hi"]):
                    warnings.append({
                        "frame": frame_idx, "type": "occlusion", "target": target.get("name", "target"),
                        "message": f"f{frame_idx}: target '{target.get('name', 'target')}' occluded by blocker {blk.get('name', '')}".strip()
                    })
                    break
    return warnings


def audit_frames(page, spec, folder=None, *, strict=False):
    """Run Point 4 automated checks across all cut and sample frames."""
    samples = sorted(set(spec["cuts"] + spec.get("samples", []) + [spec["frames"] - 1]))
    all_warnings = []
    for f in samples:
        try:
            qdata = page.evaluate("f => typeof window.qualityFrame === 'function' ? window.qualityFrame(f) : null", f)
        except Exception:
            qdata = None
        if qdata:
            all_warnings.extend(audit_frame_data(f, qdata, spec))
    if spec.get("renderer")=="threejs" and page.evaluate("typeof window.auditActing==='function'") is True:
        faults=page.evaluate("n=>window.auditActing(n)",spec["frames"])
        for fault in faults:
            all_warnings.append(dict(**fault,type="acting",message=f"f{fault['frame']}: {fault['id']} {fault['kind']}"))
    if folder is not None:
        folder.mkdir(parents=True, exist_ok=True)
        write_json(folder / "qa-warnings.json", {"checked_frames": len(samples), "warnings": all_warnings})
    if all_warnings:
        print(f"QA checks flagged {len(all_warnings)} warning(s):", flush=True)
        for w in all_warnings[:8]:
            print("  -", w["message"], flush=True)
        if strict:
            raise ValueError(f"Strict QA failed with {len(all_warnings)} warning(s): {all_warnings[0]['message']}")
    return all_warnings


def detect_encoder():
    """Auto-detect working hardware h264_nvenc support via a tiny probe (cached)."""
    global _NVENC_CACHE
    override = os.environ.get("ROBLOX_VIDEO_ENCODER")
    if override in ("libx264", "h264_nvenc"):
        return override
    if _NVENC_CACHE is None:
        try:
            probe = subprocess.run(
                ["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.1:r=30",
                 "-c:v", "h264_nvenc", "-pix_fmt", "yuv420p", "-f", "null", "-"],
                capture_output=True, timeout=5,
            )
            _NVENC_CACHE = "h264_nvenc" if probe.returncode == 0 else "libx264"
        except Exception:
            _NVENC_CACHE = "libx264"
    return _NVENC_CACHE


def video_codec_args(*, high_quality=True, encoder=None):
    """Point 6 encoder flags: high-bitrate CRF 16 / 16M cap for crisp rain & film grain."""
    enc = encoder or detect_encoder()
    crf = os.environ.get("ROBLOX_CRF", "16" if high_quality else "18")
    if enc == "h264_nvenc":
        return ["-c:v", "h264_nvenc", "-preset", "p5", "-rc", "vbr", "-cq", crf,
                "-b:v", "0", "-maxrate", "16M", "-bufsize", "32M", "-pix_fmt", "yuv420p"]
    return ["-c:v", "libx264", "-preset", "fast", "-crf", crf,
            "-maxrate", "16M", "-bufsize", "32M", "-pix_fmt", "yuv420p"]


FPS = 30


def config(project):
    spec = read(project / "script.json")
    if spec.get("quality", {}).get("format") != "character-roblox-3d-v1" or "frames" not in spec:
        raise ValueError("Use the original episode render.py for legacy projects without frame metadata")
    n = spec["frames"]
    cuts = spec["cuts"]
    if type(n) is not int or n < 1 or not cuts or cuts[0] != 0 or cuts != sorted(set(cuts)):
        raise ValueError("Expected positive frames and ascending cuts starting at zero")
    for f in cuts + spec.get("samples", []):
        if type(f) is not int or not 0 <= f < n:
            raise ValueError(f"Frame outside clock: {f}")
    end = 0
    for line in spec.get("captions", []):
        if not end <= line["start"] < line["end"] <= n or not line["text"].strip():
            raise ValueError("Invalid or overlapping caption interval")
        end = line["end"]
    if spec.get("renderer") == "threejs":
        qa.timeline(spec)
    return spec


@contextmanager
def browser_scene(project, *, renderer=None, profile=None, software=False, cache_inputs=None):
    spec = read(project/"script.json")
    renderer = renderer or spec.get("renderer", "webgl")
    profile = profile or spec.get("renderProfile", "production")
    if renderer not in ("webgl", "threejs") or profile not in ("draft","preview","production","ultra"):
        raise ValueError("Unknown Roblox renderer or profile")
    suffix = f"?renderer=threejs&profile={profile}" if renderer == "threejs" else ""
    errors = []
    try:
        with sync_playwright() as pw:
            chrome = os.environ.get("CHARACTER_BROWSER_EXECUTABLE")
            launch = {"executable_path": chrome} if chrome else (
                {} if Path(pw.chromium.executable_path).exists() else {"channel": "chrome"})
            browser = pw.chromium.launch(**launch, args=["--allow-file-access-from-files",
                                        "--enable-unsafe-swiftshader","--disable-background-networking",
                                        *(["--use-angle=swiftshader"] if software else [])])
            page = browser.new_page(viewport={"width":720,"height":1280})
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "data:")) else r.abort())
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("requestfailed", lambda r: errors.append(r.url))
            if suffix and cache_inputs:
                from pipeline.roblox_cache import install
                page.shot_cache = install(page, project, cache_inputs, profile)
                from pipeline.roblox_overlap import enable_groups
                enable_groups(page)
            if suffix:
                page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
            page.goto((project / "index.html").as_uri()+suffix)
            page.wait_for_function("typeof window.capture === 'function'", timeout=90000)
            if suffix and not page.evaluate("!!window.renderStats"):
                raise ValueError("Scene does not support the Three.js runtime")
            yield page
            if suffix and page.evaluate("window.renderContext.getError()"):
                raise ValueError("WebGL error in Three.js render")
            if errors:
                raise ValueError(str(errors))
            browser.close()
    except BrowserError as exc:
        raise ValueError(f"WebGL scene error: {errors} {exc}") from exc


def capture(page, f):
    return base64.b64decode(page.evaluate("f=>capture(f/30)", f))


def inspect(page, spec, folder):
    samples = sorted(set(spec["cuts"] + spec.get("samples", []) + [spec["frames"]-1]))
    folder.mkdir(parents=True, exist_ok=True)
    board = Image.new("RGB", (1080, 502*((len(samples)+3)//4)), "#152335")
    pen = ImageDraw.Draw(board)
    hashes = {}
    verified = {}
    page.capture_ms = []
    # For short edits with dense still checks, overlap thumbnail resizing with
    # the next capture group. Reverse seeks stay independent for timing.
    grouped = (hasattr(page,"start_groups") and len(samples)*10 >= spec["frames"]
               and os.getenv("ROBLOX_GROUP_STILLS","1")=="1")
    if grouped:
        page.start_groups(samples)
        batch = {}
    for i, f in enumerate(samples):
        if grouped and not batch:
            batch = page.take_group()
        raw = batch.pop(f) if grouped else capture(page, f)
        verified[f] = raw
        hashes[f] = hashlib.sha256(raw).hexdigest()
        with Image.open(BytesIO(raw)) as img:
            x, y = 270*(i%4), 502*(i//4)
            board.paste(img.resize((270,480),Image.Resampling.LANCZOS),(x,y))
            pen.text((x+8,y+482), f"f{f}   {f/30:.2f}s")
    board.save(folder/"contact.jpg", quality=94)
    if grouped:
        page.frame_ms.clear()
    for f in reversed(samples):
        start = perf_counter()
        raw = capture(page,f)
        page.capture_ms.append((perf_counter()-start)*1000)
        if hashlib.sha256(raw).hexdigest() != hashes[f]:
            raise ValueError(f"Unstable seek at frame {f}")
    page.verified_frames = verified
    print("Checked",len(samples),"frames forward and backward:",folder/"contact.jpg",flush=True)
    return audit_frames(page, spec, folder)


def mix(project, spec, folder, *, preview=False):
    size = spec["frames"] * 1600
    pcm = np.zeros((size,2))
    for f, hz, seconds, gain in spec.get("sounds", []):
        start = f * 1600
        if type(f) is not int or not 0 <= start < size or min(seconds,hz,gain) <= 0:
            raise ValueError("Invalid sound cue")
        t = np.arange(min(size-start, round(seconds*48000))) / 48000
        phase = 2*np.pi*hz*t
        note = (np.sin(phase)+.22*np.sin(2*phase)) * gain
        note *= (1-np.exp(-600*t))*np.exp(-6*t/seconds)
        pcm[start:start+len(t)] += note[:,None]*[1,.93]
    if spec.get("audio"):
        path = local_path(project, spec["audio"])
        raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-ar","48000",
                                       "-ac","2","-f","f32le","-"])
        voice = np.frombuffer(raw, dtype="<f4").reshape(-1,2)
        if len(voice)>size:
            raise ValueError("Track exceeds clock. Extend frames or edit source audio.")
        pcm[:len(voice)] += voice
    if spec.get("renderer")=="threejs" and spec.get("music"):
        cue = spec["music"]
        start, end = cue.get("start",0)*1600, cue.get("end",spec["frames"])*1600
        path = local_path(project,cue["path"])
        raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-t",str((end-start)/48000),
                                       "-ar","48000","-ac","2","-f","f32le","-"])
        track = np.frombuffer(raw,dtype="<f4").reshape(-1,2)
        if len(track)<end-start:
            raise ValueError("Music is shorter than the declared interval")
        pcm[start:end] += track[:end-start]*cue.get("gain",.12)
    silent = not pcm.any()
    if not np.isfinite(pcm).all() or (silent and not preview):
        raise ValueError("Supply local audio or original sound cues for Gateway")
    source = folder/"mix.wav"
    with wave.open(str(source),"wb") as wav:
        wav.setparams((2,2,48000,0,"NONE",""))
        wav.writeframes((pcm / max(1,np.max(abs(pcm))) * 30000).astype("<i2").tobytes())
    if silent:
        return source
    master = folder/"master.wav"
    master_audio(source,master)
    return master


def stream_shots(page, spec, master, frames, target, rebuild, high_quality=True):
    """Feed ordered JPEGs while the browser finishes the shot. Bound pending memory."""
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event
    from pipeline.roblox_cache import capture_shots

    command = ["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", "30",
               "-c:v", "mjpeg", "-i", "pipe:0", "-i", str(master), "-vf",
               "scale=1080:1920:flags=lanczos:out_range=limited,setsar=1", "-color_range", "tv",
               *video_codec_args(high_quality=high_quality, encoder="libx264"),
               "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(target)]
    ready = [Event() for _ in range(spec["frames"])]
    # Leave the CPU to Chromium until the last group. Read completed frames
    # from the journalled files, keeping only one extra JPEG in memory.
    def pump():
        ready[max(0, len(ready)-18)].wait()
        for index, event in enumerate(ready):
            event.wait()
            if aborted.is_set():
                return
            process.stdin.write((frames/f"{index:06}.jpg").read_bytes())

    aborted = Event()
    with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
        with ThreadPoolExecutor(max_workers=1) as writer:
            feeding = writer.submit(pump)
            try:
                page.cache_hits = capture_shots(page, spec, frames, page.shot_cache,
                                                capture, rebuild, on_frame=ready)
                captured = perf_counter()
            except BaseException:
                aborted.set()
                for event in ready:
                    event.set()
                raise
            feeding.result()
        process.stdin.close()
        if process.wait():
            raise subprocess.CalledProcessError(process.returncode, command)
    return captured


def encode(page, spec, master, frames, target, rebuild=False, *, high_quality=True, encoder=None):
    frames.mkdir(parents=True,exist_ok=True)
    if (spec.get("quality",{}).get("shotCache",True) and getattr(page,"shot_cache",None)
            and page.evaluate("!!window.planShot")):
        from pipeline.roblox_cache import capture_shots
        if spec["frames"] >= 90 and (encoder or detect_encoder()) == "libx264" and os.getenv("ROBLOX_STREAM","1")=="1":
            stream_shots(page,spec,master,frames,target,rebuild,high_quality)
            return
        hits=capture_shots(page,spec,frames,page.shot_cache,capture,rebuild)
        print(f"Reused {hits}/{spec['frames']} verified Three.js frames",flush=True)
        page.cache_hits=hits
        rebuild=False
    elif spec.get("renderer")=="threejs":
        rebuild=True
    for f in range(spec["frames"]):
        file = frames/f"{f:06}.jpg"
        if rebuild or not file.exists():
            tmp = file.with_suffix(".tmp")
            tmp.write_bytes(capture(page,f))
            tmp.replace(file)
        if f%60 == 0:
            print("Frame", f, flush=True)
    chosen = encoder or detect_encoder()
    base = ["ffmpeg","-v","error","-y","-framerate","30","-i",str(frames/"%06d.jpg"),
            "-i",str(master),"-vf","scale=1080:1920:flags=lanczos:out_range=limited,setsar=1",
            "-color_range","tv"]
    tail = ["-c:a","aac","-b:a","192k","-movflags","+faststart",str(target)]
    try:
        subprocess.run(base + video_codec_args(high_quality=high_quality, encoder=chosen) + tail, check=True)
    except subprocess.CalledProcessError:
        if chosen != "h264_nvenc":
            raise
        print("h264_nvenc unavailable at runtime; falling back to libx264", flush=True)
        subprocess.run(base + video_codec_args(high_quality=high_quality, encoder="libx264") + tail, check=True)


def inputs(project, spec):
    library = project.parents[1]/"roblox-characters"
    paths = [project/"script.json",project/"index.html",project.parent/"runtime.js",
             library/"catalog.json",Path(__file__).resolve(),ROOT/"pipeline/character.py"]
    paths.extend(project.glob("*.js"))
    if spec.get("sharedActing") and spec.get("renderer","webgl") == "webgl":
        # The WebGL comparison can use the same articulated rig and math library.
        folder = project.parent/"three"
        paths.extend((folder/"acting").glob("*.js"))
        paths.extend([folder/"acting/cast.json",folder/"package-lock.json",
                      folder/"node_modules/three/build/three.module.min.js"])
    if spec.get("renderer") == "threejs":
        if spec.get("music"):
            paths.append(local_path(project,spec["music"]["path"]))
        paths.extend([Path(qa.__file__), Path(__file__).with_name("roblox_visuals.py"),
                      ROOT/"gateway/quality/roblox.py"])
        paths.append(Path(roblox_actions.__file__))
        for name in ("visual-checks.json","action-checks.json"):
            plan = project/"production"/name
            if plan.is_file():
                paths.append(plan)
        folder = project.parent/"three"
        paths.extend(folder.glob("*.js"))
        paths.extend((folder/"world").glob("*.js"))
        for room in spec.get("rooms",[]):
            if room not in ("home","school"):
                raise ValueError("Unknown Sculta interior")
            model=folder/"world"/(room+".glb")
            manifest=model.with_suffix(".json")
            if digest(model)!=read(manifest)["sha256"]:
                raise ValueError("Sculta interior digest mismatch")
            qa.geometry(model)
            paths.extend([manifest,model,project.parent/"sculta.js"])
        paths.extend((folder/"acting").glob("*.js"))
        paths.append(folder/"acting/cast.json")
        paths.append(project.parent/"street-lighting.js")
        paths.append(Path(__file__).with_name("roblox_cache.py"))
        paths.append(Path(__file__).with_name("roblox_overlap.py"))
        paths.extend([folder/"package-lock.json",folder/"node_modules/three/build/three.module.min.js"])
    vector_assets = sorted((project/"assets/unlimited-svg").glob("*.svg"))
    if vector_assets:
        paths.extend(vector_assets)
        paths.append(ROOT/"shared/svg-assets.js")
    if "sculta" in spec:
        selection = spec["sculta"]
        generation = selection["generation"]
        variant = selection["variant"]
        if len(generation) != 32 or any(c not in "0123456789abcdef" for c in generation) or variant not in ("street", "full"):
            raise ValueError("Expected a pinned Selwick generation and street or full variant")
        folder = ROOT / "sculta-upgrade" / "phase-two" / generation
        manifest = read(folder / "manifest.json")
        model = folder / f"{variant}.glb"
        if manifest["generation"] != generation or digest(model) != manifest["variants"][variant]["sha256"]:
            raise ValueError("Sculta generation or model digest mismatch")
        if spec.get("renderer")=="threejs":
            qa.geometry(model)
        paths.extend([folder / "manifest.json", model, project.parent / "sculta.js",
                      project.parent / "street-lighting.js", project.parent / "visibility.js"])
    for shared_mod in ("materials.js", "weather.js"):
        p = project.parent / shared_mod
        if p.is_file():
            paths.append(p)
    paths.extend((library/"models").glob("*.glb"))
    paths.extend(local_path(project,p) for p in spec.get("assets",[]))
    if spec.get("audio"):
        paths.append(local_path(project,spec["audio"]))
    return {p.relative_to(ROOT).as_posix():digest(p) for p in sorted(paths)}


def produce(args, project, target, review_packet):
    from gateway.quality import integration
    tracker = integration.Attempt(project) if args.stage == "build" else None
    try:
        return render(args, project, target, review_packet, tracker)
    except Exception as exc:
        if tracker and not tracker.candidate:
            tracker.finish(f"{type(exc).__name__}: {exc}")
        raise


def render(args, project, target, review_packet, tracker):
    spec = config(project)
    three = spec.get("renderer") == "threejs"
    if args.stage=="preflight" and not three:
        raise ValueError("The preflight stage requires the Three.js renderer")
    action_plan = roblox_actions.load_plan(project,spec) if three and args.stage in ("build","preflight") else None
    from gateway.quality import integration, roblox, return_path
    from gateway.quality.history import project_metadata
    from tokenizer.tokenize import add_quality_context, analyze_script

    meta = project_metadata(project)
    production = project / "production"
    production.mkdir(exist_ok=True)
    tokens = analyze_script(project / "script.json", None, "roblox", window=0)
    try:
        tokens["quality_history"] = add_quality_context(tokens, project / "script.json", None, None)
    except Exception as exc:
        integration.warn(exc)
        tokens["quality_history"] = {"status": "unavailable"}
    write_json(production / "tokenizer.json", tokens)
    if three and args.stage == "build" and spec.get("renderProfile") in ("draft","preview"):
        raise ValueError("Choose production or ultra before build")
    started = perf_counter()
    models = qa.cast_models(project,spec) if three else set()
    before = inputs(project,spec)
    key = hashlib.sha256(json.dumps(before,sort_keys=True).encode()).hexdigest()[:20]
    work = project/"renders"/key
    work.mkdir(parents=True,exist_ok=True)
    scratch = work/"scratch"
    scratch.mkdir(exist_ok=True)
    removed = qa.sweep(work.parent) if spec.get("quality",{}).get("cleanup",True) else 0
    report = dict(passed=False,renderer=spec.get("renderer","webgl"), fingerprint=key, expired=removed,
                  budget=spec.get("budget"), stage=args.stage)
    from pipeline.roblox_overlap import overlap_audio
    with (qa.record(work,report), overlap_audio(three,mix,project,spec,scratch,preview=args.stage!="build") as audio,
          browser_scene(project,cache_inputs=before) as page):
        if three:
            qa.canvas(page,spec)
        warnings = inspect(page,spec,work/"stills")
        (project/"stills").mkdir(exist_ok=True)
        for name in ("contact.jpg","qa-warnings.json"):
            shutil.copyfile(work/"stills"/name,project/"stills"/name)
        report["warnings"] = warnings
        trace = roblox.capture(page, spec, before)
        if three:
            visual_plan = qa.face_plan(project,spec)
            report["faceExclusions"] = visual_plan.get("faceExclusions",[])
            automatic = qa.check_trace(trace,spec,models,audit_frame_data,visual_plan)
            if action_plan is not None:
                report["actions"] = roblox_actions.verify(trace,action_plan)
            report["faces"] = qa.face_checks(page,project,spec,automatic)
            if warnings and args.stage in ("build","preflight"):
                raise ValueError("Build blocked by QA: "+warnings[0]["message"])
            report["medianCaptureMs"] = qa.budget(spec,page.capture_ms,perf_counter()-started)
        master = audio()
        if three:
            qa.check_audio(master,spec)
        report["preflightSeconds"] = perf_counter()-started
        report["frames"] = len(trace["samples"])
        write_json(work/"preflight.json",report)
        if args.stage == "build":
            saved = work/("master-"+digest(master)+".wav")
            if not saved.exists():
                master.replace(saved)
            elif digest(saved)!=digest(master):
                raise ValueError("Retained master has changed")
            master = saved
        if args.stage!="preflight":
            movie = scratch/"capture.mp4"
            encode(page,spec,master,work/"frames",movie,args.rebuild)
            report["cacheHits"] = getattr(page,"cache_hits",0)
    if inputs(project,spec) != before:
        raise ValueError("Inputs changed during render, rerun with --rebuild")
    if args.stage=="preflight":
        report["passed"] = True
        write_json(work/"preflight.json",report)
        print("Preflight passed without encoding:",work/"preflight.json")
        return
    probe = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams",
                                               "-show_format","-of","json",str(movie)]))
    duration = spec["frames"]/FPS
    qa.check_output(probe,spec["frames"])
    report.update(totalSeconds=perf_counter()-started, movie=digest(movie), outputVerified=True)
    if three:
        try:
            qa.budget(spec,page.capture_ms,report["totalSeconds"])
        except ValueError as exc:
            report["failure"] = str(exc)
            write_json(work/"preflight.json",report)
            raise
    report["passed"] = True
    write_json(work/"preflight.json",report)
    if args.stage == "preview":
        dest = ROOT/"trial vids"/f"roblox--{project.name}--preview-{key}.mp4"
        dest.parent.mkdir(exist_ok=True)
        movie.replace(dest)
        try:
            return_path.preview(project, meta, trace, video=dest)
        except Exception as exc:
            integration.warn(exc)
        print(dest, digest(dest))
        from pipeline.shot_match import on_video
        on_video(project, dest)
        return
    tracker.bind_inputs(project)
    tracker.trace = trace
    tracker.meta.update(render_profile=spec.get("renderProfile","production"), build_sha256=hashlib.sha256(
        json.dumps(before, sort_keys=True).encode()).hexdigest(), master_sha256=digest(master))
    candidate = gate.new_candidate(project,target)
    movie.replace(candidate)
    cuts = spec["cuts"]+[spec["frames"]]
    shots = [{"id":f"S{i:02}", "at":a/FPS,"end":b/FPS} for i,(a,b) in enumerate(zip(cuts,cuts[1:]),1)]
    gate.prepare(candidate,target,project,duration,shots,probe,
                 {"renderer":"roblox-webgl","runtime":spec.get("renderer","webgl"),
                  "canvas_lint":{"sampled_shots":len(shots),"warnings":[]}},
                 profile="default", narration=master,
                 prior_target_sha256=digest(target) if target.is_file() else None)
    before[master.relative_to(ROOT).as_posix()] = digest(master)
    write_json(candidate.parent/"production-inputs.json",before)
    write_json(candidate.parent/"roblox-preflight.json",report)
    tracker.stage(candidate)
    tracker.finish()
    review_packet(candidate.parent,read(candidate.parent/"refining-pass.json"),project,before,narration=master)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Inspect WebGL scenes without encoding")
    parser.add_argument("project")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--stills", action="store_true")
    parser.add_argument("--strict-checks", action="store_true")
    options = parser.parse_args()
    project = ROOT/"character-engine"/"roblox"/options.project
    if project.name != options.project or project.resolve() != project or not (project/"scene.js").is_file():
        parser.error("Choose a direct Roblox project folder")
    spec = config(project)
    with browser_scene(project) as page:
        warnings = inspect(page,spec,project/"stills")
        if options.strict_checks and warnings:
            raise SystemExit(f"Strict QA failed with {len(warnings)} warning(s)")


