"""Minimalism Engine — Deterministic Audio-First Video Renderer & Gate 1-5 QA Runner.

Usage:
  python scripts/render.py demo --audio         # Generate Kokoro voiceover + Whisper word timings
  python scripts/render.py demo --check         # Boot headless Chromium, validate timeline & zero errors
  python scripts/render.py demo --stills        # Export keyframe stills + safe-zone overlay + contact.png
  python scripts/render.py demo                 # Full 30fps render + -14 LUFS mix + ffprobe Gate 5 check
"""
import argparse
import asyncio
import base64
import json
import os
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
from shared import evidence_intake, render_inputs, frame_encoder  # noqa: E402
VENV_PY = Path(r"C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe")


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


class RootHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?", 1)[0] == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def translate_path(self, path):
        # Engine-local preview URLs also expose the common illustration modules.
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


class PreviewServer(ThreadingHTTPServer):
    # Chromium opens parallel module/font connections during a cold boot.
    request_queue_size = 64


def start_server(root_dir: Path, inputs=None):
    handler = lambda *args, **kwargs: RootHandler(*args, root_dir=root_dir, inputs=inputs, **kwargs)
    srv = PreviewServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def browser_options(playwright):
    """Use installed Chrome/Edge when Playwright's bundled Chromium is absent."""
    if Path(playwright.chromium.executable_path).exists():
        return {}
    for channel, path in [
        ("chrome", Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")),
        ("msedge", Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")),
    ]:
        if path.exists():
            return {"channel": channel}
    return {}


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
    speed = float(script.get("speed", 1.0) or 1.0)
    tempo_args = render_inputs.build_atempo_filter(speed)
    data = project / "data"
    data.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="dexon-import-audio-") as folder:
        root = Path(folder)
        (root / "data").mkdir()
        shutil.copyfile(project / "script.json", root / "script.json")
        norm_wav = root / "data" / "narration.wav"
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
            "voice": script.get("voice", "elevenlabs"),
            "speed": speed,
            "source_path": str(src_arg),
            "source_sha256": src_sha,
            "voice_sha256": render_inputs.voice_identity(script),
            "files": {name: render_inputs.digest(staged / name) for name in render_inputs.DATA_FILES},
        })
        render_inputs.write_json(prov_path, prov)
        render_inputs.verify_bundle(root)
        with render_inputs.workspace_lock(data / ".audio.sqlite"):
            render_inputs.write_json(data / render_inputs.PROVENANCE, {"pending": True})
            for name in (*render_inputs.DATA_FILES, "words.txt", render_inputs.PROVENANCE):
                if (staged / name).is_file():
                    render_inputs.atomic_copy(staged / name, data / name)


def parse_times(raw: str, dur: float, shots=None):
    """Parse comma-separated timestamps, 'a-b' time ranges, or 'shots' midpoints."""
    token_str = (raw or "").strip()
    if not token_str:
        return [0.5, dur * 0.25, dur * 0.50, dur * 0.75, max(0.5, dur * 0.95)]
    if token_str.lower() == "shots" and shots:
        return [max(0.0, min(dur - 0.01, (s["at"] + s["end"]) * 0.5)) for s in shots]
    out = []
    for part in token_str.split(","):
        p = part.strip()
        if not p:
            continue
        if "-" in p and not p.startswith("-"):
            a_str, b_str = p.split("-", 1)
            a, b = float(a_str.strip()), float(b_str.strip())
            lo, hi = min(a, b), max(a, b)
            steps = 4
            for k in range(steps):
                out.append(lo + (hi - lo) * (k / max(1, steps - 1)))
        else:
            out.append(float(p))
    return out


def ffprobe_info(path: Path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt",
        "-of", "json", str(path)
    ], text=True)
    return json.loads(out)


async def run_browser(project: Path, args, quality_attempt=None):
    if args.check or args.stills:
        return await render_browser(project, args, quality_attempt)
    with tempfile.TemporaryDirectory(prefix="faceless-inputs-") as folder:
        inputs = Path(folder)
        try:
            timing = render_inputs.snapshot(project, inputs)
        except (ValueError, OSError, KeyError, TypeError) as exc:
            raise gateway.refining.GateError(f"Invalid render inputs: {exc}") from exc
        if quality_attempt:
            quality_attempt.bind_inputs(inputs)
        return await render_browser(project, args, quality_attempt, inputs, timing)


