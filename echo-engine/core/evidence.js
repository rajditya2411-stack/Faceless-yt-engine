// ECHO Engine — Anchoring, Attention & Elapsed-Time Widgets (Sheets 1 & 2)
import { PAL, FONT } from './theme.js';
import { clamp01, drawMaskReveal, drawRule, drawSignalRoute, easeMaskReveal } from './motion.js';
import { measureTextMetrics } from './typography.js';

function fillFittedText(ctx, text, x, y, maxW, font, color, align = 'left', baseline = 'middle') {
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

function panelBox(ctx, rect, bg, border, lw = 2) {
  ctx.recordEchoPanel?.(rect);
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

// Batch 2.1 — FIXED MESSAGE WIDGET (Sheet 1 #04)
export function fixedEvidence(ctx, rect, data = {}) {
  const light = data.light ?? true;
  const bg = light ? PAL.paper : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const ink = light ? PAL.paperText : PAL.ivory;
  const tag = data.tag || (light ? 'EVIDENCE // LIGHT' : 'EVIDENCE // DARK');
  const badge = data.badge || 'FIXED';
  const text = data.text || '“Hey, free later?”';

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, tag.toUpperCase(), rect.x + 28, rect.y + 34, rect.w * 0.6, `500 18px ${FONT.mono}`, muted);
  fillFittedText(ctx, badge.toUpperCase(), rect.x + rect.w - 28, rect.y + 34, rect.w * 0.3, `500 18px ${FONT.mono}`, accent, 'right');
  fillFittedText(ctx, text, rect.x + 28, rect.y + rect.h * 0.62, rect.w - 56,
    `600 ${data.textSize ?? 38}px ${FONT.reading}`, ink);
}

// Batch 2.2 — FIRST-IMPRESSION INPUTS (Sheet 1 #05)
export function impressionTiles(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const items = data.items || [
    { label: 'They seemed distant', active: false },
    { label: 'They seemed warm', active: true },
  ];
  const note = data.note || 'Scale and side marker control focus while keeping Fixed Message stronger.';
  const bg = light ? PAL.paper : PAL.matte;
  const cardBg = light ? PAL.ivory : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const accent = light ? PAL.burnt : PAL.signal;
  const p = easeMaskReveal(progress);

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, (data.title || 'SUBORDINATE SOURCE TILES').toUpperCase(), rect.x + 24, rect.y + 28, rect.w - 48, `500 17px ${FONT.mono}`, muted);

  const gap = 14;
  const topY = rect.y + 56;
  const availH = rect.h - 110;
  const tileH = Math.max(54, (availH - gap * (items.length - 1)) / items.length);

  items.forEach((item, i) => {
    const active = Boolean(item.active) && p > 0.35;
    const ty = topY + i * (tileH + gap);
    const tileRect = { x: rect.x + 24, y: ty, w: rect.w - 48, h: tileH };
    panelBox(ctx, tileRect, cardBg, active ? accent : border, 2);
    ctx.save();
    ctx.fillStyle = active ? accent : border;
    ctx.fillRect(tileRect.x + 18, tileRect.y + 14, 6, tileRect.h - 28);
    ctx.restore();
    fillFittedText(ctx, item.label, tileRect.x + 38, tileRect.y + tileRect.h * 0.5, tileRect.w - 170, `500 26px ${FONT.reading}`, active ? ink : muted);
    fillFittedText(ctx, active ? 'ACTIVE' : 'INACTIVE', tileRect.x + tileRect.w - 20, tileRect.y + tileRect.h * 0.5, 110, `500 17px ${FONT.mono}`, active ? accent : muted, 'right');
  });

  drawRule(ctx, rect.x + 24, rect.y + rect.h - 44, rect.x + rect.w - 24, rect.y + rect.h - 44, light, 1.5);
  fillFittedText(ctx, note, rect.x + 24, rect.y + rect.h - 22, rect.w - 48, `500 17px ${FONT.reading}`, muted);
}

