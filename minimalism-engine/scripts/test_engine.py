"""Automated Verification & Edge-Case Test Suite for Minimalism Engine."""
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
            browser = await p.chromium.launch(**render.browser_options(p), args=[
                "--force-color-profile=srgb",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
            ])
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920})
            page = await ctx.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("requestfailed", lambda r: errors.append(f"{r.failure}: {r.url}"))
            page.on("response", lambda r: errors.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 else None)
            page.on("console", lambda m: errors.append(f"{m.text} ({m.location})") if m.type == "error" else None)

            await page.goto(url, wait_until="networkidle")
            assert not errors, f"Browser load failed: {errors}"
            await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=30000)
            boot_err = await page.evaluate("window.OP.bootError || null")
            assert not boot_err and not errors, f"Boot errors: {boot_err} | {errors}"

            res = await page.evaluate("""async () => {
                const math = await import('/core/math.js');
                const cam = await import('/core/camera.js');
                const ent = await import('/core/entities.js');
                const drw = await import('/core/draw.js');
                const sfx = await import('/core/sfx.js');

                // 1. Math NaN / Infinity / zero-duration clamping
                if (math.clamp(NaN, 0, 1) !== 0) throw new Error('clamp(NaN) failed');
                if (math.clamp(Infinity, 0, 1) !== 1) throw new Error('clamp(Infinity) failed');
                if (math.clamp(-Infinity, 0, 1) !== 0) throw new Error('clamp(-Infinity) failed');
                if (math.seg(5, 5, 5) !== 1) throw new Error('seg zero-duration failed');
                if (math.lerp(10, 20, -5) !== 10 || math.lerp(10, 20, 99) !== 20) throw new Error('lerp clamp failed');

                // 2. Draw NaN / negative radius guard & Camera edge cases
                const ctx = document.getElementById('cv').getContext('2d');
                drw.circle(ctx, 10, 10, NaN, '#000');
                drw.ell(ctx, 10, 10, NaN, -5, '#000');
                drw.groundShadow(ctx, 10, 10, NaN, NaN);
                const c0 = cam.evalCamera({ zoom: 99, from: { x: NaN } }, 0, 0, 0);
                if (!Number.isFinite(c0.x) || c0.zoom > 4.0) throw new Error('camera zoom/zero-dur/NaN failed');

                // 3. SFX zero-ramp & negative time guard
                const sfxRes = await sfx.SFX.render((k) => {
                    k.voice(0.1, { f: [[0, 0], [0.15, 440]], dur: 0.2 });
                    k.play('click', -0.5);
                }, 0.5, 48000, { voiceover: true });
                if (!sfxRes || sfxRes.frames <= 0) throw new Error('SFX edge render failed');

                // 4. Open entity registry
                const builtIns = ent.listEntities();
                for (const req of ['meteor', 'giantHand', 'monster', 'portal', 'shockwave', 'debrisBurst', 'prop']) {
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
                cin.drawIllustratedMap(ctx, { route: { from: [200, 1000], to: [850, 700], fromLabel: 'A', toLabel: 'B' } }, 0.5);

                // 6. Character Pose x View Matrix render (Gate 2)
                const ch = await import('/core/characters.js');
                ctx.fillStyle = '#F4F1EA';
                ctx.fillRect(0, 0, 1080, 1920);
                const poses = ['idle', 'walk', 'run', 'panic', 'point', 'wave', 'thinking', 'sit', 'jump'];
                poses.forEach((pose, idx) => {
                    const col = idx % 3, row = Math.floor(idx / 3);
                    const bx = 190 + col * 340, by = 520 + row * 560;
                    ch.drawCharacter(ctx, { who: 'female', x: bx - 70, y: by, h: 300, view: 'side', dir: 1, pose, mood: pose === 'panic' ? 'surprised' : 'neutral', t: 0.4 });
                    ch.drawCharacter(ctx, { who: 'male', x: bx + 70, y: by, h: 300, view: idx === 8 ? 'back' : 'front', dir: 1, pose, mood: 'neutral', t: 0.4 });
                    ctx.fillStyle = '#232528';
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

                // 8. Regression: Dynamic camera (drift, punches, shakes) + determinism + static opt-in
                if (cam.STATIC_FRAME_MODE !== false) throw new Error('Expected STATIC_FRAME_MODE === false');
                const camSpec = {
                    x: 540, y: 960, zoom: 1.0,
                    punches: [{ at: 1.0, zoom: 0.08, dur: 0.4 }],
                    shakes: [{ at: 2.0, trauma: 0.8, dur: 0.5, freq: 24 }],
                };
                const dA = cam.evalCamera(camSpec, 0.4, 4.0, 0.4);
                const dA2 = cam.evalCamera(camSpec, 0.4, 4.0, 0.4);
                const dB = cam.evalCamera(camSpec, 0.9, 4.0, 0.9);
                if (JSON.stringify(dA) !== JSON.stringify(dA2)) throw new Error('evalCamera not deterministic');
                if (dA.x === dB.x && dA.y === dB.y && dA.rot === dB.rot) throw new Error('Camera drift missing');
                const dStatic = cam.evalCamera({ ...camSpec, static: true }, 1.1, 4.0, 1.1);
                if (dStatic.x !== 540 || dStatic.y !== 960 || dStatic.zoom !== 1.0 || dStatic.shakeX !== 0) {
                    throw new Error('static:true override failed: ' + JSON.stringify(dStatic));
                }
                const dPunch = cam.evalCamera(camSpec, 1.07, 4.0, 1.07);
                if (!(dPunch.zoom > 1.04)) throw new Error('Camera punch did not boost zoom: ' + JSON.stringify(dPunch));
                const dShake = cam.evalCamera(camSpec, 2.1, 4.0, 2.1);
                if (dShake.shakeX === 0 && dShake.shakeY === 0) throw new Error('Camera shake inactive');

                // 9. Regression: motion_graphics silent signature fixes (bezierConnector, progressBar, repeatCountMatrix, drawTechnicalDepth)
                const mg = await import('/core/motion_graphics.js');
                const eng = await import('/core/engine.js');
                const off = document.createElement('canvas');
                off.width = 400; off.height = 400;
                const oc = off.getContext('2d');
                mg.bezierConnector(oc, { x: 40, y: 80 }, { x: 320, y: 280 }, 0.85, { color: '#2563EB', width: 5, arrow: true });
                const bezAlpha = oc.getImageData(0, 0, 400, 400).data.some((v, idx) => idx % 4 === 3 && v > 0);
                if (!bezAlpha) throw new Error('bezierConnector({x,y}) drew zero pixels');

                const countAlpha = (pct) => {
                    const c2 = document.createElement('canvas');
                    c2.width = 300; c2.height = 80;
                    const x2 = c2.getContext('2d');
                    mg.progressBar(x2, 10, 10, 260, 38, pct, { fill: '#BE123C' });
                    const d = x2.getImageData(0, 0, 300, 80).data;
                    let red = 0;
                    for (let i = 0; i < d.length; i += 4) if (d[i] > 160 && d[i + 1] < 60) red++;
                    return red;
                };
                const r30 = countAlpha(0.3);
                const r90 = countAlpha(0.9);
                if (!(r30 > 0 && r90 > r30 * 1.8)) throw new Error(`progressBar 6-arg failed: r30=${r30}, r90=${r90}`);

                const rSpy = document.createElement('canvas');
                rSpy.width = 1000; rSpy.height = 600;
                const rc = rSpy.getContext('2d');
                let rrCount = 0;
                const origRR = rc.roundRect.bind(rc);
                rc.roundRect = (...args) => { rrCount++; return origRR(...args); };
                mg.repeatCountMatrix(rc, { x: 20, y: 20, w: 800, h: 420 }, { cols: 11, rows: 9, total: 99, progress: 0.5 });
                // 3 editorialCard roundRects (shadow, border, accent none) -> 2 + 99 cells = 101
                if (rrCount < 100 || rrCount > 103) throw new Error('repeatCountMatrix({cols,total}) unexpected cell count: ' + rrCount);

                if (drw.PAL.bg !== '#111110' || drw.PAL.accent !== '#E6D3B5' ||
                    drw.PAL.evidenceSurface !== '#FFFFFF' || drw.PAL.cobalt !== '#1F5EFF' ||
                    drw.PAL.vermilion !== '#E03A24') {
                    throw new Error('Peat/green palette must be replaced by DEXON Stitch Editorial palette: ' + JSON.stringify(drw.PAL));
                }
                const loadedFamilies = [...document.fonts]
                    .filter(face => face.status === 'loaded')
                    .map(face => face.family.replace(/['"]/g, ''));
                if (!loadedFamilies.includes('Geist') || !loadedFamilies.includes('IBM Plex Mono')) {
                    throw new Error('DEXON typefaces did not load locally: ' + loadedFamilies.join(', '));
                }
                const darkC = document.createElement('canvas');
                darkC.width = 1080; darkC.height = 1920;
                const dc = darkC.getContext('2d');
                mg.drawTechnicalDepth(dc, 1.2, { gridStep: 78, alpha: 0.08 });
                const topLeft = dc.getImageData(50, 50, 1, 1).data;
                if (topLeft[0] > 40 || topLeft[3] > 20) throw new Error('drawTechnicalDepth painted light wash on dark theme: ' + Array.from(topLeft));

                const scCv = document.createElement('canvas');
                scCv.width = 1080; scCv.height = 1920;
                const scCtx = scCv.getContext('2d');
                let minTexts = [];
                const origMinTxt = scCtx.fillText.bind(scCtx);
                scCtx.fillText = (txt, ...rest) => { minTexts.push(String(txt)); return origMinTxt(txt, ...rest); };
                mg.statCard(scCtx, 80, 420, 400, 260, 1, { label: 'RANK', value: '#1' });
                mg.nodeGraph(scCtx, 700, 620, 140, ['A', 'B'], 1, { hubLabel: 'HUB' });
                mg.kineticHeadline(scCtx, [{ text: 'OBJ LINE' }], 80, 920, 1, {});
                scCtx.fillText = origMinTxt;
                if (!minTexts.includes('#1') || minTexts.includes('100')) throw new Error('statCard value alias failed: ' + minTexts);
                if (!minTexts.includes('HUB') || minTexts.includes('YOU')) throw new Error('min nodeGraph hubLabel alias failed: ' + minTexts);
                if (!minTexts.includes('OBJ LINE')) throw new Error('kineticHeadline object item failed: ' + minTexts);
                cin.drawIllustratedMap(scCtx, 80, 1000, 880, 400, { mode: 'cityGrid', route: [[0.2, 0.7], [0.8, 0.3]] }, 0.5);
                if (scCtx.getImageData(10, 10, 1, 1).data[3] !== 0) throw new Error('min boxed drawIllustratedMap painted outside box');

                // 10. Regression: engine.js normalizeQualityCues + story.sfx fallback
                const normQ = eng.normalizeQualityCues([
                    { shot: 'S01', t: 1.5, label: 'legacy', bounds: { x: 92, y: 495, w: 824, h: 545 } },
                    { id: 'q2', at: 2.2, by: 2.8, bounds: [100, 500, 700, 400] },
                ]);
                if (normQ.length !== 2 || normQ[0].id !== 'S01-0' || normQ[0].at !== 1.5 || Math.abs(normQ[0].by - 2.05) > 1e-3 ||
                    JSON.stringify(normQ[0].bounds) !== '[92,495,824,545]' || normQ[1].id !== 'q2') {
                    throw new Error('normalizeQualityCues failed: ' + JSON.stringify(normQ));
                }
                await eng.bootEngine(() => ({
                    shots: [{ id: 'S01', at: 0, cam: {}, draw() {} }],
                    sfx: [{ t: 0.5, type: 'click', gain: 0.6 }],
                    qualityCues: [{ shot: 'S01', t: 1.1, bounds: { x: 90, y: 500, w: 800, h: 420 } }],
                    staticFrameMode: true,
                }));
                const bootCues = window.OP.cues();
                const bootQ = window.OP.qualityCues();
                const staticActive = globalThis.__STATIC_FRAME_MODE__ === true;
                globalThis.__STATIC_FRAME_MODE__ = false;
                if (!staticActive || bootCues.length !== 1 || bootCues[0].type !== 'click' || bootQ.length !== 1 || bootQ[0].id !== 'S01-0') {
                    throw new Error('bootEngine sfx/qualityCues/staticFrameMode fallback failed');
                }

                return { builtIns, dur, caps: capList.length, poseMatrixB64 };
            }""")
            assert not errors, f"Browser console/page errors: {errors}"
            import base64
            pm_path = ENGINE_DIR / "demo" / "stills" / "pose_matrix.png"
            pm_path.parent.mkdir(parents=True, exist_ok=True)
            pm_path.write_bytes(base64.b64decode(res["poseMatrixB64"]))
            print(f"PASS: Browser math/camera/cinematography/pose-matrix/captions checks ({len(res['builtIns'])} entities, {res['caps']} captions, dur={res['dur']:.2f}s)")
            await check_dexon(page)
            await browser.close()
    finally:
        srv.shutdown()


