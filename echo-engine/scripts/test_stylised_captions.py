"""ECHO Engine — Stylised Captions Comprehensive Verification Suite (Phases 0–3)."""
import asyncio
import hashlib
import json
import sys
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ENGINE_DIR.parent
sys.path.insert(0, str(ENGINE_DIR / "scripts"))
sys.path.insert(0, str(REPO_ROOT))
import render as echo_render  # noqa: E402
from shared.media_paths import resolve_candidate_media  # noqa: E402


CONTROL_PACKET = ENGINE_DIR / "confirmation-loop" / "renders" / "gateway" / "render-u1qoo2qr"
CONTROL_SHA256 = "1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b"


def check_control_locked():
    resolved = resolve_candidate_media(CONTROL_PACKET, expected_sha256=CONTROL_SHA256, repo_root=REPO_ROOT)
    assert resolved.sha256 == CONTROL_SHA256, f"Control candidate altered: {resolved.sha256} != {CONTROL_SHA256}"
    print(f"PASS: Phase 0 control candidate untouched (SHA-256 verified via {resolved.source}: {resolved.path.relative_to(REPO_ROOT).as_posix()})")


async def run_browser_suite():
    from playwright.async_api import async_playwright

    srv, port = echo_render.start_server(ENGINE_DIR)
    errors = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**echo_render.browser_options(p), args=["--force-color-profile=srgb"])
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page = await ctx.new_page()
            await page.route(
                "**/*",
                lambda route: route.continue_()
                if "127.0.0.1" in route.request.url or route.request.url.startswith("data:")
                else route.abort(),
            )
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
            page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)

            await page.goto(f"http://127.0.0.1:{port}/stylised-captions-fixture/index.html?capture=1", wait_until="networkidle")
            await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=30000)
            boot_err = await page.evaluate("window.OP.bootError || null")
            assert not boot_err and not errors, f"Fixture boot error: {boot_err} {errors}"

            # 1. Fixture trace & seek determinism
            res_fixture = await page.evaluate("""() => {
                const trace = window.OP.gatewayTrace();
                const times = [0.2, 0.95, 1.88, 2.533, 2.60, 2.65, 2.75, 2.95];
                const fwd = times.map(t => window.OP.frame(t, 0.95, false));
                const rev = [...times].reverse().map(t => window.OP.frame(t, 0.95, false)).reverse();
                const scr = [2.65, 0.2, 2.95, 1.88, 2.60].map(t => window.OP.frame(t, 0.95, false));
                const matchScr = [fwd[5], fwd[0], fwd[7], fwd[2], fwd[4]].every((v, i) => v === scr[i]);
                return { trace, fwdEqualRev: fwd.every((v, i) => v === rev[i]), matchScr };
            }""")
            assert res_fixture["fwdEqualRev"] and res_fixture["matchScr"], "Fixture seek determinism failed"
            own = res_fixture["trace"]["caption_ownership"]
            assert own["duplicatedWords"] == 0 and own["uncoveredWords"] == 0 and own["totalWords"] == 9
            print("PASS: Standalone stylised-captions-fixture deterministic forward/reverse/scrambled seeking & ownership")

            # 2. Comprehensive unit & edge-case tests in loaded font context
            unit_res = await page.evaluate(f"""async () => {{
                const LIB = await import('/core/library.js');
                const CO = await import('/shared/caption_ownership.js');
                const CAP = await import('/core/captions.js');
                const cv = document.createElement('canvas');
                cv.width = 1920; cv.height = 1080;
                const ctx = cv.getContext('2d', {{ willReadFrequently: true }});

                const sampleWords = [
                    {{ w: 'You', line: 0, s: 0.20, e: 0.45 }},
                    {{ w: 'called', line: 0, s: 0.50, e: 0.85 }},
                    {{ w: 'you', line: 0, s: 0.90, e: 1.20 }},
                    {{ w: "It's", line: 1, s: 1.40, e: 1.65 }},
                    {{ w: 'naïve', line: 1, s: 1.70, e: 2.00 }},
                    {{ w: 'ending.', line: 1, s: 2.05, e: 2.40 }},
                ];

                // 2a. Repeated cue & missing cue validation
                let missingCueErr = '', ambigCueErr = '', ambigSpanErr = '', multiInvErr = '';
                try {{ LIB.resolveCueTime({{ line: 0, phrase: 'nonexistent' }}, sampleWords, []); }} catch (e) {{ missingCueErr = e.message; }}
                try {{ LIB.resolveCueTime({{ line: 0, phrase: 'you' }}, sampleWords, []); }} catch (e) {{ ambigCueErr = e.message; }}
                const c1 = LIB.resolveCueTime({{ line: 0, phrase: 'you', occurrence: 1, edge: 's' }}, sampleWords, [2]);
                const c2 = LIB.resolveCueTime({{ line: 0, phrase: 'you', occurrence: 2, edge: 'e' }}, sampleWords, [2]);
                if (c1.at !== 0.20 || c2.at !== 1.20 || c1.uncertain !== false || c2.uncertain !== true) {{
                    throw new Error('resolveCueTime occurrence/uncertain mismatch: ' + JSON.stringify({{ c1, c2 }}));
                }}

                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        lines: [{{ text: 'you and you', cue: {{ at: 0 }}, emphasis: [{{ target: 'you' }}] }}]
                    }}, {{ words: sampleWords }});
                }} catch (e) {{ ambigSpanErr = e.message; }}

                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        lines: [{{ text: 'Hello world.', cue: {{ at: 0 }} }}],
                        effects: [
                            {{ id: 'inv1', type: 'paper-inversion', at: 0.5 }},
                            {{ id: 'inv2', type: 'paper-inversion', at: 1.2 }},
                        ],
                    }}, {{ words: sampleWords }});
                }} catch (e) {{ multiInvErr = e.message; }}

                // 2b. Contrast rejection
                let contrastErr = '';
                try {{ LIB.assertReadableContrast('#F5F2E9', '#F1EFE8', 'white-on-paper'); }} catch (e) {{ contrastErr = e.message; }}

                // 2c. 4-step layout fallback order (authored -> scaled -> paged -> unfit error)
                const fitAuthored = LIB.prepareStylisedCaptions(ctx, {{
                    lines: [{{ text: 'Short line.', fontSize: 84, cue: {{ at: 0 }} }}],
                }}, {{ words: sampleWords }});

                const fitScaled = LIB.prepareStylisedCaptions(ctx, {{
                    bounds: {{ x: 120, y: 180, w: 900, h: 500 }},
                    minFontSize: 44,
                    lines: [{{ text: 'You already wrote the ending today', fontSize: 110, cue: {{ at: 0 }} }}],
                }}, {{ words: sampleWords }});

                const longWords = 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen'.split(' ').map((w, idx) => ({{
                    w, line: 0, s: 0.1 + idx * 0.22, e: 0.28 + idx * 0.22
                }}));
                const fitPaged = LIB.prepareStylisedCaptions(ctx, {{
                    bounds: {{ x: 120, y: 180, w: 680, h: 400 }},
                    minFontSize: 44,
                    lines: [{{ line: 0, text: 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen', fontSize: 96, cue: {{ at: 0.1 }} }}],
                }}, {{ words: longWords, shotEnd: 3.5 }});

                let fitErrMsg = '';
                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        bounds: {{ x: 120, y: 180, w: 260, h: 300 }},
                        minFontSize: 48,
                        lines: [{{ text: 'Supercalifragilisticexpialidocious', fontSize: 80, cue: {{ at: 0 }} }}],
                    }}, {{ words: sampleWords }});
                }} catch (e) {{ fitErrMsg = e.message; }}

                // 2d. Accents, apostrophes, narrow letters, period clips & scale-snap peak reservation
                const glyphSpec = LIB.prepareStylisedCaptions(ctx, {{
                    layout: 'asymmetric-stack',
                    shotStart: 0,
                    shotEnd: 3.0,
                    lines: [
                        {{
                            id: 'l-acc',
                            text: "It's naïve, illicit &",
                            fontSize: 64,
                            phrases: [
                                {{ id: 'p1', text: "It's naïve,", entry: 'cut', cue: {{ at: 0.1 }} }},
                                {{ id: 'p2', text: 'illicit &', entry: 'mask', cue: {{ at: 0.8 }} }},
                            ],
                        }},
                        {{
                            id: 'l-end',
                            text: 'the ending.',
                            fontSize: 90,
                            cue: {{ at: 0.1 }},
                            emphasis: [
                                {{
                                    id: 'e-end',
                                    target: 'ending.',
                                    scale: 1.35,
                                    effect: {{ id: 'fx-strike-snap', type: 'strike-and-snap', at: 1.5, frames: 5, snapScale: 1.07 }},
                                }},
                            ],
                        }},
                    ],
                }}, {{ words: sampleWords }});

                // Verify prior phrase does NOT shift when second phrase enters
                const p1TokBefore = glyphSpec.pages[0].layout.lines[0].tokens.filter(t => t.phraseIndex === 0).map(t => ({{ x: t.x, y: t.y }}));
                LIB.drawStylisedCaptions(ctx, glyphSpec, 0.3);
                const beforeP2 = cv.toDataURL('image/png');
                LIB.drawStylisedCaptions(ctx, glyphSpec, 1.1);
                const p1TokAfter = glyphSpec.pages[0].layout.lines[0].tokens.filter(t => t.phraseIndex === 0).map(t => ({{ x: t.x, y: t.y }}));
                const priorStable = JSON.stringify(p1TokBefore) === JSON.stringify(p1TokAfter);

                // Verify moving edge pixel contrast during word-strike (both sides of wipe edge must be visible, zero white-on-white or dark-on-dark)
                const box = glyphSpec.targetBoxes['e-end'].box;
                LIB.drawStylisedCaptions(ctx, glyphSpec, 1.5 + 2 / 30); // midpoint of 5-frame strike
                const midData = ctx.getImageData(Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h)).data;
                let hasSignal = false, hasDarkInk = false, hasIvory = false;
                for (let idx = 0; idx < midData.length; idx += 4) {{
                    const r = midData[idx], g = midData[idx + 1], b = midData[idx + 2];
                    if (r > 220 && g > 100 && g < 150 && b < 100) hasSignal = true; // #F0784A
                    if (r < 30 && g < 30 && b < 30) hasDarkInk = true; // #111110
                    if (r > 230 && g > 225 && b > 215) hasIvory = true; // #F5F2E9
                }}

                // Verify paper inversion single frame switch & light-dark variant + color-only + scale-only + baseline-nudge + staggered-two-thought
                const invSpec = LIB.prepareStylisedCaptions(ctx, {{
                    field: 'ink',
                    layout: 'staggered-two-thought',
                    shotStart: 0,
                    shotEnd: 3.0,
                    lines: [
                        {{ id: 't1', text: 'First thought stays.', fontSize: 64, cue: {{ at: 0.1 }}, subdueOnReply: true }},
                        {{
                            id: 't2',
                            text: 'Second thought nudges.',
                            fontSize: 80,
                            cue: {{ at: 0.9 }},
                            emphasis: [
                                {{ id: 'e-nudge', target: 'nudges.', effect: {{ id: 'fx-inv', type: 'paper-inversion', at: 1.8, variant: 'light-dark' }} }},
                            ],
                        }},
                    ],
                }}, {{ words: sampleWords }});
                LIB.drawStylisedCaptions(ctx, invSpec, 1.78);
                const preInvBg = Array.from(ctx.getImageData(40, 40, 1, 1).data);
                LIB.drawStylisedCaptions(ctx, invSpec, 1.81);
                const postInvBg = Array.from(ctx.getImageData(40, 40, 1, 1).data);

                // Verify nudge + color-only + scale-only compile and render deterministically with save/restore intact
                const variantsSpec = LIB.prepareStylisedCaptions(ctx, {{
                    layout: 'single-hero',
                    align: 'center',
                    shotStart: 0,
                    shotEnd: 2.0,
                    lines: [{{
                        text: 'Color scale nudge',
                        fontSize: 88,
                        cue: {{ at: 0.1 }},
                        emphasis: [
                            {{ id: 'v1', target: 'Color', effect: {{ id: 'fx-c', type: 'color-only', at: 0.4 }} }},
                            {{ id: 'v2', target: 'scale', effect: {{ id: 'fx-s', type: 'scale-snap', at: 0.7, frames: 4 }} }},
                            {{ id: 'v3', target: 'nudge', effect: {{ id: 'fx-n', type: 'baseline-nudge', at: 1.0, frames: 4, nudge: {{ dx: 8, dy: -6 }} }} }},
                        ],
                    }}],
                }}, {{ words: sampleWords }});
                const savedFill = ctx.fillStyle;
                LIB.drawStylisedCaptions(ctx, variantsSpec, 1.05);
                const afterFill = ctx.fillStyle;

                // Verify cue near shot end gets clamped/skipped rather than running past cut
                const crowdSpec = LIB.prepareStylisedCaptions(ctx, {{
                    shotStart: 0,
                    shotEnd: 2.0,
                    lines: [{{
                        text: 'Late cue here.',
                        cue: {{ at: 0 }},
                        emphasis: [{{ id: 'e-late', target: 'here.', effect: {{ id: 'fx-late', type: 'word-strike', at: 1.96, frames: 5 }} }}],
                    }}],
                }}, {{ words: sampleWords }});
                const lateSkipped = crowdSpec.pages[0].layout.lines[0].tokens.find(t => t.emphasis)?.emphasis?.effect?.skipped;

                // Shortened (clamped, not skipped) cue duration when near shot end
                const shortenSpec = LIB.prepareStylisedCaptions(ctx, {{
                    shotStart: 0,
                    shotEnd: 2.0,
                    lines: [{{
                        text: 'Shorten cue here.',
                        cue: {{ at: 0 }},
                        emphasis: [{{ id: 'e-short', target: 'here.', effect: {{ id: 'fx-short', type: 'word-strike', at: 1.84, frames: 6 }} }}],
                    }}],
                }}, {{ words: sampleWords }});
                const shortFx = shortenSpec.pages[0].layout.lines[0].tokens.find(t => t.emphasis)?.emphasis?.effect;
                const shortClamped = !shortFx.skipped && shortFx.duration < shortFx.rawDuration && shortFx.cueAt + shortFx.duration <= 2.0 - 2 / 30 + 1e-6;

                // Contrast checks on Paper/Ink & invisible strike variant
                let paperSigErr = '', inkBurntErr = '', invisStrikeErr = '';
                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        field: 'paper',
                        lines: [{{ text: 'Orange on paper', cue: {{ at: 0 }}, emphasis: [{{ target: 'Orange', color: 'signal' }}] }}],
                    }});
                }} catch (e) {{ paperSigErr = e.message; }}
                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        field: 'ink',
                        lines: [{{ text: 'Burnt on ink', cue: {{ at: 0 }}, emphasis: [{{ target: 'Burnt', color: 'burnt' }}] }}],
                    }});
                }} catch (e) {{ inkBurntErr = e.message; }}
                try {{
                    LIB.prepareStylisedCaptions(ctx, {{
                        field: 'ink',
                        lines: [{{ text: 'Invisible box', cue: {{ at: 0 }}, emphasis: [{{ target: 'box', effect: {{ type: 'word-strike', at: 0.2, variant: 'ink-ivory' }} }}] }}],
                    }});
                }} catch (e) {{ invisStrikeErr = e.message; }}
                // Valid semantic accent color on Paper passes
                const paperAccentOk = LIB.prepareStylisedCaptions(ctx, {{
                    field: 'paper',
                    lines: [{{ text: 'Readable accent', cue: {{ at: 0 }}, emphasis: [{{ target: 'accent', color: 'accent' }}] }}],
                }});

                // Double-counted leftShift fix for ri===0 with accent box
                const r0Spec = LIB.prepareStylisedCaptions(ctx, {{
                    lines: [{{ text: 'Ending.', cue: {{ at: 0 }}, emphasis: [{{ target: 'Ending.', effect: {{ type: 'word-strike', at: 0.2 }} }}] }}],
                }});
                const r0Line = r0Spec.pages[0].layout.lines[0];
                const leftShiftExact = Math.abs(r0Line.effectiveW - r0Line.width) < 1e-4;

                // Hyphenated / contraction / sub-slice word-paging fallback
                const hypWords = [
                    {{ w: 'Intro', line: 0, s: 0.05, e: 0.15 }},
                    {{ w: 'Forty', line: 0, s: 0.20, e: 0.35 }},
                    {{ w: 'seven', line: 0, s: 0.36, e: 0.50 }},
                    {{ w: 'minutes', line: 0, s: 0.52, e: 0.70 }},
                    {{ w: 'of', line: 0, s: 0.72, e: 0.85 }},
                    {{ w: 'total', line: 0, s: 0.88, e: 1.05 }},
                    {{ w: 'silence', line: 0, s: 1.08, e: 1.25 }},
                    {{ w: 'today', line: 0, s: 1.28, e: 1.50 }},
                ];
                const hypPaged = LIB.prepareStylisedCaptions(ctx, {{
                    bounds: {{ x: 120, y: 180, w: 460, h: 300 }},
                    minFontSize: 44,
                    lines: [{{ line: 0, text: 'Forty-seven minutes of total silence today', fontSize: 96, cue: {{ at: 0.2 }} }}],
                }}, {{ words: hypWords, shotEnd: 2.0 }});

                // Simultaneous-cue lines in tight vertical box must never create 0-duration pages
                const simPages = LIB.prepareStylisedCaptions(ctx, {{
                    bounds: {{ x: 120, y: 180, w: 480, h: 110 }},
                    minFontSize: 44,
                    lines: [
                        {{ text: 'First short', fontSize: 96, cue: {{ at: 0 }} }},
                        {{ text: 'Second short', fontSize: 96, cue: {{ at: 0 }} }},
                    ],
                }}, {{ shotEnd: 2.0 }});
                const noZeroDurPages = simPages.pages.every(p => p.endAt > p.startAt);

                // Shot-level paper-inversion + invertBox: true reserves padding
                const shotInvSpec = LIB.prepareStylisedCaptions(ctx, {{
                    field: 'ink',
                    effects: [{{ id: 'inv-shot', type: 'paper-inversion', at: 1.0, variant: 'ink-ivory' }}],
                    lines: [{{ text: 'Own exit.', cue: {{ at: 0 }}, emphasis: [{{ id: 'ex-box', target: 'exit.', invertBox: true }}] }}],
                }});
                const shotInvTok = shotInvSpec.pages[0].layout.lines[0].tokens.find(t => t.emphasis);

                // 2e. Cross-boundary caption ownership: ordinary -> stylised -> stylised -> ordinary,
                // plus single spoken line spanning ordinary -> stylised -> ordinary
                const crossWords = [
                    {{ w: 'Ordinary', line: 0, s: 0.1, e: 0.4 }},
                    {{ w: 'before', line: 0, s: 0.45, e: 0.8 }},
                    {{ w: 'cut', line: 0, s: 0.85, e: 1.15 }},
                    {{ w: 'First', line: 0, s: 1.25, e: 1.55 }},
                    {{ w: 'motion', line: 0, s: 1.60, e: 1.95 }},
                    {{ w: 'Second', line: 1, s: 2.10, e: 2.40 }},
                    {{ w: 'motion', line: 1, s: 2.45, e: 2.85 }},
                    {{ w: 'Back', line: 2, s: 3.05, e: 3.35 }},
                    {{ w: 'normal', line: 2, s: 3.40, e: 3.80 }},
                ];
                const crossShots = [
                    {{ id: 'S01_Ord', at: 0, end: 1.20, captionOwner: 'ordinary' }},
                    {{ id: 'S02_Sty1', at: 1.20, end: 2.05, captionOwner: 'motion' }},
                    {{ id: 'S03_Sty2', at: 2.05, end: 2.95, captionOwner: 'motion' }},
                    {{ id: 'S04_Ord2', at: 2.95, end: 4.00, captionOwner: 'ordinary' }},
                ];
                const ownedCross = CO.buildOwnedCaptions(crossWords, crossShots, {{}});
                const sameLineCross = [
                    {{ w: 'Alpha', line: 0, s: 0.1, e: 0.4 }},
                    {{ w: 'Beta', line: 0, s: 0.5, e: 0.8 }},
                    {{ w: 'Gamma', line: 0, s: 1.3, e: 1.6 }},
                    {{ w: 'Delta', line: 0, s: 2.2, e: 2.5 }},
                ];
                const sameLineShots = [
                    {{ id: 'A', at: 0, end: 1.0, captionOwner: 'ordinary' }},
                    {{ id: 'B', at: 1.0, end: 2.0, captionOwner: 'motion' }},
                    {{ id: 'C', at: 2.0, end: 3.0, captionOwner: 'ordinary' }},
                ];
                const ownedSameLine = CO.buildOwnedCaptions(sameLineCross, sameLineShots, {{}});

                // Match-cut anchor helper check
                const anchor = LIB.getStylisedTargetBox(glyphSpec, 'e-end');

                return {{
                    missingCueErr,
                    ambigCueErr,
                    ambigSpanErr,
                    multiInvErr,
                    contrastErr,
                    paperSigErr,
                    inkBurntErr,
                    invisStrikeErr,
                    paperAccentOk: Boolean(paperAccentOk.basePalette),
                    leftShiftExact,
                    hypPaged: [hypPaged.fitMode, hypPaged.pages.length],
                    noZeroDurPages,
                    shotInvPad: [shotInvTok.padX, shotInvTok.padY],
                    fitModes: [fitAuthored.fitMode, fitScaled.fitMode, fitPaged.fitMode, fitPaged.pages.length],
                    fitErrMsg,
                    priorStable,
                    movingEdgeColors: {{ hasSignal, hasDarkInk, hasIvory }},
                    preInvBg,
                    postInvBg,
                    ctxRestored: savedFill === afterFill,
                    lateSkipped,
                    shortClamped,
                    ownedCross: ownedCross.ownership,
                    crossPages: ownedCross.pages.map(p => p.text),
                    ownedSameLine: ownedSameLine.ownership,
                    sameLinePages: ownedSameLine.pages.map(p => p.text),
                    hasAnchor: Boolean(anchor && anchor.box && Number.isFinite(anchor.baselineY)),
                }};
            }}""")

            assert "not found" in unit_res["missingCueErr"], unit_res
            assert "Ambiguous cue" in unit_res["ambigCueErr"], unit_res
            assert "Ambiguous emphasis" in unit_res["ambigSpanErr"], unit_res
            assert "Only one paper-inversion" in unit_res["multiInvErr"], unit_res
            assert "Contrast violation" in unit_res["contrastErr"], unit_res
            assert "Contrast violation" in unit_res["paperSigErr"], unit_res
            assert "Contrast violation" in unit_res["inkBurntErr"], unit_res
            assert "matches" in unit_res["invisStrikeErr"], unit_res
            assert unit_res["paperAccentOk"] is True, unit_res
            assert unit_res["leftShiftExact"] is True, unit_res
            assert unit_res["hypPaged"][0] == "sequential-phrase-pages" and unit_res["hypPaged"][1] >= 2, unit_res
            assert unit_res["noZeroDurPages"] is True, unit_res
            assert unit_res["shotInvPad"][0] > 0 and unit_res["shotInvPad"][1] > 0, unit_res
            assert unit_res["fitModes"][:3] == ["authored-split", "scaled-to-floor", "sequential-phrase-pages"], unit_res
            assert unit_res["fitModes"][3] >= 2, unit_res
            assert "Supercalifragilisticexpialidocious" in unit_res["fitErrMsg"], unit_res
            assert unit_res["priorStable"] is True, unit_res
            assert all(unit_res["movingEdgeColors"].values()), f"Moving edge missing dual contrast: {unit_res['movingEdgeColors']}"
            assert unit_res["preInvBg"][:3] == [17, 17, 16] and unit_res["postInvBg"][:3] == [241, 239, 232], unit_res
            assert unit_res["ctxRestored"] is True, unit_res
            assert unit_res["lateSkipped"] is True, unit_res
            assert unit_res["shortClamped"] is True, unit_res
            assert unit_res["ownedCross"]["duplicatedWords"] == 0 and unit_res["ownedCross"]["uncoveredWords"] == 0
            assert unit_res["crossPages"] == ["Ordinary before cut", "Back normal"], unit_res["crossPages"]
            assert unit_res["ownedSameLine"]["duplicatedWords"] == 0 and unit_res["ownedSameLine"]["uncoveredWords"] == 0
            assert unit_res["sameLinePages"] == ["Alpha Beta", "Delta"], unit_res["sameLinePages"]
            assert unit_res["hasAnchor"] is True, unit_res
            print("PASS: All unit, cue/span validation, 4-step fit fallback, contrast, edge-clip, inversion, & ownership checks")

            # 3. Integrated proof boot & seek determinism check
            await page.goto(f"http://127.0.0.1:{port}/confirmation-loop-stylised/index.html?capture=1", wait_until="networkidle")
            await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=30000)
            cl_err = await page.evaluate("window.OP.bootError || null")
            assert not cl_err and not errors, f"Confirmation Loop stylised boot error: {cl_err} {errors}"
            cl_res = await page.evaluate("""() => {
                const tr = window.OP.gatewayTrace();
                const ts = [0.5, 2.62, 2.80, 4.9, 6.80, 10.5, 16.4, 21.25, 21.35];
                const fwd = ts.map(t => window.OP.frame(t, 0.9, false));
                const rev = [...ts].reverse().map(t => window.OP.frame(t, 0.9, false)).reverse();
                return { tr, det: fwd.every((v, i) => v === rev[i]) };
            }""")
            assert cl_res["det"] is True, "Integrated proof seek determinism failed"
            assert cl_res["tr"]["caption_issues"] == [], cl_res["tr"]["caption_issues"]
            assert cl_res["tr"]["caption_ownership"]["totalWords"] == 64
            assert cl_res["tr"]["caption_ownership"]["duplicatedWords"] == 0
            assert cl_res["tr"]["caption_ownership"]["uncoveredWords"] == 0
            print("PASS: Integrated confirmation-loop-stylised boots cleanly, deterministic seek, 64/64 owned words")

            await browser.close()
    finally:
        srv.shutdown()
        srv.server_close()


def main():
    echo_render.ensure_ffmpeg_path()
    check_control_locked()
    asyncio.run(run_browser_suite())


if __name__ == "__main__":
    main()
