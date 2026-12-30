// DEXON | Umber Finch — Hidden File Inside Claude Desktop (Flagship Visual Cut v1)
// Voiceover: ElevenLabs Habib (1.22x speed -> 41.608s, 123 Whisper-aligned words, 177.4 WPM).
// Tone: serious (sober privacy & desktop-security reporting — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = verified/removed/nuance, #E03A24 Newsroom Vermilion = hidden scanner/zero opt-out).
// Evidence: 100% REAL 2x retina captures (Tom's Hardware Dec 28 + LiteLoaderCC/claude-risk-control-report GitHub).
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

// Architectural Swiss hairline '+' registration ticks (zero corner clutter, editorial magazine feel).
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

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.20)' : 'rgba(224, 58, 36, 0.22)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

// Sharp flat lock glyph (0px corners, zero rounding!).
function drawLockGlyph(c, cx, cy, s, unlocked, color) {
  const bw = s * 1.15;
  const bh = s * 0.85;
  const sw = s * 0.62;
  const st = Math.max(3, s * 0.14);
  const shackleY = cy - bh * 0.5 - s * (unlocked ? 0.52 : 0.34);
  const shiftX = unlocked ? s * 0.26 : 0;
  // Shackle U-frame (flat square segments)
  fill(c, cx - sw * 0.5 + shiftX, shackleY, sw, st, color);
  fill(c, cx - sw * 0.5 + shiftX, shackleY, st, s * 0.38, color);
  fill(c, cx + sw * 0.5 - st + shiftX, shackleY, st, s * (unlocked ? 0.18 : 0.38), color);
  // Lock body
  fill(c, cx - bw * 0.5, cy - bh * 0.42, bw, bh, color);
  // Keyhole notch
  fill(c, cx - s * 0.10, cy - s * 0.12, s * 0.20, s * 0.28, PAL.bg);
}

