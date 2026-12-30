// ECHO Ep.01 Part 4 Compositors — "The 20-Second Wall"
// Signal Orange (#F0784A on Ink / #A63E24 Burnt on Paper) lead identity.
// Clinical Blue (#4A8FE7 / #1B5EB8) strictly for S03 book/portrait citation, S08 noon baseline, S12 9 AM reframe.
// Cortisol Crimson (#B92B27) strictly for S04 4-day quit, S09 9 PM brick wall, S11 slash-out, S17 ambush.
// Flat Canvas 2D Editorial Engine — Strict 608x1080 center safe corridor (x: 656..1264) + architectural 16:9 wings.
// Zero rounded rectangles, zero drop-shadow/glow blur, deterministic 15fps print grain.

export const P = Object.freeze({
  ink: '#111110',
  matte: '#1D1D1A',
  paper: '#F1EFE8',
  paperShade: '#E4DFD3',
  ivory: '#F5F2E9',
  paperText: '#161614',
  white: '#FAF8F3',
  mutedDark: '#A7A39B',
  mutedLight: '#5E5B54',
  ruleDark: '#4A4842',
  ruleLight: '#C7C2B7',

  // Chapter 4 Semantic Accents (matched to approved Neon Contact Sheets 01 & 02)
  signal: '#F0784A',       // Signal Orange — Ch. 4 lead identity on Ink
  burnt: '#A63E24',        // High-contrast Burnt Signal Orange on Paper
  signalDim: '#B5532E',    // Stepped secondary orange shade

  blue: '#4A8FE7',         // Clinical Blue — S03 citation / S08 noon / S12 9 AM on Ink
  blueDeep: '#1B5EB8',     // High-contrast AA Blue on Paper

  crimson: '#B92B27',      // Cortisol Crimson — friction wall / failure / slash-out
  crimsonHot: '#D63D38',   // Crisp highlight crimson on dark Ink
  crimsonDeep: '#8F1E1B',  // Dark crimson contrast on Paper
});

export const CORRIDOR = Object.freeze({
  x0: 656,
  x1: 1264,
  cx: 960,
  cy: 540,
  w: 608,
  h: 1080,
  innerW: 540, // 540 * 1.07 = 577.8 <= 608 (15.1px safety buffer each side at peak zoom)
});

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / Math.max(1e-6, b - a));

function makeCubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (u) => ((ax * u + bx) * u + cx) * u;
  const sampleDX = (u) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleY = (u) => ((ay * u + by) * u + cy) * u;
  return (p) => {
    const x = clamp(p);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - x;
      const dx = sampleDX(u);
      if (Math.abs(err) < 1e-5 || Math.abs(dx) < 1e-6) break;
      u = clamp(u - err / dx);
    }
    return sampleY(u);
  };
}

export const snapOut = makeCubicBezier(0.16, 1.0, 0.30, 1.0);
export const whipSlash = makeCubicBezier(0.08, 0.96, 0.18, 1.0);

export function easeOutExpo(p) {
  const t = clamp(p);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}
