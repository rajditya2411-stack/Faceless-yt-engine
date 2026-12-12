// ECHO Engine — Physical Mechanism & Comparative Canvas 2D Components
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal, drawRule } from './motion.js';
import { measureTextMetrics } from './typography.js';

function fillFittedText(ctx, text, x, y, maxW, font, color) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(text), x, y, maxW);
  ctx.restore();
}

function panelBox(ctx, rect, bg, border, lw = 2) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = lw;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  }
  ctx.restore();
}

function resolveColors(light = false) {
  return {
    bg: light ? PAL.paper : PAL.matte,
    innerBg: light ? PAL.ivory : PAL.ink,
    fg: light ? PAL.paperText : PAL.ivory,
    muted: light ? PAL.mutedLight : PAL.mutedDark,
    border: light ? PAL.ruleLight : PAL.ruleDark,
    accent: light ? PAL.burnt : PAL.signal,
    panelFill: light ? '#DCD7CA' : '#24231F',
  };
}

/**
 * 1. Assembly Workbench: flat-pack kit pieces -> aligned -> joined (or interrupted).
 */
export function assemblyWorkbench(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('assemblyWorkbench');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const c = resolveColors(data.light ?? false);
  const interrupted = Boolean(data.interrupted);
  const targetP = interrupted ? Math.min(p, 0.72) : easeMaskReveal(p);

  ctx.save();
  panelBox(ctx, rect, c.bg, c.border, 2);

  const tag = data.artifactId ? `${data.title || 'WORKBENCH'} // ${data.artifactId}` : (data.title || 'ASSEMBLY WORKBENCH');
  fillFittedText(ctx, tag, rect.x + 24, rect.y + 34, rect.w - 48, `500 18px ${FONT.mono}`, c.muted);

  const stageY = rect.y + 56;
  const stageH = rect.h - 118;
  const cx = rect.x + rect.w * 0.5;
  const cy = stageY + stageH * 0.52;
  const boxW = Math.min(220, rect.w * 0.34);
  const boxH = Math.min(150, stageH * 0.62);

  // Ghost target silhouette (stationary reference)
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH);
  ctx.setLineDash([]);

  // Left, right, and lid panels travel from loose offsets into the box silhouette
  const spread = (1 - targetP) * Math.min(120, rect.w * 0.16);
  const leftX = cx - boxW * 0.5 - spread;
  const rightX = cx + boxW * 0.5 - boxW * 0.22 + spread;
  const lidY = cy - boxH * 0.5 - (1 - targetP) * 34;

  ctx.fillStyle = c.panelFill;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2.5;
  // Base body
  ctx.fillRect(cx - boxW * 0.5, cy - boxH * 0.5 + 24, boxW, boxH - 24);
  ctx.strokeRect(cx - boxW * 0.5, cy - boxH * 0.5 + 24, boxW, boxH - 24);
  // Side struts
  ctx.fillRect(leftX, cy - boxH * 0.5 + 24, boxW * 0.22, boxH - 24);
  ctx.strokeRect(leftX, cy - boxH * 0.5 + 24, boxW * 0.22, boxH - 24);
  ctx.fillRect(rightX, cy - boxH * 0.5 + 24, boxW * 0.22, boxH - 24);
  ctx.strokeRect(rightX, cy - boxH * 0.5 + 24, boxW * 0.22, boxH - 24);
  // Top lid
  ctx.fillRect(cx - boxW * 0.5 - 8, lidY, boxW + 16, 26);
  ctx.strokeRect(cx - boxW * 0.5 - 8, lidY, boxW + 16, 26);

  // Fastener / joint state indicator
  const joined = !interrupted && p >= 0.92;
  ctx.fillStyle = joined ? c.accent : (interrupted ? c.accent : c.muted);
  ctx.fillRect(cx - 26, cy + 8, 52, 12);

  const statusText = data.statusLabel || (joined ? 'JOINED · COMPLETE' : (interrupted ? 'INTERRUPTED · MISSING JOIN' : 'ALIGNING KIT PIECES'));
  fillFittedText(ctx, statusText, rect.x + 24, rect.y + rect.h - 24, rect.w - 48, `500 18px ${FONT.mono}`, joined || interrupted ? c.accent : c.muted);
  ctx.restore();
}

/**
 * 2. Origami Fold Specimen: flat sheet -> advancing crease mask -> folded specimen + viewpoint split.
 */
