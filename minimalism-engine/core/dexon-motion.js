// DEXON Stitch Sheet 05 & Sheet B — Motion & Transition Primitives (30fps, zero bounce)
import { clamp, lerp } from './math.js';
import { FONT, PAL, accentColor, fitText } from './draw.js';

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

// Sheet B durations in frames at 30fps (Project 13631307084182798015).
export const DEXON_MOTION_DURATIONS = Object.freeze({
  clippedSlab: 9,     // 300ms
  redactReveal: 8,    // 267ms
  strikeSlash: 10,    // 0->6 slash, 6->10 dim
  rollLock: 14,       // 0->12 count, 12->14 rule snap
  polarityTicks: 4,   // 133ms corner '+' flash
  dualSourceSwap: 10, // 333ms shared datum handoff
});

export function frameProgress(lt, startFrame = 0, endFrame = 7, fps = 30, ease = SNAP_EASE) {
  const s = startFrame / fps;
  const e = endFrame / fps;
  if (e <= s) return lt >= s ? 1 : 0;
  return ease(clamp((lt - s) / (e - s), 0, 1));
}

// Shared helper: 12x12px hairline '+' registration ticks at the 4 corners of bounds.
export function registrationTicks(ctx, bounds, opts = {}) {
  const { x, y, w, h } = bounds;
  const size = opts.size ?? 12;
  const half = size / 2;
  const inset = opts.inset ?? 0;
  const lw = opts.lw ?? 1;
  const alpha = clamp(opts.alpha ?? 1, 0, 1);
  if (alpha <= 0.005) return;
  const color = opts.color ?? PAL.cobalt;
  const pts = [
    [x + inset, y + inset],
    [x + w - inset, y + inset],
    [x + inset, y + h - inset],
    [x + w - inset, y + h - inset],
  ];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  for (const [px, py] of pts) {
    ctx.fillRect(px - half, py - lw / 2, size, lw);
    ctx.fillRect(px - lw / 2, py - half, lw, size);
  }
  ctx.restore();
}

// Sheet B / 01: Clipped Slab Reveal (0f -> +9f, 300ms, zero pre-slam text ghosting).
export function clippedSlabReveal(ctx, bounds, p = 1, opts = {}) {
  const { x, y, w, h } = bounds;
  const k = SNAP_EASE(clamp(p, 0, 1));
  const slabW = w * k;
  if (slabW <= 0.5 || h <= 0) return;
  const bg = opts.fill ?? PAL.beige;
  const borderColor = opts.borderColor === undefined ? PAL.evidenceInk : opts.borderColor;
  const borderW = opts.borderW ?? 2;
  const text = opts.text ?? '';
  const textColor = opts.color ?? PAL.evidenceInk;
  const font = opts.font ?? `800 ${Math.round(h * 0.44)}px ${FONT.display}`;
  const align = opts.align ?? 'left';
  const padX = opts.padX ?? 14;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, slabW, h);
  ctx.clip();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, slabW, h);
  if (text) {
    const tx = align === 'center' ? x + w / 2 : align === 'right' ? x + w - padX : x + padX;
    fitText(ctx, text, tx, y + h / 2 + 1, Math.max(1, w - padX * 2), font, textColor, align, 'middle');
  }
  if (borderColor && borderW > 0 && slabW > borderW * 2 && h > borderW * 2) {
    ctx.fillStyle = borderColor;
    ctx.fillRect(x, y, slabW, borderW);
    ctx.fillRect(x, y + h - borderW, slabW, borderW);
    ctx.fillRect(x, y, borderW, h);
    ctx.fillRect(x + slabW - borderW, y, borderW, h);
  }
  ctx.restore();
}

// Sheet B / 02: Redaction Bar Lift (0f -> +8f, 267ms, leaves 2px trailing rule).
export function redactReveal(ctx, bounds, p = 1, opts = {}) {
  const { x, y, w, h } = bounds;
  const k = SNAP_EASE(clamp(p, 0, 1));
  const barColor = opts.barColor ?? PAL.evidenceInk;
  const text = opts.text ?? '';
  const font = opts.font ?? `700 ${Math.round(h * 0.56)}px ${FONT.mono}`;
  const textColor = opts.color ?? PAL.evidenceInk;
  const padX = opts.padX ?? 0;
  const trailW = opts.trailW ?? 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (typeof opts.drawContent === 'function') {
    opts.drawContent(ctx, bounds);
  } else if (text) {
    fitText(ctx, text, x + padX, y + h / 2 + 1, Math.max(1, w - padX * 2 - trailW - 4), font, textColor, 'left', 'middle');
  }
  if (k < 0.999) {
    ctx.fillStyle = barColor;
    ctx.fillRect(x + w * k, y, w * (1 - k) + 1, h);
  } else if (trailW > 0) {
    ctx.fillStyle = opts.trailColor ?? barColor;
    ctx.fillRect(x + w - trailW, y, trailW, h);
  }
  ctx.restore();
}

