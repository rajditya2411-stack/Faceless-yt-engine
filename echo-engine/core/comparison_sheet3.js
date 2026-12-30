// ECHO Engine — Stitch Sheet 03: Comparison & Data Widgets (Canvas 2D)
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

function drawIsoCrateOutline(ctx, cx, cy, r, fg) {
  ctx.strokeStyle = fg;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r * 0.25); ctx.lineTo(cx, cy - r * 0.75); ctx.lineTo(cx + r, cy - r * 0.25); ctx.lineTo(cx, cy + r * 0.25); ctx.closePath();
  ctx.moveTo(cx - r, cy - r * 0.25); ctx.lineTo(cx - r, cy + r * 0.65); ctx.lineTo(cx, cy + r * 1.15); ctx.lineTo(cx, cy + r * 0.25);
  ctx.moveTo(cx + r, cy - r * 0.25); ctx.lineTo(cx + r, cy + r * 0.65); ctx.lineTo(cx, cy + r * 1.15);
  ctx.stroke();
}

/**
 * Sheet 03 Widget 01 — Matched Specimens (Identical shell // Labored vs Factory dual origin)
 */
export function matchedSpecimensCard(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('matchedSpecimensCard');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'MATCHED SPECIMENS [IDENTICAL SHELL // DUAL ORIGIN]', rect.x + 20, rect.y + 30, rect.w * 0.72, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.tag || 'ISO-2D // DUAL CRATE', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.26, `500 13px ${FONT.mono}`, PAL.burnt, 'right');

  const gap = 20;
  const pad = 20;
  const cw = (rect.w - pad * 2 - gap) * 0.5;
  const cy = rect.y + 48;
  const ch = rect.h - 68;
  const left = { x: rect.x + pad, y: cy, w: cw, h: ch };
  const right = { x: left.x + cw + gap, y: cy, w: cw, h: ch };

  // Specimen A (Labored)
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(left.x, left.y, left.w, left.h);
  ctx.fillStyle = '#000000';
  ctx.fillRect(left.x + 12, left.y + 10, 96, 22);
  fittedText(ctx, 'SPECIMEN A', left.x + 60, left.y + 25, 88, `500 12px ${FONT.mono}`, '#FFFFFF', 'center');
  fittedText(ctx, '▲ LABORED', left.x + left.w - 12, left.y + 25, 110, `500 12px ${FONT.mono}`, PAL.burnt, 'right');

  const boxA = { x: left.x + 12, y: left.y + 40, w: left.w - 24, h: left.h - 118 };
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(boxA.x, boxA.y, boxA.w, boxA.h);
  fittedText(ctx, '[90° DOWEL]', boxA.x + 10, boxA.y + 18, 120, `500 11px ${FONT.mono}`, '#464742');
  const cxA = boxA.x + boxA.w * 0.5;
  const cyA = boxA.y + boxA.h * 0.44;
  const r = Math.min(boxA.w, boxA.h) * 0.34;
  drawIsoCrateOutline(ctx, cxA, cyA, r, '#1C1C1A');
  // Orange dowel pins & assembly notches
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cxA - r, cyA + r * 0.05); ctx.lineTo(cxA - r * 0.72, cyA + r * 0.20);
  ctx.moveTo(cxA - r, cyA + r * 0.35); ctx.lineTo(cxA - r * 0.72, cyA + r * 0.50);
  ctx.moveTo(cxA, cyA + r * 0.52); ctx.lineTo(cxA + r * 0.28, cyA + r * 0.38);
  ctx.stroke();
  ctx.fillStyle = PAL.signal;
  for (const [dx, dy] of [[cxA - r * 0.45, cyA - r * 0.48], [cxA + r * 0.45, cyA - r * 0.48]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 4 * p, 0, Math.PI * 2); ctx.fill();
  }
  fittedText(ctx, data.leftId || 'FABR-09', boxA.x + 16, boxA.y + boxA.h - 12, 100, `500 12px ${FONT.mono}`, '#1C1C1A');

  // Specimen A footer (dark Ink card)
  ctx.fillStyle = '#000000';
  ctx.fillRect(left.x + 12, left.y + left.h - 70, left.w - 24, 60);
  fittedText(ctx, data.leftTitle || 'SUBJECT FABRICATED', left.x + 22, left.y + left.h - 48, left.w - 44, `500 13px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.leftNote || 'Hand-tightened ply · ±0.4mm joints.', left.x + 22, left.y + left.h - 24, left.w - 44, `500 15px ${FONT.reading}`, '#FBF9F2');

  // Specimen B (Factory Control)
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(right.x, right.y, right.w, right.h);
  ctx.fillStyle = '#DCDAD3';
  ctx.fillRect(right.x + 12, right.y + 10, 96, 22);
  fittedText(ctx, 'SPECIMEN B', right.x + 60, right.y + 25, 88, `500 12px ${FONT.mono}`, '#1B1C18', 'center');
  fittedText(ctx, '■ FACTORY', right.x + right.w - 12, right.y + 25, 110, `500 12px ${FONT.mono}`, '#464742', 'right');

  const boxB = { x: right.x + 12, y: right.y + 40, w: right.w - 24, h: right.h - 118 };
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(boxB.x, boxB.y, boxB.w, boxB.h);
  fittedText(ctx, '[CNC-SEAM]', boxB.x + boxB.w - 10, boxB.y + 18, 120, `500 11px ${FONT.mono}`, '#464742', 'right');
  const cxB = boxB.x + boxB.w * 0.5;
  const cyB = boxB.y + boxB.h * 0.44;
  drawIsoCrateOutline(ctx, cxB, cyB, r, '#1B1C18');
  ctx.fillStyle = '#1B1C18';
  [3, 6, 3, 5].forEach((bw, idx) => ctx.fillRect(cxB - r * 0.65 + idx * 10, cyB + r * 0.55, bw, 22));
  fittedText(ctx, data.rightId || 'QC: 00-PASS', boxB.x + boxB.w - 16, boxB.y + boxB.h - 12, 110, `500 12px ${FONT.mono}`, '#1B1C18', 'right');

  ctx.fillStyle = '#EAE8E1';
  ctx.fillRect(right.x + 12, right.y + right.h - 70, right.w - 24, 60);
  fittedText(ctx, data.rightTitle || 'CONTROL INSPECTED', right.x + 22, right.y + right.h - 48, right.w - 44, `500 13px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.rightNote || 'Robotically welded · zero tolerance.', right.x + 22, right.y + right.h - 24, right.w - 44, `500 15px ${FONT.reading}`, '#464742');
  ctx.restore();
}

