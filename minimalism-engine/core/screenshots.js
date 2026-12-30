import { FONT, PAL, accentColor, fitText } from './draw.js';
import { lerp, seg, smoothstep } from './math.js';

function rect(value) {
  if (Array.isArray(value)) {
    const [x, y, w, h] = value;
    return { x, y, w, h };
  }
  return { x: value?.x, y: value?.y, w: value?.w ?? value?.width, h: value?.h ?? value?.height };
}

function contains(outer, inner) {
  return [inner.x, inner.y, inner.w, inner.h].every(Number.isFinite)
    && inner.w > 0 && inner.h > 0 && inner.x >= outer.x && inner.y >= outer.y
    && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

async function loadEntry(entry) {
  const label = `${entry.shot} / ${entry.file}`;
  const parts = entry.file?.split('/') ?? [];
  if (!parts.length || parts.some(part => !part || part === '.' || part === '..' || part.includes('\\'))) {
    throw new Error(`Invalid screenshot file for ${label}`);
  }
  const image = new Image();
  image.src = `./assets/evidence/${parts.map(encodeURIComponent).join('/')}`;
  try {
    await image.decode();
  } catch {
    throw new Error(`Could not decode screenshot for ${label}`);
  }
  const dims = entry.source_dims;
  const width = dims?.w ?? dims?.width ?? dims?.[0];
  const height = dims?.h ?? dims?.height ?? dims?.[1];
  const crop = rect(entry.crop_rect);
  if (width !== image.naturalWidth || height !== image.naturalHeight
      || !contains({ x: 0, y: 0, w: width, h: height }, crop)) {
    throw new Error(`Screenshot dimensions or crop do not match ${label}`);
  }
  return { ...entry, crop, image };
}

export async function loadScreenshotEvidence(required) {
  let entries = window.__minimalismEvidence;
  if (!entries && required) {
    const response = await fetch('./assets/evidence/manifest.json');
    if (!response.ok) throw new Error('Missing screenshot evidence manifest');
    const manifest = await response.json();
    entries = Array.isArray(manifest) ? manifest : manifest.entries;
  }
  if (required && !entries?.length) throw new Error('Missing screenshot evidence in assets/evidence/manifest.json');
  const byShot = new Map();
  for (const asset of await Promise.all((entries ?? []).map(loadEntry))) {
    const files = byShot.get(asset.shot) ?? new Map();
    if (files.has(asset.file)) throw new Error(`Duplicate screenshot for ${asset.shot} / ${asset.file}`);
    files.set(asset.file, asset);
    byShot.set(asset.shot, files);
  }
  return {
    get(shot, file) {
      const files = byShot.get(shot);
      const asset = file ? files?.get(file) : files?.size === 1 ? files.values().next().value : null;
      if (!asset) throw new Error(`Missing or ambiguous screenshot for shot ${shot}${file ? ` / ${file}` : ''}`);
      return asset;
    },
    checkShots(shots) {
      const ids = new Set(shots.map(shot => shot.id));
      for (const [shot, files] of byShot) {
        if (!ids.has(shot)) throw new Error(`Unknown screenshot shot ${shot} / ${[...files.keys()].join(', ')}`);
      }
    },
  };
}

// The same photographed pixels fill the frame throughout the move.
// Focus and crop are expressed in source-image pixels.
export function drawScreenshot(ctx, asset, bounds, { focus = asset.crop, progress = 0, source, markRect = focus, overlay = false, tone = 'beige', callout = '' } = {}) {
  const { x, y, w, h } = bounds;
  const point = rect(focus);
  const target = markRect == null ? point : rect(markRect);
  if (!contains(point, target)) throw new Error('Screenshot mark must fit inside the final focus');
  if (!contains(asset.crop, point)) throw new Error(`Focus is outside screenshot crop for ${asset.shot} / ${asset.file}`);
  const mark = smoothstep(seg(progress, 0, 0.36));
  const zoom = smoothstep(seg(progress, 0.36, 1));
  const crop = Object.fromEntries(['x', 'y', 'w', 'h'].map(key => [key, lerp(asset.crop[key], point[key], zoom)]));
  const scale = Math.min(w / crop.w, h / crop.h);
  const left = x + (w - crop.w * scale) / 2;
  const top = y + (h - crop.h * scale) / 2;

  ctx.save();
  ctx.fillStyle = PAL.evidenceSurface;
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.rect(left, top, crop.w * scale, crop.h * scale);
  ctx.clip();
  ctx.drawImage(asset.image, crop.x, crop.y, crop.w, crop.h, left, top, crop.w * scale, crop.h * scale);
  ctx.fillStyle = PAL.accent;
  const highlightX = left + (target.x - crop.x) * scale;
  const highlightY = top + (target.y + target.h - crop.y) * scale - 5;
  if (markRect != null && mark > 0) {
    // Keylined mark keeps beige/accent visible on pure white source pages.
    const markColor = accentColor(tone);
    const width = target.w * scale * mark;
    ctx.fillStyle = PAL.evidenceInk;
    ctx.fillRect(highlightX, highlightY - 3, width, 8);
    ctx.fillStyle = markColor;
    ctx.fillRect(highlightX, highlightY, width, 5);
  }
  if (callout && mark > 0.2) {
    const cx = x + 24;
    const cy = y + h - 62;
    const cColor = tone === 'vermilion' ? PAL.vermilion : tone === 'cobalt' ? PAL.cobalt : PAL.evidenceInk;
    ctx.font = `700 20px ${FONT.mono}`;
    const cw = Math.min(w - 48, ctx.measureText(callout).width + 28);
    ctx.fillStyle = PAL.evidenceSurface;
    ctx.fillRect(cx, cy, cw, 38);
    ctx.strokeStyle = cColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, 38);
    fitText(ctx, callout, cx + 14, cy + 20, cw - 28, ctx.font, cColor, 'left', 'middle');
  }
  ctx.restore();

  const publisher = source ?? new URL(asset.url).hostname;
  if (overlay && publisher) {
    ctx.save();
    ctx.fillStyle = PAL.bg;
    ctx.font = `700 32px ${FONT.mono}`;
    const size = Math.min(w - 48, ctx.measureText(publisher).width + 40);
    ctx.fillRect(x + 24, y + 22, size, 58);
    fitText(ctx, publisher, x + 44, y + 62, size - 40, ctx.font, tone === 'cobalt' ? PAL.white : PAL.accent);
    ctx.restore();
  } else if (publisher) {
    fitText(ctx, publisher, x, y + h + 39, w, `700 28px ${FONT.mono}`, PAL.ink);
  }
}
