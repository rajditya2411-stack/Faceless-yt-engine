// ECHO Engine — Stitch Sheet 01: Flat Physical Props & Ephemera (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal } from './motion.js';

function resolveTheme(light = true) {
  return {
    bg: light ? '#FBF9F2' : PAL.ink,
    surface: light ? '#F0EEE7' : PAL.matte,
    surfaceHigh: light ? '#EAE8E1' : '#24231F',
    surfaceDim: light ? '#DCDAD3' : '#2E2D28',
    fg: light ? '#1B1C18' : PAL.ivory,
    muted: light ? '#464742' : PAL.mutedDark,
    outline: light ? '#777871' : '#6A675E',
    signal: PAL.signal,
    burnt: PAL.burnt,
    error: '#BA1A1A',
    errorBg: '#FFDAD6',
  };
}

function fittedText(ctx, text, x, y, maxW, font, color, align = 'left') {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (maxW > 0) ctx.fillText(String(text), x, y, maxW);
  else ctx.fillText(String(text), x, y);
  ctx.restore();
}

function hardShadowBox(ctx, x, y, w, h, fill, shadowColor = '#1B1C18', offset = 4, border = null) {
  ctx.save();
  if (shadowColor && offset > 0) {
    ctx.fillStyle = shadowColor;
    ctx.fillRect(x + offset, y + offset, w, h);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

/**
 * Sheet 01 Sec.01 — Flat-Pack Chassis & Hardware (exploded dowel, cam-lock, hex-08, span dimension)
 */
export function flatPackChassisProp(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('flatPackChassisProp');
  const light = data.light ?? true;
  const c = resolveTheme(light);
  const p = easeMaskReveal(clamp01(progress));
  const explode = 1 - (data.assembled ? p : (1 - p) * 0.15);

  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  // Corner grid crosshairs
  for (const [cx, cy] of [
    [rect.x + 14, rect.y + 20], [rect.x + rect.w - 14, rect.y + 20],
    [rect.x + 14, rect.y + rect.h - 10], [rect.x + rect.w - 14, rect.y + rect.h - 10],
  ]) {
    fittedText(ctx, '+', cx, cy, 0, `500 14px ${FONT.mono}`, c.outline, 'center');
  }

  const sx = rect.x + rect.w * 0.15;
  const sw = rect.w * 0.70;
  const sy = rect.y + rect.h * 0.22;
  const sh = rect.h * 0.36;

  // Main slat board
  ctx.fillStyle = c.surfaceHigh;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2.5;
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeRect(sx, sy, sw, sh);

  // Center dashed registration line
  ctx.strokeStyle = c.outline;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(sx, sy + sh * 0.5);
  ctx.lineTo(sx + sw, sy + sh * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  // 4 Boreholes with crosshairs
  const bx1 = sx + sw * 0.12;
  const bx2 = sx + sw * 0.88;
  const by1 = sy + sh * 0.28;
  const by2 = sy + sh * 0.72;
  for (const [hx, hy] of [[bx1, by1], [bx2, by1], [bx1, by2], [bx2, by2]]) {
    ctx.fillStyle = c.fg;
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.bg;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hx - 7, hy); ctx.lineTo(hx + 7, hy);
    ctx.moveTo(hx, hy - 7); ctx.lineTo(hx, hy + 7);
    ctx.stroke();
  }

  // Exploded Dowel Vectors (Top)
  const arrowLift = 16 * Math.max(0.25, explode);
  ctx.strokeStyle = c.signal;
  ctx.fillStyle = c.signal;
  ctx.lineWidth = 3;
  for (const ax of [bx1, bx2]) {
    ctx.beginPath();
    ctx.moveTo(ax, sy - 6);
    ctx.lineTo(ax, sy - 6 - arrowLift);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ax - 5, sy - 6 - arrowLift);
    ctx.lineTo(ax + 5, sy - 6 - arrowLift);
    ctx.lineTo(ax, sy - 14 - arrowLift);
    ctx.closePath();
    ctx.fill();
  }

  // Lower hardware strip (Cam-lock left, HEX-08 center, Threaded dowel right)
  const hwY = sy + sh + 18 + 18 * explode;
  ctx.strokeStyle = c.signal;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(bx1, sy + sh); ctx.lineTo(bx1, hwY - 12);
  ctx.moveTo(bx2, sy + sh); ctx.lineTo(bx2, hwY - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cam lock
  ctx.fillStyle = c.surfaceDim;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx1, hwY, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx1 - 5, hwY); ctx.lineTo(bx1 + 5, hwY);
  ctx.moveTo(bx1, hwY - 5); ctx.lineTo(bx1, hwY + 5);
  ctx.stroke();

  // HEX-08 socket
  const cxMid = sx + sw * 0.5;
  ctx.fillStyle = c.fg;
  ctx.beginPath();
  ctx.arc(cxMid, hwY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.bg;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i;
    const px = cxMid + Math.cos(ang) * 5;
    const py = hwY + Math.sin(ang) * 5;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  fittedText(ctx, data.hexLabel || 'HEX-08', cxMid, hwY + 22, 120, `500 12px ${FONT.mono}`, c.fg, 'center');

  // Threaded metal dowel
  ctx.fillStyle = c.surfaceDim;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 1.6;
  ctx.fillRect(bx2 - 7, hwY - 12, 14, 26);
  ctx.strokeRect(bx2 - 7, hwY - 12, 14, 26);
  for (let t = -7; t <= 9; t += 4) {
    ctx.beginPath();
    ctx.moveTo(bx2 - 7, hwY + t); ctx.lineTo(bx2 + 7, hwY + t);
    ctx.stroke();
  }

  // Span Dimension Line at bottom
  const dimY = rect.y + rect.h - 18;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(sx, dimY); ctx.lineTo(sx + sw, dimY);
  ctx.moveTo(sx, dimY - 5); ctx.lineTo(sx, dimY + 5);
  ctx.moveTo(sx + sw, dimY - 5); ctx.lineTo(sx + sw, dimY + 5);
  ctx.stroke();
  fittedText(ctx, data.spanLabel || 'SPAN: 240MM [OFFSET +0.0]', cxMid, dimY - 6, sw, `500 13px ${FONT.mono}`, c.fg, 'center');
  ctx.restore();
}

/**
 * Sheet 01 Sec.02 — Storage Box Kinematics (Flat Cut Sheet -> Wall Formation -> Finished Unit)
 */
export function storageBoxKinematicsProp(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('storageBoxKinematicsProp');
  const c = resolveTheme(data.light ?? true);
  const p = clamp01(progress);
  const state = data.state || (p < 0.34 ? 'flat' : (p < 0.72 ? 'folding' : 'finished'));

  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const badge = state === 'flat' ? 'STATE A' : (state === 'folding' ? 'STATE B' : 'STATE C');
  const tag = state === 'flat' ? 'FLAT CUT SHEET' : (state === 'folding' ? 'WALL FORMATION' : 'FINISHED UNIT');
  const metric = state === 'flat' ? 'NET: 180g' : (state === 'folding' ? 'ANGLE: 45°' : 'VOL: 24.8L');

  ctx.fillStyle = state === 'folding' ? c.signal : c.fg;
  ctx.fillRect(rect.x + 14, rect.y + 12, 84, 22);
  fittedText(ctx, badge, rect.x + 56, rect.y + 27, 76, `500 12px ${FONT.mono}`, state === 'folding' ? '#111110' : c.bg, 'center');
  fittedText(ctx, tag, rect.x + rect.w - 14, rect.y + 27, rect.w * 0.55, `500 12px ${FONT.mono}`, c.muted, 'right');

  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.53;
  const s = Math.min(rect.w, rect.h) * 0.23;

  if (state === 'flat') {
    ctx.fillStyle = c.surfaceHigh;
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 2;
    ctx.fillRect(cx - s * 0.55, cy - s * 0.55, s * 1.1, s * 1.1);
    ctx.strokeRect(cx - s * 0.55, cy - s * 0.55, s * 1.1, s * 1.1);
    ctx.setLineDash([4, 3]);
    for (const [fx, fy, fw, fh] of [
      [cx - s * 0.55, cy - s * 1.35, s * 1.1, s * 0.8],
      [cx - s * 0.55, cy + s * 0.55, s * 1.1, s * 0.8],
      [cx - s * 1.35, cy - s * 0.55, s * 0.8, s * 1.1],
      [cx + s * 0.55, cy - s * 0.55, s * 0.8, s * 1.1],
    ]) {
      ctx.fillStyle = c.bg;
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeRect(fx, fy, fw, fh);
    }
    ctx.setLineDash([]);
    ctx.fillStyle = c.fg;
    ctx.fillRect(cx - s * 0.25, cy - 5, s * 0.5, 10);
  } else {
    const r = s * 1.15;
    // Top face
    ctx.fillStyle = state === 'finished' ? c.bg : c.surfaceHigh;
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r * 0.35);
    ctx.lineTo(cx, cy - r * 0.85);
    ctx.lineTo(cx + r, cy - r * 0.35);
    ctx.lineTo(cx, cy + r * 0.15);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Left face
    ctx.fillStyle = c.surface;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r * 0.35);
    ctx.lineTo(cx, cy + r * 0.15);
    ctx.lineTo(cx, cy + r * 1.05);
    ctx.lineTo(cx - r, cy + r * 0.55);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Right face
    ctx.fillStyle = c.surfaceDim;
    ctx.beginPath();
    ctx.moveTo(cx + r, cy - r * 0.35);
    ctx.lineTo(cx, cy + r * 0.15);
    ctx.lineTo(cx, cy + r * 1.05);
    ctx.lineTo(cx + r, cy + r * 0.55);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (state === 'folding') {
      ctx.strokeStyle = c.signal;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.15);
      ctx.lineTo(cx, cy + r * 1.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.18, cy);
      ctx.quadraticCurveTo(cx - r * 1.0, cy - r * 0.72, cx - r * 0.25, cy - r * 0.75);
      ctx.stroke();
    } else {
      ctx.fillStyle = c.fg;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.68, cy + r * 0.18);
      ctx.lineTo(cx - r * 0.32, cy + r * 0.35);
      ctx.lineTo(cx - r * 0.32, cy + r * 0.50);
      ctx.lineTo(cx - r * 0.68, cy + r * 0.33);
      ctx.closePath();
      ctx.fill();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, cy - r * 0.60);
      ctx.lineTo(cx + r * 0.45, cy - r * 0.10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  fittedText(ctx, metric, rect.x + rect.w - 14, rect.y + rect.h - 12, 140, `500 12px ${FONT.mono}`, state === 'folding' ? c.burnt : c.fg, 'right');
  ctx.restore();
}