async def render_browser(project, args, quality_attempt, inputs=None, timing=None):
    from playwright.async_api import async_playwright
    try:
        evidence = evidence_intake.verify_evidence_manifest(project)
    except evidence_intake.EvidenceIntakeError as exc:
        raise gateway.refining.GateError(f"Screenshot evidence for {project.name}: {exc}") from exc
    entries = [{key: value for key, value in entry.items() if key != "resolved_path"}
               for entry in evidence["entries"]]
    rel_proj = project.resolve().relative_to(ENGINE_DIR.resolve()).as_posix()
    overrides = {f"/{rel_proj}/{name}": inputs / name
                 for name in ("index.html", "script.json", "story.js", "data/lines.json", "data/words.json")
                 if inputs and (inputs / name).is_file()}
    if inputs:
        for entry in evidence["entries"]:
            relative = f"assets/evidence/{entry['file']}"
            snapshot = inputs / relative
            snapshot.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(entry["resolved_path"], snapshot)
            if evidence_intake.sha256_file(snapshot) != entry["sha256"]:
                raise gateway.refining.GateError(f"Screenshot changed while staging {entry['shot']} / {entry['file']}")
            overrides[f"/{rel_proj}/{relative}"] = snapshot
    srv, port = start_server(ENGINE_DIR, overrides)
    started = time.perf_counter()
    profile = {}
    url = f"http://127.0.0.1:{port}/{rel_proj}/index.html?capture=1"
    errors = []

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**browser_options(p), args=[
                "--force-color-profile=srgb",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
            ])
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            if evidence["present"]:
                # Evidence projects use captured files even when their sources are online.
                origin = f"http://127.0.0.1:{port}/"

                async def offline_route(route):
                    if route.request.url.startswith(origin):
                        await route.continue_()
                    else:
                        await route.abort()

                await ctx.route("**/*", offline_route)
            page = await ctx.new_page()
            await page.add_init_script(f"window.__minimalismEvidence = {json.dumps(entries)};")
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
            page.on("console", lambda m: errors.append("console.error: " + m.text) if m.type == "error" else None)

            await page.goto(url, wait_until="domcontentloaded")
            try:
                await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=60000)
            except Exception as exc:
                state = await page.evaluate("window.OP ? {ready: !!window.OP.ready, bootError: window.OP.bootError || null} : null")
                raise SystemExit(f"Engine boot timed out ({exc}); state={state}; errors={errors}") from exc
            boot_err = await page.evaluate("window.OP.bootError || null")
            if boot_err or errors:
                raise SystemExit("Boot/Page errors:\n" + str(boot_err or "") + "\n" + "\n".join(errors))

            dur = float(await page.evaluate("window.OP.duration()"))
            shots = await page.evaluate("window.OP.shots()")
            caps = await page.evaluate("window.OP.captions()")

            if args.check:
                t = 0.0
                while t < dur:
                    await page.evaluate(f"window.OP.draw({t:.4f})")
                    t += 0.25
                if errors:
                    raise SystemExit("Runtime errors during sweep:\n" + "\n".join(errors))
                cams = await page.evaluate("window.OP.gatewayCameras?.() ?? []")
                gateway.preflight(dur, shots, caps, cams, inputs or project)
                unstable = await page.evaluate("""(shots) => {
                    const anchors = shots.map(s => (s.at + s.end) / 2);
                    const before = anchors.map(t => OP.frame(t, 0.8));
                    for (let i = shots.length - 1; i >= 0; i--) OP.draw(anchors[i]);
                    return shots.filter((s, i) => OP.frame(anchors[i], 0.8) !== before[i]).map(s => s.id);
                }""", shots)
                if unstable:
                    raise SystemExit(f"Non-deterministic shots detected in --check: {unstable}")
                warnings = []
                tok_file = project / "production" / "tokenizer.json"
                story_file = project / "story.js"
                if tok_file.is_file() and story_file.is_file():
                    import re as _re
                    tok_doc = read_json_no_bom(tok_file)
                    story_src = story_file.read_text(encoding="utf-8-sig")
                    cd_map = tok_doc.get("cooldown_active_archetypes") or {}
                    matched_ids = set(tok_doc.get("summary", {}).get("library_archetypes_matched") or [])
                    for key in ("drawCityWorld", "statCard", "nodeGraph", "swissSplitCompare", "checklistGrid", "miniTelemetry"):
                        if _re.search(rf"\b{_re.escape(key)}\b", story_src):
                            if key.casefold() in cd_map:
                                warnings.append(f"COOLDOWN REUSE: {key} used in {', '.join(cd_map[key.casefold()])}")
                            elif key in {"statCard", "nodeGraph", "swissSplitCompare", "checklistGrid"} and not (
                                {"finance_money_kpi", "network_hub", "comparison_split", "checklist_progress"} & matched_ids
                            ):
                                warnings.append(f"UNMATCHED GENERIC WIDGET: {key} not matched by tokenizer; verify storyline fit vs bespoke registerEntity")
                out_check = {
                    "ok": True,
                    "duration": round(dur, 3),
                    "shots": len(shots),
                    "captions": len(caps),
                    "errors": 0,
                }
                if warnings:
                    out_check["warnings"] = warnings
                print(json.dumps(out_check, indent=2))
                if not args.stills:
                    await browser.close()
                    return

            if args.stills:
                stills_dir = project / "stills"
                stills_dir.mkdir(parents=True, exist_ok=True)
                times = parse_times(args.times, dur, shots)
                saved = []
                for idx, st in enumerate(times):
                    st = max(0.0, min(dur - 0.01, st))
                    b64 = await page.evaluate(f"window.OP.frame({st:.4f}, 1, false)")
                    raw = base64.b64decode(b64.split(",", 1)[1])
                    p_out = stills_dir / f"still_{idx:02d}_{st:05.2f}s.png"
                    p_out.write_bytes(raw)
                    saved.append((st, p_out))

                # Safe-zone overlay check at mid-video + hook
                for tag, st in [("safezone_hook", min(0.8, dur * 0.1)), ("safezone_mid", dur * 0.55)]:
                    b64 = await page.evaluate(f"window.OP.frame({st:.4f}, 1, true)")
                    raw = base64.b64decode(b64.split(",", 1)[1])
                    (stills_dir / f"{tag}.png").write_bytes(raw)

                # Build contact sheet
                from PIL import Image, ImageDraw
                tw, th = 360, 640
                cols = len(saved)
                sheet = Image.new("RGB", (cols * tw + (cols + 1) * 16, th + 56), (24, 26, 30))
                draw = ImageDraw.Draw(sheet)
                for i, (st, fp) in enumerate(saved):
                    im = Image.open(fp).convert("RGB").resize((tw, th), Image.LANCZOS)
                    x = 16 + i * (tw + 16)
                    sheet.paste(im, (x, 16))
                    draw.text((x, th + 24), f"t = {st:.2f}s ({int(round(st / dur * 100))}%)", fill=(244, 241, 234))
                contact_path = stills_dir / "contact.png"
                sheet.save(contact_path)
                report = {"stills": [str(p) for _, p in saved], "contact": str(contact_path)}
                proof = await page.evaluate("""async times => {
                    if (!window.OP.previewCaptions) return null;
                    const {captionProof} = await import('/core/dexon-proof.js');
                    return captionProof(times);
                }""", [st for st, _ in saved])
                if proof:
                    proof_path = stills_dir / "caption-proof.png"
                    proof_path.write_bytes(base64.b64decode(proof.split(",", 1)[1]))
                    report["caption_proof"] = str(proof_path)
                print(json.dumps(report, indent=2))
                await browser.close()
                return

            # Full renders are candidates until the ordered gateway releases them.
            fps = int(args.fps)
            if fps != 30:
                raise SystemExit("Gateway delivery requires 30 fps")
            if quality_attempt:
                await quality_attempt.capture(page)
            trace = quality_attempt.trace if quality_attempt else None
            technical = await gateway.inspect_project(page, inputs or project, dur, shots, caps, trace=trace)
            technical["timing_provenance"] = timing
            if timing and timing.get("estimated_word_indices"):
                words = render_inputs.read(inputs / "data/words.json")
                cues = await page.evaluate("() => [...(OP.cues?.() ?? []), ...(OP.qualityCues?.() ?? [])]")
                estimated = {round(words[i]["s"], 3): words[i] for i in timing["estimated_word_indices"]}
                technical["estimated_cue_anchors"] = [
                    {"cue": cue.get("id") or cue.get("type"), "at": at, "word": estimated[at]["w"]}
                    for cue in cues if isinstance(cue.get("at", cue.get("t")), (int, float))
                    if (at := round(cue.get("at", cue.get("t")), 3)) in estimated
                ]
            profile["browser_and_preflight_s"] = round(time.perf_counter()-started, 3)
            if errors:
                raise SystemExit("Gateway browser inspection failed:\n" + "\n".join(errors))
            total_frames = int(round(dur * fps))
            renders_dir = project / "renders"
            renders_dir.mkdir(parents=True, exist_ok=True)
            from shared.media_paths import default_staging_path
            target = Path(args.out) if args.out else default_staging_path("minimalism", project.name, "staging", repo_root=REPO_ROOT)
            prior_target_sha256 = render_inputs.digest(target) if target.is_file() else None
            final_mp4 = gateway.new_candidate(project, target)
            scratch = final_mp4.parent / "work"
            scratch.mkdir()
            raw_mp4 = scratch / "video_raw.mp4"
            sfx_wav = scratch / "sfx.wav"
            if quality_attempt:
                quality_attempt.stage(final_mp4)

            print(f"Rendering {total_frames} frames ({dur:.2f}s @ {fps}fps)...")
            cue_types = await page.evaluate("window.OP.foleyTypes?.() ?? []")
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

            profile["sfx_s"] = round(time.perf_counter()-started-profile["browser_and_preflight_s"], 3)
            profile.update(await frame_encoder.encode(page, raw_mp4, fps, total_frames, args.draft))

            if errors:
                raise SystemExit("Runtime errors during render:\n" + "\n".join(errors))

            await browser.close()

        # Audio mix: optional bgm-engine Type-1 bed (+ segments) + Type-2 cue SFX, sidechain-ducked under voiceover + 2-pass -14.0 LUFS mastering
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
                    bgm_wav = bgm_mod.render_bgm_from_script(script_cfg, dur, scratch / "bgm_bed.wav", engine="dexon")
        except Exception as exc:
            print(f"BGM engine bed skipped: {exc}", file=sys.stderr)
        if nar_wav.exists():
            pre_mix = scratch / "pre_mix.wav"
            if bgm_wav is not None and bgm_wav.is_file():
                duck_flt = (
                    "[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[va][sc];"
                    "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.85[sx];"
                    "[2:a]aresample=48000,aformat=channel_layouts=stereo[bg];"
                    "[sx][bg]amix=inputs=2:normalize=0:duration=first[fxbg];"
                    "[fxbg][sc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=260[fxd];"
                    "[va][fxd]amix=inputs=2:normalize=0:duration=first[mix]"
                )
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y",
                    "-i", str(nar_wav), "-i", str(sfx_wav), "-i", str(bgm_wav),
                    "-filter_complex", duck_flt, "-map", "[mix]", str(pre_mix)
                ], check=True)
            else:
                duck_flt = (
                    "[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[va][sc];"
                    "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.85[sx];"
                    "[sx][sc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=240[sxd];"
                    "[va][sxd]amix=inputs=2:normalize=0:duration=first[mix]"
                )
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y",
                    "-i", str(nar_wav), "-i", str(sfx_wav),
                    "-filter_complex", duck_flt, "-map", "[mix]", str(pre_mix)
                ], check=True)
        else:
            pre_mix = sfx_wav

        # Pass 1: measure loudness (target -1.5 dBTP so AAC inter-sample peaks stay <= -1.0 dBTP)
        p1 = subprocess.run([
            "ffmpeg", "-nostats", "-i", str(pre_mix),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-"
        ], capture_output=True, text=True, check=True)
        import re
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

        # Gate 5 ffprobe verification + spot-check frame extraction
        probe = ffprobe_info(final_mp4)
        spot_jpg = final_mp4.parent / "spot_check.jpg"
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-ss", f"{dur * 0.5:.2f}",
            "-i", str(final_mp4), "-frames:v", "1", "-q:v", "2", str(spot_jpg)
        ], check=True)
        profile["mix_mux_and_spot_check_s"] = round(time.perf_counter()-mix_started, 3)
        diagnostics_start = time.perf_counter()
        gateway.prepare(final_mp4, target, inputs, dur, shots, probe, technical, sfx=sfx_wav,
                        prior_target_sha256=prior_target_sha256)
        profile["gateway_s"] = round(time.perf_counter()-diagnostics_start, 3)
        render_inputs.write_json(final_mp4.parent / "render-profile.json", profile)
        if not quality_attempt or not quality_attempt.plan:
            try:
                render_inputs.publish_preview(project, inputs, mix_wav)
            except (OSError, render_inputs.sqlite3.Error) as exc:
                print(f"Preview mix update unavailable: {exc}", file=sys.stderr)
        print(json.dumps({
            "candidate": str(final_mp4),
            "spot_check": str(spot_jpg),
            "ffprobe": probe,
        }, indent=2))
    finally:
        srv.shutdown()
        srv.server_close()


def main():
    ensure_ffmpeg_path()
    ap = argparse.ArgumentParser()
    ap.add_argument("project", help="Project folder inside minimalism-engine (e.g. demo)")
    ap.add_argument("--audio", action="store_true", help="Generate voiceover + word timings first")
    ap.add_argument("--import-audio", default="", help="Import an ElevenLabs voicenote MP3/WAV (applies script.json speed via pitch-preserved atempo)")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--times", help="Comma-separated still times in seconds")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--out", help="Output MP4 path")
    ap.add_argument("--refine", action=argparse.BooleanOptionalAction,
                    help="Try one supported quality adjustment after a full render")
    args = ap.parse_args()
    if args.refine and (args.check or args.stills):
        ap.error("--refine requires a full render")

    proj = Path(args.project)
    if not proj.is_absolute():
        proj = (ENGINE_DIR / proj).resolve()
    if args.audio or args.import_audio:
        build_audio(proj, args.import_audio)
        if not (args.check or args.stills or args.out or args.refine):
            return
    try:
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
    except gateway.refining.GateError as exc:
        ap.exit(1, f"GATEWAY BLOCKED: {exc}\n")


if __name__ == "__main__":
    main()