// Batch 2.3 — INTERPRETATION WIDGETS (Sheet 1 #06)
export function interpretationSplit(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const p = easeMaskReveal(progress);

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, (data.leftLabel || 'YOUR READ').toUpperCase(), rect.x + 24, rect.y + 28, rect.w * 0.45, `500 17px ${FONT.mono}`, accent);
  fillFittedText(ctx, (data.rightLabel || 'SHARED BASELINE').toUpperCase(), rect.x + rect.w - 24, rect.y + 28, rect.w * 0.45, `500 17px ${FONT.mono}`, muted, 'right');

  const bodyY = rect.y + 54;
  const bodyH = rect.h - 78;
  const gap = 16;
  const activeW = (rect.w - 48 - gap) * (7 / 12);
  const restW = (rect.w - 48 - gap) * (5 / 12);

  // Active 7-col paper plate with 4px burnt left bar
  const aRect = { x: rect.x + 24, y: bodyY, w: activeW, h: bodyH };
  panelBox(ctx, aRect, PAL.paper, PAL.ruleLight, 1.5);
  ctx.save();
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(aRect.x, aRect.y, 6, aRect.h * p);
  ctx.restore();
  fillFittedText(ctx, data.activeTag || 'ACTIVE READ', aRect.x + 22, aRect.y + 28, aRect.w - 40, `500 17px ${FONT.mono}`, PAL.burnt);
  fillFittedText(ctx, data.activeText || 'They’re brushing me off', aRect.x + 22, aRect.y + aRect.h * 0.68, aRect.w - 40, `800 36px ${FONT.display}`, PAL.paperText);

  // Resting 5-col dark plate
  const rRect = { x: aRect.x + activeW + gap, y: bodyY, w: restW, h: bodyH };
  panelBox(ctx, rRect, PAL.ink, PAL.ruleDark, 2);
  fillFittedText(ctx, data.restTag || 'RESTING', rRect.x + 20, rRect.y + 28, rRect.w - 36, `500 17px ${FONT.mono}`, PAL.mutedDark);
  fillFittedText(ctx, data.restText || 'They want to see me', rRect.x + 20, rRect.y + rRect.h * 0.68, rRect.w - 36, `500 24px ${FONT.reading}`, PAL.mutedDark);
}

// Batch 2.4 — ASSUMPTION SWAP (Sheet 1 #08)
export function assumptionSwap(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const fixedText = data.fixedText || '“Hey, free later?”';
  const beforeRead = data.beforeRead || 'Brushing me off';
  const afterRead = data.afterRead || 'Want to see me';

  panelBox(ctx, rect, bg, border, 2);
  const gap = 16;
  const colW = (rect.w - 48 - gap) / 2;
  const colH = rect.h - 40;

  // Before panel
  const bRect = { x: rect.x + 24, y: rect.y + 20, w: colW, h: colH };
  panelBox(ctx, bRect, PAL.ink, PAL.ruleDark, 2);
  fillFittedText(ctx, 'BEFORE', bRect.x + 20, bRect.y + 26, colW - 40, `500 17px ${FONT.mono}`, muted);
  const msgA = { x: bRect.x + 20, y: bRect.y + 52, w: colW - 40, h: Math.max(54, colH * 0.34) };
  panelBox(ctx, msgA, PAL.paper, PAL.ruleLight, 1.5);
  fillFittedText(ctx, fixedText, msgA.x + 16, msgA.y + msgA.h * 0.5, msgA.w - 32, `600 24px ${FONT.reading}`, PAL.paperText);
  drawRule(ctx, bRect.x + 20, msgA.y + msgA.h + 18, bRect.x + colW - 20, msgA.y + msgA.h + 18, false, 1.5);
  fillFittedText(ctx, 'YOUR READ', bRect.x + 20, msgA.y + msgA.h + 44, colW - 40, `500 16px ${FONT.mono}`, muted);
  fillFittedText(ctx, beforeRead, bRect.x + 20, msgA.y + msgA.h + 76, colW - 40, `500 24px ${FONT.reading}`, muted);
  ctx.save();
  ctx.strokeStyle = muted;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bRect.x + 20, msgA.y + msgA.h + 76);
  ctx.lineTo(bRect.x + colW - 36, msgA.y + msgA.h + 76);
  ctx.stroke();
  ctx.restore();

  // After panel
  const aRect = { x: bRect.x + colW + gap, y: rect.y + 20, w: colW, h: colH };
  panelBox(ctx, aRect, PAL.ink, p > 0.35 ? PAL.signal : PAL.ruleDark, 2);
  fillFittedText(ctx, 'AFTER', aRect.x + 20, aRect.y + 26, colW - 40, `500 17px ${FONT.mono}`, p > 0.35 ? PAL.signal : muted);
  const msgB = { x: aRect.x + 20, y: aRect.y + 52, w: colW - 40, h: Math.max(54, colH * 0.34) };
  panelBox(ctx, msgB, PAL.paper, PAL.ruleLight, 1.5);
  fillFittedText(ctx, fixedText, msgB.x + 16, msgB.y + msgB.h * 0.5, msgB.w - 32, `600 24px ${FONT.reading}`, PAL.paperText);
  drawRule(ctx, aRect.x + 20, msgB.y + msgB.h + 18, aRect.x + colW - 20, msgB.y + msgB.h + 18, false, 1.5);
  fillFittedText(ctx, 'YOUR READ', aRect.x + 20, msgB.y + msgB.h + 44, colW - 40, `500 16px ${FONT.mono}`, p > 0.35 ? PAL.signal : muted);
  drawMaskReveal(ctx, { x: aRect.x + 16, y: msgB.y + msgB.h + 54, w: colW - 32, h: 48 }, p, (c) => {
    fillFittedText(c, afterRead, aRect.x + 20, msgB.y + msgB.h + 76, colW - 40, `600 24px ${FONT.reading}`, PAL.ivory);
  }, 'y');
}

