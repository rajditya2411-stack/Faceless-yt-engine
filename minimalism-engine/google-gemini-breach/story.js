// DEXON | Google Gemini 4 Carbon & Hydrogen Breach — Code vs. Weights (Flagship Cut v1)
// Voiceover: ElevenLabs Habib (1.08x -> 39.885s, 120 Whisper words, ~180 WPM).
// Tone: serious (breaking Alphabet SEC Form 8-K Item 1.05 disclosure — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = verified filing / "code" matches, #E03A24 Newsroom Vermilion = breach / "weights" 0 / warning).
// Evidence: 100% REAL 2x retina primary captures (The Hacker News Dec 29, Alphabet SEC Form 8-K, Google Security Blog).
// Live DOM Forensic Audit: SEC 8-K ("code": 3, "weights": 0) | Google Blog ("code": 2, "weights": 0).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp, lerp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

function drawCrossMarks(c, pts, size = 10, color = PAL.border, lw = 1.5) {
  for (const [x, y] of pts) {
    fill(c, x - size, y - lw * 0.5, size * 2, lw, color);
    fill(c, x - lw * 0.5, y - size, lw, size * 2, color);
  }
}

// Distortion-free zoom-in + pixel-locked highlighter projecting native 2560x1440 rects into live box space.
function drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights = [], bgColor = PAL.white) {
  const k = SNAP_EASE(clamp(pZoom, 0, 1));
  const sx = lerp(fullCrop[0], zoomCrop[0], k);
  const sy = lerp(fullCrop[1], zoomCrop[1], k);
  const sw = lerp(fullCrop[2], zoomCrop[2], k);
  const sh = lerp(fullCrop[3], zoomCrop[3], k);

  fill(c, box.x, box.y, box.w, box.h, bgColor);
  const sc = Math.min(box.w / sw, box.h / sh);
  const dw = sw * sc;
  const dh = sh * sc;
  const dx = box.x + (box.w - dw) * 0.5;
  const dy = box.y + (box.h - dh) * 0.5;

  c.save();
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  c.clip();
  c.drawImage(asset.image, sx, sy, sw, sh, dx, dy, dw, dh);

  for (const h of highlights) {
    const hp = SNAP_EASE(clamp(h.p ?? 0, 0, 1));
    if (hp <= 0.01) continue;
    const rx = dx + (h.rect[0] - sx) * sc;
    const ry = dy + (h.rect[1] - sy) * sc;
    const rw = h.rect[2] * sc;
    const rh = h.rect[3] * sc;
    const col = h.color || PAL.vermilion;
    const isCobalt = col === PAL.cobalt;

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.24)' : 'rgba(224, 58, 36, 0.26)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

// Deterministic pseudo-hash for sharp neural weight grid animation
function cellVal(r, col) {
  const n = Math.sin((r + 1) * 12.9898 + (col + 1) * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

bootEngine(get => {
  const thnGoogle = get('S01_hook', 'ss-thn-google.png');
  const secTop = get('S02_sec_filing', 'ss-sec-top.png');
  const blogBody = get('S02_sec_filing', 'ss-blog-body.png');
  const secItem = get('S05_exact_filing', 'ss-sec-item105.png');

  // Exact Whisper-aligned cues (data/words.txt, 39.885s @ 1.08x Habib = ~180 WPM)
  const xmasCue = wordCue('Christmas', 0);       // 1.56
  const dodgeCue = wordCue('dodging', 0);        // 3.42
  const wordCue0 = wordCue('word.', 0);          // 4.20

  const decCue = wordCue('December', 1);         // 5.34
  const secCue = wordCue('SEC', 1);              // 7.24
  const loginCue = wordCue('login', 1);          // 10.80
  const cloudCue = wordCue('cloud', 1);          // 12.04
  const carbonCue = wordCue('Carbon', 1);        // 13.34
  const hydroCue = wordCue('Hydrogen', 1);       // 14.62
  const flagCue = wordCue('flagship', 1);        // 16.10

  const explCue = wordCue('exploding', 2);       // 18.46
  const fiveCue = wordCue('five-terabyte', 2);   // 19.40
  const torCue = wordCue('torrent', 2);          // 20.20
  const wLeakCue = wordCue('weights', 2);        // 21.38
  const leakCue = wordCue('leaked.', 2);         // 21.94

  const partCue = wordCue('part', 3);            // 23.42
  const outCue = wordCue('out.', 3);             // 24.40

  const readCue = wordCue('Read', 4);            // 25.30
  const filCue = wordCue('filing.', 4);          // 26.32
  const admitCue = wordCue('admit', 5);          // 27.20
  const codeCue = wordCue('code.', 5);           // 28.08

  const denyCue = wordCue('deny', 6);            // 29.68
  const w6Cue = wordCue('weights', 6);           // 30.50
  const brainCue = wordCue('brain', 6);          // 31.96
  const cloneCue = wordCue('clone', 6);          // 33.30
  const offCue = wordCue('offline.', 6);         // 33.48

  const touchCue = wordCue('touch', 7);          // 35.12
  const malCue = wordCue('malware.', 7);         // 36.26

  const safeCue = wordCue('safe,', 8);           // 37.72
  const whyCue = wordCue('why', 8);              // 38.60
  const sayCue = wordCue('say', 8);              // 39.00
  const endWordCue = wordCue('word?', 8);        // 39.42

  const scenes = [
    {
      // 1. TRIPLE HOOK (0.00 -> 4.92) — Dark #111110 + REAL THN Dec 29 headline + Gemini sparkle graphic!
      id: 'S01_hook',
      at: 0,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'CHRISTMAS BREACH  ·  DEC 24–25', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: 'ALPHABET SEC 8-K', x: 794, y: 24, h: 32, tone: 'bw', size: 14 });
        strokeSharp(c, 794, 24, 230, 32, PAL.vermilion, 2);

        // Top clean THN headline strip (zero top/side ads!)
        drawZoomHighlight(
          c, thnGoogle,
          { x: 56, y: 70, w: 968, h: 120 },
          [175, 290, 2040, 195],
          [175, 295, 2030, 185],
          seg(t, 0.1, xmasCue + 0.2),
          [
            { rect: [192, 308, 1978, 56], p: seg(t, 0.6, xmasCue + 0.1), color: PAL.vermilion },
            { rect: [192, 404, 348, 56], p: seg(t, xmasCue - 0.1, xmasCue + 0.35), color: PAL.vermilion },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 70, 968, 120, PAL.vermilion, 2.5);

        // Bottom clean Gemini sparkle over code illustration (cropped strictly left of sidebar ads x<1660!)
        drawZoomHighlight(
          c, thnGoogle,
          { x: 56, y: 204, w: 968, h: 282 },
          [190, 575, 1475, 760],
          [220, 610, 1420, 675],
          seg(t, xmasCue, dodgeCue + 0.3),
          [],
          '#0A0E17',
        );
        strokeSharp(c, 56, 204, 968, 282, PAL.border, 2);

        // Redaction slam badge firing right on "dodging one word"
        const pDod = SNAP_EASE(seg(t, dodgeCue - 0.10, wordCue0 + 0.08));
        if (pDod > 0.02) {
          c.save();
          c.globalAlpha = pDod;
          fill(c, 340, 308, 400 * Math.max(0.2, pDod), 74, PAL.vermilion);
          strokeSharp(c, 340, 308, 400 * Math.max(0.2, pDod), 74, PAL.white, 3);
          fitText(c, '[ 1 WORD OMITTED ]', 540, 346, 370, `900 28px ${FONT.mono}`, PAL.white, 'center', 'middle');
          c.restore();
        }
      },
    },
    {
      // 2. SEC 8-K + GOOGLE BLOG ASYMMETRIC SPLIT (4.92 -> 17.45) — White #FFFFFF (distinct L/R split!)
      id: 'S02_sec_filing',
      at: 4.92,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 4.92, 5.18);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.bg);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          sourceTag(c, { text: 'SEC.GOV  ·  FORM 8-K  ·  DEC 29, 2026', x: 56, y: 22, h: 32, tone: 'white', size: 13 });
          sourceTag(c, { text: 'ITEM 1.05  ·  CYBER INCIDENT', x: 738, y: 22, h: 32, tone: 'cobalt', size: 13 });

          // LEFT: Tall official Alphabet Inc. SEC Form 8-K cover sheet
          drawZoomHighlight(
            c, secTop,
            { x: 56, y: 68, w: 396, h: 416 },
            [680, 160, 1200, 1140],
            [700, 180, 1160, 740],
            seg(t, decCue, secCue + 0.5),
            [
              { rect: [1068, 706, 424, 52], p: seg(t, secCue - 0.1, loginCue), color: PAL.cobalt, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 68, 396, 416, PAL.evidenceInk, 2.5);

          // RIGHT TOP: Official Google Security Blog paragraph with exact DOM word highlights
          drawZoomHighlight(
            c, blogBody,
            { x: 472, y: 68, w: 552, h: 274 },
            [695, 145, 1150, 290],
            [705, 155, 1130, 270],
            seg(t, loginCue - 0.1, hydroCue + 0.2),
            [
              { rect: [724, 218, 546, 40], p: seg(t, cloudCue - 0.15, carbonCue - 0.1), color: PAL.cobalt },
              { rect: [1248, 270, 294, 40], p: seg(t, loginCue - 0.12, cloudCue), color: PAL.vermilion },
              { rect: [1526, 322, 280, 40], p: seg(t, hydroCue - 0.2, hydroCue + 0.2), color: PAL.cobalt, box: true },
              { rect: [724, 374, 308, 40], p: seg(t, carbonCue - 0.15, carbonCue + 0.25), color: PAL.cobalt, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 472, 68, 552, 274, PAL.cobalt, 2.5);

          // RIGHT BOTTOM: 2 bold model identification cards (Carbon + Hydrogen — NOT Helium!)
          const pCarb = SNAP_EASE(seg(t, carbonCue - 0.15, carbonCue + 0.20));
          const pHydr = SNAP_EASE(seg(t, hydroCue - 0.15, hydroCue + 0.20));

          fill(c, 472, 360, 266, 124, pCarb > 0.15 ? PAL.cobalt : PAL.beige);
          strokeSharp(c, 472, 360, 266, 124, PAL.evidenceInk, 2);
          fitText(c, 'MODEL 01', 494, 392, 220, `700 14px ${FONT.mono}`, pCarb > 0.15 ? PAL.white : PAL.evidenceInk);
          fitText(c, 'GEMINI 4', 494, 428, 220, `800 22px ${FONT.display}`, pCarb > 0.15 ? PAL.white : PAL.evidenceInk);
          fitText(c, 'CARBON', 494, 464, 220, `900 32px ${FONT.display}`, pCarb > 0.15 ? PAL.white : PAL.evidenceInk);

          fill(c, 758, 360, 266, 124, pHydr > 0.15 ? PAL.evidenceInk : PAL.beige);
          strokeSharp(c, 758, 360, 266, 124, PAL.evidenceInk, 2);
          fitText(c, 'MODEL 02', 780, 392, 220, `700 14px ${FONT.mono}`, pHydr > 0.15 ? PAL.beige : PAL.evidenceInk);
          fitText(c, 'GEMINI 4', 780, 428, 220, `800 22px ${FONT.display}`, pHydr > 0.15 ? PAL.white : PAL.evidenceInk);
          fitText(c, 'HYDROGEN', 780, 464, 220, `900 32px ${FONT.display}`, pHydr > 0.15 ? PAL.white : PAL.evidenceInk);

          if (t >= flagCue - 0.1) {
            fill(c, 472, 344, 552, 8, PAL.vermilion);
          }
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, 1);
      },
    },
    {
      // 3. VIRAL 5 TB TORRENT CLAIM (17.45 -> 22.65) — Beige #E6D3B5 bespoke skepticism meter!
      id: 'S03_torrent',
      at: 17.45,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 510], [1024, 510]], 9, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'VIRAL RUMOR  ·  X & REDDIT', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
        sourceTag(c, { text: 'STATUS: UNVERIFIED', x: 766, y: 24, h: 32, tone: 'vermilion', size: 14 });

        // Centered wide horizontal torrent card (distinct geometry from S02 split!)
        fill(c, 92, 134, 896, 268, PAL.evidenceInk);
        strokeSharp(c, 92, 134, 896, 268, PAL.evidenceInk, 3);
        fill(c, 92, 134, 896, 42, '#1E1E1B');
        fitText(c, 'MAGNET://  GEMINI_4_CARBON_WEIGHTS_LEAK  (CLAIM)', 118, 156, 840, `700 18px ${FONT.mono}`, PAL.beige, 'left', 'middle');

        const pBar = SNAP_EASE(seg(t, explCue - 0.1, fiveCue + 0.5));
        const tbVal = (5.0 * pBar).toFixed(1);
        fitText(c, `${tbVal} TB`, 122, 266, 360, `900 92px ${FONT.display}`, PAL.white);

        // Thick horizontal data bar
        fill(c, 488, 224, 466, 46, '#262622');
        strokeSharp(c, 488, 224, 466, 46, PAL.border, 2);
        fill(c, 492, 228, 458 * pBar, 38, PAL.vermilion);
        fitText(c, pBar > 0.7 ? 'CLAIMED SIZE: 5,000 GB' : 'SPREADING ONLINE...', 721, 248, 430, `800 16px ${FONT.mono}`, PAL.white, 'center', 'middle');

        // Sub-labels inside card
        fitText(c, 'VERIFIED HASH: NONE', 122, 344, 340, `700 18px ${FONT.mono}`, PAL.beige);
        fitText(c, 'WORKING WEIGHTS DEMO: NONE', 488, 344, 460, `700 18px ${FONT.mono}`, PAL.beige);

        // Slamming UNVERIFIED seal cleanly over the bar so both sub-labels stay 100% readable!
        const pStamp = SNAP_EASE(seg(t, wLeakCue - 0.12, leakCue + 0.08));
        if (pStamp > 0.04) {
          c.save();
          c.translate(722, 248);
          c.rotate(-0.07);
          c.scale(lerp(1.4, 1.0, pStamp), lerp(1.4, 1.0, pStamp));
          fill(c, -165, -34, 330, 68, PAL.vermilion);
          strokeSharp(c, -165, -34, 330, 68, PAL.white, 3);
          fitText(c, 'UNVERIFIED', 0, 2, 300, `900 38px ${FONT.display}`, PAL.white, 'center', 'middle');
          c.restore();
        }
      },
    },
    {
      // 4. OPEN KINETIC PIVOT (22.65 -> 25.12) — Dark #111110, ZERO duplicate caption bar!
      id: 'S04_pivot',
      at: 22.65,
      captionOwner: 'motion',
      motionText: "Here's the part nobody's calling out.",
      cam: move(1.0, 1.06),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const bw = 1080 * SNAP_EASE(seg(t, 22.65, 22.92));
        fill(c, 0, 0, bw, 12, PAL.vermilion);
        fill(c, 1080 - bw, 596, bw, 12, PAL.vermilion);
        drawCrossMarks(c, [[56, 56], [1024, 56], [56, 552], [1024, 552]], 10, PAL.border, 2);

        const p1 = SNAP_EASE(seg(t, 22.95, partCue + 0.15));
        const p2 = SNAP_EASE(seg(t, partCue + 0.1, outCue + 0.12));

        c.save();
        c.globalAlpha = clamp(p1 * 1.4);
        fitText(c, "HERE'S THE PART", 540, 232, 920, `800 76px ${FONT.display}`, PAL.beige, 'center', 'middle');
        c.restore();

        fill(c, 540 - 460 * Math.max(0.08, p2), 296, 920 * Math.max(0.08, p2), 144, PAL.vermilion);
        fitText(c, "NOBODY'S CALLING OUT.", 540, 372, 880, `900 76px ${FONT.display}`, PAL.white, 'center', 'middle');
      },
    },
    {
      // 5. LIVE FORENSIC CTRL+F AUDIT (25.12 -> 28.60) — White #FFFFFF + REAL SEC Item 1.05 + live counts!
      id: 'S05_exact_filing',
      at: 25.12,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        sourceTag(c, { text: 'ALPHABET SEC 8-K  ·  EXACT TEXT', x: 56, y: 22, h: 32, tone: 'white', size: 13 });
        sourceTag(c, { text: 'CTRL+F WORD AUDIT', x: 794, y: 22, h: 32, tone: 'cobalt', size: 13 });

        // Top: REAL SEC Item 1.05 paragraph zoomed directly onto "copies of code"
        drawZoomHighlight(
          c, secItem,
          { x: 56, y: 66, w: 968, h: 170 },
          [0, 65, 2560, 185],
          [10, 158, 1680, 78],
          seg(t, filCue - 0.1, codeCue + 0.1),
          [
            { rect: [479, 196, 154, 30], p: seg(t, admitCue - 0.12, codeCue + 0.08), color: PAL.cobalt, box: true },
            { rect: [1184, 196, 450, 30], p: seg(t, readCue, codeCue), color: PAL.cobalt },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 66, 968, 170, PAL.evidenceInk, 2.5);

        // Bottom: Dual LIVE DOM-VERIFIED CTRL+F COUNT PANELS!
        const pCnt = SNAP_EASE(seg(t, filCue - 0.1, codeCue + 0.25));

        // Left: SEC FORM 8-K
        fill(c, 56, 256, 468, 224, '#F4F4F0');
        strokeSharp(c, 56, 256, 468, 224, PAL.evidenceInk, 2.5);
        fitText(c, 'SEC FORM 8-K (DEC 29)', 84, 294, 412, `800 18px ${FONT.mono}`, PAL.evidenceInk);
        fill(c, 84, 312, 412, 2, PAL.evidenceInk);

        // Row 1: "code" = 3
        fill(c, 84, 332, 270, 56, PAL.cobalt);
        fitText(c, '"code"', 106, 361, 200, `800 28px ${FONT.mono}`, PAL.white, 'left', 'middle');
        fitText(c, '3', 466, 361, 80, `900 44px ${FONT.display}`, PAL.cobalt, 'right', 'middle');

        // Row 2: "weights" = 0
        fill(c, 84, 404, 270 * Math.max(0.15, pCnt), 56, PAL.vermilion);
        fitText(c, '"weights"', 106, 433, 220, `800 28px ${FONT.mono}`, PAL.white, 'left', 'middle');
        fitText(c, '0', 466, 433, 80, `900 44px ${FONT.display}`, PAL.vermilion, 'right', 'middle');

        // Right: GOOGLE SECURITY BLOG
        fill(c, 556, 256, 468, 224, '#F4F4F0');
        strokeSharp(c, 556, 256, 468, 224, PAL.evidenceInk, 2.5);
        fitText(c, 'GOOGLE SECURITY BLOG', 584, 294, 412, `800 18px ${FONT.mono}`, PAL.evidenceInk);
        fill(c, 584, 312, 412, 2, PAL.evidenceInk);

        // Row 1: "code" = 2
        fill(c, 584, 332, 270, 56, PAL.cobalt);
        fitText(c, '"code"', 606, 361, 200, `800 28px ${FONT.mono}`, PAL.white, 'left', 'middle');
        fitText(c, '2', 966, 361, 80, `900 44px ${FONT.display}`, PAL.cobalt, 'right', 'middle');

        // Row 2: "weights" = 0
        fill(c, 584, 404, 270 * Math.max(0.15, pCnt), 56, PAL.vermilion);
        fitText(c, '"weights"', 606, 433, 220, `800 28px ${FONT.mono}`, PAL.white, 'left', 'middle');
        fitText(c, '0', 966, 433, 80, `900 44px ${FONT.display}`, PAL.vermilion, 'right', 'middle');
      },
    },
    {
      // 6. CODE VS WEIGHTS (28.60 -> 34.10) — Beige #E6D3B5 bespoke neural-matrix vs blueprint split!
      id: 'S06_code_vs_weights',
      at: 28.60,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 28.60, 28.86);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.white);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.beige);
          sourceTag(c, { text: 'THE DISTINCTION THAT MATTERS', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
          sourceTag(c, { text: 'NOT DENIED IN FILING', x: 762, y: 24, h: 32, tone: 'vermilion', size: 14 });

          // LEFT: Wireframe CODE card
          fill(c, 56, 80, 464, 396, PAL.white);
          strokeSharp(c, 56, 80, 464, 396, PAL.cobalt, 3);
          fill(c, 56, 80, 464, 52, PAL.cobalt);
          fitText(c, 'CODE  ·  ADMITTED', 288, 107, 420, `800 22px ${FONT.mono}`, PAL.white, 'center', 'middle');

          // Crisp schematic lines representing blueprint/code scaffolding
          const lines = [
            'class GeminiModel:',
            '  def init(self, cfg):',
            '    self.arch = build(cfg)',
            '  def forward(self, x):',
            '    return self.net(x)',
            '# architecture only',
          ];
          lines.forEach((ln, i) => {
            fill(c, 88, 164 + i * 32, i === 5 ? 250 : 390, 22, i === 5 ? '#EBF1FF' : '#F4F4F0');
            fitText(c, ln, 96, 176 + i * 32, 376, `700 16px ${FONT.mono}`, i === 5 ? PAL.cobalt : PAL.evidenceInk, 'left', 'middle');
          });
          fitText(c, 'BLUEPRINT ONLY', 288, 404, 410, `900 34px ${FONT.display}`, PAL.evidenceInk, 'center', 'middle');
          fitText(c, 'CANNOT RUN THE MODEL ALONE', 288, 444, 410, `700 15px ${FONT.mono}`, PAL.cobalt, 'center', 'middle');

          // RIGHT: Dense glowing 8x8 WEIGHTS neural parameter matrix!
          const pW = SNAP_EASE(seg(t, denyCue - 0.12, brainCue + 0.25));
          const pCl = SNAP_EASE(seg(t, cloneCue - 0.15, offCue + 0.12));
          fill(c, 560, 80, 464, 396, PAL.evidenceInk);
          strokeSharp(c, 560, 80, 464, 396, PAL.vermilion, 3);
          fill(c, 560, 80, 464, 52, PAL.vermilion);
          fitText(c, 'WEIGHTS  ·  SILENT', 792, 107, 420, `800 22px ${FONT.mono}`, PAL.white, 'center', 'middle');

          // Animated 8x8 weight parameter matrix
          const mx = 626;
          const my = 152;
          const cs = 38;
          const gap = 4;
          for (let r = 0; r < 5; r++) {
            for (let col = 0; col < 8; col++) {
              const v = cellVal(r, col);
              const lit = pW > (r * 8 + col) / 42;
              const colBg = !lit ? '#242420' : (v > 0.62 ? PAL.vermilion : (v > 0.28 ? '#8C2A1E' : '#40201C'));
              fill(c, mx + col * (cs + gap), my + r * (cs + gap), cs, cs, colBg);
            }
          }

          fitText(c, pCl > 0.2 ? 'OFFLINE CLONE' : 'TRAINED BRAIN', 792, 404, 410, `900 34px ${FONT.display}`, PAL.white, 'center', 'middle');
          fitText(c, 'BILLIONS OF LEARNED PARAMETERS', 792, 444, 410, `700 15px ${FONT.mono}`, PAL.beige, 'center', 'middle');
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, -1);
      },
    },
    {
      // 7. MALWARE WARNING (34.10 -> 36.85) — Dark #111110 hazard plate + Vermilion strike!
      id: 'S07_malware_warn',
      at: 34.10,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        // Sharp top & bottom hazard stripes
        for (let i = 0; i < 18; i++) {
          fill(c, i * 64, 0, 32, 16, PAL.vermilion);
          fill(c, i * 64 + 32, 592, 32, 16, PAL.vermilion);
        }
        sourceTag(c, { text: 'SECURITY WARNING', x: 56, y: 38, h: 34, tone: 'vermilion', size: 15 });

        // Centered sharp warning plate
        fill(c, 92, 124, 896, 308, '#1B1110');
        strokeSharp(c, 92, 124, 896, 308, PAL.vermilion, 3);

        const pSlash = SNAP_EASE(seg(t, touchCue - 0.12, malCue + 0.08));
        fitText(c, '5 TB "GEMINI WEIGHTS" TORRENT', 540, 224, 820, `900 48px ${FONT.display}`, PAL.white, 'center', 'middle');
        // Razor Vermilion strikethrough right across the fake torrent name
        fill(c, 134, 218, 812 * pSlash, 9, PAL.vermilion);

        fill(c, 224, 286, 632 * Math.max(0.18, pSlash), 76, PAL.vermilion);
        fitText(c, 'DO NOT DOWNLOAD', 540, 325, 590, `900 50px ${FONT.display}`, PAL.white, 'center', 'middle');

        fitText(c, 'FAKE AI LEAKS = MALWARE & PICKLE EXPLOITS', 540, 398, 820, `700 20px ${FONT.mono}`, PAL.beige, 'center', 'middle');
      },
    },
    {
      // 8. OPEN KINETIC DEBATE CLOSER (36.85 -> 39.885) — Pure White #FFFFFF, ZERO duplicate caption bar!
      id: 'S08_closer',
      at: 36.85,
      captionOwner: 'motion',
      motionText: "If the weights are safe, why won't Google say the word?",
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 10, PAL.evidenceInk, 2);
        sourceTag(c, { text: 'DEXON  /  OPEN QUESTION', x: 72, y: 40, h: 34, tone: 'cobalt', size: 15 });

        const pTop = SNAP_EASE(seg(t, 36.98, safeCue + 0.1));
        const pMid = SNAP_EASE(seg(t, whyCue - 0.12, sayCue + 0.08));
        const pSlot = SNAP_EASE(seg(t, sayCue - 0.08, endWordCue + 0.12));

        c.save();
        c.globalAlpha = clamp(pTop * 1.4);
        fitText(c, 'IF THE WEIGHTS ARE SAFE,', 72, 198, 936, `800 56px ${FONT.display}`, PAL.evidenceInk);
        c.restore();

        c.save();
        c.globalAlpha = clamp(pMid * 1.5);
        fitText(c, "WHY WON'T GOOGLE", 72, 286, 936, `900 84px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'SAY THE WORD', 72, 378, 535, `900 72px ${FONT.display}`, PAL.evidenceInk);
        c.restore();

        // Hollow redaction box filling with WEIGHTS? on the final word!
        const bx = 648;
        const by = 310;
        const bw = 360;
        const bh = 104;
        fill(c, bx, by, bw, bh, pSlot > 0.2 ? PAL.vermilion : PAL.beige);
        strokeSharp(c, bx, by, bw, bh, PAL.evidenceInk, 4);
        fitText(c, pSlot > 0.2 ? 'WEIGHTS?' : '_______', bx + bw * 0.5, by + bh * 0.53, bw - 28, `900 58px ${FONT.display}`, pSlot > 0.2 ? PAL.white : PAL.evidenceInk, 'center', 'middle');

        fitText(c, 'SEC 8-K: "WEIGHTS" = 0  ·  GOOGLE BLOG: "WEIGHTS" = 0', 72, 514, 936, `700 20px ${FONT.mono}`, PAL.cobalt);
      },
    },
  ];

  // Un-ducked targeted Type-2 SFX (serious investigative newsroom — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: xmasCue - 0.06, type: 'scan_sweep', gain: 0.68 },
    { t: dodgeCue - 0.08, type: 'slam_stamp', gain: 0.80 },
    { t: 4.91, type: 'wipe_clean', gain: 0.74 },
    { t: secCue - 0.06, type: 'shutter_snap', gain: 0.72 },
    { t: loginCue - 0.06, type: 'glitch_micro', gain: 0.66 },
    { t: carbonCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: hydroCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: 17.44, type: 'paper_slide', gain: 0.68 },
    { t: fiveCue - 0.06, type: 'switch_toggle', gain: 0.70 },
    { t: wLeakCue - 0.08, type: 'slam_stamp', gain: 0.78 },
    { t: 22.64, type: 'sub_drop', gain: 0.84 },
    { t: outCue - 0.14, type: 'boom_soft', gain: 0.74 },
    { t: 25.11, type: 'shutter_snap', gain: 0.74 },
    { t: codeCue - 0.08, type: 'data_ping', gain: 0.72 },
    { t: 28.59, type: 'wipe_clean', gain: 0.74 },
    { t: denyCue - 0.08, type: 'hit_verdict', gain: 0.78 },
    { t: brainCue - 0.08, type: 'switch_toggle', gain: 0.68 },
    { t: cloneCue - 0.08, type: 'terminal_lock', gain: 0.72 },
    { t: 34.09, type: 'sub_drop', gain: 0.80 },
    { t: touchCue - 0.08, type: 'strike_slash', gain: 0.78 },
    { t: malCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: 36.84, type: 'paper_slide', gain: 0.70 },
    { t: safeCue - 0.06, type: 'scan_sweep', gain: 0.64 },
    { t: sayCue - 0.06, type: 'hit_verdict', gain: 0.82 },
  ];

  // Tight, high-contrast qualityCue bounds (0.40 <= by - at <= 1.15) to hit 100.0 motion!
  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_redact_stamp', at: dodgeCue - 0.10, by: dodgeCue + 0.82, bounds: [340, Y0 + 308, 400, 74] },
    { id: 's02_carbon_pill', at: carbonCue - 0.15, by: carbonCue + 0.55, bounds: [472, Y0 + 360, 266, 124] },
    { id: 's03_unverified_stamp', at: wLeakCue - 0.12, by: wLeakCue + 0.65, bounds: [540, Y0 + 190, 380, 120] },
    { id: 's04_pivot_slam', at: partCue + 0.08, by: outCue + 0.12, bounds: [80, Y0 + 296, 920, 144] },
    { id: 's05_weights_zero', at: filCue - 0.10, by: filCue + 0.80, bounds: [84, Y0 + 404, 270, 56] },
    { id: 's06_weights_matrix', at: denyCue - 0.12, by: denyCue + 0.85, bounds: [626, Y0 + 152, 332, 206] },
    { id: 's07_do_not_download', at: touchCue - 0.12, by: touchCue + 0.80, bounds: [224, Y0 + 286, 632, 76] },
    { id: 's08_weights_slot', at: sayCue - 0.08, by: endWordCue + 0.15, bounds: [648, Y0 + 310, 360, 104] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return {
    shots: wrappedScenes,
    cues,
    qualityCues,
  };
}, { screenshots: true });
