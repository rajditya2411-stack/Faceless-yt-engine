"""ECHO Engine — Deterministic Three.js + Editorial Video Renderer.

Usage:
  python scripts/render.py demo --audio
  python scripts/render.py demo --check
  python scripts/render.py demo --stills
  python scripts/render.py demo
"""
import argparse
import asyncio
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import wave
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ENGINE_DIR.parent
sys.path.insert(0, str(REPO_ROOT))
from gateway.review import check as gateway  # noqa: E402
from shared.earshot_sfx import load_samples  # noqa: E402
from shared import render_inputs, frame_encoder, evidence_intake  # noqa: E402

VENV_PY = Path(r"C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe")
ECHO_FOLEY_ALIASES = {"click": "type", "slam": "thump"}


def expand_foley_types(cue_types):
    seen = []
    for raw in cue_types or ():
        if not isinstance(raw, str):
            continue
        mapped = ECHO_FOLEY_ALIASES.get(raw.strip(), raw.strip())
        if mapped and mapped not in seen:
            seen.append(mapped)
    return seen


def build_norm_af(measured=None):
    """Build true-peak-safe (-1.5 dBTP) 2-pass loudnorm + 4x-oversampled alimiter filter."""
    limiter = "aresample=192000,alimiter=limit=0.84:level=false,aresample=48000"
    if measured:
        return (
            f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true"
            f":measured_I={measured['input_i']}:measured_LRA={measured['input_lra']}"
            f":measured_TP={measured['input_tp']}:measured_thresh={measured['input_thresh']}"
            f":offset={measured['target_offset']},{limiter}"
        )
    return f"loudnorm=I=-14:TP=-1.5:LRA=11,{limiter}"


def measure_audio_levels(path: Path) -> dict:
    """Measure mean_volume (RMS proxy) and max_volume (dBFS) via FFmpeg volumedetect."""
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m_mean = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", proc.stderr)
    m_max = re.search(r"max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", proc.stderr)
    return {
        "mean_db": float(m_mean.group(1)) if m_mean else None,
        "max_db": float(m_max.group(1)) if m_max else None,
    }


def _clamp_gain(db: float, lo: float = -18.0, hi: float = 16.0) -> float:
    return max(lo, min(hi, round(db, 2)))


