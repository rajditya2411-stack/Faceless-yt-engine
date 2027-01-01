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

// Generic full-frame alias usable in BOTH 16:9 and full 9:16 stories.
export const shutterWipe = shutterWipe16x9;

// ---------------------------------------------------------------------------
// 2027-01-01 Reel-2 Editing Craft + Stitch 13228698327301296925 Vertical Kit
// Strict 0px corners, flat architectural surfaces, WCAG AA surface-locked colors.
// ---------------------------------------------------------------------------

// 1. Whisper-light architectural blueprint grid (~4-6% opacity, never flat dead white/black).
export function blueprintGrid(ctx, bounds = { x: 0, y: 0, w: 1080, h: 1920 }, opts = {}) {
  const { x, y, w, h } = bounds;
  const dark = opts.dark ?? true;
  const step = opts.step ?? 60;
  const alpha = opts.alpha ?? (dark ? 0.08 : 0.06);
  const color = opts.color ?? (dark ? '#504D48' : '#A8A29A');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = x; gx <= x + w; gx += step) {
    const px = Math.round(gx) + 0.5;
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
  }
  for (let gy = y; gy <= y + h; gy += step) {
    const py = Math.round(gy) + 0.5;
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
  }
  ctx.stroke();
  ctx.restore();
}

// 2. Accent-flash kinetic word pop (4-6f flash -> crisp sharp text, zero permanent blur).
export function accentFlashWord(ctx, text, x, y, p = 1, opts = {}) {
  const k = SNAP_EASE(clamp(p, 0, 1));
  if (k <= 0.01) return;
  const font = opts.font ?? `900 76px ${FONT.display}`;
  const align = opts.align ?? 'center';
  const color = opts.color ?? PAL.white;
  const flash = opts.flashColor ?? PAL.beige;
  const maxW = opts.maxW ?? 900;
  const dx = (1 - k) * (opts.slideX ?? 0);
  const dy = (1 - k) * (opts.slideY ?? 18);
  const scale = 1 + (1 - k) * 0.07;

  ctx.save();
  ctx.translate(x + dx, y + dy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(k * 1.4, 0, 1);
  if (k < 0.72) {
    ctx.save();
    ctx.globalAlpha = (1 - k / 0.72) * 0.38;
    fitText(ctx, text, 4, 2, maxW, font, flash, align, 'middle');
    ctx.restore();
  }
  fitText(ctx, text, 0, 0, maxW, font, color, align, 'middle');
  ctx.restore();
}

// 3. Dashed crop-marquee zoom indicator locking onto a detail region.
export function cropMarqueeZoom(ctx, bounds, p = 1, opts = {}) {
  const { x, y, w, h } = bounds;
  const k = SNAP_EASE(clamp(p, 0, 1));
  if (k <= 0.01) return;
  const pad = (1 - k) * 28;
  const bx = x - pad, by = y - pad, bw = w + pad * 2, bh = h + pad * 2;
  const color = opts.color ?? PAL.vermilion;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.5, 0, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = opts.lw ?? 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
  ctx.setLineDash([]);
  // Crisp corner bracket ticks
  const bl = 18;
  ctx.fillStyle = color;
  [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([cx, cy, dx, dy]) => {
    ctx.fillRect(cx - (dx < 0 ? bl : 0), cy - (dy < 0 ? 5 : 0), bl, 5);
    ctx.fillRect(cx - (dx < 0 ? 5 : 0), cy - (dy < 0 ? bl : 0), 5, bl);
  });
  ctx.restore();
}

// 4. Dual dramatic micro-pause indicator ('| |') synced to 200-350ms BGM dip before verdict.
export function pauseBarsOverlay(ctx, pos, p = 1, opts = {}) {
  const { x, y } = pos;
  const k = SNAP_EASE(clamp(p, 0, 1));
  if (k <= 0.01) return;
  const h = (opts.h ?? 38) * k;
  const barW = opts.barW ?? 8;
  const gap = opts.gap ?? 10;
  const color = opts.color ?? PAL.vermilionTextDark;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - gap / 2 - barW, y - h / 2, barW, h);
  ctx.fillRect(x + gap / 2, y - h / 2, barW, h);
  ctx.restore();
}