// Sheet B / 03: Strike Slash Takedown (0f -> +6f slash, +6f -> +10f dim to #86817A).
export function strikeSlash(ctx, p = 1, opts = {}) {
  const k = clamp(p, 0, 1);
  const slashPhase = SNAP_EASE(clamp(k / 0.6, 0, 1));
  const dimPhase = SNAP_EASE(clamp((k - 0.6) / 0.4, 0, 1));
  const lw = opts.lw ?? 4;
  const slashColor = opts.slashColor ?? PAL.vermilion;
  const textColor = dimPhase > 0.25 ? (opts.dimColor ?? PAL.mid) : (opts.color ?? PAL.ink);
  const x = opts.x ?? 0;
  const y = opts.y ?? 0;
  const w = opts.w ?? 0;
  const h = opts.h ?? 0;

  ctx.save();
  if (typeof opts.drawTarget === 'function') {
    opts.drawTarget(ctx, dimPhase, textColor);
  } else if (opts.text) {
    const font = opts.font ?? `800 32px ${FONT.display}`;
    const align = opts.align ?? 'left';
    const tx = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
    fitText(ctx, opts.text, tx, y + h / 2 + 1, w || 900, font, textColor, align, 'middle');
  }

  if (slashPhase > 0.005) {
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = lw;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    if (opts.diagonal) {
      const pad = opts.pad ?? 4;
      const sx = x - pad;
      const sy = y + h + pad;
      const ex = x + w + pad;
      const ey = y - pad;
      ctx.moveTo(sx, sy);
      ctx.lineTo(lerp(sx, ex, slashPhase), lerp(sy, ey, slashPhase));
    } else {
      const ly = opts.lineY ?? (y + h / 2);
      const pad = opts.pad ?? 4;
      ctx.moveTo(x - pad, ly);
      ctx.lineTo(lerp(x - pad, x + w + pad, slashPhase), ly);
    }
    ctx.stroke();
  }
  ctx.restore();
  return { slashPhase, dimPhase, done: k >= 1 };
}

// Helper for numeric roll-and-lock formatting (zero overshoot, strictly clamped).
export function rollValue(from, to, p, decimals = 1) {
  const k = SNAP_EASE(clamp(p, 0, 1));
  const v = lerp(from, to, k);
  return Number(v).toFixed(decimals);
}

// Sheet B / 04: Numeric Roll-and-Lock (0f -> +12f count, +12f -> +14f rule snap).
export function rollLockCounter(ctx, pos, p = 1, opts = {}) {
  const { x, y, w = 420 } = pos;
  const k = clamp(p, 0, 1);
  const countFrac = clamp(k / (12 / 14), 0, 1);
  const ruleFrac = SNAP_EASE(clamp((k - 12 / 14) / (2 / 14), 0, 1));
  const from = opts.from ?? 0;
  const to = opts.to ?? 0;
  const decimals = opts.decimals ?? 1;
  const prefix = opts.prefix ?? '';
  const suffix = opts.suffix ?? '';
  const size = opts.size ?? 96;
  const color = opts.color ?? PAL.evidenceInk;
  const ruleColor = opts.ruleColor ?? accentColor(opts.tone ?? 'cobalt');
  const ruleH = opts.ruleH ?? 4;
  const font = opts.font ?? `800 ${size}px ${FONT.display}`;
  const valueText = `${prefix}${rollValue(from, to, countFrac, decimals)}${suffix}`;

  ctx.save();
  fitText(ctx, valueText, x, y, w, font, color, opts.align ?? 'left', 'alphabetic');
  ctx.font = font;
  const finalText = `${prefix}${Number(to).toFixed(decimals)}${suffix}`;
  const naturalW = Math.min(w, ctx.measureText(finalText).width);
  if (opts.rule !== false && ruleFrac > 0.005) {
    const rx = opts.align === 'center' ? x - naturalW / 2 : opts.align === 'right' ? x - naturalW : x;
    ctx.fillStyle = ruleColor;
    ctx.fillRect(rx, y + (opts.ruleGap ?? 14), naturalW * ruleFrac, ruleH);
  }
  ctx.restore();
  return valueText;
}

// Sheet B / 05: Polarity Cut + Corner Registration Flash (hard cut 0f, ticks 0f -> +4f).
export function polarityCut(ctx, bounds, p = 0, opts = {}) {
  const { x, y, w, h } = bounds;
  const k = clamp(p, 0, 1);
  ctx.save();
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(x, y, w, h);
  }
  if (typeof opts.draw === 'function') opts.draw(ctx, bounds);
  const tickAlpha = 1 - k;
  if (tickAlpha > 0.01) {
    registrationTicks(ctx, bounds, {
      inset: opts.inset ?? 18,
      size: opts.size ?? 14,
      lw: opts.lw ?? 1,
      color: opts.tickColor ?? (opts.bg === PAL.bg ? PAL.white : PAL.evidenceInk),
      alpha: tickAlpha,
    });
  }
  ctx.restore();
}

// Sheet B / 06: Dual-Source Anchored Handoff (0f -> +10f, 333ms, shared horizontal datum).
export function dualSourceSwap(ctx, bounds, p = 1, drawA, drawB, opts = {}) {
  const { x, y, w, h } = bounds;
  const k = SNAP_EASE(clamp(p, 0, 1));
  const gap = opts.gap ?? 16;
  const anchorW = Math.min(opts.anchorW ?? 220, Math.floor(w * 0.32));
  const wA = lerp(w, anchorW, k);
  const xB = x + wA + gap;
  const wB = Math.max(0, x + w - xB);
  const rectA = { x, y, w: wA, h };
  const rectB = { x: xB, y, w: wB, h };

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (rectA.w > 2 && typeof drawA === 'function') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(rectA.x, rectA.y, rectA.w, rectA.h);
    ctx.clip();
    drawA(ctx, rectA, k);
    ctx.restore();
  }
  if (rectB.w > 2 && typeof drawB === 'function') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(rectB.x, rectB.y, rectB.w, rectB.h);
    ctx.clip();
    drawB(ctx, rectB, k);
    ctx.restore();
  }
  ctx.restore();
  return { rectA, rectB, progress: k };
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
