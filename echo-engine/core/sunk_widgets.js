// ECHO Engine — Time, Investment & Decision Widgets (Sheet 4 — Sunk Cost Trap)
import { PAL, FONT } from './theme.js';
import { clamp01, drawOffsetPlate, drawRule, easeMaskReveal } from './motion.js';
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
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

// 01. OVERSIZED NUMBER STAMP & FRACTURE LINE (Sheet 4 #01)
export function fractureNumber(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;

  const singleAlias = data.leftValue == null && data.rightValue == null &&
    (data.value != null || data.label != null || data.sub != null || data.title != null);
  const leftHeader = (singleAlias
    ? (data.leftHeader ?? data.label ?? data.title ?? 'METRIC')
    : (data.leftHeader || 'INVESTED (PAST)')).toUpperCase();
  const rightHeader = (singleAlias
    ? (data.rightHeader ?? data.tag ?? '')
    : (data.rightHeader || 'RETURN (NOW)')).toUpperCase();
  const leftNum = singleAlias ? String(data.value ?? '') : (data.leftValue || '18 MONTHS');
  const rightNum = singleAlias ? (data.delta != null ? String(data.delta) : '') : (data.rightValue || '00 WEEKS');
  const rightSub = singleAlias ? (data.rightSub ?? data.sub ?? '') : (data.rightSub || 'of actual reciprocity.');
  const footerText = singleAlias ? (data.footer ?? data.note ?? '') : (data.footer || 'You’re guarding what you already spent.');

  ctx.recordEchoWidget?.('fractureNumber');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);
  fillFittedText(ctx, leftHeader, rect.x + 28, rect.y + 30, rect.w * (rightHeader ? 0.45 : 0.88), `500 17px ${FONT.mono}`, muted);
  if (rightHeader) {
    fillFittedText(ctx, rightHeader, rect.x + rect.w - 28, rect.y + 30, rect.w * 0.45, `500 17px ${FONT.mono}`, accent, 'right');
  }

  // Horizontal Signal fracture line
  const fracY = rect.y + 62;
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rect.x + 28, fracY);
  ctx.lineTo(rect.x + 28 + (rect.w - 56) * p, fracY);
  ctx.stroke();
  ctx.restore();

  const hasRight = Boolean(rightNum || rightSub);
  const splitX = rect.x + rect.w * 0.56;
  fillFittedText(ctx, leftNum, rect.x + 28, rect.y + rect.h * 0.45, hasRight ? rect.w * 0.50 : rect.w - 56, `900 72px ${FONT.display}`, ink);

  if (hasRight) {
    drawRule(ctx, splitX, fracY + 18, splitX, rect.y + rect.h - 68, light, 2);
    if (rightNum) fillFittedText(ctx, rightNum, splitX + 24, rect.y + rect.h * 0.40, rect.w * 0.38, `800 40px ${FONT.display}`, accent);
    if (rightSub) fillFittedText(ctx, rightSub, splitX + 24, rect.y + rect.h * 0.56, rect.w * 0.38, `500 20px ${FONT.reading}`, muted);
  }

  if (footerText) {
    drawRule(ctx, rect.x + 28, rect.y + rect.h - 56, rect.x + rect.w - 28, rect.y + rect.h - 56, light, 1.5);
    fillFittedText(ctx, footerText, rect.x + 28, rect.y + rect.h - 28, rect.w - 56, `500 22px ${FONT.reading}`, ink);
  }
}