// Batch 2.5 — ROUTED CAUSAL CONNECTOR (Sheet 1 #07 & Section 03B)
export function routedConnector(ctx, rect, data = {}, progress = 1) {
  const p = clamp01(progress);
  const light = data.light ?? false;
  const bg = light ? PAL.paper : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const ink = light ? PAL.paperText : PAL.ivory;
  const fromLabel = data.fromLabel || 'ANCHOR';
  const toLabel = data.toLabel || 'READ';

  panelBox(ctx, rect, bg, border, 2);
  const boxW = Math.min(220, rect.w * 0.28);
  const boxH = Math.min(92, rect.h * 0.56);
  const cy = rect.y + rect.h * 0.5;
  const src = { x: rect.x + 28, y: cy - boxH * 0.5, w: boxW, h: boxH };
  const dst = { x: rect.x + rect.w - 28 - boxW, y: cy - boxH * 0.5, w: boxW, h: boxH };

  panelBox(ctx, src, light ? PAL.ivory : PAL.matte, p > 0.05 ? ink : border, 2);
  fillFittedText(ctx, fromLabel, src.x + src.w * 0.5, src.y + src.h * 0.5, src.w - 20, `500 20px ${FONT.mono}`, ink, 'center');

  const x1 = src.x + src.w;
  const x2 = dst.x;
  const bend = Math.max(-rect.h * 0.35, Math.min(rect.h * 0.35, data.bend ?? -rect.h * 0.22));
  const inset = (x2 - x1) * 0.2;
  const arrived = drawSignalRoute(ctx, [[x1, cy], [x1 + inset, cy], [x1 + inset, cy + bend],
    [x2 - inset, cy + bend], [x2 - inset, cy], [x2, cy]], p, {color: accent, guide: border});

  panelBox(ctx, dst, arrived ? accent : 'transparent', arrived ? accent : border, 2);
  fillFittedText(ctx, toLabel, dst.x + dst.w * 0.5, dst.y + dst.h * 0.5, dst.w - 20, `500 20px ${FONT.mono}`,
    arrived ? (light ? PAL.onBurnt : PAL.onSignal) : (light ? PAL.mutedLight : PAL.mutedDark), 'center');
}

// Batch 3.1 — EVIDENCE LOG (UNCHANGED) (Sheet 2 #04)
export function evidenceLog(ctx, rect, data = {}) {
  const light = data.light ?? true;
  const bg = light ? PAL.paper : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const ink = light ? PAL.paperText : PAL.ivory;

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, (data.tag || (light ? 'TIMESTAMP // LIGHT' : 'TIMESTAMP // DARK')).toUpperCase(), rect.x + 28, rect.y + 34, rect.w * 0.6, `500 18px ${FONT.mono}`, muted);
  fillFittedText(ctx, (data.badge || 'UNCHANGED').toUpperCase(), rect.x + rect.w - 28, rect.y + 34, rect.w * 0.32, `500 18px ${FONT.mono}`, accent, 'right');
  fillFittedText(ctx, data.timestamp || 'Delivered 2:14 PM', rect.x + 28, rect.y + rect.h * 0.62, rect.w - 56, `800 44px ${FONT.display}`, ink);
}

