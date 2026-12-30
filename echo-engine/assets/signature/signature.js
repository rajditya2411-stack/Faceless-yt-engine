// ECHO Signature Intro — Reusable Channel Identity Bumper (4.80 s)
// Flat editorial Canvas 2D · 0px sharp corners · zero glow/blur/3D · zero faces.
// All essential content strictly inside center 608x1080 corridor (x: 656..1264).
// Works seamlessly as 16:9 long-form bumper OR 9:16 cropped vertical Short intro.

export const SIG_PAL = Object.freeze({
  ink: '#111110',
  matte: '#1B1B18',
  paper: '#F4F1EA',
  signal: '#F0784A',
  signalDim: '#6B3B28',
  muted: '#A7A39B',
  rule: '#3D3B36',
  ruleSoft: '#252420',
  white: '#FAF8F3',
});

export const SIG_DUR = 4.80;
const W = 1920;
const H = 1080;
const CX = 960;
const CY = 540;
const CORR_X0 = 656;
const CORR_X1 = 1264;

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => clamp((v - a) / Math.max(1e-6, b - a));
const seg = (t, t0, t1, ease = snapOut) => ease(invLerp(t0, t1, t));

function makeCubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (u) => ((ax * u + bx) * u + cx) * u;
  const dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
  const sy = (u) => ((ay * u + by) * u + cy) * u;
  return (p) => {
    const x = clamp(p);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(u) - x;
      const d = dx(u);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      u = clamp(u - e / d);
    }
    return sy(u);
  };
}

const snapOut = makeCubicBezier(0.16, 1.0, 0.30, 1.0);
const whip = makeCubicBezier(0.08, 0.96, 0.18, 1.0);
const smoothIO = (p) => {
  const t = clamp(p);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// Deterministic subtle grain tile (created once, zero runtime randomness)
let _grainCanvas = null;
function getGrainCanvas() {
  if (_grainCanvas) return _grainCanvas;
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const g = c.getContext('2d');
  const img = g.createImageData(240, 240);
  let s = 0x51a3d7f1;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s + 0x6d2b79f5) | 0;
    let z = Math.imul(s ^ (s >>> 15), 1 | s);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    const n = ((z ^ (z >>> 14)) >>> 24) & 255;
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 16;
  }
  g.putImageData(img, 0, 0);
  _grainCanvas = c;
  return c;
}

// Sharp 90-degree L-corner caliper brackets (strictly zero radius)
function drawBrackets(ctx, x, y, w, h, arm, lw, color, alpha = 1) {
  if (alpha <= 0.01) return;
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const y0 = y - h / 2;
  const y1 = y + h / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'square';
  ctx.beginPath();
  // TL
  ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
  // TR
  ctx.moveTo(x1 - arm, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + arm);
  // BL
  ctx.moveTo(x0, y1 - arm); ctx.lineTo(x0, y1); ctx.lineTo(x0 + arm, y1);
  // BR
  ctx.moveTo(x1 - arm, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - arm);
  ctx.stroke();
  ctx.restore();
}

function drawCenteredText(ctx, text, x, y, font, color, { maxW = 540, alpha = 1, baseline = 'middle', align = 'center' } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
}