// 02. REDACTION SWEEP REVEAL (Sheet 4 #02)
export function redactionSweep(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const rowBg = light ? PAL.ivory : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const rawItems = data.items ?? data.lines;
  const hasCustom = (Array.isArray(rawItems) && rawItems.length > 0) || data.title != null;
  const items = Array.isArray(rawItems) && rawItems.length > 0
    ? rawItems.map((it) => (typeof it === 'string' ? it : String(it?.text ?? it?.label ?? it)))
    : ['“They’re just busy.”', '“We have history.”', '“Too late to leave.”'];
  const reveal = data.reveal ?? data.verdict ?? (hasCustom ? (data.title || items[items.length - 1]) : 'SUNK COST');

  ctx.recordEchoWidget?.('redactionSweep');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);
  const rows = items.length;
  const gap = 10;
  const rowH = Math.max(36, (rect.h - 94 - gap * rows) / rows);
  items.forEach((txt, i) => {
    const ry = rect.y + 18 + i * (rowH + gap);
    const rr = { x: rect.x + 22, y: ry, w: rect.w - 44, h: rowH };
    panelBox(ctx, rr, rowBg, border, 1.5);
    fillFittedText(ctx, txt, rr.x + 16, rr.y + rr.h * 0.5, rr.w - 110, `500 20px ${FONT.reading}`, muted);
    const sweep = clamp01(p * rows - i * 0.35);
    if (sweep > 0.02) {
      const mw = Math.min(rr.w - 116, measureTextMetrics(ctx, txt, `500 20px ${FONT.reading}`).width);
      drawRule(ctx, rr.x + 16, rr.y + rr.h * 0.5, rr.x + 16 + mw * sweep, rr.y + rr.h * 0.5, light, 2);
      ctx.save();
      ctx.fillStyle = accent;
      ctx.fillRect(rr.x + rr.w - 76, rr.y + rr.h * 0.5 - 5, 58 * sweep, 10);
      ctx.restore();
    }
  });

  const bannerRect = { x: rect.x + 22, y: rect.y + rect.h - 68, w: rect.w - 44, h: 50 };
  panelBox(ctx, bannerRect, p > 0.65 ? accent : rowBg, p > 0.65 ? accent : border, 2);
  fillFittedText(ctx, String(reveal).toUpperCase(), bannerRect.x + 18, bannerRect.y + 25, bannerRect.w - 140, `800 32px ${FONT.display}`, p > 0.65 ? PAL.onSignal : muted);
  fillFittedText(ctx, String(data.badge || 'REVEALED').toUpperCase(), bannerRect.x + bannerRect.w - 18, bannerRect.y + 25, 110, `500 17px ${FONT.mono}`, p > 0.65 ? PAL.onSignal : muted, 'right');
}

// 03. ORBITAL LOOP & EXIT VECTOR (Sheet 4 #03)
export function loopExit(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;

  const hasCustom = data.title != null || data.loopLabel != null || data.label != null ||
    data.cycleLabel != null || data.loopWord != null || data.exitLabel != null;
  const cycleLabel = String(data.cycleLabel ?? data.title ?? 'CYCLE 01–04').toUpperCase();
  const loopWord = String(data.loopWord ?? data.loopLabel ?? data.label ?? 'REPEAT').toUpperCase();
  const exitLabel = String(data.exitLabel ?? 'EXIT').toUpperCase();
  const note = data.note ?? data.sub ?? (hasCustom ? '' : 'Staying in a closed loop only adds another lap.');

  ctx.recordEchoWidget?.('loopExit');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);
  const sq = Math.min(rect.w * 0.44, rect.h * 0.64);
  const sx = rect.x + 36;
  const sy = rect.y + (rect.h - 46 - sq) * 0.5 + 8;

  panelBox(ctx, { x: sx, y: sy, w: sq, h: sq }, 'transparent', border, 2);
  panelBox(ctx, { x: sx + 16, y: sy + 16, w: sq - 32, h: sq - 32 }, 'transparent', ink, 2);

  fillFittedText(ctx, cycleLabel, sx + sq * 0.5, sy + sq * 0.43, sq - 44, `500 16px ${FONT.mono}`, muted, 'center');
  fillFittedText(ctx, loopWord, sx + sq * 0.5, sy + sq * 0.60, sq - 44, `900 30px ${FONT.display}`, ink, 'center');

  // Exit vector breaking right out of inner loop
  const ex1 = sx + sq - 16;
  const ex2 = rect.x + rect.w - 42;
  const ey = sy + sq * 0.5;
  const curX = ex1 + (ex2 - ex1) * p;
  if (p > 0.05) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ex1, ey);
    ctx.lineTo(curX, ey);
    ctx.stroke();
    if (p > 0.85) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(ex2 - 14, ey - 9);
      ctx.lineTo(ex2 + 2, ey);
      ctx.lineTo(ex2 - 14, ey + 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    fillFittedText(ctx, exitLabel, (ex1 + ex2) * 0.5, ey - 20, ex2 - ex1, `500 18px ${FONT.mono}`, accent, 'center');
  }

  if (note) {
    fillFittedText(ctx, note, rect.x + 28, rect.y + rect.h - 24, rect.w - 56, `500 19px ${FONT.reading}`, muted);
  }
}