export function easeInQuad(p) {
  const t = clamp(p);
  return t * t;
}
export function easeInOutCubic(p) {
  const t = clamp(p);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function springOver(p, zeta = 0.58, omega = 18) {
  const t = clamp(p);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const s = t * 0.52;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const env = Math.exp(-zeta * omega * s);
  return 1 - env * (Math.cos(wd * s) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * s));
}
export function impactSquash(t, hitT, { ampX = 0.14, squashDur = 0.068, settleDur = 0.24 } = {}) {
  const dt = t - hitT;
  if (dt < 0 || dt > squashDur + settleDur) return [1, 1];
  if (dt <= squashDur) {
    const u = Math.sin((dt / squashDur) * Math.PI * 0.5);
    const sx = 1 + ampX * u;
    return [sx, 1 / sx];
  }
  const u = (dt - squashDur) / settleDur;
  const decay = Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 1.5);
  const sx = 1 + ampX * decay * 0.65;
  return [sx, 1 / sx];
}
export function seg(t, a, b, ease = snapOut) {
  return ease(invLerp(a, b, t));
}
export function shakeOffset(t, hitT, amp = 5, dur = 0.16) {
  const dt = t - hitT;
  if (dt < 0 || dt > dur) return [0, 0];
  const decay = Math.pow(1 - dt / dur, 2);
  return [
    Math.sin(dt * 95) * amp * decay,
    Math.cos(dt * 81 + 0.9) * amp * 0.65 * decay,
  ];
}
export function rectStroke(ctx, x, y, w, h, lw = 2, color = P.ink) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, lw);
  ctx.fillRect(x, y + h - lw, w, lw);
  ctx.fillRect(x, y, lw, h);
  ctx.fillRect(x + w - lw, y, lw, h);
  ctx.restore();
}
function formatTC(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

// Deterministic 15fps analog print grain tiles
let _grainDark = null;
let _grainLight = null;
function makeGrainTile(isLight) {
  const size = 180;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const g = cv.getContext('2d');
  let seed = isLight ? 4421 : 8317;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = next();
    if (v > 0.62) {
      const tone = isLight ? 22 : 244;
      d[i] = tone;
      d[i + 1] = tone - 2;
      d[i + 2] = tone - 4;
      d[i + 3] = isLight ? Math.floor((v - 0.62) * 28) : Math.floor((v - 0.62) * 24);
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

function drawCornerBrackets(ctx, x, y, w, h, len = 26) {
  ctx.beginPath();
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
  ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawSwissCross(ctx, x, y, r = 18, lw = 1.8) {
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  ctx.stroke();
}

function drawDraftingRuler(ctx, side, col, scroll = 0) {
  const edgeX = side < 0 ? 52 : 1868;
  const dir = side < 0 ? 1 : -1;
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(edgeX, 148); ctx.lineTo(edgeX, 932);
  ctx.stroke();
  const step = 18;
  const off = ((scroll % step) + step) % step;
  for (let y = 148 + off; y <= 932; y += step) {
    const idx = Math.round((y - 148 - off) / step);
    const len = idx % 5 === 0 ? 30 : 12;
    ctx.beginPath();
    ctx.moveTo(edgeX, y);
    ctx.lineTo(edgeX + dir * len, y);
    ctx.stroke();
  }
  ctx.restore();
}

// Shot-reactive 16:9 wing motifs (strictly outside 608x1080 crop, matched to Neon Contact Sheets 01-02)
function renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, extra = {} }) {
  ctx.save();
  const accAlpha = (a) => hexToRgba(accent, a);

  switch (shotId) {
    case 'P4_S01_Keycap04': {
      // Swiss viewfinder + [01..05] chapter rail highlighting [04] in Signal Orange
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 38, 540);
      ctx.moveTo(CORRIDOR.x1 + 38, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      drawDraftingRuler(ctx, -1, ruleCol, t * 14);
      drawDraftingRuler(ctx, 1, ruleCol, -t * 14);
      // Left progress chips [01..04]
      const chips = ['01', '02', '03', '04', '05'];
      chips.forEach((lbl, idx) => {
        const cx = 136 + idx * 96;
        const on = lbl === '04';
        ctx.fillStyle = on ? P.signal : P.ink;
        ctx.fillRect(cx - 32, 492, 64, 38);
        rectStroke(ctx, cx - 32, 492, 64, 38, on ? 2 : 1.4, on ? P.paper : P.ruleDark);
        ctx.font = '700 16px "Spline Sans Mono", monospace';
        ctx.fillStyle = on ? P.ink : tickCol;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`[${lbl}]`, cx, 512);
      });
      ctx.font = '700 18px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.90);
      ctx.textAlign = 'left';
      ctx.fillText('CH.04  //  05', CORRIDOR.x1 + 56, 512);
      ctx.fillStyle = tickCol;
      ctx.font = '500 14px "Spline Sans Mono", monospace';
      ctx.fillText('THE 20-SECOND WALL', CORRIDOR.x1 + 56, 566);
      break;
    }
    case 'P4_S02_TwentySecHook': {
      // Edge-to-edge floorplan baseline + 00s..20s timing ticks
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(56, 720); ctx.lineTo(CORRIDOR.x0 - 30, 720);
      ctx.moveTo(CORRIDOR.x1 + 30, 720); ctx.lineTo(1864, 720);
      ctx.stroke();
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ['00s', '05s', '10s', '15s', '20s'].forEach((lbl, i) => {
        const lx = 88 + i * 112;
        const rx = 1832 - i * 112;
        ctx.fillStyle = ruleCol;
        ctx.fillRect(lx, 706, 2, 28);
        ctx.fillRect(rx, 706, 2, 28);
        ctx.fillStyle = lbl === '20s' ? accAlpha(0.85) : tickCol;
        ctx.textAlign = 'center';
        ctx.fillText(lbl, lx, 756);
        ctx.fillText(lbl, rx, 756);
      });
      drawDraftingRuler(ctx, -1, ruleCol, 0);
      drawDraftingRuler(ctx, 1, ruleCol, 0);
      break;
    }
    case 'P4_S03_AchorBookPlate': {
      drawDraftingRuler(ctx, -1, ruleCol, t * 18);
      drawDraftingRuler(ctx, 1, ruleCol, t * 18);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.4;
      for (const ly of [300, 540, 780]) {
        ctx.beginPath();
        ctx.moveTo(84, ly); ctx.lineTo(CORRIDOR.x0 - 44, ly);
        ctx.moveTo(CORRIDOR.x1 + 44, ly); ctx.lineTo(1836, ly);
        ctx.stroke();
      }
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.80);
      ctx.textAlign = 'left';
      ctx.fillText('SOURCE // BOOK', 88, 276);
      ctx.textAlign = 'right';
      ctx.fillText('ACHOR · HAPPINESS ADVANTAGE', 1832, 276);
      break;
    }
    case 'P4_S04A_NightlyGoal':
    case 'P4_S04B_ClosetQuit': {
      // Architectural blueprint grid + ELEV. 01 // LIVING RM
      ctx.strokeStyle = hexToRgba(P.ruleLight, 0.28);
      ctx.lineWidth = 1;
      for (let y = 180; y <= 900; y += 60) {
        ctx.beginPath();
        ctx.moveTo(56, y); ctx.lineTo(CORRIDOR.x0 - 28, y);
        ctx.moveTo(CORRIDOR.x1 + 28, y); ctx.lineTo(1864, y);
        ctx.stroke();
      }
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(56, 616); ctx.lineTo(CORRIDOR.x0 - 28, 616);
      ctx.moveTo(CORRIDOR.x1 + 28, 616); ctx.lineTo(1864, 616);
      ctx.stroke();
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.80);
      ctx.textAlign = 'left';
      ctx.fillText('ELEV. 01 // LIVING RM', 84, 594);
      ctx.textAlign = 'right';
      ctx.fillText(shotId === 'P4_S04B_ClosetQuit' ? 'DIST: +20 SEC' : 'GOAL: NIGHTLY', 1836, 594);
      break;
    }
    case 'P4_S05_TwoDollarPivot': {
      // Horizontal caliper extension rails shooting outward from giant $2
      const ext = clamp(extra.ext || 1);
      ctx.strokeStyle = accAlpha(0.36);
      ctx.lineWidth = 2;
      for (const dy of [-138, 138]) {
        const y = 540 + dy;
        ctx.beginPath();
        ctx.moveTo(CORRIDOR.x0 - 24, y);
        ctx.lineTo(lerp(CORRIDOR.x0 - 24, 64, ext), y);
        ctx.moveTo(CORRIDOR.x1 + 24, y);
        ctx.lineTo(lerp(CORRIDOR.x1 + 24, 1856, ext), y);
        ctx.stroke();
      }
      drawSwissCross(ctx, 190, 540, 22, 2);
      drawSwissCross(ctx, 1730, 540, 22, 2);
      break;
    }
    case 'P4_S06A_TwoDollarStand':
    case 'P4_S06B_TwentyOneDays': {
      // Horizontal ruler ticks lighting up Burnt Orange sequentially 01..21
      const daysOn = Math.round(clamp(extra.streakP || 0) * 21);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 28, 540);
      ctx.moveTo(CORRIDOR.x1 + 28, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      for (let i = 0; i < 21; i++) {
        const lit = i < daysOn;
        ctx.fillStyle = lit ? 'rgba(166,62,36,0.72)' : 'rgba(110,105,96,0.28)';
        const lx = 78 + i * 24;
        const rx = 1842 - i * 24;
        ctx.fillRect(lx, lit ? 516 : 528, 6, lit ? 48 : 24);
        ctx.fillRect(rx - 6, lit ? 516 : 528, 6, lit ? 48 : 24);
      }
      ctx.font = '700 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.84);
      ctx.textAlign = 'left';
      ctx.fillText(`STREAK: ${String(daysOn).padStart(2, '0')} / 21`, 78, 488);
      ctx.textAlign = 'right';
      ctx.fillText('COST: $2.00  ·  0 SEC', 1842, 488);
      break;
    }
    case 'P4_S07_ActivationEnergy': {
      // Physics energy level hairlines E0 / E1 / E2 extending cleanly across both wings
      const levels = [{ y: 740, l: 'E₀ · REST' }, { y: 540, l: 'E₁ · LOW' }, { y: 310, l: 'E₂ · PEAK' }];
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      levels.forEach((lv, i) => {
        ctx.strokeStyle = i === 2 ? accAlpha(0.28) : ruleCol;
        ctx.lineWidth = i === 2 ? 2 : 1.3;
        ctx.setLineDash(i === 2 ? [10, 8] : []);
        ctx.beginPath();
        ctx.moveTo(64, lv.y); ctx.lineTo(CORRIDOR.x0 - 30, lv.y);
        ctx.moveTo(CORRIDOR.x1 + 30, lv.y); ctx.lineTo(1856, lv.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = i === 2 ? accAlpha(0.75) : tickCol;
        ctx.textAlign = 'left'; ctx.fillText(lv.l, 72, lv.y - 12);
        ctx.textAlign = 'right'; ctx.fillText(lv.l, 1848, lv.y - 12);
      });
      break;
    }
    case 'P4_S08_NoonTiny': {
      drawDraftingRuler(ctx, -1, ruleCol, 0);
      drawDraftingRuler(ctx, 1, ruleCol, 0);
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.80);
      ctx.textAlign = 'left'; ctx.fillText('12:00 // FULL TANK', 100, 540);
      ctx.textAlign = 'right'; ctx.fillText('FRICTION: TINY', 1820, 540);
      break;
    }
    case 'P4_S09_NinePMBrickWall': {
      // Dark wing elevation markers climbing with the brick wall slam
      const slam = clamp(extra.slam || 1);
      const topY = lerp(740, 320, slam);
      ctx.strokeStyle = accAlpha(0.32);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, topY); ctx.lineTo(CORRIDOR.x0 - 32, topY);
      ctx.moveTo(CORRIDOR.x1 + 32, topY); ctx.lineTo(1856, topY);
      ctx.stroke();
      ctx.font = '700 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.82);
      ctx.textAlign = 'left'; ctx.fillText('21:00 // BATTERY 0%', 72, topY - 14);
      ctx.textAlign = 'right'; ctx.fillText('PERCEIVED: WALL', 1848, topY - 14);
      drawDraftingRuler(ctx, -1, ruleCol, -slam * 90);
      drawDraftingRuler(ctx, 1, ruleCol, -slam * 90);
      break;
    }
    case 'P4_S10_RemoteBatteries': {
      // Horizontal barrier rail bleeding outward into Paper wings at y=506
      const barOn = clamp(extra.barOn || 0);
      ctx.strokeStyle = barOn > 0.1 ? accAlpha(0.45) : ruleCol;
      ctx.lineWidth = barOn > 0.1 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(56, 506); ctx.lineTo(CORRIDOR.x0 - 24, 506);
      ctx.moveTo(CORRIDOR.x1 + 24, 506); ctx.lineTo(1864, 506);
      ctx.stroke();
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = barOn > 0.2 ? accAlpha(0.85) : tickCol;
      ctx.textAlign = 'left'; ctx.fillText('FLIP // DISTRACTIONS', 76, 480);
      ctx.textAlign = 'right'; ctx.fillText(barOn > 0.5 ? 'POWER: +20 SEC AWAY' : 'UNPLUGGED', 1844, 480);
      break;
    }
    case 'P4_S11_StopAskingStronger': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      ctx.strokeStyle = accAlpha(0.16);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 770); ctx.lineTo(1920, 310);
      ctx.stroke();
      break;
    }
    case 'P4_S12_StartAskingRig': {
      const lock = clamp(extra.lock || 0);
      const drift = lerp(42, 0, lock);
      ctx.strokeStyle = accAlpha(0.72);
      [[200, 540 - drift], [460, 540 + drift * 0.5], [1720, 540 + drift], [1460, 540 - drift * 0.5]].forEach(([px, py]) => {
        drawSwissCross(ctx, px, py, 28, 2.6);
      });
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 24, 540);
      ctx.moveTo(CORRIDOR.x1 + 24, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'P4_S13_ZeroClickTitle': {
      const ext = clamp(extra.ext || 1);
      ctx.strokeStyle = accAlpha(0.34);
      ctx.lineWidth = 2;
      for (const dy of [-170, 170]) {
        const y = 540 + dy;
        ctx.beginPath();
        ctx.moveTo(CORRIDOR.x0 - 24, y);
        ctx.lineTo(lerp(CORRIDOR.x0 - 24, 72, ext), y);
        ctx.moveTo(CORRIDOR.x1 + 24, y);
        ctx.lineTo(lerp(CORRIDOR.x1 + 24, 1848, ext), y);
        ctx.stroke();
      }
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left'; ctx.fillText('TARGET // 00:00', 84, 344);
      ctx.textAlign = 'right'; ctx.fillText('ZERO-CLICK PROTOCOL', 1836, 344);
      break;
    }
    case 'P4_S14_ZeroClickDesk': {
      // Top-down architectural drafting desk-mat lines + 1:10 scale marker
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(84, 220, 480, 640);
      ctx.strokeRect(1356, 220, 480, 640);
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left'; ctx.fillText('PLAN // 1:10 SCALE', 100, 250);
      ctx.textAlign = 'right'; ctx.fillText('MORNING DESK READY', 1820, 250);
      break;
    }
    case 'P4_S15_LoopCutDualLane': {
      // Symmetrical open upper rail vs blocked lower rail in dark wings
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 348); ctx.lineTo(CORRIDOR.x0 - 30, 348);
      ctx.moveTo(CORRIDOR.x1 + 30, 348); ctx.lineTo(1856, 348);
      ctx.stroke();
      ctx.strokeStyle = accAlpha(0.45);
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(64, 628); ctx.lineTo(CORRIDOR.x0 - 30, 628);
      ctx.moveTo(CORRIDOR.x1 + 30, 628); ctx.lineTo(1856, 628);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = P.paper; ctx.textAlign = 'left'; ctx.fillText('GOOD // 00:00', 78, 322);
      ctx.fillStyle = accAlpha(0.85); ctx.textAlign = 'right'; ctx.fillText('BAD // +20 SEC WALL', 1842, 602);
      break;
    }
    case 'P4_S16_ClearedDesk': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 28, 540);
      ctx.moveTo(CORRIDOR.x1 + 28, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      drawDraftingRuler(ctx, -1, ruleCol, 0);
      drawDraftingRuler(ctx, 1, ruleCol, 0);
      break;
    }
    case 'P4_S17_OneFinalToll': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(56, 800); ctx.lineTo(CORRIDOR.x0 - 28, 800);
      ctx.moveTo(CORRIDOR.x1 + 28, 800); ctx.lineTo(1864, 800);
      ctx.stroke();
      drawSwissCross(ctx, 210, 500, 24, 2);
      drawSwissCross(ctx, 1710, 500, 24, 2);
      break;
    }
    case 'P4_S18_IfThenRehook': {
      // Panoramic chapter progress rail lighting [05] crisply in Burnt Signal Orange (#A63E24) on Paper!
      const railP = clamp(extra.railP || 1);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(64, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1856, 540);
      ctx.stroke();
      // Left: [01]..[04] completed ticks
      ['01', '02', '03', '04'].forEach((l, i) => {
        const cx = 136 + i * 108;
        ctx.fillStyle = P.paperShade;
        ctx.fillRect(cx - 34, 520, 68, 40);
        rectStroke(ctx, cx - 34, 520, 68, 40, 1.8, P.ink);
        ctx.font = '700 16px "Spline Sans Mono", monospace';
        ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`[${l}]`, cx, 541);
      });
      // Right: [05] glowing Burnt Orange target chip
      ctx.fillStyle = P.burnt;
      ctx.fillRect(CORRIDOR.x1 + 30, 538.5, 220 * railP, 3);
      ctx.fillRect(1510 - 44, 514, 88, 52);
      rectStroke(ctx, 1510 - 44, 514, 88, 52, 2.5, P.ink);
      ctx.font = '800 20px "Spline Sans Mono", monospace';
      ctx.fillStyle = P.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('[05]', 1510, 541);
      ctx.font = '700 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = P.burnt;
      ctx.fillText('FINALE', 1510, 594);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function drawAtmosphere(ctx, t, {
  light = false,
  accent = P.signal,
  shotId = '',
  dur = 78.40,
  vignette = 0.20,
  extra = {},
} = {}) {
  const W = 1920;
  const H = 1080;
  const isInk = !light;
  const ruleCol = isInk ? 'rgba(130, 126, 118, 0.52)' : 'rgba(110, 105, 96, 0.56)';
  const tickCol = isInk ? 'rgba(205, 200, 192, 0.66)' : 'rgba(72, 68, 62, 0.70)';

  ctx.save();
  ctx.fillStyle = light ? P.paper : P.ink;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural wing grid (outside 608px center crop)
  ctx.strokeStyle = isInk ? 'rgba(108,104,96,0.18)' : 'rgba(155,149,138,0.28)';
  ctx.lineWidth = 1;
  for (let x = 96; x < CORRIDOR.x0 - 20; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, H);
    ctx.moveTo(W - x, 0); ctx.lineTo(W - x, H);
    ctx.stroke();
  }

  renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, extra });

  // Outer 16:9 viewfinder brackets + crisp dashed 9:16 safe corridor markers (outside crop)
  ctx.strokeStyle = ruleCol;
  ctx.lineWidth = 2.4;
  drawCornerBrackets(ctx, 48, 48, 1824, 984, 32);
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = isInk ? 'rgba(190,185,176,0.34)' : 'rgba(84,80,74,0.34)';
  ctx.beginPath();
  ctx.moveTo(CORRIDOR.x0 - 16, 48); ctx.lineTo(CORRIDOR.x0 - 16, 1032);
  ctx.moveTo(CORRIDOR.x1 + 16, 48); ctx.lineTo(CORRIDOR.x1 + 16, 1032);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top-left editorial progress rail + top-right CH.04 // 05 watermark
  const prog = clamp(t / Math.max(0.01, dur));
  ctx.font = '500 13px "Spline Sans Mono", monospace';
  ctx.fillStyle = tickCol;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ECHO // EP.01  CH.04   ${formatTC(t)} / ${formatTC(dur)}`, 64, 78);
  ctx.fillStyle = ruleCol;
  ctx.fillRect(64, 94, 516, 2);
  ctx.fillStyle = hexToRgba(accent, 0.88);
  ctx.fillRect(64, 94, 516 * prog, 2);

  ctx.textAlign = 'right';
  const chLabel = t < 70.41 ? 'CH.04 // 05  ·  THE 20-SECOND WALL' : 'NEXT // CH.05  ·  IF–THEN SWITCH';
  ctx.fillText(chLabel, 1856, 78);

  // Tactile 15fps grain
  if (light) {
    if (!_grainLight) _grainLight = makeGrainTile(true);
  } else {
    if (!_grainDark) _grainDark = makeGrainTile(false);
  }
  const tile = light ? _grainLight : _grainDark;
  const gStep = Math.floor(t * 15);
  const ox = (gStep * 53) % tile.width;
  const oy = (gStep * 37) % tile.height;
  ctx.globalAlpha = 0.88;
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat) {
    ctx.save();
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, W, H);
    ctx.restore();
  }

  if (vignette > 0) {
    ctx.globalAlpha = vignette;
    const grad = ctx.createRadialGradient(CORRIDOR.cx, CORRIDOR.cy, 310, CORRIDOR.cx, CORRIDOR.cy, 1140);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, light ? 'rgba(22,22,20,0.08)' : 'rgba(0,0,0,0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

export function drawWhipSlash(ctx, x0, y0, x1, y1, progress, { color = P.crimson, lw = 16, fullBleed = false } = {}) {
  // Sharp tapered wedge polygon whip-slash with 3 trailing smear ghosts!
  const p = clamp(progress);
  if (p <= 0.005) return;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const drawWedge = (frac, width, alpha) => {
    if (frac <= 0.01) return;
    const ex = lerp(x0, x1, frac);
    const ey = lerp(y0, y1, frac);
    const mx = lerp(x0, ex, 0.42);
    const my = lerp(y0, ey, 0.42);
    const hw = width * 0.64;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(mx + nx * hw, my + ny * hw);
    ctx.lineTo(ex, ey);
    ctx.lineTo(mx - nx * hw, my - ny * hw);
    ctx.closePath();
    ctx.fill();
  };
  ctx.save();
  const ghosts = [
    { off: -0.22, alpha: 0.10, w: lw * 0.52 },
    { off: -0.14, alpha: 0.24, w: lw * 0.76 },
    { off: -0.07, alpha: 0.44, w: lw * 0.94 },
  ];
  for (const g of ghosts) {
    const gp = whipSlash(clamp(p + g.off));
    if (gp <= 0.01 || p >= 0.99) continue;
    drawWedge(gp, g.w, g.alpha * (1 - clamp((p - 0.75) * 4)));
  }
  drawWedge(whipSlash(p), fullBleed ? lw * 1.18 : lw, 1);
  ctx.restore();
}

export function drawMotionBlurText(ctx, text, x, y, font, color, {
  align = 'center', baseline = 'middle', maxW = 540, dx = 0, dy = 0, alpha = 1, samples = 3,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (Math.hypot(dx, dy) > 3) {
    const alphas = [0.42, 0.22, 0.09];
    for (let i = Math.min(samples, alphas.length) - 1; i >= 0; i--) {
      const f = (i + 1) * 0.30;
      ctx.globalAlpha = alpha * alphas[i];
      ctx.fillStyle = color;
      if (maxW > 0) ctx.fillText(text, x - dx * f, y - dy * f, maxW);
      else ctx.fillText(text, x - dx * f, y - dy * f);
    }
  }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  if (maxW > 0) ctx.fillText(text, x, y, maxW);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawKineticWord(ctx, text, x, y, progress, {
  size = 96, weight = 900, family = '"Barlow Condensed", sans-serif',
  color = P.paper, highlight = false, highlightColor = P.signal, highlightFg = P.ink,
  fromX = 0, fromY = 64, align = 'center', maxW = CORRIDOR.innerW, ease = snapOut, alphaOut = 1, padXOverride = null,
} = {}) {
  const pRaw = clamp(progress);
  if (pRaw <= 0.001) return;
  const p = ease(pRaw);
  const rem = 1 - p;
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  const metrics = ctx.measureText(text);
  const padX = highlight ? (padXOverride !== null ? padXOverride : Math.max(12, size * 0.14)) : 0;
  const padY = highlight ? Math.max(8, size * 0.10) : 0;
  const innerMaxW = maxW > 0 ? Math.max(60, maxW - padX * 2) : 0;
  const scaleW = innerMaxW > 0 && metrics.width > innerMaxW ? innerMaxW / metrics.width : 1;
  const drawnW = metrics.width * scaleW;
  const alpha = Math.min(1, pRaw * 4.0) * alphaOut;
  ctx.translate(x + fromX * rem, y + fromY * rem);
  if (highlight) {
    const bx = align === 'center' ? -drawnW * 0.5 - padX : (align === 'right' ? -drawnW - padX : -padX);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = highlightColor;
    ctx.fillRect(bx, -(size * 0.86 + padY * 2) * 0.5, (drawnW + padX * 2) * snapOut(pRaw * 1.4), size * 0.86 + padY * 2);
  }
  drawMotionBlurText(ctx, text, 0, 4, `${weight} ${size}px ${family}`, highlight ? highlightFg : color, {
    align, baseline: 'middle', maxW: innerMaxW, dx: -fromX * (1 - pRaw) * 0.72, dy: -fromY * (1 - pRaw) * 0.72, alpha,
  });
  ctx.restore();
}

export function drawPullDownReveal(ctx, progress, drawContent, { barColor = P.signal, upward = false } = {}) {
  const p = snapOut(clamp(progress));
  if (p <= 0.001) return;
  const edgeY = upward ? 1080 * (1 - p) : 1080 * p;
  ctx.save();
  ctx.beginPath();
  if (!upward) ctx.rect(0, 0, 1920, edgeY);
  else ctx.rect(0, edgeY, 1920, 1080 - edgeY);
  ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.fillStyle = barColor;
    ctx.fillRect(0, edgeY - 5, 1920, 10);
  }
}

export function drawCaliperWipe(ctx, progress, drawContent, { barColor = P.signal } = {}) {
  const p = snapOut(clamp(progress));
  if (p <= 0.001) return;
  const halfH = 540 * p;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 540 - halfH, 1920, halfH * 2);
  ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.fillStyle = barColor;
    ctx.fillRect(0, 540 - halfH - 4, 1920, 8);
    ctx.fillRect(0, 540 + halfH - 4, 1920, 8);
  }
}

