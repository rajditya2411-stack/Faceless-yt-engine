// Minimalism Engine — Style-Locked Palette Groups & Vector Drawing Primitives
// Default `swissPaper` matches the approved Minimalist 2D Design Sheet:
// Warm off-white #F4F1EA, charcoal ink #232528, slate grey, muted sage, muted terracotta, 1px hairline Swiss grids.
// Plus 8 curated 3-color Minimalism palette groups (6 light, 2 dark) enforcing strict 3-role contrast lock.
import { clamp, TAU } from './math.js';

const BASE_DEFAULTS = {
  // Skin & neutral clothing (preserved across palette switches)
  skin: '#EED2BC',
  skinShade: '#DDBB9F',
  hair: '#232528',
  hairHi: '#3C4045',
  sneaker: '#FAF8F2',
  sneakerSole: '#C9C4B8',
  bag: '#232528',
  bagAccent: '#4A525A',

  // Atmosphere / Night / Alert accents
  nightSky: '#1D2228',
  nightMid: '#282E36',
  nightBuilding: '#323942',
  nightWindow: '#E6C280',
  duskSky: '#D9C3B0',
  duskHill: '#A49286',
  danger: '#C95244',
  amber: '#D89B48',
  white: '#FAF8F2',
};

function makeGroup(g) {
  return {
    ...BASE_DEFAULTS,
    mode: g.dark ? 'dark' : (g.mode || 'light'),
    bg: g.canvas,
    bgCard: g.surface,
    bgWarm: g.surfaceSubtle,
    surfaceSubtle: g.surfaceSubtle,
    border: g.border,
    ink: g.ink,
    inkSoft: g.muted,
    gridLine: g.border,
    gridDark: g.muted,
    slateDark: g.muted,
    slate: g.muted,
    slateMid: g.bar3 || g.border,
    slateLight: g.border,
    slateGlass: g.surfaceSubtle,
    sageDark: g.tintInk || g.accent,
    sage: g.accent,
    sageLight: g.border,
    sageTint: g.tint,
    terraDark: g.roseInk || g.accent,
    terra: g.accent,
    terraLight: g.accent,
    terraTint: g.roseBg,
    accent: g.accent,
    accentText: g.tooltipInk || '#FFFFFF',
    secondary: g.bar2 || g.muted,
    tint: g.tint,
    tintInk: g.tintInk,
    roseBg: g.roseBg,
    roseInk: g.roseInk,
    tooltipBg: g.tooltipBg,
    tooltipInk: g.tooltipInk,
    tooltipMuted: g.tooltipMuted,
    bar1: g.bar1,
    bar2: g.bar2,
    bar3: g.bar3,
    arcInactive: g.arcInactive,
    heat1: g.heat1,
    heat2: g.heat2,
    heat3: g.heat3,
    heat4: g.heat4,
    white: '#FFFFFF',
    mood: g.role || '',
    displayName: g.name || '',
  };
}

