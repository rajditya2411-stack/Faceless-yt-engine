"""Automated Verification & Edge-Case Test Suite for Neubrutalism Engine."""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ENGINE_DIR / "scripts"))
import render  # noqa: E402


def test_json_utf8_no_bom():
    demo = ENGINE_DIR / "demo"
    for p in [demo / "script.json", demo / "data" / "lines.json", demo / "data" / "words.json"]:
        assert p.exists(), f"Missing {p}"
        raw = p.read_bytes()
        assert not raw.startswith(b"\xef\xbb\xbf"), f"UTF-8 BOM detected in {p}"
        json.loads(raw.decode("utf-8"))
    print("PASS: UTF-8 without BOM JSON check")


async def test_browser_edge_cases():
    from playwright.async_api import async_playwright
    srv, port = render.start_server(ENGINE_DIR)
    url = f"http://127.0.0.1:{port}/demo/index.html?capture=1"
    errors = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**render.browser_options(p), args=["--force-color-profile=srgb"])
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920})
            page = await ctx.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 else None)
            page.on("console", lambda m: errors.append(f"{m.text} ({m.location})") if m.type == "error" else None)

            await page.goto(url, wait_until="networkidle")
            await page.wait_for_function("window.OP && window.OP.ready === true", timeout=30000)

            res = await page.evaluate("""async () => {
                const math = await import('/core/math.js');
                const cam = await import('/core/camera.js');
                const ent = await import('/core/entities.js');
                const drw = await import('/core/draw.js');
                const sfx = await import('/core/sfx.js');

                if (math.clamp(NaN, 0, 1) !== 0) throw new Error('clamp(NaN) failed');
                if (math.clamp(Infinity, 0, 1) !== 1) throw new Error('clamp(Infinity) failed');
                if (math.seg(5, 5, 5) !== 1) throw new Error('seg zero-duration failed');
                if (math.lerp(10, 20, -5) !== 10 || math.lerp(10, 20, 99) !== 20) throw new Error('lerp clamp failed');

                const ctx = document.getElementById('cv').getContext('2d');
                drw.circle(ctx, 10, 10, NaN, '#000');
                drw.ell(ctx, 10, 10, NaN, -5, '#000');
                drw.groundShadow(ctx, 10, 10, NaN, NaN);
                const c0 = cam.evalCamera({ zoom: 99, from: { x: NaN } }, 0, 0, 0);
                if (!Number.isFinite(c0.x) || c0.zoom > 4.0) throw new Error('camera zoom/zero-dur/NaN failed');

                // 1b. Camera motion, determinism & static override regression checks
                if (cam.STATIC_FRAME_MODE !== false) throw new Error('STATIC_FRAME_MODE should default to false');
                const camSpec = {
                    x: 540, y: 960, zoom: 1.0,
                    punches: [{ at: 1.0, zoom: 0.14, dur: 0.3 }],
                    shakes: [{ at: 1.0, trauma: 0.9, dur: 0.5, freq: 24 }],
                };
                const dA = cam.evalCamera(camSpec, 1.08, 4.0, 1.08);
                const dB = cam.evalCamera(camSpec, 1.08, 4.0, 1.08);
                if (JSON.stringify(dA) !== JSON.stringify(dB)) throw new Error('evalCamera not deterministic');
                if (!(dA.zoom > 1.05)) throw new Error('evalCamera punch zoom did not apply: ' + dA.zoom);
                if (dA.shakeX === 0 && dA.shakeY === 0) throw new Error('evalCamera trauma shake stayed zero');
                const dAfter = cam.evalCamera(camSpec, 2.0, 4.0, 2.0);
                if (dAfter.shakeX !== 0 || dAfter.shakeY !== 0) throw new Error('evalCamera shake did not decay to zero');
                const dDrift1 = cam.evalCamera({ x: 540, y: 960 }, 0.2, 4.0, 0.2);
                const dDrift2 = cam.evalCamera({ x: 540, y: 960 }, 1.5, 4.0, 1.5);
                if (dDrift1.x === dDrift2.x && dDrift1.y === dDrift2.y) throw new Error('evalCamera drift stayed static');
                const dStatic = cam.evalCamera({ ...camSpec, static: true }, 1.08, 4.0, 1.08);
                if (dStatic.zoom !== 1.0 || dStatic.shakeX !== 0 || dStatic.x !== 540) throw new Error('camera static override failed');

                const sfxRes = await sfx.SFX.render((k) => {
                    k.voice(0.1, { f: [[0, 0], [0.15, 440]], dur: 0.2 });
                    k.play('click', -0.5);
                }, 0.5, 48000, { voiceover: true });
                if (!sfxRes || sfxRes.frames <= 0) throw new Error('SFX edge render failed');

                const builtIns = ent.listEntities();
                for (const req of ['meteor', 'giantHand', 'monster', 'shockwave', 'debrisBurst', 'prop', 'ufo']) {
                    if (!builtIns.includes(req)) throw new Error('Missing entity: ' + req);
                }
                let threw = false;
                try { ent.drawEntity(ctx, '__nonexistent__', {}, 0); }
                catch (e) { threw = true; }
                if (!threw) throw new Error('Unknown entity should throw');

                let customDrawn = false;
                ent.registerEntity('__testCustom__', () => { customDrawn = true; });
                ent.drawEntity(ctx, '__testCustom__', {}, 0);
                if (!customDrawn) throw new Error('Custom registerEntity failed');

                // 5. Cinematography & Photos-in-Motion module check
                const cin = await import('/core/cinematography.js');
                const kb = cin.kenBurns('pushIn');
                if (!kb.from || !kb.to) throw new Error('kenBurns failed');
                cin.drawCloseUpStage(ctx, {}, () => {}, 0.5);
                cin.drawObjectInsertStage(ctx, {}, () => {}, 0.5);
                cin.drawIllustratedMap(ctx, { route: { from: [200, 1000], to: [850, 700] } }, 0.5);

                // 6. Character Pose x View Matrix render (Gate 2)
                const ch = await import('/core/characters.js');
                ctx.fillStyle = '#FFFDF5';
                ctx.fillRect(0, 0, 1080, 1920);
                const poses = ['idle', 'walk', 'run', 'panic', 'point', 'wave', 'thinking', 'sit', 'jump'];
                poses.forEach((pose, idx) => {
                    const col = idx % 3, row = Math.floor(idx / 3);
                    const bx = 190 + col * 340, by = 520 + row * 560;
                    ch.drawCharacter(ctx, { who: 'female', x: bx - 70, y: by, h: 300, view: 'side', dir: 1, pose, mood: pose === 'panic' ? 'shock' : 'neutral', t: 0.4 });
                    ch.drawCharacter(ctx, { who: 'male', x: bx + 70, y: by, h: 300, view: idx === 8 ? 'back' : 'front', dir: 1, pose, mood: 'neutral', t: 0.4 });
                    ctx.fillStyle = '#111111';
                    ctx.font = 'bold 26px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(pose.toUpperCase(), bx, by + 44);
                });
                const poseMatrixB64 = document.getElementById('cv').toDataURL('image/png').split(',')[1];

                // 7. Captions verbatim sync & out-of-bounds timeline draw checks
                const cap = await import('/core/captions.js');
                const capList = cap.captionList();
                if (!capList.length) throw new Error('Empty caption list');
                for (const c of capList) {
                    if (!(c.s < c.e)) throw new Error('Invalid caption timing: ' + JSON.stringify(c));
                }
                const scriptResp = await fetch('/demo/script.json').then((r) => r.json());
                const capIssues = cap.validateCaptions(scriptResp);
                if (capIssues.length) throw new Error('Caption mismatch: ' + capIssues.join('; '));
                const dur = window.OP.duration();
                for (const t of [-2.0, 0, dur * 0.5, dur, dur + 5.0]) {
                    const img = window.OP.frame(t, 0.8, true);
                    if (!img.startsWith('data:image/jpeg')) throw new Error('Invalid frame output at t=' + t);
                }

                // 8. World motion & Motion-Graphics / Draw signature compatibility regression checks
                const wrld = await import('/core/world.js');
                const mg = await import('/core/motion_graphics.js');
                const cv = document.getElementById('cv');
                const c0W = cam.evalCamera({ x: 540, y: 960, drift: 0 }, 0, 4, 0);
                wrld.drawCityWorld(ctx, c0W, 0.2, { cars: [{ startX: 120, speed: 240, dir: 1 }] });
                const cityA = cv.toDataURL('image/png');
                wrld.drawCityWorld(ctx, c0W, 1.5, { cars: [{ startX: 120, speed: 240, dir: 1 }] });
                const cityB = cv.toDataURL('image/png');
                if (cityA === cityB) throw new Error('drawCityWorld cars did not animate across time');

                const clearCv = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#FFFDF5'; ctx.fillRect(0, 0, 1080, 1920); };
                clearCv();
                const blankPng = cv.toDataURL('image/png');

                clearCv();
                mg.bezierConnector(ctx, { x: 200, y: 500 }, { x: 700, y: 800 }, 1.0, { color: '#FFE600', width: 6, arrow: true });
                if (cv.toDataURL('image/png') === blankPng) throw new Error('bezierConnector({x,y}) drew nothing');

                clearCv();
                mg.tickerStrip(ctx, 0.8, ['SYRIAN BROWN BEAR', '22ND ARTILLERY'], { y: 1095, h: 64 });
                if (cv.toDataURL('image/png') === blankPng) throw new Error('tickerStrip shorthand drew nothing');

                clearCv();
                mg.progressBar(ctx, 100, 600, 800, 0.35, { fill: '#A6F750', label: 'TEST' });
                const pb35 = cv.toDataURL('image/png');
                clearCv();
                mg.progressBar(ctx, 100, 600, 800, 0.95, { fill: '#A6F750', label: 'TEST' });
                if (pb35 === blankPng || pb35 === cv.toDataURL('image/png')) throw new Error('progressBar 5-arg shorthand failed');

                clearCv();
                mg.brutalCanvas(ctx, 0.5, { grid: true });
                mg.hudHeader(ctx, 'TEST', '01', 1, { accent: '#E8FF2A' });
                drw.comicStarburst(ctx, 540, 700, 70, 36, 8, '#FF5E6C', '#111111', 4.5);
                const beforeTrans = cv.toDataURL('image/png');
                mg.transition(ctx, 'slide', 0.5, () => {}, () => {});
                if (cv.toDataURL('image/png') !== beforeTrans) throw new Error('transition empty callbacks altered canvas');

                clearCv();
                let drawnTexts = [];
                const origFillText = ctx.fillText.bind(ctx);
                ctx.fillText = (txt, ...rest) => { drawnTexts.push(String(txt)); return origFillText(txt, ...rest); };
                mg.bentoStat(ctx, 75, 420, 420, 300, 1, { label: 'RANK', value: '#1', sub: 'TOP' });
                mg.statBadge(ctx, 75, 760, 420, 220, 1, { label: 'VISITS', value: '99+' });
                mg.nodeGraph(ctx, 720, 600, 140, ['A', 'B', 'C'], 1, { hubLabel: 'SHED' });
                ctx.fillText = origFillText;
                if (!drawnTexts.includes('#1') || drawnTexts.includes('100')) throw new Error('bentoStat/statBadge value alias failed: ' + drawnTexts);
                if (!drawnTexts.includes('SHED') || drawnTexts.includes('YOU')) throw new Error('nodeGraph hubLabel alias failed: ' + drawnTexts);
                ctx.clearRect(0, 0, 1080, 1920);
                cin.drawIllustratedMap(ctx, 70, 320, 880, 430, { mode: 'cityGrid', route: [[0.18, 0.72], [0.84, 0.28]] }, 0.5);
                if (ctx.getImageData(10, 10, 1, 1).data[3] !== 0 || ctx.getImageData(200, 500, 1, 1).data[3] === 0) throw new Error('boxed drawIllustratedMap bounds check failed');

                // 9. Runtime bootEngine test for story.sfx fallback, transition object, & qualityCues normalization
                const eng = await import('/core/engine.js');
                await eng.bootEngine(() => ({
                    shots: [
                        { id: 'S01', at: 0, draw(c) { c.fillStyle = '#00FF00'; c.fillRect(0, 0, 200, 200); } },
                        { id: 'S02', at: 1.0, transition: { type: 'slide', dur: 0.3 }, draw(c) { c.fillStyle = '#FF0000'; c.fillRect(0, 0, 200, 200); } },
                    ],
                    sfx: [{ t: 0.2, type: 'slam' }],
                    qualityCues: [{ shot: 'S01', t: 1.0, label: 'hit', bounds: { x: 100, y: 400, w: 300, h: 200 } }],
                }));
                const normCues = window.OP.cues();
                const normQC = window.OP.qualityCues();
                if (normCues.length !== 1 || normCues[0].type !== 'slam') throw new Error('story.sfx fallback runtime failed');
                if (normQC.length !== 1 || normQC[0].id !== 'hit' || normQC[0].at !== 1.0 || normQC[0].by !== 1.5 || JSON.stringify(normQC[0].bounds) !== '[100,400,300,200]') {
                    throw new Error('qualityCues normalization runtime failed: ' + JSON.stringify(normQC));
                }

                return { builtIns, dur, caps: capList.length, poseMatrixB64 };
            }""")
            assert not errors, f"Browser console/page errors: {errors}"
            import base64
            pm_path = ENGINE_DIR / "demo" / "stills" / "pose_matrix.png"
            pm_path.parent.mkdir(parents=True, exist_ok=True)
            pm_path.write_bytes(base64.b64decode(res["poseMatrixB64"]))
            print(f"PASS: Browser math/camera/cinematography/pose-matrix/captions checks ({len(res['builtIns'])} entities, {res['caps']} captions, dur={res['dur']:.2f}s)")
            await browser.close()
    finally:
        srv.shutdown()


