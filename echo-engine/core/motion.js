// ECHO Engine — Editorial Cuts, Masks, & Motion Primitives (16:9 Stage 1920x1080)
import { PAL } from './theme.js';

export function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// cubic-bezier(0.16, 1, 0.3, 1) approximation for 0/120/240ms editorial mask reveals
export function easeMaskReveal(p) {
  const t = clamp01(p);
  return 1 - Math.pow(1 - t, 4);
}

export function cueProgress(t, at, dur = 0.24) {
  if (dur <= 0) return t >= at ? 1 : 0;
  return easeMaskReveal((t - at) / dur);
}

// 12-column Swiss grid helper on 1920x1080 logical stage
export function swissGrid(colStart, colSpan, opts = {}) {
  const margin = opts.margin ?? 96;
  const gutter = opts.gutter ?? 24;
  const cols = 12;
  const usableW = 1920 - margin * 2;
  const colW = (usableW - gutter * (cols - 1)) / cols;
  const x = margin + (colStart - 1) * (colW + gutter);
  const w = colSpan * colW + Math.max(0, colSpan - 1) * gutter;
  return { x, w };
}

export function drawMaskReveal(ctx, rect, progress, drawFn, axis = 'y') {
  const p = easeMaskReveal(progress);
  if (p <= 0.001) return;
  ctx.save();
  ctx.beginPath();
  if (axis === 'x') {
    ctx.rect(rect.x, rect.y, rect.w * p, rect.h);
  } else {
    const h = rect.h * p;
    ctx.rect(rect.x, rect.y + (rect.h - h), rect.w, h);
  }
  ctx.clip();
  drawFn(ctx, p);
  ctx.restore();
}

// The supplied rectangle is the settled layout. Clipping and translation
// affect only the entrance, so neighbors and connector endpoints stay put.
export function widgetEntrance(ctx, rect, progress, draw, {axis = 'y', direction = 1, travel = 32} = {}) {
  const p = easeMaskReveal(progress);
  if (!p) return;
  const horizontal = axis === 'x';
  const reverse = direction < 0;
  const w = horizontal ? rect.w * p : rect.w;
  const h = horizontal ? rect.h : rect.h * p;
  const offset = (1 - p) * travel * direction;
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x + (reverse ? rect.w - w : 0), rect.y + (reverse ? rect.h - h : 0), w, h);
    ctx.clip();
    ctx.translate(horizontal ? -offset : 0, horizontal ? 0 : -offset);
    draw(ctx, rect);
  } finally {
    ctx.restore();
  }
}

// Draw by distance travelled so a route with short and long legs moves evenly.
export function drawSignalRoute(ctx, points, progress, { color = PAL.signal, guide = PAL.ruleDark, width = 4 } = {}) {
  const legs = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  const total = legs.reduce((sum, length) => sum + length, 0);
  if (!total) return false;
  ctx.recordEchoWidget?.('drawSignalRoute');
  const p = clamp01(progress);
  const strokeW = Number.isFinite(width) && width > 0 ? width : 4;
  const guideW = Math.max(1.5, Math.min(strokeW * 0.5, 4));
  const head = Math.max(8, strokeW * 2.5);
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = guide;
  ctx.lineWidth = guideW;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
  if (p > 0) {
    ctx.setLineDash([]);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    let remaining = p * total;
    let endpoint = points[0];
    for (let i = 0; i < legs.length && remaining > 0; i++) {
      if (!legs[i]) continue;
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const step = Math.min(1, remaining / legs[i]);
      endpoint = [x + (nx - x) * step, y + (ny - y) * step];
      ctx.lineTo(...endpoint);
      remaining -= legs[i];
    }
    ctx.stroke();
    ctx.fillRect(endpoint[0] - head * 0.5, endpoint[1] - head * 0.5, head, head);
  }
  ctx.restore();
  return p === 1;
}

// At every progress value both layers together cover the active picture.
export function stageTransition(ctx, before, after, {type, axis = 'x', direction = 1, accent = PAL.signal}, progress) {
  const {width: w, height: h} = after;
  const p = easeMaskReveal(progress);
  const dx = axis === 'x' ? Math.round(w * p) * direction : 0;
  const dy = axis === 'y' ? Math.round(h * p) * direction : 0;
  if (type === 'push') {
    ctx.drawImage(before, -dx, -dy);
    ctx.drawImage(after, (axis === 'x' ? w * direction : 0) - dx,
      (axis === 'y' ? h * direction : 0) - dy);
    return;
  }
  ctx.drawImage(before, 0, 0);
  const x = dx < 0 ? w + dx : 0;
  const y = dy < 0 ? h + dy : 0;
  const width = axis === 'x' ? Math.abs(dx) : w;
  const height = axis === 'y' ? Math.abs(dy) : h;
  if (!width || !height) return;
  ctx.drawImage(after, x, y, width, height, x, y, width, height);
  if (p < 1) {
    ctx.fillStyle = accent;
    if (axis === 'x') ctx.fillRect((dx < 0 ? x : width) - 3, 0, 6, h);
    else ctx.fillRect(0, (dy < 0 ? y : height) - 3, w, 6);
  }
}

// Move opaque editorial layers through a shared edge without a dip to blank.
export function sharedAxisShift(ctx, stageW, stageH, progress, drawFrom, drawTo, axis = 'x', dir = 1) {
  const p = easeMaskReveal(progress);
  const dx = axis === 'x' ? stageW * dir : 0;
  const dy = axis === 'y' ? stageH * dir : 0;
  for (const [draw, offset] of [[drawFrom, -p], [drawTo, 1 - p]]) {
    ctx.save();
    try {
      ctx.translate(dx * offset, dy * offset);
      ctx.beginPath();
      ctx.rect(0, 0, stageW, stageH);
      ctx.clip();
      draw(ctx);
    } finally {
      ctx.restore();
    }
  }
}

export function shutterWipe(ctx, stageW, stageH, progress, drawFrom, drawTo, accent = PAL.signal) {
  const p = easeMaskReveal(progress);
  const edge = stageW * p;
  ctx.save();
  if (p < 1) drawFrom(ctx);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, edge, stageH);
  ctx.clip();
  drawTo(ctx);
  ctx.restore();

  if (p > 0.01 && p < 0.99) {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.fillRect(edge - 3, 0, 6, stageH);
    ctx.restore();
  }
}

export function drawRule(ctx, x1, y1, x2, y2, light = false, lw = 2) {
  ctx.save();
  ctx.strokeStyle = light ? PAL.ruleLight : PAL.ruleDark;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawOffsetPlate(ctx, x, y, w, h, fill, border, shadowColor, shadowPx = 6) {
  ctx.save();
  ctx.fillStyle = shadowColor;
  ctx.fillRect(x + shadowPx, y + shadowPx, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}
