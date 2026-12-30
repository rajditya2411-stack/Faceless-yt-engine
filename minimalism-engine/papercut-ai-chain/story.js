// DEXON | PaperCut — AI-Chained Zero-Days Caught by Claude (Flagship Visual Cut v1)
// Voiceover: ElevenLabs Habib (1.00x natural speed -> 44.826s, 134 Whisper-aligned words, 179.4 WPM).
// Tone: serious (breaking cybersecurity & AI-defense reporting — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = verified/Anthropic/patched, #E03A24 Newsroom Vermilion = zero-day/chain/critical).
// Evidence: 100% REAL 2x retina captures (The Hacker News Dec 29, PaperCut official site/bulletins, NIST NVD).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { beforeAfter } from '../core/dexon-widgets.js';
import { SNAP_EASE, shutterWipe16x9, orthogonalSignalRoute } from '../core/dexon-motion.js';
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

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.22)' : 'rgba(224, 58, 36, 0.24)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

// Sharp flat lock glyph (0px corners, zero rounding!).
function drawLockGlyph(c, cx, cy, s, unlocked, color, holeBg = PAL.bg) {
  const bw = s * 1.15;
  const bh = s * 0.85;
  const sw = s * 0.62;
  const st = Math.max(3, s * 0.14);
  const shackleY = cy - bh * 0.5 - s * (unlocked ? 0.54 : 0.34);
  const shiftX = unlocked ? s * 0.26 : 0;
  fill(c, cx - sw * 0.5 + shiftX, shackleY, sw, st, color);
  fill(c, cx - sw * 0.5 + shiftX, shackleY, st, s * 0.38, color);
  fill(c, cx + sw * 0.5 - st + shiftX, shackleY, st, s * (unlocked ? 0.18 : 0.38), color);
  fill(c, cx - bw * 0.5, cy - bh * 0.42, bw, bh, color);
  fill(c, cx - s * 0.10, cy - s * 0.12, s * 0.20, s * 0.28, holeBg);
}

// Single sharp flat domino slab rotating cleanly around its bottom-right corner on tip progress p.
function drawDomino(c, baseX, baseY, w, h, pTip, label, sub, hit) {
  const angle = SNAP_EASE(clamp(pTip, 0, 1)) * 0.54; // ~31 deg crisp domino lean!
  c.save();
  c.translate(baseX + w, baseY);
  c.rotate(angle);
  const colBg = hit ? PAL.vermilion : '#1E1E1B';
  const colBd = hit ? PAL.white : PAL.border;
  fill(c, -w, -h, w, h, colBg);
  strokeSharp(c, -w, -h, w, h, colBd, hit ? 3 : 2);
  // Inner top/bottom pip bands
  fill(c, -w + 10, -h + 12, w - 20, 4, hit ? PAL.white : PAL.border);
  fitText(c, label, -w * 0.5, -h * 0.52, w - 16, `900 38px ${FONT.display}`, PAL.white, 'center', 'middle');
  fitText(c, sub, -w * 0.5, -h * 0.24, w - 14, `700 13px ${FONT.mono}`, hit ? PAL.white : PAL.beige, 'center', 'middle');
  c.restore();
}

