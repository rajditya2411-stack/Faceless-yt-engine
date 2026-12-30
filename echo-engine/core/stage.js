import { PAL } from './theme.js';
import { easeMaskReveal } from './motion.js';

export const OUTPUT_W = 1080;
export const OUTPUT_H = 1920;
export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const ACTIVE_RECT = Object.freeze({ x: 0, y: 656.25, w: 1080, h: 607.5 });
export const LANDSCAPE_ACTIVE_RECT = Object.freeze({ x: 0, y: 0, w: 1920, h: 1080 });
export const SHORTS_CORRIDOR = Object.freeze({ x: 656, y: 0, w: 608, h: 1080 });

let stageState = {
  w: OUTPUT_W,
  h: OUTPUT_H,
  rect: ACTIVE_RECT,
  landscape: false,
};

export function configureStageMode(landscape = false) {
  stageState = landscape
    ? { w: STAGE_W, h: STAGE_H, rect: LANDSCAPE_ACTIVE_RECT, landscape: true }
    : { w: OUTPUT_W, h: OUTPUT_H, rect: ACTIVE_RECT, landscape: false };
  return stageState;
}

export function getActiveRect() {
  return stageState.rect;
}

export function isLandscapeMode() {
  return stageState.landscape;
}

export function stagePointToOutput(x, y) {
  const rect = stageState.rect;
  return [x * rect.w / STAGE_W, rect.y + y * rect.h / STAGE_H];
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
  const rect = stageState.rect;
  return [...stagePointToOutput(rx, ry), rw * rect.w / STAGE_W, rh * rect.h / STAGE_H];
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
    const { x, y, w, h } = stageState.rect;
    ctx.fillStyle = PAL.black;
    ctx.fillRect(0, 0, stageState.w, stageState.h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (picture) ctx.drawImage(picture, x, y, w, h);
    ctx.drawImage(this.overlayCanvas, x, y, w, h);
    if (safeZone) {
      if (stageState.landscape) {
        const c = SHORTS_CORRIDOR;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(0, 0, c.x, stageState.h);
        ctx.fillRect(c.x + c.w, 0, stageState.w - (c.x + c.w), stageState.h);
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = PAL.signal;
        ctx.lineWidth = 3;
        ctx.strokeRect(c.x + 1.5, c.y + 1.5, c.w - 3, c.h - 3);
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(240, 120, 74, 0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, stageState.w - 48, stageState.h - 48);
      } else {
        ctx.strokeStyle = PAL.signal;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      }
    }
    ctx.restore();
  }
}
