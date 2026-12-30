// Neubrutalism Engine — Style-Locked Ink, Hard-Shadow Primitives & 8 Curated Palettes
// Default `cyberPoster` matches the approved Neubrutalism 2D Sheet:
// Cream #FFFDF5, Deep Black #111111 (4.5px outlines + zero-blur offset shadows),
// Electric Yellow #E8FF2A, Hot Coral #FF5E6C, Cyan #19D3DA, Lime #A6F750.
// Plus 8 curated Stitch Neubrutalism palettes (6 light, 2 dark) including Classic Arcade Cream.
import { clamp, TAU } from './math.js';

const BASE_DEFAULTS = {
  skin: '#E5A982',
  skinShade: '#CA8B63',
  hair: '#141416',
  cargoBlack: '#1C1D21',
  cargoShade: '#2F3239',
  greyLight: '#D8DAD8',
  greyMid: '#9BA2A8',
  greyDark: '#4D5359',
  white: '#FFFFFF',
  nightSky: '#15171E',
  nightBuilding: '#272B36',
  duskSky: '#FFAE97',
};

function makeGroup(g) {
  return {
    ...BASE_DEFAULTS,
    mode: g.dark ? 'dark' : 'light',
    bg: g.canvas,
    bgCard: g.dark ? '#1A1E28' : '#FFFFFF',
    bgWarm: g.dark ? '#111318' : g.canvas,
    ink: g.ink,
    cardText: g.cardText || '#000000',
    tagBg: g.tagBg || g.ink,
    tagInk: g.tagInk || '#FFFFFF',
    primary: g.primary,
    secondary: g.secondary,
    tertiary: g.tertiary,
    extra: g.extra || g.primary,
    yellow: g.primary,
    yellowShade: g.primary,
    coral: g.tertiary,
    coralShade: g.tertiary,
    cyan: g.secondary,
    cyanShade: g.secondary,
    lime: g.extra || g.secondary,
    limeShade: g.extra || g.secondary,
    white: '#FFFFFF',
    displayName: g.name || '',
  };
}

export const PALETTE_GROUPS = {
  // 02 / Default (approved Neubrutalism 2D Sheet)
  cyberPoster: {
    ...BASE_DEFAULTS,
    mode: 'light',
    bg: '#FFFDF5',
    bgCard: '#FFFDF5',
    bgWarm: '#F2EFE2',
    ink: '#111111',
    cardText: '#111111',
    tagBg: '#111111',
    tagInk: '#E8FF2A',
    primary: '#E8FF2A',
    secondary: '#19D3DA',
    tertiary: '#FF5E6C',
    extra: '#A6F750',
    yellow: '#E8FF2A',
    yellowShade: '#C7DC16',
    coral: '#FF5E6C',
    coralShade: '#DF4150',
    cyan: '#19D3DA',
    cyanShade: '#10A7AE',
    lime: '#A6F750',
    limeShade: '#82D12E',
    displayName: 'Cyber Poster',
  },
  // 01. Classic Arcade Cream (uistyleguide.com reference screenshot)
  classicArcade: makeGroup({
    name: 'Classic Arcade Cream',
    canvas: '#FDF9E8',
    primary: '#FFE600',
    secondary: '#00D66B',
    tertiary: '#FF7A00',
    extra: '#B37CFF',
    ink: '#000000',
    tagBg: '#000000',
    tagInk: '#FFFFFF',
    cardText: '#000000',
    dark: false,
  }),
  // 03. Swiss Brutal Red
  swissBrutalRed: makeGroup({
    name: 'Swiss Brutal Red',
    canvas: '#F7F4EB',
    primary: '#FF3B30',
    secondary: '#FFD60A',
    tertiary: '#FFFFFF',
    extra: '#FFD60A',
    ink: '#111111',
    tagBg: '#111111',
    tagInk: '#FFFFFF',
    cardText: '#111111',
    dark: false,
  }),
  // 04. Editorial Cobalt & Lime
  editorialCobalt: makeGroup({
    name: 'Editorial Cobalt & Lime',
    canvas: '#F4F6F4',
    primary: '#C8F135',
    secondary: '#2563EB',
    tertiary: '#FF6B4A',
    extra: '#C8F135',
    ink: '#111111',
    tagBg: '#111111',
    tagInk: '#C8F135',
    cardText: '#111111',
    dark: false,
  }),
  // 05. Bubblegum Pop
  bubblegumPop: makeGroup({
    name: 'Bubblegum Pop',
    canvas: '#FFF8FB',
    primary: '#FF69B4',
    secondary: '#00E5A3',
    tertiary: '#FFE135',
    extra: '#00E5A3',
    ink: '#111111',
    tagBg: '#111111',
    tagInk: '#FFFFFF',
    cardText: '#111111',
    dark: false,
  }),
  // 06. Industrial Concrete
  industrialConcrete: makeGroup({
    name: 'Industrial Concrete',
    canvas: '#E8E6E1',
    primary: '#FF5500',
    secondary: '#D4FF00',
    tertiary: '#FFFFFF',
    extra: '#D4FF00',
    ink: '#0F0F0F',
    tagBg: '#0F0F0F',
    tagInk: '#D4FF00',
    cardText: '#0F0F0F',
    dark: false,
  }),
  // 07. Midnight Arcade (Dark Brutalism)
  midnightArcade: makeGroup({
    name: 'Midnight Arcade',
    canvas: '#111318',
    primary: '#FFE600',
    secondary: '#00E5FF',
    tertiary: '#FF4D6D',
    extra: '#FFE600',
    ink: '#FFFFFF',
    tagBg: '#FFFFFF',
    tagInk: '#111318',
    cardText: '#000000',
    dark: true,
  }),
  // 08. Terminal Acid (Dark Brutalism)
  terminalAcid: makeGroup({
    name: 'Terminal Acid',
    canvas: '#0D1117',
    primary: '#A6F750',
    secondary: '#C084FC',
    tertiary: '#FB923C',
    extra: '#A6F750',
    ink: '#FFFFFF',
    tagBg: '#FFFFFF',
    tagInk: '#0D1117',
    cardText: '#000000',
    dark: true,
  }),
};

