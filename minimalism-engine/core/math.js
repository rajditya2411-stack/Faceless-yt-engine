// Minimalism Engine — Deterministic Math, Easing, Springs & Noise
// Every animation frame is a pure function of time `t`. Zero Math.random().

import { measuredEases } from '../../shared/motion.js';
export { spring } from '../../shared/spring.js';

export const TAU = Math.PI * 2;
export const PI = Math.PI;
export const DEG = PI / 180;

export const clamp = (v, a = 0, b = 1) => {
  const n = +v;
  if (Number.isNaN(n)) return a;
  return n < a ? a : n > b ? b : n;
};

export const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
export const lerpUnclamped = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (Math.abs(b - a) < 1e-8 ? 0 : clamp((v - a) / (b - a), 0, 1));
export const seg = (t, a, b) => (Math.abs(b - a) < 1e-8 ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1));
export const smoothstep = (t, a = 0, b = 1) => {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
};

// Non-linear studio easings (never robotic linear for UI/cameras/characters)
export const ez = {
  ...measuredEases,
  in2: (u) => { u = clamp(u); return u * u; },
  out2: (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); },
  in3: (u) => { u = clamp(u); return u * u * u; },
  out3: (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 3); },
  inout3: (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
  out4: (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 4); },
  outExpo: (u) => { u = clamp(u); return u >= 1 ? 1 : u <= 0 ? 0 : 1 - Math.pow(2, -10 * u); },
  inoutExpo: (u) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2;
  },
  back: (u, s = 1.55) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  },
  inBack: (u, s = 1.55) => {
    u = clamp(u);
    return (s + 1) * u * u * u - s * u * u;
  },
  spring: (u, decay = 6.5, freq = 11.5) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.exp(-decay * u) * Math.cos(freq * u);
  },
  // Smooth damped impulse (e.g. recoil or landing squash)
  impulse: (dt, decay = 8, freq = 18) => {
    if (dt <= 0) return 0;
    return Math.exp(-decay * dt) * Math.sin(freq * dt);
  },
  // Smooth cubic-bezier evaluator (0..1 -> 0..1)
  bezier: (x1, y1, x2, y2) => (u) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    let t = u;
    for (let i = 0; i < 6; i++) {
      const xt = ((ax * t + bx) * t + cx) * t - u;
      const dxt = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(dxt) < 1e-6) break;
      t = clamp(t - xt / dxt, 0, 1);
    }
    return ((ay * t + by) * t + cy) * t;
  },
};

export const SWISS_EASE = ez.bezier(0.22, 1, 0.36, 1);

// Deterministic PRNG (xoshiro128** seeded from number or string)
export function hashStr(s) {
  s = String(s);
  let h = 0x9e3779b1;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x85ebca6b);
    h ^= h >>> 13;
  }
  return h >>> 0;
}

const rotl = (x, k) => (x << k) | (x >>> (32 - k));

export function rng(seed = 1) {
  const s = typeof seed === 'number' ? seed >>> 0 : hashStr(seed);
  let a = (s ^ 0xa5a5a5a5) >>> 0;
  let b = (Math.imul(s, 0x27d4eb2d) >>> 0) || 1;
  let c = (0x165667b1 ^ s) >>> 0;
  let d = (rotl(s, 7) >>> 0) || 7;
  const r = () => {
    const res = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0;
    const t = b << 9;
    c ^= a; d ^= b; b ^= c; a ^= d; c ^= t; d = rotl(d, 11);
    return res / 4294967296;
  };
  for (let i = 0; i < 8; i++) r();
  r.in = (lo, hi) => lo + r() * (hi - lo);
  r.int = (lo, hi) => Math.floor(lo + r() * (hi - lo + 1));
  r.pick = (arr) => arr[(r() * arr.length) | 0];
  r.sign = () => (r() < 0.5 ? -1 : 1);
  return r;
}

export function noise1(seed = 'n1') {
  const r = rng(seed);
  const v = Float32Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerpUnclamped(v[i & 255], v[(i + 1) & 255], u);
  };
}

export function fbm1(seed = 'fbm', octaves = 3) {
  const octs = Array.from({ length: octaves }, (_, k) => noise1(`${seed}_${k}`));
  return (x) => {
    let sum = 0, amp = 0.5, freq = 1, norm = 0;
    for (let k = 0; k < octs.length; k++) {
      sum += octs[k](x * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return sum / (norm || 1);
  };
}

// Natural periodic blink (returns 0 = open, 1 = closed)
export function blinkAt(t, offset = 0.4, period = 3.6) {
  const p = ((t + offset) % period + period) % period;
  if (p > 0.14) return 0;
  return Math.sin((p / 0.14) * PI);
}

// Speech lip-sync modulation (deterministic pseudo-syllable cadence)
export function talkAt(t, active = true) {
  if (!active) return 0;
  const s = Math.sin(t * 19.5) * 0.5 + Math.sin(t * 31.2 + 1.1) * 0.35 + Math.cos(t * 11.3) * 0.15;
  return clamp((s + 0.5) * 0.72, 0, 1);
}

// Two-bone 2D IK solver (great for hands reaching props, giant hand, or feet!)
export function solveIK(x0, y0, tx, ty, l1, l2, bend = 1) {
  const dx = tx - x0;
  const dy = ty - y0;
  const maxD = Math.max(0.001, l1 + l2 - 0.5);
  const minD = Math.max(0.001, Math.abs(l1 - l2) + 0.5);
  const d = clamp(Math.hypot(dx, dy), minD, maxD);
  const baseA = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const a1 = baseA + bend * Math.acos(cosA);
  const jx = x0 + Math.cos(a1) * l1;
  const jy = y0 + Math.sin(a1) * l1;
  const ex = x0 + (dx / (Math.hypot(dx, dy) || 1)) * d;
  const ey = y0 + (dy / (Math.hypot(dx, dy) || 1)) * d;
  return { joint: [jx, jy], end: [ex, ey] };
}