// Batch 3.2 — MEMORY WEIGHTING METER / ATTENTION WEIGHTING (Sheet 2 #03)
export function attentionWeighting(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const trackBg = light ? PAL.ivory : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const accent = light ? PAL.burnt : PAL.signal;
  const rows = data.rows || [
    { label: '3 Warm Replies', pct: 12, active: false },
    { label: '1 Delayed Reply', pct: 88, active: true },
  ];

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, (data.title || 'ATTENTION ALLOCATION').toUpperCase(), rect.x + 24, rect.y + 30, rect.w - 48, `500 17px ${FONT.mono}`, muted);

  const startY = rect.y + 68;
  const rowStep = (rect.h - 108) / rows.length;
  rows.forEach((row, i) => {
    const ry = startY + i * rowStep;
    const isAct = Boolean(row.active);
    const barH = isAct ? 36 : 24;
    const pct = clamp01((row.pct ?? 50) / 100) * p;
    fillFittedText(ctx, row.label, rect.x + 24, ry + 12, rect.w - 130, `${isAct ? 600 : 500} 22px ${FONT.reading}`, isAct ? ink : muted);
    if (!data.qualitativeOnly) {
      fillFittedText(ctx, `${Math.round((row.pct ?? 0) * p)}%`, rect.x + rect.w - 24, ry + 12, 80, `500 18px ${FONT.mono}`, isAct ? accent : muted, 'right');
    }
    const barRect = { x: rect.x + 24, y: ry + 32, w: rect.w - 48, h: barH };
    panelBox(ctx, barRect, trackBg, isAct ? accent : border, 2);
    ctx.save();
    ctx.fillStyle = isAct ? accent : border;
    ctx.fillRect(barRect.x + 2, barRect.y + 2, Math.max(0, (barRect.w - 4) * pct), barRect.h - 4);
    ctx.restore();
  });
  drawRule(ctx, rect.x + 24, rect.y + rect.h - 22, rect.x + rect.w - 24, rect.y + rect.h - 22, light, 1.5);
}

// Batch 3.3 — SELECTIVE RECALL FILTER (Sheet 2 #05)
export function recallFilter(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const filtered = data.filtered || ['Good morning text', 'Friday plans set', 'Long voice note'];
  const amplified = data.amplified || 'No reply in 47m';

  panelBox(ctx, rect, bg, border, 2);
  const gap = 16;
  const colW = (rect.w - 48 - gap) / 2;
  const colH = rect.h - 40;
  const lRect = { x: rect.x + 24, y: rect.y + 20, w: colW, h: colH };
  const rRect = { x: lRect.x + colW + gap, y: rect.y + 20, w: colW, h: colH };

  panelBox(ctx, lRect, PAL.ink, PAL.ruleDark, 2);
  fillFittedText(ctx, 'FILTERED OUT', lRect.x + 20, lRect.y + 28, colW - 40, `500 17px ${FONT.mono}`, muted);
  filtered.forEach((item, i) => {
    const iy = lRect.y + 68 + i * 42;
    fillFittedText(ctx, item, lRect.x + 20, iy, colW - 40, `500 22px ${FONT.reading}`, muted);
    if (p > 0.25) {
      const mw = Math.min(colW - 44, measureTextMetrics(ctx, item, `500 22px ${FONT.reading}`).width);
      drawRule(ctx, lRect.x + 20, iy, lRect.x + 20 + mw * p, iy, false, 2);
    }
  });

  panelBox(ctx, rRect, PAL.ink, p > 0.4 ? accent : PAL.ruleDark, 2);
  fillFittedText(ctx, 'AMPLIFIED', rRect.x + 20, rRect.y + 28, colW - 40, `500 17px ${FONT.mono}`, accent);
  fillFittedText(ctx, amplified, rRect.x + 20, rRect.y + rRect.h * 0.54, colW - 40, `800 38px ${FONT.display}`, PAL.ivory);
  fillFittedText(ctx, data.weightLabel || 'DOMINANT CUE', rRect.x + 20, rRect.y + rRect.h - 28, colW - 40, `500 17px ${FONT.mono}`, accent);
}

// Batch 3.4 — ELAPSED TIMELINE SCRUBBER (Sheet 2 #06)
export function elapsedTimeline(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const rows = data.rows || [
    { time: 'T+00M', text: '“Probably in a meeting.”' },
    { time: 'T+15M', text: '“Maybe they’re avoiding me.”' },
    { time: 'T+47M', text: '“They’re pulling away.”' },
  ];
  const activeIdx = data.active ?? Math.min(rows.length - 1, Math.floor(clamp01(progress) * rows.length));

  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, (data.title || 'SAME FACT // RISING CERTAINTY').toUpperCase(), rect.x + 24, rect.y + 28, rect.w - 48, `500 17px ${FONT.mono}`, muted);

  const topY = rect.y + 56;
  const gap = 12;
  const rowH = Math.max(46, (rect.h - 78 - gap * (rows.length - 1)) / rows.length);
  rows.forEach((r, i) => {
    const active = i === activeIdx;
    const rr = { x: rect.x + 24, y: topY + i * (rowH + gap), w: rect.w - 48, h: rowH };
    panelBox(ctx, rr, PAL.ink, active ? accent : PAL.ruleDark, 2);
    fillFittedText(ctx, r.time, rr.x + 18, rr.y + rr.h * 0.5, 95, `500 18px ${FONT.mono}`, active ? accent : muted);
    fillFittedText(ctx, r.text, rr.x + rr.w - 18, rr.y + rr.h * 0.5, rr.w - 135, `${active ? 600 : 500} 22px ${FONT.reading}`, PAL.ivory, 'right');
  });
}