bootEngine(get => {
  const thHead = get('S01_hook', 'ss-th-headline.png');
  const ghAes = get('S03_unlock', 'ss-gh-aes.png');
  const gh153 = get('S04_queries', 'ss-gh-153.png');
  const ghInput = get('S05_audit_table', 'ss-gh-input.png');
  const thQuote = get('S08_osmani', 'ss-th-quote.png');
  const ghUmber = get('S09_removed', 'ss-gh-umber.png');

  // Exact Whisper-aligned cues (data/words.txt, 123 words, 41.608s @ 1.22x)
  const hiddenCue = wordCue('hidden', 0);         // 1.30
  const umberCue = wordCue('Umber', 0);           // 2.00
  const finchCue = wordCue('Finch', 0);           // 2.32
  const desktopCue = wordCue('Desktop.', 0);      // 3.20

  const actualCue = wordCue('actually', 1);       // 4.48
  const didCue = wordCue('did', 1);               // 4.84
  const peopleCue = wordCue('people', 1);         // 5.86
  const wrongCue = wordCue('wrong.', 1);          // 6.28

  const keyCue = wordCue('key', 2);               // 7.46
  const serversCue = wordCue('servers,', 2);      // 8.32
  const unlockCue = wordCue('unlocked', 2);       // 9.06
  const winCue = wordCue('Windows', 2);           // 9.92
  const macCue = wordCue('Mac', 2);               // 10.50

  const q153Cue = wordCue('153', 2);              // 11.46
  const queriesCue = wordCue('queries,', 2);      // 12.68
  const f136Cue = wordCue('136-field', 2);        // 13.64
  const profileCue = wordCue('profile:', 2);      // 14.74

  const hwCue = wordCue('hardware', 2);           // 15.70
  const secBootCue = wordCue('Secure', 2);        // 16.56
  const avCue = wordCue('antivirus', 2);          // 17.14
  const portsCue = wordCue('open', 2);            // 18.16
  const proxyCue = wordCue('proxy', 2);           // 19.20
  const fiveSecCue = wordCue('five-second', 2);   // 19.84
  const eventsCue = wordCue('events.', 2);        // 21.42

  const keylogCue = wordCue('keylogging.', 3);    // 22.34
  const readCue = wordCue('reading', 3);          // 23.28
  const chatsCue = wordCue('chats.', 3);          // 23.66

  const butCue = wordCue('But', 4);               // 24.50
  const crossedCue = wordCue('crossed', 4);       // 25.50
  const lineCue = wordCue('line.', 4);            // 25.88

  const addyCue = wordCue('Addy', 5);             // 26.02
  const antiFraud5Cue = wordCue('anti-fraud', 5); // 27.88
  const farmsCue = wordCue('farms', 5);           // 29.36
  const discWordCue = wordCue('disclosure,', 5);  // 30.58
  const zeroDiscCue = discWordCue - 0.26;         // 30.32 ("zero" before "disclosure")
  const optOutCue = wordCue('opt-out.', 5);       // 31.66

  const killedCue = wordCue('killed', 6);         // 33.74
  const pulledCue = wordCue('pulled', 6);         // 34.56
  const verCue = wordCue('20.3155.2.', 6);        // 35.50

  const fairCue = wordCue('fair.', 7);            // 38.52
  const secretCue = wordCue('Secretly', 7);       // 39.32
  const devCue = wordCue("developer's", 7);       // 40.08
  const machCue = wordCue('machine', 7);          // 40.52
  const notCue = wordCue('not.', 7);              // 41.16

  const scenes = [
    {
      // 1. HOOK — Dark #111110 + REAL Tom's Hardware headline zooming onto "'Umber Finch'" + live file telemetry strip
      id: 'S01_hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1.0, 1.055),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        fill(c, 0, 0, 1080, 6, PAL.vermilion);
        const w1 = sourceTag(c, { text: 'DEXON  /  SECURITY', x: 56, y: 20, h: 34, tone: 'vermilion', size: 15 });
        const w2 = sourceTag(c, { text: 'TOM’S HARDWARE  ·  DEC 28, 2026', x: 56 + w1 + 10, y: 20, h: 34, tone: 'dark', size: 14 });
        sourceTag(c, { text: 'REAL CAPTURE', x: 56 + w1 + w2 + 20, y: 20, h: 34, tone: 'beige', size: 13 });

        // Clean nav-free crop of Tom's Hardware headline -> smooth punch zoom onto "'Umber Finch' component"
        const pZoom = seg(t, hiddenCue - 0.15, finchCue + 0.18);
        drawZoomHighlight(
          c, thHead,
          { x: 56, y: 66, w: 968, h: 318 },
          [310, 340, 1280, 680],
          [335, 440, 1180, 350],
          pZoom,
          [
            { rect: [758, 585, 380, 54], p: seg(t, umberCue - 0.25, desktopCue - 0.10), color: PAL.vermilion, box: true },
            { rect: [358, 654, 1102, 56], p: seg(t, hiddenCue + 0.10, umberCue + 0.10), color: PAL.cobalt },
          ],
        );
        strokeSharp(c, 56, 66, 968, 318, PAL.border, 2);

        // Live bottom file-scanner strip (unique headline telemetry anchor)
        const pBar = SNAP_EASE(seg(t, 0.25, desktopCue + 0.12));
        fill(c, 56, 398, 636, 72, PAL.bgCard);
        strokeSharp(c, 56, 398, 636, 72, t >= umberCue - 0.15 ? PAL.vermilion : PAL.border, 2.5);
        fill(c, 74, 427, 14, 14, PAL.vermilion);
        fitText(c, 'resources/umber-finch.bin', 102, 427, 450, `700 22px ${FONT.mono}`, PAL.white, 'left', 'middle');
        fitText(c, 'ENCRYPTED WASM · FOUND IN CLAUDE DESKTOP', 102, 452, 560, `700 13px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');

        fill(c, 706, 398, 318, 72, pBar > 0.45 ? PAL.white : PAL.bgCard);
        strokeSharp(c, 706, 398, 318, 72, pBar > 0.45 ? PAL.cobalt : PAL.border, 2.5);
        fitText(c, '255,597 B', 865, 425, 290, `800 27px ${FONT.mono}`, pBar > 0.45 ? PAL.evidenceInk : PAL.white, 'center', 'middle');
        fitText(c, 'v20.3155.1  →  0 B (PATCHED)', 865, 453, 290, `700 12px ${FONT.mono}`, pBar > 0.45 ? PAL.cobalt : PAL.inkSoft, 'center', 'middle');
      },
    },
    {
      // 2. NUANCE — Pure White #FFFFFF open editorial kinetic typography (captionOwner: 'motion')
      id: 'S02_nuance',
      at: 3.90,
      captionOwner: 'motion',
      motionText: 'Here is what it actually did — and what people got wrong.',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.mid, 1.5);

        sourceTag(c, { text: 'FACT CHECK  ·  PRIMARY AUDIT', x: 76, y: 66, h: 34, tone: 'bw', size: 14 });
        sourceTag(c, { text: 'NO HYPE', x: 880, y: 66, h: 34, tone: 'beige', size: 14 });

        const p1 = SNAP_EASE(seg(t, 3.98, actualCue + 0.16));
        const pLine = SNAP_EASE(seg(t, didCue - 0.10, didCue + 0.35));
        const p2 = SNAP_EASE(seg(t, peopleCue - 0.30, wrongCue + 0.10));

        // Phase 1: "WHAT IT ACTUALLY DID"
        c.save();
        c.globalAlpha = clamp(p1 * 1.4);
        fitText(c, 'HERE IS WHAT IT', 76, 182 - (1 - p1) * 14, 928, `700 44px ${FONT.display}`, PAL.mid);
        fill(c, 76, 206, 540 * pLine, 10, PAL.cobalt);
        fitText(c, 'ACTUALLY DID', 76, 298 - (1 - p1) * 10, 928, `900 88px ${FONT.display}`, PAL.evidenceInk);
        c.restore();

        // Crisp full-width rule splitting fact vs rumor
        fill(c, 76, 332, 928 * Math.max(0.05, pLine), 3, PAL.evidenceInk);

        // Phase 2: "AND WHAT PEOPLE GOT WRONG."
        if (p2 > 0.01) {
          c.save();
          c.globalAlpha = clamp(p2 * 1.5);
          fitText(c, '— AND WHAT PEOPLE', 76, 408, 928, `700 42px ${FONT.display}`, PAL.evidenceInk);
          fill(c, 76, 434, 570 * p2, 86, PAL.vermilion);
          fitText(c, 'GOT WRONG.', 98, 502, 530, `900 84px ${FONT.display}`, PAL.white);
          c.restore();
        }
      },
    },
    {
      // 3. UNLOCK MECHANISM — Dark #111110 + REAL GitHub AES receipt + bespoke animated 3-node unlock rail!
      id: 'S03_unlock',
      at: 6.95,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        const w1 = sourceTag(c, { text: 'ACTIVATION CHAIN', x: 56, y: 18, h: 34, tone: 'cobalt', size: 15 });
        sourceTag(c, { text: 'LITELOADERCC  ·  CH. 01 RECEIPT', x: 56 + w1 + 10, y: 18, h: 34, tone: 'dark', size: 14 });

        // Top: REAL GitHub screenshot showing POST device_check_token & "The file was encrypted, and the key was not local."
        const pZoom = seg(t, serversCue - 0.35, unlockCue + 0.15);
        drawZoomHighlight(
          c, ghAes,
          { x: 56, y: 62, w: 968, h: 244 },
          [718, 520, 1730, 815],
          [718, 630, 1730, 695],
          pZoom,
          [
            { rect: [740, 792, 1678, 136], p: seg(t, keyCue - 0.10, serversCue + 0.10), color: PAL.cobalt, box: true },
            { rect: [738, 1277, 698, 32], p: seg(t, unlockCue - 0.15, winCue - 0.10), color: PAL.vermilion },
          ],
        );
        strokeSharp(c, 56, 62, 968, 244, PAL.border, 2);

        // Bottom: Bespoke 3-node physical AES-256-GCM unlock rail!
        const railY = 324;
        const railH = 148;
        fill(c, 56, railY, 968, railH, PAL.bgCard);
        strokeSharp(c, 56, railY, 968, railH, PAL.border, 1.5);

        const pGrant = SNAP_EASE(seg(t, keyCue - 0.12, unlockCue - 0.08));
        const pOpen = SNAP_EASE(seg(t, unlockCue - 0.10, winCue + 0.08));
        const pTarget = SNAP_EASE(seg(t, winCue - 0.12, macCue + 0.25));
        const isUnlocked = pOpen > 0.48;

        // Node boxes: [SERVER] -> [BLOB] -> [WIN + MAC]
        const n1 = { x: 84, y: 356, w: 240, h: 86 };
        const n2 = { x: 420, y: 356, w: 240, h: 86 };
        const n3 = { x: 756, y: 356, w: 240, h: 86 };

        // Route 1: Server -> Blob
        orthogonalSignalRoute(c, [[n1.x + n1.w, 399], [n2.x, 399]], pGrant, { lw: 3, tone: 'cobalt' });
        if (pGrant > 0.05 && pGrant < 0.98) {
          const px = lerp(n1.x + n1.w, n2.x, pGrant);
          fill(c, px - 6, 393, 12, 12, PAL.cobalt);
        }
        fitText(c, 'AES GRANT', 372, 381, 86, `700 13px ${FONT.mono}`, PAL.cobalt, 'center');

        // Route 2: Blob -> Win + Mac
        orthogonalSignalRoute(c, [[n2.x + n2.w, 399], [n3.x, 399]], pOpen, { lw: 3, tone: isUnlocked ? 'vermilion' : 'cobalt' });

        // Draw Node 1
        fill(c, n1.x, n1.y, n1.w, n1.h, PAL.bg);
        strokeSharp(c, n1.x, n1.y, n1.w, n1.h, PAL.cobalt, 2);
        fitText(c, '01 · REMOTE', n1.x + 18, n1.y + 28, n1.w - 36, `700 13px ${FONT.mono}`, PAL.cobalt);
        fitText(c, 'ANTHROPIC API', n1.x + 18, n1.y + 56, n1.w - 36, `800 22px ${FONT.display}`, PAL.white);
        fitText(c, 'device_check_token', n1.x + 18, n1.y + 76, n1.w - 36, `700 12px ${FONT.mono}`, PAL.inkSoft);

        // Draw Node 2 (animated Lock -> Unlocked glyph!)
        fill(c, n2.x, n2.y, n2.w, n2.h, isUnlocked ? PAL.white : PAL.bg);
        strokeSharp(c, n2.x, n2.y, n2.w, n2.h, isUnlocked ? PAL.vermilion : PAL.border, isUnlocked ? 3 : 2);
        drawLockGlyph(c, n2.x + 42, n2.y + 44, 24, isUnlocked, isUnlocked ? PAL.vermilion : PAL.beige);
        fitText(c, isUnlocked ? 'UNLOCKED' : 'ENCRYPTED', n2.x + 76, n2.y + 34, 150, `700 14px ${FONT.mono}`, isUnlocked ? PAL.vermilion : PAL.beige);
        fitText(c, 'umber-finch.bin', n2.x + 76, n2.y + 58, 150, `800 18px ${FONT.display}`, isUnlocked ? PAL.evidenceInk : PAL.white);
        fitText(c, '255 KB → ~61 KB WASM', n2.x + 76, n2.y + 76, 150, `700 11px ${FONT.mono}`, isUnlocked ? PAL.border : PAL.inkSoft);

        // Draw Node 3 (Targeted Windows + Mac)
        fill(c, n3.x, n3.y, n3.w, n3.h, pTarget > 0.35 ? PAL.vermilion : PAL.bg);
        strokeSharp(c, n3.x, n3.y, n3.w, n3.h, pTarget > 0.35 ? PAL.vermilion : PAL.border, 2);
        fitText(c, '03 · TARGETED', n3.x + 18, n3.y + 28, n3.w - 36, `700 13px ${FONT.mono}`, pTarget > 0.35 ? PAL.white : PAL.inkSoft);
        fitText(c, 'WIN + MAC', n3.x + 18, n3.y + 56, n3.w - 36, `800 24px ${FONT.display}`, PAL.white);
        fitText(c, 'CLAUDE DESKTOP', n3.x + 18, n3.y + 76, n3.w - 36, `700 12px ${FONT.mono}`, pTarget > 0.35 ? PAL.white : PAL.inkSoft);
      },
    },
    {
      // 4. 153 QUERIES / 136 FIELDS — Hard SHUTTER WIPE onto White #FFFFFF + live rolling matrix + real GitHub proof!
      id: 'S04_queries',
      at: 11.15,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 11.15, 11.44);
        const drawPrev = () => {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          fill(c, 0, 0, 1080, 6, PAL.cobalt);
        };
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          fill(c, 0, 0, 1080, 6, PAL.vermilion);
          drawCrossMarks(c, [[56, 46], [1024, 46]], 8, PAL.mid, 1.5);

          const w1 = sourceTag(c, { text: 'OFFLINE HARNESS TEST', x: 56, y: 20, h: 34, tone: 'bw', size: 14 });
          sourceTag(c, { text: 'ZERO EXCEPTIONS · 8,291 B OUTPUT', x: 56 + w1 + 10, y: 20, h: 34, tone: 'beige', size: 13 });

          const pQ = SNAP_EASE(seg(t, q153Cue - 0.16, queriesCue + 0.05));
          const pF = SNAP_EASE(seg(t, f136Cue - 0.22, profileCue + 0.08));
          const qCount = Math.round(153 * pQ);
          const fCount = Math.round(136 * pF);

          // LEFT COLUMN: Monumental rolling Swiss counters + LIVE 12x8 telemetry matrix!
          fill(c, 56, 72, 412, 396, PAL.bg);
          strokeSharp(c, 56, 72, 412, 396, PAL.evidenceInk, 2.5);

          fitText(c, `${qCount}`, 84, 174, 210, `900 102px ${FONT.display}`, PAL.vermilion);
          fitText(c, 'SYSTEM\nQUERIES'.replace('\n', ' '), 292, 134, 152, `700 16px ${FONT.mono}`, PAL.white);
          fitText(c, 'NATIVE ASK', 292, 158, 152, `700 13px ${FONT.mono}`, PAL.inkSoft);
          fill(c, 84, 190, 356, 10, '#2B2926');
          fill(c, 84, 190, 356 * pQ, 10, PAL.vermilion);

          fitText(c, `${fCount}`, 84, 294, 210, `900 102px ${FONT.display}`, PAL.white);
          fitText(c, 'REPORT', 292, 254, 152, `700 16px ${FONT.mono}`, PAL.beige);
          fitText(c, 'JSON FIELDS', 292, 278, 152, `700 13px ${FONT.mono}`, PAL.inkSoft);
          fill(c, 84, 310, 356, 10, '#2B2926');
          fill(c, 84, 310, 356 * pF, 10, PAL.beige);

          // Live 16x4 telemetry matrix (64 cells pulsing deterministically as queries fire!)
          const mx = 84;
          const my = 342;
          const cols = 16;
          const rows = 4;
          const cw = 18;
          const ch = 16;
          const gap = 4.5;
          const litTotal = Math.round(64 * Math.max(pQ * 0.72, (pQ + pF) * 0.5));
          for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
              const idx = r * cols + col;
              const isLit = idx < litTotal;
              const isAccent = isLit && ((idx * 7 + r * 3) % 5 === 0);
              fill(c, mx + col * (cw + gap), my + r * (ch + gap), cw, ch, isLit ? (isAccent ? PAL.vermilion : PAL.cobalt) : '#2A2926');
            }
          }
          fitText(c, 'WINDOWS v20.3155.1  ·  VM MEMORY CAPTURE', 84, 444, 356, `700 12px ${FONT.mono}`, PAL.inkSoft);

          // RIGHT COLUMN: Real GitHub ss-gh-153.png filling richly with "The short version" + zoom onto "153 native system queries... 136-field report"
          drawZoomHighlight(
            c, gh153,
            { x: 488, y: 72, w: 536, h: 350 },
            [730, 180, 1740, 1140],
            [760, 290, 1690, 490],
            seg(t, q153Cue - 0.15, f136Cue + 0.15),
            [
              { rect: [805, 424, 1592, 34], p: seg(t, q153Cue - 0.08, f136Cue + 0.18), color: PAL.vermilion, box: true },
            ],
          );
          strokeSharp(c, 488, 72, 536, 350, PAL.evidenceInk, 2.5);
          fill(c, 488, 422, 536, 46, PAL.bg);
          fitText(c, 'SOURCE: github.com/LiteLoaderCC/claude-risk-control-report', 506, 446, 500, `700 13px ${FONT.mono}`, PAL.beige, 'left', 'middle');
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, 1);
      },
    },
    {
      // 5. AUDIT MATRIX — Dark #111110 + REAL GitHub 4-row table panning row-by-row in EXACT lockstep with Habib!
      id: 'S05_audit_table',
      at: 15.65,
      captionStyle: 'editorial',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        fill(c, 0, 0, 1080, 6, PAL.vermilion);
        const w1 = sourceTag(c, { text: 'INSIDE THE REPORT', x: 56, y: 18, h: 34, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: 'LITELOADERCC AUDIT TABLE  ·  REAL CAPTURE', x: 56 + w1 + 10, y: 18, h: 34, tone: 'dark', size: 13 });

        // Smooth camera pan across the real 2560x1440 table: Row 1 (HW IDs) -> Row 3 (Security) -> Row 4 (Ports/Proxy/5s!)
        let sy = 365;
        let sh = 410;
        if (t >= secBootCue - 0.15 && t < portsCue - 0.25) {
          const p = SNAP_EASE(seg(t, secBootCue - 0.15, secBootCue + 0.35));
          sy = lerp(365, 860, p);
          sh = lerp(410, 390, p);
        } else if (t >= portsCue - 0.25) {
          const p = SNAP_EASE(seg(t, portsCue - 0.25, proxyCue + 0.15));
          sy = lerp(860, 1060, p);
          sh = lerp(390, 360, p);
        }

        drawZoomHighlight(
          c, ghInput,
          { x: 56, y: 62, w: 968, h: 326 },
          [730, sy, 1730, sh],
          [730, sy, 1730, sh],
          0,
          [
            // Row 1: Hardware IDs
            { rect: [1530, 416, 895, 190], p: t < secBootCue - 0.10 ? seg(t, hwCue - 0.20, hwCue + 0.25) : 0, color: PAL.cobalt, box: true },
            // Row 3: Secure Boot + Defender
            { rect: [1530, 948, 895, 175], p: (t >= secBootCue - 0.12 && t < portsCue - 0.20) ? seg(t, secBootCue - 0.08, avCue + 0.18) : 0, color: PAL.vermilion, box: true },
            // Row 4 Right: open TCP ports + proxy
            { rect: [1530, 1166, 895, 224], p: seg(t, portsCue - 0.08, proxyCue + 0.25) * (t < fiveSecCue ? 1 : 0.45), color: PAL.vermilion, box: true },
            // Row 4 Left: 5-second key/mouse counts!
            { rect: [998, 1212, 496, 130], p: seg(t, fiveSecCue - 0.14, eventsCue + 0.12), color: PAL.cobalt, box: true },
          ],
        );
        strokeSharp(c, 56, 62, 968, 326, PAL.border, 2);

        // Bottom 6-chip live synced checklist (lights up one by one on exact spoken word!)
        const items = [
          { label: 'HW IDs', at: hwCue, col: PAL.cobalt },
          { label: 'SECURE BOOT', at: secBootCue, col: PAL.vermilion },
          { label: 'ANTIVIRUS', at: avCue, col: PAL.vermilion },
          { label: 'OPEN PORTS', at: portsCue, col: PAL.vermilion },
          { label: 'PROXY RULES', at: proxyCue, col: PAL.vermilion },
          { label: '5s INPUT COUNT', at: fiveSecCue, col: PAL.cobalt },
        ];
        const chipW = (968 - 5 * 10) / 6;
        items.forEach((it, i) => {
          const cx = 56 + i * (chipW + 10);
          const cy = 400;
          const active = t >= it.at - 0.12;
          const isCobalt = it.col === PAL.cobalt;
          fill(c, cx, cy, chipW, 58, active ? (isCobalt ? PAL.cobalt : PAL.white) : PAL.bgCard);
          strokeSharp(c, cx, cy, chipW, 58, active ? it.col : PAL.border, active ? 2.5 : 1.5);
          fill(c, cx, cy, chipW, 5, active ? it.col : PAL.border);
          fitText(c, active ? '● LOGGED' : `0${i + 1}`, cx + chipW * 0.5, cy + 22, chipW - 12, `700 11px ${FONT.mono}`, active ? (isCobalt ? PAL.white : PAL.vermilion) : PAL.inkSoft, 'center', 'middle');
          fitText(c, it.label, cx + chipW * 0.5, cy + 42, chipW - 10, `800 14px ${FONT.display}`, active ? (isCobalt ? PAL.white : PAL.evidenceInk) : PAL.inkSoft, 'center', 'middle');
        });
      },
    },
    {
      // 6. NO SPYWARE NUANCE — Pure White #FFFFFF open kinetic strike sheet (captionOwner: 'motion')
      id: 'S06_no_spy',
      at: 22.10,
      captionOwner: 'motion',
      motionText: 'No keylogging. No reading your chats.',
      cam: move(1.0, 1.03),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        drawCrossMarks(c, [[56, 46], [1024, 46], [56, 560], [1024, 560]], 9, PAL.mid, 1.5);

        sourceTag(c, { text: 'WHAT IT DID NOT DO', x: 76, y: 66, h: 34, tone: 'cobalt', size: 15 });
        sourceTag(c, { text: 'VERIFIED BY AUDIT', x: 840, y: 66, h: 34, tone: 'bw', size: 13 });

        const p1 = SNAP_EASE(seg(t, 22.16, keylogCue + 0.16));
        const p2 = SNAP_EASE(seg(t, readCue - 0.16, chatsCue + 0.18));

        // Row 1: KEYLOGGING -> struck cleanly by Cobalt!
        c.save();
        fill(c, 76, 146, 928, 134, PAL.tint);
        strokeSharp(c, 76, 146, 928, 134, PAL.evidenceInk, 2.5);
        fitText(c, 'KEYLOGGING', 112, 214, 520, `900 72px ${FONT.display}`, p1 > 0.3 ? PAL.mid : PAL.evidenceInk, 'left', 'middle');
        if (p1 > 0.01) {
          fill(c, 104, 210, 480 * p1, 10, PAL.cobalt);
          fill(c, 740, 174, 224, 78, PAL.cobalt);
          fitText(c, 'NO', 852, 215, 200, `900 54px ${FONT.display}`, PAL.white, 'center', 'middle');
        }
        c.restore();

        // Row 2: READING CHATS -> struck cleanly by Cobalt!
        if (t >= readCue - 0.30) {
          c.save();
          fill(c, 76, 306, 928, 134, PAL.tint);
          strokeSharp(c, 76, 306, 928, 134, PAL.evidenceInk, 2.5);
          fitText(c, 'CHAT READING', 112, 374, 540, `900 70px ${FONT.display}`, p2 > 0.3 ? PAL.mid : PAL.evidenceInk, 'left', 'middle');
          if (p2 > 0.01) {
            fill(c, 104, 370, 520 * p2, 10, PAL.cobalt);
            fill(c, 740, 334, 224, 78, PAL.cobalt);
            fitText(c, 'NO', 852, 375, 200, `900 54px ${FONT.display}`, PAL.white, 'center', 'middle');
          }
          c.restore();
        }

        fitText(c, '5-SECOND COUNTER TALLIED EVENT VOLUME ONLY — NOT CHARACTERS OR MOUSE COORDINATES', 540, 500, 928, `700 17px ${FONT.mono}`, PAL.border, 'center', 'middle');
      },
    },
    {
      // 7. REHOOK — Dark #111110 sharp vertical Vermilion threshold line (captionOwner: 'motion', dexon_verdict drop!)
      id: 'S07_crossed_line',
      at: 24.40,
      captionOwner: 'motion',
      motionText: 'But here is where it crossed the line.',
      cam: move(1.0, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const pLine = SNAP_EASE(seg(t, butCue - 0.06, crossedCue + 0.08));
        const pHit = SNAP_EASE(seg(t, crossedCue - 0.14, lineCue + 0.12));

        // Vertical threshold line slicing frame center!
        fill(c, 538, 0, 4, 608 * pLine, PAL.vermilion);
        drawCrossMarks(c, [[540, 304]], 24, PAL.vermilion, 2);

        const shakeX = pHit > 0.05 && pHit < 0.7 ? Math.sin(t * 95) * 4 * (1 - pHit) : 0;
        c.save();
        c.translate(shakeX, 0);
        fitText(c, 'BUT HERE IS WHERE', 540, 204, 900, `700 42px ${FONT.display}`, PAL.beige, 'center', 'middle');
        fill(c, 160, 250, 760 * Math.max(0.08, pHit), 104, PAL.vermilion);
        fitText(c, 'IT CROSSED', 540, 306, 720, `900 92px ${FONT.display}`, PAL.white, 'center', 'middle');
        fitText(c, 'THE LINE.', 540, 428, 860, `900 98px ${FONT.display}`, PAL.white, 'center', 'middle');
        c.restore();
      },
    },
    {
      // 8. ADDY OSMANI — White #FFFFFF split: REAL Tom's Hardware verbatim quote (left) + ZERO stamps (right)!
      id: 'S08_osmani',
      at: 26.05,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.evidenceInk);
        const w1 = sourceTag(c, { text: 'ANTHROPIC RESPONSE', x: 56, y: 18, h: 34, tone: 'bw', size: 14 });
        sourceTag(c, { text: 'ADDY OSMANI  ·  ON X / TOM’S HARDWARE', x: 56 + w1 + 10, y: 18, h: 34, tone: 'vermilion', size: 13 });

        // Left: REAL Tom's Hardware spotless blockquote crop!
        const pZoom = seg(t, antiFraud5Cue - 0.15, farmsCue + 0.18);
        drawZoomHighlight(
          c, thQuote,
          { x: 56, y: 66, w: 500, h: 404 },
          [985, 452, 535, 725],
          [1005, 476, 495, 490],
          pZoom,
          [
            // "catch account farms / and people who resell"
            { rect: [1096, 634, 344, 34], p: seg(t, farmsCue - 0.35, farmsCue + 0.15), color: PAL.cobalt },
            { rect: [1096, 682, 344, 34], p: seg(t, farmsCue - 0.10, farmsCue + 0.35), color: PAL.cobalt },
            // "It didn't read / your chats and we've / turned off the test."
            { rect: [1096, 826, 344, 34], p: seg(t, antiFraud5Cue + 0.25, farmsCue + 0.15) * (1 - seg(t, zeroDiscCue - 0.2, zeroDiscCue + 0.1)), color: PAL.cobalt },
          ],
        );
        strokeSharp(c, 56, 66, 500, 404, PAL.evidenceInk, 2.5);

        // Right: Sharp editorial verdict stack synced precisely to Addy -> account farms -> ZERO DISCLOSURE -> ZERO OPT-OUT
        const pAddy = SNAP_EASE(seg(t, addyCue - 0.10, antiFraud5Cue + 0.10));
        const pDisc = SNAP_EASE(seg(t, zeroDiscCue - 0.14, discWordCue + 0.12));
        const pOpt = SNAP_EASE(seg(t, optOutCue - 0.35, optOutCue + 0.10));

        fill(c, 578, 66, 446, 128, PAL.bg);
        fill(c, 578, 66, 8, 128, PAL.cobalt);
        fitText(c, 'OFFICIAL EXPLANATION', 606, 98, 396, `700 13px ${FONT.mono}`, PAL.cobalt);
        fitText(c, 'ANTI-FRAUD TEST', 606, 134, 396, `900 32px ${FONT.display}`, PAL.white);
        fitText(c, 'AIM: ACCOUNT FARMS & RESELLERS', 606, 166, 396, `700 15px ${FONT.mono}`, pAddy > 0.2 ? PAL.beige : PAL.inkSoft);

        // Stamp 1: ZERO DISCLOSURE
        fill(c, 578, 212, 446, 120, pDisc > 0.15 ? PAL.white : PAL.tint);
        strokeSharp(c, 578, 212, 446, 120, pDisc > 0.15 ? PAL.vermilion : PAL.mid, pDisc > 0.15 ? 4 : 1.5);
        if (pDisc > 0.15) fill(c, 604, 240, 14, 14, PAL.vermilion);
        fitText(c, 'USER NOTICE', 628, 248, 360, `700 14px ${FONT.mono}`, PAL.border, 'left', 'middle');
        fitText(c, 'ZERO DISCLOSURE', 604, 294, 396, `900 38px ${FONT.display}`, pDisc > 0.15 ? PAL.evidenceInk : PAL.mid);

        // Stamp 2: ZERO OPT-OUT
        fill(c, 578, 350, 446, 120, pOpt > 0.15 ? PAL.vermilion : PAL.tint);
        strokeSharp(c, 578, 350, 446, 120, pOpt > 0.15 ? PAL.vermilion : PAL.mid, pOpt > 0.15 ? 4 : 1.5);
        fitText(c, 'CONSENT CONTROL', 604, 384, 396, `700 14px ${FONT.mono}`, pOpt > 0.15 ? PAL.white : PAL.border, 'left', 'middle');
        fitText(c, 'ZERO OPT-OUT', 604, 430, 396, `900 42px ${FONT.display}`, pOpt > 0.15 ? PAL.white : PAL.mid);
      },
    },
    {
      // 9. REMOVED — Dark #111110 + SHUTTER WIPE -> REAL GitHub verification box + Stitch beforeAfter split!
      id: 'S09_removed',
      at: 32.60,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 32.60, 32.90);
        const drawPrev = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          fill(c, 0, 0, 1080, 6, PAL.evidenceInk);
        };
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          fill(c, 0, 0, 1080, 6, PAL.cobalt);
          const w1 = sourceTag(c, { text: 'REMOVED IN STABLE', x: 56, y: 18, h: 34, tone: 'cobalt', size: 14 });
          sourceTag(c, { text: 'BYTE-FOR-BYTE VERIFIED  ·  DEC 28, 2026', x: 56 + w1 + 10, y: 18, h: 34, tone: 'dark', size: 13 });

          // Top: REAL GitHub Important update box confirming 0 occurrences of umber-finch.bin
          drawZoomHighlight(
            c, ghUmber,
            { x: 56, y: 62, w: 968, h: 170 },
            [730, 560, 1720, 390],
            [750, 575, 1660, 345],
            seg(t, pulledCue - 0.15, verCue + 0.18),
            [
              { rect: [782, 594, 1230, 34], p: seg(t, killedCue - 0.10, pulledCue + 0.15), color: PAL.cobalt, box: true },
              { rect: [782, 822, 1536, 30], p: seg(t, verCue - 0.25, verCue + 0.22), color: PAL.cobalt },
            ],
          );
          strokeSharp(c, 56, 62, 968, 170, PAL.cobalt, 2.5);

          // Bottom: Authentic Stitch beforeAfter widget (delta omitted so zero overlap behind bottom caption!)
          const pSwap = SNAP_EASE(seg(t, killedCue - 0.10, verCue + 0.25));
          beforeAfter(c, { x: 56, y: 244, w: 968 }, {
            before: '255,597 B',
            after: '0 BYTES',
            beforeSub: 'v20.3155.1 · umber-finch.bin PRESENT',
            afterSub: 'v20.3155.2 · MAC + WIN REMOVED',
            delta: '',
            tone: 'cobalt',
            progress: pSwap,
          });
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, -1);
      },
    },
    {
      // 10. CLOSER VERDICT — Open #111110 monumental kinetic close (captionOwner: 'motion' — ZERO duplicate caption bar!)
      id: 'S10_verdict',
      at: 36.68,
      captionOwner: 'motion',
      motionText: "Anti-fraud is fair. Secretly auditing a developer's machine is not.",
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.border, 1.5);
        sourceTag(c, { text: 'DEXON  /  VERDICT', x: 72, y: 40, h: 34, tone: 'dark', size: 15 });
        sourceTag(c, { text: 'TOM’S HARDWARE  ·  LITELOADERCC  ·  DEC 2026', x: 632, y: 40, h: 34, tone: 'beige', size: 13 });

        const pFair = SNAP_EASE(seg(t, 36.80, fairCue + 0.16));
        const pRule = SNAP_EASE(seg(t, fairCue - 0.10, secretCue + 0.15));
        const pSec = SNAP_EASE(seg(t, secretCue - 0.12, notCue + 0.08));
        const pNot = SNAP_EASE(seg(t, machCue - 0.10, notCue + 0.16));

        // Top calm concession
        c.save();
        c.globalAlpha = clamp(pFair * 1.4);
        fitText(c, 'Anti-fraud is fair.', 72, 198 - (1 - pFair) * 14, 936, `700 72px ${FONT.display}`, PAL.beige);
        fill(c, 72, 224, 240 * pFair, 6, PAL.cobalt);
        c.restore();

        // Sharp full-width verdict divider
        fill(c, 72, 266, 936 * Math.max(0.06, pRule), 4, pSec > 0.05 ? PAL.vermilion : PAL.border);

        // Bottom monumental counterposition
        if (pSec > 0.01) {
          c.save();
          c.globalAlpha = clamp(pSec * 1.6);
          fitText(c, 'SECRETLY AUDITING', 72, 356, 936, `900 78px ${FONT.display}`, PAL.white);
          fitText(c, "A DEVELOPER'S MACHINE", 72, 434, 936, `900 74px ${FONT.display}`, PAL.white);
          fill(c, 72, 458, 390 * Math.max(0.1, pNot), 92, PAL.vermilion);
          fitText(c, 'IS NOT.', 96, 532, 350, `900 84px ${FONT.display}`, PAL.white);
          c.restore();
        }
      },
    },
  ];

  // Un-ducked targeted Type-2 SFX (serious investigative palette — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: hiddenCue - 0.12, type: 'whoosh_low', gain: 0.62 },
    { t: umberCue - 0.08, type: 'slam_stamp', gain: 0.78 },
    { t: 3.88, type: 'paper_slide', gain: 0.66 },
    { t: didCue - 0.06, type: 'ink_mark', gain: 0.64 },
    { t: wrongCue - 0.14, type: 'strike_slash', gain: 0.76 },
    { t: 6.92, type: 'sub_drop', gain: 0.72 },
    { t: keyCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: unlockCue - 0.06, type: 'switch_toggle', gain: 0.78 },
    { t: winCue - 0.06, type: 'terminal_lock', gain: 0.66 },
    { t: 11.14, type: 'wipe_clean', gain: 0.76 },
    { t: q153Cue - 0.08, type: 'scan_sweep', gain: 0.68 },
    { t: f136Cue - 0.06, type: 'data_ping', gain: 0.70 },
    { t: 15.62, type: 'paper_slide', gain: 0.66 },
    { t: hwCue - 0.06, type: 'cursor_click', gain: 0.60 },
    { t: secBootCue - 0.06, type: 'cursor_click', gain: 0.62 },
    { t: portsCue - 0.06, type: 'cursor_click', gain: 0.62 },
    { t: fiveSecCue - 0.06, type: 'shutter_snap', gain: 0.68 },
    { t: 22.08, type: 'switch_toggle', gain: 0.70 },
    { t: keylogCue - 0.10, type: 'strike_slash', gain: 0.72 },
    { t: chatsCue - 0.12, type: 'strike_slash', gain: 0.72 },
    { t: 24.38, type: 'sub_drop', gain: 0.82 },
    { t: crossedCue - 0.08, type: 'hit_verdict', gain: 0.82 },
    { t: 26.02, type: 'paper_slide', gain: 0.66 },
    { t: farmsCue - 0.08, type: 'ink_mark', gain: 0.64 },
    { t: zeroDiscCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: optOutCue - 0.22, type: 'hit_verdict', gain: 0.80 },
    { t: 32.58, type: 'wipe_clean', gain: 0.74 },
    { t: killedCue - 0.06, type: 'switch_toggle', gain: 0.70 },
    { t: verCue - 0.06, type: 'resolve_tone', gain: 0.72 },
    { t: 36.66, type: 'sub_drop', gain: 0.80 },
    { t: fairCue - 0.04, type: 'ink_mark', gain: 0.62 },
    { t: secretCue - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: notCue - 0.10, type: 'boom_soft', gain: 0.82 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_zoom_hl', at: hiddenCue - 0.15, by: desktopCue + 0.05, bounds: [56, Y0 + 66, 968, 318] },
    { id: 's02_wrong_slam', at: peopleCue - 0.25, by: wrongCue + 0.15, bounds: [76, Y0 + 380, 720, 150] },
    { id: 's03_aes_unlock', at: keyCue - 0.12, by: winCue + 0.12, bounds: [56, Y0 + 324, 968, 148] },
    { id: 's04_matrix_roll', at: q153Cue - 0.16, by: profileCue + 0.12, bounds: [56, Y0 + 72, 412, 396] },
    { id: 's05_table_pan', at: secBootCue - 0.15, by: eventsCue + 0.05, bounds: [56, Y0 + 62, 968, 404] },
    { id: 's06_strike_no', at: keylogCue - 0.12, by: chatsCue + 0.20, bounds: [76, Y0 + 146, 928, 300] },
    { id: 's07_crossed_line', at: crossedCue - 0.14, by: lineCue + 0.14, bounds: [140, Y0 + 240, 800, 210] },
    { id: 's08_zero_stamps', at: zeroDiscCue - 0.14, by: optOutCue + 0.12, bounds: [578, Y0 + 212, 446, 258] },
    { id: 's09_before_after', at: killedCue - 0.10, by: verCue + 0.25, bounds: [540, Y0 + 248, 484, 228] },
    { id: 's10_verdict_not', at: machCue - 0.10, by: notCue + 0.20, bounds: [72, Y0 + 448, 520, 110] },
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