export const PALETTE_GROUPS = {
  swissPaper: {
    ...BASE_DEFAULTS,
    mode: 'light',
    bg: '#F4F1EA',
    bgCard: '#FAF8F2',
    bgWarm: '#EBE6DA',
    surfaceSubtle: '#EFECE3',
    border: '#E2DDD2',
    ink: '#232528',
    inkSoft: '#3A3E42',
    gridLine: '#D6D0C4',
    gridDark: '#B8B1A3',
    slateDark: '#4A525A',
    slate: '#6E7780',
    slateMid: '#9AA2A9',
    slateLight: '#C9CFD4',
    slateGlass: '#DCE2E6',
    sageDark: '#5D735E',
    sage: '#8AA08B',
    sageLight: '#B4C4B4',
    sageTint: '#DCE4DC',
    terraDark: '#8E4B36',
    terra: '#B86B52',
    terraLight: '#D5937D',
    terraTint: '#EED9D1',
    accent: '#B86B52',
    accentText: '#FAF8F2',
    secondary: '#5D735E',
    tint: '#DCE4DC',
    tintInk: '#3D5745',
    roseBg: '#EED9D1',
    roseInk: '#8E4B36',
    tooltipBg: '#232528',
    tooltipInk: '#FAF8F2',
    tooltipMuted: '#9AA2A9',
    bar1: '#232528',
    bar2: '#6E7780',
    bar3: '#D6D0C4',
    arcInactive: '#E2DDD2',
    heat1: '#EFECE3',
    heat2: '#D6D0C4',
    heat3: '#6E7780',
    heat4: '#232528',
    mood: 'Default Swiss editorial paper & terracotta',
  },
  // 01. Cool Alabaster & Steel Blue (Core Editorial SaaS - Image 3 exact tokens)
  coolAlabaster: makeGroup({
    name: 'Cool Alabaster & Steel Blue',
    role: 'Core Editorial SaaS',
    canvas: '#ECEEF1',
    surface: '#FFFFFF',
    surfaceSubtle: '#F9FAFB',
    border: '#E2E5EA',
    ink: '#111827',
    muted: '#6B7280',
    accent: '#3B82F6',
    tint: '#DCFCE7',
    tintInk: '#15803D',
    roseBg: '#FEE2E2',
    roseInk: '#B91C1C',
    tooltipBg: '#18181B',
    tooltipInk: '#FFFFFF',
    tooltipMuted: '#9CA3AF',
    bar1: '#18181B',
    bar2: '#525866',
    bar3: '#D1D5DB',
    arcInactive: '#E5E7EB',
    heat1: '#F3F4F6',
    heat2: '#D1D5DB',
    heat3: '#6B7280',
    heat4: '#18181B',
    dark: false,
  }),
  // 02. Warm Ivory, Forest Pine & Saddle Brown (Private Wealth & Advisory)
  warmIvoryForest: makeGroup({
    name: 'Warm Ivory, Forest Pine & Saddle Brown',
    role: 'Private Wealth & Advisory',
    canvas: '#F5F2EB',
    surface: '#FFFFFF',
    surfaceSubtle: '#FAF8F4',
    border: '#E6E1D6',
    ink: '#143D2B',
    muted: '#5E5A52',
    accent: '#9C5A34',
    tint: '#E6EFE9',
    tintInk: '#143D2B',
    roseBg: '#F5E6E0',
    roseInk: '#8F3D24',
    tooltipBg: '#143D2B',
    tooltipInk: '#FFFFFF',
    tooltipMuted: '#C2D1C9',
    bar1: '#143D2B',
    bar2: '#5E5A52',
    bar3: '#D8D2C5',
    arcInactive: '#E6E1D6',
    heat1: '#EFECE4',
    heat2: '#D5CFC2',
    heat3: '#5E5A52',
    heat4: '#143D2B',
    dark: false,
  }),
  // 03. Porcelain, Obsidian & Champagne Gold (Quiet Luxury Telemetry)
  porcelainGold: makeGroup({
    name: 'Porcelain, Obsidian & Champagne Gold',
    role: 'Quiet Luxury Telemetry',
    canvas: '#F7F5F0',
    surface: '#FFFFFF',
    surfaceSubtle: '#FAF9F5',
    border: '#E8E4DA',
    ink: '#161618',
    muted: '#5E5B55',
    accent: '#B08938',
    tint: '#F5EFE0',
    tintInk: '#735516',
    roseBg: '#F6E8E6',
    roseInk: '#9E3B33',
    tooltipBg: '#161618',
    tooltipInk: '#FFFFFF',
    tooltipMuted: '#C4BEB9',
    bar1: '#161618',
    bar2: '#5E5B55',
    bar3: '#DDD8CC',
    arcInactive: '#E8E4DA',
    heat1: '#F0EDE4',
    heat2: '#D9D3C4',
    heat3: '#5E5B55',
    heat4: '#161618',
    dark: false,
  }),
  // 04. Mist Gray, Deep Navy & Slate Teal (Editorial Fintech)
  mistNavyTeal: makeGroup({
    name: 'Mist Gray, Deep Navy & Slate Teal',
    role: 'Editorial Fintech',
    canvas: '#EDF0F4',
    surface: '#FFFFFF',
    surfaceSubtle: '#F7F9FB',
    border: '#DFE4EC',
    ink: '#0F1E36',
    muted: '#526071',
    accent: '#1F7A7A',
    tint: '#E0F2F1',
    tintInk: '#166161',
    roseBg: '#FDE8E8',
    roseInk: '#B42318',
    tooltipBg: '#0F1E36',
    tooltipInk: '#FFFFFF',
    tooltipMuted: '#B8C4D4',
    bar1: '#0F1E36',
    bar2: '#526071',
    bar3: '#CBD5E1',
    arcInactive: '#E2E8F0',
    heat1: '#EEF2F6',
    heat2: '#CBD5E1',
    heat3: '#526071',
    heat4: '#0F1E36',
    dark: false,
  }),
  // 05. Sandstone, Espresso & Terracotta Clay (Warm Architectural)
  sandstoneTerracotta: makeGroup({
    name: 'Sandstone, Espresso & Terracotta Clay',
    role: 'Warm Architectural',
    canvas: '#F4EFE8',
    surface: '#FCFBF8',
    surfaceSubtle: '#F7F3EC',
    border: '#E6DFD4',
    ink: '#241E1A',
    muted: '#635B55',
    accent: '#B85D43',
    tint: '#F6E8E3',
    tintInk: '#8F3F28',
    roseBg: '#F7E4E1',
    roseInk: '#9E3528',
    tooltipBg: '#241E1A',
    tooltipInk: '#FCFBF8',
    tooltipMuted: '#C9BFB6',
    bar1: '#241E1A',
    bar2: '#635B55',
    bar3: '#DDD5C9',
    arcInactive: '#E6DFD4',
    heat1: '#EFEAE1',
    heat2: '#D8CFC2',
    heat3: '#635B55',
    heat4: '#241E1A',
    dark: false,
  }),
  // 06. Pearl White, Graphite & Muted Sage (Calm Productivity)
  pearlSage: makeGroup({
    name: 'Pearl White, Graphite & Muted Sage',
    role: 'Calm Productivity',
    canvas: '#F3F5F2',
    surface: '#FFFFFF',
    surfaceSubtle: '#F8FAF7',
    border: '#E2E6E0',
    ink: '#1C201E',
    muted: '#59605B',
    accent: '#5B7C65',
    tint: '#E6EFE8',
    tintInk: '#3D5745',
    roseBg: '#F7E6E6',
    roseInk: '#A63A3A',
    tooltipBg: '#1C201E',
    tooltipInk: '#FFFFFF',
    tooltipMuted: '#B8C0BB',
    bar1: '#1C201E',
    bar2: '#59605B',
    bar3: '#D4DBD5',
    arcInactive: '#E2E6E0',
    heat1: '#ECEFEC',
    heat2: '#CFD6D0',
    heat3: '#59605B',
    heat4: '#1C201E',
    dark: false,
  }),
  // 07. Obsidian Night, Charcoal & Soft Emerald (Dark-Mode Executive)
  obsidianEmerald: makeGroup({
    name: 'Obsidian Night, Charcoal & Soft Emerald',
    role: 'Dark-Mode Executive',
    canvas: '#0B0E11',
    surface: '#14191F',
    surfaceSubtle: '#1B222A',
    border: '#222933',
    ink: '#F3F4F6',
    muted: '#9CA3AF',
    accent: '#22C58B',
    tint: '#132D24',
    tintInk: '#34D399',
    roseBg: '#311B1E',
    roseInk: '#F87171',
    tooltipBg: '#1F262E',
    tooltipInk: '#F3F4F6',
    tooltipMuted: '#9CA3AF',
    bar1: '#22C58B',
    bar2: '#4B5563',
    bar3: '#28303B',
    arcInactive: '#222933',
    heat1: '#1B222A',
    heat2: '#28323E',
    heat3: '#4B5563',
    heat4: '#22C58B',
    dark: true,
  }),
  // 08. Midnight Slate, Deep Indigo & Ice Blue (Dark-Mode Analytics)
  midnightIceBlue: makeGroup({
    name: 'Midnight Slate, Deep Indigo & Ice Blue',
    role: 'Dark-Mode Analytics',
    canvas: '#0D1117',
    surface: '#161B22',
    surfaceSubtle: '#1D242E',
    border: '#262D37',
    ink: '#E6EDF3',
    muted: '#8B949E',
    accent: '#58A6FF',
    tint: '#162436',
    tintInk: '#79B8FF',
    roseBg: '#331C20',
    roseInk: '#FF7B72',
    tooltipBg: '#212832',
    tooltipInk: '#E6EDF3',
    tooltipMuted: '#8B949E',
    bar1: '#58A6FF',
    bar2: '#485260',
    bar3: '#28303B',
    arcInactive: '#262D37',
    heat1: '#1D242E',
    heat2: '#2A3340',
    heat3: '#485260',
    heat4: '#58A6FF',
    dark: true,
  }),
};