/**
 * Sheet 03 Widget 02 — Paired Valuation Ledger (baseline chart + arrow delta + 2-column ledger)
 */
export function pairedValuationLedger(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('pairedValuationLedger');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'PAIRED VALUATION LEDGER', rect.x + 20, rect.y + 30, rect.w * 0.65, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.deltaTag || 'DELTA: +$54.00', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.30, `500 14px ${FONT.mono}`, PAL.burnt, 'right');

  const inner = { x: rect.x + 20, y: rect.y + 44, w: rect.w - 40, h: rect.h - 64 };
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h);

  const chartH = Math.min(inner.h * 0.58, Math.max(120, inner.h - 108));
  const chart = { x: inner.x + 14, y: inner.y + 30, w: inner.w - 28, h: chartH - 34 };
  fittedText(ctx, data.metricLabel || 'METRIC: PERCEIVED WORTH', inner.x + 14, inner.y + 20, inner.w * 0.5, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, data.scaleLabel || 'INDEX REF: SCALE Y0-Y100', inner.x + inner.w - 14, inner.y + 20, inner.w * 0.45, `500 12px ${FONT.mono}`, '#464742', 'right');

  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(chart.x, chart.y, chart.w, chart.h);
  const baseY = chart.y + chart.h - 20;
  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(chart.x, baseY, chart.w, 2);

  // Grid ticks
  const ticks = data.ticks || ['$25', '$50', '$75'];
  const tickStep = (baseY - (chart.y + 22)) / (ticks.length + 0.35);
  ticks.forEach((tk, idx) => {
    const gy = baseY - (idx + 1) * tickStep;
    ctx.fillStyle = 'rgba(199,199,192,0.55)';
    ctx.fillRect(chart.x, gy, chart.w, 1);
    fittedText(ctx, tk, chart.x + 8, gy - 3, 60, `500 10px ${FONT.mono}`, '#464742');
  });

  // Bars
  const barW = Math.min(110, chart.w * 0.16);
  const maxBarH = Math.max(36, baseY - chart.y - 24);
  const b1H = maxBarH * (data.leftRatio ?? 0.31);
  const b2H = maxBarH * (data.rightRatio ?? 0.85) * p;
  const x1 = chart.x + chart.w * 0.28 - barW * 0.5;
  const x2 = chart.x + chart.w * 0.72 - barW * 0.5;

  ctx.fillStyle = '#1B1C18';
  ctx.fillRect(x1, baseY - b1H, barW, b1H);
  if (b1H >= 20) fittedText(ctx, data.leftBarTag || 'BASE', x1 + barW * 0.5, baseY - b1H * 0.5 + 4, barW - 8, `500 11px ${FONT.mono}`, '#FBF9F2', 'center');
  fittedText(ctx, data.leftValue || '$24.00', x1 + barW * 0.5, baseY - b1H - 6, barW + 40, `500 13px ${FONT.mono}`, '#1B1C18', 'center');
  fittedText(ctx, data.leftAxis || 'MKT COST', x1 + barW * 0.5, baseY + 14, barW + 40, `500 11px ${FONT.mono}`, '#464742', 'center');

  ctx.fillStyle = '#000000';
  ctx.fillRect(x2, baseY - b2H, barW, b2H);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(x2, baseY - b2H, barW, 4);
  ctx.fillRect(x2, baseY - 4, barW, 4);
  if (b2H >= 24) fittedText(ctx, data.rightBarTag || 'ESTIMATED', x2 + barW * 0.5, baseY - b2H * 0.5 + 4, barW - 8, `500 11px ${FONT.mono}`, '#FFFFFF', 'center');
  fittedText(ctx, data.rightValue || '$78.00', x2 + barW * 0.5, baseY - b2H - 6, barW + 40, `500 13px ${FONT.mono}`, PAL.burnt, 'center');
  fittedText(ctx, data.rightAxis || 'VALUATION', x2 + barW * 0.5, baseY + 14, barW + 40, `500 11px ${FONT.mono}`, '#000000', 'center');

  // Diagonal delta arrow between bars
  const midX = (x1 + barW + x2) * 0.5;
  const arrowY1 = baseY - b1H;
  const arrowY2 = Math.max(chart.y + 24, baseY - Math.max(b1H + 16, b2H * 0.72));
  ctx.fillStyle = '#000000';
  ctx.fillRect(midX - 44, arrowY2 - 26, 88, 20);
  fittedText(ctx, data.deltaBadge || '+$54.00', midX, arrowY2 - 12, 80, `500 11px ${FONT.mono}`, PAL.signal, 'center');
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(midX - 36, arrowY1 - 4); ctx.lineTo(midX + 36, arrowY2); ctx.stroke();
  ctx.setLineDash([]);

  // Bottom 2-column ledger cards
  const legY = chart.y + chart.h + 10;
  const legH = Math.max(66, inner.y + inner.h - legY - 8);
  const legW = (inner.w - 38) * 0.5;
  const numPx = Math.min(38, Math.max(24, Math.round(legH * 0.40)));
  ctx.fillStyle = '#F0EEE7';
  ctx.fillRect(inner.x + 14, legY, legW, legH);
  fittedText(ctx, data.leftTitle || 'COMMODITY PRICING', inner.x + 26, legY + 18, legW - 24, `500 11px ${FONT.mono}`, '#464742');
  fittedText(ctx, data.leftValue || '$24.00', inner.x + 26, legY + 22 + numPx, legW - 24, `900 ${numPx}px ${FONT.display}`, '#1B1C18');
  fittedText(ctx, data.leftNote || 'Control retail benchmark.', inner.x + 26, legY + legH - 10, legW - 24, `500 13px ${FONT.reading}`, '#464742');

  const rCardX = inner.x + 24 + legW;
  ctx.fillStyle = '#000000';
  ctx.fillRect(rCardX, legY, legW, legH);
  fittedText(ctx, data.rightTitle || 'IKEA-EFFECT PRICING', rCardX + 12, legY + 18, legW - 24, `500 11px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.rightValue || '$78.00', rCardX + 12, legY + 22 + numPx, legW - 24, `900 ${numPx}px ${FONT.display}`, '#FBF9F2');
  fittedText(ctx, data.rightNote || 'Self-assembled appraisal.', rCardX + 12, legY + legH - 10, legW - 24, `500 13px ${FONT.reading}`, '#DCDAD3');
  ctx.restore();
}

/**
 * Sheet 03 Widget 03 — Baseline-and-Delta Strip (proportional bar + tick ruler below)
 */
export function baselineDeltaStrip(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('baselineDeltaStrip');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'BASELINE-AND-DELTA STRIP', rect.x + 20, rect.y + 30, rect.w * 0.65, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.coeffTag || '+225% EFFORT COEFF', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.32, `500 13px ${FONT.mono}`, PAL.burnt, 'right');

  const box = { x: rect.x + 20, y: rect.y + 44, w: rect.w - 40, h: rect.h - 62 };
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(box.x, box.y, box.w, box.h);

  fittedText(ctx, data.originTag || 'ORIGIN: NULL [0%]', box.x + 12, box.y + 22, box.w * 0.45, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, data.surplusTag || 'LABOR SURPLUS PROJECTED [+225%]', box.x + box.w - 12, box.y + 22, box.w * 0.5, `500 12px ${FONT.mono}`, '#464742', 'right');

  const bar = { x: box.x + 12, y: box.y + 34, w: box.w - 24, h: Math.max(66, box.h - 76) };
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);

  const baseRatio = data.baseRatio ?? 0.25;
  const baseW = bar.w * baseRatio;
  const jointW = 10;
  const deltaW = Math.max(0, (bar.w - baseW - jointW) * p);

  // Base block
  ctx.fillStyle = '#000000';
  ctx.fillRect(bar.x, bar.y, baseW, bar.h);
  fittedText(ctx, 'BASE', bar.x + 14, bar.y + 24, baseW - 24, `500 12px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.baseVal || '$24.00', bar.x + 14, bar.y + 48, baseW - 24, `500 18px ${FONT.mono}`, '#FFFFFF');
  fittedText(ctx, data.baseSub || '100% UNIT', bar.x + 14, bar.y + bar.h - 10, baseW - 24, `500 11px ${FONT.mono}`, '#DCDAD3');

  // Shift joint marker
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(bar.x + baseW, bar.y, jointW, bar.h);
  ctx.fillStyle = '#FBF9F2';
  ctx.fillRect(bar.x + baseW + 4, bar.y, 2, bar.h);

  // Delta orange surplus block
  if (deltaW > 12) {
    const dx = bar.x + baseW + jointW;
    ctx.fillStyle = PAL.signal;
    ctx.fillRect(dx, bar.y, deltaW, bar.h);
    fittedText(ctx, data.deltaHeadline || '+225% EFFORT PREMIUM', dx + 18, bar.y + 28, deltaW * 0.65, `500 13px ${FONT.mono}`, '#000000');
    fittedText(ctx, data.deltaSub || 'DELTA = +$54.00 GAIN', dx + 18, bar.y + 52, deltaW * 0.65, `500 18px ${FONT.mono}`, '#6E2100');
    fittedText(ctx, data.deltaBig || '+$54', dx + deltaW - 18, bar.y + bar.h * 0.66, deltaW * 0.3, `900 40px ${FONT.display}`, '#000000', 'right');
  }

  // Tick ruler below
  const rulerY = box.y + box.h - 12;
  const ticks = data.ruler || ['| 0.0X', '| 0.5X', '| 1.0X (BENCHMARK)', '| 2.0X', '▲ 3.25X (FINAL)'];
  ticks.forEach((t, i) => {
    const tx = bar.x + (bar.w * i) / Math.max(1, ticks.length - 1);
    const align = i === 0 ? 'left' : (i === ticks.length - 1 ? 'right' : 'center');
    const col = i === 2 ? '#000000' : (i === ticks.length - 1 ? PAL.burnt : '#464742');
    fittedText(ctx, t, tx, rulerY, 160, `500 11px ${FONT.mono}`, col, align);
  });
  ctx.restore();
}

