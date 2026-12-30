// Minimalism Engine — Cinematic 2D Camera Rig with Depth Parallax & Trauma Shake
import { clamp, lerp, ez, fbm1, DEG, SWISS_EASE } from './math.js';

export const W = 1080;
export const H = 1920;

// Still-First Slideshow Mode: procedural handheld wobble & trauma shakes are isolated/commented below.
export const STATIC_FRAME_MODE = false;

const shakeNoiseX = fbm1('min_cam_sx', 3);
const shakeNoiseY = fbm1('min_cam_sy', 3);
const shakeNoiseR = fbm1('min_cam_sr', 2);

/**
 * Evaluate a camera state from a keyframed spec or dynamic function.
 * spec = {
 *   x, y, zoom, rot (deg),
 *   from: { x, y, zoom, rot }, to: { x, y, zoom, rot }, ease: fn,
 *   static: boolean (opt-in static override; globalThis.__STATIC_FRAME_MODE__ === true also forces static),
 *   drift: 0..1 (subtle handheld breathing, default 0.35),
 *   shakes: [{ at, trauma, dur, freq }],
 *   punches: [{ at, zoom, dur }]
 * }
 */
export function evalCamera(spec, lt, dur, globalT = lt) {
  const fin = (v, fb) => (Number.isFinite(+v) ? +v : fb);
  const safeLt = fin(lt, 0);
  const safeDur = Math.max(1e-4, fin(dur, 1));
  const safeGlobalT = fin(globalT, safeLt);
  const base = { x: W * 0.5, y: H * 0.5, zoom: 1, rot: 0 };
  let cx = fin(spec?.x, base.x);
  let cy = fin(spec?.y, base.y);
  let zoom = fin(spec?.zoom, base.zoom);
  let rot = fin(spec?.rot, base.rot);

  if (spec?.from || spec?.to) {
    const f = { ...base, ...(spec.from || {}) };
    const to = { ...base, ...(spec.to || {}) };
    const ease = spec.ease || SWISS_EASE;
    const u = ease(clamp(safeLt / safeDur));
    cx = lerp(fin(f.x, base.x), fin(to.x, base.x), u);
    cy = lerp(fin(f.y, base.y), fin(to.y, base.y), u);
    zoom = lerp(fin(f.zoom, base.zoom), fin(to.zoom, base.zoom), u);
    rot = lerp(fin(f.rot, base.rot), fin(to.rot, base.rot), u);
  }

  let sx = 0;
  let sy = 0;
  let sr = 0;
  const isStatic = STATIC_FRAME_MODE || globalThis.__STATIC_FRAME_MODE__ === true || spec?.static === true;

  if (!isStatic) {
    const driftAmt = Math.max(0, fin(spec?.drift, 0.35));
    if (driftAmt > 0) {
      cx += (Math.sin(safeGlobalT * 0.9) * 4.5 + shakeNoiseX(safeGlobalT * 0.35) * 2.6) * driftAmt;
      cy += (Math.cos(safeGlobalT * 0.7) * 3.2 + shakeNoiseY(safeGlobalT * 0.32) * 2.0) * driftAmt;
      rot += (Math.sin(safeGlobalT * 0.55) * 0.16 + shakeNoiseR(safeGlobalT * 0.28) * 0.08) * driftAmt;
    }

    if (Array.isArray(spec?.punches)) {
      for (const p of spec.punches) {
        const at = fin(p?.at, NaN);
        if (!Number.isFinite(at)) continue;
        const pDur = Math.max(0.05, fin(p?.dur, 0.35));
        if (safeLt >= at && safeLt <= at + pDur) {
          const u = clamp((safeLt - at) / pDur);
          const env = u < 0.18 ? ez.out3(u / 0.18) : (1 - ez.out2((u - 0.18) / 0.82));
          zoom += fin(p?.zoom, 0.06) * env;
        }
      }
    }

    if (Array.isArray(spec?.shakes)) {
      for (const s of spec.shakes) {
        const at = fin(s?.at, NaN);
        if (!Number.isFinite(at)) continue;
        const sDur = Math.max(0.05, fin(s?.dur, 0.5));
        if (safeLt >= at && safeLt <= at + sDur) {
          const trauma = clamp(fin(s?.trauma, 0.5), 0, 2);
          const freq = Math.max(1, fin(s?.freq, 24));
          const decay = 1 - clamp((safeLt - at) / sDur);
          const mag = trauma * decay * decay;
          sx += (shakeNoiseX(safeGlobalT * freq * 0.18 + 11.3) * 0.6 + Math.sin(safeGlobalT * freq) * 0.4) * 26 * mag;
          sy += (shakeNoiseY(safeGlobalT * freq * 0.19 + 27.1) * 0.6 + Math.cos(safeGlobalT * freq * 1.13) * 0.4) * 22 * mag;
          sr += (shakeNoiseR(safeGlobalT * freq * 0.15 + 41.7) * 0.6 + Math.sin(safeGlobalT * freq * 0.87) * 0.4) * 1.6 * mag;
        }
      }
    }
  }

  return {
    x: cx,
    y: cy,
    zoom: clamp(zoom, 0.35, 4.0),
    rot: rot + sr,
    shakeX: sx,
    shakeY: sy,
  };
}

/**
 * Apply camera transform to ctx for a given parallax depth (0 = sky locked, 1 = action plane, >1 = foreground).
 */
export function withCamera(ctx, cam, depth = 1, fn) {
  ctx.save();
  const dx = (cam.x - W * 0.5) * depth;
  const dy = (cam.y - H * 0.5) * depth;
  const z = 1 + (cam.zoom - 1) * (0.25 + 0.75 * depth);
  const r = cam.rot * DEG * (0.4 + 0.6 * depth);
  const sx = cam.shakeX * (0.3 + 0.7 * depth);
  const sy = cam.shakeY * (0.3 + 0.7 * depth);

  ctx.translate(W * 0.5 + sx, H * 0.5 + sy);
  ctx.rotate(r);
  ctx.scale(z, z);
  ctx.translate(-(W * 0.5 + dx), -(H * 0.5 + dy));
  fn();
  ctx.restore();
}