export const PAL = { ...PALETTE_GROUPS.swissPaper };
let activePaletteName = 'swissPaper';

export function setPalette(nameOrObj = 'swissPaper') {
  if (typeof nameOrObj === 'string') {
    const grp = PALETTE_GROUPS[nameOrObj];
    if (!grp) throw new Error(`Unknown minimalism palette group: ${nameOrObj}`);
    activePaletteName = nameOrObj;
    Object.assign(PAL, grp);
  } else if (nameOrObj && typeof nameOrObj === 'object') {
    activePaletteName = nameOrObj.name || 'custom';
    Object.assign(PAL, makeGroup(nameOrObj));
  }
  return PAL;
}

export function resetPalette() {
  return setPalette('swissPaper');
}

export const getPaletteName = () => activePaletteName;
export const listPalettes = () => Object.keys(PALETTE_GROUPS);

export const FONT = {
  display: '"Inter", "DM Sans", sans-serif',
  body: '"DM Sans", "Inter", sans-serif',
  mono: '"FreeMono", monospace',
};

export function rr(ctx, x, y, w, h, r = 8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function circle(ctx, x, y, r, fill, stroke = null, lw = 2.5) {
  if (!Number.isFinite(r) || r <= 0.01) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0, stroke = null, lw = 2.5) {
  if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx <= 0.01 || ry <= 0.01) return;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function poly(ctx, pts, fill, stroke = null, lw = 2.5, close = true) {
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

export function line(ctx, pts, color = PAL.ink, lw = 2.5, dash = null) {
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
 * Clean inked rectangle with optional right/bottom cel shadow band (Minimalism vector craft).
 */
export function celBox(ctx, x, y, w, h, r, fill, shade = null, ink = PAL.ink, lw = 2.5) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (shade) {
    ctx.save();
    rr(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = shade;
    ctx.fillRect(x + w * 0.76, y, w * 0.25, h);
    ctx.restore();
  }
  if (ink) {
    rr(ctx, x, y, w, h, r);
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/**
 * Seamless two-pass inked limb chain (zero ugly joint seams!).
 * pts: [[x0, y0], [x1, y1], ...]
 */
export function inkChain(ctx, pts, width, fill, ink = PAL.ink, outlineW = 2.6) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Pass 1: outer ink
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = ink;
  ctx.lineWidth = width + outlineW * 2;
  ctx.stroke();
  // Pass 2: inner fill
  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

/**
 * Crisp 1px Swiss hairline architectural grid + registration marks.
 */
export function swissGrid(ctx, x, y, w, h, step = 120, color = PAL.gridLine, alpha = 0.7) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = x; gx <= x + w; gx += step) {
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
  }
  for (let gy = y; gy <= y + h; gy += step) {
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Subtle ground contact shadow (minimalist flat ellipse).
 */
export function groundShadow(ctx, x, y, rx, ry = 10, alpha = 0.14) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 0.5);
  ell(ctx, x, y, clamp(rx, 1, 4000), clamp(ry, 1, 4000), PAL.ink);
  ctx.restore();
}

/**
 * Clean fitted text helper (guarantees text never overflows maxW).
 */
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
