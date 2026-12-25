// DEXON | US Chip Security Act (S. 6088) — Location Tracking Inside AI Chips
// Voiceover: User's ElevenLabs Habib recording (1.18x speed -> ~39.2s, 102 words).
// Tone: serious — sober, sharp bipartisan export-control reporting (zero jokes).
// Design: Stitch Editorial System — #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24), 0px sharp corners.
// Evidence: 100% REAL photos & browser screenshots (Wikimedia Commons + Wikipedia S. 6088). ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { kineticStrikeReplace, kineticScaleSnap } from '../core/dexon-stage.js';
import { SNAP_EASE, orthogonalSignalRoute, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

const photo = (c, a, dim = 0) => {
  const { x, y, w, h } = a.crop;
  c.drawImage(a.image, x, y, w, h, 0, 0, 1080, 607.5);
  if (dim > 0) {
    c.fillStyle = `rgba(17,17,16,${dim})`;
    c.fillRect(0, 0, 1080, 608);
  }
};

function photoContain(c, a, dx, dy, dw, dh, pad = 0) {
  const { x, y, w, h } = a.crop;
  const s = Math.min((dw - pad * 2) / w, (dh - pad * 2) / h);
  const rw = w * s, rh = h * s;
  c.drawImage(a.image, x, y, w, h, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
}

function photoCover(c, a, dx, dy, dw, dh, focusX = 0.5, focusY = 0.5) {
  const { x, y, w, h } = a.crop;
  const srcRatio = w / h, dstRatio = dw / dh;
  let sx = x, sy = y, sw = w, sh = h;
  if (srcRatio > dstRatio) {
    sw = h * dstRatio;
    sx = x + (w - sw) * focusX;
  } else {
    sh = w / dstRatio;
    sy = y + (h - sh) * focusY;
  }
  c.drawImage(a.image, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawReticleLock(c, cx, cy, p, color = PAL.vermilion, pulseT = 0) {
  if (p <= 0) return;
  const k = SNAP_EASE(clamp(p, 0, 1));
  const r = 46 + (1 - k) * 44;
  c.save();
  // Expanding radar ping ring
  const ring = (pulseT * 1.15) % 1;
  c.strokeStyle = color;
  c.globalAlpha = (1 - ring) * 0.7 * k;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(cx, cy, r + ring * 78, 0, Math.PI * 2);
  c.stroke();

  // Outer sharp corner brackets (0px square precision)
  c.globalAlpha = k;
  c.strokeStyle = color;
  c.lineWidth = 4;
  const b = 18;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sy] of corners) {
    c.beginPath();
    c.moveTo(cx + sx * r, cy + sy * (r - b));
    c.lineTo(cx + sx * r, cy + sy * r);
    c.lineTo(cx + sx * (r - b), cy + sy * r);
    c.stroke();
  }
  // Center lock crosshair & core dot
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cx - 12, cy); c.lineTo(cx + 12, cy);
  c.moveTo(cx, cy - 12); c.lineTo(cx, cy + 12);
  c.stroke();
  c.fillStyle = color;
  c.fillRect(cx - 4, cy - 4, 8, 8);
  c.restore();
}

function drawDieVector(c, x, y, w, h, p, t) {
  fill(c, x, y, w, h, '#171716');
  c.strokeStyle = PAL.border;
  c.lineWidth = 1;
  const step = 28;
  for (let gx = x + step; gx < x + w; gx += step) {
    c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke();
  }
  for (let gy = y + step; gy < y + h; gy += step) {
    c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke();
  }
  const cx = x + w / 2, cy = y + h / 2;
  // Substrate pins + outer silicon package
  const sz = 104;
  c.fillStyle = PAL.beige;
  for (let i = -3; i <= 3; i++) {
    const off = i * 13;
    c.fillRect(cx + off - 2, cy - sz / 2 - 12, 4, 12);
    c.fillRect(cx + off - 2, cy + sz / 2, 4, 12);
    c.fillRect(cx - sz / 2 - 12, cy + off - 2, 12, 4);
    c.fillRect(cx + sz / 2, cy + off - 2, 12, 4);
  }
  fill(c, cx - sz / 2, cy - sz / 2, sz, sz, '#111110');
  c.strokeStyle = p > 0.1 ? PAL.vermilion : PAL.beige;
  c.lineWidth = 2.5;
  c.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);
  fill(c, cx - 32, cy - 32, 64, 64, '#242422');
  fitText(c, 'DIE', cx, cy + 2, 54, `700 18px ${FONT.mono}`, PAL.ink, 'center', 'middle');
  drawReticleLock(c, cx, cy, p, PAL.vermilion, t);
}

