// ECHO Ep.01 Upgraded Compositors — Flat Canvas 2D Editorial Engine
// Ink #111110 / Paper #F4F1EA / Signal #F0784A / Burnt #A63E24
// Strict 608x1080 center safe corridor (x: 656..1264) + lush non-essential 16:9 side wings.

export const P = Object.freeze({
  ink: '#111110',
  matte: '#1D1D1A',
  paper: '#F4F1EA',
  paperShade: '#E7E1D6',
  ivory: '#F5F2E9',
  paperText: '#161614',
  signal: '#F0784A',
  signalHot: '#E85D2A',
  burnt: '#A63E24',
  mutedDark: '#A7A39B',
  mutedLight: '#5E5B54',
  ruleDark: '#4A4842',
  ruleLight: '#C7C2B7',
  white: '#FAF8F3',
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
export const t12 = (t) => Math.floor(t * 12) / 12; // Posterized "on twos" tactile cadence

// ---- Named Asymmetric Easing Curves (Zero generic Easy-Ease!) ----
// cubic-bezier(x1, y1, x2, y2) solver (fast Newton-Raphson, exact deterministic output)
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

// Heavy editorial land: fast burst, long weighted settle — cubic-bezier(0.16, 1.0, 0.30, 1.0)
export const snapOut = makeCubicBezier(0.16, 1.0, 0.30, 1.0);
// Fast kinetic strike: cubic-bezier(0.08, 0.96, 0.18, 1.0)
export const whipSlash = makeCubicBezier(0.08, 0.96, 0.18, 1.0);
export const snapEase = snapOut;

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

// Underdamped spring overshoot (ζ=0.62, ω=18) — Momentum ONLY (never combined with bounce!)
export function springOver(p, zeta = 0.62, omega = 18) {
  const t = clamp(p);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const s = t * 0.52; // ~15f natural settle envelope
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const env = Math.exp(-zeta * omega * s);
  return 1 - env * (Math.cos(wd * s) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * s));
}

// Volume-preserving physical collision squash [sx, sy] — Physical impact ONLY!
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

// Damped bounce factor for physical hits (0..1 rebound offset)
export function impactBounce(p) {
  const t = clamp(p);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t - 1.5 / d1) * (t - 1.5 / d1) + 0.75;
  if (t < 2.5 / d1) return n1 * (t - 2.25 / d1) * (t - 2.25 / d1) + 0.9375;
  return n1 * (t - 2.625 / d1) * (t - 2.625 / d1) + 0.984375;
}

export function seg(t, a, b, ease = snapOut) {
  return ease(invLerp(a, b, t));
}