bootEngine(get => {
  const thnHead = get('S01_hook', 'ss-thn-headline.png');
  const pcHome = get('S02_what_is_pc', 'ss-pc-home.png');
  const pcAnth = get('S06_anthropic', 'ss-pc-anthropic.png');
  const pcBull = get('S07_unplug_patch', 'ss-pc-bulletin.png');
  const nvd19 = get('S08_cve_receipts', 'ss-nvd-160619.png');
  const nvd20 = get('S08_cve_receipts', 'ss-nvd-160620.png');

  // Exact Whisper-aligned cues (data/words.txt, 134 words, 44.826s @ 1.00x natural speed = 179.4 WPM)
  const xmasCue = wordCue('Christmas', 0);         // 1.12
  const breakCue = wordCue('break', 0);            // 2.00
  const printerCue = wordCue('printer', 0);        // 3.32

  const pcCue = wordCue('PaperCut', 1);            // 5.06
  const schoolsCue = wordCue('schools', 1);        // 6.22
  const manageCue = wordCue('manage', 1);          // 7.54
  const trackCue = wordCue('track', 1);            // 8.44
  const openCue = wordCue('open', 1);              // 10.26
  const netCue = wordCue('internet.', 1);          // 10.84

  const itCue = wordCue('IT', 2);                  // 11.74
  const chainedCue = wordCue('chained', 2);        // 13.96
  const fourCue = wordCue('four', 2);              // 14.28
  const dominoCue = wordCue('dominoes', 2);        // 15.20
  const ctrlCue = wordCue('control', 2);           // 16.60
  const noPwCue = wordCue('no', 2);                // 17.22

  const twistCue = wordCue('twist.', 3);           // 19.18

  const anthCue = wordCue("Anthropic's", 4);       // 19.46
  const spotCue = wordCue('spotted', 4);           // 21.58
  const claudeCue = wordCue('Claude', 4);          // 22.92
  const traceCue = wordCue('trace', 4);            // 23.82
  const labCue = wordCue('lab.', 4);               // 26.32

  const unplugCue = wordCue('unplug', 5);          // 28.24
  const todayCue = wordCue('today,', 5);           // 29.98
  const patchCue = wordCue('patches', 5);          // 31.06
  const sevenCue = wordCue('seven', 5);            // 31.86
  const scoreCue = wordCue('9.2', 5);              // 33.40
  const unicodeCue = wordCue('Unicode', 5);        // 34.74
  const adminCue = wordCue('admin.', 5);           // 36.82

  const fasterCue = wordCue('faster', 6);          // 39.78
  const catchCue = wordCue('catching', 6);         // 41.26
  const midCue = wordCue('mid-flight.', 6);        // 41.72

  const sendCue = wordCue('Send', 7);              // 42.80
  const serversCue = wordCue('servers.', 7);       // 44.20

  const scenes = [
    {
      // 1. TRIPLE HOOK (0.00 -> 4.45) — Dark #111110 + REAL The Hacker News headline + green PaperCut printer photo!
      id: 'S01_hook',
      at: 0,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'BREAKING  ·  DEC 29, 2026', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: '7 CVEs  ·  9.2 / 10 CRITICAL', x: 744, y: 24, h: 32, tone: 'bw', size: 14 });
        strokeSharp(c, 744, 24, 280, 32, PAL.vermilion, 2);

        // Top clean headline strip (zero ads!)
        drawZoomHighlight(
          c, thnHead,
          { x: 56, y: 70, w: 968, h: 122 },
          [160, 608, 2090, 260],
          [160, 608, 2090, 250],
          seg(t, xmasCue - 0.1, breakCue),
          [
            { rect: [1370, 646, 725, 62], p: seg(t, breakCue - 0.15, printerCue - 0.1), color: PAL.vermilion },
            { rect: [185, 732, 690, 60], p: seg(t, breakCue + 0.1, printerCue + 0.1), color: PAL.vermilion },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 70, 968, 122, PAL.vermilion, 2.5);

        // Bottom clean iconic PaperCut printer-sheet photograph (cropped strictly left of sidebar ad x<1665!)
        const pPr = seg(t, 0.0, printerCue + 0.25);
        drawZoomHighlight(
          c, thnHead,
          { x: 56, y: 204, w: 968, h: 282 },
          [165, 895, 1495, 530],
          [190, 940, 1420, 440],
          pPr,
          [],
          PAL.bg,
        );
        strokeSharp(c, 56, 204, 968, 282, PAL.border, 2);

        // Crisp left date badge stamped on printer shot
        const pStamp = SNAP_EASE(seg(t, xmasCue - 0.08, xmasCue + 0.18));
        if (pStamp > 0.02) {
          c.save();
          c.globalAlpha = pStamp;
          fill(c, 74, 222, 260, 44, PAL.vermilion);
          fitText(c, 'DEC 24 · XMAS EVE', 204, 245, 240, `700 18px ${FONT.mono}`, PAL.white, 'center', 'middle');
          c.restore();
        }
      },
    },
    {
      // 2. WHAT IS PAPERCUT? (4.45 -> 9.65) — White #FFFFFF + REAL papercut.com homepage (non-coder clarity!)
      id: 'S02_what_is_pc',
      at: 4.45,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        const wipeP = seg(t, 4.45, 4.72);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.bg);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          sourceTag(c, { text: 'PAPERCUT.COM  ·  WHAT IT IS', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
          sourceTag(c, { text: 'NG / MF  ·  PRINT MANAGEMENT', x: 734, y: 24, h: 32, tone: 'cobalt', size: 14 });

          // Full real PaperCut homepage cropped cleanly above cookie bar (y<1120)
          drawZoomHighlight(
            c, pcHome,
            { x: 56, y: 68, w: 968, h: 356 },
            [0, 140, 2560, 960],
            [80, 410, 1520, 640],
            seg(t, manageCue - 0.15, trackCue + 0.3),
            [
              { rect: [120, 464, 920, 102], p: seg(t, pcCue - 0.08, schoolsCue + 0.1), color: PAL.cobalt },
              { rect: [120, 882, 1068, 44], p: seg(t, manageCue - 0.1, trackCue + 0.15), color: PAL.cobalt, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 68, 968, 356, PAL.evidenceInk, 2.5);

          // Plain-English 3-pill strip explaining what PaperCut does!
          const pills = [
            { txt: 'SCHOOLS & OFFICES', p: seg(t, schoolsCue - 0.1, schoolsCue + 0.25) },
            { txt: 'MANAGES PRINTERS', p: seg(t, manageCue - 0.1, manageCue + 0.25) },
            { txt: 'TRACKS WHO PRINTS', p: seg(t, trackCue - 0.1, trackCue + 0.25) },
          ];
          pills.forEach((item, i) => {
            const x = 56 + i * 330;
            const y = 438;
            const kp = SNAP_EASE(item.p);
            fill(c, x, y, 308, 48, kp > 0.2 ? PAL.evidenceInk : PAL.beige);
            if (kp > 0.2) fill(c, x, y, 8, 48, PAL.cobalt);
            fitText(c, item.txt, x + 158, y + 25, 276, `700 18px ${FONT.mono}`, kp > 0.2 ? PAL.white : PAL.evidenceInk, 'center', 'middle');
          });
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, 1);
      },
    },
    {
      // 3. OPEN TO THE INTERNET (9.65 -> 11.40) — Beige #E6D3B5 open kinetic_type (captionOwner: 'motion'!)
      id: 'S03_exposed',
      at: 9.65,
      captionOwner: 'motion',
      motionText: 'often left open to the internet.',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'EXPOSED SURFACE', x: 72, y: 40, h: 34, tone: 'white', size: 15 });

        const pOpen = SNAP_EASE(seg(t, 9.72, openCue + 0.12));
        const pNet = SNAP_EASE(seg(t, openCue - 0.08, netCue + 0.1));

        // Large unlocked sharp lock glyph on right
        drawLockGlyph(c, 886, 304, 72, pOpen > 0.35, PAL.vermilion, PAL.beige);
        fitText(c, 'PUBLIC WEB', 886, 396, 220, `700 17px ${FONT.mono}`, PAL.vermilion, 'center', 'middle');

        fitText(c, 'OFTEN LEFT', 72, 228, 720, `800 72px ${FONT.display}`, PAL.evidenceInk);
        fill(c, 72, 260, 410 * Math.max(0.08, pOpen), 106, PAL.vermilion);
        fitText(c, 'OPEN', 98, 344, 360, `900 96px ${FONT.display}`, PAL.white);

        c.save();
        c.globalAlpha = clamp(pNet * 1.5);
        fitText(c, 'TO THE INTERNET.', 72, 466 - (1 - pNet) * 14, 740, `900 84px ${FONT.display}`, PAL.evidenceInk);
        c.restore();
      },
    },
    {
      // 4. THE 4-FLAW DOMINO CHAIN (11.40 -> 18.35) — Dark #111110 BESPOKE Canvas 2D physical mechanism!
      id: 'S04_domino_chain',
      at: 11.40,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'CHRISTMAS EVE  ·  IT OFF WORK', x: 56, y: 24, h: 32, tone: 'dark', size: 14 });
        sourceTag(c, { text: 'MULTI-STEP EXPLOIT CHAIN', x: 730, y: 24, h: 32, tone: 'vermilion', size: 14 });

        // Title line inside blueprint space
        fitText(c, '4 FLAWS CHAINED LIKE DOMINOES', 56, 114, 968, `900 50px ${FONT.display}`, PAL.white);
        fill(c, 56, 130, 968, 2, PAL.border);

        // Floor datum line
        const baseY = 392;
        fill(c, 56, baseY, 968, 4, PAL.border);

        const dSpecs = [
          { lbl: '01', sub: 'ENTRY BUG', tipAt: chainedCue - 0.1 },
          { lbl: '02', sub: 'AUTH BYPASS', tipAt: fourCue + 0.15 },
          { lbl: '03', sub: 'FILE WRITE', tipAt: dominoCue - 0.25 },
          { lbl: '04', sub: 'RCE EXEC', tipAt: dominoCue + 0.15 },
        ];
        dSpecs.forEach((d, i) => {
          const bx = 66 + i * 144;
          const pTip = seg(t, d.tipAt, d.tipAt + 0.34);
          const hit = pTip > 0.05;
          drawDomino(c, bx, baseY, 94, 178, pTip, d.lbl, d.sub, hit);
        });

        // Orthogonal signal arrow firing cleanly from Domino 04 into SERVER target box
        const pRoute = seg(t, dominoCue + 0.1, ctrlCue + 0.1);
        orthogonalSignalRoute(c, [[644, 300], [740, 300]], pRoute, { color: PAL.vermilion, width: 5 });

        // Right SERVER CONTROL target box + NO PASSWORD lock snap
        const hitSrv = seg(t, ctrlCue - 0.12, ctrlCue + 0.18);
        const noPw = seg(t, noPwCue - 0.08, noPwCue + 0.22);
        fill(c, 744, 198, 280, 194, hitSrv > 0.1 ? '#261412' : '#1A1A17');
        strokeSharp(c, 744, 198, 280, 194, hitSrv > 0.1 ? PAL.vermilion : PAL.border, 3);
        drawLockGlyph(c, 884, 258, 36, hitSrv > 0.1, hitSrv > 0.1 ? PAL.vermilion : PAL.beige, hitSrv > 0.1 ? '#261412' : '#1A1A17');
        fitText(c, hitSrv > 0.1 ? 'FULL CONTROL' : 'APP SERVER', 884, 326, 250, `900 32px ${FONT.display}`, PAL.white, 'center', 'middle');
        if (noPw > 0.05) {
          fill(c, 774, 348, 220, 32, PAL.vermilion);
          fitText(c, 'NO PASSWORD', 884, 365, 200, `700 16px ${FONT.mono}`, PAL.white, 'center', 'middle');
        }

        // Bottom status rail
        const pIt = seg(t, itCue, chainedCue);
        fitText(c, 'IT STAFF: HOLIDAY  //  AUTOMATED CHAIN -> SYSTEM ADMIN', 56, 444, 968, `700 18px ${FONT.mono}`, pIt > 0.2 ? PAL.beige : PAL.border);
      },
    },
    {
      // 5. RONNY MITCHELL PIVOT (18.35 -> 19.65) — Pure White #FFFFFF open kinetic_type (ZERO duplicate caption bar!)
      id: 'S05_twist',
      at: 18.35,
      captionOwner: 'motion',
      motionText: "Here's the twist.",
      cam: move(1.0, 1.07),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        const barW = 1080 * SNAP_EASE(seg(t, 18.35, 18.58));
        fill(c, 0, 0, barW, 14, PAL.cobalt);
        fill(c, 1080 - barW, 594, barW, 14, PAL.cobalt);
        drawCrossMarks(c, [[56, 56], [1024, 56], [56, 552], [1024, 552]], 10, PAL.evidenceInk, 2);

        const pT = SNAP_EASE(seg(t, 18.60, twistCue + 0.06));
        fitText(c, "HERE'S THE", 540, 238, 900, `800 84px ${FONT.display}`, PAL.evidenceInk, 'center', 'middle');
        fill(c, 540 - 250 * Math.max(0.12, pT), 292, 500 * Math.max(0.12, pT), 156, PAL.cobalt);
        fitText(c, 'TWIST.', 540, 376, 460, `900 144px ${FONT.display}`, PAL.white, 'center', 'middle');
      },
    },
    {
      // 6. ANTHROPIC + CLAUDE CATCH (19.65 -> 26.58) — Beige #E6D3B5 + REAL papercut.com Dec 24 advance notice!
      id: 'S06_anthropic',
      at: 19.65,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        const wipeP = seg(t, 19.65, 19.90);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.white);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.beige);
          sourceTag(c, { text: 'PAPERCUT ADVANCE NOTICE  ·  DEC 24', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
          sourceTag(c, { text: 'ANTHROPIC LAB + CLAUDE', x: 750, y: 24, h: 32, tone: 'cobalt', size: 14 });

          // Real official PaperCut statement cropped cleanly above cookie bar (y<1120)
          drawZoomHighlight(
            c, pcAnth,
            { x: 56, y: 68, w: 968, h: 356 },
            [285, 332, 2090, 560],
            [285, 338, 2090, 410],
            seg(t, spotCue - 0.1, traceCue + 0.35),
            [
              { rect: [1185, 360, 625, 36], p: seg(t, anthCue - 0.05, spotCue + 0.1), color: PAL.cobalt, box: true },
              { rect: [1825, 360, 515, 36], p: seg(t, claudeCue - 0.1, traceCue + 0.1), color: PAL.vermilion },
              { rect: [322, 400, 695, 36], p: seg(t, traceCue - 0.08, labCue - 0.2), color: PAL.vermilion },
              { rect: [1300, 576, 620, 36], p: seg(t, labCue - 0.55, labCue + 0.05), color: PAL.cobalt },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 68, 968, 356, PAL.cobalt, 3);

          // Crisp 3-step horizontal Cobalt defense trace
          const steps = [
            { k: '01  SPOT TRAFFIC', p: seg(t, spotCue - 0.08, spotCue + 0.25) },
            { k: '02  CLAUDE TRACE', p: seg(t, claudeCue - 0.08, traceCue + 0.18) },
            { k: '03  LAB REBUILD', p: seg(t, labCue - 0.45, labCue + 0.05) },
          ];
          steps.forEach((st, i) => {
            const sx = 56 + i * 330;
            const on = st.p > 0.1;
            fill(c, sx, 438, 308, 48, on ? PAL.cobalt : PAL.white);
            if (!on) strokeSharp(c, sx, 438, 308, 48, PAL.evidenceInk, 2);
            fitText(c, st.k, sx + 154, 463, 276, `700 18px ${FONT.mono}`, on ? PAL.white : PAL.evidenceInk, 'center', 'middle');
          });
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, -1);
      },
    },
    {
      // 7. UNPLUG -> 7 BUGS PATCHED (26.58 -> 32.85) — White #FFFFFF + REAL PaperCut bulletin + Stitch beforeAfter!
      id: 'S07_unplug_patch',
      at: 26.58,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        sourceTag(c, { text: 'PAPERCUT NG/MF BULLETIN  ·  29 DEC 2026', x: 56, y: 22, h: 32, tone: 'white', size: 13 });
        sourceTag(c, { text: '7 BUGS CLOSED', x: 842, y: 22, h: 32, tone: 'cobalt', size: 13 });

        // Top: REAL official bulletin zooming straight into "PaperCut NG/MF 26.0.8 and 25.0.15 are now available."
        drawZoomHighlight(
          c, pcBull,
          { x: 56, y: 64, w: 968, h: 174 },
          [260, 460, 2120, 910],
          [295, 1185, 2060, 240],
          seg(t, todayCue - 0.12, patchCue + 0.25),
          [
            { rect: [315, 1206, 730, 36], p: seg(t, patchCue - 0.08, sevenCue + 0.1), color: PAL.cobalt, box: true },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 64, 968, 174, PAL.cobalt, 2.5);

        // Bottom: Authentic Stitch beforeAfter widget
        const pSwap = SNAP_EASE(seg(t, unplugCue - 0.1, sevenCue + 0.2));
        beforeAfter(c, { x: 56, y: 252, w: 968 }, {
          before: 'UNPLUG',
          after: '7 PATCHED',
          beforeSub: 'DEC 24 · BLOCK PUBLIC INTERNET ACCESS',
          afterSub: 'DEC 29 · NG/MF 26.0.8 & 25.0.15 LIVE',
          delta: '',
          tone: 'cobalt',
          progress: pSwap,
        });
      },
    },
    {
      // 8. OFFICIAL NIST NVD RECEIPTS (32.85 -> 37.55) — Dark #111110 dual NIST CVE cards!
      id: 'S08_cve_receipts',
      at: 32.85,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const isUnicode = t >= unicodeCue - 0.18;
        sourceTag(c, { text: 'NVD.NIST.GOV  ·  DEC 29, 2026', x: 56, y: 22, h: 32, tone: 'dark', size: 14 });
        sourceTag(c, { text: isUnicode ? 'CVE-2026-160620  ·  UNICODE' : 'CVE-2026-160619  ·  CVSS 9.2', x: 690, y: 22, h: 32, tone: 'vermilion', size: 14 });

        if (!isUnicode) {
          drawZoomHighlight(
            c, nvd19,
            { x: 56, y: 66, w: 968, h: 344 },
            [140, 980, 1740, 380],
            [150, 1020, 1710, 330],
            seg(t, scoreCue - 0.1, unicodeCue - 0.28),
            [
              { rect: [180, 1244, 480, 36], p: seg(t, scoreCue - 0.05, scoreCue + 0.35), color: PAL.vermilion, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 66, 968, 344, PAL.vermilion, 3);
          fill(c, 56, 422, 968, 56, '#1E1412');
          strokeSharp(c, 56, 422, 968, 56, PAL.vermilion, 2);
          fitText(c, 'CVSS 9.2  ·  DESERIALIZATION  ->  UNAUTH CODE EXECUTION', 540, 451, 920, `700 20px ${FONT.mono}`, PAL.white, 'center', 'middle');
        } else {
          drawZoomHighlight(
            c, nvd20,
            { x: 56, y: 66, w: 968, h: 344 },
            [140, 980, 1740, 380],
            [150, 1020, 1710, 330],
            seg(t, unicodeCue - 0.1, adminCue),
            [
              { rect: [1430, 1204, 380, 36], p: seg(t, unicodeCue + 0.05, adminCue - 0.2), color: PAL.vermilion },
              { rect: [180, 1244, 338, 36], p: seg(t, unicodeCue + 0.1, adminCue - 0.1), color: PAL.vermilion, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 66, 968, 344, PAL.vermilion, 3);
          // Plain-English visual proof strip: crafted Unicode user -> ADMIN
          const pAdm = SNAP_EASE(seg(t, adminCue - 0.35, adminCue + 0.08));
          fill(c, 56, 422, 420, 56, '#1C1C19');
          strokeSharp(c, 56, 422, 420, 56, PAL.beige, 2);
          fitText(c, 'NORMAL USER (UNICODE)', 266, 451, 390, `700 18px ${FONT.mono}`, PAL.beige, 'center', 'middle');
          fitText(c, '→', 540, 451, 60, `900 36px ${FONT.display}`, PAL.vermilion, 'center', 'middle');
          fill(c, 604, 422, 420, 56, pAdm > 0.2 ? PAL.vermilion : '#1C1C19');
          fitText(c, 'FULL ADMIN RIGHTS', 814, 451, 390, `700 18px ${FONT.mono}`, PAL.white, 'center', 'middle');
        }
      },
    },
    {
      // 9. VERDICT (37.55 -> 42.72) — Beige #E6D3B5 monumental open kinetic_type (ZERO duplicate caption bar!)
      id: 'S09_verdict',
      at: 37.55,
      captionOwner: 'motion',
      motionText: "AI isn't just helping attackers chain bugs faster — now it's catching them mid-flight.",
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'DEXON  /  TAKEAWAY', x: 72, y: 40, h: 34, tone: 'white', size: 15 });

        const p1 = SNAP_EASE(seg(t, 37.65, fasterCue + 0.1));
        const p2 = SNAP_EASE(seg(t, fasterCue + 0.15, catchCue + 0.1));
        const p3 = SNAP_EASE(seg(t, catchCue - 0.1, midCue + 0.12));

        c.save();
        c.globalAlpha = clamp(p1 * 1.4);
        fitText(c, "AI ISN'T JUST HELPING ATTACKERS", 72, 198, 936, `800 54px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'CHAIN BUGS FASTER —', 72, 272, 936, `900 78px ${FONT.display}`, PAL.vermilion);
        c.restore();

        fill(c, 72, 306, 936 * Math.max(0.05, p2), 4, p3 > 0.05 ? PAL.cobalt : PAL.evidenceInk);

        if (p2 > 0.02) {
          c.save();
          c.globalAlpha = clamp(p2 * 1.5);
          fitText(c, "NOW IT'S CATCHING THEM", 72, 396, 936, `900 72px ${FONT.display}`, PAL.evidenceInk);
          fill(c, 72, 422, 540 * Math.max(0.1, p3), 104, PAL.cobalt);
          fitText(c, 'MID-FLIGHT.', 98, 502, 490, `900 94px ${FONT.display}`, PAL.white);
          c.restore();
        }
      },
    },
    {
      // 10. SHARE OUTRO (42.72 -> 45.18) — Dark #111110 clean punchy share card (captionOwner: 'motion'!)
      id: 'S10_share',
      at: 42.72,
      captionOwner: 'motion',
      motionText: 'Send this to whoever runs your office servers.',
      cam: move(1.0, 1.03),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.border, 1.5);
        sourceTag(c, { text: 'PATCH NOW  ·  DEC 29, 2026', x: 72, y: 40, h: 34, tone: 'cobalt', size: 15 });

        const p = SNAP_EASE(seg(t, sendCue - 0.05, serversCue + 0.05));
        fitText(c, 'SEND THIS TO', 72, 224, 936, `800 66px ${FONT.display}`, PAL.beige);
        fitText(c, 'WHOEVER RUNS', 72, 314, 936, `900 96px ${FONT.display}`, PAL.white);
        fill(c, 72, 342, 790 * Math.max(0.15, p), 108, PAL.cobalt);
        fitText(c, 'YOUR OFFICE SERVERS.', 96, 424, 750, `900 84px ${FONT.display}`, PAL.white);
        fitText(c, 'PAPERCUT NG/MF  ·  UPGRADE TO 26.0.8 OR 25.0.15', 72, 514, 936, `700 20px ${FONT.mono}`, PAL.beige);
      },
    },
  ];

  // Un-ducked targeted Type-2 SFX (serious newsroom palette — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: xmasCue - 0.08, type: 'slam_stamp', gain: 0.72 },
    { t: breakCue - 0.10, type: 'scan_sweep', gain: 0.68 },
    { t: 4.44, type: 'wipe_clean', gain: 0.74 },
    { t: pcCue - 0.06, type: 'data_ping', gain: 0.64 },
    { t: schoolsCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: manageCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: trackCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: 9.64, type: 'paper_slide', gain: 0.66 },
    { t: openCue - 0.08, type: 'hit_verdict', gain: 0.76 },
    { t: 11.38, type: 'sub_drop', gain: 0.78 },
    { t: chainedCue - 0.08, type: 'switch_toggle', gain: 0.70 },
    { t: fourCue + 0.14, type: 'switch_toggle', gain: 0.68 },
    { t: dominoCue - 0.24, type: 'thump_editorial', gain: 0.72 },
    { t: dominoCue + 0.14, type: 'thump_editorial', gain: 0.76 },
    { t: ctrlCue - 0.08, type: 'hit_verdict', gain: 0.80 },
    { t: noPwCue - 0.04, type: 'slam_stamp', gain: 0.74 },
    { t: 18.34, type: 'sub_drop', gain: 0.82 },
    { t: twistCue - 0.08, type: 'boom_soft', gain: 0.72 },
    { t: 19.64, type: 'wipe_clean', gain: 0.74 },
    { t: anthCue - 0.04, type: 'data_ping', gain: 0.68 },
    { t: claudeCue - 0.06, type: 'scan_sweep', gain: 0.66 },
    { t: labCue - 0.42, type: 'terminal_lock', gain: 0.68 },
    { t: 26.56, type: 'paper_slide', gain: 0.68 },
    { t: unplugCue - 0.06, type: 'switch_toggle', gain: 0.72 },
    { t: sevenCue - 0.06, type: 'resolve_tone', gain: 0.70 },
    { t: 32.84, type: 'shutter_snap', gain: 0.74 },
    { t: scoreCue - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: unicodeCue - 0.14, type: 'wipe_clean', gain: 0.70 },
    { t: adminCue - 0.30, type: 'hit_verdict', gain: 0.78 },
    { t: 37.54, type: 'sub_drop', gain: 0.80 },
    { t: fasterCue - 0.04, type: 'strike_slash', gain: 0.70 },
    { t: catchCue - 0.08, type: 'resolve_tone', gain: 0.76 },
    { t: 42.70, type: 'slam_stamp', gain: 0.74 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_hl_headline', at: breakCue - 0.15, by: printerCue + 0.15, bounds: [56, Y0 + 70, 968, 122] },
    { id: 's02_pc_pills', at: pcCue - 0.10, by: trackCue + 0.25, bounds: [56, Y0 + 438, 968, 48] },
    { id: 's03_open_lock', at: openCue - 0.12, by: netCue + 0.12, bounds: [72, Y0 + 250, 880, 220] },
    { id: 's04_domino_chain', at: chainedCue - 0.12, by: noPwCue + 0.22, bounds: [86, Y0 + 198, 938, 198] },
    { id: 's05_twist_slam', at: 18.55, by: twistCue + 0.12, bounds: [280, Y0 + 288, 520, 164] },
    { id: 's06_anthropic_hl', at: anthCue - 0.08, by: labCue + 0.08, bounds: [56, Y0 + 68, 968, 418] },
    { id: 's07_before_after', at: unplugCue - 0.12, by: sevenCue + 0.22, bounds: [56, Y0 + 252, 968, 226] },
    { id: 's08_cve_swap', at: unicodeCue - 0.20, by: adminCue + 0.12, bounds: [56, Y0 + 66, 968, 412] },
    { id: 's09_midflight', at: catchCue - 0.12, by: midCue + 0.14, bounds: [72, Y0 + 420, 560, 110] },
    { id: 's10_share_bar', at: sendCue - 0.08, by: serversCue + 0.08, bounds: [72, Y0 + 340, 800, 112] },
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