function drawTriptychCol(c, x, y, w, h, idx, title, sub, activeP, accent, drawMedia) {
  fill(c, x, y, w, h, '#151514');
  // Subtle hairline frame, zero rounded corners
  c.strokeStyle = activeP > 0.08 ? accent : '#2C2C2A';
  c.lineWidth = activeP > 0.08 ? 2 : 1;
  c.strokeRect(x, y, w, h);

  // Top media window
  const mh = 224;
  c.save();
  c.beginPath();
  c.rect(x + 2, y + 8, w - 4, mh);
  c.clip();
  c.globalAlpha = 0.35 + 0.65 * clamp(activeP, 0, 1);
  drawMedia(c, x + 2, y + 8, w - 4, mh);
  c.restore();

  // Animated top progress bar sweeping across when spoken
  if (activeP > 0.01) fill(c, x, y, w * SNAP_EASE(activeP), 6, accent);

  // Copy section (strictly crisp, no clutter)
  fitText(c, idx, x + 18, y + mh + 36, w - 36, `700 16px ${FONT.mono}`, activeP > 0.08 ? accent : PAL.inkSoft);
  c.save();
  c.globalAlpha = 0.40 + 0.60 * clamp(activeP, 0, 1);
  fitText(c, title, x + 18, y + mh + 84, w - 36, `850 30px ${FONT.display}`, PAL.ink);
  fitText(c, sub, x + 18, y + mh + 122, w - 36, `700 15px ${FONT.mono}`, activeP > 0.08 ? accent : PAL.inkSoft);
  c.restore();
}

function drawDropChart(c, t, nvdaStart, amdStart, pctCue) {
  const x0 = 96, x1 = 740, yTop = 148, yBot = 420;
  const cw = x1 - x0;
  const maxDrop = 6.8; // % scale
  const yOf = (val) => yTop + (Math.abs(val) / maxDrop) * (yBot - yTop);

  // Horizontal grid lines (0%, -2%, -4%, -6%)
  [0, -2, -4, -6].forEach((tick) => {
    const yy = yOf(tick);
    c.save();
    c.strokeStyle = tick === 0 ? PAL.inkSoft : '#2A2A28';
    c.lineWidth = tick === 0 ? 2 : 1;
    if (tick === 0) c.setLineDash([8, 6]);
    c.beginPath();
    c.moveTo(x0, yy);
    c.lineTo(x1, yy);
    c.stroke();
    c.restore();
    fitText(c, tick === 0 ? '0%' : `${tick}%`, x0 - 12, yy + 1, 60, `700 18px ${FONT.mono}`, tick === 0 ? PAL.ink : PAL.inkSoft, 'right', 'middle');
  });

  // Polyline helper sampling piecewise intraday drop
  const nvdaPts = [
    [0.0, 0.0], [0.16, -0.35], [0.30, -0.2], [0.46, -1.6], [0.60, -2.9], [0.76, -3.9], [0.88, -4.45], [1.0, -4.6],
  ];
  const amdPts = [
    [0.0, 0.0], [0.14, -0.5], [0.28, -0.8], [0.42, -2.2], [0.58, -3.6], [0.74, -4.7], [0.88, -5.5], [1.0, -5.8],
  ];

  const drawTrace = (pts, p, color, label, finalVal, dyOff) => {
    if (p <= 0) return;
    const k = SNAP_EASE(clamp(p, 0, 1));
    const totalSegs = pts.length - 1;
    const fIdx = k * totalSegs;
    const lastI = Math.floor(fIdx);
    const frac = fIdx - lastI;

    c.save();
    c.strokeStyle = color;
    c.lineWidth = 4.5;
    c.lineJoin = 'miter';
    c.beginPath();
    let px = x0, py = yOf(0);
    c.moveTo(px, py);
    for (let i = 1; i <= Math.min(lastI, totalSegs); i++) {
      px = x0 + pts[i][0] * cw;
      py = yOf(pts[i][1]);
      c.lineTo(px, py);
    }
    if (lastI < totalSegs) {
      const a = pts[lastI], b = pts[lastI + 1];
      px = x0 + (a[0] + (b[0] - a[0]) * frac) * cw;
      py = yOf(a[1] + (b[1] - a[1]) * frac);
      c.lineTo(px, py);
    }
    c.stroke();

    // Crisp leading square node
    c.fillStyle = color;
    c.fillRect(px - 6, py - 6, 12, 12);
    if (k > 0.72) {
      const tagA = clamp((k - 0.72) / 0.25, 0, 1);
      c.globalAlpha = tagA;
      fitText(c, `${label}  ${finalVal}`, px - 12, py + dyOff, 180, `700 20px ${FONT.mono}`, color, 'right', 'middle');
    }
    c.restore();
  };

  drawTrace(nvdaPts, seg(t, nvdaStart, pctCue + 0.12), PAL.cobalt, 'NVDA', '−4.6%', -22);
  drawTrace(amdPts, seg(t, amdStart, pctCue + 0.26), PAL.vermilion, 'AMD', '−5.8%', 26);

  // Right hero callout
  const pHero = SNAP_EASE(seg(t, pctCue - 0.22, pctCue + 0.18));
  c.save();
  c.globalAlpha = Math.max(0.2, pHero);
  fill(c, 772, 150, 2, 260, '#2C2C2A');
  fitText(c, 'DROP ON VOTE', 796, 186, 230, `700 18px ${FONT.mono}`, PAL.inkSoft);
  c.save();
  c.translate(796, 294 + (1 - pHero) * 28);
  fitText(c, '−5%', 0, 0, 240, `900 112px ${FONT.display}`, PAL.vermilion);
  c.restore();
  fitText(c, 'NVDA  −4.6%', 796, 344, 240, `700 22px ${FONT.mono}`, PAL.cobalt);
  fitText(c, 'AMD   −5.8%', 796, 378, 240, `700 22px ${FONT.mono}`, PAL.vermilion);
  fitText(c, 'DEC 2026 CLOSE', 796, 412, 240, `700 16px ${FONT.mono}`, PAL.inkSoft);
  c.restore();
}