export function shakeOffset(t, hitT, amp = 5, dur = 0.14) {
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

// ---- Deterministic Analog Grain Tile (15fps "on twos" for tactile print texture) ----
let _grainDark = null;
let _grainLight = null;
function makeGrainTile(isLight) {
  const size = 180;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const g = cv.getContext('2d');
  let seed = isLight ? 4219 : 7331;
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
      d[i + 2] = tone - 6;
      d[i + 3] = isLight ? Math.floor((v - 0.60) * 32) : Math.floor((v - 0.60) * 28);
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

function drawCornerBrackets(ctx, x, y, w, h, len = 24) {
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  // Top-right
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  // Bottom-left
  ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
  // Bottom-right
  ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawSwissCross(ctx, x, y, r = 16, lw = 2) {
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
  ctx.stroke();
}

// ---- Shot-Reactive 16:9 Wing Motifs (LAYER W2 — strictly non-essential ambient craft!) ----
function drawPerspectiveHallway(ctx, t, { isInk, shift = 0 } = {}) {
  const col = isInk ? 'rgba(202, 198, 190, 0.44)' : 'rgba(78, 74, 68, 0.44)';
  const railCol = isInk ? 'rgba(182, 178, 170, 0.36)' : 'rgba(94, 91, 84, 0.36)';
  ctx.save();
  // Left & right vanishing corridors flanking the 608px center crop
  const vanishX = CORRIDOR.cx;
  const vanishY = 540;
  // Outer ceiling & floor converging rays clipped to side wings
  for (const side of [-1, 1]) {
    const outerX = side < 0 ? 0 : 1920;
    ctx.save();
    ctx.beginPath();
    ctx.rect(side < 0 ? 0 : CORRIDOR.x1 + 16, 0, side < 0 ? CORRIDOR.x0 - 16 : 1920 - (CORRIDOR.x1 + 16), 1080);
    ctx.clip();

    // Converging perspective guide rails (crisp ceiling/floor hallway depth)
    ctx.strokeStyle = railCol;
    ctx.lineWidth = 2.4;
    for (const fy of [36, 1044]) {
      ctx.beginPath();
      ctx.moveTo(outerX, fy);
      ctx.lineTo(vanishX, vanishY);
      ctx.stroke();
    }
    // 5 receding toll-gate door frames on each side wing (crisp Neon Board 01 S01/S04!)
    const baseDepths = [0.18, 0.33, 0.49, 0.66, 0.84];
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < baseDepths.length; i++) {
      const d = baseDepths[i];
      const u = clamp(d + ((shift * 0.14) % 0.14));
      const xFar = lerp(vanishX, outerX, u);
      const xNear = lerp(vanishX, outerX, Math.min(1, u + 0.105));
      const halfHFar = lerp(110, 495, u);
      const halfHNear = lerp(110, 495, Math.min(1, u + 0.105));
      ctx.globalAlpha = 0.42 + u * 0.54;
      ctx.beginPath();
      ctx.moveTo(xFar, vanishY - halfHFar);
      ctx.lineTo(xNear, vanishY - halfHNear);
      ctx.lineTo(xNear, vanishY + halfHNear);
      ctx.lineTo(xFar, vanishY + halfHFar);
      ctx.closePath();
      ctx.stroke();
      // Inner door jamb depth stripe
      const xMid = lerp(xFar, xNear, 0.16);
      const hMid = lerp(halfHFar, halfHNear, 0.16);
      ctx.beginPath();
      ctx.moveTo(xMid, vanishY - hMid);
      ctx.lineTo(xMid, vanishY + hMid);
      ctx.stroke();
      // Bold gate handle notch
      const hx = lerp(xFar, xNear, 0.58);
      const hSize = lerp(14, 34, u);
      ctx.fillStyle = col;
      ctx.fillRect(hx - 3.5, vanishY - hSize * 0.5, 7, hSize);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawMillimeterRuler(ctx, side, t, { col, tickCol, scroll = 0, miniBars = false, ticksOnly = false } = {}) {
  const edgeX = side < 0 ? 52 : 1868;
  const dir = side < 0 ? 1 : -1;
  ctx.save();
  ctx.strokeStyle = col;
  ctx.fillStyle = tickCol;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(edgeX, 130);
  ctx.lineTo(edgeX, 950);
  ctx.stroke();

  const step = 18;
  const off = ((scroll % step) + step) % step;
  for (let y = 130 + off; y <= 950; y += step) {
    const idx = Math.round((y - 130 - off) / step);
    const isMajor = idx % 5 === 0;
    const len = isMajor ? 36 : 15;
    ctx.lineWidth = isMajor ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(edgeX, y);
    ctx.lineTo(edgeX + dir * len, y);
    ctx.stroke();
  }
  if (!ticksOnly && miniBars) {
    // S02 crisp side telemetry equalizer bars (matches Neon Board 01 S02!)
    const baseY = 540;
    const xStart = side < 0 ? 168 : 1496;
    for (let i = 0; i < 12; i++) {
      const h = 14 + Math.abs(Math.sin(t * 2.8 + i * 0.65 + (side > 0 ? 1.4 : 0))) * 46;
      ctx.fillStyle = i === 2 || i === 8 ? 'rgba(240,120,74,0.72)' : tickCol;
      ctx.fillRect(xStart + i * 19, baseY - h, 7, h);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(xStart - 20, baseY);
    ctx.lineTo(xStart + 236, baseY);
    ctx.stroke();
  }
  ctx.restore();
}

function renderShotWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, intensity = 0, t = 0, progress = 0, extra = {} }) {
  ctx.save();
  switch (shotId) {
    case 'S01_HookSlam':
      drawPerspectiveHallway(ctx, t, { isInk, shift: t * 0.25 });
      break;
    case 'S04_BreakFive':
      drawPerspectiveHallway(ctx, t, { isInk, shift: t * 0.8 });
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, ticksOnly: true });
      break;
    case 'S02_FiveTolls':
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, miniBars: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, miniBars: true });
      break;
    case 'S03_ChargeToll': {
      // Hairline floor datum + vertical ticket perforation ticks (matches Board 01 S03!)
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, scroll: t * 24, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, scroll: t * 24, ticksOnly: true });
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(84, 790); ctx.lineTo(CORRIDOR.x0 - 28, 790);
      ctx.moveTo(CORRIDOR.x1 + 28, 790); ctx.lineTo(1836, 790);
      ctx.stroke();
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(84, 540); ctx.lineTo(CORRIDOR.x0 - 60, 540);
      ctx.moveTo(CORRIDOR.x1 + 60, 540); ctx.lineTo(1836, 540);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'S05_Keycap01': {
      // Crisp horizontal alignment hairlines + CH.01 // 05 right wing index (matches Board 01 S05!)
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 490); ctx.lineTo(CORRIDOR.x0 - 32, 490);
      ctx.moveTo(CORRIDOR.x1 + 32, 490); ctx.lineTo(1872, 490);
      ctx.stroke();
      ctx.font = '700 22px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('CH.01  //  05', CORRIDOR.x1 + 60, 462);
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, ticksOnly: true });
      break;
    }
    case 'S06_BlankDoc': {
      // Crisp expanding concentric stress rings crossing across BOTH wings! (Board 01 S06)
      for (let i = 0; i < 4; i++) {
        const ph = ((t * 0.65 + i * 0.25) % 1);
        const r = lerp(260, 980, ph);
        ctx.strokeStyle = isInk ? 'rgba(240,120,74,0.34)' : `rgba(82,78,72,${((1 - ph) * 0.42 + 0.14).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(CORRIDOR.cx, 500, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      drawSwissCross(ctx, 180, 500, 26, 2.2);
      drawSwissCross(ctx, 1740, 500, 26, 2.2);
      ctx.beginPath();
      ctx.moveTo(48, 500); ctx.lineTo(CORRIDOR.x0 - 24, 500);
      ctx.moveTo(CORRIDOR.x1 + 24, 500); ctx.lineTo(1872, 500);
      ctx.stroke();
      break;
    }
    case 'S07_NotDistraction': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 26, 540);
      ctx.moveTo(CORRIDOR.x1 + 26, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, ticksOnly: true });
      break;
    }
    case 'S08_StudyCredit': {
      // Crisp archival citation ruler ticks (Board 01 S08!)
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, scroll: t * 22, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, scroll: t * 22, ticksOnly: true });
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(90, 540); ctx.lineTo(CORRIDOR.x0 - 44, 540);
      ctx.moveTo(CORRIDOR.x1 + 44, 540); ctx.lineTo(1830, 540);
      ctx.stroke();
      break;
    }
    case 'S09_ActuallyHappening': {
      // Crisp steady multi-ring radar bullseye + pulsing orange wave + bold crosshair! (Board 01 S09)
      for (const r of [240, 380, 520, 670, 820]) {
        ctx.strokeStyle = 'rgba(182,178,170,0.34)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(CORRIDOR.cx, 525, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 2; i++) {
        const ph = ((t * 0.95 + i * 0.5) % 1);
        const r = lerp(160, 1080, easeOutExpo(ph));
        ctx.strokeStyle = `rgba(240,120,74,${((1 - ph) * 0.55).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(CORRIDOR.cx, 525, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(48, 525); ctx.lineTo(CORRIDOR.x0 - 20, 525);
      ctx.moveTo(CORRIDOR.x1 + 20, 525); ctx.lineTo(1872, 525);
      ctx.stroke();
      drawSwissCross(ctx, 145, 525, 28, 2.4);
      drawSwissCross(ctx, 1775, 525, 28, 2.4);
      break;
    }
    case 'S10_MoodRepair': {
      // Bold architectural PCB / circuit-board bus traces extending across BOTH wings! (Board 01 S10)
      ctx.strokeStyle = 'rgba(72, 68, 62, 0.48)';
      ctx.lineWidth = 2.8;
      const ys = [415, 488, 562, 635];
      for (const side of [-1, 1]) {
        ys.forEach((yy, idx) => {
          const sx = side < 0 ? 0 : 1920;
          const midX = side < 0 ? 210 + idx * 78 : 1710 - idx * 78;
          const ex = side < 0 ? CORRIDOR.x0 - 22 : CORRIDOR.x1 + 22;
          const dy = idx % 2 === 0 ? -28 : 28;
          ctx.beginPath();
          ctx.moveTo(sx, yy);
          ctx.lineTo(midX, yy);
          ctx.lineTo(midX - side * 38, yy + dy);
          ctx.lineTo(ex, yy + dy);
          ctx.stroke();
          // Bold hollow terminal node dot
          ctx.fillStyle = P.paper;
          ctx.beginPath();
          ctx.arc(midX, yy, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Moving orange data pulse along bus
          const ph = ((t * 0.72 + idx * 0.23) % 1);
          const px = lerp(sx, ex, ph);
          const py = Math.abs(px - sx) < Math.abs(midX - sx) ? yy : yy + dy;
          ctx.fillStyle = 'rgba(240,120,74,0.82)';
          ctx.fillRect(px - 10, py - 3.5, 20, 7);
        });
      }
      break;
    }
    case 'S11_AlarmNeedle': {
      // Bold symmetrical dual-wing audio waveform proportional to needle angle! (Board 02 S11)
      const bars = 26;
      const baseY = 540;
      const ampBase = 14 + 78 * clamp(intensity);
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(64, baseY); ctx.lineTo(626, baseY);
      ctx.moveTo(1294, baseY); ctx.lineTo(1856, baseY);
      ctx.stroke();
      for (let i = 0; i < bars; i++) {
        const env = Math.sin(((i + 0.5) / bars) * Math.PI);
        const h = 10 + Math.abs(Math.sin(i * 0.65 + t * (6 + 9 * intensity))) * ampBase * (0.35 + 0.65 * env);
        const lx = 70 + i * 21.5;
        const rx = 1850 - i * 21.5;
        ctx.fillStyle = intensity > 0.72 && i % 3 === 0 ? 'rgba(240,120,74,0.88)' : 'rgba(196,192,184,0.62)';
        ctx.fillRect(lx, baseY - h, 6, h * 2);
        ctx.fillRect(rx - 6, baseY - h, 6, h * 2);
      }
      break;
    }
    case 'S12_FastestPainkiller': {
      // Crisp horizontal ruler ticks left & subtle dark guide under Signal wedge right (Board 02 S12)
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: 'rgba(17,17,16,0.34)', tickCol: 'rgba(17,17,16,0.44)', ticksOnly: true });
      break;
    }
    case 'S13_SeesawReliefGuilt': {
      // Crisp radial protractor angle ticks (-22°..+22°) flanking both ends of the seesaw arc! (Board 02 S13)
      ctx.strokeStyle = 'rgba(196,192,184,0.52)';
      ctx.lineWidth = 2.2;
      for (const side of [-1, 1]) {
        const cx = CORRIDOR.cx;
        const cy = 575;
        const rOuter = 850;
        const rInner = 635;
        const baseAng = side < 0 ? Math.PI : 0;
        for (let k = -5; k <= 5; k++) {
          const ang = baseAng + k * 0.075;
          const x1 = cx + Math.cos(ang) * rInner;
          const y1 = cy + Math.sin(ang) * rInner;
          const x2 = cx + Math.cos(ang) * rOuter;
          const y2 = cy + Math.sin(ang) * rOuter;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, rOuter, baseAng - 0.375, baseAng + 0.375);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, rInner, baseAng - 0.375, baseAng + 0.375);
        ctx.stroke();
      }
      break;
    }
    case 'S14_SmartPeopleAlarm': {
      // Bold symmetrical expanding curved acoustic decibel arcs pulsing outward! (Board 02 S14)
      const spd = 0.55 + intensity * 0.85;
      const n = 5;
      for (const side of [-1, 1]) {
        for (let i = 0; i < n; i++) {
          const ph = ((t * spd + i / n) % 1);
          const r = lerp(320, 900, ph);
          ctx.strokeStyle = intensity > 0.72
            ? `rgba(166, 62, 36, ${((1 - ph) * 0.44 + 0.14).toFixed(3)})`
            : `rgba(74, 70, 64, ${((1 - ph) * 0.42 + 0.12).toFixed(3)})`;
          ctx.lineWidth = 3.0 + (1 - ph) * 2.2;
          ctx.beginPath();
          const base = side < 0 ? Math.PI : 0;
          ctx.arc(CORRIDOR.cx, 540, r, base - 0.54, base + 0.54);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(56, 540); ctx.lineTo(CORRIDOR.x0 - 24, 540);
      ctx.moveTo(CORRIDOR.x1 + 24, 540); ctx.lineTo(1864, 540);
      ctx.stroke();
      break;
    }
    case 'S15_StopAsking': {
      ctx.strokeStyle = ruleCol;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 24, 540);
      ctx.moveTo(CORRIDOR.x1 + 24, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      drawSwissCross(ctx, 260, 540, 24, 2.2);
      drawSwissCross(ctx, 1660, 540, 24, 2.2);
      break;
    }
    case 'S16_StartAsking': {
      // Crisp Swiss + crosshairs snapping into alignment on "FEELING" (Board 02 S16)
      const snap = clamp(extra.snap || 0);
      const driftX = lerp(42, 0, snap);
      ctx.strokeStyle = snap > 0.5 ? 'rgba(166,62,36,0.52)' : ruleCol;
      const pts = [
        [200 - driftX, 270], [470 - driftX, 540], [200 - driftX, 810],
        [1720 + driftX, 270], [1450 + driftX, 540], [1720 + driftX, 810],
      ];
      pts.forEach(([px, py]) => drawSwissCross(ctx, px, py, 28, 2.4));
      ctx.strokeStyle = ruleCol;
      ctx.setLineDash([12, 10]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 20, 540);
      ctx.moveTo(CORRIDOR.x1 + 20, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'S17_TrashDraftTool': {
      // Bolder scrolling 90s stopwatch waveform tick-ruler across dark wings! (Board 02 S17)
      const off = (t * 48) % 24;
      ctx.strokeStyle = 'rgba(196,192,184,0.48)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(48, 540); ctx.lineTo(CORRIDOR.x0 - 26, 540);
      ctx.moveTo(CORRIDOR.x1 + 26, 540); ctx.lineTo(1872, 540);
      ctx.stroke();
      for (const [xStart, xEnd] of [[60, CORRIDOR.x0 - 36], [CORRIDOR.x1 + 36, 1860]]) {
        for (let x = xStart + 24 - off; x <= xEnd; x += 24) {
          const idx = Math.floor((x + t * 48) / 24);
          const major = idx % 5 === 0;
          const th = major ? 44 : 18 + Math.abs(Math.sin(idx * 0.9)) * 18;
          ctx.beginPath();
          ctx.moveTo(x, 540 - th);
          ctx.lineTo(x, 540 + th);
          ctx.stroke();
        }
      }
      ctx.font = '600 17px "Spline Sans Mono", monospace';
      ctx.fillStyle = tickCol;
      ctx.textAlign = 'left';
      ctx.fillText('01:30  →  00:00', 64, 476);
      ctx.textAlign = 'right';
      ctx.fillText('12 FPS SCRATCHPAD', 1856, 476);
      break;
    }
    case 'S18_MomentumTakeover': {
      drawMillimeterRuler(ctx, -1, t, { col: ruleCol, tickCol, scroll: -t * 40, ticksOnly: true });
      drawMillimeterRuler(ctx, 1, t, { col: ruleCol, tickCol, scroll: -t * 40, ticksOnly: true });
      break;
    }
    case 'S19_HourglassRehook': {
      // Bold panoramic chapter timeline rail (01 ●━━━○ 02) across dark wings! (Board 02 S19)
      const active2 = extra.deadlineHit ? 1 : 0;
      ctx.strokeStyle = 'rgba(198,194,186,0.58)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(64, 540); ctx.lineTo(CORRIDOR.x0 - 26, 540);
      ctx.moveTo(CORRIDOR.x1 + 26, 540); ctx.lineTo(1856, 540);
      ctx.stroke();

      // Left wing: CH.01 completed node
      ctx.fillStyle = P.signal;
      ctx.beginPath(); ctx.arc(210, 540, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.paper;
      ctx.beginPath(); ctx.arc(460, 540, 9, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 17px "Spline Sans Mono", monospace';
      ctx.fillStyle = P.signal;
      ctx.textAlign = 'center';
      ctx.fillText('CH.01', 210, 582);
      ctx.fillStyle = tickCol;
      ctx.fillText('START', 460, 582);

      // Right wing: CH.02 → CH.05 nodes lighting CH.02 on DEADLINE MISSED
      const progLine = clamp(extra.railP || 0);
      ctx.fillStyle = P.signal;
      ctx.fillRect(CORRIDOR.x1 + 26, 537.5, 224 * progLine, 5);
      ctx.fillStyle = active2 ? P.signal : P.paper;
      ctx.beginPath(); ctx.arc(1490, 540, active2 ? 14 : 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#75726A';
      ctx.beginPath(); ctx.arc(1710, 540, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = active2 ? P.signal : tickCol;
      ctx.fillText('CH.02', 1490, 582);
      ctx.fillStyle = tickCol;
      ctx.fillText('CH.03—05', 1710, 582);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function drawAtmosphere(ctx, t, {
  light = false,
  shotId = '',
  dur = 89.02,
  intensity = 0,
  vignette = 0.22,
  extra = {},
  hideWings = false,
} = {}) {
  const W = 1920;
  const H = 1080;
  const isInk = !light;
  const ruleCol = isInk ? 'rgba(130, 126, 118, 0.56)' : 'rgba(110, 105, 96, 0.62)';
  const tickCol = isInk ? 'rgba(205, 200, 192, 0.68)' : 'rgba(72, 68, 62, 0.72)';

  ctx.save();
  ctx.fillStyle = light ? P.paper : P.ink;
  ctx.fillRect(0, 0, W, H);

  if (!hideWings) {
    // Subtle architectural grid strictly inside outer wings (crisp drafting presence)
    ctx.strokeStyle = isInk ? 'rgba(108,104,96,0.18)' : 'rgba(155,149,138,0.28)';
    ctx.lineWidth = 1;
    for (let x = 96; x < CORRIDOR.x0 - 20; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, H);
      ctx.moveTo(W - x, 0); ctx.lineTo(W - x, H);
      ctx.stroke();
    }

    // LAYER W2: Shot-reactive ambient wing echoes
    renderShotWingMotif(ctx, shotId, { isInk, ruleCol, tickCol, intensity, t, progress: clamp(t / dur), extra });

    // LAYER W0: Outer 16:9 Swiss viewfinder brackets + vertical corridor datum hairlines (outside 9:16 crop!)
    ctx.strokeStyle = ruleCol;
    ctx.lineWidth = 2.2;
    drawCornerBrackets(ctx, 48, 48, 1824, 984, 30);
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = isInk ? 'rgba(190,185,176,0.34)' : 'rgba(84,80,74,0.34)';
    ctx.beginPath();
    ctx.moveTo(CORRIDOR.x0 - 16, 48); ctx.lineTo(CORRIDOR.x0 - 16, 1032);
    ctx.moveTo(CORRIDOR.x1 + 16, 48); ctx.lineTo(CORRIDOR.x1 + 16, 1032);
    ctx.stroke();
    ctx.setLineDash([]);

    // LAYER W1: Desktop non-essential editorial progress rail (top-left wing x: 64..580)
    const prog = clamp(t / Math.max(0.01, dur));
    ctx.font = '500 13px "Spline Sans Mono", monospace';
    ctx.fillStyle = tickCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ECHO // EP.01   ${formatTC(t)} / 01:31`, 64, 78);
    ctx.fillStyle = ruleCol;
    ctx.fillRect(64, 94, 516, 2);
    ctx.fillStyle = isInk ? 'rgba(240,120,74,0.68)' : 'rgba(166,62,36,0.68)';
    ctx.fillRect(64, 94, 516 * prog, 2);

    ctx.textAlign = 'right';
    const chLabel = t < 21.74 ? 'COLD OPEN // 00' : 'CH.01 // BLANK-PAGE THREAT';
    ctx.fillText(chLabel, 1856, 78);
  }

  // LAYER W3: Procedural tactile analog grain stepped at 15fps ("on twos")
  if (light) {
    if (!_grainLight) _grainLight = makeGrainTile(true);
  } else {
    if (!_grainDark) _grainDark = makeGrainTile(false);
  }
  const tile = light ? _grainLight : _grainDark;
  const gStep = Math.floor(t * 15);
  const ox = (gStep * 53) % tile.width;
  const oy = (gStep * 37) % tile.height;
  ctx.globalAlpha = 0.92;
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat) {
    ctx.save();
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, W, H);
    ctx.restore();
  }

  // Subtle radial edge vignette keeping center crisp
  if (vignette > 0) {
    ctx.globalAlpha = vignette;
    const grad = ctx.createRadialGradient(CORRIDOR.cx, CORRIDOR.cy, 310, CORRIDOR.cx, CORRIDOR.cy, 1140);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, light ? 'rgba(22,22,20,0.08)' : 'rgba(0,0,0,0.52)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// Sharp tapered wedge polygon whip-slash with 3 trailing smear ghosts (Boards 01–02 S04/S07/S15!)
export function drawWhipSlash(ctx, x0, y0, x1, y1, progress, {
  color = P.signal,
  lw = 16,
  fullBleed = false,
} = {}) {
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
    const hw = width * 0.62;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    // Razor-sharp pointed tail -> thick waist -> razor-sharp pointed nose!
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

// Fast Canvas 2D motion-blur directional smear for kinetic entrances
export function drawMotionBlurText(ctx, text, x, y, font, color, {
  align = 'center',
  baseline = 'middle',
  maxW = 540,
  dx = 0,
  dy = 0,
  alpha = 1,
  samples = 3,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const speed = Math.hypot(dx, dy);
  if (speed > 3) {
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
  size = 96,
  weight = 900,
  family = '"Barlow Condensed", sans-serif',
  color = P.paper,
  highlight = false,
  highlightColor = P.signal,
  highlightFg = P.ink,
  highlightHalf = false,
  fromX = 0,
  fromY = 64,
  align = 'center',
  maxW = CORRIDOR.innerW,
  ease = snapOut,
  skew = 0,
  alphaOut = 1,
  padXOverride = null,
} = {}) {
  const pRaw = clamp(progress);
  if (pRaw <= 0.001) return;
  const p = ease(pRaw);
  const rem = 1 - p;
  const ox = fromX * rem;
  const oy = fromY * rem;
  const dx = -fromX * (1 - pRaw) * 0.72;
  const dy = -fromY * (1 - pRaw) * 0.72;

  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  const metrics = ctx.measureText(text);
  const padX = highlight ? (padXOverride !== null ? padXOverride : Math.max(14, size * 0.16)) : 0;
  const padY = highlight ? Math.max(8, size * 0.10) : 0;
  // Constrain glyph width so the FULL highlight box stays strictly inside maxW!
  const innerMaxW = maxW > 0 ? Math.max(60, maxW - padX * 2) : 0;
  const scaleW = innerMaxW > 0 && metrics.width > innerMaxW ? innerMaxW / metrics.width : 1;
  const drawnW = metrics.width * scaleW;
  const alpha = Math.min(1, pRaw * 4.0) * alphaOut;

  ctx.translate(x + ox, y + oy);
  if (skew) ctx.transform(1, 0, skew * rem, 1, 0, 0);

  if (highlight) {
    const bx = align === 'center' ? -drawnW * 0.5 - padX : (align === 'right' ? -drawnW - padX : -padX);
    const bw = drawnW + padX * 2;
    const bh = size * 0.86 + padY * 2;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = highlightColor;
    if (highlightHalf) {
      // Lower half-height editorial marker band (Board 02 S16!)
      ctx.fillRect(bx, 0, bw * snapOut(pRaw * 1.4), bh * 0.44);
    } else {
      ctx.fillRect(bx, -bh * 0.5, bw * snapOut(pRaw * 1.4), bh);
    }
  }

  drawMotionBlurText(
    ctx,
    text,
    0,
    4,
    `${weight} ${size}px ${family}`,
    highlight && !highlightHalf ? highlightFg : color,
    { align, baseline: 'middle', maxW: innerMaxW, dx, dy, alpha },
  );
  ctx.restore();
}

export function drawCircleMaskReveal(ctx, cx, cy, progress, drawContent, { maxR = 1220, ringColor = P.signal, ringW = 14 } = {}) {
  const p = clamp(progress);
  if (p <= 0.001) return;
  const r = easeOutExpo(p) * maxR;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.save();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(2, ringW * (1 - p * 0.72));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawDiagonalWipe(ctx, progress, drawContent, { accent = P.signal, angle = 220, reverse = false } = {}) {
  const p = snapOut(clamp(progress));
  if (p <= 0.001) return;
  const W = 1920;
  const H = 1080;
  const sweep = lerp(-angle - 40, W + angle + 40, p);
  ctx.save();
  ctx.beginPath();
  if (!reverse) {
    ctx.moveTo(0, 0); ctx.lineTo(sweep, 0); ctx.lineTo(sweep - angle, H); ctx.lineTo(0, H);
  } else {
    const x = W - sweep;
    ctx.moveTo(W, 0); ctx.lineTo(x, 0); ctx.lineTo(x + angle, H); ctx.lineTo(W, H);
  }
  ctx.closePath();
  ctx.clip();
  drawContent();
  ctx.restore();
  if (p > 0.01 && p < 0.98) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.beginPath();
    if (!reverse) { ctx.moveTo(sweep, 0); ctx.lineTo(sweep - angle, H); }
    else { const x = W - sweep; ctx.moveTo(x, 0); ctx.lineTo(x + angle, H); }
    ctx.stroke();
    ctx.restore();
  }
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
    ctx.save();
    ctx.fillStyle = barColor;
    ctx.fillRect(0, edgeY - 5, 1920, 10);
    ctx.restore();
  }
}

// Flat geometric crisp cursor arrow (zero 3D)
export function drawCursorArrow(ctx, x, y, scale = 1, fill = P.paper, stroke = P.ink, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 62);
  ctx.lineTo(15, 48);
  ctx.lineTo(28, 74);
  ctx.lineTo(39, 69);
  ctx.lineTo(26, 43);
  ctx.lineTo(45, 43);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'miter';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTollGate(ctx, x, baseY, h, numStr, {
  color = P.signal,
  textColor = P.ink,
  openFrac = 0,
  sliced = false,
  alpha = 1,
} = {}) {
  if (h <= 2 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 18;
  const topY = baseY - h;
  if (sliced) {
    const gap = openFrac * 36;
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.5, topY - gap, w, h * 0.45);
    ctx.fillRect(x - w * 0.5, baseY - h * 0.45 + gap * 0.45, w, h * 0.45);
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 20, topY + h * 0.49);
    ctx.lineTo(x + 20, topY + h * 0.49);
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.5, topY, w, h);
    ctx.fillStyle = P.paper;
    ctx.fillRect(x - w * 0.85, topY - 4, w * 1.7, 6);
  }
  ctx.fillStyle = P.paper;
  ctx.fillRect(x - 22, baseY, 44, 6);
  if (numStr) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 22, baseY + 14, 44, 30);
    ctx.font = '600 18px "Spline Sans Mono", monospace';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, x, baseY + 30);
  }
  ctx.restore();
}

// Crisp flat file folder matching Neon Board 01 S06
export function drawFolder(ctx, x, y, w, h, label, { fill = P.ink, tab = P.ink, border = P.ink, fg = P.paper } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = tab;
  ctx.fillRect(-w * 0.5, -h * 0.5 - 14, w * 0.40, 15);
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.fillStyle = fill;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
  ctx.fillStyle = P.signal;
  ctx.fillRect(-w * 0.5 + 3, -h * 0.5 + 3, w * 0.36, 4);
  if (label) {
    ctx.font = '600 15px "Spline Sans Mono", monospace';
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, h * 0.5 + 20, w + 16);
  }
  ctx.restore();
}

export function drawCouch(ctx, x, y, scale = 1, { fill = P.ink, accent = P.paper, sx = 1, sy = 1 } = {}) {
  // Sharp-cornered chamfered flat cushioned sofa silhouette matching Board 01 S03 (zero arcs!)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * sx, scale * sy);
  ctx.fillStyle = fill;
  // Tapered crisp legs
  ctx.beginPath();
  ctx.moveTo(-92, 34); ctx.lineTo(-78, 34); ctx.lineTo(-82, 54); ctx.lineTo(-96, 54); ctx.closePath();
  ctx.moveTo(78, 34); ctx.lineTo(92, 34); ctx.lineTo(96, 54); ctx.lineTo(82, 54); ctx.closePath();
  ctx.fill();
  // Chamfered twin backrest cushions
  for (const dir of [-1, 1]) {
    const x0 = dir < 0 ? -88 : 4;
    const x1 = dir < 0 ? -4 : 88;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, -46);
    ctx.lineTo(x1 - 8, -46);
    ctx.lineTo(x1, -36);
    ctx.lineTo(x1, 0);
    ctx.lineTo(x0, 0);
    ctx.lineTo(x0, -36);
    ctx.closePath();
    ctx.fill();
  }
  // Base deck & lower plinth
  ctx.fillRect(-102, 0, 204, 38);
  // Chamfered left & right armrests
  for (const dir of [-1, 1]) {
    const outer = dir < 0 ? -114 : 114;
    const inner = dir < 0 ? -84 : 84;
    ctx.beginPath();
    ctx.moveTo(outer + (dir < 0 ? 6 : -6), -20);
    ctx.lineTo(inner + (dir < 0 ? -4 : 4), -20);
    ctx.lineTo(inner, -10);
    ctx.lineTo(inner, 38);
    ctx.lineTo(outer, 38);
    ctx.lineTo(outer, -10);
    ctx.closePath();
    ctx.fill();
  }
  // Crisp Paper piping lines defining cushions & armrests
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-84, 2); ctx.lineTo(84, 2);
  ctx.moveTo(0, -36); ctx.lineTo(0, 24);
  ctx.moveTo(-84, 22); ctx.lineTo(84, 22);
  ctx.moveTo(-84, -10); ctx.lineTo(-84, 26);
  ctx.moveTo(84, -10); ctx.lineTo(84, 26);
  ctx.stroke();
  ctx.restore();
}

// Posterized 12 fps raw hand-drawn scribble lines (reverted to clean wavy strokes per user request)
export function drawScribbleBlock(ctx, x, y, w, h, {
  t = 0,
  lines = 5,
  progress = 1,
  smoothAmt = 0,
  color = P.ink,
  lw = 5,
} = {}) {
  const step = Math.floor(t * 12);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const totalSegs = lines * progress;
  for (let i = 0; i < lines; i++) {
    const lf = clamp(totalSegs - i);
    if (lf <= 0.01) break;
    const ly = y + (i + 0.5) * (h / lines);
    const len = (w * (i === lines - 1 ? 0.68 : 0.90 + ((i * 37) % 11) * 0.008)) * lf;
    const jag = (1 - smoothAmt) * 20;
    ctx.strokeStyle = smoothAmt > 0.35 ? P.signal : color;
    ctx.lineWidth = lw + (smoothAmt > 0.35 ? 2 : 0);
    ctx.beginPath();
    const steps = 22;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = x + f * len;
      const n1 = Math.sin(s * 3.1 + i * 5.7 + step * 0.7 * (1 - smoothAmt));
      const n2 = Math.cos(s * 5.3 - i * 2.9 + step * 1.1 * (1 - smoothAmt));
      const env = Math.sin(f * Math.PI);
      const py = ly + (n1 * 0.62 + n2 * 0.38) * jag * (0.4 + 0.6 * env);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawProgressRail(ctx, t, dur, { light = false } = {}) {
  const frac = clamp(t / Math.max(0.01, dur));
  ctx.save();
  ctx.fillStyle = light ? P.ruleLight : P.ruleDark;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(0, 0, 1920, 4);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = P.signal;
  ctx.fillRect(0, 0, 1920 * frac, 4);
  ctx.restore();
}

// Strict corridor-safe stylised caption drawer (x: 668..1252, never clips 608x1080 crop!)
export function drawCorridorCaption(ctx, t, pages, { FONT } = {}) {
  const page = pages.find((p) => t >= p.s - 0.025 && t <= p.e + 0.085);
  if (!page) return;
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
  ctx.fillStyle = P.signal;
  ctx.fillRect(bx, by, 4, boxH);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let cx = CORRIDOR.cx - m.total * 0.5;
  for (let i = 0; i < page.words.length; i++) {
    const w = page.words[i];
    const active = t >= w.s - 0.025 && t <= w.e + 0.045;
    if (active) {
      ctx.fillStyle = P.signal;
      ctx.fillRect(cx - 5, by + 9, m.ws[i] + 10, boxH - 18);
      ctx.fillStyle = P.ink;
    } else {
      ctx.fillStyle = P.paper;
    }
    ctx.fillText(w.w, cx, y + 1);
    cx += m.ws[i] + m.sp;
  }
  ctx.restore();
}
