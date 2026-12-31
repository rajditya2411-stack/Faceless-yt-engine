// DEXON | Gods Don't Give Gifts — First AI Theatrical Movie Rejected by Oscars (Flagship Cut v1)
// Voiceover: ElevenLabs Habib (1.20x -> 42.236s, 128 Whisper words, ~181 WPM).
// Tone: serious (AI cinema & Academy eligibility controversy — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black = PAL.bg / PAL.evidenceInk, #FFFFFF Pure White = PAL.white,
//          #E6D3B5 Warm Beige = PAL.beige, #1F5EFF Signal Cobalt = PAL.cobalt, #E03A24 Newsroom Vermilion = PAL.vermilion).
// Evidence: 100% REAL 2x retina primary captures (IndieWire Nov 23 + Dec 10, Wikipedia poster/lead, The Numbers).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).
// S09 slab text is strictly clipped inside expanding bars (zero pre-slam white-on-beige ghosting).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp, lerp } from '../core/math.js';

const DARK = PAL.bg;            // #111110 Near-Black
const WHITE = PAL.white;        // #FFFFFF Pure White
const BEIGE = PAL.beige;        // #E6D3B5 Warm Beige
const COBALT = PAL.cobalt;      // #1F5EFF Signal Cobalt
const VERM = PAL.vermilion;     // #E03A24 Newsroom Vermilion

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

function drawClippedSlab(c, x, y, w, h, p, bgColor, text, textFont, textColor, borderColor = null, borderW = 3) {
  const cp = clamp(p, 0, 1);
  if (cp <= 0.005) return;
  const cw = w * cp;
  fill(c, x, y, cw, h, bgColor);
  if (borderColor && borderW > 0) strokeSharp(c, x, y, cw, h, borderColor, borderW);
  c.save();
  c.beginPath();
  c.rect(x, y, cw, h);
  c.clip();
  fitText(c, text, x + w * 0.5, y + h * 0.53, w - 34, textFont, textColor, 'center', 'middle');
  c.restore();
}

function drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights = [], bgColor = WHITE) {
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
    const col = h.color || VERM;
    const isCobalt = col === COBALT;

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.24)' : 'rgba(224, 58, 36, 0.25)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

function drawCoverCrop(c, asset, box, srcRect, zoom = 1.0) {
  const [sx, sy, sw, sh] = srcRect;
  const targetRatio = box.w / box.h;
  const srcRatio = sw / sh;
  let cw = sw, ch = sh, cx = sx, cy = sy;
  if (srcRatio > targetRatio) {
    cw = sh * targetRatio;
    cx = sx + (sw - cw) * 0.5;
  } else {
    ch = sw / targetRatio;
    cy = sy + (sh - ch) * 0.5;
  }
  const zw = cw / zoom;
  const zh = ch / zoom;
  const zx = cx + (cw - zw) * 0.5;
  const zy = cy + (ch - zh) * 0.5;
  c.save();
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  c.clip();
  c.drawImage(asset.image, zx, zy, zw, zh, box.x, box.y, box.w, box.h);
  c.restore();
}

