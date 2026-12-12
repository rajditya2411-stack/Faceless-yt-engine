// Neubrutalism Engine — Deterministic Math, Easing, Springs & Noise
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
export const seg = (t, a, b) => (Math.abs(b - a) < 1e-8 ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1));
export const smoothstep = (t, a = 0, b = 1) => {
  const u = seg(t, a, b);
  return u * u * (3 - 2 * u);
};

// Punchy Neubrutalist easings (snappy overshoot, springs, exponential slams)
export const ez = {
  ...measuredEases,
  in2: (u) => { u = clamp(u); return u * u; },
  out2: (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); },
  in3: (u) => { u = clamp(u); return u * u * u; },
  out3: (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 3); },
  inout3: (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
  outExpo: (u) => { u = clamp(u); return u >= 1 ? 1 : u <= 0 ? 0 : 1 - Math.pow(2, -10 * u); },
  back: (u, s = 1.95) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  },
  spring: (u, decay = 5.5, freq = 13.5) => {
    u = clamp(u);
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.exp(-decay * u) * Math.cos(freq * u);
  },
  impulse: (dt, decay = 7, freq = 20) => {
    if (dt <= 0) return 0;
    return Math.exp(-decay * dt) * Math.sin(freq * dt);
  },
};

export const BRUTAL_POP = (u) => ez.back(u, 2.05);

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
  return r;
}

export function noise1(seed = 'nb_n1') {
  const r = rng(seed);
  const v = Float32Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerpUnclamped(v[i & 255], v[(i + 1) & 255], u);
  };
}

export function fbm1(seed = 'nb_fbm', octaves = 3) {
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

export function blinkAt(t, offset = 0.3, period = 3.2) {
  const p = ((t + offset) % period + period) % period;
  if (p > 0.12) return 0;
  return Math.sin((p / 0.12) * PI);
}

export function talkAt(t, active = true) {
  if (!active) return 0;
  const s = Math.sin(t * 21.0) * 0.5 + Math.sin(t * 33.4 + 0.9) * 0.35 + Math.cos(t * 12.1) * 0.15;
  return clamp((s + 0.5) * 0.78, 0, 1);
}