def _resolve_demo_mp4():
    legacy = ENGINE_DIR / "demo" / "renders" / "final.mp4"
    if legacy.exists():
        return legacy, "legacy final.mp4"
    sys.path.insert(0, str(ENGINE_DIR.parent))
    from shared.media_paths import MediaResolutionError, resolve_candidate_media
    for pkt in sorted((ENGINE_DIR / "demo" / "renders" / "gateway").glob("render-*")):
        try:
            res = resolve_candidate_media(pkt, repo_root=ENGINE_DIR.parent)
            return res.path, f"verified {res.source}"
        except MediaResolutionError:
            continue
    return None, None


def test_rendered_mp4_gate5():
    mp4, source_kind = _resolve_demo_mp4()
    nar = ENGINE_DIR / "demo" / "data" / "narration.wav"
    if mp4 is None:
        print("SKIP: missing fixture (no demo final.mp4 or recoverable Gateway candidate)")
        return
    render.ensure_ffmpeg_path()
    info = render.ffprobe_info(mp4)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next(s for s in info["streams"] if s["codec_type"] == "audio")
    assert v["width"] == 1080 and v["height"] == 1920, f"Bad resolution: {v}"
    assert v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p", f"Bad video format: {v}"
    assert v["r_frame_rate"] == "30/1", f"Bad fps: {v}"
    assert a["codec_name"] == "aac", f"Bad audio codec: {a}"
    dur_mp4 = float(info["format"]["duration"])
    nar_info = render.ffprobe_info(nar)
    dur_nar = float(nar_info["format"]["duration"])
    assert abs(dur_mp4 - dur_nar) <= 0.25, f"Duration mismatch: mp4={dur_mp4} vs nar={dur_nar}"
    assert (ENGINE_DIR / "demo" / "data" / "mix.wav").exists(), "Missing demo/data/mix.wav for browser preview"
    import re
    eb = subprocess.run(["ffmpeg", "-nostats", "-i", str(mp4), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True)
    m_i = re.findall(r"I:\s+(-?\d+\.\d+)\s+LUFS", eb.stderr)
    m_p = re.findall(r"Peak:\s+(-?\d+\.\d+)\s+dBFS", eb.stderr)
    assert m_i and -14.6 <= float(m_i[-1]) <= -13.4, f"LUFS out of -14 target: {m_i}"
    assert m_p and float(m_p[-1]) <= -0.9, f"True peak exceeded -1.0 dBTP: {m_p}"
    lines = json.loads((ENGINE_DIR / "demo" / "data" / "lines.json").read_text(encoding="utf-8"))
    loop_gap = lines["lines"][0]["start"] + (lines["duration"] - lines["lines"][-1]["end"])
    assert loop_gap <= 0.65, f"Loop dead air too long: {loop_gap:.3f}s"
    print(f"PASS: Gate 1/5 ffprobe+LUFS verified ({v['width']}x{v['height']} @ 30fps, {dur_mp4:.2f}s, {m_i[-1]} LUFS, peak {m_p[-1]} dBFS, loop_gap={loop_gap:.2f}s, {int(info['format']['size']) // 1024} KB)")


def test_audio_true_peak_ceiling():
    src = (ENGINE_DIR / "scripts" / "render.py").read_text(encoding="utf-8")
    assert "TP=-1.5" in src, "Expected loudnorm TP=-1.5 true-peak headroom in render.py"
    assert "aresample=192000,alimiter=limit=0.84:level=false,aresample=48000" in src, "Expected 4x oversampled alimiter=limit=0.84 true-peak ceiling in render.py"
    print("PASS: render.py audio true-peak ceiling check (TP=-1.5, 4x limit=0.84)")


def test_engine_sfx_and_quality_cues_normalization():
    src = (ENGINE_DIR / "core" / "engine.js").read_text(encoding="utf-8")
    assert "story.sfx" in src, "Expected story.sfx fallback in engine.js"
    assert "q.t" in src and "!Array.isArray(bounds)" in src, "Expected qualityCues normalization in engine.js"
    print("PASS: engine.js sfx fallback and qualityCues normalization check")


if __name__ == "__main__":
    test_json_utf8_no_bom()
    test_audio_true_peak_ceiling()
    test_engine_sfx_and_quality_cues_normalization()
    asyncio.run(test_browser_edge_cases())
    test_rendered_mp4_gate5()