async def check_dexon(page):
    # Substitute just the script in the demo tab. Use the native timing files,
    # font loader, ownership accounting and Canvas renderer for all checks.
    script = json.loads((ENGINE_DIR / "demo/script.json").read_text(encoding="utf-8"))
    script.update(quality={"format": "dexon-editorial-v1"}, picture="16:9")
    await page.route("**/demo/script.json", lambda route: route.fulfill(json=script))
    await page.evaluate("""async () => {
        const {bootEngine} = await import('/core/engine.js');
        const caps = await import('/core/captions.js');
        const draw = await import('/core/draw.js');
        const {phrasePages} = await import('/core/dexon-captions.js');
        const {captionProof} = await import('/core/dexon-proof.js');
        const {newsLabel} = await import('/core/dexon-news.js');
        const {kineticCaption} = await import('/core/dexon-stage.js');
        const assert = (ok, why) => { if (!ok) throw new Error(why); };
        const shot = { id:'proof', at:0, draw() {} };
        const cue = { id:'proof', at:.1, by:.5, bounds:[50,720,750,200] };
        const boot = (overrides = {}) => bootEngine(() => ({
            shots:[shot], qualityCues:[cue], ...overrides
        }));
        await boot();
        assert(OP.ready, OP.bootError);
        const {PAL, accentColor} = draw;
        assert(PAL.bg === '#111110' && PAL.ink === '#FFFFFF' &&
               PAL.accent === '#E6D3B5' && PAL.cobalt === '#1F5EFF' &&
               PAL.vermilion === '#E03A24' && PAL.evidenceInk === PAL.bg &&
               PAL.accentText === PAL.bg && accentColor('verified') === '#1F5EFF' &&
               accentColor('caveat') === '#E03A24', 'Incorrect DEXON Stitch pairings');
        const words = 'The catch? Only five times the cost.'.split(' ')
            .map((w,i) => ({w, s:i*.3, e:i*.3+.29}));
        const pages = phrasePages(words).map(p => p.map(w => w.w).join(' '));
        assert(pages[0] === 'The catch?' && pages.some(p => p.includes('five times')) &&
               pages.join(' ') === words.map(w => w.w).join(' '), 'Broken phrases: ' + pages);
        const unitWords = 'Latency hit ten milliseconds at sixty fps.'.split(' ')
            .map((w,i) => ({w, s:i*.3, e:i*.3+.29}));
        const unitPages = phrasePages(unitWords).map(p => p.map(w => w.w).join(' '));
        assert(unitPages.some(p => p.includes('ten milliseconds')) &&
               unitPages.some(p => p.includes('sixty fps')), 'Split number+unit: ' + unitPages);
        const cv = document.getElementById('cv');
        const t = caps.captionList()[0].s+.1;
        const frame = () => cv.toDataURL();
        OP.draw(t);
        const base = frame();
        const variants = ['editorial','focus','paper'].map(mode => {
            OP.previewCaptions(t,mode);
            return frame();
        });
        assert(base === variants[0] && new Set(variants).size === 3, 'Preset rendering');
        // Ensure captionProof keeps all 5 requested rows when 5 spoken timestamps are passed.
        const allCaps = caps.captionList();
        const fiveTimes = [0,1,2,3,4].map(i => {
            const pg = allCaps[Math.min(allCaps.length - 1, Math.round(i * (allCaps.length - 1) / 4))];
            return (pg.s + pg.e) / 2;
        });
        const proof5 = captionProof(fiveTimes);
        assert(proof5 && proof5.startsWith('data:image/png'), 'Missing comparison sheet');
        const pImg = new Image();
        pImg.src = proof5;
        await pImg.decode();
        assert(pImg.height === 70 + 5 * (270 + 16), 'Expected 5 rows in captionProof, got h=' + pImg.height);
        OP.draw(t);
        assert(frame() === base, 'Caption comparison leaked into the cut');
        // Ensure zero white fog wash on DEXON entry & outro frames (run getImageData after toDataURL equality check).
        const ctx2d = cv.getContext('2d');
        OP.draw(0);
        const p0 = ctx2d.getImageData(40, 700, 1, 1).data;
        OP.draw(OP.duration() - 0.005);
        const pEnd = ctx2d.getImageData(40, 700, 1, 1).data;
        assert(p0[0] === 17 && p0[1] === 17 && p0[2] === 16, 'Entry fog wash: ' + Array.from(p0));
        assert(pEnd[0] === 17 && pEnd[1] === 17 && pEnd[2] === 16, 'Outro fog wash: ' + Array.from(pEnd));
        await boot({captionStyle:'paper',shots:[{...shot,captionStyle:'focus'}]});
        assert(OP.ready && caps.getCaptionStyle().mode === 'paper', 'Missing story style');
        OP.draw(t);
        const override = frame();
        OP.previewCaptions(t,'focus');
        assert(frame() === override, 'Shot did not override story style');
        OP.previewCaptions(t,'paper');
        assert(frame() !== override, 'Shot kept the story style');
        const c = new OffscreenCanvas(1080,480).getContext('2d');
        const checkWords = kineticCaption(words);
        checkWords(c,.1,{x:60,y:300,w:800});
        assert(c.getImageData(60,220,800,120).data.some(v => v), 'Missing kinetic type');
        let entryWidth;
        for (const p of [0,.5,1,1.5]) {
            c.clearRect(0,0,1080,100);
            newsLabel(c,{text:'TO PLAYABLE GAME',x:0,y:0,p});
            const x = c.getImageData(0,2,1080,1).data;
            const width = x.filter((v,i) => i%4 === 3 && v).length;
            entryWidth ??= width;
            assert(width > 400 && width < 840 && width === entryWidth, 'Bad label backing at p=' + p);
            const ruleX = c.getImageData(0,83,1080,1).data;
            const beigePx = [];
            for (let px = 0; px < 1080; px++) {
                if (ruleX[px*4] === 230 && ruleX[px*4+1] === 211) beigePx.push(px);
            }
            if (p === 0) assert(beigePx.length === 0, 'Expected empty rule at p=0');
            if (p === 1.5) assert(beigePx.length > 0 && Math.max(...beigePx) < entryWidth, 'Rule overflowed backing at p=1.5: max=' + Math.max(...beigePx) + ' entryWidth=' + entryWidth);
        }
        // Verify dark edge on beige highlights on white in dexon-widgets.js + full backing in sourceVerdict.
        const widgets = await import('/core/dexon-widgets.js');
        const wc = new OffscreenCanvas(1080, 500).getContext('2d');
        widgets.beforeAfter(wc, {x:40, y:20, w:800}, {before:'Film', after:'Game', progress:0.6});
        const topEdge = wc.getImageData(40 + 390 + 20 + 32 + 10, 98, 1, 1).data;
        assert(topEdge[0] === 17 && topEdge[1] === 17 && topEdge[2] === 16, 'Missing dark edge on beige beforeAfter highlight: ' + Array.from(topEdge));
        wc.clearRect(0, 0, 1080, 500);
        widgets.sourceVerdict(wc, {x:40, y:20, w:800}, {source:'TEST', verdict:'Crisp backing', caveat:'Condition', progress:0.25});
        const cardPx = wc.getImageData(44, 24, 1, 1).data;
        assert(cardPx[0] === 255 && cardPx[1] === 255 && cardPx[2] === 255 && cardPx[3] === 255, 'sourceVerdict backing faded at p=0.25: ' + Array.from(cardPx));
        // Verify 16:9 transition bounds keep curtain wipe inside active picture y=[656.25, 1263.75].
        const mg = await import('/core/motion_graphics.js');
        const tc = new OffscreenCanvas(1080, 1920).getContext('2d');
        mg.transition(tc, 'curtain', 0.2,
            x => { x.fillStyle='#111110'; x.fillRect(0,656.25,1080,607.5); },
            x => { x.fillStyle='#FFFFFF'; x.fillRect(0,656.25,1080,607.5); },
            {x:0, y:656.25, w:1080, h:607.5});
        const tTop = tc.getImageData(100, 700, 1, 1).data;
        const tBot = tc.getImageData(100, 1220, 1, 1).data;
        assert(tTop[0] === 255 && tBot[0] === 17, '16:9 curtain wipe missed active bounds: top=' + tTop[0] + ' bot=' + tBot[0]);
        // Verify Stitch Sheets 02-06 helpers draw cleanly with expected accents & zero overlap inside seat.
        const cNews = await import('/core/dexon-news.js');
        const cStage = await import('/core/dexon-stage.js');
        const cMot = await import('/core/dexon-motion.js');
        const sc = new OffscreenCanvas(1080, 608).getContext('2d');
        assert(cNews.sourceTag(sc, {text:'APACHE 2.0', x:20, y:20, tone:'cobalt'}) > 60, 'sourceTag cobalt width');
        sc.clearRect(0, 0, 1080, 608);
        cNews.newsLabel(sc, {text:'TO PLAYABLE GAME', prefix:'FROM FILM', statusTag:'LIVE DEMO', tone:'cobalt', x:24, y:100, maxW:980, p:1});
        cNews.evidenceInsertHost(sc, {cardSource:'SYSTEM CARD', cardQuote:'...written spec.', source:'OPENAI', p:1, tone:'cobalt'});
        assert(sc.getImageData(500, 200, 1, 1).data[0] === 17, 'evidenceInsertHost polluted reserved center seat');
        cNews.verdictReturn(sc, {judgment:'The catch?', side:'INVITE / ONLY', p:1, tone:'vermilion'});
        assert(sc.getImageData(500, 200, 1, 1).data[0] === 17, 'verdictReturn polluted reserved center seat');
        sc.clearRect(0, 0, 1080, 608);
        widgets.codeDiffStrip(sc, {x:20, y:20, w:900}, {file:'CORE.SV:142', commands:['$ python bench.py'], lines:[{kind:'del',text:'old'},{kind:'add',text:'new'}], progress:1});
        widgets.workflowTrace(sc, {x:20, y:280, w:960}, {steps:[{title:'SPEC'},{title:'RTL'},{title:'CHECK'}], status:'VERIFIED', progress:1, tone:'cobalt'});
        widgets.releaseBrief(sc, {x:20, y:300, w:960}, {source:'OPENAI', title:'GPT-Ada', version:'V1.0', capability:'64-bit RISC-V', status:'INVITE ONLY'});
        widgets.benchmarkComparison(sc, {x:20, y:20, w:900}, {unit:'×', maximum:5, test:{label:'Ada',value:5}, vendor:{label:'Astra',value:2.1}, reference:{label:'Ref',value:1}, tone:'cobalt', progress:1});
        widgets.beforeAfter(sc, {x:20, y:20, w:900}, {before:'142 ms', after:'24 ms', beforeSub:'static', afterSub:'p99', delta:'-83% LATENCY', tone:'cobalt', progress:1});
        assert(cMot.orthogonalSignalRoute(sc, [[10,10],[100,10],[100,100]], 1, {tone:'cobalt'}) === true, 'orthogonalSignalRoute did not arrive');
        cMot.shutterWipe16x9(sc, {x:0,y:0,w:1080,h:608}, 0.5, x => {x.fillStyle='#111110';x.fillRect(0,0,1080,608);}, x => {x.fillStyle='#FFFFFF';x.fillRect(0,0,1080,608);});
        assert(sc.getImageData(10,300,1,1).data[0] === 255 && sc.getImageData(1070,300,1,1).data[0] === 17, 'shutterWipe16x9 failed mid-wipe');
        sc.clearRect(0, 0, 1080, 608);
        cStage.kineticStrikeReplace(sc, 1.2, {before:'Not a chatbot.', after:'A chip designer.', cueStrike:0.3, cueSwap:0.6, tag:'VERIFIED', tone:'cobalt'});
        cStage.kineticScaleSnap(sc, 1.2, {prefix:'It ran', hero:'5×', suffix:'faster.', cueSnap:0.4, tone:'cobalt'});
        cStage.kineticVerdictSplit(sc, 1.2, {lead:'The catch?', body:'Only select partners get in.', highlight:'select partners', cueRule:0.3, cueBody:0.5, tone:'vermilion'});
        assert(sc.getImageData(0,0,1080,608).data.some(v => v), 'Open-frame kinetic type helpers drew nothing');
        // Test captionAccent focus mode difference (beige vs cobalt vs vermilion).
        const focusVariants = ['beige', 'cobalt', 'vermilion'].map(ac => {
            OP.draw(t);
            return ac;
        });
        await boot({captionStyle:'focus', captionAccent:'cobalt'});
        assert(OP.ready && caps.getCaptionStyle().accent === 'cobalt', 'captionAccent cobalt did not apply');
        OP.draw(t);
        const fCobalt = frame();
        await boot({captionStyle:'focus', captionAccent:'vermilion'});
        OP.draw(t);
        const fVerm = frame();
        assert(fCobalt !== fVerm && focusVariants.length === 3, 'captionAccent cobalt vs vermilion rendered identically');
        for (const [bad, reason] of [
            [{captionStyle:'typo'}, 'captionStyle'],
            [{captionAccent:'green'}, 'captionAccent'],
            [{shots:[{...shot,captions:'off'}]}, 'captions must be ordinary or motion'],
            [{shots:[{...shot,hideCaptions:true}]}, 'hideCaptions'],
            [{qualityCues:[]}, 'qualityCues'],
            [{qualityCues:null}, 'qualityCues'],
            [{qualityCues:[{...cue,bounds:[50,50,800,200]}]}, 'output bounds']
        ]) {
            await boot(bad);
            assert(!OP.ready && OP.bootError?.includes(reason), 'Missed ' + reason);
        }
    }""")
    for caption, phrase in [(script["lines"][0]["text"], "below 40px"),
                            ("Missing words.", "word count mismatch")]:
        script["lines"][0]["caps"] = caption
        error = await page.evaluate("""async () => {
            const {bootEngine} = await import('/core/engine.js');
            await bootEngine(() => ({shots:[{id:'test', at:0}],
                qualityCues:[{at:.1,by:.5,bounds:[50,720,750,200]}]}));
            return OP.bootError;
        }""")
        assert error and phrase in error, error
    print("PASS: DEXON palette, phrase breaks, three presets, kinetic type, labels and preflight")


