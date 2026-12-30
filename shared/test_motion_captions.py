"""Verification suite for shared/caption_ownership.js and opt-in motion captions in Min & Neu."""
import asyncio
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
MIN_DIR = REPO_ROOT / "minimalism-engine"
NEU_DIR = REPO_ROOT / "neubrutalism-engine"


async def verify_shared_module(page, port):
    res = await page.evaluate(f"""async () => {{
        const co = await import('http://127.0.0.1:{port}/shared/caption_ownership.js');
        const words = [
            {{ w: 'Before', line: 0, s: 0.10, e: 0.35 }},
            {{ w: 'beat', line: 0, s: 0.40, e: 0.70 }},
            {{ w: 'inside', line: 0, s: 1.10, e: 1.45 }},
            {{ w: 'motion', line: 0, s: 1.50, e: 1.85 }},
            {{ w: 'after', line: 0, s: 2.10, e: 2.45 }},
        ];
        const shotsNoEnd = [
            {{ id: 'S01', at: 0.0, captionOwner: 'ordinary' }},
            {{ id: 'S02', at: 1.0, captionOwner: 'motion' }},
            {{ id: 'S03', at: 2.0 }},
        ];
        const owned = co.buildOwnedCaptions(words, shotsNoEnd, {{}}, {{ duration: 3.0 }});
        return owned;
    }}""")
    own = res["ownership"]
    assert own["totalWords"] == 5, f"Expected 5 words: {own}"
    assert own["ordinaryCount"] == 3 and own["motionCount"] == 2, f"Bad counts: {own}"
    assert own["duplicatedWords"] == 0 and own["uncoveredWords"] == 0, f"Ownership mismatch: {own}"
    assert own["boundarySplits"] == 1, f"Expected 1 boundary split: {own}"
    assert len(res["pages"]) == 2, f"Expected 2 pages: {res['pages']}"
    assert res["pages"][0]["text"] == "Before beat"
    assert res["pages"][1]["text"] == "after"
    assert [w["shotId"] for w in res["motionWords"]] == ["S02", "S02"]
    print("PASS: shared/caption_ownership.js unit checks (implicit shot ends, boundary split, zero duplicates/uncovered)")


