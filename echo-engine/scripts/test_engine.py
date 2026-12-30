"""ECHO Engine — Phase 1 Smoke & Regression Tests."""
import asyncio
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ENGINE_DIR.parent
sys.path.insert(0, str(ENGINE_DIR / "scripts"))
sys.path.insert(0, str(REPO_ROOT))
import render as echo_render  # noqa: E402


async def run_browser_checks():
    from playwright.async_api import async_playwright

    srv, port = echo_render.start_server(ENGINE_DIR)
    errors = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**echo_render.browser_options(p))
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page = await ctx.new_page()
            await page.route(
                "**/*",
                lambda route: route.continue_()
                if "127.0.0.1" in route.request.url or route.request.url.startswith("data:")
                else route.abort(),
            )
            page.on("pageerror", lambda e: errors.append(str(e)))

            await page.goto(f"http://127.0.0.1:{port}/demo/index.html?capture=1", wait_until="networkidle")
            await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=20000)
            boot_err = await page.evaluate("window.OP.bootError || null")
            assert not boot_err and not errors, f"Boot error: {boot_err} {errors}"

            # 1. Coordinate map unit tests (all 4 corners + center)
            coord_res = await page.evaluate(f"""async () => {{
                const st = await import('http://127.0.0.1:{port}/core/stage.js');
                const tm = await import('http://127.0.0.1:{port}/core/timing.js');
                const pts = [
                    st.stagePointToOutput(0, 0),
                    st.stagePointToOutput(1920, 0),
                    st.stagePointToOutput(0, 1080),
                    st.stagePointToOutput(1920, 1080),
                    st.stagePointToOutput(960, 540),
                ];
                const errs = [];
                try {{ tm.validateTimeline([], 5); }} catch (e) {{ errs.push(e.message); }}
                try {{ tm.validateTimeline([{{id:'a',at:0,end:2}},{{id:'a',at:2,end:5}}], 5); }} catch (e) {{ errs.push(e.message); }}
                try {{ tm.validateTimeline([{{id:'a',at:0,end:2}},{{id:'b',at:2.5,end:5}}], 5); }} catch (e) {{ errs.push(e.message); }}
                try {{ tm.validateTimeline([{{id:'a',at:0,end:2}},{{id:'b',at:1.5,end:5}}], 5); }} catch (e) {{ errs.push(e.message); }}
                return {{ pts, errs }};
            }}""")
            expected_pts = [[0, 656.25], [1080, 656.25], [0, 1263.75], [1080, 1263.75], [540, 960]]
            assert coord_res["pts"] == expected_pts, f"Coordinate map mismatch: {coord_res['pts']}"
            assert len(coord_res["errs"]) == 4, f"Expected 4 timeline validation errors, got {coord_res['errs']}"

            # 2. Trace & letterbox bars check
            trace = await page.evaluate("window.OP.gatewayTrace()")
            assert trace["renderer"] == "canvas2d"
            assert trace["active_rect"] == [0, 656.25, 1080, 607.5], f"Bad active_rect: {trace['active_rect']}"
            own = trace.get("caption_ownership", {})
            assert own.get("totalWords") == 25, f"Expected 25 words in ownership: {own}"
            assert own.get("duplicatedWords") == 0 and own.get("uncoveredWords") == 0, f"Ownership mismatch: {own}"
            assert own.get("ordinaryCount", 0) > 0 and own.get("motionCount", 0) > 0, f"Expected both layers: {own}"

            # 2b. Repeated-word wordCue & missing-cue failure + caption handoff unit tests
            p2_res = await page.evaluate(f"""async () => {{
                const tm = await import('http://127.0.0.1:{port}/core/timing.js');
                const cap = await import('http://127.0.0.1:{port}/core/captions.js');
                const origWords = tm.T.words.slice();
                tm.T.words = [
                    {{ w: 'You', line: 0, s: 0.1, e: 0.3 }},
                    {{ w: 'called', line: 0, s: 0.35, e: 0.6 }},
                    {{ w: 'you', line: 0, s: 0.7, e: 0.9 }},
                ];
                const occ1 = tm.wordCue('you', 0, {{ occurrence: 1, edge: 's' }});
                const occ2 = tm.wordCue('you', 0, {{ occurrence: 2, edge: 'e' }});
                let missingErr = '';
                try {{ tm.wordCue('missing', 0); }} catch (e) {{ missingErr = e.message; }}
                let ambigErr = '';
                try {{ tm.wordCue('you', 0); }} catch (e) {{ ambigErr = e.message; }}

                const handoffWords = [
                    {{ w: 'First', line: 0, s: 0.1, e: 0.4 }},
                    {{ w: 'second', line: 0, s: 0.45, e: 0.8 }},
                    {{ w: 'motion', line: 1, s: 1.1, e: 1.5 }},
                    {{ w: 'beat', line: 1, s: 1.55, e: 1.9 }},
                    {{ w: 'after', line: 2, s: 2.1, e: 2.4 }},
                ];
                const handoffShots = [
                    {{ id: 'S01', at: 0, end: 1.0, captionOwner: 'ordinary' }},
                    {{ id: 'S02', at: 1.0, end: 2.0, captionOwner: 'motion' }},
                    {{ id: 'S03', at: 2.0, end: 3.0, captionOwner: 'ordinary' }},
                ];
                const owned = cap.buildOwnedCaptions(handoffWords, handoffShots, {{}});
                tm.T.words = origWords;
                return {{ occ1, occ2, missingErr, ambigErr, ownership: owned.ownership, pages: owned.pages }};
            }}""")
            assert p2_res["occ1"] == 0.1 and p2_res["occ2"] == 0.9, f"Repeated wordCue failed: {p2_res}"
            assert "Expected" in p2_res["missingErr"] and "Expected" in p2_res["ambigErr"], f"Missing/ambig error failed: {p2_res}"
            assert p2_res["ownership"]["duplicatedWords"] == 0 and p2_res["ownership"]["uncoveredWords"] == 0
            assert len(p2_res["pages"]) == 2 and p2_res["pages"][0]["text"] == "First second" and p2_res["pages"][1]["text"] == "after"
            bars = await page.evaluate("""() => {
                window.OP.draw(1.0);
                const ctx = document.getElementById('cv').getContext('2d');
                const topPx = Array.from(ctx.getImageData(540, 100, 1, 1).data);
                const botPx = Array.from(ctx.getImageData(540, 1800, 1, 1).data);
                return { topPx, botPx };
            }""")
            assert bars["topPx"][:3] == [0, 0, 0] and bars["botPx"][:3] == [0, 0, 0], f"Bars not black: {bars}"

            # 3. Forward and reverse seek determinism
            f_a = await page.evaluate("window.OP.frame(1.5, 0.95, false)")
            await page.evaluate("window.OP.frame(5.2, 0.95, false)")
            f_b = await page.evaluate("window.OP.frame(1.5, 0.95, false)")
            assert f_a == f_b, "Non-deterministic frame after forward/reverse seek!"
            motion = await page.evaluate("""async () => {
                const {stageTransition, drawSignalRoute, widgetEntrance} = await import('/core/motion.js');
                const make = (color) => {
                    const cv = document.createElement('canvas');
                    cv.width = cv.height = 64;
                    const c = cv.getContext('2d');
                    if (color) { c.fillStyle = color; c.fillRect(0, 0, 64, 64); }
                    return c;
                };
                const before = make('red'), after = make('lime'), routed = make();
                const checks = {};
                for (const type of ['push', 'shutter']) {
                    const c = make();
                    stageTransition(c, before.canvas, after.canvas, {type}, 0.16);
                    const row = c.getImageData(0, 32, 64, 1).data;
                    checks[type] = [...Array(64).keys()].every(i => row[i * 4 + 3] === 255)
                        && row.some((v, i) => i % 4 === 0 && v === 255)
                        && row.some((v, i) => i % 4 === 1 && v === 255);
                }
                const route = [[10, 10], [20, 10], [20, 50]];
                checks.route = !drawSignalRoute(routed, route, 0.5) &&
                    routed.getImageData(20, 25, 1, 1).data[0] > 200 && drawSignalRoute(routed, route, 1);
                const entering = make();
                const rect = {x: 12, y: 12, w: 40, h: 40};
                widgetEntrance(entering, rect, 1, (c) => c.fillRect(0, 0, 64, 64));
                checks.entrance = entering.getImageData(10, 10, 1, 1).data[3] === 0 &&
                    entering.getImageData(12, 12, 1, 1).data[3] === 255;
                return checks;
            }""")
            assert all(motion.values()), f"Motion regression: {motion}"
            physical = await page.evaluate("""async () => {
                const ph = await import('/core/physical.js');
                const mk = () => {
                    const cv = document.createElement('canvas');
                    cv.width = 960; cv.height = 540;
                    return cv.getContext('2d');
                };
                const rect = { x: 20, y: 20, w: 920, h: 500 };
                const res = {};
                for (const [name, fn] of [
                    ['assemblyWorkbench', (c, p) => ph.assemblyWorkbench(c, rect, { artifactId: 'BOX-01' }, p)],
                    ['origamiFoldSpecimen', (c, p) => ph.origamiFoldSpecimen(c, rect, { artifactId: 'PAPER-01' }, p)],
                    ['pairedValuationCompare', (c, p) => ph.pairedValuationCompare(c, rect, { left: { label: 'A', value: '$1' }, right: { label: 'B', value: '$2' } }, p)],
                    ['missingJointCutaway', (c, p) => ph.missingJointCutaway(c, rect, {}, p, p)],
                ]) {
                    const c1 = mk(), c2 = mk();
                    fn(c1, 0.25); fn(c1, 1.0); fn(c1, 0.25);
                    fn(c2, 0.25);
                    const d1 = c1.canvas.toDataURL();
                    const d2 = c2.canvas.toDataURL();
                    // Also check zero/negative bounds no-op safety
                    ph[name](c1, { x: 0, y: 0, w: 0, h: 0 }, {}, 1);
                    res[name] = d1 === d2 && d1.length > 1000;
                }
                return res;
            }""")
            assert all(physical.values()), f"Physical widget browser proof failed: {physical}"
            stitch_sheets = await page.evaluate("""async () => {
                const lib = await import('/core/library.js');
                const mk = () => {
                    const cv = document.createElement('canvas');
                    cv.width = 960; cv.height = 540;
                    return cv.getContext('2d', { willReadFrequently: true });
                };
                const rect = { x: 20, y: 20, w: 920, h: 500 };
                const names = [
                    'flatPackChassisProp', 'storageBoxKinematicsProp', 'paperDeformationProp',
                    'hingeMechanismProp', 'dovetailInterlockProp', 'receiptSlipProp',
                    'priceTagProp', 'documentDossierProp', 'evidenceTapeProp',
                    'flatpackWorkbenchStage', 'creaseMacroStage', 'missingStepComparative',
                    'explodedAssemblyView', 'orthographicDetailInsert', 'materialTransformationStrip',
                    'internalCutawayXray', 'matchedSpecimenDelta',
                    'matchedSpecimensCard', 'pairedValuationLedger', 'baselineDeltaStrip',
                    'threeConditionMatrix', 'rankedMarkerRail', 'dualTrackChronoRuler', 'purePlacementStudy',
                    'annotatedMacroSeam', 'researchSourceCrop', 'artifactIdTag',
                    'stampedBomLedger', 'layeredMechanismSchematic', 'dualVariantComparison',
                ];
                const out = {};
                for (const name of names) {
                    const fn = lib[name];
                    if (typeof fn !== 'function') throw Error('Missing export: ' + name);
                    const c1 = mk(), c2 = mk();
                    fn(c1, rect, { light: true }, 0.35);
                    fn(c1, rect, { light: true }, 1.0);
                    c1.clearRect(0, 0, 960, 540);
                    fn(c1, rect, { light: true }, 0.35);
                    fn(c2, rect, { light: true }, 0.35);
                    fn(c1, { x: 0, y: 0, w: 0, h: 0 }, {}, 1);
                    const d1 = c1.canvas.toDataURL();
                    const d2 = c2.canvas.toDataURL();
                    out[name] = d1 === d2 && d1.length > 1200;
                }
                return out;
            }""")
            assert all(stitch_sheets.values()), f"Stitch Sheets 01-04 browser proof failed: {stitch_sheets}"
            stitch_sheets_5_9 = await page.evaluate("""async () => {
                const lib = await import('/core/library.js');
                const mk = () => {
                    const cv = document.createElement('canvas');
                    cv.width = 960; cv.height = 540;
                    return cv.getContext('2d', { willReadFrequently: true });
                };
                const rect = { x: 20, y: 20, w: 920, h: 500 };
                const names = [
                    'slideRegistrationStudy', 'camLockDowelSnapStudy', 'hingeDisplacementStudy',
                    'scoreCreaseFoldStudy', 'staggeredParsingStudy', 'physicalStepCounterStudy',
                    'incompleteStopGapStudy', 'silhouetteSurplusStudy', 'holdDetailIsolationStudy',
                    'orthogonalClearanceBypass', 'branchMergeBifurcation', 'parallelAlignmentRails',
                    'persistentSilhouetteTransfer', 'endpointContactAcknowledge', 'minimalDirectHairlineLink',
                    'crossDomainHandoff',
                    'cognitiveHardCut', 'shapeMatchCut', 'cutOnAction', 'macroInsertCut',
                    'directionCarryCut', 'mechanicalEvidenceShutter', 'planarCoaxialPush', 'shortMaskedOverlap',
                    'asymmetricTwoLineCaptionBeat', 'microSpacingHeroCaption', 'cutVsBaselineMaskCompare',
                    'scaleSnapCaptionBeat', 'signalMarkerCaptionBeat', 'paperInversionCaptionBeat',
                    'twoThoughtRevealCaption', 'baselineNudgeRuleCaption', 'typeToObjectMatchCut',
                    'boxStudyVideoProof', 'origamiFoldVideoProof', 'unfinishedJointVideoProof', 'heidelbergPressVideoProof',
                    'kineticVelocityPop', 'kineticSnapTrail', 'kineticContrastSlam', 'kineticSplitCompare',
                    'kineticStrikeReplace', 'kineticStampReframe', 'kineticMaskedWipe', 'kineticWiperUnderline',
                    'kineticCascade', 'kineticOpposingLockup',
                ];
                const out = {};
                for (const name of names) {
                    const fn = lib[name];
                    if (typeof fn !== 'function') throw Error('Missing Sheet 05-09 export: ' + name);
                    if (!lib.ECHO_LIBRARY_COMPONENTS.includes(name)) throw Error('Missing from ECHO_LIBRARY_COMPONENTS: ' + name);
                    const c1 = mk(), c2 = mk();
                    fn(c1, rect, { light: true }, 0.35);
                    fn(c1, rect, { light: true }, 0.85);
                    c1.clearRect(0, 0, 960, 540);
                    fn(c1, rect, { light: true }, 0.35);
                    fn(c2, rect, { light: true }, 0.35);
                    fn(c1, { x: 0, y: 0, w: 0, h: 0 }, {}, 1);
                    fn(c1, { x: 0, y: 0, w: -10, h: 50 }, {}, 1);
                    const d1 = c1.canvas.toDataURL();
                    const d2 = c2.canvas.toDataURL();
                    c2.clearRect(0, 0, 960, 540);
                    fn(c2, rect, { light: true }, 0.85);
                    const d3 = c2.canvas.toDataURL();
                    out[name] = d1 === d2 && d1.length > 1200 && d1 !== d3;
                }
                return out;
            }""")
            assert all(stitch_sheets_5_9.values()), f"Stitch Sheets 05-09 browser proof failed: {stitch_sheets_5_9}"

            # 4. Milestone 1 regressions: stageRectToOutput, qualityCues/cues/sfx, foley aliases,
            #    sunk_widgets aliases + defaults, trace instrumentation, stylised_captions, drawSignalRoute
            m1_res = await page.evaluate("""async () => {
                const st = await import('/core/stage.js');
                const eng = await import('/core/engine.js');
                const sfxMod = await import('/core/sfx.js');
                const sw = await import('/core/sunk_widgets.js');
                const sty = await import('/core/stylised_captions.js');
                const mot = await import('/core/motion.js');
                const lib = await import('/core/library.js');

                // 4a. stageRectToOutput positional + object + non-finite rejection
                const posRect = st.stageRectToOutput(180, 200, 1050, 600);
                const objRect = st.stageRectToOutput({ x: 180, y: 200, w: 1050, h: 600 });
                if (JSON.stringify(posRect) !== JSON.stringify(objRect)) {
                    throw new Error('stageRectToOutput positional vs object mismatch');
                }
                const rectErrs = [];
                for (const bad of [[NaN, 0, 10, 10], [0, Infinity, 10, 10], [{ x: 10, y: 10, w: NaN, h: 20 }], [null]]) {
                    try { st.stageRectToOutput(...bad); } catch (e) { rectErrs.push(e.message); }
                }
                if (rectErrs.length !== 4) throw new Error('Expected 4 stageRectToOutput finite errors: ' + rectErrs.length);

                // 4b. normalizeEchoCues (sfx fallback + finite filter) & normalizeQualityCues (aliases + NaN rejection)
                const cuesFromSfx = eng.normalizeEchoCues({
                    sfx: [
                        { t: 0.25, type: 'click', gain: 0.4 },
                        { t: NaN, type: 'slam', gain: 0.5 },
                        { at: 1.1, type: 'slam', gain: 0.5 },
                    ],
                });
                if (cuesFromSfx.cues.length !== 2 || cuesFromSfx.cueIssues.length !== 1) {
                    throw new Error('normalizeEchoCues failed: ' + JSON.stringify(cuesFromSfx));
                }
                const qNorm = eng.normalizeQualityCues([
                    { id: 'q1', start: 0.4, settle: 0.9, rect: st.stageRectToOutput({ x: 100, y: 100, w: 400, h: 200 }) },
                    { shot: 'S02', t: 1.2, dur: 0.4, bounds: { x: 10, y: 700, w: 300, h: 150 } },
                ]);
                if (qNorm.length !== 2 || qNorm[0].at !== 0.4 || qNorm[0].by !== 0.9 || qNorm[0].bounds.length !== 4 || qNorm[1].bounds[2] !== 300) {
                    throw new Error('normalizeQualityCues alias failed: ' + JSON.stringify(qNorm));
                }
                let badQErr = '';
                try {
                    eng.normalizeQualityCues([{ id: 'bad', start: 0.5, settle: 0.9, rect: [0, NaN, 100, 100] }]);
                } catch (e) { badQErr = e.message; }
                if (!badQErr) throw new Error('Expected normalizeQualityCues to throw on non-finite rect');

                // 4c. OP.foleyTypes() Earshot expansion & SFX.render alias resolution + synth fallback + large sfxChunk
                const expandedFoley = eng.expandEchoFoleyTypes([
                    { t: 0.1, type: 'click' },
                    { t: 0.2, type: 'slam' },
                    { t: 0.3, type: 'type' },
                    { t: 0.4, type: 'whoosh' },
                ]);
                if (JSON.stringify(expandedFoley) !== JSON.stringify(['type', 'thump', 'whoosh'])) {
                    throw new Error('expandEchoFoleyTypes mismatch: ' + JSON.stringify(expandedFoley));
                }
                // Build a minimal 48kHz mono PCM16 WAV in base64 with non-zero pulse for 'type'
                const makeWavB64 = (amp = 12000) => {
                    const n = 2400;
                    const buf = new ArrayBuffer(44 + n * 2);
                    const dv = new DataView(buf);
                    const writeStr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
                    writeStr(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); writeStr(8, 'WAVE');
                    writeStr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
                    dv.setUint16(22, 1, true); dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true);
                    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
                    writeStr(36, 'data'); dv.setUint32(40, n * 2, true);
                    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.round(amp * Math.sin(i * 0.2)), true);
                    const u8 = new Uint8Array(buf);
                    let bin = '';
                    for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
                    return btoa(bin);
                };
                const sampleRes = await sfxMod.SFX.render((k) => {
                    k.play('click', 0.05, { gain: 0.5 });
                    k.play('slam', 0.25, { gain: 0.5 });
                }, 0.6, 48000, { samples: { type: makeWavB64(14000), thump: makeWavB64(14000) } });
                const synthRes = await sfxMod.SFX.render((k) => {
                    k.play('click', 0.05, { gain: 0.5 });
                    k.play('slam', 0.25, { gain: 0.5 });
                }, 0.6, 48000, {});
                if (!(sampleRes.peak > 0.05 && synthRes.peak > 0.05)) {
                    throw new Error('SFX sample/synth playback failed');
                }
                // Verify chunked sfxChunk across > 0x8000 bytes
                const sfxMeta = await window.OP.renderSfx(48000);
                const chunkLen = 0x12000;
                const b64Chunk = window.OP.sfxChunk(0, Math.min(chunkLen, sfxMeta.bytes));
                if (!b64Chunk || atob(b64Chunk).length !== Math.min(chunkLen, sfxMeta.bytes)) {
                    throw new Error('sfxChunk byte length mismatch');
                }

                // 4d. sunk_widgets defaults preservation vs alias binding
                const mkCtx = () => {
                    const cv = document.createElement('canvas');
                    cv.width = 960; cv.height = 540;
                    const c = cv.getContext('2d', { willReadFrequently: true });
                    c._panels = [];
                    c._widgets = [];
                    c.recordEchoPanel = (r) => c._panels.push(r);
                    c.recordEchoWidget = (w) => { if (!c._widgets.includes(w)) c._widgets.push(w); };
                    return c;
                };
                const rect = { x: 40, y: 40, w: 880, h: 460 };
                const widgetCases = [
                    ['fractureNumber', { label: 'TOMORROW BILL', value: 'COSTING MORE', sub: 'Per extra month' }],
                    ['redactionSweep', { light: true, title: 'COMPROMISES MADE', lines: ['ONE', 'TWO', 'THREE'] }],
                    ['loopExit', { light: true, title: 'THE RESCUE LOOP', loopLabel: 'ONE MORE WEEK', exitLabel: 'EXIT BLOCKED' }],
                    ['auditTicket', { light: true, title: 'LEDGER // ITEMIZED', items: [{ label: 'YEARS', value: '3.0' }] }],
                    ['decisionQuadrant', { title: 'QUADRANT', topLeft: 'A: 1', topRight: 'B: 2', bottomLeft: 'C: 3', bottomRight: 'D: 4' }],
                    ['splitFlapCounter', { label: 'EXTRA TIME STAYED', value: '+06 MO', sub: 'SIX MORE MONTHS PAID' }],
                ];
                const widgetChecks = {};
                for (const [name, customData] of widgetCases) {
                    const cDefA = mkCtx(), cDefB = mkCtx(), cAlias = mkCtx();
                    sw[name](cDefA, rect, {}, 1);
                    sw[name](cDefB, rect, { light: customData.light ?? false }, 1);
                    sw[name](cAlias, rect, customData, 1);
                    const dDef = cDefB.canvas.toDataURL();
                    const dAlias = cAlias.canvas.toDataURL();
                    widgetChecks[name] = dDef !== dAlias && cAlias._panels.length >= 1 && cAlias._widgets.includes(name);
                }
                // Check exact zero-data default match between {} and { light: false } on fractureNumber
                const c0 = mkCtx(), c1 = mkCtx();
                sw.fractureNumber(c0, rect, {}, 1);
                sw.fractureNumber(c1, rect, { light: false }, 1);
                widgetChecks.defaultExact = c0.canvas.toDataURL() === c1.canvas.toDataURL();

                // 4e. Trace instrumentation: panels vs non-panel exclusions
                const cTypo = mkCtx();
                lib.drawEditorialChrome(cTypo, { leftTag: 'CHROME', rightTag: 'TEST' });
                lib.editorialField(cTypo, rect);
                if (cTypo._panels.length !== 0) throw new Error('Chrome/editorialField must NOT record panels');
                lib.brutalTypographicHook(cTypo, { lead: 'A', body: 'B', emphasisWord: 'B', t: 1, emphasisAt: 0.5 });
                if (cTypo._panels.length !== 0 || !cTypo._widgets.includes('brutalTypographicHook')) {
                    throw new Error('brutalTypographicHook panel/widget trace error');
                }
                const cCutStageOnly = mkCtx();
                lib.cognitiveHardCut(cCutStageOnly, rect, { stageOnly: true }, 0.7);
                if (cCutStageOnly._panels.length !== 0 || !cCutStageOnly._widgets.includes('cognitiveHardCut')) {
                    throw new Error('stageOnly cut must NOT record panel');
                }
                const demoTrace = window.OP.gatewayTrace();
                const demoWidgets = demoTrace.frames.flat().flatMap((f) => f.widgets || []);
                const demoPanels = demoTrace.frames.flat().flatMap((f) => f.panels || []);
                if (!demoWidgets.length || !demoPanels.length) {
                    throw new Error('Expected demo gatewayTrace to populate widgets and panels');
                }

                // 4f. stylised_captions: tone='muted', entry='scale-snap', unsupported throws, no panel recorded
                const cSty = mkCtx();
                const styComp = sty.createStylisedCaptions(cSty, {
                    id: 'm1-sty',
                    field: 'ink',
                    shotStart: 0,
                    shotEnd: 2.0,
                    lines: [
                        { id: 'l1', text: 'Muted line', fontSize: 56, tone: 'muted', cue: { at: 0 } },
                        { id: 'l2', text: 'Snap entry', fontSize: 88, entry: 'scale-snap', cue: { at: 0.4 }, entryDuration: 0.25 },
                    ],
                });
                styComp.draw(cSty, 0.45);
                const midSnap = cSty.canvas.toDataURL();
                cSty.clearRect(0, 0, 960, 540);
                styComp.draw(cSty, 0.90);
                const settledSnap = cSty.canvas.toDataURL();
                if (cSty._panels.length !== 0 || !cSty._widgets.includes('stylisedCaptions') || midSnap === settledSnap) {
                    throw new Error('stylisedCaptions muted/scale-snap/trace check failed');
                }
                let badEntryErr = '', badToneErr = '';
                try { sty.prepareStylisedCaptions(cSty, { lines: [{ text: 'Bad', entry: 'bogus', cue: { at: 0 } }] }); }
                catch (e) { badEntryErr = e.message; }
                try { sty.prepareStylisedCaptions(cSty, { lines: [{ text: 'Bad', tone: 'neon', cue: { at: 0 } }] }); }
                catch (e) { badToneErr = e.message; }
                if (!badEntryErr || !badToneErr) throw new Error('Expected unsupported entry/tone to throw');

                // 4g. drawSignalRoute width override
                const cR4 = mkCtx(), cR10 = mkCtx();
                mot.drawSignalRoute(cR4, [[40, 100], [300, 100]], 1, {});
                mot.drawSignalRoute(cR10, [[40, 100], [300, 100]], 1, { width: 10 });
                const p4 = cR4.getImageData(170, 96, 1, 1).data[3];
                const p10 = cR10.getImageData(170, 96, 1, 1).data[3];
                if (!(p4 === 0 && p10 > 200)) {
                    throw new Error('drawSignalRoute width override did not widen stroke: ' + JSON.stringify({ p4, p10 }));
                }

                return { badQErr, widgetChecks, expandedFoley, demoWidgetCount: demoWidgets.length, demoPanelCount: demoPanels.length };
            }""")
            assert all(m1_res["widgetChecks"].values()), f"sunk_widgets regression failed: {m1_res}"
            print(f"PASS: Milestone 1 JS regressions (stageRectToOutput, cues/qualityCues, foley/sfx, sunk_widgets, trace, stylised_captions, drawSignalRoute)")
            await browser.close()
    finally:
        srv.shutdown()