export function drawSideBarWipe(ctx, progress, drawContent, { barColor = P.signal, fromLeft = true } = {}) {
  const p = snapOut(clamp(progress));
  if (p <= 0.001) return;
  const edgeX = fromLeft ? 1920 * p : 1920 * (1 - p);
  ctx.save();
  ctx.beginPath();
  if (fromLeft) ctx.rect(0, 0, edgeX, 1080);
  else ctx.rect(edgeX, 0, 1920 - edgeX, 1080);
  ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.fillStyle = barColor;
    ctx.fillRect(edgeX - 5, 0, 10, 1080);
  }
}

// Strict corridor-safe stylised caption drawer using active shot semantic accent!
// Configured with live accent schedule set by story.js (`setCaptionAccentSchedule`).
let _capSchedule = () => ({ accent: P.signal, activeFg: P.ink, y: 958 });
export function setCaptionAccentSchedule(fn) {
  _capSchedule = fn;
}

export function drawCorridorCaption(ctx, t, pages, { FONT } = {}) {
  const page = pages.find((p) => t >= p.s - 0.025 && t <= p.e + 0.085);
  if (!page) return;
  const { accent = P.signal, activeFg = P.ink, y = 958 } = _capSchedule(t) || {};

  const maxBoxW = 580;
  const padX = 20;
  const maxTextW = maxBoxW - padX * 2;
  const boxH = 60;

  ctx.save();
  let fs = 33;
  const measureAll = (size) => {
    ctx.font = `600 ${size}px ${FONT.reading}`;
    const sp = ctx.measureText(' ').width;
    const ws = page.words.map((w) => ctx.measureText(w.w).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, page.words.length - 1);
    return { sp, ws, total };
  };
  let m = measureAll(fs);
  while (m.total > maxTextW && fs > 21) {
    fs -= 1.5;
    m = measureAll(fs);
  }
  const boxW = Math.min(maxBoxW, m.total + padX * 2);
  const bx = CORRIDOR.cx - boxW * 0.5;
  const by = y - boxH * 0.5;

  // Hard offset editorial shadow (zero blur!)
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(bx + 4, by + 4, boxW, boxH);
  ctx.fillStyle = P.ink;
  ctx.fillRect(bx, by, boxW, boxH);
  rectStroke(ctx, bx, by, boxW, boxH, 2, P.ruleDark);
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by, 5, boxH);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let cx = CORRIDOR.cx - m.total * 0.5;
  for (let i = 0; i < page.words.length; i++) {
    const w = page.words[i];
    const active = t >= w.s - 0.025 && t <= w.e + 0.045;
    if (active) {
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 5, by + 8, m.ws[i] + 10, boxH - 16);
      ctx.fillStyle = activeFg;
    } else {
      ctx.fillStyle = P.paper;
    }
    ctx.fillText(w.w, cx, y + 1);
    cx += m.ws[i] + m.sp;
  }
  ctx.restore();
}
