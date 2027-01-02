// DEXON | OpenAI openai/math (Family 390) — Gravitational Waves & Cosmic Censorship
// Full-bleed 9:16 (dexon-vertical-v1, 1080x1920, ZERO black bars, 0px sharp corners, 0 AI B-roll).
// Voiceover: ElevenLabs Habib (1.30x pitch-preserved, "Next: Grok 5 Beta." cut, 2 dramatic pauses = 35.867s, 98 words).
// Implements Neon Visual Hook 05 (animated!) + Visual 02 / 03 / 04 + Stitch 13228698327301296925 + Reel-2 kit.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, accentOn, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera, VERTICAL_SAFE } from '../core/dexon-news.js';
import {
  SNAP_EASE,
  SHUTTER_EASE,
  shutterWipe,
  registrationTicks,
  clippedSlabReveal,
  strikeSlash,
  rollLockCounter,
  polarityCut,
  blueprintGrid,
  accentFlashWord,
  cropMarqueeZoom,
  pauseBarsOverlay,
  orthogonalSignalRoute,
} from '../core/dexon-motion.js';
import {
  ssZoomFrame,
  evidenceStamp,
  pressQuoteCard,
  pushToNextBar,
} from '../core/dexon-widgets.js';
import { seg, clamp, lerp } from '../core/math.js';

const W = 1080;
const H = 1920;
const DARK = PAL.bg;
const WHITE = PAL.white;
const BEIGE = PAL.beige;
const COBALT = PAL.cobalt;
const VERM = PAL.vermilion;
const COBALT_DARK = accentOn('cobalt', 'dark');     // #6B9BFF (6.98:1)
const COBALT_BEIGE = accentOn('cobalt', 'beige');   // #1443C4 (5.46:1)
const VERM_DARK = accentOn('vermilion', 'dark');    // #FF644D (6.46:1)
const VERM_WHITE = accentOn('vermilion', 'white');  // #C92A15 (5.49:1)

const SX = VERTICAL_SAFE.x;       // 48
const SW = VERTICAL_SAFE.w;       // 902 (right edge 950 clears Shorts buttons!)
const CX = VERTICAL_SAFE.capX;    // 495

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1)));

function drawKeyedCard(ctx, x, y, w, h, bg, border = DARK, lw = 2) {
  fill(ctx, x, y, w, h, bg);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(x + lw / 2, y + lw / 2, Math.max(0, w - lw), Math.max(0, h - lw));
}

function drawTallHeader(ctx, { left, right = '', dark = true, y = 232, tone = 'cobalt' }) {
  const barCol = accentOn(tone, dark ? 'dark' : 'white');
  fill(ctx, SX, y, 6, 30, barCol);
  fitText(ctx, left.toUpperCase(), SX + 18, y + 16, SW * 0.68, `700 20px ${FONT.mono}`, dark ? WHITE : DARK, 'left', 'middle');
  if (right) {
    fitText(ctx, right.toUpperCase(), SX + SW, y + 16, SW * 0.34, `700 17px ${FONT.mono}`, dark ? PAL.inkSoft : PAL.border, 'right', 'middle');
  }
}

// Neon Visual 05: Animated Cobalt gravitational-wave polar blueprint + cracking black event-horizon ring!
function drawGravityWaveBlueprint(ctx, cx, cy, t, crackP, pulsePhase, opts = {}) {
  const maxR = opts.maxR ?? 560;
  const ringR = opts.ringR ?? 168;
  const darkBg = Boolean(opts.dark);
  const gridCol = darkBg ? COBALT_DARK : COBALT;
  const ringCol = darkBg ? WHITE : DARK;

  ctx.save();
  // Concentric spacetime wave rings (subtle inward contraction!)
  ctx.strokeStyle = gridCol;
  ctx.globalAlpha = darkBg ? 0.38 : 0.45;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 7; i++) {
    const phaseShift = ((pulsePhase * 0.55) % 1) * 58;
    const r = Math.max(ringR + 18, maxR - i * 62 - phaseShift * 0.55);
    if (r < ringR + 16 || r > maxR + 60) continue;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 16 radial focusing vectors with inward arrowheads
  ctx.globalAlpha = darkBg ? 0.62 : 0.72;
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI * 2) / 16;
    const outer = maxR + 40;
    const inner = ringR + 28;
    ctx.lineWidth = k % 4 === 0 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.stroke();

    // Animated inward arrow chevron
    const travel = ((pulsePhase + k * 0.13) % 1);
    const ar = lerp(outer - 30, inner + 16, travel);
    const ax = cx + Math.cos(a) * ar;
    const ay = cy + Math.sin(a) * ar;
    const ux = -Math.cos(a);
    const uy = -Math.sin(a);
    const nx = -uy;
    const ny = ux;
    ctx.beginPath();
    ctx.moveTo(ax - ux * 16 + nx * 9, ay - uy * 16 + ny * 9);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax - ux * 16 - nx * 9, ay - uy * 16 - ny * 9);
    ctx.stroke();
  }

  // Corner surveyor crosshairs
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2;
  [[cx - 320, cy - 420], [cx + 300, cy - 400], [cx + 320, cy + 430]].forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(hx, hy, 14, 0, Math.PI * 2);
    ctx.moveTo(hx - 24, hy); ctx.lineTo(hx + 24, hy);
    ctx.moveTo(hx, hy - 24); ctx.lineTo(hx, hy + 24);
    ctx.stroke();
  });

  // Heavy Event-Horizon Ring fracturing into two arcs!
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ringCol;
  ctx.lineWidth = 28;
  ctx.lineCap = 'butt';
  const splitGap = 0.12 + 0.36 * SNAP_EASE(crackP);
  // Left-top arc & right-bottom arc separating slightly as crack grows
  const shift = 10 * SNAP_EASE(crackP);
  ctx.beginPath();
  ctx.arc(cx - shift * 0.5, cy - shift * 0.3, ringR, Math.PI * 0.55 + splitGap, Math.PI * 1.92 - splitGap * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + shift * 0.5, cy + shift * 0.3, ringR, Math.PI * 1.92 + splitGap * 0.8, Math.PI * 2.55 - splitGap * 0.5);
  ctx.stroke();

  // Sharp lightning fracture jagged crack lines bursting across top-right & bottom-left
  if (crackP > 0.05) {
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 36, cy - ringR * 0.35);
    ctx.lineTo(cx + 88, cy - ringR * 0.72);
    ctx.lineTo(cx + 76, cy - ringR * 0.96);
    ctx.lineTo(cx + 148, cy - ringR * 1.24);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 28, cy + ringR * 0.40);
    ctx.lineTo(cx + 42, cy + ringR * 0.76);
    ctx.lineTo(cx + 26, cy + ringR * 1.02);
    ctx.lineTo(cx + 96, cy + ringR * 1.32);
    ctx.stroke();
  }
  ctx.restore();
}