def check_pinning_rejection():
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / "dummy.js"
        f.write_text("export const x = 1;\n", encoding="utf-8")
        from shared.render_inputs import digest
        pinned = {"/dummy.js": (f, digest(f), f)}
        echo_render.verify_pinned_inputs(pinned)
        f.write_text("export const x = 2;\n", encoding="utf-8")
        try:
            echo_render.verify_pinned_inputs(pinned)
            raise AssertionError("Expected verify_pinned_inputs to reject modified file")
        except RuntimeError as exc:
            assert "changed during capture" in str(exc)


def check_encode_frame_count():
    proof_mp4 = ENGINE_DIR / "demo" / "renders" / "phase1-proof.mp4"
    assert proof_mp4.is_file(), f"Missing encoded proof MP4: {proof_mp4}"
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-count_frames", "-show_entries", "stream=nb_read_frames,width,height,r_frame_rate",
        "-of", "json", str(proof_mp4)
    ], text=True)
    stream = json.loads(out)["streams"][0]
    lines_json = json.loads((ENGINE_DIR / "demo" / "data" / "lines.json").read_text(encoding="utf-8"))
    expected_frames = int(round(float(lines_json["duration"]) * 30))
    actual_frames = int(stream["nb_read_frames"])
    assert actual_frames == expected_frames, f"Frame count mismatch: {actual_frames} != {expected_frames}"
    assert stream["width"] == 1080 and stream["height"] == 1920 and stream["r_frame_rate"] == "30/1"
    print(f"PASS: Encode verified ({actual_frames} frames @ 1080x1920 30fps)")