// 5. Stitch Frame 03: Vertical X != Y live split equation (monochrome claim vs lit proof).
export function splitEquation(ctx, bounds, p = 1, opts = {}) {
  const { x, y, w } = bounds;
  const dark = opts.dark ?? true;
  const flipP = clamp(opts.flipProgress ?? p, 0, 1);
  const isNotEq = flipP >= 0.35;
  const topH = opts.topH ?? 176;
  const gapH = opts.gapH ?? 116;
  const botH = opts.botH ?? 240;
  const bgCard = dark ? PAL.bgCard : PAL.evidenceSurface;
  const border = dark ? PAL.border : PAL.evidenceInk;
  const fg = dark ? PAL.white : PAL.evidenceInk;
  const muted = dark ? PAL.inkSoft : PAL.mid;
  const accentCol = dark ? PAL.vermilionTextDark : PAL.vermilionTextWhite;

  ctx.save();
  // Upper panel (monochrome claim / timeline)
  ctx.fillStyle = bgCard;
  ctx.fillRect(x, y, w, topH);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, topH - 2);
  if (typeof opts.drawTop === 'function') {
    opts.drawTop(ctx, { x, y, w, h: topH });
  } else {
    fitText(ctx, String(opts.topEyebrow ?? 'WHAT THEY SHOWED').toUpperCase(), x + 24, y + 34, w - 48, `700 16px ${FONT.mono}`, muted, 'left', 'middle');
    const blocks = opts.topBlocks ?? ['BLOCK 1', 'BLOCK 2', 'BLOCK 3', 'BLOCK 4'];
    const bx0 = x + 24, bw = (w - 48 - (blocks.length - 1) * 10) / blocks.length;
    blocks.forEach((lbl, idx) => {
      const bx = bx0 + idx * (bw + 10);
      ctx.fillStyle = dark ? '#2A2926' : '#E7E4DD';
      ctx.fillRect(bx, y + 72, bw, 56);
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, y + 72.5, bw - 1, 55);
      fitText(ctx, lbl, bx + bw / 2, y + 101, bw - 12, `700 14px ${FONT.mono}`, muted, 'center', 'middle');
    });
    // Scrubbing playhead across timeline blocks
    const px = bx0 + (w - 48) * clamp(p, 0, 1);
    ctx.fillStyle = dark ? PAL.white : PAL.evidenceInk;
    ctx.fillRect(px - 2, y + 60, 4, 80);
  }

  // Center pivot badge flipping '=' -> '!='
  const cy = y + topH + gapH / 2;
  const cx = x + w / 2;
  const bSize = 84;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 40, cy);
  ctx.lineTo(cx - bSize / 2 - 20, cy);
  ctx.moveTo(cx + bSize / 2 + 20, cy);
  ctx.lineTo(x + w - 40, cy);
  ctx.stroke();

  ctx.fillStyle = dark ? PAL.bg : PAL.evidenceSurface;
  ctx.fillRect(cx - bSize / 2, cy - bSize / 2, bSize, bSize);
  ctx.strokeStyle = isNotEq ? PAL.vermilion : border;
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - bSize / 2 + 1.5, cy - bSize / 2 + 1.5, bSize - 3, bSize - 3);
  fitText(ctx, isNotEq ? '≠' : '=', cx, cy + 2, bSize - 16, `900 54px ${FONT.display}`, isNotEq ? accentCol : fg, 'center', 'middle');
  registrationTicks(ctx, { x: cx - bSize / 2 - 10, y: cy - bSize / 2 - 10, w: bSize + 20, h: bSize + 20 }, { size: 10, color: isNotEq ? accentCol : fg, alpha: isNotEq ? 0.9 : 0.4 });

  // Lower illuminated proof / missing-specs panel
  const by = y + topH + gapH;
  ctx.fillStyle = dark ? PAL.bg : PAL.evidenceSurface;
  ctx.fillRect(x, by, w, botH);
  ctx.strokeStyle = dark ? PAL.white : PAL.evidenceInk;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, by + 1, w - 2, botH - 2);
  if (typeof opts.drawBottom === 'function') {
    opts.drawBottom(ctx, { x, y: by, w, h: botH });
  } else {
    const rows = opts.rows ?? [];
    const rh = rows.length ? Math.floor((botH - 24) / rows.length) : 64;
    rows.forEach((row, i) => {
      const ry = by + 12 + i * rh;
      if (i > 0) {
        ctx.fillStyle = border;
        ctx.fillRect(x + 24, ry, w - 48, 1);
      }
      fitText(ctx, row.left ?? '', x + 24, ry + rh / 2 + 1, w * 0.56, `700 20px ${FONT.mono}`, fg, 'left', 'middle');
      const rTxt = String(row.right ?? 'NONE').toUpperCase();
      ctx.font = `700 18px ${FONT.mono}`;
      const rtw = Math.min(w * 0.4, ctx.measureText(rTxt).width);
      ctx.fillStyle = PAL.vermilion;
      ctx.fillRect(x + w - 24 - rtw - 20, ry + rh / 2 - 5, 10, 10);
      fitText(ctx, rTxt, x + w - 24, ry + rh / 2 + 1, w * 0.4, `700 18px ${FONT.mono}`, accentCol, 'right', 'middle');
    });
  }
  ctx.restore();
  return topH + gapH + botH;
}

