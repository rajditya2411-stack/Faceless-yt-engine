// ECHO Engine — Stitch Sheet 02: Physical Explanation & Staging Treatments (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal } from './motion.js';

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

function hardShadowBox(ctx, x, y, w, h, fill, shadowColor = '#1C1C1A', offset = 4, border = null) {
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
 * Sheet 02 Arch A / Rig 01 — Flat-Pack Overhead Workbench (peripheral in-feed to BASE 00 dock)
 */
export function flatpackWorkbenchStage(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('flatpackWorkbenchStage');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  ctx.fillStyle = '#EAE8E1';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  // Subtle 24px dashed blueprint grid inside stage
  ctx.strokeStyle = 'rgba(28, 28, 26, 0.16)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  for (let gx = rect.x + 24; gx < rect.x + rect.w; gx += 28) {
    ctx.beginPath(); ctx.moveTo(gx, rect.y); ctx.lineTo(gx, rect.y + rect.h); ctx.stroke();
  }
  for (let gy = rect.y + 24; gy < rect.y + rect.h; gy += 28) {
    ctx.beginPath(); ctx.moveTo(rect.x, gy); ctx.lineTo(rect.x + rect.w, gy); ctx.stroke();
  }
  ctx.setLineDash([]);

  // 16:9 safe zone inner sheet
  const pad = 28;
  const inner = { x: rect.x + pad, y: rect.y + pad, w: rect.w - pad * 2, h: rect.h - pad * 2 };
  ctx.fillStyle = 'rgba(251, 249, 242, 0.88)';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 1.5;
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
  ctx.strokeRect(inner.x, inner.y, inner.w, inner.h);

  fittedText(ctx, '+ 16:9 REC', inner.x + 10, inner.y + 18, 120, `500 12px ${FONT.mono}`, PAL.burnt);
  fittedText(ctx, '+ SAFE', inner.x + inner.w - 10, inner.y + 18, 100, `500 12px ${FONT.mono}`, PAL.burnt, 'right');

  const cx = inner.x + inner.w * 0.5;
  const cy = inner.y + inner.h * 0.54;
  const bw = Math.min(180, inner.w * 0.24);
  const bh = Math.min(140, inner.h * 0.44);

  // Central BASE 00 dock zone
  hardShadowBox(ctx, cx - bw * 0.5, cy - bh * 0.5, bw, bh, '#000000', PAL.signal, 5);
  fittedText(ctx, data.baseLabel || 'BASE 00', cx, cy - 4, bw - 16, `500 16px ${FONT.mono}`, PAL.ivory, 'center');
  fittedText(ctx, data.dimLabel || '420x420', cx, cy + 18, bw - 16, `500 13px ${FONT.mono}`, '#C9C6C4', 'center');

  // Peripheral traveling panels (PANEL-L, PANEL-R, TOP FLAP) closing inward
  const gap = (1 - p) * (inner.w * 0.22) + 8;
  const sideW = bw * 0.42;
  const sideH = bh * 0.84;

  // Left panel + arrow
  hardShadowBox(ctx, cx - bw * 0.5 - gap - sideW, cy - sideH * 0.5, sideW, sideH, '#E4E2DC', '#1C1C1A', 3);
  fittedText(ctx, 'PANEL-L', cx - bw * 0.5 - gap - sideW * 0.5, cy + 4, sideW - 8, `500 12px ${FONT.mono}`, '#1B1C18', 'center');

  // Right panel + arrow
  hardShadowBox(ctx, cx + bw * 0.5 + gap, cy - sideH * 0.5, sideW, sideH, '#E4E2DC', '#1C1C1A', 3);
  fittedText(ctx, 'PANEL-R', cx + bw * 0.5 + gap + sideW * 0.5, cy + 4, sideW - 8, `500 12px ${FONT.mono}`, '#1B1C18', 'center');

  // Top flap descending
  const topGap = (1 - p) * (inner.h * 0.16) + 8;
  const flapW = bw * 0.78;
  const flapH = 40;
  hardShadowBox(ctx, cx - flapW * 0.5, cy - bh * 0.5 - topGap - flapH, flapW, flapH, '#F0EEE7', '#1C1C1A', 2);
  fittedText(ctx, 'TOP FLAP', cx, cy - bh * 0.5 - topGap - 14, flapW - 12, `500 12px ${FONT.mono}`, '#1B1C18', 'center');

  // Guide vectors while moving
  if (gap > 16) {
    ctx.strokeStyle = PAL.burnt;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.5 - gap, cy); ctx.lineTo(cx - bw * 0.5 - 6, cy);
    ctx.moveTo(cx + bw * 0.5 + gap, cy); ctx.lineTo(cx + bw * 0.5 + 6, cy);
    ctx.moveTo(cx, cy - bh * 0.5 - topGap); ctx.lineTo(cx, cy - bh * 0.5 - 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  fittedText(ctx, data.axisTag || 'AXIS: X/Y ORTHO', inner.x + 12, inner.y + inner.h - 12, 200, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, p >= 0.95 ? 'LOCKED · SNAP <0.2MM' : 'SNAP TOL: <0.2MM', inner.x + inner.w - 12, inner.y + inner.h - 12, 220, `500 12px ${FONT.mono}`, PAL.burnt, 'right');
  ctx.restore();
}

/**
 * Sheet 02 Arch B — Macro Crease Anatomy (diagonal scoreline vector + rotating 320GSM flap)
 */
export function creaseMacroStage(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('creaseMacroStage');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));
  const angleDeg = (data.angleDeg ?? 135) * p;

  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  // Inner bordered active zone
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x + 10, rect.y + 10, rect.w - 20, rect.h - 20);

  // Diagonal scoreline vector
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 5]);
  ctx.beginPath();
  ctx.moveTo(rect.x + rect.w * 0.20, rect.y + rect.h - 10);
  ctx.lineTo(rect.x + rect.w * 0.80, rect.y + 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Pivoting paper flap card
  const cw = Math.min(340, rect.w * 0.52);
  const ch = Math.min(200, rect.h * 0.54);
  ctx.save();
  ctx.translate(rect.x + rect.w * 0.5, rect.y + rect.h * 0.5);
  ctx.rotate((-12 * p * Math.PI) / 180);
  hardShadowBox(ctx, -cw * 0.5, -ch * 0.5, cw, ch, '#FBF9F2', PAL.burnt, 6);
  fittedText(ctx, data.substrate || 'SUBSTRATE: 320GSM', -cw * 0.5 + 14, -ch * 0.5 + 24, cw * 0.6, `500 13px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, 'FOLD FLAP ▲', cw * 0.5 - 14, -ch * 0.5 + 24, cw * 0.4, `500 13px ${FONT.mono}`, PAL.burnt, 'right');

  ctx.fillStyle = '#F0EEE7';
  ctx.fillRect(-cw * 0.5 + 14, -ch * 0.5 + 40, cw - 28, ch - 82);
  fittedText(ctx, data.underside || 'RAW UNDERSIDE', 0, 8, cw - 40, `500 22px ${FONT.mono}`, PAL.burnt, 'center');
  fittedText(ctx, `ANGLE: +${angleDeg.toFixed(1)}°`, -cw * 0.5 + 14, ch * 0.5 - 14, cw * 0.5, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, 'HINGE 02', cw * 0.5 - 14, ch * 0.5 - 14, cw * 0.4, `500 12px ${FONT.mono}`, '#1B1C18', 'right');
  ctx.restore();

  // Corner vector tags
  ctx.fillStyle = '#FBF9F2';
  ctx.fillRect(rect.x + 24, rect.y + 24, 210, 26);
  fittedText(ctx, 'SCORE-LINE VECTOR // 0.8PT', rect.x + 32, rect.y + 41, 194, `500 12px ${FONT.mono}`, '#1B1C18');

  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(rect.x + rect.w - 210, rect.y + rect.h - 48, 186, 26);
  fittedText(ctx, `ROT: ${Math.round(angleDeg)}° DISPLACEMENT`, rect.x + rect.w - 117, rect.y + rect.h - 31, 174, `500 12px ${FONT.mono}`, PAL.ivory, 'center');
  ctx.restore();
}

/**
 * Sheet 02 Arch C — Missing-Step Comparative (SPEC-L Complete Seated Tenon vs SPEC-R 6.00MM Gap)
 */
export function missingStepComparative(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('missingStepComparative');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  ctx.fillStyle = '#FBF9F2';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 2;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  const halfW = rect.w * 0.5;
  const leftR = { x: rect.x, y: rect.y, w: halfW, h: rect.h };
  const rightR = { x: rect.x + halfW, y: rect.y, w: halfW, h: rect.h };

  // Left: Complete flushed joint
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(leftR.x, leftR.y, leftR.w, leftR.h);
  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(leftR.x + 16, leftR.y + 14, 72, 22);
  fittedText(ctx, 'SPEC-L', leftR.x + 52, leftR.y + 29, 64, `500 12px ${FONT.mono}`, '#FFFFFF', 'center');
  fittedText(ctx, data.leftStatus || 'COMPLETE', leftR.x + leftR.w - 16, leftR.y + 29, 120, `500 12px ${FONT.mono}`, '#1B1C18', 'right');

  const lx = leftR.x + leftR.w * 0.5;
  const ly = leftR.y + leftR.h * 0.42;
  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(lx - 90, ly - 24, 180, 34);
  fittedText(ctx, 'MORTISE SLEEVE', lx, ly - 3, 160, `500 13px ${FONT.mono}`, '#FFFFFF', 'center');
  const tenonTravel = (1 - p) * 28;
  ctx.fillStyle = '#E4E2DC';
  ctx.strokeStyle = '#1C1C1A';
  ctx.fillRect(lx - 66, ly + 10 + tenonTravel, 132, 38);
  ctx.strokeRect(lx - 66, ly + 10 + tenonTravel, 132, 38);
  fittedText(ctx, 'TENON [SEATED]', lx, ly + 33 + tenonTravel, 120, `500 13px ${FONT.mono}`, '#1B1C18', 'center');

  fittedText(ctx, 'CLEARANCE: 0.00MM', leftR.x + 16, leftR.y + leftR.h - 16, 160, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, 'PASS [1]', leftR.x + leftR.w - 16, leftR.y + leftR.h - 16, 100, `500 12px ${FONT.mono}`, '#1B1C18', 'right');

  // Right: Incomplete 6.00MM halted gap
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(rightR.x, rightR.y, rightR.w, rightR.h);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(rightR.x, rightR.y, 4, rightR.h);
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(rightR.x + 18, rightR.y + 14, 72, 22);
  fittedText(ctx, 'SPEC-R', rightR.x + 54, rightR.y + 29, 64, `500 12px ${FONT.mono}`, '#FFFFFF', 'center');
  fittedText(ctx, '[!] UNLOCKED', rightR.x + rightR.w - 16, rightR.y + 29, 130, `500 12px ${FONT.mono}`, PAL.burnt, 'right');

  const rx = rightR.x + rightR.w * 0.5;
  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(rx - 90, ly - 24, 180, 34);
  fittedText(ctx, 'MORTISE SLEEVE', rx, ly - 3, 160, `500 13px ${FONT.mono}`, '#FFFFFF', 'center');

  // 6mm Tension Air Gap Highlight
  ctx.fillStyle = '#FFDBCF';
  ctx.fillRect(rx - 74, ly + 12, 148, 22);
  fittedText(ctx, data.gapLabel || 'GAP: 6.00MM ▲', rx, ly + 27, 136, `500 12px ${FONT.mono}`, PAL.burnt, 'center');

  const stalledY = ly + 36;
  hardShadowBox(ctx, rx - 66, stalledY, 132, 38, '#EAE8E1', PAL.signal, 3);
  fittedText(ctx, 'TENON [STALLED]', rx, stalledY + 23, 120, `500 13px ${FONT.mono}`, PAL.burnt, 'center');

  fittedText(ctx, 'TENSION: UNRESOLVED', rightR.x + 18, rightR.y + rightR.h - 16, 170, `500 12px ${FONT.mono}`, PAL.burnt);
  fittedText(ctx, 'STOP // F#28', rightR.x + rightR.w - 16, rightR.y + rightR.h - 16, 110, `500 12px ${FONT.mono}`, PAL.burnt, 'right');
  ctx.restore();
}

/**
 * Sheet 02 Treatment 02 — Exploded Assembly View (axonometric 45° dashed axis)
 */
export function explodedAssemblyView(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('explodedAssemblyView');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));
  const items = data.parts || ['BASE', 'PIN', 'LOCK'];

  ctx.save();
  ctx.fillStyle = '#FBF9F2';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 1.5;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  // Diagonal trajectory line
  ctx.strokeStyle = PAL.burnt;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(rect.x + rect.w * 0.14, rect.y + rect.h * 0.78);
  ctx.lineTo(rect.x + rect.w * 0.86, rect.y + rect.h * 0.22);
  ctx.stroke();
  ctx.setLineDash([]);

  const collapse = data.collapse ? p : (1 - p) * 0.15;
  const cy = rect.y + rect.h * 0.5;
  const xs = [rect.x + rect.w * (0.20 + 0.14 * collapse), rect.x + rect.w * 0.50, rect.x + rect.w * (0.80 - 0.14 * collapse)];
  const sz = Math.min(82, rect.w * 0.14, rect.h * 0.34);

  items.forEach((lbl, i) => {
    const x = xs[i] - sz * 0.5;
    const y = cy - sz * 0.5;
    const isFirst = i === 0;
    hardShadowBox(ctx, x, y, sz, sz, isFirst ? '#000000' : '#E4E2DC', isFirst ? PAL.signal : '#1C1C1A', 4);
    fittedText(ctx, `0${i + 1}`, xs[i], y + sz * 0.45, sz - 10, `500 18px ${FONT.mono}`, isFirst ? '#FFFFFF' : (i === 2 ? PAL.burnt : '#1B1C18'), 'center');
    fittedText(ctx, lbl, xs[i], y + sz * 0.74, sz - 10, `500 12px ${FONT.mono}`, isFirst ? PAL.signal : '#464742', 'center');
  });

  fittedText(ctx, data.tag || 'RIG 02 // STAGED DISASSEMBLY', rect.x + rect.w - 14, rect.y + rect.h - 12, 240, `500 12px ${FONT.mono}`, '#464742', 'right');
  ctx.restore();
}

/**
 * Sheet 02 Treatment 03 — Orthographic Detail Insert (1X Overview Left + 4X Macro Crop Right)
 */
export function orthographicDetailInsert(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('orthographicDetailInsert');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);

  ctx.save();
  ctx.fillStyle = '#FBF9F2';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 1.5;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  const gap = 10;
  const pad = 10;
  const lW = (rect.w - pad * 2 - gap) * 0.6;
  const rW = (rect.w - pad * 2 - gap) * 0.4;
  const lR = { x: rect.x + pad, y: rect.y + pad, w: lW, h: rect.h - pad * 2 };
  const rR = { x: lR.x + lW + gap, y: rect.y + pad, w: rW, h: rect.h - pad * 2 };

  // Overview 1X left
  ctx.fillStyle = '#F0EEE7';
  ctx.fillRect(lR.x, lR.y, lR.w, lR.h);
  fittedText(ctx, data.overviewLabel || 'OVERVIEW 1X', lR.x + 12, lR.y + 22, lR.w - 24, `500 12px ${FONT.mono}`, '#464742');
  if (typeof data.drawOverview === 'function') {
    data.drawOverview(ctx, lR, p);
  } else {
    hardShadowBox(ctx, lR.x + lR.w * 0.34, lR.y + lR.h * 0.36, lR.w * 0.32, lR.h * 0.30, '#000000', PAL.signal, 3);
  }
  fittedText(ctx, data.targetLabel || 'TARGET: PIN [A]', lR.x + 12, lR.y + lR.h - 12, lR.w - 24, `500 12px ${FONT.mono}`, PAL.burnt);

  // Macro 4X right
  hardShadowBox(ctx, rR.x, rR.y, rR.w, rR.h, PAL.ink, PAL.signal, 4);
  fittedText(ctx, data.macroLabel || 'MACRO 4X CROP', rR.x + 12, rR.y + 22, rR.w - 24, `500 12px ${FONT.mono}`, '#FFDBCF');
  if (typeof data.drawMacro === 'function') {
    data.drawMacro(ctx, rR, p);
  } else {
    ctx.strokeStyle = PAL.signal;
    ctx.lineWidth = 2.5;
    const mx = rR.x + rR.w * 0.5;
    const my = rR.y + rR.h * 0.52;
    const mr = Math.min(rR.w, rR.h) * 0.16 * (0.85 + 0.15 * p);
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx - mr, my); ctx.lineTo(mx + mr, my); ctx.moveTo(mx, my - mr); ctx.lineTo(mx, my + mr); ctx.stroke();
  }
  fittedText(ctx, data.detailLabel || 'DOWEL TOLERANCE', rR.x + 12, rR.y + rR.h - 12, rR.w - 24, `500 12px ${FONT.mono}`, '#E4E2DC');
  ctx.restore();
}

/**
 * Sheet 02 Treatment 04 — Material Transformation 3-Step Filmstrip
 */
export function materialTransformationStrip(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('materialTransformationStrip');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const activeIdx = data.active ?? Math.min(2, Math.floor(p * 3));
  const steps = data.steps || [
    { tag: 'T1: 0° FLAT', label: 'RAW SHEET' },
    { tag: 'T2: 45° SCORED', label: 'CREASE CREATED' },
    { tag: 'T3: 90° BOX', label: 'LOCKED FORM' },
  ];

  ctx.save();
  ctx.fillStyle = '#FBF9F2';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 1.5;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  const gap = 10;
  const pad = 12;
  const cw = (rect.w - pad * 2 - gap * 2) / 3;
  const ch = rect.h - pad * 2;

  steps.forEach((st, i) => {
    const x = rect.x + pad + i * (cw + gap);
    const y = rect.y + pad;
    const isCur = i <= activeIdx;
    const isFinal = i === 2 && activeIdx === 2;
    hardShadowBox(
      ctx,
      x,
      y,
      cw,
      ch,
      isFinal ? '#000000' : (isCur && i === 1 ? '#E4E2DC' : '#F0EEE7'),
      isFinal ? PAL.signal : null,
      4
    );
    fittedText(ctx, st.tag, x + cw * 0.5, y + 24, cw - 12, `500 12px ${FONT.mono}`, isFinal ? '#FFDBCF' : (i === 1 ? PAL.burnt : '#464742'), 'center');

    // Step iconic geometry
    const gx = x + cw * 0.5;
    const gy = y + ch * 0.52;
    if (i === 0) {
      ctx.fillStyle = '#1B1C18';
      ctx.fillRect(gx - 28, gy - 4, 56, 8);
    } else if (i === 1) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.transform(1, 0.14, 0, 1, 0, 0);
      ctx.fillStyle = PAL.burnt;
      ctx.fillRect(-26, -12, 52, 24);
      ctx.restore();
    } else {
      ctx.fillStyle = isFinal ? '#FBF9F2' : '#1B1C18';
      ctx.fillRect(gx - 20, gy - 20, 40, 40);
      ctx.fillStyle = isFinal ? '#1B1C18' : '#FBF9F2';
      ctx.fillRect(gx - 5, gy - 5, 10, 10);
    }
    fittedText(ctx, st.label, x + cw * 0.5, y + ch - 14, cw - 12, `500 12px ${FONT.mono}`, isFinal ? '#EAE8E1' : '#1B1C18', 'center');
  });
  ctx.restore();
}

/**
 * Sheet 02 Treatment 05 — Internal Missing-Step Cutaway (Cross-section X-Ray)
 */
export function internalCutawayXray(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('internalCutawayXray');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  fittedText(ctx, data.cavityLabel || 'INTERNAL CAVITY', rect.x + 28, rect.y + rect.h * 0.36, 200, `500 14px ${FONT.mono}`, '#FFDBCF');
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(rect.x + 28, rect.y + rect.h * 0.44, Math.min(200, rect.w * 0.30), 46);
  fittedText(ctx, data.channelLabel || 'CHANNEL 04', rect.x + 28 + Math.min(100, rect.w * 0.15), rect.y + rect.h * 0.44 + 29, 180, `500 14px ${FONT.mono}`, '#1B1C18', 'center');

  // Stalled bolt halts on channel friction barrier
  const shift = (1 - Math.min(p, 0.7)) * 40;
  const sx = rect.x + rect.w - 220 - shift;
  const sy = rect.y + rect.h * 0.46;
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(sx, sy + 6, 30, 30);
  fittedText(ctx, '!', sx + 15, sy + 27, 24, `500 18px ${FONT.mono}`, '#FFFFFF', 'center');

  hardShadowBox(ctx, sx + 40, sy, 130, 42, '#FBF9F2', PAL.signal, 4);
  fittedText(ctx, data.stalledLabel || 'STALLED', sx + 105, sy + 27, 118, `500 15px ${FONT.mono}`, '#1B1C18', 'center');
  ctx.restore();
}

/**
 * Sheet 02 Treatment 06 — Matched Before/After Specimen (Nominal vs Defective Delta Isolation)
 */
export function matchedSpecimenDelta(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('matchedSpecimenDelta');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);

  ctx.save();
  ctx.fillStyle = '#FBF9F2';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 1.5;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  const half = rect.w * 0.5;
  ctx.fillStyle = '#FBF9F2';
  ctx.fillRect(rect.x + 2, rect.y + 2, half - 2, rect.h - 4);
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(rect.x + half, rect.y + 2, half - 2, rect.h - 4);
  ctx.fillStyle = '#C7C7C0';
  ctx.fillRect(rect.x + half - 1, rect.y, 2, rect.h);

  fittedText(ctx, data.leftTag || 'STATE [A]: NOMINAL', rect.x + half * 0.5, rect.y + 28, half - 24, `500 13px ${FONT.mono}`, '#464742', 'center');
  fittedText(ctx, data.rightTag || 'STATE [B]: DEFECTIVE', rect.x + half + half * 0.5, rect.y + 28, half - 24, `500 13px ${FONT.mono}`, PAL.burnt, 'center');

  const bw = Math.min(130, half * 0.44);
  const bh = Math.min(92, rect.h * 0.46);
  const by = rect.y + rect.h * 0.56 - bh * 0.5;

  if (typeof data.drawA === 'function') {
    data.drawA(ctx, { x: rect.x, y: rect.y, w: half, h: rect.h }, p);
  } else {
    hardShadowBox(ctx, rect.x + half * 0.5 - bw * 0.5, by, bw, bh, '#000000', '#1C1C1A', 3);
  }

  if (typeof data.drawB === 'function') {
    data.drawB(ctx, { x: rect.x + half, y: rect.y, w: half, h: rect.h }, p);
  } else {
    hardShadowBox(ctx, rect.x + half + half * 0.5 - bw * 0.5, by, bw, bh, PAL.burnt, '#1C1C1A', 4);
  }
  ctx.restore();
}