// 04. LEDGER AUDIT TICKET (Sheet 4 #04)
export function auditTicket(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? true;
  const bg = light ? PAL.paper : PAL.matte;
  const ink = light ? PAL.paperText : PAL.ivory;
  const accent = light ? PAL.burnt : PAL.signal;
  const rawRows = data.rows ?? data.items;
  const hasCustom = (Array.isArray(rawRows) && rawRows.length > 0) || data.title != null || data.id != null;
  const rows = Array.isArray(rawRows) && rawRows.length > 0
    ? rawRows.map((r) => (Array.isArray(r)
      ? { label: String(r[0] ?? ''), value: String(r[1] ?? '') }
      : { label: String(r?.label ?? r?.title ?? ''), value: String(r?.value ?? '') }))
    : [
        { label: 'EFFORT IN', value: '100%' },
        { label: 'CLARITY OUT', value: '04%' },
      ];
  const headerId = String(data.id ?? data.title ?? 'AUDIT // REL-04').toUpperCase();
  const headerKind = String(data.kind ?? data.tag ?? (hasCustom ? 'ITEMIZED' : 'BALANCE SHEET')).toUpperCase();
  const netLabel = data.netLabel ?? (hasCustom ? '' : 'NET RETURN');
  const netValue = data.netValue ?? (hasCustom ? '' : '-96%');
  const verdict = String(data.verdict ?? (hasCustom ? (data.status || 'LOGGED') : 'DEFICIT')).toUpperCase();
  const cta = String(data.cta ?? data.sub ?? (hasCustom ? '' : 'DO NOT DOUBLE DOWN')).toUpperCase();

  ctx.recordEchoWidget?.('auditTicket');
  ctx.recordEchoPanel?.(rect);
  drawOffsetPlate(ctx, rect.x, rect.y, rect.w, rect.h, bg, ink, PAL.signal, 7);
  fillFittedText(ctx, headerId, rect.x + 24, rect.y + 30, rect.w * 0.56, `500 17px ${FONT.mono}`, ink);
  fillFittedText(ctx, headerKind, rect.x + rect.w - 24, rect.y + 30, rect.w * 0.34, `500 17px ${FONT.mono}`, accent, 'right');
  drawRule(ctx, rect.x + 24, rect.y + 52, rect.x + rect.w - 24, rect.y + 52, light, 1.5);

  let ry = rect.y + 84;
  rows.forEach((r) => {
    fillFittedText(ctx, r.label, rect.x + 24, ry, rect.w * 0.6, `500 20px ${FONT.mono}`, ink);
    fillFittedText(ctx, r.value, rect.x + rect.w - 24, ry, rect.w * 0.3, `500 20px ${FONT.mono}`, ink, 'right');
    ry += 34;
  });

  if (netLabel || netValue) {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(rect.x + 24, ry + 2);
    ctx.lineTo(rect.x + rect.w - 24, ry + 2);
    ctx.stroke();
    ctx.restore();

    fillFittedText(ctx, netLabel, rect.x + 24, ry + 28, rect.w * 0.6, `500 20px ${FONT.mono}`, accent);
    fillFittedText(ctx, netValue, rect.x + rect.w - 24, ry + 28, rect.w * 0.3, `500 20px ${FONT.mono}`, accent, 'right');
  }

  const foot = { x: rect.x + 20, y: rect.y + rect.h - 66, w: rect.w - 40, h: 46 };
  panelBox(ctx, foot, PAL.ink, PAL.ink, 1);
  fillFittedText(ctx, verdict, foot.x + 16, foot.y + 23, foot.w * (cta ? 0.45 : 0.9), `800 28px ${FONT.display}`, PAL.ivory);
  if (cta) {
    fillFittedText(ctx, cta, foot.x + foot.w - 16, foot.y + 23, foot.w * 0.5, `500 16px ${FONT.mono}`, PAL.signal, 'right');
  }
}