// 6. Stitch Frame 04 / Reel-2: Radial icon/task orbit wheel with progress arc (sync to gear_click).
export function radialOrbitWheel(ctx, center, radius = 155, nodes = [], p = 1, opts = {}) {
  const { x: cx, y: cy } = center;
  const k = SNAP_EASE(clamp(p, 0, 1));
  const dark = opts.dark ?? false;
  const ringCol = opts.ringColor ?? (dark ? PAL.cobaltTextDark : PAL.cobalt);
  const trackCol = dark ? PAL.border : '#D3CDC4';
  const cardBg = dark ? PAL.bgCard : PAL.evidenceSurface;
  const fg = dark ? PAL.white : PAL.evidenceInk;

  ctx.save();
  // Outer base ring + progress arc
  ctx.strokeStyle = trackCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  if (k > 0.01) {
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
    ctx.stroke();
  }

  // Central hub circle
  const hubR = opts.hubRadius ?? radius * 0.56;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = dark ? PAL.bgCard : '#EFECE6';
  ctx.fillRect(cx - hubR, cy - hubR, hubR * 2, hubR * 2);
  if (typeof opts.drawHub === 'function') opts.drawHub(ctx, cx, cy, hubR);
  ctx.restore();
  ctx.strokeStyle = dark ? PAL.white : PAL.evidenceInk;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.stroke();

  // Sharp 0px orthogonal callout badges around circumference
  nodes.forEach((node, idx) => {
    const startAt = (idx / Math.max(1, nodes.length)) * 0.72;
    const np = SNAP_EASE(clamp((k - startAt) / 0.28, 0, 1));
    if (np <= 0.01) return;
    const angle = node.angle ?? (-Math.PI * 0.75 + (idx * Math.PI * 2) / Math.max(1, nodes.length));
    const ax = cx + Math.cos(angle) * radius;
    const ay = cy + Math.sin(angle) * radius;
    const lx = cx + Math.cos(angle) * (radius + (opts.spoke ?? 92));
    const ly = cy + Math.sin(angle) * (radius + (opts.spoke ?? 92));

    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(lerp(ax, lx, np), lerp(ay, ly, np));
    ctx.stroke();

    const nw = node.w ?? 186, nh = node.h ?? 42;
    const bx = lx - nw / 2, by = ly - nh / 2;
    ctx.save();
    ctx.globalAlpha = np;
    ctx.fillStyle = cardBg;
    ctx.fillRect(bx, by, nw, nh);
    ctx.strokeStyle = dark ? PAL.white : PAL.evidenceInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, by + 1, nw - 2, nh - 2);
    fitText(ctx, String(node.label ?? ''), lx, ly + 1, nw - 16, `700 17px ${FONT.mono}`, fg, 'center', 'middle');
    ctx.restore();
  });
  ctx.restore();
}