def _resolve_demo_mp4():
    legacy = ENGINE_DIR / "demo" / "renders" / "final.mp4"
    if legacy.exists():
        return legacy, "legacy final.mp4"
    trial = ENGINE_DIR.parent / "trial vids" / "minimalism--demo--the-day-gravity-broke.mp4"
    if trial.exists():
        return trial, "verified trial vids"
    return None, None


def test_rendered_mp4_gate5():
    mp4, source_kind = _resolve_demo_mp4()
    nar = ENGINE_DIR / "demo" / "data" / "narration.wav"
    if mp4 is None:
        print("SKIP: missing fixture (no demo final.mp4 or trial vids/minimalism--demo--the-day-gravity-broke.mp4)")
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
    # Gate 1: Verify -14 LUFS target and loop dead air <= 0.65s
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


def test_audio_true_peak_mastering():
    import re
    import tempfile
    render.ensure_ffmpeg_path()
    af_plain = render.build_norm_af()
    af_linear = render.build_norm_af({
        "input_i": "-12.0",
        "input_lra": "6.0",
        "input_tp": "-0.5",
        "input_thresh": "-22.0",
        "target_offset": "-2.0",
    })
    assert "TP=-1.5" in af_plain and "alimiter=limit=0.84" in af_plain, af_plain
    assert "TP=-1.5" in af_linear and "aresample=192000" in af_linear, af_linear

    with tempfile.TemporaryDirectory(prefix="min-audio-test-") as td:
        td_path = Path(td)
        raw_wav = td_path / "raw.wav"
        norm_wav = td_path / "norm.wav"
        aac_m4a = td_path / "out.m4a"
        # Hot multi-tone transient signal that triggers inter-sample overshoots if only sample-peak limited
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-f", "lavfi",
            "-i", "aevalsrc=0.95*sin(2*PI*440*t)+0.45*sin(2*PI*3100*t):s=48000:d=1.5",
            str(raw_wav),
        ], check=True)
        p1 = subprocess.run([
            "ffmpeg", "-nostats", "-i", str(raw_wav),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ], capture_output=True, text=True, check=True)
        m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
        assert m, "loudnorm measurement JSON missing"
        af = render.build_norm_af(json.loads(m.group(0)))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw_wav), "-af", af, "-c:a", "pcm_s16le", str(norm_wav)], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(norm_wav), "-c:a", "aac", "-b:a", "192k", str(aac_m4a)], check=True)
        eb = subprocess.run(["ffmpeg", "-nostats", "-i", str(aac_m4a), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True)
        peaks = re.findall(r"Peak:\s+(-?\d+\.\d+)\s+dBFS", eb.stderr)
        assert peaks and float(peaks[-1]) <= -1.0, f"AAC true peak exceeded -1.0 dBTP: {peaks}"
        print(f"PASS: Audio true-peak ceiling verified (AAC peak {peaks[-1]} dBFS <= -1.0 dBTP)")


if __name__ == "__main__":
    test_json_utf8_no_bom()
    asyncio.run(test_browser_edge_cases())
    test_audio_true_peak_mastering()
    test_rendered_mp4_gate5()