/**
 * Sheet 03 Widget 04 — 3-Condition Experiment Matrix (Complete / Incomplete / Observer Disqualified)
 */
export function threeConditionMatrix(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('threeConditionMatrix');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const cols = data.conditions || [
    { code: 'COND // ALPHA', title: 'COMPLETE BUILD', status: 'STATUS: [1] FINALIZED', value: '$78.00 EVALUATION', desc: 'All assembly nodes completed.', mode: 'complete' },
    { code: 'COND // BETA', title: 'INCOMPLETE BUILD', status: 'HALTED: JOINT 04 BROKEN', value: '$32.50 EVALUATION', desc: 'Interrupted before final lock.', mode: 'incomplete' },
    { code: 'COND // GAMMA', title: 'OBSERVER ONLY', status: 'STATUS: [0] ZERO TOUCH', value: '$24.00 BASELINE', desc: 'Zero labor, zero elevation.', mode: 'observer' },
  ];

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || '3-CONDITION EXPERIMENT MATRIX', rect.x + 20, rect.y + 30, rect.w * 0.65, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.statusTag || 'STATUS: COMPILED', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.30, `500 13px ${FONT.mono}`, '#464742', 'right');

  const pad = 20;
  const gap = 14;
  const cw = (rect.w - pad * 2 - gap * 2) / 3;
  const cy = rect.y + 48;
  const ch = rect.h - 68;

  cols.slice(0, 3).forEach((col, i) => {
    const x = rect.x + pad + i * (cw + gap);
    const isAlpha = col.mode === 'complete';
    const isBeta = col.mode === 'incomplete';
    const bg = isAlpha ? '#000000' : (isBeta ? '#E4E2DC' : '#F6F4EC');
    const sh = isAlpha ? PAL.signal : (isBeta ? '#1C1C1A' : '#C7C7C0');
    hardShadowBox(ctx, x, cy, cw, ch, bg, sh, 4);

    if (!isAlpha && !isBeta) {
      // Clipped diagonal hatch overlay for Observer Only
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, cy, cw, ch);
      ctx.clip();
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 4;
      for (let hx = -ch; hx < cw + ch; hx += 16) {
        ctx.beginPath(); ctx.moveTo(x + hx, cy); ctx.lineTo(x + hx - ch, cy + ch); ctx.stroke();
      }
      ctx.restore();
    }

    fittedText(ctx, col.code, x + 16, cy + 26, cw - 48, `500 12px ${FONT.mono}`, isAlpha ? PAL.signal : (isBeta ? PAL.burnt : '#464742'));
    fittedText(ctx, col.title, x + 16, cy + 56, cw - 32, `900 28px ${FONT.display}`, isAlpha ? '#FFFFFF' : '#1B1C18');

    ctx.fillStyle = isAlpha ? '#24231F' : (isBeta ? 'rgba(254,131,84,0.28)' : '#DCDAD3');
    ctx.fillRect(x + 14, cy + 72, cw - 28, 60);
    fittedText(ctx, col.status, x + 22, cy + 94, cw - 44, `500 12px ${FONT.mono}`, isAlpha ? '#FBF9F2' : (isBeta ? '#6E2100' : '#464742'));
    fittedText(ctx, col.value, x + 22, cy + 120, cw - 44, `500 18px ${FONT.mono}`, isAlpha ? PAL.signal : (isBeta ? PAL.burnt : '#464742'));

    fittedText(ctx, col.desc, x + 16, cy + ch - 18, cw - 32, `500 15px ${FONT.reading}`, isAlpha ? '#DCDAD3' : '#464742');
    if (isAlpha || isBeta) {
      ctx.fillStyle = isAlpha ? PAL.signal : PAL.burnt;
      ctx.fillRect(x + cw - 24, cy + 14, 10, 10);
    } else if (p > 0.1) {
      ctx.fillStyle = '#777871';
      ctx.fillRect(x + cw - 108, cy + 12, 94, 18);
      fittedText(ctx, 'DISQUALIFIED', x + cw - 61, cy + 25, 86, `500 10px ${FONT.mono}`, '#FBF9F2', 'center');
    }
  });
  ctx.restore();
}