// 7. Reel-2: Absorbing nodes flying along hairlines INTO a central target box.
export function absorbingNodes(ctx, sources = [], targetRect, p = 1, opts = {}) {
  const k = SNAP_EASE(clamp(p, 0, 1));
  const dark = opts.dark ?? false;
  const lineCol = opts.color ?? (dark ? PAL.cobaltTextDark : PAL.cobalt);
  const tcx = targetRect.x + targetRect.w / 2;
  const tcy = targetRect.y + targetRect.h / 2;

  ctx.save();
  sources.forEach((src, i) => {
    const delay = i * 0.12;
    const raw = clamp((k - delay) / (1 - Math.min(0.5, delay)), 0, 1);
    const np = raw * raw * (3 - 2 * raw); // smoothstep keeps nodes visibly traveling into hub!
    ctx.strokeStyle = dark ? PAL.border : '#C8C3B9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(tcx, tcy);
    ctx.stroke();
    const px = lerp(src.x, tcx, np);
    const py = lerp(src.y, tcy, np);
    const fade = 1 - Math.max(0, (np - 0.85) / 0.15);
    if (fade > 0.02) {
      ctx.save();
      ctx.globalAlpha = fade;
      const bw = src.w ?? 138, bh = 38;
      ctx.fillStyle = dark ? PAL.bgCard : PAL.evidenceSurface;
      ctx.fillRect(px - bw / 2, py - bh / 2, bw, bh);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 2;
      ctx.strokeRect(px - bw / 2 + 1, py - bh / 2 + 1, bw - 2, bh - 2);
      fitText(ctx, src.label ?? '', px, py + 1, bw - 14, `700 16px ${FONT.mono}`, dark ? PAL.white : PAL.evidenceInk, 'center', 'middle');
      ctx.restore();
    }
  });
  ctx.restore();
}

// 8. Stitch Frame 05 / Reel-2: Flanking equalizer + spike waveform triad.
export function waveformTriad(ctx, center, p = 1, opts = {}) {
  const { x: cx, y: cy } = center;
  const gap = opts.halfGap ?? 185;
  const barCount = opts.bars ?? 8;
  const maxH = opts.maxH ?? 68;
  const barW = opts.barW ?? 6;
  const step = opts.step ?? 13;
  const color = opts.color ?? PAL.cobaltTextDark;
  const phase = opts.phase ?? p * 4;
  ctx.save();
  ctx.fillStyle = color;
  for (const side of [-1, 1]) {
    for (let i = 0; i < barCount; i++) {
      const dist = i / Math.max(1, barCount - 1);
      const env = Math.sin(Math.PI * (0.15 + 0.85 * (1 - dist)));
      const wave = 0.25 + 0.75 * Math.abs(Math.sin(phase + i * 0.9 + (side < 0 ? 0.4 : 0)));
      const h = Math.max(8, Math.round(maxH * env * wave * clamp(p * 1.4, 0.2, 1)));
      const bx = cx + side * (gap + i * step) - barW / 2;
      ctx.fillRect(bx, cy - h / 2, barW, h);
    }
  }
  ctx.restore();
}