// 05. KINETIC WORD TOWER (Sheet 4 #05)
export function wordTower(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const ink = light ? PAL.paperText : PAL.ivory;
  const accent = light ? PAL.burnt : PAL.signal;
  const rawLines = data.lines ?? data.items;
  const lines = Array.isArray(rawLines) && rawLines.length > 0
    ? rawLines.map((item, i) => {
        if (typeof item === 'string') {
          const tier = i === rawLines.length - 1 ? 'xl' : (i === rawLines.length - 2 ? 'lg' : (i === 0 ? 'sm' : 'md'));
          return { text: item, tier };
        }
        return { text: String(item?.text ?? item?.label ?? ''), tier: item?.tier || 'md' };
      })
    : [
        { text: 'YOU', tier: 'sm' },
        { text: 'STAYED FOR', tier: 'md' },
        { text: 'TIME ALREADY', tier: 'lg' },
        { text: 'GONE.', tier: 'xl' },
      ];

  ctx.recordEchoWidget?.('wordTower');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);
  const step = (rect.h - 44) / lines.length;
  lines.forEach((line, i) => {
    const show = clamp01(p * lines.length - i * 0.55);
    if (show <= 0.02) return;
    const ly = rect.y + 34 + i * step;
    const isXl = line.tier === 'xl';
    const font = line.tier === 'xl' ? `900 72px ${FONT.display}`
      : line.tier === 'lg' ? `800 42px ${FONT.display}`
        : line.tier === 'md' ? `600 28px ${FONT.reading}`
          : `500 20px ${FONT.reading}`;
    const col = isXl ? accent : line.tier === 'lg' ? ink : muted;
    fillFittedText(ctx, line.text.toUpperCase(), rect.x + 28, ly, rect.w - 56, font, col);
  });
}

// 06. DUAL-AXIS DECISION QUADRANT (Sheet 4 #06)
function parseQuadrantCell(raw, defaultActive = false) {
  if (raw && typeof raw === 'object') {
    return {
      tag: String(raw.tag ?? raw.label ?? ''),
      title: String(raw.title ?? raw.text ?? raw.value ?? ''),
      active: raw.active ?? defaultActive,
    };
  }
  const str = String(raw ?? '');
  const colon = str.indexOf(':');
  if (colon > 0 && colon < str.length - 1) {
    return {
      tag: str.slice(0, colon).trim(),
      title: str.slice(colon + 1).trim(),
      active: defaultActive,
    };
  }
  return { tag: '', title: str, active: defaultActive };
}

