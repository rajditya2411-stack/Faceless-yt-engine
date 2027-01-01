// DEXON's single visual identity and shared Canvas drawing primitives.
import { clamp, TAU } from './math.js';

function palette({ black, white, beige, muted, lifted, rule, caveat, subtle, mid, tint, warm, cobalt, vermilion }) {
  return Object.freeze({
    mode: 'dark',
    bg: black, bgCard: lifted, bgWarm: lifted, surfaceSubtle: subtle,
    evidenceSurface: white, evidenceInk: black, border: rule,
    ink: white, inkSoft: muted, gridLine: rule, gridDark: muted,
    slateDark: lifted, slate: rule, slateMid: mid, slateLight: muted, slateGlass: tint,
    sageDark: lifted, sage: beige, sageLight: muted, sageTint: tint,
    terraDark: black, terra: vermilion, terraLight: caveat, terraTint: warm,
    accent: beige, accentText: black, secondary: muted,
    beige, mid, cobalt, vermilion, verified: cobalt, caveat,
    cobaltTextDark: '#6B9BFF', cobaltTextBeige: '#1443C4',
    vermilionTextDark: '#FF644D', vermilionTextWhite: '#C92A15',
    tint, tintInk: black, roseBg: warm, roseInk: vermilion,
    tooltipBg: black, tooltipInk: white, tooltipMuted: muted,
    bar1: cobalt, bar2: black, bar3: muted, arcInactive: rule,
    heat1: lifted, heat2: rule, heat3: muted, heat4: beige,
    skin: '#EED2BC',
    skinShade: '#DDBB9F',
    hair: black, hairHi: lifted, sneaker: white, sneakerSole: muted,
    bag: black, bagAccent: rule, nightSky: black, nightMid: lifted,
    nightBuilding: rule, nightWindow: caveat, duskSky: muted, duskHill: rule,
    danger: vermilion, amber: beige, white,
  });
}

// DEXON Editorial & Motion System (Stitch Project 16620435312342537442).
// Peat and greenish legacy palettes have been removed across Minimalism.
const editorial = palette({
  black: '#111110', white: '#FFFFFF', beige: '#E6D3B5',
  caveat: '#E6D3B5', muted: '#D3CDC4', lifted: '#22211F', rule: '#504D48',
  subtle: '#302E2B', mid: '#86817A', tint: '#F1E8DA', warm: '#F1E8DA',
  cobalt: '#1F5EFF', vermilion: '#E03A24',
});

export const ACCENTS = Object.freeze({
  bw: '#111110',
  white: '#FFFFFF',
  beige: '#E6D3B5',
  cobalt: '#1F5EFF',
  cobaltOnDark: '#6B9BFF',     // WCAG 6.98:1 on #111110 (no chromostereopsis!)
  cobaltOnBeige: '#1443C4',    // WCAG 5.46:1 on #E6D3B5
  vermilion: '#E03A24',
  vermilionOnDark: '#FF644D',  // WCAG 6.46:1 on #111110
  vermilionOnWhite: '#C92A15', // WCAG 5.49:1 on #FFFFFF (always box stamps on Beige!)
});

export function accentColor(tone = 'beige') {
  const key = String(tone || 'beige').toLowerCase();
  if (key === 'cobalt' || key === 'verified' || key === 'win' || key === 'live' || key === 'added') return ACCENTS.cobalt;
  if (key === 'vermilion' || key === 'caveat' || key === 'gated' || key === 'breaking' || key === 'error' || key === 'removed' || key === 'failed') return ACCENTS.vermilion;
  if (key === 'bw' || key === 'ink' || key === 'black') return ACCENTS.bw;
  if (key === 'white') return ACCENTS.white;
  return ACCENTS.beige;
}

// Surface-locked WCAG AA color selector (2027-01-01 brand audit).
// surface: 'dark' (#111110) | 'white' (#FFFFFF) | 'beige' (#E6D3B5)
export function accentOn(tone = 'beige', surface = 'dark') {
  const key = String(tone || 'beige').toLowerCase();
  const surf = String(surface || 'dark').toLowerCase();
  const isCobalt = /^(cobalt|verified|win|live|added|ok|safe|patched|confirmed)$/.test(key);
  const isVerm = /^(vermilion|caveat|gated|breaking|error|removed|failed|disputed|wiped|unverified|risk|blocked)$/.test(key);
  if (isCobalt) {
    if (surf === 'dark') return ACCENTS.cobaltOnDark;     // 6.98:1 on #111110
    if (surf === 'beige') return ACCENTS.cobaltOnBeige;   // 5.46:1 on #E6D3B5
    return ACCENTS.cobalt;                                // 5.12:1 on #FFFFFF
  }
  if (isVerm) {
    if (surf === 'dark') return ACCENTS.vermilionOnDark;  // 6.46:1 on #111110
    // On Beige, NEVER emit raw Vermilion text (2.99:1 FAIL!) — callers should box stamp on White first!
    return ACCENTS.vermilionOnWhite;                      // 5.49:1 on #FFFFFF
  }
  if (key === 'bw' || key === 'ink' || key === 'black') return surf === 'dark' ? ACCENTS.white : ACCENTS.bw;
  if (key === 'white') return surf === 'white' ? ACCENTS.bw : ACCENTS.white;
  return surf === 'beige' || surf === 'white' ? ACCENTS.bw : ACCENTS.beige;
}

export let PAL = editorial;
export function setProjectPalette() {
  PAL = editorial;
}

export const FONT = Object.freeze({
  display: '"Geist", Inter, sans-serif',
  body: '"Geist", Inter, sans-serif',
  mono: '"IBM Plex Mono", FreeMono, monospace',
});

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
