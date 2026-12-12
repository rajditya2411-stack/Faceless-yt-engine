import { PAL } from './theme.js';
import { easeMaskReveal } from './motion.js';

export const OUTPUT_W = 1080;
export const OUTPUT_H = 1920;
export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const ACTIVE_RECT = Object.freeze({ x: 0, y: 656.25, w: 1080, h: 607.5 });

export function stagePointToOutput(x, y) {
  return [x * ACTIVE_RECT.w / STAGE_W, ACTIVE_RECT.y + y * ACTIVE_RECT.h / STAGE_H];
}

export function stageRectToOutput(x, y, w, h) {
  let rx = x;
  let ry = y;
  let rw = w;
  let rh = h;
  if (x && typeof x === 'object' && !Array.isArray(x)) {
    rx = x.x;
    ry = x.y;
    rw = x.w;
    rh = x.h;
  }
  if (![rx, ry, rw, rh].every(Number.isFinite)) {
    throw new Error(`stageRectToOutput requires 4 finite numbers (x, y, w, h), got (${rx}, ${ry}, ${rw}, ${rh})`);
  }
  return [...stagePointToOutput(rx, ry), rw * ACTIVE_RECT.w / STAGE_W, rh * ACTIVE_RECT.h / STAGE_H];
}

export function frameCamera(spec, progress) {
  const from = spec?.from || {};
  const to = spec?.to || from;
  const p = easeMaskReveal(progress);
  const interpolate = (key, fallback) => {
    const a = from[key] ?? fallback;
    return a + ((to[key] ?? a) - a) * p;
  };
  return { x: interpolate('x', 0), y: interpolate('y', 0), zoom: interpolate('zoom', 1) };
}

function pictureCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  return canvas;
}

export class EchoStage {
  constructor(outputCanvas) {
    this.outCtx = outputCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
    this.overlayCanvas = pictureCanvas();
    this.overlayCtx = this.overlayCanvas.getContext('2d', { willReadFrequently: true });
    this.snapshots = new Map();
  }

  snapshot(slot) {
    if (!this.snapshots.has(slot)) this.snapshots.set(slot, pictureCanvas());
    const canvas = this.snapshots.get(slot);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    ctx.drawImage(this.overlayCanvas, 0, 0);
    return canvas;
  }

  resetFrame(bg = PAL.ink) {
    const ctx = this.overlayCtx;
    ctx.resetTransform();
    ctx.globalAlpha = 1;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }

  composite(safeZone, picture) {
    const ctx = this.outCtx;
    const { x, y, w, h } = ACTIVE_RECT;
    ctx.fillStyle = PAL.black;
    ctx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (picture) ctx.drawImage(picture, x, y, w, h);
    ctx.drawImage(this.overlayCanvas, x, y, w, h);
    if (safeZone) {
      ctx.strokeStyle = PAL.signal;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    }
    ctx.restore();
  }
}