def ensure_ffmpeg_path():
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return
    if os.name == "nt":
        import winreg
        parts = []
        for root, sub in [
            (winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
            (winreg.HKEY_CURRENT_USER, r"Environment"),
        ]:
            try:
                with winreg.OpenKey(root, sub) as k:
                    val, _ = winreg.QueryValueEx(k, "Path")
                    parts.append(val)
            except OSError:
                pass
        if parts:
            os.environ["PATH"] = ";".join(parts) + ";" + os.environ.get("PATH", "")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise SystemExit("ffmpeg / ffprobe not found on PATH")


def read_json_no_bom(path: Path):
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raise SystemExit(f"Gate 1 violation: {path} contains UTF-8 BOM. Rewrite as UTF-8 without BOM.")
    return json.loads(raw.decode("utf-8"))


def pin_transitive_inputs(project: Path, inputs: Path):
    """Pin engine core, fonts, vendor Three.js, and project assets into snapshot."""
    pinned = {}
    pin_root = inputs / "_pinned"

    def add_file(url_path: str, src: Path):
        if not src.is_file():
            return
        dst = pin_root / url_path.lstrip("/")
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
        pinned[url_path] = (src, render_inputs.digest(dst), dst)

    for folder in (ENGINE_DIR / "core", ENGINE_DIR / "assets"):
        if folder.is_dir():
            for f in folder.rglob("*"):
                if f.is_file():
                    rel = "/" + f.relative_to(ENGINE_DIR).as_posix()
                    add_file(rel, f)

    rel_proj = project.resolve().relative_to(ENGINE_DIR.resolve()).as_posix()
    proj_assets = project / "assets"
    if proj_assets.is_dir():
        for f in proj_assets.rglob("*"):
            if f.is_file():
                rel = f"/{rel_proj}/{f.relative_to(project).as_posix()}"
                add_file(rel, f)

    from pipeline.retention import source_inventory
    for name in source_inventory(project.resolve()):
        if name not in {"story.js", "index.html"} and not name.startswith("assets/"):
            add_file(f"/{rel_proj}/{name}", project / name)
    for file in (REPO_ROOT / "shared").glob("*.js"):
        add_file(f"/shared/{file.name}", file)

    return pinned


def verify_pinned_inputs(pinned):
    for url_path, (src, expected_sha, _) in pinned.items():
        if not src.is_file():
            raise RuntimeError(f"Pinned input removed during capture: {src} ({url_path})")
        actual = render_inputs.digest(src)
        if actual != expected_sha:
            raise RuntimeError(f"Pinned input changed during capture: {src} ({url_path})")


class RootHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?", 1)[0] == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def translate_path(self, path):
        from urllib.parse import unquote, urlsplit
        clean = unquote(urlsplit(path).path)
        if clean in self.inputs:
            return str(self.inputs[clean])
        if clean.startswith("/shared/"):
            root = (REPO_ROOT / "shared").resolve()
            target = (root / clean[len("/shared/"):]).resolve()
            if target.is_relative_to(root):
                return str(target)
            return str(root / "__not_found__")
        return super().translate_path(path)

    def __init__(self, *args, root_dir=None, inputs=None, **kwargs):
        self.inputs = inputs or {}
        super().__init__(*args, directory=str(root_dir), **kwargs)

    def log_message(self, *args):
        pass


class _BacklogHTTPServer(ThreadingHTTPServer):
    request_queue_size = 128


def start_server(root_dir: Path, inputs=None):
    handler = lambda *args, **kwargs: RootHandler(*args, root_dir=root_dir, inputs=inputs, **kwargs)
    srv = _BacklogHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def browser_options(playwright):
    if Path(playwright.chromium.executable_path).exists():
        return {}
    for channel, path in [
        ("chrome", Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")),
        ("msedge", Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")),
    ]:
        if path.exists():
            return {"channel": channel}
    return {}


def echo_voice_identity(script, source_sha256=None):
    base = render_inputs.voice_identity(script)
    payload = {"base": base, "audioSource": script.get("audioSource"), "source_sha256": source_sha256}
    return render_inputs.hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def verify_echo_audio_bundle(project: Path):
    script = read_json_no_bom(project / "script.json")
    prov_path = project / "data" / render_inputs.PROVENANCE
    prov = render_inputs.read(prov_path) if prov_path.is_file() else {}
    render_inputs.verify_audio_source(project, script, prov)
    if prov.get("mode") == "imported":
        src_rel = script.get("audioSource") or prov.get("source_path")
        if not src_rel:
            raise ValueError("Imported audio bundle missing source_path. Re-run --audio --import-audio.")
        src_path = Path(src_rel) if Path(src_rel).is_absolute() else (project / src_rel)
        if not src_path.is_file():
            raise ValueError(f"Imported audio source missing: {src_path}")
        cur_sha = render_inputs.digest(src_path)
        if cur_sha != prov.get("source_sha256"):
            raise ValueError("Imported audio source changed. Re-run --audio --import-audio.")
        if prov.get("echo_reuse_sha256") != echo_voice_identity(script, cur_sha):
            raise ValueError("Script narration changed after imported audio alignment. Re-run --audio --import-audio.")
    return render_inputs.verify_bundle(project)


def build_audio(project: Path, import_audio: str = ""):
    py = str(VENV_PY) if VENV_PY.exists() else sys.executable
    script = read_json_no_bom(project / "script.json")
    src_arg = import_audio or script.get("audioSource", "")
    if not src_arg:
        render_inputs.prepare_audio(project, py, render_inputs.VOICE_SCRIPT, render_inputs.WORDS_SCRIPT)
        return

    src_path = Path(src_arg) if Path(src_arg).is_absolute() else (project / src_arg)
    if not src_path.is_file():
        raise SystemExit(f"Imported audio source not found: {src_path}")
    src_sha = render_inputs.digest(src_path)
    data = project / "data"
    data.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="echo-import-audio-") as folder:
        root = Path(folder)
        (root / "data").mkdir()
        shutil.copyfile(project / "script.json", root / "script.json")
        norm_wav = root / "data" / "narration.wav"
        speed = float(script.get("speed", 1.0) or 1.0)
        tempo_args = render_inputs.build_atempo_filter(speed)
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(src_path),
            *tempo_args,
            "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(norm_wav)
        ], check=True)
        subprocess.run([py, str(render_inputs.WORDS_SCRIPT), str(root)], check=True)
        staged = root / "data"
        prov_path = staged / render_inputs.PROVENANCE
        prov = render_inputs.read(prov_path) if prov_path.is_file() else {"method": "imported_whisper"}
        prov.update({
            "mode": "imported",
            "voice": script.get("voice", "imported"),
            "source_path": str(src_arg),
            "source_sha256": src_sha,
            "voice_sha256": render_inputs.voice_identity(script),
            "echo_reuse_sha256": echo_voice_identity(script, src_sha),
            "files": {name: render_inputs.digest(staged / name) for name in render_inputs.DATA_FILES},
        })
        render_inputs.write_json(prov_path, prov)
        render_inputs.verify_bundle(root)
        with render_inputs.workspace_lock(data / ".audio.sqlite"):
            current = read_json_no_bom(project / "script.json")
            if echo_voice_identity(current, render_inputs.digest(src_path)) != prov["echo_reuse_sha256"]:
                raise ValueError("Script or imported source changed during alignment")
            render_inputs.write_json(data / render_inputs.PROVENANCE, {"pending": True})
            for name in (*render_inputs.DATA_FILES, "words.txt", render_inputs.PROVENANCE):
                if (staged / name).is_file():
                    render_inputs.atomic_copy(staged / name, data / name)