// 9. Reel-2: Live search-bar typing opener + 3 staggered miniature proof cards (sync to apple_keyboard).
export function searchBarOpener(ctx, bounds, query, cards = [], p = 1, opts = {}) {
  const { x, y, w } = bounds;
  const barH = opts.barH ?? 84;
  const typeP = clamp(p / 0.65, 0, 1);
  const shownChars = Math.floor(String(query ?? '').length * typeP);
  const shown = String(query ?? '').slice(0, shownChars);
  const showCaret = Math.floor((opts.t ?? p * 4) * 3) % 2 === 0 || typeP < 1;

  ctx.save();
  // Hard black offset shadow + sharp 0px bar
  ctx.fillStyle = PAL.evidenceInk;
  ctx.fillRect(x + 6, y + 6, w, barH);
  ctx.fillStyle = PAL.evidenceSurface;
  ctx.fillRect(x, y, w, barH);
  ctx.strokeStyle = PAL.evidenceInk;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, barH - 3);
  fitText(ctx, `${shown}${showCaret ? '|' : ''}`, x + 26, y + barH / 2 + 1, w - barH - 42, `700 30px ${FONT.display}`, PAL.evidenceInk, 'left', 'middle');
  ctx.fillStyle = PAL.cobalt;
  ctx.fillRect(x + w - barH, y, barH, barH);
  fitText(ctx, '⌕', x + w - barH / 2, y + barH / 2 + 2, barH - 16, `700 38px ${FONT.display}`, PAL.white, 'center', 'middle');

  // 3 fanned miniature proof cards below
  const list = cards.slice(0, 3);
  const cardGap = 16;
  const cw = Math.floor((w - cardGap * Math.max(0, list.length - 1)) / Math.max(1, list.length));
  const cy = y + barH + 30;
  list.forEach((card, i) => {
    const cp = SNAP_EASE(clamp((p - 0.55 - i * 0.1) / 0.25, 0, 1));
    if (cp <= 0.01) return;
    const cx = x + i * (cw + cardGap);
    const dy = (1 - cp) * 24;
    const ch = card.h ?? 112;
    const bg = card.bg ?? (i === 0 ? PAL.bg : i === 1 ? PAL.cobalt : PAL.evidenceSurface);
    const fg = i === 2 ? PAL.evidenceInk : PAL.white;
    ctx.save();
    ctx.globalAlpha = cp;
    ctx.fillStyle = bg;
    ctx.fillRect(cx, cy + dy, cw, ch);
    ctx.strokeStyle = PAL.evidenceInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 1, cy + dy + 1, cw - 2, ch - 2);
    fitText(ctx, String(card.tag ?? `0${i + 1}`), cx + 16, cy + dy + 28, cw - 32, `700 14px ${FONT.mono}`, i === 0 ? PAL.beige : fg, 'left', 'middle');
    fitText(ctx, String(card.title ?? ''), cx + 16, cy + dy + 72, cw - 32, `800 22px ${FONT.display}`, fg, 'left', 'middle');
    ctx.restore();
  });
  ctx.restore();
}

// 10. Reel-2: Curved-arc text label for host/circular-node beats (use sparingly!).
export function curvedArcLabel(ctx, text, cx, cy, r, opts = {}) {
  const str = String(text ?? '');
  if (!str) return;
  const font = opts.font ?? `700 24px ${FONT.mono}`;
  const color = opts.color ?? PAL.evidenceInk;
  const centerAngle = opts.centerAngle ?? -Math.PI / 2;
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const charWidths = [...str].map(ch => ctx.measureText(ch).width + (opts.tracking ?? 2));
  const totalW = charWidths.reduce((a, b) => a + b, 0);
  const totalArc = totalW / Math.max(1, r);
  let curA = centerAngle - totalArc / 2;
  [...str].forEach((ch, i) => {
    const stepA = charWidths[i] / Math.max(1, r);
    const a = curA + stepA / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    curA += stepA;
  });
  ctx.restore();
}

// 11. Reel-2: Monochrome/dim BEFORE -> vibrant polarity breakthrough flip.
export function monoToColorFlip(ctx, bounds, p = 1, drawMono, drawColor) {
  const { x, y, w, h } = bounds;
  const k = SHUTTER_EASE(clamp(p, 0, 1));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (k < 1 && typeof drawMono === 'function') {
    ctx.save();
    ctx.filter = 'grayscale(100%) contrast(92%) brightness(88%)';
    drawMono(ctx);
    ctx.restore();
  }
  if (k > 0.01 && typeof drawColor === 'function') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y + h * (1 - k), w, h * k);
    ctx.clip();
    drawColor(ctx);
    ctx.restore();
    if (k < 1) {
      ctx.fillStyle = PAL.beige;
      ctx.fillRect(x, y + h * (1 - k) - 2, w, 4);
    }
  }
  ctx.restore();
}