async def verify_engine(engine_name: str, engine_dir: Path, test_shared: bool = False):
    sys.path.insert(0, str(engine_dir / "scripts"))
    try:
        import importlib
        if "render" in sys.modules:
            render = importlib.reload(sys.modules["render"])
        else:
            import render
    finally:
        sys.path.pop(0)

    from playwright.async_api import async_playwright

    srv, port = render.start_server(engine_dir)
    errors = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**render.browser_options(p), args=["--force-color-profile=srgb"])
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920})
            page = await ctx.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 else None)

            await page.goto(f"http://127.0.0.1:{port}/demo/index.html?capture=1", wait_until="networkidle")
            await page.wait_for_function("window.OP && window.OP.ready === true", timeout=30000)

            if test_shared:
                await verify_shared_module(page, port)

            # 1. Verify legacy demo caption behavior is 100% unchanged
            demo_res = await page.evaluate("""async () => {
                const cap = await import('/core/captions.js');
                const scriptResp = await fetch('/demo/script.json').then((r) => r.json());
                const liveCaptions = window.OP.captions();
                const legacyBuilt = cap.buildCaptions(scriptResp).map((c) => ({
                    s: +c.s.toFixed(3),
                    e: +c.e.toFixed(3),
                    text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
                }));
                const issues = cap.validateCaptions(scriptResp);
                const own = cap.captionOwnership();
                return { liveCaptions, legacyBuilt, issues, own };
            }""")
            assert demo_res["issues"] == [], f"{engine_name} demo validateCaptions failed: {demo_res['issues']}"
            assert demo_res["liveCaptions"] == demo_res["legacyBuilt"], (
                f"{engine_name} demo captions diverged from legacy build"
            )
            assert demo_res["own"]["motionCount"] == 0, f"{engine_name} demo should have 0 motion words"
            assert demo_res["own"]["duplicatedWords"] == 0 and demo_res["own"]["uncoveredWords"] == 0
            print(f"PASS: {engine_name} legacy demo captions unchanged ({len(demo_res['liveCaptions'])} pages)")

            # 2. Verify opt-in motion-caption fixture (autoChunks + manual caps + draw suppression)
            fixture_res = await page.evaluate("""async () => {
                const tm = await import('/core/timing.js');
                const cap = await import('/core/captions.js');

                const origDur = tm.T.dur;
                const origLines = tm.T.lines;
                const origWords = tm.T.words;

                try {
                    tm.T.dur = 4.2;
                    tm.T.lines = [
                        { start: 0.10, end: 2.60 },
                        { start: 2.75, end: 4.00 },
                    ];
                    tm.T.words = [
                        { w: 'Hold', line: 0, s: 0.12, e: 0.40 },
                        { w: 'that', line: 0, s: 0.45, e: 0.72 },
                        { w: 'giant', line: 0, s: 1.15, e: 1.50 },
                        { w: 'number', line: 0, s: 1.55, e: 1.90 },
                        { w: 'right', line: 0, s: 2.12, e: 2.35 },
                        { w: 'now', line: 0, s: 2.38, e: 2.58 },
                        { w: 'Watch', line: 1, s: 2.78, e: 3.10 },
                        { w: 'this', line: 1, s: 3.15, e: 3.45 },
                        { w: 'drop', line: 1, s: 3.55, e: 3.92 },
                    ];

                    const shots = [
                        { id: 'S01', at: 0.0 },
                        { id: 'S02', at: 1.0, captionOwner: 'motion' },
                        { id: 'S03', at: 2.0 },
                        { id: 'S04', at: 3.05, captionOwner: 'motion' },
                        { id: 'S05', at: 3.50 },
                    ];

                    // 2a. Auto-chunked fixture
                    const autoScript = {
                        lines: [
                            { text: 'Hold that giant number right now' },
                            { text: 'Watch this drop' },
                        ],
                    };
                    const autoCaps = cap.buildCaptions(autoScript, { shots, duration: tm.T.dur });
                    const autoOwn = cap.captionOwnership();
                    const autoIssues = cap.validateCaptions(autoScript);
                    const autoMotion = cap.motionCaptionWords();

                    // Check drawCaption suppresses during motion beat [1.0, 2.0) and draws during ordinary beat
                    const testCv = document.createElement('canvas');
                    testCv.width = 1080;
                    testCv.height = 1920;
                    const tctx = testCv.getContext('2d');
                    const blank = testCv.toDataURL('image/png');
                    cap.drawCaption(tctx, 1.50);
                    const duringMotion = testCv.toDataURL('image/png');
                    cap.drawCaption(tctx, 0.50);
                    const duringOrdinary = testCv.toDataURL('image/png');

                    // 2b. Manual `caps` (`|`) fixture crossing motion boundary
                    const manualScript = {
                        lines: [
                            { text: 'Hold that giant number right now', caps: 'Hold that giant|number *right now' },
                            { text: 'Watch this drop', caps: 'Watch *this drop' },
                        ],
                    };
                    const manualCaps = cap.buildCaptions(manualScript, { shots, duration: tm.T.dur });
                    const manualOwn = cap.captionOwnership();
                    const manualIssues = cap.validateCaptions(manualScript);

                    return {
                        auto: {
                            pages: autoCaps.map((c) => ({ s: c.s, e: c.e, words: c.words.map((w) => w.txt) })),
                            own: autoOwn,
                            issues: autoIssues,
                            motion: autoMotion,
                            suppressedDraw: duringMotion === blank,
                            ordinaryDrawn: duringOrdinary !== blank,
                        },
                        manual: {
                            pages: manualCaps.map((c) => ({ s: c.s, e: c.e, words: c.words.map((w) => w.txt) })),
                            own: manualOwn,
                            issues: manualIssues,
                        },
                    };
                } finally {
                    tm.T.dur = origDur;
                    tm.T.lines = origLines;
                    tm.T.words = origWords;
                    const scriptResp = await fetch('/demo/script.json').then((r) => r.json());
                    cap.buildCaptions(scriptResp);
                }
            }""")

            assert not errors, f"{engine_name} browser errors: {errors}"

            for mode_name in ("auto", "manual"):
                m = fixture_res[mode_name]
                own = m["own"]
                assert m["issues"] == [], f"{engine_name} ({mode_name}) validateCaptions failed: {m['issues']}"
                assert own["totalWords"] == 9, f"{engine_name} ({mode_name}) bad totalWords: {own}"
                assert own["ordinaryCount"] == 6 and own["motionCount"] == 3, f"{engine_name} ({mode_name}) bad counts: {own}"
                assert own["duplicatedWords"] == 0 and own["uncoveredWords"] == 0, f"{engine_name} ({mode_name}) mismatch: {own}"
                assert own["boundarySplits"] >= 2, f"{engine_name} ({mode_name}) expected >=2 boundary splits: {own}"
                # Ensure ordinary pages do not bleed into motion intervals [1.0, 2.0) or [3.05, 3.50)
                for p_item in m["pages"]:
                    assert not (p_item["s"] < 2.0 and p_item["e"] > 1.0 + 1e-6 and p_item["s"] < 1.0), (
                        f"{engine_name} ({mode_name}) page bled into S02 motion beat: {p_item}"
                    )
                    assert not (p_item["s"] < 3.50 and p_item["e"] > 3.05 + 1e-6 and p_item["s"] < 3.05), (
                        f"{engine_name} ({mode_name}) page bled into S04 motion beat: {p_item}"
                    )

            assert fixture_res["auto"]["suppressedDraw"] is True, f"{engine_name} drawCaption drew during motion beat!"
            assert fixture_res["auto"]["ordinaryDrawn"] is True, f"{engine_name} drawCaption did not draw ordinary beat!"
            motion_shot_ids = [w["shotId"] for w in fixture_res["auto"]["motion"]]
            assert motion_shot_ids == ["S02", "S02", "S04"], f"{engine_name} bad motion shotIds: {motion_shot_ids}"
            print(
                f"PASS: {engine_name} opt-in motion captions "
                f"(auto={len(fixture_res['auto']['pages'])} pages, manual={len(fixture_res['manual']['pages'])} pages, "
                f"motionWords=3, duplicated=0, uncovered=0)"
            )
            await browser.close()
    finally:
        srv.shutdown()


async def main():
    await verify_engine("minimalism-engine", MIN_DIR, test_shared=True)
    await verify_engine("neubrutalism-engine", NEU_DIR, test_shared=False)


if __name__ == "__main__":
    asyncio.run(main())