export function decisionQuadrant(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = easeMaskReveal(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const cellBg = light ? PAL.ivory : PAL.ink;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;
  const tl = data.topLeft ?? data.tl;
  const tr = data.topRight ?? data.tr;
  const bl = data.bottomLeft ?? data.bl;
  const br = data.bottomRight ?? data.br;
  const hasQuadAliases = tl != null || tr != null || bl != null || br != null;
  const rawCells = data.cells ?? data.items;
  let cells;
  if (Array.isArray(rawCells) && rawCells.length > 0) {
    cells = rawCells.map((c, idx) => parseQuadrantCell(c, idx === 3));
  } else if (hasQuadAliases) {
    cells = [
      parseQuadrantCell(tl ?? '', false),
      parseQuadrantCell(tr ?? '', false),
      parseQuadrantCell(bl ?? '', false),
      parseQuadrantCell(br ?? '', true),
    ];
  } else {
    cells = [
      { tag: 'LOW EFFORT / HIGH RETURN', title: 'Ease' },
      { tag: 'HIGH EFFORT / HIGH RETURN', title: 'Mutual Growth' },
      { tag: 'LOW EFFORT / LOW RETURN', title: 'Indifference' },
      { tag: 'YOU ARE HERE (92%, 14%)', title: 'SUNK COST ZONE', active: true },
    ];
  }

  ctx.recordEchoWidget?.('decisionQuadrant');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);
  const topOffset = data.title ? 46 : 22;
  if (data.title) {
    fillFittedText(ctx, String(data.title).toUpperCase(), rect.x + 22, rect.y + 24, rect.w - 44, `500 17px ${FONT.mono}`, muted);
  }
  const gap = 10;
  const cw = (rect.w - 44 - gap) / 2;
  const ch = (rect.h - topOffset - 22 - gap) / 2;
  cells.slice(0, 4).forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cr = { x: rect.x + 22 + col * (cw + gap), y: rect.y + topOffset + row * (ch + gap), w: cw, h: ch };
    const isAct = Boolean(c.active) && p > 0.3;
    panelBox(ctx, cr, isAct ? accent : cellBg, isAct ? accent : border, 2);
    if (c.tag) {
      fillFittedText(ctx, c.tag, cr.x + 14, cr.y + 22, cw - 28, `500 15px ${FONT.mono}`, isAct ? PAL.onSignal : muted);
    }
    fillFittedText(ctx, c.title, cr.x + 14, cr.y + ch - 26, cw - 28, isAct ? `800 30px ${FONT.display}` : `500 22px ${FONT.reading}`, isAct ? PAL.onSignal : muted);
  });
}