bootEngine((get) => {
  const repoSS = get('S02_repo_390', 'ss-openai-math-repo.png');
  const md390SS = get('S02_repo_390', 'ss-openai-math-390.png');
  const scopeSS = get('S03_wave_focus', 'ss-openai-math-390-detail.png');
  const penrosePhoto = get('S04_penrose_split', 'photo-roger-penrose.jpg');
  const readmeSS = get('S06_raw_data', 'ss-openai-math-readme.png');
  const leanSS = get('S07_metric_clash', 'ss-openai-math-lean.png');

  // Exact Whisper-aligned cues (98 words, 35.867s)
  const brokeCue = wordCue('broke', 0, 1.04);
  const einsteinCue = wordCue('Einstein', 0, 1.26);
  const checkCue = wordCue('check', 0, 2.04);
  const uploadedCue = wordCue('uploaded', 0, 3.34);
  const decCue = wordCue('December', 1, 4.00);
  const fam390Cue = wordCue('390', 1, 5.92);
  const mathCue = wordCue('openai/math', 1, 6.52);
  const unrelCue = wordCue('unreleased', 1, 8.36);
  const wavesCue = wordCue('waves', 2, 10.96);
  const nakedCue = wordCue('naked', 2, 12.78);
  const horizCue = wordCue('horizon', 2, 14.40);
  const chalCue = wordCue('challenges', 3, 15.86);
  const penCue = wordCue("Penrose's", 3, 16.72);
  const conjCue = wordCue('Conjectures', 3, 17.86);
  const multCue = wordCue('multiple', 3, 19.94);
  const thenCue = wordCue('Then', 4, 21.36);
  const catchCue = wordCue('catch', 4, 21.86);
  const rawCue = wordCue('raw', 5, 23.32);
  const peerCue = wordCue('peer-reviewed', 5, 24.68);
  const f42Cue = wordCue('Forty-two', 6, 25.88);
  const leanCue = wordCue('Lean', 6, 27.80);
  const f390bCue = wordCue('390', 6, 29.87);
  const zeroCue = wordCue('zero', 7, 30.46);
  const physCue = wordCue('physicists', 7, 31.28);
  const treatCue = wordCue('Treat', 8, 33.38);
  const hypCue = wordCue('hypothesis', 8, 34.16);
  const brokenCue = wordCue('broken', 8, 35.20);

  const scenes = [
    // S01_hook (0.00 -> 3.78) | Neon Visual 05: Crisp Light-Mode White + Animated Cobalt Gravity Waves + Cracking Ring!
    {
      id: 'S01_hook',
      at: 0.0,
      end: 3.78,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, W, H, WHITE);
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: false, step: 64, alpha: 0.08 });

        // Live animated Cobalt gravitational-wave blueprint (fractures visibly on "broke Einstein"!)
        const crackP = seg(t, brokeCue - 0.15, einsteinCue + 0.35);
        drawGravityWaveBlueprint(c, 540, 820, t, 0.22 + crackP * 0.78, t * 0.9, {
          maxR: 590, ringR: 185, dark: false,
        });

        // Crisp top source tags (clear below Shorts chrome)
        sourceTag(c, { text: 'GITHUB · OPENAI / MATH · DEC 31', x: SX, y: 120, h: 44, maxW: 560, tone: 'bw', size: 18 });
        sourceTag(c, { text: 'FAMILY 390', x: SX + SW - 172, y: 120, h: 44, maxW: 172, tone: 'cobalt', size: 18 });

        // HERO BEIGE SLAB — 100% VISIBLE AT t = 0.000 s!
        const slabKick = 1.04 - 0.04 * SNAP_EASE(seg(t, 0.0, 0.16));
        c.save();
        c.translate(540, 790);
        c.scale(slabKick, slabKick);
        fill(c, -456 + 8, -76 + 8, 912, 152, DARK);
        fill(c, -456, -76, 912, 152, BEIGE);
        c.strokeStyle = DARK; c.lineWidth = 4;
        c.strokeRect(-454, -74, 908, 148);
        fitText(c, 'GRAVITY WAVES', 0, 4, 860, `900 100px ${FONT.display}`, DARK, 'center', 'middle');
        c.restore();

        // Black-boxed Vermilion "NO HORIZON" slab (100% visible Frame 0, pops slightly on "broke"!)
        const nhScale = t >= brokeCue && t < checkCue ? 1.0 + Math.exp(-Math.pow((t - brokeCue) * 10, 2)) * 0.06 : 1.0;
        c.save();
        c.translate(540, 932);
        c.scale(nhScale, nhScale);
        fill(c, -304 + 6, -50 + 6, 608, 100, DARK);
        fill(c, -304, -50, 608, 100, DARK);
        fitText(c, 'NO HORIZON', 0, 2, 560, `900 76px ${FONT.display}`, VERM_DARK, 'center', 'middle');
        c.restore();

        // Subtle bottom-left status + surveyor ruler (Neon Visual 05 anatomy!)
        fill(c, SX, 1288, SW, 2, DARK);
        fitText(c, 'WAVE FOCUSING MECHANISM', SX, 1320, 420, `700 18px ${FONT.mono}`, DARK, 'left', 'middle');
        for (let i = 0; i <= 10; i++) {
          const rx = SX + SW - 180 + i * 18;
          fill(c, rx, 1308, 2, i % 5 === 0 ? 22 : 12, COBALT);
        }

        // Top Cobalt progress strip
        fill(c, 0, 0, W, 6, 'rgba(17,17,16,0.12)');
        fill(c, 0, 0, Math.round(W * clamp(t / 3.78)), 6, COBALT);
      },
    },

    // S02_repo_390 (3.78 -> 9.70) | DARK | Real 2x github.com/openai/math + 390.md Evidence Stack!
    {
      id: 'S02_repo_390',
      at: 3.78,
      end: 9.70,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 3.78, 3.98),
          () => fill(c, 0, 0, W, H, WHITE),
          () => {
            fill(c, 0, 0, W, H, DARK);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.08 });
            drawTallHeader(c, { left: 'Primary Repo · Dec 31, 2026', right: '23.0K STARS', dark: true, y: 230, tone: 'cobalt' });

            // Top: real github.com/openai/math repo screenshot (PR #12 Dec 31 commit!)
            ssZoomFrame(c, repoSS, { x: SX, y: 288, w: SW, h: 404 }, {
              fullCrop: { x: 40, y: 340, w: 2480, h: 980 },
              zoomCrop: { x: 40, y: 495, w: 1860, h: 740 },
              progress: seg(t, decCue, mathCue + 0.35),
              source: 'GITHUB.COM/OPENAI/MATH',
              date: 'PR #12 · DEC 31',
              borderColor: WHITE,
              borderW: 2,
              ticks: true,
              tickColor: COBALT_DARK,
              highlights: [],
            });

            // Bottom: real 390.md screenshot (Failure of weak and strong cosmic censorship + 6 papers)
            const mdP = seg(t, fam390Cue - 0.3, unrelCue + 0.3);
            ssZoomFrame(c, md390SS, { x: SX, y: 734, w: SW, h: 492 }, {
              fullCrop: { x: 650, y: 350, w: 1880, h: 960 },
              zoomCrop: { x: 660, y: 540, w: 1860, h: 760 },
              progress: mdP * 0.72,
              source: 'MATH / LEAN / DOCS / 390.MD',
              date: '6 PAPERS',
              borderColor: t >= fam390Cue - 0.1 ? COBALT_DARK : PAL.border,
              borderW: 2,
              ticks: false,
              highlights: [],
            });

            // Crop marquee lock on 390.md card when spoken
            cropMarqueeZoom(c, { x: SX + 14, y: 770, w: SW - 28, h: 440 }, seg(t, fam390Cue - 0.18, fam390Cue + 0.45), {
              color: COBALT_DARK, lw: 3,
            });

            // Subtle glass_shine sweep across 390.md on "openai/math"
            const shP = seg(t, mathCue - 0.08, mathCue + 0.42);
            if (shP > 0.01 && shP < 0.99) {
              c.save();
              c.beginPath(); c.rect(SX, 762, SW, 464); c.clip();
              const sxp = SX - 180 + (SW + 360) * SHUTTER_EASE(shP);
              const sg = c.createLinearGradient(sxp, 762, sxp + 120, 762);
              sg.addColorStop(0, 'rgba(255,255,255,0)');
              sg.addColorStop(0.5, 'rgba(107,155,255,0.24)');
              sg.addColorStop(1, 'rgba(255,255,255,0)');
              fill(c, sxp, 762, 120, 464, sg);
              c.restore();
            }

            // Bottom badge note cleanly BELOW 390.md card (zero text overlap!)
            evidenceStamp(c, { x: SX + SW, y: 1248 }, {
              label: 'UNRELEASED MODEL',
              tone: 'unverified',
              anchor: 'right',
              vAnchor: 'top',
              size: 17,
              h: 38,
              progress: seg(t, unrelCue - 0.18, unrelCue + 0.25),
            });
          },
          1,
        );
      },
    },

    // S03_wave_focus (9.70 -> 14.84) | BEIGE | Animated Wave Collapse Mechanism + 390.md Scope Proof!
    {
      id: 'S03_wave_focus',
      at: 9.70,
      end: 14.84,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 9.70, 9.86), { bg: BEIGE, tickColor: DARK, inset: 24 });
        sourceTag(c, { text: 'THE CLAIM · PURE VACUUM WAVES', x: SX, y: 230, h: 42, maxW: 540, tone: 'bw', size: 17 });
        fitText(c, 'FAMILY 390 · PAPER I', SX + SW, 251, 250, `700 16px ${FONT.mono}`, DARK, 'right', 'middle');

        // Clean architectural wave-collapse diagram box (y: 294..880)
        drawKeyedCard(c, SX, 294, SW, 586, WHITE, DARK, 3);
        const dcx = SX + SW * 0.5;
        const dcy = 586;
        const collapseP = seg(t, wavesCue - 0.25, nakedCue + 0.55);
        const rWave = lerp(240, 62, SNAP_EASE(collapseP));

        // Dashed absent event horizon ring (fading out / fracturing on "without an event horizon"!)
        c.save();
        c.strokeStyle = t >= horizCue - 0.35 ? VERM_WHITE : DARK;
        c.lineWidth = 3;
        c.setLineDash([12, 10]);
        c.globalAlpha = t >= horizCue - 0.2 ? 0.5 : 0.85;
        c.beginPath();
        c.arc(dcx, dcy, 178, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.restore();

        // Collapsing Cobalt wave rings & 12 inward arrows
        c.save();
        c.strokeStyle = COBALT_BEIGE;
        c.lineWidth = 2.5;
        [0, 44, 88].forEach((off, idx) => {
          const rr = Math.max(24, rWave + off * (1 - collapseP * 0.45));
          c.globalAlpha = 0.85 - idx * 0.22;
          c.beginPath(); c.arc(dcx, dcy, rr, 0, Math.PI * 2); c.stroke();
        });
        c.globalAlpha = 1;
        for (let k = 0; k < 12; k++) {
          const a = (k * Math.PI * 2) / 12;
          const outer = 238;
          const inner = Math.max(36, rWave - 12);
          c.beginPath();
          c.moveTo(dcx + Math.cos(a) * outer, dcy + Math.sin(a) * outer);
          c.lineTo(dcx + Math.cos(a) * inner, dcy + Math.sin(a) * inner);
          c.stroke();
        }
        // Central exposed singularity dot (pulses Vermilion on "naked"!)
        const dotR = 14 + 14 * SNAP_EASE(seg(t, nakedCue - 0.2, horizCue));
        fill(c, dcx - dotR, dcy - dotR, dotR * 2, dotR * 2, t >= nakedCue - 0.2 ? VERM_WHITE : DARK);
        c.restore();

        fitText(c, '4D VACUUM · NO MATTER FIELDS', SX + 26, 332, 420, `700 17px ${FONT.mono}`, COBALT_BEIGE, 'left', 'middle');
        evidenceStamp(c, { x: SX + SW - 20, y: 312 }, {
          label: t >= horizCue - 0.35 ? 'NO EVENT HORIZON' : 'COLLAPSING',
          tone: t >= horizCue - 0.35 ? 'disputed' : 'unverified',
          anchor: 'right',
          vAnchor: 'top',
          size: 16,
          h: 38,
          progress: seg(t, wavesCue - 0.2, wavesCue + 0.3),
        });

        fitText(c, t >= nakedCue - 0.15 ? 'NAKED SINGULARITY (EXPOSED CURVATURE)' : 'PURE GRAVITATIONAL WAVES FOCUSING', dcx, 842, SW - 48, `800 22px ${FONT.mono}`, t >= nakedCue - 0.15 ? VERM_WHITE : DARK, 'center', 'middle');

        // Bottom: Real 390.md Scope paragraph (unclipped, zero strikethrough highlight!)
        ssZoomFrame(c, scopeSS, { x: SX, y: 912, w: SW, h: 356 }, {
          fullCrop: { x: 670, y: 350, w: 1840, h: 460 },
          zoomCrop: { x: 670, y: 350, w: 1820, h: 440 },
          progress: seg(t, nakedCue - 0.3, horizCue + 0.2) * 0.65,
          source: '390.MD · SCOPE EXCERPT',
          date: 'PRIMARY TEXT',
          borderColor: DARK,
          borderW: 2,
          ticks: true,
          tickColor: DARK,
          highlights: [],
        });
      },
    },

    // S04_penrose_split (14.84 -> 20.92) | Neon Visual 03: White / Beige 50-50 Split (PENROSE RULE ≠ FAMILY 390!)
    {
      id: 'S04_penrose_split',
      at: 14.84,
      end: 20.92,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 14.84, 15.02),
          () => fill(c, 0, 0, W, H, BEIGE),
          () => {
            // Exact Visual 03 50/50 split background across full 9:16!
            fill(c, 0, 0, 500, H, WHITE);
            fill(c, 500, 0, W - 500, H, BEIGE);

            drawTallHeader(c, { left: 'Cosmic Censorship Test', right: '1969 vs. 2026', dark: false, y: 230, tone: 'vermilion' });

            // Left Column: Real B&W portrait of Sir Roger Penrose + PENROSE RULE + Event Horizon circle
            const lx = 268;
            const rx = 728;
            const sy = 594;

            const px = 64;
            const py = 286;
            const pw = 148;
            const ph = 180;
            const prP = SNAP_EASE(seg(t, 14.92, 15.28));
            c.save();
            c.globalAlpha = clamp(prP * 1.6, 0, 1);
            // Crisp editorial grayscale portrait (0px corners, 3px dark border, subtle hard offset shadow)
            fill(c, px + 5, py + 5, pw, ph, DARK);
            c.beginPath();
            c.rect(px, py, pw, ph);
            c.clip();
            c.filter = 'grayscale(100%) contrast(1.08) brightness(1.02)';
            const img = penrosePhoto.image;
            const sw = img.naturalWidth;
            const sh = img.naturalHeight;
            const tr = pw / ph;
            const sr = sw / sh;
            let cw = sw;
            let ch = sh;
            if (sr > tr) cw = sh * tr;
            else ch = sw / tr;
            const cx0 = (sw - cw) * 0.5;
            const cy0 = Math.max(0, (sh - ch) * 0.16);
            c.drawImage(img, cx0, cy0, cw, ch, px, py, pw, ph);
            c.filter = 'none';
            c.restore();
            c.save();
            c.strokeStyle = t >= penCue - 0.1 ? COBALT : DARK;
            c.lineWidth = 3;
            c.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);
            c.restore();
            // Corner tick flash when "Penrose's" is spoken!
            if (t >= penCue - 0.12 && t < penCue + 0.55) {
              registrationTicks(c, { x: px - 8, y: py - 8, w: pw + 16, h: ph + 16 }, {
                size: 14, lw: 3, color: COBALT, alpha: 1.0 - seg(t, penCue + 0.18, penCue + 0.55),
              });
            }

            fitText(c, 'PENROSE', 228, 336, 250, `900 46px ${FONT.display}`, DARK, 'left', 'middle');
            fitText(c, 'RULE', 228, 384, 250, `900 46px ${FONT.display}`, DARK, 'left', 'middle');
            fitText(c, 'SIR ROGER PENROSE', 228, 424, 252, `700 14px ${FONT.mono}`, COBALT_BEIGE, 'left', 'middle');
            fitText(c, 'PHOTO: B. GANGULY · CC BY', 228, 448, 252, `700 11px ${FONT.mono}`, PAL.border, 'left', 'middle');

            c.save();
            c.strokeStyle = DARK;
            c.lineWidth = 14;
            c.beginPath(); c.arc(lx, sy, 102, 0, Math.PI * 2); c.stroke();
            fill(c, lx - 13, sy - 13, 26, 26, DARK);
            c.restore();
            fitText(c, 'EVENT', lx, 734, 300, `700 22px ${FONT.mono}`, DARK, 'center', 'middle');
            fitText(c, 'HORIZON', lx, 764, 300, `700 22px ${FONT.mono}`, DARK, 'center', 'middle');

            // Center '!=' flip on "challenges"
            const neqP = SNAP_EASE(seg(t, chalCue - 0.14, chalCue + 0.16));
            fill(c, 464, sy - 38, 72, 76, DARK);
            fitText(c, neqP > 0.25 ? '≠' : '=', 500, sy + 2, 60, `900 56px ${FONT.display}`, neqP > 0.25 ? VERM_DARK : WHITE, 'center', 'middle');

            // Right Column: FAMILY 390 (exposed radial starburst, NO horizon ring!)
            fitText(c, 'FAMILY', rx, 344, 360, `900 52px ${FONT.display}`, DARK, 'center', 'middle');
            fitText(c, '390', rx, 402, 360, `900 62px ${FONT.display}`, DARK, 'center', 'middle');
            fitText(c, 'OPENAI / MATH · DEC 31', rx, 446, 360, `700 13px ${FONT.mono}`, DARK, 'center', 'middle');

            const raysP = SNAP_EASE(seg(t, 15.0, penCue + 0.25));
            c.save();
            c.strokeStyle = DARK;
            c.lineWidth = 3;
            for (let k = 0; k < 16; k++) {
              const a = (k * Math.PI * 2) / 16;
              const rEnd = 36 + 86 * raysP;
              c.beginPath();
              c.moveTo(rx + Math.cos(a) * 18, sy + Math.sin(a) * 18);
              c.lineTo(rx + Math.cos(a) * rEnd, sy + Math.sin(a) * rEnd);
              c.stroke();
            }
            fill(c, rx - 16, sy - 16, 32, 32, VERM_WHITE);
            c.restore();
            fitText(c, 'EXPOSED', rx, 734, 300, `700 22px ${FONT.mono}`, DARK, 'center', 'middle');
            fitText(c, 'SINGULARITY', rx, 764, 300, `700 22px ${FONT.mono}`, DARK, 'center', 'middle');

            // Bold headline + boxed CLAIM ONLY badge
            fitText(c, 'COSMIC CENSORSHIP', CX, 868, SW, `900 72px ${FONT.display}`, DARK, 'center', 'middle');
            evidenceStamp(c, { x: CX, y: 926 }, {
              label: 'CLAIM ONLY · NOT PROVEN',
              tone: 'disputed',
              anchor: 'center',
              vAnchor: 'top',
              size: 24,
              h: 52,
              progress: seg(t, conjCue - 0.35, conjCue + 0.20),
            });

            // Branching Futures Fork (Einstein's equations -> 3 valid futures!)
            const fkP = seg(t, multCue - 0.55, multCue + 0.55);
            drawKeyedCard(c, SX, 1022, SW, 268, DARK, DARK, 3);
            fitText(c, 'EINSTEIN EQUATIONS · PREDICTABILITY TEST', SX + 28, 1064, SW - 56, `700 18px ${FONT.mono}`, BEIGE, 'left', 'middle');
            // Root node
            fill(c, SX + 44, 1168, 224, 58, COBALT);
            fitText(c, 'SAME START', SX + 156, 1198, 200, `700 20px ${FONT.mono}`, WHITE, 'center', 'middle');
            // 3 orthogonal branches shooting right
            orthogonalSignalRoute(c, [[SX + 268, 1197], [SX + 410, 1197], [SX + 410, 1118], [SX + 560, 1118]], fkP, { color: BEIGE, width: 4 });
            orthogonalSignalRoute(c, [[SX + 268, 1197], [SX + 560, 1197]], fkP, { color: VERM_DARK, width: 4 });
            orthogonalSignalRoute(c, [[SX + 268, 1197], [SX + 410, 1197], [SX + 410, 1252], [SX + 560, 1252]], fkP, { color: COBALT_DARK, width: 4 });

            [['FUTURE A', 1118, BEIGE], ['FUTURE B', 1197, VERM_DARK], ['FUTURE C', 1252, COBALT_DARK]].forEach(([lbl, yy, col]) => {
              if (fkP > 0.3) {
                drawKeyedCard(c, SX + 566, yy - 24, 290, 48, PAL.bgCard, col, 2);
                fitText(c, lbl, SX + 711, yy + 1, 260, `700 20px ${FONT.mono}`, col, 'center', 'middle');
              }
            });
          },
          -1,
        );
      },
    },

    // S05_catch_pause (20.92 -> 22.30) | DARK | PAUSE #1 (540ms BGM DIP) + OPEN KINETIC (captionOwner: 'motion')!
    {
      id: 'S05_catch_pause',
      at: 20.92,
      end: 22.30,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 20.92, 21.06), { bg: DARK, tickColor: VERM_DARK, inset: 28 });
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.09 });

        // Crisp '| |' pause bars right across the 540ms BGM silence dip (20.76 -> 21.30s)
        pauseBarsOverlay(c, { x: CX, y: 650 }, seg(t, 20.94, 21.14), {
          h: 64, barW: 14, gap: 18, color: VERM_DARK,
        });

        accentFlashWord(c, 'THEN COMES', CX, 780, seg(t, thenCue - 0.08, thenCue + 0.18), {
          font: `800 54px ${FONT.display}`,
          color: BEIGE,
          flashColor: VERM_DARK,
          maxW: SW,
        });

        clippedSlabReveal(c, { x: SX, y: 846, w: SW, h: 208 }, seg(t, catchCue - 0.28, catchCue + 0.16), {
          text: 'THE CATCH.',
          fill: VERM,
          color: WHITE,
          borderColor: WHITE,
          borderW: 4,
          font: `900 108px ${FONT.display}`,
          align: 'center',
        });

        fitText(c, 'AUDIT · VERIFICATION & PEER REVIEW', CX, 1118, SW, `700 20px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
      },
    },

    // S06_raw_data (22.30 -> 25.88) | WHITE | Real GitHub README Disclaimer + White Quote Card + Flush Strike!
    {
      id: 'S06_raw_data',
      at: 22.30,
      end: 25.88,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 22.30, 22.48),
          () => fill(c, 0, 0, W, H, DARK),
          () => {
            fill(c, 0, 0, W, H, WHITE);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: false, step: 64, alpha: 0.06 });
            sourceTag(c, { text: 'OPENAI / MATH · README.MD DISCLAIMER', x: SX, y: 230, h: 42, maxW: 640, tone: 'bw', size: 17 });

            // Exact golden README screenshot showing "raw research data" + "821 manuscripts" + "~42%"!
            ssZoomFrame(c, readmeSS, { x: SX, y: 296, w: SW, h: 484 }, {
              fullCrop: { x: 90, y: 280, w: 1740, h: 910 },
              zoomCrop: { x: 90, y: 286, w: 1740, h: 895 },
              progress: seg(t, rawCue - 0.15, peerCue + 0.35) * 0.55,
              source: 'GITHUB.COM/OPENAI/MATH · README.MD',
              date: 'OFFICIAL WORDING',
              borderColor: DARK,
              borderW: 2,
              ticks: true,
              tickColor: VERM,
              highlights: [
                { x: 940, y: 318, w: 360, h: 42, tone: 'beige', mode: 'tint', alpha: 0.45, p: seg(t, rawCue - 0.2, rawCue + 0.2) },
              ],
            });

            // Verbatim pull-quote card (explicit surface: 'white')
            pressQuoteCard(c, { x: SX, y: 812, w: SW }, {
              surface: 'white',
              tone: 'vermilion',
              meta: 'OPENAI/MATH · README.MD',
              quote: 'Best understood as a form of raw research data, rather than polished academic papers.',
              highlight: 'raw research data',
              highlightTone: 'beige',
              size: 34,
              h: 238,
              progress: seg(t, 22.5, rawCue + 0.3),
            });

            // Flush strikeSlash on "PEER-REVIEWED PAPER" + boxed RAW AI DATA stamp
            strikeSlash(c, seg(t, peerCue - 0.15, peerCue + 0.38), {
              x: SX,
              y: 1110,
              w: 400,
              h: 56,
              text: 'PEER-REVIEWED PAPER',
              font: `800 34px ${FONT.mono}`,
              color: DARK,
              dimColor: '#5B5347',
              slashColor: VERM_WHITE,
              lw: 6,
              align: 'left',
            });

            evidenceStamp(c, { x: SX + SW - 12, y: 1110 }, {
              label: 'RAW AI DATA',
              tone: 'disputed',
              anchor: 'right',
              vAnchor: 'top',
              size: 22,
              h: 54,
              progress: seg(t, rawCue - 0.12, rawCue + 0.26),
            });
          },
          1,
        );
      },
    },

    // S07_metric_clash (25.88 -> 33.10) | Neon Visual 04: Dark 42% LEAN vs Beige/White 0 PEER REVIEW + Lean SS!
    {
      id: 'S07_metric_clash',
      at: 25.88,
      end: 33.10,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        // Exact Visual 04 split polarity across full 9:16!
        fill(c, 0, 0, W, 830, DARK);
        fill(c, 0, 830, W, H - 830, BEIGE);
        blueprintGrid(c, { x: 0, y: 0, w: W, h: 830 }, { dark: true, step: 64, alpha: 0.08 });

        // Top Half (#111110): Massive Cobalt 42% LEAN + real CosmicCensorship.lean snippet!
        fitText(c, 'FORMALIZED IN REPO · ~821 MANUSCRIPTS', CX, 232, SW, `700 18px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
        rollLockCounter(c, { x: CX - 180, y: 382 }, seg(t, f42Cue - 0.12, leanCue + 0.15), {
          from: 0,
          to: 42,
          decimals: 0,
          suffix: '%',
          font: `900 148px ${FONT.display}`,
          color: COBALT_DARK,
          align: 'center',
          vAlign: 'middle',
          maxW: 360,
        });
        fitText(c, 'LEAN', CX + 190, 354, 360, `900 82px ${FONT.display}`, WHITE, 'center', 'middle');
        fitText(c, 'PROOFS', CX + 190, 428, 360, `800 52px ${FONT.display}`, BEIGE, 'center', 'middle');

        // Real CosmicCensorship.lean SS flush above the split seam (clean bottom margin for line 6!)
        ssZoomFrame(c, leanSS, { x: SX, y: 500, w: SW, h: 300 }, {
          fullCrop: { x: 650, y: 350, w: 1850, h: 675 },
          zoomCrop: { x: 660, y: 380, w: 1820, h: 625 },
          progress: seg(t, leanCue - 0.25, f390bCue + 0.25) * 0.55,
          source: 'COSMICCENSORSHIP.LEAN · 737 LINES',
          date: 'FAMILY 390',
          borderColor: COBALT_DARK,
          borderW: 2,
          ticks: false,
          highlights: [],
        });

        // Bottom Half (#E6D3B5): #FFFFFF-boxed massive Vermilion "0 PEER REVIEW" (WCAG 5.49:1!)
        const zP = SNAP_EASE(seg(t, zeroCue - 0.16, physCue + 0.22));
        drawKeyedCard(c, SX, 868, SW, 372, WHITE, t >= zeroCue - 0.1 ? VERM : DARK, 4);
        fill(c, SX, 868, SW * zP, 10, VERM);
        fitText(c, '0 PEER', CX, 988, SW - 60, `900 132px ${FONT.display}`, VERM_WHITE, 'center', 'middle');
        fitText(c, 'REVIEW', CX, 1112, SW - 60, `900 112px ${FONT.display}`, VERM_WHITE, 'center', 'middle');
        fitText(c, 'INDEPENDENT PHYSICIST CONFIRMATION · NONE YET', CX, 1196, SW - 60, `700 18px ${FONT.mono}`, DARK, 'center', 'middle');

        // Subtle '| |' pause bars right at end of shot (32.92 -> 33.10s opening Pause #2!)
        if (t >= 32.90) {
          pauseBarsOverlay(c, { x: CX, y: 1296 }, seg(t, 32.90, 33.06), {
            h: 44, barW: 11, gap: 14, color: DARK,
          });
        }
      },
    },

    // S08_verdict (33.10 -> 35.867) | WARM BEIGE | Stitch 06 Climax Verdict + TRAP P Bar (Live Video!)
    {
      id: 'S08_verdict',
      at: 33.10,
      end: 35.867,
      bg: BEIGE,
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 33.10, 33.24), { bg: BEIGE, tickColor: DARK, inset: 26 });

        fitText(c, 'DEXON · EDITORIAL VERDICT', SX, 260, SW * 0.65, `700 19px ${FONT.mono}`, DARK, 'left', 'middle');
        fitText(c, 'AUDIT #043', SX + SW, 260, SW * 0.3, `700 19px ${FONT.mono}`, DARK, 'right', 'middle');
        fill(c, SX, 290, SW, 3, DARK);

        // Pause #2 completing cleanly right into "Treat it as an"
        if (t < treatCue + 0.08) {
          pauseBarsOverlay(c, { x: CX, y: 392 }, 1.0 - seg(t, treatCue - 0.05, treatCue + 0.08), {
            h: 48, barW: 11, gap: 14, color: DARK,
          });
        }

        accentFlashWord(c, 'Treat it as an', SX, 456, seg(t, treatCue - 0.08, treatCue + 0.24), {
          font: `800 58px ${FONT.display}`,
          color: DARK,
          flashColor: COBALT_BEIGE,
          align: 'left',
          maxW: SW,
        });

        clippedSlabReveal(c, { x: SX, y: 530, w: SW, h: 214 }, seg(t, hypCue - 0.24, hypCue + 0.18), {
          text: 'AI HYPOTHESIS.',
          fill: DARK,
          color: WHITE,
          borderColor: DARK,
          borderW: 4,
          font: `900 102px ${FONT.display}`,
          align: 'center',
        });

        // Flush red strikeSlash on "NOT BROKEN PHYSICS"
        strikeSlash(c, seg(t, brokenCue - 0.20, brokenCue + 0.26), {
          x: SX,
          y: 804,
          w: 404,
          h: 68,
          text: 'NOT BROKEN PHYSICS',
          font: `800 38px ${FONT.mono}`,
          color: DARK,
          dimColor: '#5B5347',
          slashColor: VERM_WHITE,
          lw: 6,
          align: 'left',
        });

        evidenceStamp(c, { x: SX + SW - 12, y: 904 }, {
          label: 'UNVERIFIED BY PHYSICISTS',
          tone: 'disputed',
          anchor: 'right',
          vAnchor: 'top',
          size: 22,
          h: 54,
          progress: seg(t, hypCue + 0.1, brokenCue + 0.15),
        });

        // TRAP P Push-to-Next pointing to an ALREADY-LIVE OpenAI Short (safe while user travels!)
        pushToNextBar(c, { x: SX, y: 1188, w: SW }, {
          h: 118,
          surface: 'beige',
          eyebrow: 'WATCH NEXT · ALREADY LIVE',
          title: 'OpenAI Codex Leak',
          progress: seg(t, brokenCue - 0.1, brokenCue + 0.45),
        });
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom + 4 NEW bgm-engine SFX on real synch points; ZERO comedy!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: 0.06, type: 'shutter_snap', gain: 0.62 },
    { t: brokeCue - 0.06, type: 'strike_slash', gain: 0.72 },
    { t: 3.78, type: 'inertia_ramp', gain: 0.74 },
    { t: fam390Cue - 0.08, type: 'gear_click', gain: 0.68 },
    { t: mathCue - 0.08, type: 'glass_shine', gain: 0.70 },
    { t: unrelCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: 9.70, type: 'wipe_clean', gain: 0.72 },
    { t: wavesCue - 0.08, type: 'gear_click', gain: 0.62 },
    { t: nakedCue - 0.08, type: 'sub_drop', gain: 0.74 },
    { t: horizCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: 14.84, type: 'inertia_ramp', gain: 0.72 },
    { t: chalCue - 0.08, type: 'hit_verdict', gain: 0.78 },
    { t: conjCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: multCue - 0.08, type: 'terminal_lock', gain: 0.72 },
    { t: 20.76, type: 'low_rise', gain: 0.72 },       // swells across Pause #1 silence dip!
    { t: thenCue - 0.04, type: 'sub_drop', gain: 0.82 },
    { t: catchCue - 0.08, type: 'slam_stamp', gain: 0.84 },
    { t: 22.30, type: 'wipe_clean', gain: 0.72 },
    { t: rawCue - 0.08, type: 'slam_stamp', gain: 0.78 },
    { t: peerCue - 0.08, type: 'strike_slash', gain: 0.78 },
    { t: 25.88, type: 'sub_drop', gain: 0.78 },
    { t: f42Cue, type: 'data_ping', gain: 0.68 },
    { t: leanCue - 0.06, type: 'glass_shine', gain: 0.66 },
    { t: zeroCue - 0.06, type: 'hit_verdict', gain: 0.82 },
    { t: 32.92, type: 'low_rise', gain: 0.70 },       // swells across Pause #2 silence dip!
    { t: hypCue - 0.08, type: 'slam_stamp', gain: 0.86 },
    { t: brokenCue - 0.08, type: 'strike_slash', gain: 0.80 },
    { t: 35.42, type: 'resolve_tone', gain: 0.68 },
  ];

  // Tight full-bleed 9:16 qualityCues (NO +656.25 offset!)
  const qualityCues = [
    { id: 's01_ring_crack', at: brokeCue - 0.15, by: einsteinCue + 0.35, bounds: [320, 560, 440, 440] },
    { id: 's02_unrel_stamp', at: unrelCue - 0.18, by: unrelCue + 0.28, bounds: [SX + SW - 260, 1236, 260, 62] },
    { id: 's03_naked_dot', at: nakedCue - 0.20, by: horizCue + 0.20, bounds: [320, 420, 440, 340] },
    { id: 's04_neq_flip', at: chalCue - 0.14, by: chalCue + 0.25, bounds: [450, 544, 100, 100] },
    { id: 's05_catch_slab', at: catchCue - 0.28, by: catchCue + 0.20, bounds: [SX, 846, SW, 208] },
    { id: 's06_raw_stamp', at: rawCue - 0.12, by: rawCue + 0.28, bounds: [SX + SW - 240, 1100, 240, 72] },
    { id: 's07_zero_peer', at: zeroCue - 0.16, by: physCue + 0.22, bounds: [SX, 868, SW, 372] },
    { id: 's08_hyp_slab', at: hypCue - 0.24, by: hypCue + 0.24, bounds: [SX, 530, SW, 214] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return { shots: wrappedScenes, cues, qualityCues };
}, { screenshots: true });