/**
 * Sheet 03 Widget 05 — Ranked Marker Rail (calibrated vertical track + sliding selector head)
 */
export function rankedMarkerRail(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('rankedMarkerRail');
  ctx.recordEchoPanel?.(rect);
  const rows = data.rows || [
    { rank: '#01', title: 'SELF-BUILT SPECIMEN', meta: '100% LABOR ALLOCATION', value: '$78.00' },
    { rank: '#02', title: 'SEMI-ASSEMBLED KIT', meta: '40% LABOR ALLOCATION', value: '$32.50' },
    { rank: '#03', title: 'PRE-MADE CONTROL CRATE', meta: '0% LABOR ALLOCATION', value: '$24.00' },
  ];
  const activeIdx = data.active ?? Math.min(rows.length - 1, Math.floor(clamp01(progress) * rows.length));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'RANKED MARKER RAIL', rect.x + 20, rect.y + 30, rect.w * 0.65, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.tag || 'COGNITIVE ELEVATION', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.30, `500 13px ${FONT.mono}`, PAL.burnt, 'right');

  const body = { x: rect.x + 20, y: rect.y + 46, w: rect.w - 40, h: rect.h - 66 };
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(body.x, body.y, body.w, body.h);

  const track = { x: body.x + 14, y: body.y + 14, w: 36, h: body.h - 28 };
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(track.x, track.y, track.w, track.h);
  ctx.fillStyle = 'rgba(27,28,24,0.40)';
  ctx.fillRect(track.x + track.w * 0.5 - 2, track.y, 4, track.h);

  const gap = 10;
  const rowH = (track.h - gap * (rows.length - 1)) / rows.length;
  const listX = track.x + track.w + 16;
  const listW = body.x + body.w - listX - 14;

  rows.forEach((row, i) => {
    const ry = track.y + i * (rowH + gap);
    const active = i === activeIdx;
    // Track tick pip
    ctx.fillStyle = '#1B1C18';
    ctx.fillRect(track.x + 8, ry + rowH * 0.5 - 2, 20, 4);
    if (active) {
      hardShadowBox(ctx, track.x + 2, ry + rowH * 0.5 - 16, track.w - 4, 32, '#000000', PAL.signal, 3);
      ctx.fillStyle = PAL.signal;
      ctx.fillRect(track.x + track.w * 0.5 - 5, ry + rowH * 0.5 - 5, 10, 10);
    }

    hardShadowBox(
      ctx,
      listX,
      ry,
      listW,
      rowH,
      active ? '#000000' : (i === 1 ? '#E4E2DC' : '#F0EEE7'),
      active ? PAL.signal : null,
      3
    );
    fittedText(ctx, row.rank, listX + 16, ry + rowH * 0.62, 56, `900 28px ${FONT.display}`, active ? PAL.signal : '#1B1C18');
    fittedText(ctx, row.title, listX + 76, ry + rowH * 0.44, listW - 210, `500 15px ${FONT.mono}`, active ? '#FFFFFF' : '#1B1C18');
    fittedText(ctx, row.meta, listX + 76, ry + rowH * 0.76, listW - 210, `500 12px ${FONT.mono}`, active ? '#DCDAD3' : '#464742');
    fittedText(ctx, row.value, listX + listW - 18, ry + rowH * 0.64, 120, `900 30px ${FONT.display}`, active ? PAL.signal : '#1B1C18', 'right');
  });
  ctx.restore();
}