def ffprobe_info(path: Path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt",
        "-of", "json", str(path)
    ], text=True)
    return json.loads(out)


async def run_browser(project: Path, args, quality_attempt=None):
    evidence_intake.verify_evidence_manifest(project)
    if args.check or args.stills:
        verify_echo_audio_bundle(project)
        return await render_browser(project, args, quality_attempt)
    verify_echo_audio_bundle(project)
    with tempfile.TemporaryDirectory(prefix="echo-inputs-") as folder:
        inputs = Path(folder)
        timing = render_inputs.snapshot(project, inputs)
        pinned = pin_transitive_inputs(project, inputs)
        if quality_attempt:
            quality_attempt.bind_inputs(inputs)
        return await render_browser(project, args, quality_attempt, inputs=inputs, timing=timing, pinned=pinned)


async def render_browser(project: Path, args, quality_attempt=None, inputs=None, timing=None, pinned=None):
    from playwright.async_api import async_playwright
    rel_proj = project.resolve().relative_to(ENGINE_DIR.resolve()).as_posix()
    overrides = {
        f"/{rel_proj}/{name}": inputs / name
        for name in ("index.html", "script.json", "story.js", "data/lines.json", "data/words.json",
                     f"data/{render_inputs.PROVENANCE}")
        if inputs and (inputs / name).is_file()
    }
    if pinned:
        for url_path, (_, _, dst) in pinned.items():
            overrides[url_path] = dst

    srv, port = start_server(ENGINE_DIR, overrides)
    started = time.perf_counter()
    profile = {}
    script_meta = read_json_no_bom((inputs or project) / "script.json")
    landscape = bool(getattr(args, "landscape", False) or script_meta.get("picture") == "16:9")
    echo_profile = "echo-landscape-v1" if landscape else "echo-v1"
    vp_w, vp_h = (1920, 1080) if landscape else (1080, 1920)
    url = f"http://127.0.0.1:{port}/{rel_proj}/index.html?capture=1" + ("&landscape=1" if landscape else "")
    errors = []

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**browser_options(p), args=[
                "--force-color-profile=srgb",
                "--disable-webgl",
                "--disable-accelerated-2d-canvas",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
            ])
            ctx = await browser.new_context(viewport={"width": vp_w, "height": vp_h}, device_scale_factor=1)
            page = await ctx.new_page()
            await page.route(
                "**/*",
                lambda route: route.continue_()
                if route.request.url.startswith((f"http://127.0.0.1:{port}/", "data:"))
                else route.abort(),
            )
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
            page.on("requestfailed", lambda r: errors.append(f"requestfailed: {r.url} ({r.failure})"))
            page.on("response", lambda r: errors.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 else None)
            page.on("console", lambda m: errors.append("console.error: " + m.text) if m.type == "error" else None)

            await page.goto(url, wait_until="networkidle")
            try:
                await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=30000)
            except Exception as exc:
                boot_state = await page.evaluate("window.OP ? {ready: !!window.OP.ready, bootError: window.OP.bootError || null} : null")
                diag = "\n".join(errors) if errors else "no console/page/network errors recorded"
                raise SystemExit(f"Boot timeout ({type(exc).__name__}) at {url}; OP={boot_state}\n{diag}") from exc
            boot_err = await page.evaluate("window.OP.bootError || null")
            if boot_err or errors:
                raise SystemExit("Boot/Page errors:\n" + str(boot_err or "") + "\n" + "\n".join(errors))

            dur = float(await page.evaluate("window.OP.duration()"))
            shots = await page.evaluate("window.OP.shots()")
            caps = await page.evaluate("window.OP.captions()")

            if args.check:
                await gateway.inspect_project(page, project, dur, shots, caps)
                if errors:
                    raise SystemExit("Runtime errors during sweep:\n" + "\n".join(errors))
                advisories = []
                own = await page.evaluate("window.OP.captionOwnership ? window.OP.captionOwnership() : null")
                if own and own.get("totalWords", 0) > 0 and dur >= 15.0 and not landscape:
                    words_n = own["totalWords"]
                    wpm = words_n / (dur / 60.0)
                    motion_pct = 100.0 * own.get("motionCount", 0) / words_n
                    if words_n > 90:
                        advisories.append(f"word_count={words_n} (>90; top ECHO target is 70-82 words)")
                    if dur > 39.0 or dur < 26.0:
                        advisories.append(f"duration={dur:.1f}s (top ECHO sweet spot is 33-37s)")
                    if wpm > 152.0:
                        advisories.append(f"wpm={wpm:.1f} (fast read; top ECHO target is 120-138 WPM)")
                    if motion_pct < 20.0:
                        advisories.append(f"kinetic_pct={motion_pct:.0f}% (<20%; top ECHO target is 40-50% open kinetic type)")
                payload = {
                    "ok": True,
                    "duration": round(dur, 3),
                    "shots": len(shots),
                    "captions": len(caps),
                    "errors": 0,
                }
                if advisories:
                    payload["echo_advisories"] = advisories
                print(json.dumps(payload, indent=2))
                if not args.stills:
                    await browser.close()
                    return

            if args.stills:
                stills_dir = project / "stills"
                stills_dir.mkdir(parents=True, exist_ok=True)
                if args.times:
                    toks = [x.strip() for x in args.times.split(",") if x.strip()]
                    if len(toks) == 1 and toks[0].lower() == "shots" and shots:
                        times = [max(0.0, min(dur - 0.01, (s["at"] + s["end"]) * 0.5)) for s in shots]
                    else:
                        times = []
                        for p in toks:
                            if "-" in p and not p.startswith("-"):
                                a_s, b_s = p.split("-", 1)
                                lo, hi = sorted((float(a_s), float(b_s)))
                                times.extend(lo + (hi - lo) * (k / 3.0) for k in range(4))
                            else:
                                times.append(float(p))
                else:
                    times = [0.5, dur * 0.25, dur * 0.50, dur * 0.75, max(0.5, dur * 0.95)]
                saved = []
                for idx, st in enumerate(times):
                    st = max(0.0, min(dur - 0.01, st))
                    b64 = await page.evaluate(f"window.OP.frame({st:.4f}, 0.95, false)")
                    raw = base64.b64decode(b64.split(",", 1)[1])
                    p_out = stills_dir / f"still_{idx:02d}_{st:05.2f}s.png"
                    p_out.write_bytes(raw)
                    saved.append((st, p_out))

                for tag, st in [("safezone_hook", min(0.8, dur * 0.1)), ("safezone_mid", dur * 0.55)]:
                    b64 = await page.evaluate(f"window.OP.frame({st:.4f}, 0.95, true)")
                    raw = base64.b64decode(b64.split(",", 1)[1])
                    (stills_dir / f"{tag}.png").write_bytes(raw)

                from PIL import Image, ImageDraw
                import math as _math
                tw, th = (640, 360) if landscape else (360, 640)
                cols = min(len(saved), 4 if landscape else len(saved))
                rows = max(1, _math.ceil(len(saved) / max(1, cols)))
                sheet = Image.new("RGB", (cols * tw + (cols + 1) * 16, rows * (th + 40) + 16), (17, 17, 16))
                draw = ImageDraw.Draw(sheet)
                for i, (st, fp) in enumerate(saved):
                    im = Image.open(fp).convert("RGB").resize((tw, th), Image.LANCZOS)
                    r, c = divmod(i, cols)
                    x = 16 + c * (tw + 16)
                    y = 16 + r * (th + 40)
                    sheet.paste(im, (x, y))
                    draw.text((x, y + th + 8), f"t = {st:.2f}s ({int(round(st / dur * 100))}%)", fill=(240, 120, 74))
                contact_path = stills_dir / "contact.png"
                sheet.save(contact_path)
                try:
                    from gateway.quality.history import project_metadata
                    from gateway.quality.return_path import echo_preview_trace, preview
                    trace = await echo_preview_trace(page, dur)
                    render_inputs.write_json(stills_dir / "sie-trace.json", trace)
                    preview(project, project_metadata(project), trace)
                except Exception as exc:
                    print(f"QUALITY INCOMPLETE: {exc}", file=sys.stderr)
                print(json.dumps({"stills": [str(p) for _, p in saved], "contact": str(contact_path)}, indent=2))
                await browser.close()
                return

            fps = args.fps
            if quality_attempt:
                await quality_attempt.capture(page)
            trace = quality_attempt.trace if quality_attempt else None
            technical = await gateway.inspect_project(page, inputs or project, dur, shots, caps, trace=trace, profile=echo_profile)
            technical["timing_provenance"] = timing
            if errors:
                raise SystemExit("Gateway browser inspection failed:\n" + "\n".join(errors))
            total_frames = int(round(dur * fps))
            renders_dir = project / "renders"
            renders_dir.mkdir(parents=True, exist_ok=True)
            from shared.media_paths import default_staging_path
            target = Path(args.out) if args.out else default_staging_path("echo", project.name, "staging", repo_root=REPO_ROOT)
            prior_target_sha256 = render_inputs.digest(target) if target.is_file() else None
            final_mp4 = gateway.new_candidate(project, target)
            if quality_attempt:
                quality_attempt.stage(final_mp4)
            scratch = final_mp4.parent / "work"
            scratch.mkdir()
            raw_mp4 = scratch / "video_raw.mp4"
            sfx_wav = scratch / "sfx.wav"

            print(f"Rendering {total_frames} frames ({dur:.2f}s @ {fps}fps)...")
            cue_types = expand_foley_types(await page.evaluate("window.OP.foleyTypes?.() ?? []"))
            samples = await asyncio.to_thread(load_samples, cue_types, renders_dir / "foley")
            sfx_info = await page.evaluate("samples => OP.renderSfx(48000, samples)", samples or None)
            with wave.open(str(sfx_wav), "wb") as wv:
                wv.setnchannels(2)
                wv.setsampwidth(2)
                wv.setframerate(48000)
                off = 0
                step = 1 << 20
                while off < sfx_info["bytes"]:
                    b64 = await page.evaluate(f"window.OP.sfxChunk({off}, {step})")
                    wv.writeframes(base64.b64decode(b64))
                    off += step

            profile["sfx_s"] = round(time.perf_counter() - started, 3)
            profile.update(await frame_encoder.encode(page, raw_mp4, fps, total_frames, args.draft))
            if errors:
                raise SystemExit("Runtime errors during render:\n" + "\n".join(errors))
            if pinned:
                verify_pinned_inputs(pinned)
            await browser.close()

        mix_started = time.perf_counter()
        nar_wav = inputs / "data" / "narration.wav"
        mix_wav = scratch / "mix.wav"
        bgm_wav = None
        try:
            script_cfg = read_json_no_bom(inputs / "script.json")
            if script_cfg.get("bgm"):
                from shared.earshot_sfx import _load_bgm_engine
                bgm_mod = _load_bgm_engine()
                if bgm_mod is not None:
                    bgm_wav = bgm_mod.render_bgm_from_script(script_cfg, dur, scratch / "bgm_bed.wav", engine="echo")
        except Exception as exc:
            print(f"BGM engine bed skipped: {exc}", file=sys.stderr)
        if nar_wav.exists():
            pre_mix = scratch / "pre_mix.wav"
            nar_lvl = measure_audio_levels(nar_wav)
            sfx_lvl = measure_audio_levels(sfx_wav)
            nar_target_rms = -17.5
            nar_gain_db = _clamp_gain(nar_target_rms - nar_lvl["mean_db"], -12.0, 15.0) if nar_lvl["mean_db"] is not None else 0.0
            sfx_has_signal = sfx_lvl["max_db"] is not None and sfx_lvl["max_db"] > -50.0
            sfx_gain_db = _clamp_gain(-10.5 - sfx_lvl["max_db"], -12.0, 12.0) if sfx_has_signal else 0.0
            mix_report = {
                "nar_raw": nar_lvl, "nar_gain_db": nar_gain_db,
                "sfx_raw": sfx_lvl, "sfx_gain_db": sfx_gain_db,
            }
            if bgm_wav is not None and bgm_wav.is_file():
                bgm_lvl = measure_audio_levels(bgm_wav)
                bgm_target_rms = nar_target_rms - 13.0  # ~-30.5 dB RMS pre-duck (~13 dB below voice)
                bgm_gain_db = _clamp_gain(bgm_target_rms - bgm_lvl["mean_db"], -24.0, 12.0) if bgm_lvl["mean_db"] is not None else -6.0
                mix_report.update({"bgm_raw": bgm_lvl, "bgm_gain_db": bgm_gain_db})
                duck_flt = (
                    f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={nar_gain_db}dB,"
                    f"alimiter=limit=0.84:level=false,asplit=2[va][sc];"
                    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={sfx_gain_db}dB[sx];"
                    f"[2:a]aresample=48000,aformat=channel_layouts=stereo,volume={bgm_gain_db}dB,"
                    f"equalizer=f=1200:t=q:w=1.2:g=-4[bg];"
                    f"[bg][sc]sidechaincompress=threshold=0.04:ratio=3.0:attack=20:release=340[bgd];"
                    f"[va][sx][bgd]amix=inputs=3:normalize=0:duration=first[mix]"
                )
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y",
                    "-i", str(nar_wav), "-i", str(sfx_wav), "-i", str(bgm_wav),
                    "-filter_complex", duck_flt, "-map", "[mix]", str(pre_mix)
                ], check=True)
            else:
                duck_flt = (
                    f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={nar_gain_db}dB,"
                    f"alimiter=limit=0.84:level=false[va];"
                    f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={sfx_gain_db}dB[sx];"
                    f"[va][sx]amix=inputs=2:normalize=0:duration=first[mix]"
                )
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y",
                    "-i", str(nar_wav), "-i", str(sfx_wav),
                    "-filter_complex", duck_flt, "-map", "[mix]", str(pre_mix)
                ], check=True)
            profile["voice_relative_mix"] = mix_report
        else:
            pre_mix = sfx_wav

        p1 = subprocess.run([
            "ffmpeg", "-nostats", "-i", str(pre_mix),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-"
        ], capture_output=True, text=True, check=True)
        m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
        norm_af = build_norm_af(json.loads(m.group(0)) if m else None)

        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(pre_mix),
            "-af", norm_af, "-c:a", "pcm_s16le", str(mix_wav)
        ], check=True)

        subprocess.run([
            "ffmpeg", "-v", "error", "-y",
            "-i", str(raw_mp4), "-i", str(mix_wav),
            "-map", "0:v", "-map", "1:a",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", str(final_mp4),
        ], check=True)

        probe = ffprobe_info(final_mp4)
        spot_jpg = final_mp4.parent / "spot_check.jpg"
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-ss", f"{dur * 0.5:.2f}",
            "-i", str(final_mp4), "-frames:v", "1", "-q:v", "2", str(spot_jpg)
        ], check=True)
        profile["mix_mux_and_spot_check_s"] = round(time.perf_counter() - mix_started, 3)
        gateway.prepare(final_mp4, target, project, dur, shots, probe, technical, sfx=sfx_wav,
                        prior_target_sha256=prior_target_sha256, profile=echo_profile,
                        narration=inputs / "data" / "narration.wav")
        render_inputs.write_json(final_mp4.parent / "render-profile.json", profile)
        rp_path = final_mp4.parent / "refining-pass.json"
        staged_path = final_mp4
        if rp_path.is_file():
            try:
                from shared.media_paths import resolve_candidate_media
                rp_doc = read_json_no_bom(rp_path)
                staged_path = resolve_candidate_media(final_mp4.parent, expected_sha256=rp_doc.get("sha256")).path
            except Exception:
                pass
        print(json.dumps({
            "candidate": str(staged_path),
            "target": str(target) if args.out else str(staged_path),
            "prior_target_sha256": prior_target_sha256,
            "spot_check": str(spot_jpg),
            "ffprobe": probe,
        }, indent=2))
    finally:
        srv.shutdown()


def main():
    ensure_ffmpeg_path()
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--audio", action="store_true")
    ap.add_argument("--import-audio", default="")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--times", default="")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--landscape", action="store_true")
    ap.add_argument("--refine", action=argparse.BooleanOptionalAction, default=None)
    ap.add_argument("--out", default="")
    args = ap.parse_args()
    if args.fps != 30:
        ap.error("ECHO capture uses the Gateway delivery rate of 30 fps")

    proj = Path(args.project)
    if not proj.is_absolute():
        proj = ENGINE_DIR / args.project
    if not proj.is_dir():
        raise SystemExit(f"Project folder not found: {proj}")
    read_json_no_bom(proj / "script.json")

    if args.audio:
        build_audio(proj, args.import_audio)
        return
    if args.check or args.stills:
        asyncio.run(run_browser(proj, args))
    else:
        try:
            from gateway.quality.integration import run_attempt
        except ImportError as exc:
            print(f"QUALITY INCOMPLETE: {exc}", file=sys.stderr)
            asyncio.run(run_browser(proj, args))
        else:
            run_attempt(proj, run_browser, args)


if __name__ == "__main__":
    main()