bootEngine(get => {
  const iwOscarHead = get('S01_hook', 'ss-iw-oscar-head.png');
  const wikiPoster = get('S02_title', 'ss-wikipedia.png');
  const wikiLead = get('S03_creator', 'ss-wikipedia.png');
  const theNumbers = get('S03_creator', 'ss-thenumbers.png');
  const iwCrew = get('S05_humans', 'ss-iw-crew.png');
  const iwRevHead = get('S06_critics', 'ss-iw-review-head.png');
  const iwRevQuote = get('S06_critics', 'ss-iw-review-quote.png');
  const iwOscarQuote = get('S07_academy', 'ss-iw-oscar-quote.png');
  const iwAppeal = get('S08_appeal', 'ss-iw-oscar-quote.png');

  // Exact Whisper-aligned cues (data/words.txt, 42.236s @ 1.20x Habib)
  const theaterCue = wordCue('theaters', 0);      // 1.92
  const oscar0Cue = wordCue('Oscars', 0);         // 3.24
  const rejectCue = wordCue('rejected', 0);       // 3.90
  const anim0Cue = wordCue('animation.', 0);      // 4.66

  const godsCue = wordCue('Gods', 1);             // 5.94
  const firstCue = wordCue('first', 1);           // 7.50
  const pct100Cue = wordCue('100', 1);            // 8.68
  const visCue = wordCue('visuals.', 1);          // 10.20

  const zackCue = wordCue('Zack', 2);             // 11.44
  const goblinCue = wordCue('Gossip', 2);         // 12.92
  const fableCue = wordCue('Fable', 2);           // 13.80
  const runsCue = wordCue('runs', 2);             // 14.88
  const m107Cue = wordCue('107', 2);              // 15.04
  const janCue = wordCue('January', 2);           // 16.82
  const d22Cue = wordCue('22nd.', 2);             // 17.12

  const wasntCue = wordCue("wasn't", 3);          // 19.42
  const promptCue = wordCue('prompt.', 3);        // 20.58

  const n30Cue = wordCue('30', 4);                // 21.64
  const voiceCue = wordCue('voice', 4);           // 22.88
  const compCue = wordCue('composers,', 4);       // 23.62
  const editCue = wordCue('editors', 4);          // 24.26
  const m10Cue = wordCue('10', 4);                // 25.24

  const toreCue = wordCue('tore', 5);             // 26.82
  const iwCue = wordCue('IndieWire', 5);          // 27.84
  const amatCue = wordCue('"amateurish', 5);      // 28.52
  const toldCue = wordCue('told."', 5);           // 29.72

  const acadCue = wordCue('Academy', 6);          // 30.74
  const inelCue = wordCue('ineligible', 6);       // 31.44
  const featCue = wordCue('Feature', 6);          // 32.66
  const moveCue = wordCue('movement', 6);         // 33.52
  const byCue = wordCue('"by', 6);                // 34.42
  const meansCue = wordCue('means."', 6);         // 35.22

  const appealCue = wordCue('appealing.', 7);     // 36.76
  const futureCue = wordCue('future', 7);         // 38.78
  const cinemaCue = wordCue('cinema', 7);         // 39.20
  const expCue = wordCue('expensive', 7);         // 40.92
  const demoCue = wordCue('demo?', 7);            // 41.66

  const scenes = [
    // =========================================================================
    // S01_hook (0.00 -> 5.31) | DARK #111110 | Real gas-mask still + IndieWire Oscar headline
    // =========================================================================
    {
      id: 'S01_hook',
      at: 0.0,
      cam: move(1.0, 1.045),
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, DARK);
        for (let gx = 60; gx < 1080; gx += 120) fill(c, gx, 0, 1, 608, 'rgba(255,255,255,0.035)');
        drawCrossMarks(c, [[52, 34], [1028, 34], [52, 488], [1028, 488]], 7, 'rgba(255,255,255,0.22)', 1.5);

        sourceTag(c, { text: 'DEXON  ·  AI CINEMA REPORT  ·  DEC 2026', x: 52, y: 24, h: 32, tone: 'cobalt', size: 13 });
        sourceTag(c, { text: 'SRC: INDIEWIRE', x: 836, y: 24, h: 32, tone: 'bw', size: 13 });
        strokeSharp(c, 836, 24, 192, 32, BEIGE, 1.5);

        // Left 52%: REAL gas-mask movie still from IndieWire
        const pImg = SNAP_EASE(seg(t, 0.0, 0.42));
        const imgZ = 1.02 + 0.06 * seg(t, 0.0, 5.3);
        const imgBox = { x: 52, y: 72, w: 562, h: 318 };
        fill(c, imgBox.x, imgBox.y, imgBox.w, imgBox.h, '#050505');
        c.save();
        c.globalAlpha = 0.28 + 0.72 * pImg;
        drawCoverCrop(c, iwOscarHead, imgBox, [144, 950, 1574, 490], imgZ);
        c.restore();
        strokeSharp(c, imgBox.x, imgBox.y, imgBox.w, imgBox.h, 'rgba(255,255,255,0.40)', 2);
        fill(c, imgBox.x + 12, imgBox.y + imgBox.h - 36, 250, 24, 'rgba(17,17,16,0.90)');
        fitText(c, 'STILL: GODS DON’T GIVE GIFTS', imgBox.x + 22, imgBox.y + imgBox.h - 24, 232, `700 12px ${FONT.mono}`, BEIGE, 'left', 'middle');

        // Right 36%: Punchy headline + clipped Vermilion OSCAR REJECTED slam
        const pHit = SNAP_EASE(seg(t, 0.06, theaterCue));
        c.save();
        c.globalAlpha = 0.25 + 0.75 * clamp(pHit * 1.4);
        fitText(c, '100% AI MOVIE', 642, 102, 386, `900 44px ${FONT.display}`, WHITE, 'left', 'middle');
        fitText(c, 'U.S. THEATERS', 642, 154, 386, `900 44px ${FONT.display}`, COBALT, 'left', 'middle');
        c.restore();

        fill(c, 642, 190, 386, 2, 'rgba(255,255,255,0.22)');

        const pRej = SNAP_EASE(seg(t, oscar0Cue - 0.10, rejectCue + 0.16));
        const pAnim = SNAP_EASE(seg(t, anim0Cue - 0.14, anim0Cue + 0.14));
        if (pRej <= 0.02) {
          strokeSharp(c, 642, 212, 386, 98, 'rgba(255,255,255,0.22)', 1.5);
          fitText(c, 'ACADEMY RULING: PENDING', 835, 261, 340, `700 15px ${FONT.mono}`, 'rgba(255,255,255,0.45)', 'center', 'middle');
        }
        drawClippedSlab(
          c, 642, 212, 386, 98,
          pRej,
          VERM,
          'OSCAR REJECTED',
          `900 40px ${FONT.display}`,
          WHITE,
          WHITE,
          2.5,
        );
        c.save();
        c.globalAlpha = pAnim;
        fitText(c, 'RULED INELIGIBLE · ANIMATION', 642, 346, 386, `700 17px ${FONT.mono}`, BEIGE, 'left', 'middle');
        c.restore();

        // Bottom crisp IndieWire headline receipt strip
        const pStrip = SNAP_EASE(seg(t, 0.22, 0.65));
        const stripY = 408;
        c.save();
        c.globalAlpha = pStrip;
        drawZoomHighlight(
          c, iwOscarHead,
          { x: 52, y: stripY, w: 976, h: 78 },
          [136, 466, 2140, 178],
          [138, 466, 2030, 172],
          seg(t, rejectCue - 0.15, anim0Cue + 0.1),
          [
            { rect: [1677, 475, 365, 86], p: seg(t, rejectCue - 0.10, rejectCue + 0.25), color: VERM },
            { rect: [844, 567, 941, 68], p: seg(t, anim0Cue - 0.12, anim0Cue + 0.18), color: VERM },
          ],
          WHITE,
        );
        strokeSharp(c, 52, stripY, 976, 78, WHITE, 2);
        c.restore();
      },
    },

    // =========================================================================
    // S02_title (5.31 -> 10.89) | BEIGE #E6D3B5 | Real theatrical poster + 100% AI meter
    // =========================================================================
    {
      id: 'S02_title',
      at: 5.31,
      cam: move(1.0, 1.04),
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, BEIGE);
        shutterWipe16x9(c, seg(t, 5.31, 5.56), DARK);
        drawCrossMarks(c, [[52, 32], [1028, 32], [52, 488], [1028, 488]], 8, 'rgba(17,17,16,0.22)', 1.5);

        // Left 27%: REAL theatrical release poster from Wikipedia infobox
        const pPoster = SNAP_EASE(seg(t, 5.36, godsCue + 0.15));
        const px = 56, py = 44, pw = 294, ph = 436;
        fill(c, px + 8, py + 8, pw, ph, DARK);
        fill(c, px, py, pw, ph, DARK);
        c.save();
        c.globalAlpha = 0.35 + 0.65 * pPoster;
        drawCoverCrop(c, wikiPoster, { x: px + 4, y: py + 4, w: pw - 8, h: ph - 8 }, [1472, 500, 500, 742], 1.0 + 0.04 * seg(t, 5.31, 10.89));
        c.restore();
        strokeSharp(c, px, py, pw, ph, DARK, 3);

        // Right 59%: Title masthead + 100% AI VISUALS meter vs HUMAN VOICE/SCORE rail
        sourceTag(c, { text: 'SRC: WIKIPEDIA POSTER', x: 766, y: 36, h: 30, tone: 'bw', size: 12 });

        const pTitle = SNAP_EASE(seg(t, godsCue - 0.12, godsCue + 0.25));
        c.save();
        c.globalAlpha = 0.3 + 0.7 * clamp(pTitle * 1.4);
        fitText(c, 'OFFICIAL THEATRICAL RELEASE', 392, 56, 355, `700 15px ${FONT.mono}`, COBALT, 'left', 'middle');
        fitText(c, 'GODS DON’T', 392, 118, 632, `900 72px ${FONT.display}`, DARK, 'left', 'middle');
        fitText(c, 'GIVE GIFTS', 392, 188, 632, `900 72px ${FONT.display}`, DARK, 'left', 'middle');
        c.restore();

        fill(c, 392, 226, 632, 3, DARK);

        // 100% AI VISUALS meter card
        const pMeter = SNAP_EASE(seg(t, pct100Cue - 0.16, pct100Cue + 0.56));
        fill(c, 392, 248, 632, 128, WHITE);
        strokeSharp(c, 392, 248, 632, 128, DARK, 2.5);

        const pctVal = Math.round(100 * pMeter);
        fitText(c, 'VISUAL FRAMES (GENERATIVE AI)', 416, 282, 430, `700 15px ${FONT.mono}`, DARK, 'left', 'middle');
        fitText(c, `${pctVal}%`, 1000, 284, 150, `900 50px ${FONT.display}`, COBALT, 'right', 'middle');

        fill(c, 416, 324, 584, 30, '#E7E4DC');
        strokeSharp(c, 416, 324, 584, 30, DARK, 2);
        fill(c, 418, 326, 580 * pMeter, 26, COBALT);
        for (const f of [0.25, 0.5, 0.75]) {
          fill(c, 416 + 584 * f, 324, 2, 30, 'rgba(17,17,16,0.35)');
        }

        // Contrast bar beneath: human voice + score still present
        const pFoot = SNAP_EASE(seg(t, firstCue - 0.10, visCue + 0.10));
        c.save();
        c.globalAlpha = 0.35 + 0.65 * pFoot;
        fill(c, 392, 394, 632, 86, DARK);
        fitText(c, 'AUDIO / SCRIPT / VOICES', 416, 424, 330, `700 15px ${FONT.mono}`, BEIGE, 'left', 'middle');
        fitText(c, 'HUMAN-MADE', 1000, 438, 250, `900 32px ${FONT.display}`, WHITE, 'right', 'middle');
        fitText(c, 'FIRST U.S. THEATRICAL FEATURE · ALL-AI VISUALS', 416, 456, 380, `600 12px ${FONT.mono}`, 'rgba(255,255,255,0.68)', 'left', 'middle');
        c.restore();
      },
    },

    // =========================================================================
    // S03_creator (10.89 -> 18.14) | WHITE #FFFFFF | Dual primary sources: Wikipedia → The Numbers
    // =========================================================================
    {
      id: 'S03_creator',
      at: 10.89,
      cam: move(1.0, 1.045),
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, WHITE);
        shutterWipe16x9(c, seg(t, 10.89, 11.14), BEIGE);

        const isPhaseB = t >= runsCue - 0.14; // 14.74s switch to The Numbers

        fill(c, 52, 26, 976, 3, DARK);
        fill(c, 52, 36, 12, 26, COBALT);
        fitText(
          c,
          isPhaseB ? 'THEATRICAL SCHEDULE & RUNTIME' : 'DIRECTOR  ·  CREATOR  ·  STUDIO',
          74, 49, 600,
          `700 17px ${FONT.mono}`,
          DARK, 'left', 'middle',
        );
        sourceTag(c, {
          text: isPhaseB ? 'SRC: THE-NUMBERS.COM' : 'SRC: WIKIPEDIA',
          x: isPhaseB ? 788 : 842,
          y: 34,
          h: 30,
          tone: 'beige',
          size: 12,
        });
        strokeSharp(c, isPhaseB ? 788 : 842, 34, isPhaseB ? 240 : 186, 30, DARK, 1.5);

        const box = { x: 52, y: 78, w: 976, h: 298 };
        if (!isPhaseB) {
          drawZoomHighlight(
            c, wikiLead,
            box,
            [500, 395, 920, 440],
            [508, 405, 895, 330],
            seg(t, zackCue - 0.15, fableCue + 0.15),
            [
              { rect: [694, 483, 183, 25], p: seg(t, zackCue - 0.08, zackCue + 0.25), color: COBALT },
              { rect: [925, 483, 197, 29], p: seg(t, goblinCue - 0.08, goblinCue + 0.25), color: COBALT },
              { rect: [531, 639, 181, 28], p: seg(t, fableCue - 0.08, fableCue + 0.25), color: COBALT },
            ],
            WHITE,
          );
        } else {
          drawZoomHighlight(
            c, theNumbers,
            box,
            [100, 440, 1420, 340],
            [110, 465, 1180, 290],
            seg(t, m107Cue - 0.1, d22Cue + 0.1),
            [
              { rect: [563, 706, 152, 24], p: seg(t, m107Cue - 0.08, m107Cue + 0.22), color: COBALT, box: true },
              { rect: [561, 521, 243, 28], p: seg(t, janCue - 0.08, d22Cue + 0.12), color: VERM, box: true },
            ],
            WHITE,
          );
        }
        strokeSharp(c, box.x, box.y, box.w, box.h, DARK, 2.5);

        if (t >= runsCue - 0.14 && t <= runsCue + 0.10) {
          shutterWipe16x9(c, seg(t, runsCue - 0.14, runsCue + 0.10), COBALT);
        }

        // Bottom 3-column fact strip
        const cols = [
          { label: 'DIRECTOR', val: 'ZACK LONDON', sub: '“GOSSIP GOBLIN”', active: t >= zackCue - 0.08, accent: false },
          { label: 'STUDIO', val: 'FABLE STUDIO', sub: 'AI FEATURE UNIT', active: t >= fableCue - 0.08, accent: false },
          { label: 'WIDE RELEASE', val: isPhaseB ? '107 MIN · JAN 22' : 'LOADING DATA', sub: 'LIMITED LA: DEC 4', active: isPhaseB && t >= m107Cue - 0.08, accent: isPhaseB },
        ];
        cols.forEach((item, i) => {
          const cx = 52 + i * 332;
          const cw = 312;
          const cy = 396;
          const ch = 84;
          const isHot = item.accent && item.active;
          fill(c, cx, cy, cw, ch, isHot ? VERM : (item.active ? BEIGE : '#F4F3EE'));
          strokeSharp(c, cx, cy, cw, ch, DARK, 2);
          fitText(c, item.label, cx + 16, cy + 20, cw - 32, `700 12px ${FONT.mono}`, isHot ? BEIGE : COBALT, 'left', 'middle');
          fitText(c, item.val, cx + 16, cy + 48, cw - 32, `900 28px ${FONT.display}`, isHot ? WHITE : DARK, 'left', 'middle');
          fitText(c, item.sub, cx + 16, cy + 72, cw - 32, `700 12px ${FONT.mono}`, isHot ? 'rgba(255,255,255,0.88)' : 'rgba(17,17,16,0.62)', 'left', 'middle');
        });
      },
    },

    // =========================================================================
    // S04_twist (18.14 -> 20.96) | DARK #111110 | OPEN KINETIC TYPE (captionOwner: 'motion')
    // =========================================================================
    {
      id: 'S04_twist',
      at: 18.14,
      cam: move(1.0, 1.06),
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'motion',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, DARK);
        shutterWipe16x9(c, seg(t, 18.14, 18.34), WHITE);

        drawCrossMarks(c, [[64, 52], [1016, 52], [64, 554], [1016, 554]], 12, 'rgba(255,255,255,0.22)', 2);
        fill(c, 64, 72, 160, 4, VERM);
        fitText(c, 'BUT HERE’S THE TWIST.', 64, 138, 952, `900 66px ${FONT.display}`, BEIGE, 'left', 'middle');

        const pLine = SNAP_EASE(seg(t, wasntCue - 0.14, promptCue - 0.18));
        const pStrike = SNAP_EASE(seg(t, wasntCue + 0.08, promptCue + 0.05));

        c.save();
        c.globalAlpha = 0.15 + 0.85 * clamp(pLine * 1.4);
        fitText(c, 'IT WASN’T', 540, 260, 920, `800 44px ${FONT.mono}`, WHITE, 'center', 'middle');
        fitText(c, 'ONE GUY TYPING', 540, 348, 920, `900 94px ${FONT.display}`, WHITE, 'center', 'middle');
        fitText(c, 'A PROMPT.', 540, 446, 920, `900 94px ${FONT.display}`, WHITE, 'center', 'middle');
        c.restore();

        // Sharp Vermilion diagonal strike across "ONE GUY TYPING A PROMPT."
        if (pStrike > 0.01) {
          c.save();
          c.strokeStyle = VERM;
          c.lineWidth = 15;
          c.lineCap = 'butt';
          c.beginPath();
          const x1 = 152, y1 = 486;
          const x2 = 928, y2 = 304;
          c.moveTo(x1, y1);
          c.lineTo(lerp(x1, x2, pStrike), lerp(y1, y2, pStrike));
          c.stroke();
          c.restore();
        }
      },
    },

    // =========================================================================
    // S05_humans (20.96 -> 25.78) | BEIGE #E6D3B5 | 35-human dot matrix + 10 MO rail + IndieWire proof
    // =========================================================================
    {
      id: 'S05_humans',
      at: 20.96,
      cam: move(1.0, 1.04),
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, BEIGE);
        shutterWipe16x9(c, seg(t, 20.96, 21.18), DARK);

        fill(c, 52, 26, 976, 3, DARK);
        fitText(c, 'REAL PRODUCTION FOOTPRINT', 52, 48, 520, `700 17px ${FONT.mono}`, DARK, 'left', 'middle');
        sourceTag(c, { text: 'SRC: INDIEWIRE (30–35 CREW)', x: 740, y: 34, h: 30, tone: 'bw', size: 12 });

        // Left Top: 35-square Cobalt human-crew matrix lighting on "30"
        const matBox = { x: 52, y: 74, w: 626, h: 170 };
        fill(c, matBox.x, matBox.y, matBox.w, matBox.h, WHITE);
        strokeSharp(c, matBox.x, matBox.y, matBox.w, matBox.h, DARK, 2.5);

        const pCrew = seg(t, n30Cue - 0.12, n30Cue + 0.85);
        const litCount = Math.round(clamp(pCrew, 0, 1) * 35);
        const colsN = 12, cellW = 28, cellH = 26, gapX = 9, gapY = 9;
        for (let i = 0; i < 35; i++) {
          const row = Math.floor(i / colsN);
          const col = i % colsN;
          const bx = matBox.x + 22 + col * (cellW + gapX);
          const by = matBox.y + 48 + row * (cellH + gapY);
          const isLit = i < litCount;
          fill(c, bx, by, cellW, cellH, isLit ? (i < 12 ? COBALT : DARK) : '#E8E4DA');
          if (isLit) strokeSharp(c, bx, by, cellW, cellH, DARK, 1);
        }
        fitText(c, 'VOICE · COMPOSERS · FOLEY · EDITORS', matBox.x + 22, matBox.y + 24, 420, `700 13px ${FONT.mono}`, COBALT, 'left', 'middle');
        fitText(c, `${Math.max(0, litCount)}+`, matBox.x + 598, matBox.y + 84, 130, `900 58px ${FONT.display}`, COBALT, 'right', 'middle');
        fitText(c, 'HUMANS', matBox.x + 598, matBox.y + 132, 130, `700 16px ${FONT.mono}`, DARK, 'right', 'middle');

        // Right Top: 10 MONTHS duration block
        const moBox = { x: 698, y: 74, w: 330, h: 170 };
        const pMo = SNAP_EASE(seg(t, m10Cue - 0.55, m10Cue + 0.18));
        fill(c, moBox.x, moBox.y, moBox.w, moBox.h, DARK);
        strokeSharp(c, moBox.x, moBox.y, moBox.w, moBox.h, DARK, 2.5);
        fitText(c, 'TIMELINE (PRODUCTION)', moBox.x + 20, moBox.y + 26, 290, `700 13px ${FONT.mono}`, BEIGE, 'left', 'middle');
        fitText(c, '10 MO', moBox.x + 20, moBox.y + 86, 290, `900 68px ${FONT.display}`, WHITE, 'left', 'middle');
        const litMo = Math.round(clamp(pMo, 0, 1) * 10);
        for (let m = 0; m < 10; m++) {
          fill(c, moBox.x + 20 + m * 29, moBox.y + 134, 24, 16, m < litMo ? VERM : 'rgba(255,255,255,0.18)');
        }

        // Bottom: REAL IndieWire crew paragraph (no "years" highlighted, clean bottom margin!)
        const ssBox = { x: 52, y: 262, w: 976, h: 222 };
        drawZoomHighlight(
          c, iwCrew,
          ssBox,
          [260, 535, 1340, 365],
          [295, 540, 1280, 365],
          seg(t, n30Cue - 0.1, compCue + 0.15),
          [
            { rect: [650, 621, 205, 33], p: seg(t, n30Cue - 0.10, n30Cue + 0.25), color: COBALT },
            { rect: [1012, 621, 212, 35], p: seg(t, n30Cue - 0.04, n30Cue + 0.30), color: COBALT, box: true },
            { rect: [1113, 743, 157, 25], p: seg(t, compCue - 0.08, compCue + 0.25), color: COBALT },
            { rect: [1332, 733, 173, 35], p: seg(t, editCue - 0.10, editCue + 0.25), color: COBALT },
            { rect: [368, 790, 192, 32], p: seg(t, voiceCue - 0.10, voiceCue + 0.25), color: COBALT },
          ],
          WHITE,
        );
        strokeSharp(c, ssBox.x, ssBox.y, ssBox.w, ssBox.h, DARK, 2.5);
      },
    },

    // =========================================================================
    // S06_critics (25.78 -> 30.29) | WHITE #FFFFFF | IndieWire review masthead → body quote
    // =========================================================================
    {
      id: 'S06_critics',
      at: 25.78,
      cam: move(1.0, 1.045),
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, WHITE);
        shutterWipe16x9(c, seg(t, 25.78, 26.00), BEIGE);

        const isQuote = t >= iwCue - 0.15; // 27.69s switch from masthead to quote!

        fill(c, 52, 26, 976, 3, DARK);
        fill(c, 52, 36, 12, 26, VERM);
        fitText(c, isQuote ? 'CRITICAL CONSENSUS  ·  VERBATIM PULL-QUOTE' : 'CRITICAL RECEPTION  ·  DEC 10, 2026', 74, 49, 640, `700 17px ${FONT.mono}`, DARK, 'left', 'middle');
        sourceTag(c, { text: 'SRC: INDIEWIRE REVIEW', x: 790, y: 34, h: 30, tone: 'bw', size: 12 });

        if (!isQuote) {
          // Clean unclipped headline strip on top + real cyborg movie still below (zero right sidebar!)
          drawZoomHighlight(
            c, iwRevHead,
            { x: 52, y: 78, w: 622, h: 126 },
            [130, 455, 2245, 345],
            [130, 462, 2240, 328],
            seg(t, 25.78, 27.6),
            [],
            WHITE,
          );
          strokeSharp(c, 52, 78, 622, 126, DARK, 2.5);
          drawCoverCrop(
            c, iwRevHead,
            { x: 52, y: 216, w: 622, h: 260 },
            [144, 1086, 1574, 354],
            1.02 + 0.05 * seg(t, 25.78, 27.6),
          );
          strokeSharp(c, 52, 216, 622, 260, DARK, 2.5);

          const pSlam = SNAP_EASE(seg(t, toreCue - 0.12, toreCue + 0.25));
          fill(c, 694, 78, 334, 398, DARK);
          strokeSharp(c, 694, 78, 334, 398, DARK, 2.5);
          fitText(c, 'REVIEW DESK', 718, 122, 286, `700 15px ${FONT.mono}`, BEIGE, 'left', 'middle');
          drawClippedSlab(c, 718, 164, 286, 108, pSlam, VERM, 'TORE IT', `900 54px ${FONT.display}`, WHITE, WHITE, 2);
          drawClippedSlab(c, 718, 286, 286, 108, seg(t, toreCue - 0.02, toreCue + 0.35), VERM, 'APART.', `900 54px ${FONT.display}`, WHITE, WHITE, 2);
          fitText(c, 'BY J. KIM MURPHY · INDIEWIRE', 718, 434, 286, `600 13px ${FONT.mono}`, 'rgba(255,255,255,0.68)', 'left', 'middle');
        } else {
          const qBox = { x: 52, y: 78, w: 976, h: 274 };
          drawZoomHighlight(
            c, iwRevQuote,
            qBox,
            [270, 440, 1340, 470],
            [270, 620, 1320, 260],
            seg(t, amatCue - 0.2, toldCue + 0.05),
            [
              { rect: [366, 789, 473, 35], p: seg(t, amatCue - 0.12, toldCue - 0.1), color: VERM, box: true },
              { rect: [1113, 783, 200, 42], p: seg(t, toldCue - 0.35, toldCue + 0.12), color: VERM },
            ],
            WHITE,
          );
          strokeSharp(c, qBox.x, qBox.y, qBox.w, qBox.h, DARK, 2.5);

          if (t >= iwCue - 0.15 && t <= iwCue + 0.08) {
            shutterWipe16x9(c, seg(t, iwCue - 0.15, iwCue + 0.08), VERM);
          }

          const pQ = SNAP_EASE(seg(t, amatCue - 0.12, amatCue + 0.22));
          fill(c, 52, 372, 976, 108, DARK);
          fill(c, 52, 372, 10, 108, VERM);
          c.save();
          c.globalAlpha = 0.25 + 0.75 * clamp(pQ * 1.4);
          fitText(c, '“AMATEURISH AND TEDIOUSLY TOLD”', 84, 414, 916, `900 44px ${FONT.display}`, WHITE, 'left', 'middle');
          fitText(c, '— INDIEWIRE FILM REVIEW  ·  DECEMBER 10, 2026', 84, 456, 916, `700 15px ${FONT.mono}`, BEIGE, 'left', 'middle');
          c.restore();
        }
      },
    },

    // =========================================================================
    // S07_academy (30.29 -> 35.83) | DARK #111110 | Verbatim Oscar rule + Eligibility Gate
    // =========================================================================
    {
      id: 'S07_academy',
      at: 30.29,
      cam: move(1.0, 1.04),
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, DARK);
        shutterWipe16x9(c, seg(t, 30.29, 30.52), WHITE);

        fill(c, 52, 26, 976, 2, 'rgba(255,255,255,0.22)');
        fill(c, 52, 36, 12, 24, VERM);
        fitText(c, 'ACADEMY ANIMATION BRANCH RULING', 74, 48, 600, `700 17px ${FONT.mono}`, WHITE, 'left', 'middle');
        sourceTag(c, { text: 'SRC: INDIEWIRE (RULE)', x: 800, y: 34, h: 30, tone: 'bw', size: 12 });
        strokeSharp(c, 800, 34, 228, 30, BEIGE, 1.5);

        const rBox = { x: 52, y: 74, w: 976, h: 248 };
        drawZoomHighlight(
          c, iwOscarQuote,
          rBox,
          [260, 265, 1340, 405],
          [285, 420, 1280, 232],
          seg(t, moveCue - 0.15, meansCue + 0.1),
          [
            { rect: [323, 503, 215, 35], p: seg(t, featCue - 0.05, moveCue + 0.1), color: COBALT },
            { rect: [1183, 503, 351, 35], p: seg(t, byCue - 0.10, meansCue + 0.12), color: VERM, box: true },
          ],
          WHITE,
        );
        strokeSharp(c, rBox.x, rBox.y, rBox.w, rBox.h, WHITE, 2.5);

        const gy = 344, gh = 136;
        fill(c, 52, gy, 304, gh, '#1C1C1A');
        strokeSharp(c, 52, gy, 304, gh, 'rgba(255,255,255,0.28)', 2);
        fitText(c, 'OSCAR REQUIREMENT', 74, gy + 28, 260, `700 13px ${FONT.mono}`, BEIGE, 'left', 'middle');
        fitText(c, '≥ 75%', 74, gy + 74, 260, `900 46px ${FONT.display}`, COBALT, 'left', 'middle');
        fitText(c, 'HUMAN-MADE MOVEMENT', 74, gy + 114, 260, `700 13px ${FONT.mono}`, WHITE, 'left', 'middle');

        fill(c, 376, gy + 66, 36, 4, 'rgba(255,255,255,0.45)');
        fill(c, 400, gy + 54, 4, 28, VERM);

        fill(c, 430, gy, 274, gh, '#1C1C1A');
        strokeSharp(c, 430, gy, 274, gh, 'rgba(255,255,255,0.28)', 2);
        fitText(c, 'FILM VISUALS', 452, gy + 28, 230, `700 13px ${FONT.mono}`, BEIGE, 'left', 'middle');
        fitText(c, '100% AI', 452, gy + 74, 230, `900 44px ${FONT.display}`, WHITE, 'left', 'middle');
        fitText(c, 'GENERATIVE VIDEO', 452, gy + 114, 230, `700 13px ${FONT.mono}`, 'rgba(255,255,255,0.68)', 'left', 'middle');

        const pInel = SNAP_EASE(seg(t, acadCue, inelCue + 0.25));
        drawClippedSlab(
          c, 724, gy, 304, gh,
          pInel,
          VERM,
          'INELIGIBLE',
          `900 46px ${FONT.display}`,
          WHITE,
          WHITE,
          3,
        );
      },
    },

    // =========================================================================
    // S08_appeal (35.83 -> 37.60) | WHITE #FFFFFF | Real IndieWire appeal precedent punch
    // =========================================================================
    {
      id: 'S08_appeal',
      at: 35.83,
      cam: move(1.0, 1.065),
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, WHITE);
        shutterWipe16x9(c, seg(t, 35.83, 36.02), DARK);

        fill(c, 52, 28, 976, 3, DARK);
        fitText(c, 'NEXT STEP  ·  FABLE STUDIO & ZACK LONDON', 52, 49, 660, `700 17px ${FONT.mono}`, DARK, 'left', 'middle');
        sourceTag(c, { text: 'SRC: INDIEWIRE', x: 850, y: 34, h: 30, tone: 'beige', size: 12 });
        strokeSharp(c, 850, 34, 178, 30, DARK, 1.5);

        const aBox = { x: 52, y: 80, w: 976, h: 256 };
        drawZoomHighlight(
          c, iwAppeal,
          aBox,
          [260, 1158, 1340, 178],
          [270, 1162, 1280, 172],
          seg(t, 35.90, appealCue),
          [
            { rect: [865, 1285, 601, 35], p: seg(t, 36.05, appealCue + 0.12), color: COBALT, box: true },
          ],
          WHITE,
        );
        strokeSharp(c, aBox.x, aBox.y, aBox.w, aBox.h, DARK, 2.5);

        const pApp = SNAP_EASE(seg(t, 36.12, appealCue + 0.18));
        drawClippedSlab(
          c, 52, 362, 560, 114,
          pApp,
          COBALT,
          'APPEALING DECISION',
          `900 44px ${FONT.display}`,
          WHITE,
          DARK,
          3,
        );
        fill(c, 632, 362, 396, 114, BEIGE);
        strokeSharp(c, 632, 362, 396, 114, DARK, 2.5);
        fitText(c, 'PRECEDENT CITED', 654, 390, 350, `700 13px ${FONT.mono}`, COBALT, 'left', 'middle');
        fitText(c, 'APOLLO 10 1/2', 654, 428, 350, `900 36px ${FONT.display}`, DARK, 'left', 'middle');
        fitText(c, 'REVERSED ON APPEAL', 654, 458, 350, `700 12px ${FONT.mono}`, DARK, 'left', 'middle');
      },
    },

    // =========================================================================
    // S09_closer (37.60 -> 42.59) | BEIGE #E6D3B5 | OPEN KINETIC SPLIT-VERDICT (captionOwner: 'motion')
    // Strictly clipped slab text — ZERO white-on-beige pre-slam ghosting!
    // =========================================================================
    {
      id: 'S09_closer',
      at: 37.60,
      cam: move(1.0, 1.045),
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      captionOwner: 'motion',
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, BEIGE);
        shutterWipe16x9(c, seg(t, 37.60, 37.82), WHITE);
        drawCrossMarks(c, [[60, 44], [1020, 44], [60, 562], [1020, 562]], 10, 'rgba(17,17,16,0.22)', 2);

        fitText(c, 'THE VERDICT QUESTION', 540, 72, 600, `700 18px ${FONT.mono}`, DARK, 'center', 'middle');
        fill(c, 450, 92, 180, 3, DARK);

        const pFut = SNAP_EASE(seg(t, futureCue - 0.16, cinemaCue + 0.18));
        drawClippedSlab(
          c, 72, 128, 936, 134,
          pFut,
          COBALT,
          'FUTURE OF CINEMA?',
          `900 72px ${FONT.display}`,
          WHITE,
          DARK,
          3,
        );

        const pVs = SNAP_EASE(seg(t, cinemaCue + 0.12, expCue - 0.15));
        c.save();
        c.globalAlpha = pVs;
        fill(c, 72, 294, 412, 3, DARK);
        fill(c, 596, 294, 412, 3, DARK);
        fill(c, 496, 274, 88, 44, DARK);
        fitText(c, 'OR', 540, 296, 70, `900 22px ${FONT.mono}`, BEIGE, 'center', 'middle');
        c.restore();

        const pDemo = SNAP_EASE(seg(t, expCue - 0.18, demoCue + 0.15));
        drawClippedSlab(
          c, 72, 332, 936, 144,
          pDemo,
          VERM,
          'EXPENSIVE TECH DEMO?',
          `900 66px ${FONT.display}`,
          WHITE,
          DARK,
          3,
        );

        fitText(
          c,
          'GODS DON’T GIVE GIFTS  ·  107 MIN  ·  JAN 22, 2027  ·  INDIEWIRE & THE NUMBERS',
          540, 526, 936,
          `700 17px ${FONT.mono}`,
          DARK, 'center', 'middle',
        );
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: theaterCue - 0.06, type: 'data_ping', gain: 0.66 },
    { t: rejectCue - 0.08, type: 'slam_stamp', gain: 0.82 },
    { t: 5.31, type: 'wipe_clean', gain: 0.72 },
    { t: godsCue - 0.06, type: 'shutter_snap', gain: 0.70 },
    { t: pct100Cue - 0.08, type: 'terminal_lock', gain: 0.74 },
    { t: 10.89, type: 'wipe_clean', gain: 0.72 },
    { t: zackCue - 0.06, type: 'cursor_click', gain: 0.62 },
    { t: fableCue - 0.06, type: 'cursor_click', gain: 0.62 },
    { t: runsCue - 0.12, type: 'paper_slide', gain: 0.68 },
    { t: m107Cue - 0.06, type: 'data_ping', gain: 0.70 },
    { t: janCue - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: 18.14, type: 'sub_drop', gain: 0.80 },
    { t: wasntCue + 0.06, type: 'strike_slash', gain: 0.82 },
    { t: 20.96, type: 'wipe_clean', gain: 0.72 },
    { t: n30Cue - 0.08, type: 'data_ping', gain: 0.72 },
    { t: compCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: editCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: m10Cue - 0.08, type: 'terminal_lock', gain: 0.72 },
    { t: 25.78, type: 'wipe_clean', gain: 0.72 },
    { t: toreCue - 0.08, type: 'slam_stamp', gain: 0.78 },
    { t: iwCue - 0.12, type: 'paper_slide', gain: 0.70 },
    { t: amatCue - 0.08, type: 'hit_verdict', gain: 0.76 },
    { t: 30.29, type: 'sub_drop', gain: 0.78 },
    { t: inelCue - 0.08, type: 'slam_stamp', gain: 0.82 },
    { t: byCue - 0.08, type: 'scan_sweep', gain: 0.66 },
    { t: 35.83, type: 'wipe_clean', gain: 0.72 },
    { t: appealCue - 0.08, type: 'data_ping', gain: 0.72 },
    { t: 37.60, type: 'sub_drop', gain: 0.78 },
    { t: futureCue - 0.12, type: 'thump_editorial', gain: 0.74 },
    { t: expCue - 0.12, type: 'hit_verdict', gain: 0.84 },
  ];

  // Tight, high-contrast qualityCues (0.35 <= by - at <= 1.05) on exact snapping elements!
  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_rejected_slab', at: oscar0Cue - 0.10, by: rejectCue + 0.18, bounds: [642, Y0 + 212, 386, 98] },
    { id: 's02_100pct_meter', at: pct100Cue - 0.16, by: pct100Cue + 0.56, bounds: [416, Y0 + 324, 584, 30] },
    { id: 's03_the_numbers', at: m107Cue - 0.12, by: m107Cue + 0.65, bounds: [716, Y0 + 396, 312, 84] },
    { id: 's04_prompt_strike', at: wasntCue + 0.04, by: promptCue + 0.08, bounds: [145, Y0 + 296, 790, 194] },
    { id: 's05_crew_matrix', at: n30Cue - 0.12, by: n30Cue + 0.82, bounds: [52, Y0 + 74, 626, 170] },
    { id: 's06_tore_apart', at: toreCue - 0.12, by: toreCue + 0.35, bounds: [718, Y0 + 164, 286, 230] },
    { id: 's07_ineligible_slab', at: acadCue, by: inelCue + 0.28, bounds: [724, Y0 + 344, 304, 136] },
    { id: 's08_appeal_slab', at: 36.12, by: appealCue + 0.20, bounds: [52, Y0 + 362, 560, 114] },
    { id: 's09_demo_slab', at: expCue - 0.18, by: demoCue + 0.18, bounds: [72, Y0 + 332, 936, 144] },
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