export const PAL = { ...PALETTE_GROUPS.cyberPoster };
let activePaletteName = 'cyberPoster';

export function setPalette(nameOrObj = 'cyberPoster') {
  if (typeof nameOrObj === 'string') {
    const grp = PALETTE_GROUPS[nameOrObj];
    if (!grp) throw new Error(`Unknown neubrutalism palette group: ${nameOrObj}`);
    activePaletteName = nameOrObj;
    Object.assign(PAL, grp);
  } else if (nameOrObj && typeof nameOrObj === 'object') {
    activePaletteName = nameOrObj.name || 'custom';
    Object.assign(PAL, makeGroup(nameOrObj));
  }
  return PAL;
}

export function resetPalette() {
  return setPalette('cyberPoster');
}

export const getPaletteName = () => activePaletteName;
export const listPalettes = () => Object.keys(PALETTE_GROUPS);

export const INK_W = 4.5;

export const FONT = {
  display: '"Archivo", "Inter", sans-serif',
  punch: '"Anton", "Inter", sans-serif',
  body: '"Inter", sans-serif',
  mono: '"FreeMono", monospace',
};

export function rr(ctx, x, y, w, h, r = 10) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function circle(ctx, x, y, r, fill, stroke = PAL.ink, lw = INK_W) {
  if (!Number.isFinite(r) || r <= 0.01) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0, stroke = PAL.ink, lw = INK_W) {
  if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx <= 0.01 || ry <= 0.01) return;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function poly(ctx, pts, fill, stroke = PAL.ink, lw = INK_W, close = true) {
  if (!pts || pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function line(ctx, pts, color = PAL.ink, lw = INK_W, dash = null) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
}

/**
 * Neubrutalist Hard Zero-Blur Offset Box + Cel Shade + Thick Black Outline.
 */
export function brutalBox(ctx, x, y, w, h, r = 10, fill = PAL.yellow, opts = {}) {
  const sx = opts.shadowX ?? 8;
  const sy = opts.shadowY ?? 8;
  const lw = opts.lw ?? INK_W;

  if (sx !== 0 || sy !== 0) {
    rr(ctx, x + sx, y + sy, w, h, r);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
  }

  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();

  if (opts.shade) {
    ctx.save();
    rr(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = opts.shade;
    ctx.fillRect(x + w * 0.78, y, w * 0.25, h);
    ctx.restore();
  }

  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Seamless 2-pass thick comic ink limb chain (eliminates joint seams!).
 */
export function brutalChain(ctx, pts, width, fill, ink = PAL.ink, outlineW = INK_W) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = ink;
  ctx.lineWidth = width + outlineW * 2;
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export function dotGrid(ctx, x, y, w, h, step = 44, color = 'rgba(17,17,17,0.12)', r = 2.5) {
  ctx.save();
  ctx.fillStyle = color;
  for (let gx = x; gx <= x + w; gx += step) {
    for (let gy = y; gy <= y + h; gy += step) {
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function comicStarburst(ctx, x, y, outerR, innerR, spikes = 10, fill = PAL.yellow, rot = 0, lwArg = INK_W) {
  let strokeCol = PAL.ink;
  let rotAngle = 0;
  let lw = Number.isFinite(+lwArg) ? +lwArg : INK_W;
  if (typeof rot === 'string') {
    const parsed = Number(rot);
    if (Number.isFinite(parsed)) rotAngle = parsed;
    else strokeCol = rot;
  } else if (Number.isFinite(+rot)) {
    rotAngle = +rot;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotAngle);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * TAU;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function groundShadow(ctx, x, y, rx, ry = 12, alpha = 0.28) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 0.7);
  ell(ctx, x, y, clamp(rx, 2, 4000), clamp(ry, 2, 4000), PAL.ink, 0, null);
  ctx.restore();
}

export function fitText(ctx, text, x, y, maxW, fontSpec, color = PAL.ink, align = 'left', baseline = 'alphabetic') {
  ctx.save();
  ctx.font = fontSpec;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const mw = ctx.measureText(text).width;
  const scale = mw > maxW && maxW > 0 ? maxW / mw : 1;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