// 07. SPLIT-FLAP MECHANICAL COUNTER (Sheet 4 #07)
export function splitFlapCounter(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const light = data.light ?? false;
  const p = clamp01(progress);
  const bg = light ? PAL.paper : PAL.matte;
  const border = light ? PAL.ruleLight : PAL.ruleDark;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  const accent = light ? PAL.burnt : PAL.signal;

  ctx.recordEchoWidget?.('splitFlapCounter');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, bg, border, 2);

  const singleAlias = data.value != null && data.leftTarget == null && data.rightTarget == null &&
    data.leftLabel == null && data.rightLabel == null && data.leftFrom == null;
  if (singleAlias) {
    const label = String(data.label ?? data.title ?? 'COUNTER').toUpperCase();
    const valStr = String(data.value).toUpperCase().trim() || '0';
    const chars = Array.from(valStr.replace(/\s+/g, '')).slice(0, 8);
    const tiles = chars.length > 0 ? chars : ['0'];
    const usableW = rect.w - 44;
    const tileGap = 10;
    const tw = Math.min(110, (usableW - tileGap * (tiles.length - 1)) / tiles.length);
    const bankW = tiles.length * tw + (tiles.length - 1) * tileGap;
    const bx = rect.x + (rect.w - bankW) * 0.5;
    const th = Math.max(72, rect.h - 114);
    fillFittedText(ctx, label, rect.x + 22, rect.y + 28, usableW, `500 17px ${FONT.mono}`, accent);
    for (let i = 0; i < tiles.length; i++) {
      const tr = { x: bx + i * (tw + tileGap), y: rect.y + 52, w: tw, h: th };
      panelBox(ctx, tr, PAL.ink, accent, 2);
      drawRule(ctx, tr.x + 2, tr.y + tr.h * 0.5, tr.x + tr.w - 2, tr.y + tr.h * 0.5, false, 2);
      fillFittedText(ctx, tiles[i], tr.x + tw * 0.5, tr.y + tr.h * 0.5 + 2, tw - 10, `900 56px ${FONT.display}`, accent, 'center');
    }
    const note = data.sub ?? data.note ?? '';
    if (note) {
      fillFittedText(ctx, note, rect.x + 22, rect.y + rect.h - 24, rect.w - 44, `500 19px ${FONT.reading}`, muted);
    }
    return;
  }

  const leftVal = Math.round((data.leftFrom ?? 0) + ((data.leftTarget ?? 540) - (data.leftFrom ?? 0)) * p);
  const rightVal = data.rightTarget ?? 0;
  const leftStr = data.leftValue != null ? String(data.leftValue).padStart(3, '0').slice(-3) : String(leftVal).padStart(3, '0').slice(-3);
  const rightStr = data.rightValue != null ? String(data.rightValue).padStart(3, '0').slice(-3) : String(rightVal).padStart(3, '0').slice(-3);

  const halfW = (rect.w - 64) / 2;

  const drawBank = (bx, label, str, darkTile) => {
    fillFittedText(ctx, label.toUpperCase(), bx, rect.y + 28, halfW, `500 17px ${FONT.mono}`, darkTile ? accent : muted);
    const tileGap = 8;
    const tw = (halfW - tileGap * 2) / 3;
    const th = Math.max(72, rect.h - 114);
    for (let i = 0; i < 3; i++) {
      const tr = { x: bx + i * (tw + tileGap), y: rect.y + 52, w: tw, h: th };
      panelBox(ctx, tr, darkTile ? PAL.ink : PAL.paper, darkTile ? accent : PAL.ruleLight, 2);
      // Mechanical center hinge line
      drawRule(ctx, tr.x + 2, tr.y + tr.h * 0.5, tr.x + tr.w - 2, tr.y + tr.h * 0.5, !darkTile, 2);
      fillFittedText(ctx, str[i], tr.x + tw * 0.5, tr.y + tr.h * 0.5 + 2, tw - 10, `900 56px ${FONT.display}`, darkTile ? accent : PAL.paperText, 'center');
    }
  };

  drawBank(rect.x + 22, data.leftLabel || 'DAYS WAITED', leftStr, false);
  drawBank(rect.x + 42 + halfW, data.rightLabel || 'PATTERNS CHANGED', rightStr, true);
  fillFittedText(ctx, data.note ?? data.sub ?? 'Time passes. Unchanged behavior stays unchanged.', rect.x + 22, rect.y + rect.h - 24, rect.w - 44, `500 19px ${FONT.reading}`, muted);
}

// 08. MARGIN ANNOTATION RAIL (Sheet 4 #08)
export function annotationRail(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const quoteW = rect.w * (8 / 12);
  const railW = rect.w - quoteW;
  const qRect = { x: rect.x, y: rect.y, w: quoteW, h: rect.h };
  const rRect = { x: rect.x + quoteW, y: rect.y, w: railW, h: rect.h };

  ctx.recordEchoWidget?.('annotationRail');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, qRect, PAL.paper, PAL.ruleLight, 2);
  fillFittedText(ctx, data.quote ?? data.text ?? data.body ?? '“We’ve been through too much to quit now.”', qRect.x + 28, qRect.y + qRect.h * 0.5, quoteW - 56, `600 32px ${FONT.reading}`, PAL.paperText);

  panelBox(ctx, rRect, PAL.matte, PAL.paperText, 2);
  fillFittedText(ctx, String(data.railTag ?? data.tag ?? 'ECHO NOTE').toUpperCase(), rRect.x + 20, rRect.y + 32, railW - 40, `500 17px ${FONT.mono}`, PAL.signal);
  fillFittedText(ctx, String(data.railTitle ?? data.title ?? 'HISTORY ≠ FUTURE').toUpperCase(), rRect.x + 20, rRect.y + rRect.h - 44, railW - 40, `800 32px ${FONT.display}`, PAL.ivory);
}