bootEngine(get => {
  const capitol = get('hook', 'ss-capitol.png');
  const blackwell = get('hook', 'ss-blackwell.png');
  const wikiBill = get('bill_context', 'ss-wiki-bill.png');
  const wikiTrack = get('factory_pivot', 'ss-wiki-track.png');
  const jensen = get('jensen_testimony', 'ss-jensen.png');
  const gpuH100 = get('jensen_testimony', 'ss-gpu-h100.png');
  const euv = get('asml_match', 'ss-euv.png');
  const asmlHq = get('asml_match', 'ss-asml-hq.png');

  // Exact Whisper-aligned cues (1.18x Habib)
  const vote331Cue = wordCue('331', 0);         // 1.02
  const locCue = wordCue('location', 0);        // 2.96
  const trackHookCue = wordCue('tracking', 0);  // 3.36
  const anymore1Cue = wordCue('anymore.', 1);   // 6.72
  const gpsCue = wordCue('GPS', 1);             // 7.76
  const collarCue = wordCue('collar', 1);       // 8.12
  const passedCue = wordCue('passed', 2);       // 12.02
  const bill6088Cue = wordCue('6088', 2);       // 12.94
  const jensenCue = wordCue('Jensen', 2);       // 15.20
  const testCue = wordCue('testified', 2);      // 15.90
  const gpuCue = wordCue('GPUs', 2);            // 17.28
  const smugCue = wordCue('smuggled', 2);       // 17.94
  const threeCue = wordCue('three', 3);         // 20.18
  const overwatchCue = wordCue('Overwatch', 4); // 21.72
  const securityCue = wordCue('Security', 4);   // 24.32
  const matchCue = wordCue('MATCH', 4);         // 27.34
  const toolCue = wordCue('toolmakers', 4);     // 28.12
  const asmlCue = wordCue('ASML.', 4);          // 29.00
  const nvdaCue = wordCue('Nvidia', 5);         // 30.04
  const amdCue = wordCue('AMD', 5);             // 30.80
  const pct5Cue = wordCue('5%', 5);             // 31.48
  const guardCue = wordCue('guarding', 5);      // 34.34
  const doorCue = wordCue('door', 5);           // 35.02
  const siliconCue = wordCue('silicon', 6);     // 36.92
  const entireCue = wordCue('entire', 6);       // 38.30

  const scenes = [
    {
      // 1. HOOK — REAL US Capitol -> shutter wipe -> REAL dual Blackwell GPU dies + reticle lock
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.06),
      draw(c, t) {
        const drawCapitol = (ctx) => {
          photo(ctx, capitol, 0.14);
          const w1 = sourceTag(ctx, { text: 'DEXON / BREAKING', x: 68, y: 26, h: 38, tone: 'cobalt', size: 18 });
          sourceTag(ctx, { text: 'PHOTO: WIKIMEDIA COMMONS  /  U.S. CAPITOL', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });
          newsLabel(ctx, {
            text: 'House votes 331–0',
            statusTag: '331–0',
            tone: 'cobalt',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, vote331Cue - 0.15, 0.30),
          });
        };
        const drawChip = (ctx) => {
          photo(ctx, blackwell, 0.14);
          const w1 = sourceTag(ctx, { text: 'CHIP SECURITY ACT', x: 68, y: 26, h: 38, tone: 'vermilion', size: 18 });
          sourceTag(ctx, { text: 'NVIDIA GB200  /  CC BY 3.0', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });
          const lockP = beat(t, locCue + 0.08, 0.34);
          drawReticleLock(ctx, 355, 265, lockP, PAL.vermilion, t - locCue);
          // Tiny mono coordinate tag right next to lock
          if (lockP > 0.35) {
            ctx.save();
            ctx.globalAlpha = clamp((lockP - 0.35) / 0.5, 0, 1);
            fill(ctx, 424, 240, 210, 34, PAL.bg);
            ctx.strokeStyle = PAL.vermilion;
            ctx.lineWidth = 2;
            ctx.strokeRect(424, 240, 210, 34);
            fitText(ctx, 'PING: LOC_VERIFIED', 436, 258, 186, `700 15px ${FONT.mono}`, PAL.vermilion, 'left', 'middle');
            ctx.restore();
          }
          newsLabel(ctx, {
            text: 'Location tracking in AI chips',
            statusTag: 'MANDATED',
            tone: 'vermilion',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, trackHookCue - 0.12, 0.30),
          });
        };
        const wipeAt = locCue - 0.08;
        if (t < wipeAt) drawCapitol(c);
        else if (t < wipeAt + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, wipeAt, wipeAt + 0.24), drawCapitol, drawChip, 1);
        else drawChip(c);
      },
    },
    {
      // 2. OPEN KINETIC — "This isn't a trade rule anymore. It's a GPS collar on compute."
      id: 'gps_collar',
      at: 5.55,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        // Subtle open-space GPS radar arcs behind the punchline (zero box wrapper)
        if (t >= gpsCue - 0.05) {
          const rp = SNAP_EASE(seg(t, gpsCue - 0.05, gpsCue + 0.55));
          const pulse = ((t - gpsCue) * 0.9) % 1;
          c.save();
          c.strokeStyle = PAL.vermilion;
          c.globalAlpha = 0.24 * rp;
          c.lineWidth = 2;
          c.beginPath(); c.arc(820, 304, 80 + rp * 50, 0, Math.PI * 2); c.stroke();
          c.globalAlpha = (1 - pulse) * 0.34 * rp;
          c.beginPath(); c.arc(820, 304, 80 + pulse * 140, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
        kineticStrikeReplace(c, t, {
          x: 72,
          y: 236,
          w: 936,
          before: 'Not a trade rule anymore.',
          after: 'A GPS collar on compute.',
          cueStrike: anymore1Cue - 0.16,
          cueSwap: gpsCue - 0.04,
          tone: 'vermilion',
          tag: t >= collarCue - 0.05 ? 'S. 6088  /  SILICON TELEMETRY' : '',
        });
      },
    },
    {
      // 3. BILL CONTEXT — REAL Wikipedia S. 6088 browser screenshot with smooth Cobalt highlight bar
      id: 'bill_context',
      at: 10.22,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.06),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'REAL SCREENSHOT  /  WIKIPEDIA', x: 68, y: 22, h: 36, tone: 'cobalt', size: 17 });
        sourceTag(c, { text: 'S. 6088  /  DEC 20–21, 2026', x: 68 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 16 });
        // Crisp white-backed full article screenshot kept inside y: 68..406
        fill(c, 68, 68, 944, 338, PAL.white);
        photoContain(c, wikiBill, 68, 68, 944, 338, 6);
        c.strokeStyle = PAL.border;
        c.lineWidth = 2;
        c.strokeRect(68, 68, 944, 338);

        // Live animated Cobalt verification bar locked below screenshot
        const pBar = SNAP_EASE(seg(t, passedCue - 0.12, bill6088Cue + 0.35));
        fill(c, 68, 418, 944, 48, '#171716');
        fill(c, 68, 418, 944 * pBar, 4, PAL.cobalt);
        fitText(c, 'SENATE: UNANIMOUS CONSENT (DEC 20)   ·   HOUSE: 331–0 (DEC 21)', 88, 443, 904, `700 18px ${FONT.mono}`, pBar > 0.15 ? PAL.beige : PAL.inkSoft, 'left', 'middle');
      },
    },
    {
      // 4. JENSEN TESTIMONY — Editorial asymmetric split (REAL portrait + REAL H100 inset, zero boxy card)
      id: 'jensen_testimony',
      at: 14.28,
      captionStyle: 'editorial',
      cam: move(1.05, 1.0),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        // Left: Jensen Huang portrait
        const pPort = SNAP_EASE(seg(t, 14.32, jensenCue));
        c.save();
        c.beginPath(); c.rect(68, 34, 346, 404); c.clip();
        photoCover(c, jensen, 68, 34, 346, 404, 0.5, 0.18);
        c.restore();
        c.strokeStyle = PAL.beige;
        c.lineWidth = 2;
        c.strokeRect(68, 34, 346, 404);
        fitText(c, 'PHOTO: WIKIMEDIA / CC BY 4.0', 68, 460, 346, `700 14px ${FONT.mono}`, PAL.inkSoft);

        // Vertical hairline divider
        fill(c, 442, 34, 2, 404, '#2E2E2B');

        // Right upper: sharp editorial title & rule
        sourceTag(c, { text: 'CONGRESSIONAL TESTIMONY', x: 472, y: 34, h: 34, tone: 'vermilion', size: 15 });
        fitText(c, 'Jensen Huang', 472, 128, 540, `900 62px ${FONT.display}`, PAL.ink);
        const pRule = SNAP_EASE(seg(t, testCue - 0.12, testCue + 0.25));
        fill(c, 472, 146, 540 * pRule, 5, PAL.vermilion);
        fitText(c, 'HOUSE & SENATE BANKING  ·  DEC 2026', 472, 182, 540, `700 18px ${FONT.mono}`, PAL.beige);

        // Right lower: REAL H100 GPU photo sliding cleanly in on "GPUs"
        const pGpu = SNAP_EASE(seg(t, gpuCue - 0.15, smugCue + 0.12));
        if (pGpu > 0) {
          c.save();
          const ox = (1 - pGpu) * 48;
          c.beginPath(); c.rect(472, 214, 540, 224); c.clip();
          photoCover(c, gpuH100, 472 + ox, 214, 540, 224, 0.52, 0.5);
          c.fillStyle = 'rgba(17,17,16,0.28)';
          c.fillRect(472, 214, 540, 224);
          c.restore();
          c.strokeStyle = t >= smugCue - 0.05 ? PAL.vermilion : PAL.border;
          c.lineWidth = 2;
          c.strokeRect(472, 214, 540, 224);
          sourceTag(c, { text: 'ALLEGED SMUGGLING → CHINA', x: 486, y: 390, h: 34, tone: 'vermilion', size: 15 });
        }
        // Keep tiny credit under H100
        if (pGpu > 0.3) fitText(c, 'H100 GPU  /  CC BY 3.0 (GEEKERWAN)', 472, 460, 540, `700 14px ${FONT.mono}`, PAL.inkSoft);
        void pPort;
      },
    },
    {
      // 5. OPEN KINETIC — "The bill stacks three rules."
      id: 'stacks_three',
      at: 19.45,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const pEyebrow = SNAP_EASE(seg(t, 19.55, 19.85));
        fitText(c, 'EXPORT CONTROLS MODERNIZATION ACT  /  S. 6088', 72, 134, 936, `700 20px ${FONT.mono}`, PAL.inkSoft);
        fill(c, 72, 156, 936 * pEyebrow, 2, '#3A3A36');
        kineticScaleSnap(c, t, {
          x: 72,
          y: 346,
          w: 936,
          prefix: 'stacks',
          hero: '3',
          suffix: 'rules.',
          cueSnap: threeCue - 0.08,
          tone: 'cobalt',
        });
        // 3 sharp slot bars priming the triptych
        const pSlots = SNAP_EASE(seg(t, threeCue, threeCue + 0.35));
        for (let i = 0; i < 3; i++) {
          const sx = 72 + i * 320;
          fill(c, sx, 412, 296, 6, '#2A2A28');
          const lp = clamp(pSlots * 3 - i, 0, 1);
          fill(c, sx, 412, 296 * lp, 6, i === 1 ? PAL.vermilion : PAL.cobalt);
        }
      },
    },
    {
      // 6. THREE RULES — Live 3-column visual triptych (REAL Blackwell + live silicon die radar + REAL EUV)
      id: 'three_rules',
      at: 21.38,
      captionStyle: 'editorial',
      cam: move(1, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const colW = 300, gap = 22, ry = 54, rh = 398;
        const p1 = beat(t, overwatchCue - 0.14, 0.32);
        const p2 = beat(t, securityCue - 0.16, 0.32);
        const p3 = beat(t, matchCue - 0.14, 0.32);

        drawTriptychCol(c, 68, ry, colW, rh, 'RULE 01', 'AI Overwatch', 'BLOCKS BLACKWELL', p1, PAL.cobalt,
          (ctx, mx, my, mw, mh) => photoCover(ctx, blackwell, mx, my, mw, mh, 0.45, 0.62));

        drawTriptychCol(c, 68 + colW + gap, ry, colW, rh, 'RULE 02', 'Chip Security', '180-DAY TRACKING', p2, PAL.vermilion,
          (ctx, mx, my, mw, mh) => drawDieVector(ctx, mx, my, mw, mh, p2, t - securityCue));

        drawTriptychCol(c, 68 + (colW + gap) * 2, ry, colW, rh, 'RULE 03', 'MATCH Act', 'ALLY ALIGNMENT', p3, PAL.beige,
          (ctx, mx, my, mw, mh) => photoCover(ctx, euv, mx, my, mw, mh, 0.45, 0.45));
      },
    },
    {
      // 7. ASML CUT — Shutter wipe into REAL EUV lithography + REAL ASML HQ dual split
      id: 'asml_match',
      at: 27.95,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.06, 1.0),
      draw(c, t) {
        const drawLeft = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          photoCover(ctx, euv, 0, 0, 678, 608, 0.42, 0.46);
          fill(ctx, 0, 0, 678, 608, 'rgba(17,17,16,0.16)');
          fill(ctx, 678, 0, 6, 608, PAL.bg);
          photoCover(ctx, asmlHq, 684, 0, 396, 608, 0.5, 0.0);
          fill(ctx, 684, 0, 396, 608, 'rgba(17,17,16,0.18)');
          const w1 = sourceTag(ctx, { text: 'MATCH ACT', x: 68, y: 26, h: 38, tone: 'vermilion', size: 18 });
          sourceTag(ctx, { text: 'EUV LITHOGRAPHY  /  PUBLIC DOMAIN', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });
          sourceTag(ctx, { text: 'ASML  /  VELDHOVEN', x: 706, y: 26, h: 38, tone: 'beige', size: 16 });
          newsLabel(ctx, {
            text: '150-day ally deadline',
            prefix: 'ASML',
            statusTag: 'PRESSURE',
            tone: 'vermilion',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, asmlCue - 0.35, 0.30),
          });
        };
        if (t < 28.18) {
          shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 27.95, 28.18), () => fill(c, 0, 0, 1080, 608, PAL.bg), drawLeft, 1);
        } else {
          drawLeft(c);
        }
      },
    },
    {
      // 8. MARKET DROP — Open #111110 dual stock-drop coordinate-plane chart (zero card box)
      id: 'market_drop',
      at: 29.88,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'MARKET REACTION', x: 68, y: 28, h: 38, tone: 'vermilion', size: 18 });
        sourceTag(c, { text: 'NVDA & AMD  /  POST-VOTE SELLOFF', x: 68 + w1 + 10, y: 28, h: 38, tone: 'dark', size: 16 });
        fitText(c, 'SEMICONDUCTOR SELLOFF AFTER S. 6088', 68, 108, 944, `800 32px ${FONT.display}`, PAL.ink);
        drawDropChart(c, t, nvdaCue, amdCue, pct5Cue);
      },
    },
    {
      // 9. FACTORY PIVOT — REAL Wikipedia Provisions screenshot + bespoke orthogonal tracking trace
      id: 'factory_pivot',
      at: 33.15,
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      cam: move(1, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        sourceTag(c, { text: 'REAL SCREENSHOT  /  WIKIPEDIA PROVISIONS', x: 68, y: 22, h: 34, tone: 'beige', size: 15 });

        // Top: REAL Wikipedia Provisions excerpt (pure crop, zero strikethrough)
        fill(c, 68, 66, 944, 198, PAL.white);
        photoContain(c, wikiTrack, 68, 66, 944, 198, 10);
        c.strokeStyle = PAL.border;
        c.lineWidth = 2;
        c.strokeRect(68, 66, 944, 198);

        // Bottom: bespoke orthogonal tracking route (crossing out FACTORY DOOR -> BORDER -> CLOUD -> END-USER)
        const ny = 368;
        const nodes = [
          { x: 120, label: 'FACTORY DOOR', strike: true },
          { x: 390, label: 'EXPORT BORDER', strike: false },
          { x: 680, label: 'CLOUD ACCESS', strike: false },
          { x: 960, label: 'END-USER', strike: false },
        ];
        const traceP = seg(t, guardCue - 0.12, doorCue + 0.35);
        orthogonalSignalRoute(c, [[120, ny], [390, ny], [680, ny], [960, ny]], traceP, {
          lw: 4,
          trackColor: '#2C2C2A',
          tone: 'vermilion',
        });

        nodes.forEach((n, i) => {
          const hit = traceP >= i / 3 - 0.05;
          fill(c, n.x - 16, ny - 16, 32, 32, hit ? (n.strike ? PAL.bg : PAL.vermilion) : '#1E1E1C');
          c.strokeStyle = hit ? PAL.vermilion : PAL.border;
          c.lineWidth = 2.5;
          c.strokeRect(n.x - 16, ny - 16, 32, 32);
          if (n.strike && t >= guardCue) {
            c.strokeStyle = PAL.vermilion;
            c.lineWidth = 3.5;
            c.beginPath();
            c.moveTo(n.x - 10, ny - 10); c.lineTo(n.x + 10, ny + 10);
            c.moveTo(n.x + 10, ny - 10); c.lineTo(n.x - 10, ny + 10);
            c.stroke();
          }
          fitText(c, n.label, n.x, ny + 44, 210, `700 16px ${FONT.mono}`, hit ? (n.strike ? PAL.inkSoft : PAL.ink) : PAL.inkSoft, 'center', 'middle');
        });
        fitText(c, 'LIFECYCLE TRACKING  →  NO LONGER STOPS AT SHIPPING', 68, 308, 944, `700 18px ${FONT.mono}`, PAL.beige);
      },
    },
    {
      // 10. CLOSE — OPEN KINETIC ("They're tracking where the silicon lives for its entire life.")
      id: 'close',
      at: 36.02,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, 36.12, 36.48));
        const p2 = SNAP_EASE(seg(t, siliconCue - 0.12, siliconCue + 0.25));
        const p3 = SNAP_EASE(seg(t, entireCue - 0.10, entireCue + 0.25));

        fitText(c, "They're tracking where", 72, 168 + (1 - p1) * 18, 936, `700 58px ${FONT.display}`, PAL.inkSoft);
        if (p2 > 0) {
          fitText(c, 'the silicon lives', 72, 266 + (1 - p2) * 26, 936, `900 94px ${FONT.display}`, PAL.ink);
          fill(c, 72, 286, 760 * p2, 6, PAL.vermilion);
        }
        if (p3 > 0) {
          fitText(c, 'for its entire life.', 72, 366 + (1 - p3) * 22, 936, `800 68px ${FONT.display}`, PAL.beige);
        }

        // Bottom 4-stop silicon lifecycle trace running continuously across full width
        const ly = 456;
        const stops = [
          { x: 108, l: 'FAB' },
          { x: 392, l: 'DATA CENTER' },
          { x: 686, l: 'AUDIT PING' },
          { x: 968, l: 'RETIRE' },
        ];
        const lp = seg(t, 36.25, entireCue + 0.45);
        orthogonalSignalRoute(c, [[108, ly], [968, ly]], lp, { lw: 3, trackColor: '#2A2A28', tone: 'vermilion' });
        stops.forEach((s, i) => {
          const on = lp >= i / 3 - 0.04;
          fill(c, s.x - 8, ly - 8, 16, 16, on ? PAL.vermilion : '#2A2A28');
          fitText(c, s.l, s.x, ly + 30, 200, `700 15px ${FONT.mono}`, on ? PAL.ink : PAL.inkSoft, 'center', 'middle');
        });
      },
    },
  ];

  return {
    shots: scenes.map(({ draw, ...s }) => ({
      ...s,
      draw(c, lt, d, t, cam) {
        wideCamera(c, cam, () => {
          c.save();
          c.globalAlpha = 1;
          c.lineWidth = 1;
          c.lineCap = 'butt';
          c.lineJoin = 'miter';
          c.setLineDash([]);
          c.textAlign = 'left';
          c.textBaseline = 'alphabetic';
          draw(c, t);
          c.restore();
        });
      },
    })),
    cues: [
      { t: 0.06, type: 'thump_editorial', gain: 0.85 },
      { t: vote331Cue, type: 'slam_stamp', gain: 0.86 },
      { t: locCue - 0.08, type: 'wipe_clean', gain: 0.82 },
      { t: trackHookCue, type: 'data_ping', gain: 0.84 },
      { t: anymore1Cue - 0.14, type: 'strike_slash', gain: 0.88 },
      { t: gpsCue, type: 'sub_drop', gain: 0.90 },
      { t: passedCue, type: 'shutter_snap', gain: 0.80 },
      { t: bill6088Cue, type: 'scan_sweep', gain: 0.78 },
      { t: testCue, type: 'card_deal', gain: 0.80 },
      { t: smugCue, type: 'hit_verdict', gain: 0.86 },
      { t: threeCue - 0.06, type: 'slam_stamp', gain: 0.84 },
      { t: overwatchCue, type: 'key_tick', gain: 0.74 },
      { t: securityCue, type: 'terminal_lock', gain: 0.82 },
      { t: matchCue, type: 'key_tick', gain: 0.76 },
      { t: 27.98, type: 'wipe_clean', gain: 0.82 },
      { t: nvdaCue, type: 'glitch_micro', gain: 0.72 },
      { t: pct5Cue - 0.04, type: 'hit_verdict', gain: 0.92 },
      { t: guardCue, type: 'strike_slash', gain: 0.82 },
      { t: doorCue, type: 'terminal_lock', gain: 0.76 },
      { t: siliconCue, type: 'boom_soft', gain: 0.92 },
      { t: entireCue + 0.15, type: 'resolve_tone', gain: 0.76 },
    ],
    // Every cue start aligns directly onto visible animation onset (Lesson #06 / SIE brief)
    qualityCues: [
      ['capitol_331', vote331Cue - 0.10, 68, 1024, 944, 86],
      ['chip_reticle', locCue + 0.08, 280, 845, 380, 160],
      ['gps_collar_swap', gpsCue - 0.02, 72, 880, 936, 175],
      ['bill_bar', passedCue - 0.08, 68, 1074, 944, 48],
      ['jensen_gpu_in', gpuCue - 0.10, 472, 870, 540, 224],
      ['three_snap', threeCue - 0.05, 72, 840, 936, 200],
      ['rule_overwatch', overwatchCue - 0.10, 68, 710, 300, 398],
      ['rule_security', securityCue - 0.12, 390, 710, 300, 398],
      ['rule_match', matchCue - 0.10, 712, 710, 300, 398],
      ['asml_label', asmlCue - 0.30, 68, 1024, 944, 86],
      ['drop_hero', pct5Cue - 0.18, 772, 806, 260, 270],
      ['factory_trace', guardCue - 0.08, 96, 980, 900, 100],
      ['close_silicon', siliconCue - 0.08, 72, 830, 936, 140],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.50, bounds })),
  };
}, { screenshots: true });