def check_imported_audio_reuse():
    import shutil
    from shared import render_inputs
    with tempfile.TemporaryDirectory() as tmp:
        proj = Path(tmp) / "proj"
        (proj / "data").mkdir(parents=True)
        src_wav = proj / "voice_ref.wav"
        shutil.copyfile(ENGINE_DIR / "demo" / "data" / "narration.wav", src_wav)
        shutil.copyfile(ENGINE_DIR / "demo" / "data" / "narration.wav", proj / "data" / "narration.wav")
        shutil.copyfile(ENGINE_DIR / "demo" / "data" / "lines.json", proj / "data" / "lines.json")
        shutil.copyfile(ENGINE_DIR / "demo" / "data" / "words.json", proj / "data" / "words.json")
        script = json.loads((ENGINE_DIR / "demo" / "script.json").read_text(encoding="utf-8"))
        script["audioSource"] = "voice_ref.wav"
        render_inputs.write_json(proj / "script.json", script)

        src_sha = render_inputs.digest(src_wav)
        prov = {
            "mode": "imported",
            "voice": "nishi",
            "source_path": "voice_ref.wav",
            "source_sha256": src_sha,
            "voice_sha256": render_inputs.voice_identity(script),
            "echo_reuse_sha256": echo_render.echo_voice_identity(script, src_sha),
            "files": {name: render_inputs.digest(proj / "data" / name) for name in render_inputs.DATA_FILES},
        }
        render_inputs.write_json(proj / "data" / render_inputs.PROVENANCE, prov)

        # Typographic-only edit reuses bundle cleanly
        script["title"] = "Updated Typographic Title"
        render_inputs.write_json(proj / "script.json", script)
        echo_render.verify_echo_audio_bundle(proj)

        # Changing spoken text invalidates bundle
        script["lines"][0]["text"] = "Changed spoken line."
        render_inputs.write_json(proj / "script.json", script)
        try:
            echo_render.verify_echo_audio_bundle(proj)
            raise AssertionError("Expected verify_echo_audio_bundle to reject changed spoken text")
        except ValueError as exc:
            assert "Script narration changed" in str(exc)

        # Changing source audio bytes invalidates bundle
        script["lines"][0]["text"] = "They texted back. You still read it as rejection."
        render_inputs.write_json(proj / "script.json", script)
        src_wav.write_bytes(b"RIFF0000WAVE")
        try:
            echo_render.verify_echo_audio_bundle(proj)
            raise AssertionError("Expected verify_echo_audio_bundle to reject changed source audio")
        except ValueError as exc:
            assert "Imported audio source changed" in str(exc)