// 09. BRUTALIST STAMP OVERLAY (Sheet 4 #09)
export function stampOverlay(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const p = easeMaskReveal(progress);
  const line1 = String(data.line1 ?? data.title ?? data.label ?? 'STOP PAYING').toUpperCase();
  const line2 = String(data.line2 ?? data.sub ?? data.verdict ?? 'FOR A BAD BET.').toUpperCase();
  ctx.recordEchoWidget?.('stampOverlay');
  ctx.recordEchoPanel?.(rect);
  panelBox(ctx, rect, PAL.ink, PAL.ruleDark, 2);

  const b1 = { x: rect.x + 28, y: rect.y + rect.h * 0.22, w: Math.min(rect.w - 96, 360), h: 58 };
  const b2 = { x: rect.x + 76, y: rect.y + rect.h * 0.55, w: Math.min(rect.w - 104, 420), h: 58 };

  if (p > 0.08) {
    panelBox(ctx, b1, PAL.paper, PAL.paper, 1);
    fillFittedText(ctx, line1, b1.x + 18, b1.y + 29, b1.w - 36, `800 34px ${FONT.display}`, PAL.paperText);
  }
  if (p > 0.45) {
    panelBox(ctx, b2, PAL.signal, PAL.signal, 1);
    fillFittedText(ctx, line2, b2.x + 18, b2.y + 29, b2.w - 36, `800 34px ${FONT.display}`, PAL.onSignal);
  }
}

// 10. MIRROR SEQUENCE 3-BEAT STAIRCASE (Sheet 4 #10)
export function mirrorStaircase(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const p = clamp01(progress);
  const rawBeats = data.beats ?? data.items ?? data.steps;
  const beats = Array.isArray(rawBeats) && rawBeats.length > 0
    ? rawBeats.map((b, i) => (typeof b === 'string'
      ? { tag: `BEAT 0${i + 1}`, text: b, mirror: i === rawBeats.length - 1 }
      : { tag: String(b?.tag ?? `BEAT 0${i + 1}`), text: String(b?.text ?? b?.label ?? ''), mirror: Boolean(b?.mirror) }))
    : [
        { tag: 'BEAT 01', text: 'You counted the months.' },
        { tag: 'BEAT 02', text: 'You ignored the trend.' },
        { tag: 'BEAT 03 // MIRROR', text: 'You’re protecting a past version of them.', mirror: true },
      ];
  ctx.recordEchoWidget?.('mirrorStaircase');
  const gap = 14;
  const colW = (rect.w - gap * 2) / 3;
  beats.slice(0, 3).forEach((b, i) => {
    const show = p >= i * 0.3;
    if (!show) return;
    const h = rect.h * (0.72 + i * 0.14);
    const bx = rect.x + i * (colW + gap);
    const by = rect.y + (rect.h - h);
    const cr = { x: bx, y: by, w: colW, h };
    ctx.recordEchoPanel?.(cr);
    if (b.mirror) {
      drawOffsetPlate(ctx, cr.x, cr.y, cr.w, cr.h, PAL.ink, PAL.signal, PAL.signal, 6);
    } else {
      panelBox(ctx, cr, PAL.matte, PAL.ruleDark, 2);
    }
    fillFittedText(ctx, b.tag.toUpperCase(), cr.x + 20, cr.y + 28, colW - 40, `500 17px ${FONT.mono}`, b.mirror ? PAL.signal : PAL.mutedDark);
    fillFittedText(ctx, b.text, cr.x + 20, cr.y + h * 0.62, colW - 40, b.mirror ? `800 32px ${FONT.display}` : `600 24px ${FONT.reading}`, PAL.ivory);
  });
}
