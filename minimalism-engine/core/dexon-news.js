// DEXON Stitch Sheets 02, 03 & 04 — News Labels, Source Tags, Result Type & Presenter Layouts
import { FONT, PAL, accentColor, accentOn, fitText } from './draw.js';
import { smoothstep, seg } from './math.js';
import { withCamera } from './camera.js';
import { SNAP_EASE } from './dexon-motion.js';

export const seat = Object.freeze({ x: 355, y: 0, w: 360, h: 480 });
// Shorts-safe 9:16 portrait bounds (Stitch 13228698327301296925):
export const VERTICAL_SAFE = Object.freeze({
  x: 48, y: 220, right: 950, bottom: 1497, w: 902, h: 1277, capX: 495, capY: 1435, capMaxW: 820,
});
export const beat = (t, start, d = 0.28) => smoothstep(seg(t, start, start + d));

export function fill(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function strokeBox(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

export function print(c, str, x, y, size, w, color = PAL.ink, mono = false) {
  fitText(c, str, x, y, w, (mono ? '700 ' : '800 ') + size + 'px ' + (mono ? FONT.mono : FONT.display), color);
}

// Sheet 02 / 01: Sharp 0px source & attribution tag strip.
// Supports tone: 'white' | 'dark' | 'beige' | 'cobalt' | 'vermilion' | 'bw'
export function sourceTag(c, { text, x = 48, y = 36, h = 42, maxW = 640, tone = 'dark', size = 20 }) {
  c.save();
  const font = `700 ${size}px ${FONT.mono}`;
  c.font = font;
  const dotPad = tone === 'vermilion' ? 20 : 0;
  const padX = 16;
  const width = Math.min(maxW, Math.ceil(c.measureText(text).width) + padX * 2 + dotPad);
  let bg = PAL.bg, fg = PAL.ink, border = PAL.border;
  if (tone === 'white') { bg = PAL.evidenceSurface; fg = PAL.evidenceInk; border = PAL.evidenceInk; }
  else if (tone === 'beige') { bg = PAL.beige; fg = PAL.evidenceInk; border = PAL.evidenceInk; }
  else if (tone === 'cobalt' || tone === 'verified' || tone === 'live') { bg = PAL.cobalt; fg = PAL.white; border = null; }
  else if (tone === 'vermilion' || tone === 'caveat' || tone === 'gated' || tone === 'breaking') { bg = PAL.evidenceSurface; fg = PAL.evidenceInk; border = PAL.vermilion; }
  else if (tone === 'bw') { bg = PAL.evidenceInk; fg = PAL.white; border = null; }

  fill(c, x, y, width, h, bg);
  if (border) strokeBox(c, x, y, width, h, border, 2);
  if (tone === 'vermilion' || tone === 'caveat' || tone === 'gated' || tone === 'breaking') {
    fill(c, x + padX - 2, y + h / 2 - 5, 10, 10, PAL.vermilion);
  }
  fitText(c, text, x + padX + dotPad, y + h / 2 + 1, width - padX * 2 - dotPad, font, fg, 'left', 'middle');
  c.restore();
  return width;
}

// Sheet 02 / 02: Full-backed lower-third news label (opaque from frame 0; only rule sweeps).
// Backwards compatible with { text, x, y, maxW, p }.
export function newsLabel(c, { text, x = 48, y = 364, maxW = 840, p = 1, tone = 'beige', prefix = '', statusTag = '' }) {
  c.save();
  const displayFont = '750 48px ' + FONT.display;
  const monoFont = '700 20px ' + FONT.mono;
  const accent = accentColor(tone);
  const isVermilion = tone === 'vermilion' || tone === 'gated' || tone === 'caveat' || tone === 'breaking';

  c.font = monoFont;
  const preW = prefix ? c.measureText(prefix).width + 58 : 0;
  const tagW = statusTag ? c.measureText(statusTag).width + 44 : 0;
  const dotW = !prefix && isVermilion ? 28 : 0;

  c.font = displayFont;
  const measured = c.measureText(text).width;
  const minW = Math.min(maxW, preW + dotW + measured + tagW + 48);
  const width = Math.max(48, minW);
  if (!Number.isFinite(width) || width <= 48 || measured > Math.max(1, width - preW - dotW - tagW - 48) * 1.2) {
    c.restore();
    throw new Error('Shorten newsLabel or widen maxW: ' + text);
  }
  const k = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  const sweep = SNAP_EASE(k);
  fill(c, x, y, width, 86, PAL.bg);
  strokeBox(c, x, y, width, 86, PAL.border, 1);

  let tx = x + 24;
  if (prefix) {
    fitText(c, prefix, tx, y + 44, preW - 50, monoFont, PAL.inkSoft, 'left', 'middle');
    const ax = tx + preW - 46;
    fill(c, ax, y + 29, 30, 28, accent);
    fitText(c, '→', ax + 15, y + 44, 24, monoFont, accent === PAL.beige ? PAL.evidenceInk : PAL.white, 'center', 'middle');
    tx += preW;
  } else if (isVermilion) {
    fill(c, tx, y + 36, 12, 12, PAL.vermilion);
    tx += dotW;
  }

  fitText(c, text, tx, y + 59, Math.max(1, width - (tx - x) - tagW - 24), displayFont, PAL.ink);
  if (statusTag) {
    const bw = tagW - 14;
    const bx = x + width - bw - 18;
    const isSolid = tone === 'cobalt' || tone === 'verified' || tone === 'live';
    fill(c, bx, y + 24, bw, 38, isSolid ? PAL.evidenceSurface : PAL.bg);
    strokeBox(c, bx, y + 24, bw, 38, isVermilion ? PAL.vermilion : PAL.evidenceSurface, 2);
    fitText(c, statusTag, bx + bw / 2, y + 44, bw - 16, monoFont, isSolid ? PAL.evidenceInk : PAL.ink, 'center', 'middle');
  }

  fill(c, x, y + 81, width * sweep, 5, accent);
  c.restore();
}

// Local wide-shot OR full-9:16 camera helper (auto-detects active canvas offset: 656.25 vs 0).
export function wideCamera(c, cam, draw) {
  const oy = Math.abs(c.getTransform().f - 656.25) < 5 ? 656.25 : 0;
  if (oy === 0) {
    withCamera(c, cam, 1, draw);
    return;
  }
  c.save();
  c.translate(0, -oy);
  withCamera(c, cam, 1, () => { c.translate(0, oy); draw(); });
  c.restore();
}

// Sheet 04 / 01: Flank Opening — strictly empty center seat for seated host silhouette.
export function presenter(c, { eyebrow, first, last, side, detail, p, tone = 'beige', detailBadge = false }) {
  const k = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  const accent = accentColor(tone);
  fill(c, 0, 0, 1080, 608, PAL.bg);
  print(c, eyebrow, 58, 87, 30, 279, PAL.inkSoft, true);
  fill(c, 59, 113, 48 + 222 * k, 5, accent);
  print(c, first, 53, 251, 105, 280);
  // A fixed mask and type size keep the second line anchored as it lands.
  c.save();
  c.beginPath();
  c.rect(42, 260, 300, 188);
  c.clip();
  print(c, last, 51, 386 + 30 * (1 - k), 129, 282, accent === PAL.bg ? PAL.ink : accent);
  c.restore();
  print(c, side, 745, 224, 40, 240, PAL.inkSoft, true);
  if (detailBadge) {
    sourceTag(c, { text: detail, x: 745, y: 258, h: 46, maxW: 260, tone: tone === 'cobalt' ? 'cobalt' : tone === 'vermilion' ? 'vermilion' : 'beige', size: 22 });
  } else {
    fill(c, 746, 246, 158, 3, PAL.border);
    print(c, detail, 745, 310, 41, 240, PAL.ink);
  }
}

// Sheet 04 / 02: Evidence Insert + Host — floating proof card upper-left, center seat strictly empty.
export function evidenceInsertHost(c, { cardSource, cardQuote, source, detail = '', p = 1, tone = 'beige' }) {
  const k = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  const accent = accentColor(tone);
  fill(c, 0, 0, 1080, 608, PAL.bg);
  // Floating white proof card kept strictly left of seat.x (355).
  const cw = 304;
  fill(c, 32, 48, cw, 286, PAL.evidenceSurface);
  strokeBox(c, 32, 48, cw, 286, PAL.evidenceInk, 2);
  fill(c, 32, 48, cw * SNAP_EASE(k), 6, accent);
  print(c, cardSource, 52, 92, 18, cw - 40, PAL.border, true);
  fitText(c, cardQuote, 52, 210, cw - 40, `800 32px ${FONT.display}`, PAL.evidenceInk, 'left', 'middle');
  // Upper-right attribution strip strictly right of seat.x + seat.w (715).
  fill(c, 738, 48, 306, 92, PAL.evidenceSurface);
  print(c, source, 756, 86, 20, 270, PAL.evidenceInk, true);
  if (detail) print(c, detail, 756, 118, 22, 270, PAL.border, true);
}

// Sheet 04 / 03: Opinion & Verdict Return — two-word judgment left, bordered key spec right, empty center seat.
export function verdictReturn(c, { judgment, side, p = 1, tone = 'vermilion' }) {
  const k = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  const accent = accentColor(tone);
  fill(c, 0, 0, 1080, 608, PAL.bg);
  print(c, judgment, 48, 260, 66, 290, PAL.ink);
  fill(c, 48, 284, 150 * SNAP_EASE(k), 6, accent);
  // Right key spec badge strictly right of seat.x + seat.w (715).
  const bw = 278;
  fill(c, 752, 214, bw, 76, PAL.bg);
  strokeBox(c, 752, 214, bw, 76, accent === PAL.bg ? PAL.white : accent, 2);
  fitText(c, side, 752 + bw / 2, 253, bw - 32, `700 28px ${FONT.mono}`, PAL.ink, 'center', 'middle');
}

// Sheet 03 / 01: Single hero result figure over dark B-roll or illustration.
export function resultType(c, { value, measure, baseline, comparison, badge = '', tone = 'beige', p = 1 }) {
  const k = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
  const accent = tone === 'white' ? PAL.white : accentColor(tone);
  const shade = c.createLinearGradient(0, 0, 1080, 0);
  shade.addColorStop(0, 'rgba(17,17,16,.94)');
  shade.addColorStop(1, 'rgba(17,17,16,.76)');
  fill(c, 0, 0, 1080, 608, shade);
  print(c, measure, 62, 163, 54, 852, PAL.ink);
  if (badge) {
    sourceTag(c, { text: badge, x: 64, y: 422, h: 44, maxW: 850, tone: tone === 'vermilion' ? 'vermilion' : tone === 'cobalt' ? 'cobalt' : 'beige', size: 22 });
  } else {
    print(c, baseline, 64, 441, 39, 850, PAL.inkSoft, true);
  }
  if (comparison) {
    fill(c, 595, 330, 320, 2, PAL.border);
    print(c, comparison, 595, 310, 47, 320, PAL.ink);
  }
  c.save();
  c.beginPath();
  c.rect(48, 234, 510, 172);
  c.clip();
  print(c, value, 54, 371 + 200 * (1 - SNAP_EASE(k)), 176, 497, accent);
  c.restore();
}