def check_render_mastering_and_foley():
    render_src = (ENGINE_DIR / "scripts" / "render.py").read_text(encoding="utf-8")
    assert "TP=-1.5" in render_src and "TP=-1.0" not in render_src, "render.py must use TP=-1.5"
    af_default = echo_render.build_norm_af(None)
    af_measured = echo_render.build_norm_af({
        "input_i": "-18.2",
        "input_lra": "6.4",
        "input_tp": "-2.1",
        "input_thresh": "-28.5",
        "target_offset": "0.3",
    })
    expected_limiter = "aresample=192000,alimiter=limit=0.84:level=false,aresample=48000"
    assert "TP=-1.5" in af_default and expected_limiter in af_default, af_default
    assert "TP=-1.5" in af_measured and expected_limiter in af_measured, af_measured
    assert echo_render.expand_foley_types(["click", "slam", "type", "bell"]) == ["type", "thump", "bell"]
    print("PASS: render.py TP=-1.5 + 4x oversampled 0.84 limiter & expand_foley_types verified")


def main():
    echo_render.ensure_ffmpeg_path()
    check_render_mastering_and_foley()
    asyncio.run(run_browser_checks())
    print("PASS: Coordinate map, timeline validation, caption ownership, repeated wordCue, black bars, offline seek determinism")
    check_pinning_rejection()
    print("PASS: Transitive input pinning rejects mid-capture modification")
    check_imported_audio_reuse()
    print("PASS: Imported audio reuse accepts typographic edits and rejects spoken/audio changes")
    if (ENGINE_DIR / "demo" / "renders" / "phase1-proof.mp4").is_file():
        check_encode_frame_count()


if __name__ == "__main__":
    main()
