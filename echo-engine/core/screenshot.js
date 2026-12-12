// ECHO Engine — Annotated Screenshot Plate & Local Evidence Loader
import { PAL, FONT } from './theme.js';
import { STAGE_W, STAGE_H } from './stage.js';
import { clamp01, drawOffsetPlate, drawRule, easeMaskReveal } from './motion.js';

export const CAPTION_SAFE_BOTTOM = STAGE_H - 132; // 948px; ordinary captions sit at y=1004 (973..1035)

function fillFittedText(ctx, text, x, y, maxW, font, color, align = 'left', baseline = 'middle') {
  if (!text || maxW <= 8) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const match = font.match(/(\d+(?:\.\d+)?)px/);
  let size = match ? parseFloat(match[1]) : 24;
  let curFont = font;
  while (size > 11) {
    ctx.font = curFont;
    if (ctx.measureText(text).width <= maxW) break;
    size -= 2;
    curFont = font.replace(/(\d+(?:\.\d+)?)px/, `${size}px`);
  }
  ctx.font = curFont;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function parseCropRect(raw, imgW, imgH) {
  if (!raw) return { sx: 0, sy: 0, sw: imgW, sh: imgH };
  const x = Array.isArray(raw) ? raw[0] : (raw.x ?? 0);
  const y = Array.isArray(raw) ? raw[1] : (raw.y ?? 0);
  const w = Array.isArray(raw) ? raw[2] : (raw.w ?? raw.width ?? imgW);
  const h = Array.isArray(raw) ? raw[3] : (raw.h ?? raw.height ?? imgH);
  const sx = Math.max(0, Math.min(imgW - 1, Number(x) || 0));
  const sy = Math.max(0, Math.min(imgH - 1, Number(y) || 0));
  const sw = Math.max(1, Math.min(imgW - sx, Number(w) || imgW));
  const sh = Math.max(1, Math.min(imgH - sy, Number(h) || imgH));
  return { sx, sy, sw, sh };
}

function extractSourceLabel(data) {
  if (data.source) return String(data.source);
  if (data.domain) return String(data.domain);
  if (data.url) {
    try {
      const u = new URL(String(data.url));
      return u.hostname || String(data.url);
    } catch {
      return String(data.url);
    }
  }
  return 'LOCAL CAPTURE';
}

function clampStageRect(rect = {}, captionSafe = true) {
  const margin = 24;
  const maxBottom = captionSafe ? CAPTION_SAFE_BOTTOM : STAGE_H - margin;
  const rawX = Number.isFinite(rect.x) ? rect.x : 244;
  const rawY = Number.isFinite(rect.y) ? rect.y : 144;
  const rawW = Number.isFinite(rect.w) ? rect.w : 1432;
  const rawH = Number.isFinite(rect.h) ? rect.h : 760;

  const x = Math.max(margin, Math.min(STAGE_W - margin - 240, rawX));
  const y = Math.max(margin, Math.min(maxBottom - 200, rawY));
  const w = Math.max(240, Math.min(STAGE_W - margin - x, rawW));
  const h = Math.max(200, Math.min(maxBottom - y, rawH));
  return { x, y, w, h };
}

export function loadScreenshotImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load local screenshot: ${src}`));
    img.src = src;
  });
}

export function annotatedScreenshotPlate(ctx, rect = {}, data = {}, progress = 1) {
  const p = easeMaskReveal(clamp01(progress));
  if (p <= 0.001) return null;

  const captionSafe = data.captionSafe !== false;
  const r = clampStageRect(rect, captionSafe);
  ctx.recordEchoWidget?.('annotatedScreenshotPlate');
  ctx.recordEchoPanel?.(r);
  const light = data.light ?? false;
  const bg = light ? PAL.paper : PAL.matte;
  const innerBg = light ? PAL.ivory : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const shadow = light ? PAL.ink : PAL.black;

  const pad = 22;
  const headerH = 44;
  const footerH = 54;

  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w * p, r.h + 8);
  ctx.clip();

  drawOffsetPlate(ctx, r.x, r.y, r.w, r.h, bg, border, shadow, 6);

  // Header metadata strip
  const leftTag = (data.tag || (data.shot ? `EVIDENCE // ${data.shot}` : 'EVIDENCE // CAPTURE')).toUpperCase();
  const rightTag = (data.badge || (data.capturedAt || data.captured_at ? String(data.capturedAt || data.captured_at).slice(0, 10) : 'VERIFIED')).toUpperCase();
  fillFittedText(ctx, leftTag, r.x + pad, r.y + headerH * 0.5 + 2, r.w * 0.62, `500 17px ${FONT.mono}`, muted);
  fillFittedText(ctx, rightTag, r.x + r.w - pad, r.y + headerH * 0.5 + 2, r.w * 0.3, `500 17px ${FONT.mono}`, accent, 'right');
  drawRule(ctx, r.x + pad, r.y + headerH, r.x + r.w - pad, r.y + headerH, light, 1.5);

  // Inner excerpt frame
  const frameX = r.x + pad;
  const frameY = r.y + headerH + 12;
  const frameW = r.w - pad * 2;
  const frameH = Math.max(80, r.h - headerH - footerH - 24);

  ctx.fillStyle = innerBg;
  ctx.fillRect(frameX, frameY, frameW, frameH);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(frameX, frameY, frameW, frameH);

  // Focal excerpt image
  const img = data.image;
  const imgReady = img && (img.naturalWidth > 0 || img.width > 0);
  let drawBox = { x: frameX, y: frameY, w: frameW, h: frameH };

  if (imgReady) {
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    const { sx, sy, sw, sh } = parseCropRect(data.cropRect || data.crop_rect, imgW, imgH);
    const scale = data.fit === 'cover'
      ? Math.max(frameW / sw, frameH / sh)
      : Math.min(frameW / sw, frameH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = frameX + (frameW - dw) * 0.5;
    const dy = frameY + (frameH - dh) * 0.5;
    drawBox = { x: dx, y: dy, w: dw, h: dh };

    ctx.save();
    ctx.beginPath();
    ctx.rect(frameX, frameY, frameW, frameH);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

    // Optional visual redaction bars (normalized 0..1 inside drawn excerpt)
    if (Array.isArray(data.redactions)) {
      ctx.fillStyle = PAL.ink;
      for (const red of data.redactions) {
        if (red && typeof red === 'object' && Number.isFinite(red.x) && Number.isFinite(red.w)) {
          ctx.fillRect(dx + red.x * dw, dy + (red.y || 0) * dh, red.w * dw, (red.h || 0.08) * dh);
        }
      }
    }
    ctx.restore();
  } else {
    fillFittedText(ctx, 'NO SCREENSHOT LOADED', frameX + frameW * 0.5, frameY + frameH * 0.5, frameW - 40, `500 20px ${FONT.mono}`, muted, 'center');
  }

  // Optional Ink/Signal highlight outline
  if (data.outline) {
    const outCfg = typeof data.outline === 'object' ? data.outline : {};
    const outColor = outCfg.color || accent;
    const outWidth = outCfg.width ?? 3;
    let ox = drawBox.x;
    let oy = drawBox.y;
    let ow = drawBox.w;
    let oh = drawBox.h;
    if (outCfg.rect) {
      const hr = outCfg.rect;
      ox = drawBox.x + (hr.x ?? 0) * drawBox.w;
      oy = drawBox.y + (hr.y ?? 0) * drawBox.h;
      ow = (hr.w ?? 1) * drawBox.w;
      oh = (hr.h ?? 1) * drawBox.h;
    }
    ctx.save();
    ctx.strokeStyle = outColor;
    ctx.lineWidth = outWidth;
    ctx.strokeRect(ox, oy, ow, oh);
    if (outCfg.label) {
      const lbl = String(outCfg.label).toUpperCase();
      ctx.font = `500 14px ${FONT.mono}`;
      const lw = Math.min(ow, ctx.measureText(lbl).width + 18);
      ctx.fillStyle = outColor;
      ctx.fillRect(ox, Math.max(frameY, oy - 24), lw, 24);
      fillFittedText(ctx, lbl, ox + 9, Math.max(frameY, oy - 24) + 12, lw - 12, `500 14px ${FONT.mono}`, light ? PAL.onBurnt : PAL.onSignal);
    }
    ctx.restore();
  }

  // Footer source attribution metadata
  const footerY = r.y + r.h - footerH;
  drawRule(ctx, r.x + pad, footerY, r.x + r.w - pad, footerY, light, 1.5);
  const sourceLabel = `SRC // ${extractSourceLabel(data)}`.toUpperCase();
  const purposeLabel = data.caption || data.purpose || '';
  if (purposeLabel) {
    fillFittedText(ctx, sourceLabel, r.x + pad, footerY + footerH * 0.5, r.w * 0.36, `500 16px ${FONT.mono}`, accent);
    fillFittedText(ctx, purposeLabel, r.x + r.w - pad, footerY + footerH * 0.5, r.w * 0.54, `500 20px ${FONT.reading}`, ink, 'right');
  } else {
    fillFittedText(ctx, sourceLabel, r.x + pad, footerY + footerH * 0.5, r.w - pad * 2, `500 16px ${FONT.mono}`, accent);
  }

  ctx.restore();
  return r;
}