// Subtle architectural 16:9 side wings (safe to crop away in 9:16 Shorts)
function drawWings(ctx, t, { labelLeft = 'ECHO // IDENTITY', labelRight = 'OBSERVATION LOG', envVal = 0 } = {}) {
  ctx.save();

  // Subtle vertical drafting lines (wings only)
  ctx.strokeStyle = SIG_PAL.ruleSoft;
  ctx.lineWidth = 1;
  for (const x of [160, 320, 480, 1440, 1600, 1760]) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (const y of [180, 360, 540, 720, 900]) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(CORR_X0 - 16, y);
    ctx.moveTo(CORR_X1 + 16, y); ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer millimeter vertical ticks
  ctx.strokeStyle = SIG_PAL.rule;
  ctx.lineWidth = 1.5;
  for (let y = 60; y <= H - 60; y += 24) {
    const major = (y - 60) % 120 === 0;
    const len = major ? 26 : 12;
    ctx.beginPath();
    ctx.moveTo(28, y); ctx.lineTo(28 + len, y);
    ctx.moveTo(W - 28, y); ctx.lineTo(W - 28 - len, y);
    ctx.stroke();
  }

  // Faint horizontal corridor boundary markers (dashed editorial guides — ultra low contrast)
  ctx.strokeStyle = 'rgba(167, 163, 155, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.moveTo(CORR_X0, 0); ctx.lineTo(CORR_X0, H);
  ctx.moveTo(CORR_X1, 0); ctx.lineTo(CORR_X1, H);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner L-marks on the full 16:9 canvas
  drawBrackets(ctx, CX, CY, W - 56, H - 56, 36, 2.5, SIG_PAL.rule, 0.85);

  // Subtle wing acoustic waveform driven by actual voice envelope (pure flat vertical bars)
  const bars = 26;
  const barW = 5;
  const gap = 11;
  const maxBarH = 54;
  for (let i = 0; i < bars; i++) {
    const dist = (bars - 1 - i) / bars;
    const wave = 0.25 + 0.75 * Math.abs(Math.sin(t * 7.5 + i * 0.62));
    const amp = clamp(0.08 + envVal * 1.15 * wave * (0.4 + 0.6 * (1 - dist)));
    const h = Math.max(4, amp * maxBarH);
    const lx = CORR_X0 - 44 - i * (barW + gap);
    const rx = CORR_X1 + 44 + i * (barW + gap);
    ctx.fillStyle = i < 4 && envVal > 0.18 ? SIG_PAL.signal : SIG_PAL.rule;
    ctx.globalAlpha = i < 4 && envVal > 0.18 ? 0.72 : 0.45;
    ctx.fillRect(lx - barW, CY - h / 2, barW, h);
    ctx.fillRect(rx, CY - h / 2, barW, h);
  }
  ctx.globalAlpha = 1;

  // Quiet mono labels on wings
  const fade = seg(t, 0.08, 0.36);
  ctx.font = '500 16px "Spline Sans Mono", monospace';
  ctx.fillStyle = SIG_PAL.muted;
  ctx.globalAlpha = 0.46 * fade;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(labelLeft, 68, 48);
  ctx.fillText(`REC // 00:${String(Math.floor(t)).padStart(2, '0')}.${String(Math.floor((t % 1) * 30)).padStart(2, '0')}`, 68, H - 64);

  ctx.textAlign = 'right';
  ctx.fillText(labelRight, W - 68, 48);
  ctx.fillText('CH.SIG // 9:16 SAFE', W - 68, H - 64);

  ctx.restore();
}

// Abstract behavioral pattern bar matrix inside the observation frame (characterless, zero fake stats)
function drawPatternMatrix(ctx, x, y, w, h, t, scanP, lockP) {
  ctx.save();
  const cols = 15;
  const rows = 3;
  const cellW = w / cols;
  const rowH = h / rows;

  // Crisp hairline frame grid
  ctx.strokeStyle = SIG_PAL.ruleSoft;
  ctx.lineWidth = 1;
  for (let c = 0; c <= cols; c++) {
    const gx = x + c * cellW;
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const gy = y + r * rowH;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }

  // Deterministic geometric pattern pulses representing habits/decisions being tracked
  for (let c = 0; c < cols; c++) {
    const colFrac = (c + 0.5) / cols;
    const hit = scanP >= colFrac ? 1 : 0;
    const dist = Math.abs(scanP - colFrac);
    const active = scanP > 0 && scanP < 1 && dist < 0.085;
    const gx = x + c * cellW + 5;
    const gw = cellW - 10;

    // Deterministic height profile per column
    const base = 0.28 + 0.58 * Math.abs(Math.sin(c * 1.71 + 0.6));
    const jitter = lockP < 1 ? 0.14 * Math.sin(t * 6.5 + c * 1.3) * (1 - lockP) : 0;
    const barFrac = clamp(base + jitter, 0.18, 0.88);
    const barH = barFrac * (h - 22);

    ctx.fillStyle = active
      ? SIG_PAL.signal
      : (hit ? (c % 4 === 2 ? SIG_PAL.signal : SIG_PAL.paper) : SIG_PAL.rule);
    ctx.globalAlpha = active ? 0.98 : (hit ? (c % 4 === 2 ? 0.88 : 0.42) : 0.34);
    ctx.fillRect(gx, y + h - 10 - barH, gw, barH);

    // Top tiny tick marker when scanned
    if (hit) {
      ctx.fillStyle = c % 4 === 2 ? SIG_PAL.signal : SIG_PAL.paper;
      ctx.globalAlpha = c % 4 === 2 ? 0.95 : 0.6;
      ctx.fillRect(gx, y + 6, gw, 3);
    }
  }

  // Vertical Signal Orange scanbar sweeping left -> right
  if (scanP > 0.01 && scanP < 0.99) {
    const sx = x + scanP * w;
    ctx.globalAlpha = 1;
    ctx.fillStyle = SIG_PAL.signal;
    ctx.fillRect(sx - 2, y - 6, 4, h + 12);
    // Tiny horizontal vernier tick crossing scanbar
    ctx.fillRect(sx - 10, y - 8, 20, 3);
    ctx.fillRect(sx - 10, y + h + 5, 20, 3);
  }
  ctx.restore();
}

