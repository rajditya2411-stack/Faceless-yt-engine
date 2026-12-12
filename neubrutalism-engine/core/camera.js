// Neubrutalism Engine — High-Energy 2D Camera Rig with Parallax, Whip-Pan & Trauma Shake
import { clamp, lerp, ez, fbm1, DEG } from './math.js';

export const W = 1080;
export const H = 1920;

// Motion Mode (with opt-in static override via spec.static === true or globalThis.__STATIC_FRAME_MODE__ === true)
export const STATIC_FRAME_MODE = false;

const shakeX = fbm1('nb_cam_sx', 3);
const shakeY = fbm1('nb_cam_sy', 3);
const shakeR = fbm1('nb_cam_sr', 2);

export function evalCamera(spec, lt, dur, globalT = lt) {
  const fin = (v, fb) => (Number.isFinite(+v) ? +v : fb);
  const ltFin = fin(lt, 0);
  const durFin = Math.max(1e-4, fin(dur, 1));
  const gT = fin(globalT, ltFin);
  const base = { x: W * 0.5, y: H * 0.5, zoom: 1, rot: 0 };
  let cx = fin(spec?.x, base.x);
  let cy = fin(spec?.y, base.y);
  let zoom = fin(spec?.zoom, base.zoom);
  let rot = fin(spec?.rot, base.rot);

  if (spec?.from || spec?.to) {
    const f = { ...base, ...(spec.from || {}) };
    const to = { ...base, ...(spec.to || {}) };
    const ease = spec.ease || ez.inout3;
    const u = ease(clamp(ltFin / durFin));
    cx = lerp(fin(f.x, base.x), fin(to.x, base.x), u);
    cy = lerp(fin(f.y, base.y), fin(to.y, base.y), u);
    zoom = lerp(fin(f.zoom, base.zoom), fin(to.zoom, base.zoom), u);
    rot = lerp(fin(f.rot, base.rot), fin(to.rot, base.rot), u);
  }

  let sx = 0, sy = 0, sr = 0;
  const isStatic = STATIC_FRAME_MODE || spec?.static === true || globalThis.__STATIC_FRAME_MODE__ === true;
  if (!isStatic) {
    const driftAmt = Math.max(0, fin(spec?.drift, 0.5));
    if (driftAmt > 0) {
      cx += Math.sin(gT * 1.3) * 4.5 * driftAmt + shakeX(gT * 0.5) * 5 * driftAmt;
      cy += Math.cos(gT * 1.1) * 3.5 * driftAmt + shakeY(gT * 0.45) * 4 * driftAmt;
      rot += Math.sin(gT * 0.85) * 0.22 * driftAmt;
    }

    if (Array.isArray(spec?.punches)) {
      for (const p of spec.punches) {
        if (!p || !Number.isFinite(+p.at)) continue;
        const dt = ltFin - (+p.at);
        const pDur = Math.max(1e-4, fin(p.dur, 0.28));
        if (dt >= 0 && dt < pDur) {
          const u = clamp(dt / pDur);
          const env = (1 - u) * (1 - u);
          zoom += fin(p.zoom, 0.1) * Math.sin(u * Math.PI) * (0.55 + 0.45 * env);
        }
      }
    }

    if (Array.isArray(spec?.shakes)) {
      for (const sh of spec.shakes) {
        if (!sh || !Number.isFinite(+sh.at)) continue;
        const dt = ltFin - (+sh.at);
        const sDur = Math.max(1e-4, fin(sh.dur, 0.55));
        if (dt >= 0 && dt < sDur) {
          const decay = 1 - clamp(dt / sDur);
          const trauma = clamp(fin(sh.trauma, 0.7), 0, 2);
          const mag = trauma * decay * decay;
          const freq = fin(sh.freq, 26);
          sx += (shakeX(gT * freq * 0.35 + dt * 11) * 26 + Math.sin(dt * freq) * 10) * mag;
          sy += (shakeY(gT * freq * 0.35 + dt * 13) * 22 + Math.cos(dt * freq * 0.9) * 8) * mag;
          sr += shakeR(gT * freq * 0.25 + dt * 9) * 2.2 * mag;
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
