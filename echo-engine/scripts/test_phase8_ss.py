"""ECHO Engine — Phase 8.1 & 8.2 Verification (Screenshot Intake + Annotated Screenshot Plate)."""
import asyncio
import json
import struct
import sys
import tempfile
import zlib
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ENGINE_DIR.parent
sys.path.insert(0, str(ENGINE_DIR / "scripts"))
sys.path.insert(0, str(REPO_ROOT))

import render as echo_render  # noqa: E402
from shared.evidence_intake import EvidenceIntakeError, sha256_file, verify_evidence_manifest  # noqa: E402


def _make_png(width: int, height: int) -> bytes:
    """Create a deterministic RGB PNG with a bright focal rectangle without external deps."""
    rows = []
    for y in range(height):
        row = bytearray([0])  # filter type 0
        for x in range(width):
            if 120 <= x <= width - 120 and 80 <= y <= height - 80:
                row.extend((240, 120, 74))  # Signal orange focal block
            else:
                row.extend((241, 239, 232))  # Paper background
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")


def _build_fixture(proj: Path) -> Path:
    (proj / "data").mkdir(parents=True, exist_ok=True)
    ev_dir = proj / "assets" / "evidence"
    ev_dir.mkdir(parents=True, exist_ok=True)

    img_path = ev_dir / "capture_01.png"
    img_path.write_bytes(_make_png(640, 360))
    digest = sha256_file(img_path)

    manifest = {
        "entries": [
            {
                "file": "capture_01.png",
                "url": "https://example.org/research/anchoring-2026",
                "captured_at": "2026-12-01T10:15:00Z",
                "sha256": digest,
                "crop_rect": {"x": 40, "y": 20, "w": 560, "h": 320},
                "source_dims": {"w": 640, "h": 360},
                "shot": "S01_Plate",
                "purpose": "Primary excerpt showing Signal focal block",
                "redactions": [],
            }
        ]
    }
    (ev_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    (proj / "script.json").write_text(
        json.dumps({"lines": [{"text": "Look at the captured source."}]}),
        encoding="utf-8",
    )
    (proj / "data" / "lines.json").write_text(
        json.dumps({"duration": 2.0, "lines": [{"text": "Look at the captured source.", "start": 0.0, "end": 1.8}]}),
        encoding="utf-8",
    )
    (proj / "data" / "audio-provenance.json").write_text(
        json.dumps({"method": "test_fixture"}),
        encoding="utf-8",
    )
    (proj / "data" / "words.json").write_text(
        json.dumps([
            {"w": "Look", "line": 0, "s": 0.1, "e": 0.4},
            {"w": "at", "line": 0, "s": 0.45, "e": 0.6},
            {"w": "the", "line": 0, "s": 0.65, "e": 0.8},
            {"w": "captured", "line": 0, "s": 0.85, "e": 1.3},
            {"w": "source.", "line": 0, "s": 1.35, "e": 1.75},
        ]),
        encoding="utf-8",
    )
    (proj / "index.html").write_text(
        """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="../assets/fonts/fonts.css" />
  <style>html, body { margin: 0; background: #000; }</style>
</head>
<body class="capture">
  <canvas id="cv" width="1080" height="1920"></canvas>
  <script type="module" src="story.js"></script>
</body>
</html>
""",
        encoding="utf-8",
    )
    (proj / "story.js").write_text(
        """import { bootEngine } from '../core/engine.js';
import {
  annotatedScreenshotPlate,
  loadScreenshotImage,
  ECHO_LIBRARY_COMPONENTS,
} from '../core/library.js';

bootEngine(async ({ theme: { PAL } }) => {
  const res = await fetch('./assets/evidence/manifest.json', { cache: 'no-store' });
  const manifest = await res.json();
  const entry = manifest.entries[0];
  const image = await loadScreenshotImage(`./assets/evidence/${entry.file}`);
  let lastPlateRect = null;
  window.__PHASE8_META = {
    exported: typeof annotatedScreenshotPlate === 'function',
    inLibraryList: ECHO_LIBRARY_COMPONENTS.includes('annotatedScreenshotPlate'),
    getLastRect: () => lastPlateRect,
  };

  return {
    shots: [
      {
        id: entry.shot,
        at: 0,
        end: 2.0,
        bg: PAL.ink,
        draw({ stage: st }) {
          lastPlateRect = annotatedScreenshotPlate(
            st.overlayCtx,
            { x: 180, y: 120, w: 1560, h: 900 },
            {
              image,
              cropRect: entry.crop_rect,
              url: entry.url,
              capturedAt: entry.captured_at,
              shot: entry.shot,
              purpose: entry.purpose,
              redactions: entry.redactions,
              outline: { label: 'FOCAL EXCERPT', rect: { x: 0.12, y: 0.15, w: 0.76, h: 0.7 } },
            },
            1.0
          );
        },
      },
    ],
  };
});
""",
        encoding="utf-8",
    )
    return img_path


async def run_playwright_check(proj: Path):
    from playwright.async_api import async_playwright

    rel_proj = proj.resolve().relative_to(ENGINE_DIR.resolve()).as_posix()
    srv, port = echo_render.start_server(ENGINE_DIR)
    errors = []
    blocked_external = []
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**echo_render.browser_options(p))
            ctx = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page = await ctx.new_page()

            async def handle_route(route):
                url = route.request.url
                if "127.0.0.1" in url or url.startswith("data:"):
                    await route.continue_()
                else:
                    blocked_external.append(url)
                    await route.abort()

            await page.route("**/*", handle_route)
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            await page.goto(f"http://127.0.0.1:{port}/{rel_proj}/index.html?capture=1", wait_until="networkidle")
            await page.wait_for_function("window.OP && (window.OP.ready === true || window.OP.bootError)", timeout=20000)
            boot_err = await page.evaluate("window.OP.bootError || null")
            assert not boot_err and not errors, f"Playwright boot/page errors: {boot_err} {errors}"

            probe = await page.evaluate("""() => {
                window.OP.draw(0.5);
                const meta = window.__PHASE8_META;
                const rect = meta.getLastRect();
                const ctx = document.getElementById('cv').getContext('2d');
                const centerPx = Array.from(ctx.getImageData(540, 960, 1, 1).data);
                const topBarPx = Array.from(ctx.getImageData(540, 100, 1, 1).data);
                const botBarPx = Array.from(ctx.getImageData(540, 1800, 1, 1).data);
                return {
                    exported: meta.exported,
                    inLibraryList: meta.inLibraryList,
                    rect,
                    centerPx,
                    topBarPx,
                    botBarPx,
                };
            }""")
            assert probe["exported"] and probe["inLibraryList"], f"Library export check failed: {probe}"
            rect = probe["rect"]
            assert rect and rect["y"] + rect["h"] <= 948, f"Plate not caption-safe: {rect}"
            assert probe["topBarPx"][:3] == [0, 0, 0] and probe["botBarPx"][:3] == [0, 0, 0], f"Bars not black: {probe}"
            assert probe["centerPx"][:3] != [0, 0, 0], f"Center pixel unexpectedly black: {probe}"

            f1 = await page.evaluate("window.OP.frame(0.5, 0.95, false)")
            await page.evaluate("window.OP.frame(1.2, 0.95, false)")
            f2 = await page.evaluate("window.OP.frame(0.5, 0.95, false)")
            assert f1 == f2, "Non-deterministic frame after seek!"
            assert not blocked_external, f"Unexpected external network requests attempted: {blocked_external}"
            await browser.close()
    finally:
        srv.shutdown()
        srv.server_close()


