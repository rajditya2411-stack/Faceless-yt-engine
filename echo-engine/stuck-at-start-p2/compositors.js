// ECHO Ep.01 Part 2 Compositors — Semantic Sheet 02 Accent System (Clinical Blue / Cortisol Crimson / Neural Violet)
// Flat Canvas 2D Editorial Engine — Strict 608x1080 center safe corridor (x: 656..1264) + lush 16:9 side wings.

export const P = Object.freeze({
  ink: '#111110',
  matte: '#1D1D1A',
  paper: '#F4F1EA',
  paperShade: '#E7E1D6',
  ivory: '#F5F2E9',
  paperText: '#161614',
  white: '#FAF8F3',
  mutedDark: '#A7A39B',
  mutedLight: '#5E5B54',
  ruleDark: '#4A4842',
  ruleLight: '#C7C2B7',

  // Sheet 02 Semantic Accent Groups (strict ONE accent per shot!)
  blue: '#4A8FE7',         // Clinical Blue — planning, blueprints, data, 1994 study, ×1.6 rule
  blueDeep: '#1B5EB8',     // High-contrast AA blue for thin text on Paper
  blueSoft: '#2E6FC2',     // Secondary stepped blue shade

  crimson: '#B92B27',      // Cortisol Crimson — reality break, 55.5d overrun, $102M, fake relief
  crimsonHot: '#D63D38',   // Crisp highlight crimson on dark Ink
  crimsonDeep: '#8F1E1B',  // Dark crimson contrast on Paper

  violet: '#9D8DF1',       // Neural Violet — Ch. 3 best-option freeze teaser
  violetDeep: '#6B56D6',   // High-contrast violet on Paper

  // Legacy token alias kept minimal for continuity ticks only
  signal: '#F0784A',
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

// Deterministic 15fps analog grain tiles
let _grainDark = null;
let _grainLight = null;
function makeGrainTile(isLight) {
  const size = 180;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const g = cv.getContext('2d');
  let seed = isLight ? 5219 : 8331;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = next();
    if (v > 0.60) {
      const tone = isLight ? 20 : 244;
      d[i] = tone;
      d[i + 1] = tone - 2;
      d[i + 2] = tone - 4;
      d[i + 3] = isLight ? Math.floor((v - 0.60) * 30) : Math.floor((v - 0.60) * 26);
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

function drawCornerBrackets(ctx, x, y, w, h, len = 24) {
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

function drawBlueprintRuler(ctx, side, col, scroll = 0) {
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

// Shot-reactive 16:9 wing motifs (strictly outside 608x1080 crop, matching semantic accent!)
function renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, intensity = 0, extra = {} }) {
  ctx.save();
  const accAlpha = (a) => hexToRgba(accent, a);

  switch (shotId) {
    case 'P2_S01_Keycap02': {
      // Architectural blueprint datum lines + CH.02 // 05 index
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 460); ctx.lineTo(CORRIDOR.x0 - 38, 460);
      ctx.moveTo(CORRIDOR.x1 + 38, 460); ctx.lineTo(1872, 460);
      ctx.stroke();
      drawBlueprintRuler(ctx, -1, ruleCol, t * 14);
      drawBlueprintRuler(ctx, 1, ruleCol, -t * 14);
      ctx.font = '600 18px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.75);
      ctx.textAlign = 'left';
      ctx.fillText('CH.02  //  05', CORRIDOR.x1 + 60, 434);
      ctx.fillStyle = tickCol;
      ctx.fillText('PLANNING ILLUSION', CORRIDOR.x1 + 60, 488);
      break;
    }
    case 'P2_S01B_QuickQuiz': {
      // High-energy starburst drafting ticks fanning out across Paper wings!
      ctx.strokeStyle = accAlpha(0.26);
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + t * 0.6;
        const x1 = CORRIDOR.cx + Math.cos(ang) * 330;
        const y1 = 540 + Math.sin(ang) * 330;
        const x2 = CORRIDOR.cx + Math.cos(ang) * 980;
        const y2 = 540 + Math.sin(ang) * 980;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      ctx.font = '700 18px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.7);
      ctx.textAlign = 'left'; ctx.fillText('?  QUIZ // 01', 88, 540);
      ctx.textAlign = 'right'; ctx.fillText('GUESS FIRST  ?', 1832, 540);
      break;
    }
    case 'P2_S01C_HowWrong': {
      // Urgent flashing Crimson telemetry hazard bars flanking both wings!
      const bars = 20;
      const pulse = 0.45 + 0.55 * Math.sin(t * 16);
      for (let i = 0; i < bars; i++) {
        const env = Math.sin(((i + 0.5) / bars) * Math.PI);
        const h = 14 + Math.abs(Math.sin(i * 0.72 + t * 14)) * 78 * env * (0.6 + 0.4 * pulse);
        ctx.fillStyle = i % 3 === 0 ? accAlpha(0.65) : accAlpha(0.26);
        ctx.fillRect(80 + i * 26, 540 - h, 7, h * 2);
        ctx.fillRect(1840 - i * 26 - 7, 540 - h, 7, h * 2);
      }
      break;
    }
    case 'P2_S02_StudyTrio': {
      drawBlueprintRuler(ctx, -1, ruleCol, t * 20);
      drawBlueprintRuler(ctx, 1, ruleCol, t * 20);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(84, 540); ctx.lineTo(CORRIDOR.x0 - 46, 540);
      ctx.moveTo(CORRIDOR.x1 + 46, 540); ctx.lineTo(1836, 540);
      ctx.stroke();
      ctx.font = '500 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.fillText('JPSP · VOL. 67 (1994)', 88, 514);
      ctx.textAlign = 'right';
      ctx.fillText('PP. 366—381', 1832, 514);
      break;
    }
    case 'P2_S03_ThesisPredict':
    case 'P2_S05_Actual55Days': {
      // Horizontal architectural day-scale tick ruler extending seamlessly into BOTH wings!
      const isActual = shotId === 'P2_S05_Actual55Days';
      const off = (t * (isActual ? 46 : 22)) % 28;
      ctx.strokeStyle = isActual ? accAlpha(0.32) : ruleCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      for (const [x0, x1] of [[72, CORRIDOR.x0 - 40], [CORRIDOR.x1 + 40, 1848]]) {
        for (let x = x0 + 28 - off; x <= x1; x += 28) {
          const major = Math.floor((x + t * 22) / 28) % 4 === 0;
          ctx.beginPath();
          ctx.moveTo(x, 540 - (major ? 30 : 14));
          ctx.lineTo(x, 540 + (major ? 30 : 14));
          ctx.stroke();
        }
      }
      // Subtle pulsing target/warning arcs on S05
      if (isActual) {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.9 + i * 0.33) % 1;
          const r = lerp(310, 920, ph);
          ctx.strokeStyle = accAlpha(((1 - ph) * 0.30).toFixed(3));
          ctx.lineWidth = 2.5;
          for (const side of [-1, 1]) {
            const b = side < 0 ? Math.PI : 0;
            ctx.beginPath();
            ctx.arc(CORRIDOR.cx, 540, r, b - 0.45, b + 0.45);
            ctx.stroke();
          }
        }
      }
      break;
    }
    case 'P2_S04_RealityCheck':
    case 'P2_S06_JustStudents':
    case 'P2_S11_OneEquation': {
      // Sweeping editorial crosshairs + horizontal tension datum across wings
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 24, 540);
      ctx.moveTo(CORRIDOR.x1 + 24, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.15 + i * 0.33) % 1;
        ctx.strokeStyle = accAlpha(((1 - ph) * 0.30).toFixed(3));
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(CORRIDOR.cx, 540, lerp(180, 1080, easeOutExpo(ph)), 0, Math.PI * 2);
        ctx.stroke();
      }
      drawSwissCross(ctx, 180, 540, 22, 2);
      drawSwissCross(ctx, 1740, 540, 22, 2);
      break;
    }
    case 'P2_S07_OperaHouse': {
      // Drafting architectural horizon + faint elevation lines extending across dark wings
      drawBlueprintRuler(ctx, -1, accAlpha(0.28), t * 10);
      drawBlueprintRuler(ctx, 1, accAlpha(0.28), -t * 10);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      for (const yy of [320, 540, 760]) {
        ctx.beginPath();
        ctx.moveTo(84, yy); ctx.lineTo(CORRIDOR.x0 - 30, yy);
        ctx.moveTo(CORRIDOR.x1 + 30, yy); ctx.lineTo(1836, yy);
        ctx.stroke();
      }
      ctx.font = '600 14px "Spline Sans Mono", monospace';
      ctx.fillStyle = accAlpha(0.65);
      ctx.textAlign = 'left';
      ctx.fillText('BENNELONG PT · SYDNEY', 88, 296);
      ctx.textAlign = 'right';
      ctx.fillText('1959 — 1973', 1832, 296);
      break;
    }
    case 'P2_S08_PlanningFallacy': {
      // Snapping drafting crosshairs
      const drift = lerp(38, 0, clamp(extra.snap || 1));
      ctx.strokeStyle = accAlpha(0.38);
      [[200 - drift, 280], [460 - drift, 540], [200 - drift, 800],
       [1720 + drift, 280], [1460 + drift, 540], [1720 + drift, 800]].forEach(([px, py]) => drawSwissCross(ctx, px, py, 24, 2));
      ctx.strokeStyle = ruleCol;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 24, 540);
      ctx.moveTo(CORRIDOR.x1 + 24, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'P2_S09_InsideView':
    case 'P2_S10_FakeRelief': {
      // Faint architectural calendar grid echo in both wings
      const gridCol = shotId === 'P2_S10_FakeRelief' ? accAlpha(0.18) : accAlpha(0.16);
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1.4;
      for (const [x0, x1] of [[72, CORRIDOR.x0 - 36], [CORRIDOR.x1 + 36, 1848]]) {
        for (let y = 200; y <= 880; y += 68) {
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        }
        for (let x = x0; x <= x1; x += 110) {
          ctx.beginPath(); ctx.moveTo(x, 200); ctx.lineTo(x, 880); ctx.stroke();
        }
      }
      // Subtle animated scanner line sweeping calmly down wing calendar
      const scanY = 200 + ((t * 58) % 680);
      ctx.fillStyle = accAlpha(0.32);
      ctx.fillRect(72, scanY, CORRIDOR.x0 - 108, 3);
      ctx.fillRect(CORRIDOR.x1 + 36, scanY, 1848 - (CORRIDOR.x1 + 36), 3);
      break;
    }
    case 'P2_S12_ReframeQuestions': {
      drawBlueprintRuler(ctx, -1, ruleCol, -t * 16);
      drawBlueprintRuler(ctx, 1, ruleCol, t * 16);
      drawSwissCross(ctx, 280, 540, 20, 1.8);
      drawSwissCross(ctx, 1640, 540, 20, 1.8);
      break;
    }
    case 'P2_S13_Multiplier16':
    case 'P2_S14_HonestTimeline': {
      // Dynamic expanding 1.0x -> 1.6x measurement scale across BOTH wings!
      const stretch = clamp(extra.stretch || intensity);
      const bars = 18;
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(72, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1848, 540);
      ctx.stroke();
      for (let i = 0; i < bars; i++) {
        const u = i / (bars - 1);
        const h = lerp(12, 56, stretch) * (0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * 2 + t * 2.4)));
        const lx = 84 + i * 28;
        const rx = 1836 - i * 28;
        ctx.fillStyle = i % 3 === 0 ? accAlpha(0.42) : ruleCol;
        ctx.fillRect(lx, 540 - h, 6, h * 2);
        ctx.fillRect(rx - 6, 540 - h, 6, h * 2);
      }
      break;
    }
    case 'P2_S15_Ch3DoorFan': {
      // Panoramic chapter timeline rail lighting CH.02 complete -> CH.03 Neural Violet!
      ctx.strokeStyle = 'rgba(167,163,155,0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(64, 540); ctx.lineTo(CORRIDOR.x0 - 30, 540);
      ctx.moveTo(CORRIDOR.x1 + 30, 540); ctx.lineTo(1856, 540);
      ctx.stroke();
      // Left: CH.01 + CH.02 dots
      ctx.fillStyle = P.mutedDark;
      ctx.beginPath(); ctx.arc(190, 540, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.blue;
      ctx.beginPath(); ctx.arc(440, 540, 10, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 15px "Spline Sans Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = tickCol; ctx.fillText('CH.01', 190, 578);
      ctx.fillStyle = P.blue; ctx.fillText('CH.02', 440, 578);
      // Right: CH.03 glowing softly flat Neural Violet!
      const progLine = clamp(extra.railP || 0);
      ctx.fillStyle = P.violet;
      ctx.fillRect(CORRIDOR.x1 + 30, 538.5, 210 * progLine, 3);
      ctx.beginPath(); ctx.arc(1500, 540, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.ruleDark;
      ctx.beginPath(); ctx.arc(1720, 540, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.violet; ctx.fillText('CH.03', 1500, 578);
      ctx.fillStyle = tickCol; ctx.fillText('CH.04—05', 1720, 578);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function drawAtmosphere(ctx, t, {
  light = false,
  accent = P.blue,
  shotId = '',
  dur = 75.31,
  intensity = 0,
  vignette = 0.20,
  extra = {},
} = {}) {
  const W = 1920;
  const H = 1080;
  const isInk = !light;
  const ruleCol = isInk ? 'rgba(74, 72, 66, 0.34)' : 'rgba(199, 194, 183, 0.56)';
  const tickCol = isInk ? 'rgba(167, 163, 155, 0.42)' : 'rgba(94, 91, 84, 0.46)';

  ctx.save();
  ctx.fillStyle = light ? P.paper : P.ink;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural wing grid (kept outside 608px center crop)
  ctx.strokeStyle = isInk ? 'rgba(74,72,66,0.14)' : 'rgba(199,194,183,0.22)';
  ctx.lineWidth = 1;
  for (let x = 96; x < CORRIDOR.x0 - 20; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, H);
    ctx.moveTo(W - x, 0); ctx.lineTo(W - x, H);
    ctx.stroke();
  }

  renderWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, accent, t, intensity, extra });

  // Outer 16:9 viewfinder brackets + dashed 9:16 corridor markers (outside crop!)
  ctx.strokeStyle = ruleCol;
  ctx.lineWidth = 1.5;
  drawCornerBrackets(ctx, 48, 48, 1824, 984, 24);
  ctx.setLineDash([8, 10]);
  ctx.strokeStyle = isInk ? 'rgba(167,163,155,0.22)' : 'rgba(94,91,84,0.22)';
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
  ctx.fillText(`ECHO // EP.01  CH.02   ${formatTC(t)} / ${formatTC(dur)}`, 64, 78);
  ctx.fillStyle = ruleCol;
  ctx.fillRect(64, 94, 516, 2);
  ctx.fillStyle = hexToRgba(accent, 0.85);
  ctx.fillRect(64, 94, 516 * prog, 2);

  ctx.textAlign = 'right';
  const chLabel = t < 53.00 ? 'CH.02 // THE PLANNING ILLUSION' : (t < 73.94 ? 'CH.02 // THE 1.6x FIX' : 'NEXT // CH.03 TEASE');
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
  ctx.globalAlpha = 0.90;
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
    grad.addColorStop(1, light ? 'rgba(22,22,20,0.08)' : 'rgba(0,0,0,0.50)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

export function drawWhipSlash(ctx, x0, y0, x1, y1, progress, { color = P.blue, lw = 14, fullBleed = false } = {}) {
  const p = clamp(progress);
  if (p <= 0.005) return;
  const ghosts = [
    { off: -0.22, alpha: 0.09, w: lw * 0.55 },
    { off: -0.14, alpha: 0.22, w: lw * 0.78 },
    { off: -0.07, alpha: 0.42, w: lw * 0.92 },
  ];
  ctx.save();
  ctx.lineCap = fullBleed ? 'butt' : 'square';
  for (const g of ghosts) {
    const gp = whipSlash(clamp(p + g.off));
    if (gp <= 0.01 || p >= 0.99) continue;
    ctx.strokeStyle = color;
    ctx.globalAlpha = g.alpha * (1 - clamp((p - 0.75) * 4));
    ctx.lineWidth = g.w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(lerp(x0, x1, gp), lerp(y0, y1, gp));
    ctx.stroke();
  }
  const mp = whipSlash(p);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(lerp(x0, x1, mp), lerp(y0, y1, mp));
  ctx.stroke();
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
  color = P.paper, highlight = false, highlightColor = P.blue, highlightFg = P.ink,
  fromX = 0, fromY = 64, align = 'center', maxW = CORRIDOR.innerW, ease = snapOut, alphaOut = 1, padXOverride = null,
} = {}) {
  const pRaw = clamp(progress);
  if (pRaw <= 0.001) return;
  const p = ease(pRaw);
  const rem = 1 - p;
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  const metrics = ctx.measureText(text);
  const padX = highlight ? (padXOverride !== null ? padXOverride : Math.max(14, size * 0.16)) : 0;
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

export function drawCircleMaskReveal(ctx, cx, cy, progress, drawContent, { maxR = 1220, ringColor = P.blue, ringW = 14 } = {}) {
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

export function drawDiagonalWipe(ctx, progress, drawContent, { accent = P.blue, angle = 260, reverse = false } = {}) {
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

export function drawPullDownReveal(ctx, progress, drawContent, { barColor = P.blue, upward = false } = {}) {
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
  // Pick single semantic accent matching active shot timeline
  let accent = P.blue;
  let activeFg = P.ink;
  if ((t >= 19.50 && t < 26.20) || (t >= 32.92 && t < 36.90) || (t >= 47.30 && t < 53.00)) {
    accent = P.crimsonHot;
    activeFg = P.paper;
  } else if (t >= 73.94) {
    accent = P.violet;
    activeFg = P.ink;
  }

  const maxBoxW = 580;
  const padX = 20;
  const maxTextW = maxBoxW - padX * 2;
  const y = 958;
  const boxH = 62;

  ctx.save();
  let fs = 34;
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

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(bx + 4, by + 4, boxW, boxH);
  ctx.fillStyle = P.ink;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeStyle = P.ruleDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, boxW, boxH);
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by, 4, boxH);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let cx = CORRIDOR.cx - m.total * 0.5;
  for (let i = 0; i < page.words.length; i++) {
    const w = page.words[i];
    const active = t >= w.s - 0.025 && t <= w.e + 0.045;
    if (active) {
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 5, by + 9, m.ws[i] + 10, boxH - 18);
      ctx.fillStyle = activeFg;
    } else {
      ctx.fillStyle = P.paper;
    }
    ctx.fillText(w.w, cx, y + 1);
    cx += m.ws[i] + m.sp;
  }
  ctx.restore();
}