/**
 * Sheet 03 Widget 06 — Dual-Track Chronological Ruler (fixed anchor top bar + milestone ruler bottom)
 */
export function dualTrackChronoRuler(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('dualTrackChronoRuler');
  ctx.recordEchoPanel?.(rect);
  const p = clamp01(progress);
  const milestones = data.milestones || [
    { time: 'T+00 MIN', title: 'PART SORT', value: '$12.50 base' },
    { time: 'T+18 MIN', title: 'DOWEL LOCK', value: '$38.00 val' },
    { time: 'T+42 MIN', title: 'FINAL LOCK', value: '$78.00 FINAL' },
  ];
  const activeIdx = data.active ?? Math.min(milestones.length - 1, Math.floor(p * milestones.length));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'DUAL-TRACK CHRONOLOGICAL RULER', rect.x + 20, rect.y + 30, rect.w * 0.65, `500 16px ${FONT.mono}`, '#1B1C18');
  fittedText(ctx, data.clock || 'CLOCK: T+42m 00s', rect.x + rect.w - 20, rect.y + 30, rect.w * 0.30, `500 13px ${FONT.mono}`, PAL.burnt, 'right');

  const body = { x: rect.x + 20, y: rect.y + 46, w: rect.w - 40, h: rect.h - 66 };
  ctx.fillStyle = '#F6F4EC';
  ctx.fillRect(body.x, body.y, body.w, body.h);

  // Upper track: Constant Raw Value Anchor
  const topBar = { x: body.x + 12, y: body.y + 12, w: body.w - 24, h: 42 };
  ctx.fillStyle = '#000000';
  ctx.fillRect(topBar.x, topBar.y, topBar.w, topBar.h);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(topBar.x + 14, topBar.y + 16, 10, 10);
  fittedText(ctx, data.anchorLabel || 'CONSTANT RAW VALUE ANCHOR', topBar.x + 34, topBar.y + 26, topBar.w * 0.55, `500 13px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.anchorValue || '$12.50 MAT. COST [FIXED]', topBar.x + topBar.w - 14, topBar.y + 26, topBar.w * 0.42, `500 14px ${FONT.mono}`, '#FFFFFF', 'right');

  // Lower track: Ruler Ticks + 3 Milestone Cards
  const low = { x: body.x + 12, y: topBar.y + 52, w: body.w - 24, h: body.h - 76 };
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(low.x, low.y, low.w, low.h);

  const tickY = low.y + 24;
  for (let i = 0; i <= 12; i++) {
    const tx = low.x + 16 + ((low.w - 32) * i) / 12;
    const major = i % 4 === 0;
    const isEnd = i === 12;
    ctx.fillStyle = isEnd ? PAL.signal : (major ? '#1B1C18' : 'rgba(27,28,24,0.45)');
    ctx.fillRect(tx, tickY - (major ? 14 : 7), isEnd ? 6 : 3, major ? 14 : 7);
  }

  const gap = 12;
  const cw = (low.w - 32 - gap * 2) / 3;
  const cy = tickY + 12;
  const ch = low.y + low.h - cy - 12;
  milestones.slice(0, 3).forEach((ms, i) => {
    const x = low.x + 16 + i * (cw + gap);
    const active = i === activeIdx;
    hardShadowBox(ctx, x, cy, cw, ch, active ? '#000000' : (i === 1 ? '#EAE8E1' : '#F0EEE7'), active ? PAL.signal : null, 3);
    fittedText(ctx, ms.time, x + 12, cy + 20, cw - 24, `500 11px ${FONT.mono}`, active ? PAL.signal : (i === 1 ? PAL.burnt : '#464742'));
    fittedText(ctx, ms.title, x + 12, cy + 44, cw - 24, `500 15px ${FONT.mono}`, active ? '#FFFFFF' : '#1B1C18');
    fittedText(ctx, ms.value, x + 12, cy + ch - 12, cw - 24, `500 14px ${FONT.mono}`, active ? PAL.signal : (i === 1 ? PAL.burnt : '#464742'));
  });
  ctx.restore();
}

/**
 * Sheet 03 Section 3 — Pure Placement Study (value conveyed via elevation/datum differential without chart axes)
 */
export function purePlacementStudy(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('purePlacementStudy');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  ctx.fillStyle = '#F6F4EC';
  ctx.strokeStyle = '#1C1C1A';
  ctx.lineWidth = 2;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  // Corner registration crosshairs
  fittedText(ctx, '+ [COORD: 00,00]', rect.x + 14, rect.y + 22, 160, `500 12px ${FONT.mono}`, '#777871');
  fittedText(ctx, '+ [COORD: 99,00]', rect.x + rect.w - 14, rect.y + 22, 160, `500 12px ${FONT.mono}`, '#777871', 'right');
  fittedText(ctx, '+ [COORD: 00,99]', rect.x + 14, rect.y + rect.h - 10, 160, `500 12px ${FONT.mono}`, '#777871');
  fittedText(ctx, '+ [COORD: 99,99]', rect.x + rect.w - 14, rect.y + rect.h - 10, 160, `500 12px ${FONT.mono}`, '#777871', 'right');

  // Left Control Artifact (lower elevation, fits cleanly above bottom edge)
  const lw = Math.min(200, rect.w * 0.22);
  const lh = Math.min(92, rect.h * 0.28);
  const lx = rect.x + rect.w * 0.14;
  const ly = rect.y + rect.h - lh - 64;
  hardShadowBox(ctx, lx, ly, lw, lh, '#DCDAD3', '#777871', 3);
  ctx.strokeStyle = '#464742';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx + 24, ly + lh - 16); ctx.lineTo(lx + lw * 0.5, ly + 14); ctx.lineTo(lx + lw - 24, ly + lh - 16); ctx.closePath();
  ctx.stroke();
  fittedText(ctx, data.leftTitle || 'CONTROL ARTIFACT', lx + lw * 0.5, ly + lh + 18, lw + 40, `500 11px ${FONT.mono}`, '#464742', 'center');
  fittedText(ctx, data.leftVal || '$24.00 MAT. VAL', lx + lw * 0.5, ly + lh + 34, lw + 40, `500 14px ${FONT.mono}`, '#1B1C18', 'center');
  fittedText(ctx, data.leftDatum || 'Z-DATUM: 14mm', lx + lw * 0.5, ly + lh + 50, lw + 40, `500 10px ${FONT.mono}`, '#464742', 'center');

  // Right Labored Artifact (higher elevation + expanded silhouette)
  const rw = Math.min(240, rect.w * 0.25);
  const rh = Math.min(112, rect.h * 0.34);
  const rx = rect.x + rect.w * 0.64;
  const ry = rect.y + Math.max(28, rect.h * (0.24 - 0.12 * p));
  hardShadowBox(ctx, rx, ry, rw, rh, '#000000', PAL.signal, 5);
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rx + 28, ry + rh - 24); ctx.lineTo(rx + rw * 0.5, ry + 20); ctx.lineTo(rx + rw - 28, ry + rh - 24); ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rx + rw * 0.5, ry + 20); ctx.lineTo(rx + rw * 0.34, ry + rh - 24); ctx.lineTo(rx + rw * 0.66, ry + rh - 24); ctx.closePath();
  ctx.stroke();

  fittedText(ctx, data.rightTitle || 'LABORED ARTIFACT', rx + rw * 0.5, ry + rh + 22, rw + 40, `500 12px ${FONT.mono}`, PAL.burnt, 'center');
  fittedText(ctx, data.rightVal || '$78.00 PERCEIVED', rx + rw * 0.5, ry + rh + 42, rw + 40, `500 16px ${FONT.mono}`, '#000000', 'center');
  fittedText(ctx, data.rightDatum || 'Z-DATUM: 142mm', rx + rw * 0.5, ry + rh + 60, rw + 40, `500 11px ${FONT.mono}`, PAL.burnt, 'center');

  // Diagonal measurement vector & badge in middle
  const vx1 = lx + lw + 18;
  const vy1 = ly + lh * 0.5;
  const vx2 = rx - 18;
  const vy2 = ry + rh * 0.5;
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(vx1, vy1); ctx.lineTo(vx2, vy2); ctx.stroke();

  const mx = (vx1 + vx2) * 0.5;
  const my = (vy1 + vy2) * 0.5;
  ctx.fillStyle = '#1C1C1A';
  ctx.fillRect(mx - 74, my - 22, 148, 44);
  fittedText(ctx, data.dispTag || 'Δ ELEVATION', mx, my - 3, 136, `500 12px ${FONT.mono}`, PAL.signal, 'center');
  fittedText(ctx, data.dispVal || '+128 MM DISP', mx, my + 15, 136, `500 13px ${FONT.mono}`, '#FFFFFF', 'center');
  ctx.restore();
}