def main():
    with tempfile.TemporaryDirectory(dir=ENGINE_DIR, prefix="_phase8_ss_") as tmp:
        proj = Path(tmp)
        img_path = _build_fixture(proj)

        # (a) Valid manifest + offline Playwright phone render
        verified = verify_evidence_manifest(proj, required=True)
        assert verified["present"] and len(verified["entries"]) == 1, f"Manifest verify failed: {verified}"
        asyncio.run(run_playwright_check(proj))
        print("[PASS] (a) Local PNG + manifest verified and rendered at 1080x1920 with external network disabled")

        # (b1) Altering the screenshot file must fail SHA-256 validation cleanly
        orig_bytes = img_path.read_bytes()
        img_path.write_bytes(orig_bytes + b"\x00")
        try:
            verify_evidence_manifest(proj, required=True)
            raise AssertionError("Expected EvidenceIntakeError after altering screenshot file")
        except EvidenceIntakeError as exc:
            err_b1 = str(exc)
            assert "sha256 mismatch" in err_b1, f"Unexpected error message: {err_b1}"
        print(f"[PASS] (b1) Altered screenshot rejected cleanly: {err_b1}")

        # (b2) Deleting the screenshot file must fail existence validation cleanly
        img_path.unlink()
        try:
            verify_evidence_manifest(proj, required=True)
            raise AssertionError("Expected EvidenceIntakeError after deleting screenshot file")
        except EvidenceIntakeError as exc:
            err_b2 = str(exc)
            assert "not found" in err_b2, f"Unexpected error message: {err_b2}"
        print(f"[PASS] (b2) Missing screenshot rejected cleanly: {err_b2}")

        # (b3) Missing required manifest metadata field must fail cleanly
        manifest_path = proj / "assets" / "evidence" / "manifest.json"
        m = json.loads(manifest_path.read_text(encoding="utf-8"))
        del m["entries"][0]["redactions"]
        manifest_path.write_text(json.dumps(m), encoding="utf-8")
        try:
            verify_evidence_manifest(proj, required=True)
            raise AssertionError("Expected EvidenceIntakeError when required field 'redactions' is missing")
        except EvidenceIntakeError as exc:
            err_b3 = str(exc)
            assert "redactions" in err_b3, f"Unexpected error message: {err_b3}"
        print(f"[PASS] (b3) Missing manifest field rejected cleanly: {err_b3}")


if __name__ == "__main__":
    main()