/**
 * Sheet 01 Sec.03 — Paper Deformation Prop (Pristine -> Scored -> 90° Fold -> Crumpled)
 */
export function paperDeformationProp(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('paperDeformationProp');
  const c = resolveTheme(data.light ?? true);
  const p = clamp01(progress);
  const stage = Number.isInteger(data.stage) ? data.stage : Math.min(3, Math.floor(p * 4));
  const titles = ['1. PRISTINE', '2. SCORED', '3. 90° FOLD', '4. CRUMPLED'];

  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  fittedText(ctx, titles[stage], rect.x + 12, rect.y + 24, rect.w - 60, `500 12px ${FONT.mono}`, c.fg);
  fittedText(ctx, `00${stage + 1}`, rect.x + rect.w - 12, rect.y + 24, 48, `500 12px ${FONT.mono}`, stage === 3 ? c.error : (stage === 1 ? c.burnt : c.outline), 'right');

  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.56;
  const pw = Math.min(rect.w * 0.52, rect.h * 0.46);
  const ph = pw * 1.24;

  if (stage <= 1) {
    hardShadowBox(ctx, cx - pw * 0.5, cy - ph * 0.5, pw, ph, c.bg, c.fg, 2, c.outline);
    ctx.fillStyle = c.outline;
    ctx.fillRect(cx - pw * 0.35, cy - ph * 0.35, pw * 0.36, 3);
    ctx.fillRect(cx - pw * 0.35, cy + ph * 0.20, pw * 0.70, 2);
    if (stage === 1) {
      ctx.strokeStyle = c.signal;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3, 2, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.55, cy);
      ctx.lineTo(cx + pw * 0.55, cy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else if (stage === 2) {
    ctx.fillStyle = c.surfaceHigh;
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 2;
    ctx.fillRect(cx - pw * 0.55, cy, pw * 1.1, ph * 0.52);
    ctx.strokeRect(cx - pw * 0.55, cy, pw * 1.1, ph * 0.52);
    // Upright folded Ivory flap
    ctx.fillStyle = c.bg;
    ctx.beginPath();
    ctx.moveTo(cx - pw * 0.55, cy);
    ctx.lineTo(cx + pw * 0.55, cy);
    ctx.lineTo(cx + pw * 0.38, cy - ph * 0.46);
    ctx.lineTo(cx - pw * 0.38, cy - ph * 0.46);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c.signal;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - pw * 0.55, cy); ctx.lineTo(cx + pw * 0.55, cy);
    ctx.stroke();
  } else {
    // Crumpled polygonal facets
    const poly = [
      [cx - pw * 0.45, cy - ph * 0.34], [cx, cy - ph * 0.50], [cx + pw * 0.42, cy - ph * 0.42],
      [cx + pw * 0.58, cy - ph * 0.08], [cx + pw * 0.46, cy + ph * 0.38], [cx + pw * 0.08, cy + ph * 0.52],
      [cx - pw * 0.40, cy + ph * 0.44], [cx - pw * 0.56, cy + ph * 0.05],
    ];
    const hub = [cx + pw * 0.05, cy - ph * 0.02];
    ctx.fillStyle = c.bg;
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.surfaceDim;
    ctx.beginPath();
    ctx.moveTo(hub[0], hub[1]); ctx.lineTo(poly[4][0], poly[4][1]); ctx.lineTo(poly[5][0], poly[5][1]); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]); ctx.lineTo(hub[0], hub[1]); ctx.lineTo(poly[7][0], poly[7][1]); ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (const pt of [poly[0], poly[2], poly[3], poly[5], poly[6]]) {
      ctx.beginPath();
      ctx.moveTo(hub[0], hub[1]); ctx.lineTo(pt[0], pt[1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Sheet 01 Sec.04 — Hinge Mechanism (stationary block + brass pivot pin + 0°->115° travel arc)
 */
export function hingeMechanismProp(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('hingeMechanismProp');
  const c = resolveTheme(data.light ?? true);
  const maxDeg = data.maxDeg ?? 115;
  const deg = maxDeg * easeMaskReveal(clamp01(progress));

  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const px = rect.x + rect.w * 0.46;
  const py = rect.y + rect.h * 0.68;
  const armLen = Math.min(rect.w * 0.36, rect.h * 0.48);

  // Stationary bed
  ctx.fillStyle = c.surfaceHigh;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2.2;
  ctx.fillRect(px - armLen, py, armLen, 28);
  ctx.strokeRect(px - armLen, py, armLen, 28);
  fittedText(ctx, 'STATIONARY', px - armLen * 0.5, py + 18, armLen - 12, `500 11px ${FONT.mono}`, c.muted, 'center');

  // Ghost 0° flush arm
  ctx.fillStyle = c.surfaceDim;
  ctx.setLineDash([4, 3]);
  ctx.fillRect(px, py, armLen, 14);
  ctx.strokeRect(px, py, armLen, 14);
  ctx.setLineDash([]);
  fittedText(ctx, 'STATE A: 0° FLUSH', px + armLen * 0.5, py - 8, armLen, `500 11px ${FONT.mono}`, c.outline, 'center');

  // Active rotating arm
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((-deg * Math.PI) / 180);
  ctx.fillStyle = c.bg;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2.2;
  ctx.fillRect(0, 0, armLen, 14);
  ctx.strokeRect(0, 0, armLen, 14);
  ctx.strokeStyle = c.signal;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(armLen, 7); ctx.stroke();
  ctx.restore();

  // Travel arc
  if (deg > 2) {
    ctx.strokeStyle = c.signal;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.arc(px, py, armLen * 0.85, 0, (-deg * Math.PI) / 180, true);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Central pivot pin
  ctx.fillStyle = c.signal;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.fg;
  ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();

  fittedText(ctx, `θ = ${Math.round(deg)}°`, rect.x + rect.w - 16, rect.y + 26, 120, `500 13px ${FONT.mono}`, c.signal, 'right');
  ctx.restore();
}

/**
 * Sheet 01 Sec.05 — Dovetail Interlock (Aligned 12px gap / Engaged flush seam / Stalled +4mm offset)
 */
export function dovetailInterlockProp(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('dovetailInterlockProp');
  const c = resolveTheme(data.light ?? true);
  const state = data.state || (progress < 0.45 ? 'aligned' : (progress < 0.9 ? 'engaged' : 'stalled'));

  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const label = state === 'aligned' ? '1. ALIGNED' : (state === 'engaged' ? '2. ENGAGED' : '3. STALLED');
  const status = state === 'aligned' ? 'GAP DETECTED' : (state === 'engaged' ? 'FLUSH SEAM' : '+4MM OFFSET [!]');
  fittedText(ctx, label, rect.x + 14, rect.y + rect.h * 0.56, 110, `500 13px ${FONT.mono}`, c.fg);
  fittedText(ctx, status, rect.x + rect.w - 14, rect.y + rect.h * 0.56, 140, `500 13px ${FONT.mono}`, state === 'stalled' ? c.error : (state === 'aligned' ? c.burnt : c.fg), 'right');

  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.5;
  const h = Math.min(36, rect.h * 0.58);
  const topY = cy - h * 0.5;
  const botY = cy + h * 0.5;

  // Left socket
  ctx.fillStyle = c.surfaceHigh;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 56, topY); ctx.lineTo(cx - 8, topY);
  ctx.lineTo(cx - 16, botY); ctx.lineTo(cx - 56, botY);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  const pinShift = state === 'engaged' ? 0 : (state === 'aligned' ? 22 : 12);
  const pinY = state === 'stalled' ? -8 : 0;
  ctx.fillStyle = state === 'stalled' ? c.errorBg : (state === 'engaged' ? c.bg : c.surfaceDim);
  ctx.strokeStyle = state === 'stalled' ? c.error : c.fg;
  ctx.beginPath();
  ctx.moveTo(cx - 8 + pinShift, topY + pinY);
  ctx.lineTo(cx + 38 + pinShift, topY + pinY);
  ctx.lineTo(cx + 46 + pinShift, botY + pinY);
  ctx.lineTo(cx - 16 + pinShift, botY + pinY);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (state === 'engaged') {
    ctx.strokeStyle = c.signal;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 8, topY); ctx.lineTo(cx - 16, botY); ctx.stroke();
  } else if (state === 'aligned') {
    ctx.strokeStyle = c.signal;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 14, cy); ctx.stroke();
    fittedText(ctx, '12PX', cx + 3, cy - 6, 40, `500 10px ${FONT.mono}`, c.signal, 'center');
  } else {
    ctx.strokeStyle = c.error;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, topY - 4); ctx.lineTo(cx + 2, topY + 6);
    ctx.moveTo(cx + 2, topY - 4); ctx.lineTo(cx - 6, topY + 6);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Sheet 01 Sec.06A — Perforated Receipt Slip Prop
 */
export function receiptSlipProp(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('receiptSlipProp');
  ctx.recordEchoPanel?.(rect);
  const c = resolveTheme(data.light ?? true);
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, c.bg, '#1B1C18', 4);
  ctx.save();
  fittedText(ctx, data.header || 'ECHO LOGISTICS DEPT', rect.x + rect.w * 0.5, rect.y + 30, rect.w - 32, `500 14px ${FONT.mono}`, '#1B1C18', 'center');

  ctx.strokeStyle = '#C7C7C0';
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(rect.x + 18, rect.y + 42); ctx.lineTo(rect.x + rect.w - 18, rect.y + 42); ctx.stroke();
  ctx.setLineDash([]);

  const items = data.items || [['DOWEL PIN M6', '$04.20'], ['CAM CYLINDER', '$08.50']];
  items.forEach(([k, v], i) => {
    const iy = rect.y + 66 + i * 24;
    fittedText(ctx, k, rect.x + 20, iy, rect.w * 0.62, `500 13px ${FONT.mono}`, '#1B1C18');
    fittedText(ctx, v, rect.x + rect.w - 20, iy, rect.w * 0.3, `500 13px ${FONT.mono}`, '#1B1C18', 'right');
  });

  // Barcode footer
  const barY = rect.y + rect.h - 42;
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(rect.x + 18, barY, rect.w - 36, 28);
  const bars = [4, 2, 7, 4, 2, 5, 7, 2, 4, 6, 3, 5];
  let bx = rect.x + rect.w * 0.5 - 38;
  ctx.fillStyle = '#1B1C18';
  bars.forEach((bw) => {
    ctx.fillRect(bx, barY + 4, bw, 20);
    bx += bw + 2.5;
  });
  ctx.restore();
}

/**
 * Sheet 01 Sec.06B — Stark Apparel / Stock Price Tag Prop
 */
export function priceTagProp(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('priceTagProp');
  ctx.recordEchoPanel?.(rect);
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, PAL.ink, PAL.signal, 5);
  ctx.save();
  ctx.fillStyle = PAL.paper;
  ctx.beginPath();
  ctx.arc(rect.x + 18, rect.y + 18, 5, 0, Math.PI * 2);
  ctx.fill();
  fittedText(ctx, data.code || 'ITEM: 094-B', rect.x + 20, rect.y + 46, rect.w - 40, `500 13px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.price || '$48.00', rect.x + 20, rect.y + rect.h * 0.68, rect.w - 40, `900 44px ${FONT.display}`, PAL.ivory);
  fittedText(ctx, data.stock || 'STOCK: 12 UNITS', rect.x + 20, rect.y + rect.h - 16, rect.w - 40, `500 13px ${FONT.mono}`, '#E4E2DC');
  ctx.restore();
}

/**
 * Sheet 01 Sec.06C — Document Inspection Dossier Prop
 */
export function documentDossierProp(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('documentDossierProp');
  ctx.recordEchoPanel?.(rect);
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1B1C18', 4);
  ctx.save();
  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(rect.x + 18, rect.y + 20, 46, 6);
  ctx.fillStyle = '#C7C7C0';
  ctx.fillRect(rect.x + 18, rect.y + 38, rect.w - 36, 5);
  ctx.fillRect(rect.x + 18, rect.y + 50, (rect.w - 36) * 0.78, 5);
  ctx.fillRect(rect.x + 18, rect.y + 62, rect.w - 36, 5);

  ctx.translate(rect.x + 22, rect.y + rect.h - 32);
  ctx.rotate((-6 * Math.PI) / 180);
  const stampText = data.stamp || 'VERIFIED SPECIMEN';
  ctx.fillStyle = '#FFDAD6';
  ctx.fillRect(0, 0, Math.min(rect.w - 44, 178), 22);
  fittedText(ctx, stampText, 8, 15, 162, `500 12px ${FONT.mono}`, '#93000A');
  ctx.restore();
}

/**
 * Sheet 01 Sec.06D — Slanted Polyethylene Evidence Tape Strip Prop
 */
export function evidenceTapeProp(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('evidenceTapeProp');
  ctx.save();
  ctx.translate(rect.x + rect.w * 0.5, rect.y + rect.h * 0.5);
  ctx.rotate(((data.angleDeg ?? 2) * Math.PI) / 180);
  const w = rect.w * 0.92;
  const h = Math.min(58, rect.h * 0.72);
  hardShadowBox(ctx, -w * 0.5, -h * 0.5, w, h, PAL.signal, '#1B1C18', 4);
  fittedText(ctx, data.code || '#ECHO-EX-84', -w * 0.5 + 14, -h * 0.5 + 22, w * 0.5, `500 14px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.tag || '// HAZARD', w * 0.5 - 14, -h * 0.5 + 22, w * 0.4, `500 14px ${FONT.mono}`, '#1B1C18', 'right');
  fittedText(ctx, data.note || 'EVIDENCE SEAL DO NOT VOID', -w * 0.5 + 14, -h * 0.5 + 42, w - 28, `500 12px ${FONT.mono}`, '#380D00');
  ctx.restore();
}