// Batch 3.5 — INLINE TONE TAG SWAP (Sheet 2 #08)
export function toneTagSwap(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const prefix = data.prefix || 'You labeled their silence as ';
  const beforeTag = data.beforeTag || 'BUSY';
  const afterTag = data.afterTag || 'COLD';

  panelBox(ctx, rect, bg, border, 2);
  const gap = 14;
  const boxH = (rect.h - 40 - gap) / 2;
  const bRect = { x: rect.x + 24, y: rect.y + 20, w: rect.w - 48, h: boxH };
  const aRect = { x: rect.x + 24, y: bRect.y + boxH + gap, w: rect.w - 48, h: boxH };

  for (const [box, label, tag, isAfter] of [
    [bRect, 'BEFORE', beforeTag, false],
    [aRect, 'AFTER', afterTag, true],
  ]) {
    const lit = isAfter && p > 0.35;
    panelBox(ctx, box, PAL.ink, lit ? PAL.signal : PAL.ruleDark, 2);
    fillFittedText(ctx, label, box.x + 20, box.y + 24, box.w - 40, `500 17px ${FONT.mono}`, lit ? PAL.signal : muted);
    const font = `500 24px ${FONT.reading}`;
    ctx.save();
    ctx.font = font;
    const pw = Math.min(box.w - 150, ctx.measureText(prefix).width);
    fillFittedText(ctx, prefix, box.x + 20, box.y + box.h * 0.65, pw, font, PAL.ivory);
    const pill = { x: box.x + 28 + pw, y: box.y + box.h * 0.65 - 18, w: 96, h: 36 };
    panelBox(ctx, pill, lit ? PAL.signal : PAL.matte, lit ? PAL.signal : PAL.ruleDark, 1.5);
    fillFittedText(ctx, tag, pill.x + pill.w * 0.5, pill.y + pill.h * 0.5, pill.w - 12, `500 17px ${FONT.mono}`, lit ? PAL.onSignal : muted, 'center');
    ctx.restore();
  }
}

// Bonus Sheet 2 #07 — BINARY SPLIT VERDICT
export function binarySplitVerdict(ctx, rect, data = {}, progress = 1) {
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const pending = data.pending === true;
  panelBox(ctx, rect, light ? PAL.paper : PAL.matte, light ? PAL.ruleLight : PAL.ruleDark, 2);
  fillFittedText(ctx, (data.title || 'CHOSEN FRAME').toUpperCase(), rect.x + 24, rect.y + 28, rect.w - 48, `500 17px ${FONT.mono}`, PAL.signal);

  const y = rect.y + 54;
  const h = rect.h - 76;
  const gap = 14;
  const wA = (rect.w - 48 - gap) * (5 / 12);
  const wB = (rect.w - 48 - gap) * (7 / 12);
  const left = { x: rect.x + 24, y, w: wA, h };
  const right = { x: left.x + wA + gap, y, w: wB, h };

  panelBox(ctx, left, PAL.ink, PAL.ruleDark, 2);
  fillFittedText(ctx, data.leftTag || 'OPTION A', left.x + 20, left.y + 28, wA - 40, `500 17px ${FONT.mono}`, PAL.mutedDark);
  fillFittedText(ctx, (data.leftLabel || 'PATIENCE').toUpperCase(), left.x + 20, left.y + h * 0.68, wA - 40, `800 34px ${FONT.display}`, PAL.mutedDark);

  panelBox(ctx, right, pending ? PAL.ink : PAL.paper, pending ? PAL.ruleDark : PAL.ruleLight, 1.5);
  ctx.save();
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(right.x, right.y, 6, right.h * p);
  ctx.restore();
  fillFittedText(ctx, data.rightTag || (pending ? 'OPTION B' : 'ACTIVE'), right.x + 22, right.y + 28,
    wB - 40, `500 17px ${FONT.mono}`, pending ? PAL.mutedDark : PAL.burnt);
  fillFittedText(ctx, (data.rightLabel || 'PANIC').toUpperCase(), right.x + 22, right.y + h * 0.68,
    wB - 40, `900 44px ${FONT.display}`, pending ? PAL.mutedDark : PAL.paperText);
}
