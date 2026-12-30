// ECHO Ep.01 Part 3 Compositors — "The Best-Option Freeze"
// Semantic Sheet 02 Accent System (strict ONE accent per shot; S05 intentional Blue -> Crimson pivot; S18 Signal Orange tease)
// Flat Canvas 2D Editorial Engine — Strict 608x1080 center safe corridor (x: 656..1264) + architectural 16:9 side wings.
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

  // Sheet 02 Semantic Accents
  violet: '#9D8DF1',       // Neural Violet — Ch. 3 lead identity on Ink
  violetDeep: '#6B56D6',   // High-contrast AA Deep Violet on Paper
  violetDim: '#4E3FA0',    // Stepped secondary violet shade

  blue: '#4A8FE7',         // Clinical Blue — 2006 study / +20% salary on Ink
  blueDeep: '#1B5EB8',     // High-contrast AA Blue on Paper

  crimson: '#B92B27',      // Cortisol Crimson — cost/regret/overload
  crimsonHot: '#D63D38',   // Crisp highlight crimson on dark Ink
  crimsonDeep: '#8F1E1B',  // Dark crimson contrast on Paper

  signal: '#F0784A',       // Signal Orange — RESERVED strictly for S18 Ch. 4 handoff!
  burnt: '#A63E24',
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
export const t12 = (t) => Math.floor(t * 12) / 12;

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
export function springOver(p, zeta = 0.60, omega = 18) {
  const t = clamp(p);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const s = t * 0.52;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const env = Math.exp(-zeta * omega * s);
  return 1 - env * (Math.cos(wd * s) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * s));
}
export function impactSquash(t, hitT, { ampX = 0.16, squashDur = 0.068, settleDur = 0.24 } = {}) {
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
  let seed = isLight ? 7103 : 9241;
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

// Shot-reactive 16:9 wing motifs (strictly outside 608x1080 crop, faithfully matching echo_part_3_shot_plan.md)
function renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, extra = {} }) {
  ctx.save();
  const accAlpha = (a) => hexToRgba(accent, a);

  switch (shotId) {
    case 'P3_S01_Keycap03': {
      // Swiss viewfinder + bold top-right CH.03 // 05 index + outer drafting ticks (Sheet 01 S01!)
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      drawDraftingRuler(ctx, -1, ruleCol, t * 14);
      drawDraftingRuler(ctx, 1, ruleCol, -t * 14);
      ctx.fillStyle = accAlpha(0.16);
      ctx.fillRect(CORRIDOR.x1 + 48, 92, 224, 42);
      rectStroke(ctx, CORRIDOR.x1 + 48, 92, 224, 42, 2.2, accAlpha(0.75));
      ctx.font = '700 21px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.95);
      ctx.textAlign = 'left';
      ctx.fillText('CH.03  //  05', CORRIDOR.x1 + 66, 114);
      ctx.fillStyle = tickCol;
      ctx.font = '600 15px "Spline Sans Mono", monospace';
      ctx.fillText('THE BEST-OPTION FREEZE', CORRIDOR.x1 + 52, 566);
      break;
    }
    case 'P3_S02_DecisionTree': {
      // Horizontal depth ticks (L1-L4) + BOLD ghosted outer wing diagonal branches! (Sheet 01 S02)
      const levels = [220, 360, 505, 650];
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.8;
      ctx.font = '600 15px "Spline Sans Mono", monospace';
      levels.forEach((ly, i) => {
        ctx.beginPath();
        ctx.moveTo(64, ly); ctx.lineTo(CORRIDOR.x0 - 34, ly);
        ctx.moveTo(CORRIDOR.x1 + 34, ly); ctx.lineTo(1856, ly);
        ctx.stroke();
        ctx.fillStyle = i === 3 ? accAlpha(0.88) : tickCol;
        ctx.textAlign = 'left';
        ctx.fillText(`L${i + 1} · ${Math.pow(2, i + 1)}`, 72, ly - 14);
        ctx.textAlign = 'right';
        ctx.fillText(`2^${i + 1}`, 1848, ly - 14);
      });
      ctx.strokeStyle = accAlpha(0.28);
      ctx.lineWidth = 2.6;
      for (const side of [-1, 1]) {
        const bx = side < 0 ? 630 : 1290;
        ctx.beginPath();
        ctx.moveTo(CORRIDOR.cx, 220); ctx.lineTo(bx + side * 120, 360);
        ctx.moveTo(bx + side * 120, 360); ctx.lineTo(bx + side * 340, 505);
        ctx.moveTo(bx + side * 120, 360); ctx.lineTo(bx + side * 110, 505);
        ctx.moveTo(bx + side * 340, 505); ctx.lineTo(bx + side * 520, 650);
        ctx.moveTo(bx + side * 340, 505); ctx.lineTo(bx + side * 260, 650);
        ctx.moveTo(bx + side * 110, 505); ctx.lineTo(bx + side * 180, 650);
        ctx.stroke();
        // Tiny ghosted wing nodes
        ctx.fillStyle = accAlpha(0.28);
        for (const [nx, ny] of [[bx + side * 120, 360], [bx + side * 340, 505], [bx + side * 520, 650]]) {
          ctx.beginPath(); ctx.arc(nx, ny, 7, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'P3_S03_StudyPortraits':
    case 'P3_S03A_StudyPortraits':
    case 'P3_S03B_JobHuntSplit': {
      // Faint archival ledger lines + drifting citation scale ticks (18 px/s)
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
      ctx.font = '500 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.fillText('PSYCH. SCIENCE · 2006', 88, 276);
      ctx.textAlign = 'right';
      ctx.fillText('VOL. 17(2) · PP. 143—149', 1832, 276);
      break;
    }
    case 'P3_S04_HeresTheCatch': {
      // Horizontal caliper extension rails shooting outward into both wings
      const ext = clamp(extra.ext || 1);
      ctx.strokeStyle = accAlpha(0.32);
      ctx.lineWidth = 2;
      for (const dy of [-148, 148]) {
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
    case 'P3_S05_OpposingDials':
    case 'P3_S05A_SalaryDial':
    case 'P3_S05B_CostDial': {
      // Symmetrical arc hairlines inverting Blue (upper, Beat A) -> Crimson (lower, Beat C)
      const isCost = !!extra.isCost;
      const arcCol = isCost ? P.crimson : P.blueDeep;
      for (let i = 0; i < 4; i++) {
        const ph = (t * 0.65 + i * 0.25) % 1;
        const r = lerp(290, 880, ph);
        ctx.strokeStyle = hexToRgba(arcCol, (1 - ph) * (isCost ? 0.30 : 0.20));
        ctx.lineWidth = 2.2;
        for (const side of [-1, 1]) {
          const base = side < 0 ? Math.PI : 0;
          const cy = isCost ? 635 : 395;
          ctx.beginPath();
          ctx.arc(CORRIDOR.cx, cy, r, base - 0.38, base + 0.38);
          ctx.stroke();
        }
      }
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = hexToRgba(arcCol, 0.72);
      ctx.textAlign = 'left';
      ctx.fillText(isCost ? 'COST // STRESS + REGRET' : 'METRIC // STARTING PAY', 88, isCost ? 640 : 390);
      break;
    }
    case 'P3_S06_MaxVsSat': {
      // Horizontal comparison divider rail + TYPE A // TYPE B index
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 514); ctx.lineTo(CORRIDOR.x0 - 34, 514);
      ctx.moveTo(CORRIDOR.x1 + 34, 514); ctx.lineTo(1856, 514);
      ctx.stroke();
      ctx.font = '600 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.8);
      ctx.textAlign = 'left';
      ctx.fillText('TYPE A  //  MAXIMIZER', 84, 344);
      ctx.fillStyle = tickCol;
      ctx.fillText('TYPE B  //  SATISFICER', 84, 676);
      ctx.textAlign = 'right';
      ctx.fillStyle = accAlpha(0.65);
      ctx.fillText('LOOPING SEARCH', 1836, 344);
      ctx.fillStyle = tickCol;
      ctx.fillText('THRESHOLD MET', 1836, 676);
      break;
    }
    case 'P3_S07_IntelBrutal': {
      // Fractured subtle grid lines bleeding out outside the corridor
      ctx.strokeStyle = accAlpha(0.18);
      ctx.lineWidth = 1.6;
      for (const yy of [340, 540, 740]) {
        ctx.beginPath();
        ctx.moveTo(56, yy); ctx.lineTo(CORRIDOR.x0 - 40, yy + 10);
        ctx.moveTo(CORRIDOR.x1 + 40, yy - 10); ctx.lineTo(1864, yy);
        ctx.stroke();
      }
      drawSwissCross(ctx, 210, 540, 26, 2);
      drawSwissCross(ctx, 1710, 540, 26, 2);
      break;
    }
    case 'P3_S08_EndlessVariables': {
      // Vertical downward ruler gauges with descending redline markers synced to the 3 slabs
      const crush = clamp(extra.crush || 0);
      drawDraftingRuler(ctx, -1, ruleCol, -crush * 140);
      drawDraftingRuler(ctx, 1, ruleCol, -crush * 140);
      const markerY = lerp(240, 760, crush);
      ctx.fillStyle = accAlpha(0.85);
      ctx.fillRect(88, markerY - 4, 120, 8);
      ctx.fillRect(1712, markerY - 4, 120, 8);
      ctx.font = '700 14px "Spline Sans Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`LOAD: ${Math.round(crush * 3)} / 3`, 88, markerY - 18);
      ctx.textAlign = 'right';
      ctx.fillText('COMPRESSION', 1832, markerY - 18);
      break;
    }
    case 'P3_S09_TwelveHammers': {
      // Carpenter blueprint ruler ticks (00..21 DAYS) creeping steadily at 24 px/s
      const off = (t * 24) % 36;
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      for (const [x0, x1] of [[72, CORRIDOR.x0 - 40], [CORRIDOR.x1 + 40, 1848]]) {
        for (let x = x0 + 36 - off; x <= x1; x += 36) {
          const major = Math.floor((x + t * 24) / 36) % 4 === 0;
          ctx.beginPath();
          ctx.moveTo(x, 540 - (major ? 26 : 12));
          ctx.lineTo(x, 540 + (major ? 26 : 12));
          ctx.stroke();
        }
      }
      ctx.font = '600 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.75);
      ctx.textAlign = 'left';
      ctx.fillText('00 — 21 DAYS', 84, 496);
      ctx.textAlign = 'right';
      ctx.fillText('TABLES BUILT: 0', 1836, 496);
      break;
    }
    case 'P3_S10_ThirtySeconds': {
      // Stopwatch tick tracks snapping from jittering crimson -> calm evenly spaced Violet pulse
      const calm = clamp(extra.calm || 0);
      const col = calm > 0.4 ? accAlpha(0.45) : hexToRgba(P.crimsonHot, 0.45);
      ctx.fillStyle = col;
      const n = 18;
      for (let i = 0; i < n; i++) {
        const j = (1 - calm) * Math.sin(t * 28 + i * 1.3) * 18;
        const h = calm > 0.4 ? (i % 3 === 0 ? 34 : 16) : 16 + Math.abs(j) * 1.8;
        ctx.fillRect(88 + i * 28, 540 - h, 5, h * 2);
        ctx.fillRect(1832 - i * 28 - 5, 540 - h, 5, h * 2);
      }
      break;
    }
    case 'P3_S11_StopAskingBest': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      ctx.strokeStyle = accAlpha(0.14);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 770); ctx.lineTo(1920, 310);
      ctx.stroke();
      break;
    }
    case 'P3_S12_StartAskingBar': {
      // Crisp drafting crosshairs snapping into horizontal level alignment (Sheet 02 S12!)
      const lock = clamp(extra.lock || 0);
      const drift = lerp(42, 0, lock);
      ctx.strokeStyle = accAlpha(0.68);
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
    case 'P3_S13_ThreeFilterCap': {
      // 3 horizontal guide rails at exact Y-coordinates of chisel bars 01 / 02 / 03
      const ys = extra.barYs || [356, 502, 648];
      const states = extra.barOn || [0, 0, 0];
      ys.forEach((by, i) => {
        const on = clamp(states[i] || 0);
        ctx.strokeStyle = on > 0.1 ? accAlpha(0.28 + on * 0.45) : ruleCol;
        ctx.lineWidth = on > 0.1 ? 3 : 1.4;
        ctx.beginPath();
        ctx.moveTo(56, by); ctx.lineTo(CORRIDOR.x0 - 24, by);
        ctx.moveTo(CORRIDOR.x1 + 24, by); ctx.lineTo(1864, by);
        ctx.stroke();
        ctx.font = '700 13px "Spline Sans Mono", monospace';
        ctx.fillStyle = on > 0.1 ? accAlpha(0.85) : tickCol;
        ctx.textAlign = 'left';
        ctx.fillText(`FILTER 0${i + 1}`, 76, by - 14);
        ctx.textAlign = 'right';
        ctx.fillText(on > 0.5 ? 'ACTIVE' : 'ARMED', 1844, by - 14);
      });
      break;
    }
    case 'P3_S14_LockThirtyDays': {
      // Clean subtle open horizon so 7 purged tabs fly smoothly through wings
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(64, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1856, 540);
      ctx.stroke();
      ctx.font = '500 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.fillText('← CLOSE TABS', 84, 514);
      ctx.textAlign = 'right';
      ctx.fillText('CLOSE TABS →', 1836, 514);
      break;
    }
    case 'P3_S15_ShippedVsBookmarks': {
      // Upper solid shipping-stamp ticks vs lower broken dashed decay rules
      ctx.strokeStyle = accAlpha(0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(72, 392); ctx.lineTo(CORRIDOR.x0 - 40, 392);
      ctx.moveTo(CORRIDOR.x1 + 40, 392); ctx.lineTo(1848, 392);
      ctx.stroke();
      ctx.strokeStyle = ruleCol;
      ctx.setLineDash([10, 12]);
      ctx.beginPath();
      ctx.moveTo(72, 650); ctx.lineTo(CORRIDOR.x0 - 40, 650);
      ctx.moveTo(CORRIDOR.x1 + 40, 650); ctx.lineTo(1848, 650);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'P3_S16_LockedAndReal': {
      // Calm symmetrical horizon ticks
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(84, 540); ctx.lineTo(CORRIDOR.x0 - 32, 540);
      ctx.moveTo(CORRIDOR.x1 + 32, 540); ctx.lineTo(1836, 540);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const lx = 120 + i * 82;
        const rx = 1800 - i * 82;
        ctx.fillStyle = i % 2 === 0 ? accAlpha(0.55) : ruleCol;
        ctx.fillRect(lx, 526, 3, 28);
        ctx.fillRect(rx - 3, 526, 3, 28);
      }
      break;
    }
    case 'P3_S17_SkipAtNinePM': {
      // Spare stark drafting margins with vertical time-index hairlines
      drawDraftingRuler(ctx, -1, ruleCol, 0);
      drawDraftingRuler(ctx, 1, ruleCol, 0);
      ctx.font = '600 13px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.fillText('21:00 // IDLE', 100, 540);
      ctx.textAlign = 'right';
      ctx.fillText('CHOICE: UNSTARTED', 1820, 540);
      break;
    }
    case 'P3_S18_WallRehook20s': {
      // Panoramic chapter progress rail lighting [04] + crisp |--|--|--| right-wing ruler tick rail (Sheet 02 S18!)
      const railP = clamp(extra.railP || 0);
      ctx.strokeStyle = 'rgba(202,198,190,0.54)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64, 540); ctx.lineTo(CORRIDOR.x0 - 26, 540);
      ctx.moveTo(CORRIDOR.x1 + 26, 540); ctx.lineTo(1856, 540);
      ctx.stroke();
      // Left: [01] [02] [03] [04] crisp badges
      const chips = [
        { l: '01', x: 130, col: P.mutedDark },
        { l: '02', x: 245, col: P.blue },
        { l: '03', x: 360, col: P.violet },
        { l: '04', x: 475, col: P.signal },
      ];
      chips.forEach((c) => {
        const is04 = c.l === '04';
        ctx.fillStyle = is04 ? P.signal : P.ink;
        ctx.fillRect(c.x - 36, 518, 72, 44);
        rectStroke(ctx, c.x - 36, 518, 72, 44, is04 ? 2.5 : 2, is04 ? P.paper : c.col);
        ctx.font = '700 18px "Spline Sans Mono", monospace';
        ctx.fillStyle = is04 ? P.ink : c.col;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`[${c.l}]`, c.x, 541);
      });
      // Right: crisp technical ruler tick rail (|--|--|--|) + CH.04 -> CH.05 nodes
      ctx.strokeStyle = 'rgba(202,198,190,0.60)';
      ctx.lineWidth = 2.4;
      for (let rx = CORRIDOR.x1 + 52; rx <= 1836; rx += 42) {
        const tall = ((rx - (CORRIDOR.x1 + 52)) / 42) % 2 === 0;
        ctx.beginPath();
        ctx.moveTo(rx, 540 - (tall ? 26 : 12));
        ctx.lineTo(rx, 540 + (tall ? 26 : 12));
        ctx.stroke();
      }
      ctx.fillStyle = P.signal;
      ctx.fillRect(CORRIDOR.x1 + 26, 537.5, 224 * railP, 5);
      ctx.beginPath(); ctx.arc(1510, 540, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7A766E';
      ctx.beginPath(); ctx.arc(1730, 540, 9, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 17px "Spline Sans Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = P.signal; ctx.fillText('CH.04', 1510, 584);
      ctx.fillStyle = tickCol; ctx.fillText('CH.05', 1730, 584);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function drawAtmosphere(ctx, t, {
  light = false,
  accent = P.violet,
  shotId = '',
  dur = 81.24,
  vignette = 0.20,
  extra = {},
} = {}) {
  const W = 1920;
  const H = 1080;
  const isInk = !light;
  const ruleCol = isInk ? 'rgba(130, 126, 118, 0.54)' : 'rgba(110, 105, 96, 0.58)';
  const tickCol = isInk ? 'rgba(205, 200, 192, 0.66)' : 'rgba(72, 68, 62, 0.70)';

  ctx.save();
  ctx.fillStyle = light ? P.paper : P.ink;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural wing grid (kept outside 608px center crop)
  ctx.strokeStyle = isInk ? 'rgba(108,104,96,0.18)' : 'rgba(155,149,138,0.28)';
  ctx.lineWidth = 1;
  for (let x = 96; x < CORRIDOR.x0 - 20; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, H);
    ctx.moveTo(W - x, 0); ctx.lineTo(W - x, H);
    ctx.stroke();
  }

  renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, extra });

  // Outer 16:9 viewfinder brackets + dashed 9:16 corridor markers (outside crop!)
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

  // Top-left wing editorial progress rail
  const prog = clamp(t / Math.max(0.01, dur));
  ctx.font = '500 13px "Spline Sans Mono", monospace';
  ctx.fillStyle = tickCol;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ECHO // EP.01  CH.03   ${formatTC(t)} / ${formatTC(dur)}`, 64, 78);
  ctx.fillStyle = ruleCol;
  ctx.fillRect(64, 94, 516, 2);
  ctx.fillStyle = hexToRgba(accent, 0.88);
  ctx.fillRect(64, 94, 516 * prog, 2);

  ctx.textAlign = 'right';
  const chLabel = t < 51.06 ? 'CH.03 // THE BEST-OPTION FREEZE' : (t < 78.26 ? 'CH.03 // THE 3-FILTER CAP' : 'NEXT // CH.04 TEASE');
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
  color = P.paper, highlight = false, highlightColor = P.violet, highlightFg = P.ink,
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

export function drawCircleMaskReveal(ctx, cx, cy, progress, drawContent, { maxR = 1220, ringColor = P.violet, ringW = 14 } = {}) {
  const p = clamp(progress);
  if (p <= 0.001) return;
  const r = easeOutExpo(p) * maxR;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.save();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(2, ringW * (1 - p * 0.72));
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

export function drawPullDownReveal(ctx, progress, drawContent, { barColor = P.violet, upward = false } = {}) {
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

export function drawCaliperWipe(ctx, progress, drawContent, { barColor = P.blue } = {}) {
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

export function drawSideBarWipe(ctx, progress, drawContent, { barColor = P.violetDeep, fromLeft = true } = {}) {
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

export function drawDiagonalWipe(ctx, progress, drawContent, { accent = P.crimson, angle = 260, reverse = false } = {}) {
  const p = snapOut(clamp(progress));
  if (p <= 0.001) return;
  const sweep = lerp(-angle - 40, 1920 + angle + 40, p);
  ctx.save();
  ctx.beginPath();
  if (!reverse) { ctx.moveTo(0, 0); ctx.lineTo(sweep, 0); ctx.lineTo(sweep - angle, 1080); ctx.lineTo(0, 1080); }
  else { const x = 1920 - sweep; ctx.moveTo(1920, 0); ctx.lineTo(x, 0); ctx.lineTo(x + angle, 1080); ctx.lineTo(1920, 1080); }
  ctx.closePath(); ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.save();
    ctx.strokeStyle = accent; ctx.lineWidth = 10;
    ctx.beginPath();
    if (!reverse) { ctx.moveTo(sweep, 0); ctx.lineTo(sweep - angle, 1080); }
    else { const x = 1920 - sweep; ctx.moveTo(x, 0); ctx.lineTo(x + angle, 1080); }
    ctx.stroke();
    ctx.restore();
  }
}

export function drawCursorArrow(ctx, x, y, scale = 1, fill = P.paper, stroke = P.ink, angle = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.lineTo(15, 48); ctx.lineTo(28, 74);
  ctx.lineTo(39, 69); ctx.lineTo(26, 43); ctx.lineTo(45, 43); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 3.5; ctx.strokeStyle = stroke; ctx.lineJoin = 'miter'; ctx.stroke(); }
  ctx.restore();
}

// Strict corridor-safe stylised caption drawer using active shot semantic accent!
export function drawCorridorCaption(ctx, t, pages, { FONT } = {}) {
  const page = pages.find((p) => t >= p.s - 0.025 && t <= p.e + 0.085);
  if (!page) return;
  let accent = P.violet;
  let activeFg = P.ink;
  let y = 958;
  if (t >= 7.12 && t < 25.80) {
    accent = P.blue;
    activeFg = P.ink;
  } else if ((t >= 25.80 && t < 32.74) || (t >= 36.36 && t < 51.06) || (t >= 53.88 && t < 55.60)) {
    accent = P.crimsonHot;
    activeFg = P.paper;
  } else if (t >= 78.26) {
    accent = P.signal;
    activeFg = P.ink;
    y = 892; // sit cleanly ABOVE "NEXT: CH. 04 · THE 20-SECOND WALL" bottom rail!
  }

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