// Crisp minimal ECHO geometric plate with offset echo-frame ripples
function drawEchoWordmarkPlate(ctx, cx, cy, scale, {
  plateP = 1,
  rippleP = 0,
  lockBackP = 0,
  compact = false,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01 || plateP <= 0.01) return;
  const baseW = 420;
  const baseH = 148;
  const w = baseW * scale;
  const h = baseH * scale;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Stepped flat rectangular echo-ghost frames radiating outward (pure 0px sharp strokes!)
  if (!compact && rippleP > 0.01) {
    const pullback = 1 - lockBackP * 0.45;
    for (const [idx, maxPad, strokeCol, maxA] of [
      [1, 28, SIG_PAL.paper, 0.55],
      [2, 58, SIG_PAL.signal, 0.36],
      [3, 92, SIG_PAL.rule, 0.25],
    ]) {
      const rp = clamp((rippleP - (idx - 1) * 0.12) / 0.65);
      if (rp <= 0.01) continue;
      const pad = snapOut(rp) * maxPad * pullback * scale;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = idx === 1 ? 3 : 2;
      ctx.globalAlpha = alpha * maxA * (1 - 0.15 * rp) * (1 - lockBackP * 0.35);
      ctx.strokeRect(cx - w / 2 - pad, cy - h / 2 - pad, w + pad * 2, h + pad * 2);
    }
    ctx.globalAlpha = alpha;
  }

  // Primary solid Signal Orange slab (vertical unfold from center — razor-clean 0px corners)
  const revealH = Math.max(4, h * snapOut(plateP));
  ctx.fillStyle = SIG_PAL.signal;
  ctx.fillRect(cx - w / 2, cy - revealH / 2, w, revealH);

  // Subtle precision registration corner hairlines outside the slab (compact=false)
  if (!compact && plateP > 0.65) {
    const tk = Math.max(6, 10 * scale);
    ctx.fillStyle = SIG_PAL.ink;
    ctx.fillRect(cx - w / 2 + 8, cy - revealH / 2 + 8, tk, 2);
    ctx.fillRect(cx - w / 2 + 8, cy - revealH / 2 + 8, 2, tk);
    ctx.fillRect(cx + w / 2 - 8 - tk, cy + revealH / 2 - 10, tk, 2);
    ctx.fillRect(cx + w / 2 - 10, cy + revealH / 2 - 8 - tk, 2, tk);
  }

  // Knocked-out giant Ink ECHO typography
  if (plateP > 0.22) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2, cy - revealH / 2, w, revealH);
    ctx.clip();
    const fontSize = Math.round(132 * scale);
    ctx.font = `900 ${fontSize}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = SIG_PAL.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ECHO', cx, cy + 5 * scale);
    ctx.restore();
  }

  ctx.restore();
}

export function drawEchoSignature(ctx, tRaw, opts = {}) {
  const t = clamp(tRaw, 0, SIG_DUR);
  const env = opts.audioEnv;
  const envVal = Array.isArray(env) && env.length
    ? env[Math.min(env.length - 1, Math.max(0, Math.floor((t / SIG_DUR) * env.length)))]
    : 0;

  // Hard ink backdrop
  ctx.save();
  ctx.resetTransform();
  ctx.globalAlpha = 1;
  ctx.fillStyle = SIG_PAL.ink;
  ctx.fillRect(0, 0, W, H);

  // Very subtle editorial center vignette slab (flat stepped tone, zero radial blur)
  ctx.fillStyle = '#151513';
  ctx.fillRect(CORR_X0, 0, CORR_X1 - CORR_X0, H);

  // Outer 16:9 wings
  drawWings(ctx, t, {
    labelLeft: opts.labelLeft || 'ECHO // SIGNATURE',
    labelRight: opts.labelRight || 'APPLIED PSYCHOLOGY',
    envVal,
  });

  // Top center micro eyebrow inside 9:16 corridor
  const topFade = seg(t, 0.04, 0.28);
  ctx.fillStyle = SIG_PAL.signal;
  ctx.globalAlpha = topFade;
  ctx.fillRect(CX - 180, 128, 360, 2);
  drawCenteredText(
    ctx,
    opts.eyebrow || 'CHANNEL ID  ·  ECHO',
    CX,
    102,
    '500 18px "Spline Sans Mono", monospace',
    SIG_PAL.muted,
    { alpha: 0.78 * topFade }
  );

  // ---------------- BEAT 1 (0.00 -> 0.84): "HI," ----------------
  if (t < 0.84) {
    // Full-width Signal hairline snaps open at frame 0 -> splits into caliper gate
    const lineOpen = seg(t, 0.00, 0.14, whip);
    const splitP = seg(t, 0.06, 0.34, snapOut);
    const halfLineW = lerp(0, 960, lineOpen);
    const splitDy = lerp(0, 165, splitP);

    ctx.fillStyle = SIG_PAL.signal;
    ctx.fillRect(CX - halfLineW, CY - splitDy - 2, halfLineW * 2, 4);
    ctx.fillRect(CX - halfLineW, CY + splitDy - 2, halfLineW * 2, 4);

    // Inner corridor crisp aperture brackets
    const bw = lerp(580, 440, seg(t, 0.02, 0.36, snapOut));
    const bh = lerp(420, 260, seg(t, 0.02, 0.36, snapOut));
    drawBrackets(ctx, CX, CY, bw, bh, 34, 4, SIG_PAL.paper, seg(t, 0.02, 0.20));

    // Inner echo pulse ring (stepped sharp square stroke reacting to voice)
    const pPulse = seg(t, 0.04, 0.56, snapOut);
    if (pPulse > 0.01) {
      ctx.save();
      ctx.strokeStyle = SIG_PAL.signal;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55 * (1 - pPulse * 0.8);
      const pw = bw + pPulse * 96;
      const ph = bh + pPulse * 72;
      ctx.strokeRect(CX - pw / 2, CY - ph / 2, pw, ph);
      ctx.restore();
    }

    // Center "HI," typography
    const hiIn = seg(t, 0.00, 0.18, whip);
    drawCenteredText(
      ctx,
      'HI,',
      CX,
      CY + 8 + lerp(28, 0, hiIn),
      '900 184px "Barlow Condensed", sans-serif',
      SIG_PAL.paper,
      { alpha: hiIn }
    );

    // Small acoustic pulse bar below inside corridor
    const barAmp = clamp(0.18 + envVal * 1.4);
    ctx.fillStyle = SIG_PAL.signal;
    ctx.fillRect(CX - 90 * barAmp, CY + 124, 180 * barAmp, 5);
  }

  // ---------------- BEAT 2 (0.84 -> 1.72): "I'M ECHO," ----------------
  if (t >= 0.84 && t < 1.72) {
    // Subdued eyebrow transition from "HI," -> "HI, I'M"
    const imIn = seg(t, 0.84, 1.00, snapOut);
    drawCenteredText(
      ctx,
      "HI, I'M",
      CX,
      376 + lerp(24, 0, imIn),
      '800 54px "Barlow Condensed", sans-serif',
      SIG_PAL.muted,
      { alpha: imIn }
    );

    // Corner reticle tightens onto ECHO plate
    const bP = seg(t, 0.84, 1.16, snapOut);
    drawBrackets(
      ctx,
      CX,
      CY,
      lerp(440, 496, bP),
      lerp(260, 224, bP),
      32,
      4,
      SIG_PAL.paper,
      1
    );

    // At 1.14 "Echo," slams the signature orange slab + 3 echo ghost borders
    const plateP = seg(t, 1.08, 1.24, whip);
    const rippleP = seg(t, 1.12, 1.56, (u) => u);
    const lockBackP = seg(t, 1.42, 1.66, smoothIO);
    drawEchoWordmarkPlate(ctx, CX, CY, 1.0, {
      plateP,
      rippleP,
      lockBackP,
      compact: false,
      alpha: t >= 1.08 ? 1 : 0,
    });

    // Small crisp horizontal lock bars on pause (1.42..1.72)
    const ruleP = seg(t, 1.18, 1.48, snapOut);
    ctx.fillStyle = SIG_PAL.signal;
    ctx.fillRect(CORR_X0 + 28, CY + 148, 22 * ruleP, 3);
    ctx.fillRect(CORR_X1 - 28 - 22 * ruleP, CY + 148, 22 * ruleP, 3);
    drawCenteredText(
      ctx,
      'OBSERVE  ·  DECODE  ·  OVERRIDE',
      CX,
      708,
      '500 17px "Spline Sans Mono", monospace',
      SIG_PAL.muted,
      { alpha: 0.72 * seg(t, 1.16, 1.40) }
    );
  }

  // ---------------- BEAT 3 & 4 (1.72 -> 4.80): "AND I'VE BEEN STUDYING YOU." ----------------
  if (t >= 1.72) {
    const moveP = seg(t, 1.72, 2.12, snapOut);
    const echoY = lerp(CY, 250, moveP);
    const echoScale = lerp(1.0, 0.50, moveP);

    // ECHO brand mark slides cleanly up and locks as permanent header bug
    drawEchoWordmarkPlate(ctx, CX, echoY, echoScale, {
      plateP: 1,
      rippleP: 0,
      compact: true,
      alpha: 1,
    });

    // Small rule under header bug
    ctx.fillStyle = SIG_PAL.rule;
    ctx.fillRect(CX - 250, 326, 500 * moveP, 2);

    // Main observation viewport expanding downward inside center 608 corridor
    const boxW = lerp(496, 512, moveP);
    const boxH = lerp(224, 412, moveP);
    const boxCY = lerp(CY, 560, moveP);
    const youHit = seg(t, 3.52, 3.68, whip);
    const bracketColor = t >= 3.52 ? SIG_PAL.signal : SIG_PAL.paper;
    drawBrackets(ctx, CX, boxCY, boxW, boxH, 36, 4.5, bracketColor, 1);

    // Pattern matrix occupies top half of observation viewport
    const matP = seg(t, 1.88, 2.28, snapOut);
    const scanP = seg(t, 2.86, 3.52, smoothIO);
    const lockP = seg(t, 3.46, 3.64, snapOut);
    if (matP > 0.01) {
      ctx.save();
      ctx.globalAlpha = matP;
      drawPatternMatrix(ctx, CX - 224, 386, 448, 128, t, scanP, lockP);
      ctx.restore();
    }

    // Sub-header mono indicator inside viewport
    const indText = t >= 3.54 ? 'PATTERN MATCH  ·  LOCKED' : (t >= 3.00 ? 'SCANNING  ·  BEHAVIOR' : 'LISTENING  ·  SIGNAL');
    const indCol = t >= 3.54 ? SIG_PAL.signal : SIG_PAL.muted;
    ctx.fillStyle = indCol;
    ctx.fillRect(CX - 224, 526, 8, 8);
    drawCenteredText(
      ctx,
      indText,
      CX - 208,
      530,
      '500 15px "Spline Sans Mono", monospace',
      indCol,
      { align: 'left', alpha: matP * 0.92 }
    );

    // Word-locked typography (1.72 "and" / 2.48 "I've been" / 3.06 "studying" / 3.54 "you.")
    if (t < 3.54) {
      const aAnd = seg(t, 1.72, 1.94, snapOut);
      const aBeen = seg(t, 2.46, 2.66, snapOut);
      const aStudy = seg(t, 3.04, 3.24, whip);

      drawCenteredText(
        ctx,
        t >= 2.46 ? "AND I'VE BEEN" : 'AND',
        CX,
        610,
        '800 50px "Barlow Condensed", sans-serif',
        t >= 3.04 ? SIG_PAL.muted : SIG_PAL.paper,
        { alpha: Math.max(aAnd, aBeen) }
      );

      if (t >= 3.04) {
        // Sharp Signal left accent bar alongside STUDYING (generous breathing gap)
        ctx.fillStyle = SIG_PAL.signal;
        ctx.fillRect(CX - 220, 650, 8, 72 * aStudy);
        drawCenteredText(
          ctx,
          'STUDYING',
          CX + 12,
          688 + lerp(26, 0, aStudy),
          '900 112px "Barlow Condensed", sans-serif',
          SIG_PAL.paper,
          { alpha: aStudy }
        );
      }
    } else {
      // Final punch on "you." — clean, chilling, unmistakable ECHO stamp
      const shakeAmt = t < 3.68 ? Math.sin(t * 110) * 4 * (1 - invLerp(3.54, 3.68, t)) : 0;
      ctx.save();
      ctx.translate(shakeAmt, 0);

      // Subtle 1-frame Paper flash on impact (sharp, zero glow)
      if (t >= 3.54 && t < 3.60) {
        ctx.fillStyle = SIG_PAL.paper;
        ctx.globalAlpha = 0.14 * (1 - invLerp(3.54, 3.60, t));
        ctx.fillRect(CX - 256, 354, 512, 412);
        ctx.globalAlpha = 1;
      }

      drawCenteredText(
        ctx,
        "AND I'VE BEEN STUDYING",
        CX,
        594,
        '800 40px "Barlow Condensed", sans-serif',
        SIG_PAL.paper,
        { alpha: 0.90 }
      );

      // Giant Signal Orange YOU. inside locked crosshair
      drawCenteredText(
        ctx,
        'YOU.',
        CX,
        688 + lerp(24, 0, youHit),
        '900 162px "Barlow Condensed", sans-serif',
        SIG_PAL.signal,
        { alpha: 1 }
      );

      // Hairline reticle target ticks flanking YOU.
      const tickIn = seg(t, 3.54, 3.74, snapOut);
      const tickX = lerp(246, 178, tickIn);
      ctx.fillStyle = SIG_PAL.signal;
      ctx.fillRect(CX - tickX - 24, 686, 24, 3);
      ctx.fillRect(CX + tickX, 686, 24, 3);

      ctx.restore();
    }

    // Bottom status bar inside 9:16 safe corridor (holds crisp through 4.80)
    const statusP = seg(t, 3.62, 3.92, snapOut);
    if (statusP > 0.01) {
      ctx.fillStyle = SIG_PAL.signal;
      ctx.fillRect(CX - 170, 816, 340 * statusP, 3);
      drawCenteredText(
        ctx,
        '[ OBSERVATION : ACTIVE ]',
        CX - 10,
        850,
        '500 19px "Spline Sans Mono", monospace',
        SIG_PAL.paper,
        { alpha: 0.90 * statusP }
      );
      // Small breathing cursor square (keeps frame subtly alive without distraction)
      const blink = Math.floor(t * 2.5) % 2 === 0 ? 1 : 0.25;
      ctx.globalAlpha = statusP * blink;
      ctx.fillStyle = SIG_PAL.signal;
      ctx.fillRect(CX + 152, 842, 9, 16);
      ctx.globalAlpha = 1;
    }

    // Subtle outro horizontal line snap (4.60 -> 4.80) ready for clean cut into any Chapter 1
    if (t >= 4.58) {
      const outP = seg(t, 4.58, 4.80, whip);
      ctx.fillStyle = SIG_PAL.signal;
      ctx.fillRect(0, H - 8, W * outP, 8);
    }
  }

  // Deterministic fine print/film grain overlay (tiled pattern, zero frame jitter)
  const grain = getGrainCanvas();
  const pat = ctx.createPattern(grain, 'repeat');
  if (pat) {
    const ox = Math.floor((t * 30) % 7) * 31;
    const oy = Math.floor((t * 30) % 5) * 43;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = pat;
    ctx.fillRect(-ox, -oy, W, H);
    ctx.restore();
  }

  // Bottom corridor rail
  drawCenteredText(
    ctx,
    'ECHO  ·  EST. 2026',
    CX,
    986,
    '500 15px "Spline Sans Mono", monospace',
    SIG_PAL.muted,
    { alpha: 0.42 * topFade }
  );

  // Optional debug 9:16 safe-zone guide (only if opts.showGuide is true)
  if (opts.showGuide) {
    ctx.strokeStyle = 'rgba(240, 120, 74, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(CORR_X0 + 1, 1, CORR_X1 - CORR_X0 - 2, H - 2);
    ctx.setLineDash([]);
  }

  ctx.restore();
}