export function origamiFoldSpecimen(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('origamiFoldSpecimen');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const c = resolveColors(data.light ?? false);
  const foldP = easeMaskReveal(clamp01(p / 0.55));
  const compareP = clamp01((p - 0.55) / 0.35);

  ctx.save();
  panelBox(ctx, rect, c.bg, compareP > 0.2 ? c.accent : c.border, 2);
  const specTag = `SPECIMEN // ${data.artifactId || 'PAPER-01'}`;
  fillFittedText(ctx, specTag, rect.x + 24, rect.y + 34, rect.w - 48, `500 18px ${FONT.mono}`, c.accent);

  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.46;
  const s = Math.min(138, rect.w * 0.19, rect.h * 0.24);

  // Base flat square guide (visible before and during crease)
  ctx.strokeStyle = c.border;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(cx - s, cy - s, s * 2, s * 2);
  ctx.setLineDash([]);

  // Morphing polygon from square (foldP=0) to asymmetric amateur origami (foldP=1)
  const pts = [
    [cx - s * (1 - 0.92 * foldP), cy - s],
    [cx + s * (1 + 0.12 * foldP), cy - s * (1 - 0.88 * foldP)],
    [cx + s * (1 - 0.52 * foldP), cy + s * (1 - 0.08 * foldP)],
    [cx - s * (1 - 0.42 * foldP), cy + s * (1 - 0.08 * foldP)],
    [cx - s * (1 + 0.08 * foldP), cy + s * (0.04 * foldP)],
  ];

  ctx.fillStyle = c.panelFill;
  ctx.strokeStyle = c.fg;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Advancing crease line clipped by foldP
  if (foldP > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - s * 1.2, cy - s * 1.1, s * 2.4 * foldP, s * 2.3);
    ctx.clip();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(cx - s * 0.16, cy + s * 0.88);
    ctx.moveTo(pts[4][0], pts[4][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.stroke();
    ctx.restore();
  }

  // Matched Builder vs Outsider viewpoint badges around the identical specimen
  if (compareP > 0.05) {
    const bw = Math.min(310, rect.w * 0.32);
    const bh = 112;
    const by = cy - bh * 0.5;
    const leftBox = { x: rect.x + 24, y: by, w: bw, h: bh };
    const rightBox = { x: rect.x + rect.w - bw - 24, y: by, w: bw, h: bh };

    ctx.globalAlpha = compareP;
    panelBox(ctx, leftBox, c.innerBg, c.accent, 2);
    fillFittedText(ctx, data.builderTitle || 'BUILDER VIEW', leftBox.x + 16, leftBox.y + 28, bw - 32, `500 16px ${FONT.mono}`, c.accent);
    fillFittedText(ctx, data.builderValue || '5x VALUE', leftBox.x + 16, leftBox.y + 72, bw - 32, `900 42px ${FONT.display}`, c.fg);
    fillFittedText(ctx, data.builderNote || 'My hands folded it', leftBox.x + 16, leftBox.y + 98, bw - 32, `500 17px ${FONT.reading}`, c.muted);

    panelBox(ctx, rightBox, c.innerBg, c.border, 2);
    fillFittedText(ctx, data.outsiderTitle || 'OUTSIDER VIEW', rightBox.x + 16, rightBox.y + 28, bw - 32, `500 16px ${FONT.mono}`, c.muted);
    fillFittedText(ctx, data.outsiderValue || '1x (CRUMPLED)', rightBox.x + 16, rightBox.y + 72, bw - 32, `900 42px ${FONT.display}`, c.fg);
    fillFittedText(ctx, data.outsiderNote || 'Looks like bent paper', rightBox.x + 16, rightBox.y + 98, bw - 32, `500 17px ${FONT.reading}`, c.muted);
    ctx.globalAlpha = 1;
  }

  const footer = compareP > 0.4
    ? (data.settledLabel || 'IDENTICAL SPECIMEN · OPPOSITE VALUATIONS')
    : (data.foldLabel || 'CREASE ADVANCING ACROSS FLAT SHEET');
  fillFittedText(ctx, footer, rect.x + 24, rect.y + rect.h - 24, rect.w - 48, `500 18px ${FONT.mono}`, compareP > 0.4 ? c.accent : c.muted);
  ctx.restore();
}

/**
 * 3. Paired Valuation Compare: common-baseline comparison with explicit missing-value safety.
 */
export function pairedValuationCompare(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('pairedValuationCompare');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));
  const c = resolveColors(data.light ?? false);
  const left = data.left || { label: 'CONTROL', value: 'UNSET', note: 'Missing baseline' };
  const right = data.right || { label: 'TEST', value: 'UNSET', note: 'Missing comparison' };

  ctx.save();
  panelBox(ctx, rect, c.bg, c.border, 2);
  fillFittedText(ctx, data.title || 'COMMON BASELINE VALUATION', rect.x + 24, rect.y + 34, rect.w - 48, `500 18px ${FONT.mono}`, c.muted);

  const gap = 24;
  const colW = (rect.w - 48 - gap) * 0.5;
  const colH = rect.h - 80;
  const lRect = { x: rect.x + 24, y: rect.y + 56, w: colW, h: colH };
  const rRect = { x: lRect.x + colW + gap, y: rect.y + 56, w: colW, h: colH };

  panelBox(ctx, lRect, c.innerBg, c.border, 2);
  fillFittedText(ctx, left.label, lRect.x + 20, lRect.y + 32, colW - 40, `500 18px ${FONT.mono}`, c.muted);
  fillFittedText(ctx, left.value, lRect.x + 20, lRect.y + colH * 0.58, colW - 40, `900 64px ${FONT.display}`, c.fg);
  if (left.note) fillFittedText(ctx, left.note, lRect.x + 20, lRect.y + colH - 22, colW - 40, `500 19px ${FONT.reading}`, c.muted);

  const rightActive = p > 0.35;
  panelBox(ctx, rRect, c.innerBg, rightActive ? c.accent : c.border, 2);
  fillFittedText(ctx, right.label, rRect.x + 20, rRect.y + 32, colW - 40, `500 18px ${FONT.mono}`, rightActive ? c.accent : c.muted);
  fillFittedText(ctx, rightActive ? right.value : (right.pendingValue || 'PENDING'), rRect.x + 20, rRect.y + colH * 0.58, colW - 40, `900 64px ${FONT.display}`, rightActive ? c.accent : c.muted);
  if (right.note) fillFittedText(ctx, right.note, rRect.x + 20, rRect.y + colH - 22, colW - 40, `500 19px ${FONT.reading}`, c.muted);

  drawRule(ctx, rect.x + 24, rect.y + rect.h - 14, rect.x + rect.w - 24, rect.y + rect.h - 14, rightActive, 2);
  ctx.restore();
}

