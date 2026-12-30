// DEXON Stitch Sheet 05 — Motion & Transition Primitives (30fps, zero bounce)
import { clamp } from './math.js';
import { PAL, accentColor } from './draw.js';

function cubicBezier(x1, y1, x2, y2) {
  const sample = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const slope = (t, a, b) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
  return (x) => {
    const target = clamp(x, 0, 1);
    if (target <= 0) return 0;
    if (target >= 1) return 1;
    let t = target;
    for (let i = 0; i < 6; i++) {
      const dx = sample(t, x1, x2) - target;
      const d = slope(t, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      t = clamp(t - dx / d, 0, 1);
    }
    return sample(t, y1, y2);
  };
}

// Sheet 05 easing curves: crisp snap, zero bounce, zero overshoot.
export const SNAP_EASE = cubicBezier(0.2, 0, 0, 1);
export const SHUTTER_EASE = cubicBezier(0.16, 1, 0.3, 1);

export const DEXON_KEYFRAMES = Object.freeze({
  entry: 0,
  cue: 3,
  mid: 7,
  settle: 14,
  fps: 30,
});

export function frameProgress(lt, startFrame = 0, endFrame = 7, fps = 30, ease = SNAP_EASE) {
  const s = startFrame / fps;
  const e = endFrame / fps;
  if (e <= s) return lt >= s ? 1 : 0;
  return ease(clamp((lt - s) / (e - s), 0, 1));
}

// Sheet 05 / 03: Baseline snaps first (+0f..+3f), winner sweeps past (+3f..+14f).
export function barSweep(p) {
  return SNAP_EASE(clamp(p, 0, 1));
}

// Sheet 05 / 02: Wide (0..0.2), rule draws (0.2..0.48), zoom in (0.48..0.85), read lock (0.85..1).
export function zoomHold(p) {
  const k = clamp(p, 0, 1);
  return {
    rule: SNAP_EASE(clamp((k - 0.15) / 0.3, 0, 1)),
    zoom: SNAP_EASE(clamp((k - 0.42) / 0.42, 0, 1)),
    locked: k >= 0.84,
  };
}

// Sheet 05 / 04: 90-degree hairline route traced uniformly by arc length.
// Returns true once the signal reaches the destination node so it can flip state.
export function orthogonalSignalRoute(ctx, pts, p = 1, opts = {}) {
  if (!Array.isArray(pts) || pts.length < 2) return false;
  const k = clamp(p, 0, 1);
  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len > 0) {
      segs.push({ x0, y0, x1, y1, len });
      total += len;
    }
  }
  if (total <= 0) return k >= 1;
  const lw = opts.lw ?? 2;
  const baseColor = opts.trackColor ?? PAL.border;
  const activeColor = opts.color ?? accentColor(opts.tone ?? 'cobalt');

  ctx.save();
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.lineWidth = lw;
  ctx.strokeStyle = baseColor;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();

  if (k > 0) {
    let rem = total * k;
    ctx.strokeStyle = activeColor;
    ctx.beginPath();
    ctx.moveTo(segs[0].x0, segs[0].y0);
    for (const s of segs) {
      if (rem <= 0) break;
      const take = Math.min(rem, s.len);
      const frac = take / s.len;
      ctx.lineTo(s.x0 + (s.x1 - s.x0) * frac, s.y0 + (s.y1 - s.y0) * frac);
      rem -= take;
    }
    ctx.stroke();
  }
  ctx.restore();
  return k >= 1;
}

// Sheet 05 / 05: Hard opaque shutter wipe strictly confined inside active 16:9 bounds.
export function shutterWipe16x9(ctx, bounds, p, drawFrom, drawTo, direction = 1) {
  const { x, y, w, h } = bounds;
  const k = SHUTTER_EASE(clamp(p, 0, 1));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (k < 1 && typeof drawFrom === 'function') drawFrom(ctx);
  if (k > 0) {
    const edgeW = w * k;
    const rx = direction >= 0 ? x : x + (w - edgeW);
    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, y, edgeW, h);
    ctx.clip();
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(rx, y, edgeW, h);
    if (typeof drawTo === 'function') drawTo(ctx);
    ctx.restore();

    // Crisp leading edge line (zero softness).
    if (k < 1) {
      const ex = direction >= 0 ? x + edgeW : rx;
      ctx.fillStyle = PAL.bg;
      ctx.fillRect(ex - 2, y, 4, h);
    }
  }
  ctx.restore();
}