/**
 * 4. Missing Joint Cutaway: compares completed 4/4 build vs interrupted 3/4 build on a common baseline.
 */
export function missingJointCutaway(ctx, rect, data = {}, progress = 1, outcomeProgress = 0) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('missingJointCutaway');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const outP = clamp01(outcomeProgress);
  const c = resolveColors(data.light ?? false);

  ctx.save();
  panelBox(ctx, rect, c.bg, c.border, 2);
  fillFittedText(ctx, data.title || 'COMPLETION BOUNDARY // LAST JOINT', rect.x + 24, rect.y + 34, rect.w - 48, `500 18px ${FONT.mono}`, c.muted);

  const gap = 28;
  const colW = (rect.w - 48 - gap) * 0.5;
  const colH = rect.h - 76;
  const specs = [
    { x: rect.x + 24, y: rect.y + 54, w: colW, h: colH, complete: true, label: data.leftLabel || 'BUILD A // COMPLETE', outcome: data.leftOutcome || '+63% PREMIUM' },
    { x: rect.x + 24 + colW + gap, y: rect.y + 54, w: colW, h: colH, complete: false, label: data.rightLabel || 'BUILD B // INTERRUPTED', outcome: data.rightOutcome || '0% PREMIUM' },
  ];

  for (const s of specs) {
    const highlight = s.complete ? p >= 0.9 : p >= 0.45;
    panelBox(ctx, s, c.innerBg, !s.complete && outP > 0.2 ? c.accent : c.border, 2);
    fillFittedText(ctx, s.label, s.x + 20, s.y + 32, colW - 40, `500 18px ${FONT.mono}`, !s.complete && highlight ? c.accent : c.muted);

    // 4-corner frame diagram; corner 4 (top-right) snaps shut on complete, halts with gap on interrupted
    const fx = s.x + 48;
    const fy = s.y + 72;
    const fw = colW - 96;
    const fh = colH - 180;
    ctx.strokeStyle = c.fg;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx, fy + fh);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + fw - 44, fy);
    ctx.moveTo(fx, fy + fh);
    ctx.lineTo(fx + fw, fy + fh);
    ctx.lineTo(fx + fw, fy + 44);
    ctx.stroke();

    // 3 locked corner joints
    ctx.fillStyle = c.fg;
    for (const [jx, jy] of [[fx, fy], [fx, fy + fh], [fx + fw, fy + fh]]) {
      ctx.fillRect(jx - 8, jy - 8, 16, 16);
    }

    // 4th joint bracket: travels to (fx + fw, fy) if complete, halts at 42px gap if interrupted
    const travel = s.complete ? easeMaskReveal(p) : easeMaskReveal(Math.min(p, 0.55));
    const offset = s.complete ? (1 - travel) * 52 : 52 - travel * 16;
    const bx = fx + fw + offset;
    const by = fy - offset * 0.5;
    ctx.fillStyle = s.complete && p >= 0.9 ? PAL.ivory : c.accent;
    ctx.fillRect(bx - 10, by - 10, 20, 20);

    if (!s.complete) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(fx + fw - 12, fy - 12, 24, 24);
      ctx.setLineDash([]);
    }

    const jointText = s.complete
      ? (p >= 0.9 ? '4/4 JOINTS · LOCKED' : '3/4 JOINTS · CLOSING')
      : '3/4 JOINTS · MISSING LOCK';
    fillFittedText(ctx, jointText, s.x + 20, s.y + colH - 72, colW - 40, `500 19px ${FONT.mono}`, s.complete ? c.fg : c.accent);

    if (outP > 0.05) {
      ctx.globalAlpha = outP;
      fillFittedText(ctx, s.outcome, s.x + 20, s.y + colH - 24, colW - 40, `900 44px ${FONT.display}`, s.complete ? c.fg : c.accent);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
