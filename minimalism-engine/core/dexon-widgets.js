// DEXON Stitch Sheets 02 & 03 — Editorial Evidence, Benchmark, Diff & Workflow Widgets
import { FONT, PAL, accentColor, fitText } from './draw.js';
import { smoothstep } from './math.js';
import { trackedArtifactTransfer } from './evidence_widgets.js';
import { SNAP_EASE, orthogonalSignalRoute } from './dexon-motion.js';
export { drawScreenshot as repoInspection } from './screenshots.js';

const INSET = 32;
const display = (size) => `800 ${size}px ${FONT.display}`;
const mono = (size) => `700 ${size}px ${FONT.mono}`;

function fill(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function keyline(ctx, x, y, w, h, color = PAL.evidenceInk, lw = 2) {
  if (w <= lw * 2 || h <= lw * 2) return;
  fill(ctx, x, y, w, lw, color);
  fill(ctx, x, y + h - lw, w, lw, color);
  fill(ctx, x, y, lw, h, color);
  fill(ctx, x + w - lw, y, lw, h, color);
}

function strip(ctx, text, x, y, w, color, progress = 1) {
  // Always back the full label from frame 0. Give light beige strips a 2px dark edge on white.
  fill(ctx, x, y, w, 58, PAL.evidenceSurface);
  const fillW = w * smoothstep(progress);
  const isVermilion = color === PAL.vermilion;
  const isDarkFill = color === PAL.cobalt || color === PAL.evidenceInk;
  if (fillW > 0.5) {
    if (isVermilion) {
      fill(ctx, x, y, fillW, 58, PAL.evidenceSurface);
      keyline(ctx, x, y, fillW, 58, PAL.vermilion, 2);
      fill(ctx, x + 16, y + 23, 12, 12, PAL.vermilion);
    } else {
      fill(ctx, x, y, fillW, 58, color);
      if (color === PAL.accent || color === PAL.amber || color === PAL.beige) {
        keyline(ctx, x, y, fillW, 58, PAL.evidenceInk, 2);
      }
    }
  }
  const textX = isVermilion ? x + 38 : x + 16;
  const textColor = isDarkFill && fillW > w * 0.5 ? PAL.white : PAL.evidenceInk;
  fitText(ctx, text, textX, y + 37, w - (textX - x) - 16, mono(29), textColor);
}

function provenance(ctx, source, x, y, w, color = PAL.evidenceInk) {
  fitText(ctx, source, x, y, w, mono(26), color);
}

// Sheet 03 / 05: Release Brief — supports legacy { detail } and Stitch { version, capability, status, statuses }.
export function releaseBrief(ctx, { x, y, w }, { source, title, detail, version, capability, status, statuses, tone = 'beige', progress = 0 }) {
  const inner = w - INSET * 2;
  const h = capability ? 256 : 232;
  fill(ctx, x, y, w, h, PAL.evidenceSurface);
  provenance(ctx, source, x + INSET, y + 50, version ? inner * 0.65 : inner);
  if (version) {
    const vw = 210;
    fill(ctx, x + w - INSET - vw, y + 24, vw, 38, PAL.evidenceInk);
    fitText(ctx, version, x + w - INSET - vw / 2, y + 44, vw - 18, mono(20), PAL.white, 'center', 'middle');
  }
  fitText(ctx, title, x + INSET, y + 118, inner, display(53), PAL.evidenceInk);
  if (capability) {
    fill(ctx, x + INSET, y + 138, inner, 2, PAL.evidenceInk);
    fitText(ctx, 'CHANGED CAPABILITY', x + INSET, y + 178, inner * 0.45, mono(19), PAL.border);
    fitText(ctx, capability, x + w - INSET, y + 178, inner * 0.55, display(26), PAL.evidenceInk, 'right');
    fitText(ctx, 'ACCESS STATUS', x + INSET, y + 226, inner * 0.4, mono(19), PAL.border);
    const list = Array.isArray(statuses) && statuses.length ? statuses : ['SHIPPED', 'PREVIEW', 'INVITE ONLY'];
    const active = String(status || '').toUpperCase();
    let rx = x + w - INSET;
    for (const label of [...list].reverse()) {
      ctx.font = mono(18);
      const bw = Math.ceil(ctx.measureText(label).width) + 26;
      const isActive = label.toUpperCase() === active;
      const bx = rx - bw;
      if (isActive) {
        const isGated = /INVITE|GATED|LIMITED/.test(active);
        fill(ctx, bx, y + 202, bw, 36, isGated ? PAL.evidenceSurface : PAL.cobalt);
        if (isGated) keyline(ctx, bx, y + 202, bw, 36, PAL.vermilion, 2);
        fitText(ctx, label, bx + bw / 2, y + 221, bw - 14, mono(18), isGated ? PAL.evidenceInk : PAL.white, 'center', 'middle');
      } else {
        fitText(ctx, label, bx + bw / 2, y + 221, bw - 14, mono(18), PAL.mid, 'center', 'middle');
      }
      rx = bx - 10;
    }
    return;
  }
  const color = tone === 'cobalt' ? PAL.cobalt : tone === 'vermilion' ? PAL.vermilion : PAL.accent;
  strip(ctx, detail, x + INSET, y + 148, inner, color, progress);
}

// Sheet 03 / 02: Horizontal Bar Comparison — supports optional 3rd reference bar & Stitch tone ('beige'|'cobalt'|'vermilion'|'bw').
export function benchmarkComparison(ctx, { x, y, w }, { unit, maximum, vendor, test, reference, caveat, tone = 'beige', progress = 0 }) {
  const rows = [test, vendor, ...(reference ? [reference] : [])];
  const values = rows.map(r => r.value);
  if (!Number.isFinite(maximum) || maximum <= 0 ||
      values.some(value => !Number.isFinite(value) || value < 0 || value > maximum)) {
    throw new Error('Benchmark results must fit on the same positive scale');
  }
  const inner = w - INSET * 2;
  const left = x + INSET;
  const by = y + (caveat ? 92 : 24);
  const totalH = (caveat ? 92 : 24) + 86 + rows.length * 102;
  const leaderColor = tone === 'bw' ? PAL.evidenceInk : accentColor(tone);
  fill(ctx, x, y, w, totalH, PAL.evidenceSurface);
  if (caveat) strip(ctx, `Different setup: ${caveat}`, left, y + 22, inner, PAL.vermilion);
  provenance(ctx, `0 to ${maximum} ${unit}`, left, by + 40, inner);
  rows.forEach((result, index) => {
    const row = by + 104 + index * 98;
    const value = `${result.value} ${unit}`;
    fitText(ctx, result.label, left, row, inner * 0.66, mono(27), PAL.evidenceInk);
    if (progress > 0) {
      fitText(ctx, value, left + inner, row, inner * 0.32, mono(27), index === 0 && tone === 'cobalt' ? PAL.cobalt : PAL.evidenceInk, 'right');
    }
    const p = SNAP_EASE(Math.max(0, Math.min(1, progress)));
    const length = inner * (result.value / maximum) * p;
    fill(ctx, left, row + 18, inner, 28, PAL.tint);
    if (index === 0) {
      fill(ctx, left, row + 18, length, 28, leaderColor);
      if (leaderColor === PAL.beige && length > 4) keyline(ctx, left, row + 18, length, 28, PAL.evidenceInk, 2);
    } else if (index === 1) {
      fill(ctx, left, row + 18, length, 28, PAL.evidenceInk);
    } else {
      fill(ctx, left, row + 18, length, 28, PAL.border);
    }
  });
}

// Sheet 02 / 04: Repo inspection & unified diff strip (Cobalt '+' / Vermilion '-' or B&W monochrome).
export function codeDiffStrip(ctx, { x, y, w }, { file = '', meta = '', license = '', commands = [], lines = [], tone = 'dual', progress = 1 }) {
  const inner = w - INSET * 2;
  const cmdH = commands.length * 42;
  const lineH = lines.length * 52;
  const h = 92 + cmdH + lineH + 24;
  fill(ctx, x, y, w, h, PAL.bg);
  keyline(ctx, x, y, w, h, PAL.border, 1);

  if (file) {
    ctx.font = mono(20);
    const bw = Math.min(inner * 0.55, ctx.measureText(file).width + 32);
    fill(ctx, x + w - INSET - bw, y + 20, bw, 38, PAL.evidenceSurface);
    fitText(ctx, file, x + w - INSET - bw / 2, y + 40, bw - 16, mono(20), PAL.evidenceInk, 'center', 'middle');
  }
  provenance(ctx, meta || 'REPO INSPECTION', x + INSET, y + 46, inner * 0.45, PAL.inkSoft);
  fill(ctx, x + INSET, y + 72, inner, 1, PAL.border);

  let cy = y + 106;
  for (const cmd of commands) {
    fitText(ctx, cmd, x + INSET, cy, inner * (license ? 0.72 : 1), mono(22), PAL.ink);
    cy += 42;
  }
  if (license && commands.length) {
    fitText(ctx, license, x + w - INSET, y + 106, inner * 0.25, mono(20), PAL.inkSoft, 'right');
  }
  const p = SNAP_EASE(Math.max(0, Math.min(1, progress)));
  for (const row of lines) {
    const kind = row.kind || 'ctx';
    fill(ctx, x + INSET, cy - 28, inner, 42, PAL.bgCard);
    if (p > 0.01 && (kind === 'add' || kind === 'del')) {
      const barCol = tone === 'bw' ? PAL.white : (kind === 'add' ? PAL.cobalt : PAL.vermilion);
      fill(ctx, x + INSET, cy - 28, 4, 42 * p, barCol);
    }
    const prefix = kind === 'add' ? '+ ' : kind === 'del' ? '- ' : '  ';
    fitText(ctx, prefix + (row.text || ''), x + INSET + 16, cy, inner - 28, mono(21), kind === 'ctx' ? PAL.inkSoft : PAL.ink);
    cy += 52;
  }
}

// Sheet 03 / 04: Workflow Trace — supports legacy vertical handoff AND Stitch 3-step horizontal linear trace.
export function workflowTrace(ctx, { x, y, w }, { artifact, command, result, review, steps, status = 'VERIFIED', progress = 0, reviewProgress = 0, tone = 'cobalt' }) {
  if (Array.isArray(steps) && steps.length >= 2) {
    const h = 236;
    fill(ctx, x, y, w, h, PAL.bg);
    keyline(ctx, x, y, w, h, PAL.border, 1);
    provenance(ctx, 'LINEAR WORKFLOW TRACE', x + INSET, y + 46, w * 0.55, PAL.inkSoft);
    // Status chips (VERIFIED / GATED / FAILED) top-right.
    const chips = ['VERIFIED', 'GATED', 'FAILED'];
    let rx = x + w - INSET;
    for (const label of [...chips].reverse()) {
      ctx.font = mono(18);
      const cw = Math.ceil(ctx.measureText(label).width) + 24;
      const bx = rx - cw;
      const isAct = label === String(status).toUpperCase();
      const fillCol = isAct ? (label === 'VERIFIED' ? PAL.cobalt : PAL.bg) : PAL.bg;
      const bdrCol = isAct ? (label === 'VERIFIED' ? PAL.cobalt : PAL.vermilion) : PAL.border;
      fill(ctx, bx, y + 22, cw, 34, fillCol);
      keyline(ctx, bx, y + 22, cw, 34, bdrCol, isAct ? 2 : 1);
      fitText(ctx, label, bx + cw / 2, y + 40, cw - 12, mono(18), isAct ? PAL.white : PAL.inkSoft, 'center', 'middle');
      rx = bx - 8;
    }

    const n = steps.length;
    const gap = 48;
    const cardW = (w - INSET * 2 - gap * (n - 1)) / n;
    const cardY = y + 82;
    const cardH = 122;
    const k = Math.max(0, Math.min(1, progress));
    const perEdge = 1 / Math.max(1, n - 1);
    for (let i = 0; i < n - 1; i++) {
      const sx = x + INSET + cardW * (i + 1) + gap * i;
      const ex = sx + gap;
      const ep = Math.max(0, Math.min(1, (k - i * perEdge) / perEdge));
      orthogonalSignalRoute(ctx, [[sx, cardY + cardH / 2], [ex, cardY + cardH / 2]], ep, { lw: 2, tone: i === n - 2 && status !== 'VERIFIED' ? 'vermilion' : tone });
    }
    steps.forEach((step, i) => {
      const sx = x + INSET + (cardW + gap) * i;
      const arrived = k >= i * perEdge;
      const isLast = i === n - 1;
      const isMid = !isLast && i === n - 2;
      const bg = isLast && k >= 1 ? PAL.evidenceSurface : PAL.bg;
      const fg = isLast && k >= 1 ? PAL.evidenceInk : PAL.ink;
      const subFg = isLast && k >= 1 ? PAL.border : PAL.inkSoft;
      fill(ctx, sx, cardY, cardW, cardH, bg);
      keyline(ctx, sx, cardY, cardW, cardH, (isMid && arrived) ? accentColor(tone) : PAL.border, (isMid && arrived) ? 2 : 1);
      fitText(ctx, step.kicker || `0${i + 1}`, sx + 18, cardY + 36, cardW - 36, mono(18), isLast && k >= 1 ? accentColor(tone) : PAL.inkSoft);
      fitText(ctx, step.title, sx + 18, cardY + 72, cardW - 36, display(28), fg);
      if (step.detail) fitText(ctx, step.detail, sx + 18, cardY + 102, cardW - 36, mono(17), subFg);
    });
    return;
  }

  const from = { x, y: y + 44, w, h: 94 };
  const to = { ...from, y: y + 210 };
  provenance(ctx, 'Input', x, y, w, PAL.ink);
  fill(ctx, x, y + 141, 5, 66, PAL.border);
  fitText(ctx, command, x + 20, y + 181, w - 20, mono(29));
  trackedArtifactTransfer(ctx, from, to, smoothstep(progress), (c, card, arrival) => {
    fill(c, card.x, card.y, card.w, card.h, PAL.evidenceSurface);
    fitText(c, artifact, card.x + INSET, card.y + 39, card.w - 2 * INSET, mono(28), PAL.evidenceInk);
    if (arrival === 1) fitText(c, result, card.x + INSET, card.y + 75, card.w - 2 * INSET, display(32), PAL.evidenceInk);
  });
  if (review && reviewProgress > 0) {
    strip(ctx, `Check: ${review}`, x, y + 320, w, PAL.amber, reviewProgress);
  }
}

// Sheet 03 / 03: Before & After Split Plate — highlight edge on changed half only, optional sub-labels & delta.
export function beforeAfter(ctx, { x, y, w }, { before, after, beforeSub = '', afterSub = '', delta = '', tone = 'beige', progress = 0 }) {
  const gutter = 20;
  const col = (w - gutter) / 2;
  const h = beforeSub || afterSub ? 228 : 198;
  const hl = tone === 'bw' ? PAL.evidenceInk : accentColor(tone);
  for (const [index, value] of [before, after].entries()) {
    const left = x + (col + gutter) * index;
    const p = index ? smoothstep(progress) : 1;
    fill(ctx, left, y, col, h, PAL.evidenceSurface);
    if (index && p > 0) {
      if (tone === 'cobalt' || tone === 'vermilion') {
        keyline(ctx, left, y, col, h, hl, 2);
      } else {
        const hw = (col - INSET * 2) * p;
        fill(ctx, left + INSET, y + 78, hw, 77, hl);
        keyline(ctx, left + INSET, y + 78, hw, 77, PAL.evidenceInk, 2);
      }
    }
    provenance(ctx, index ? 'After' : 'Before', left + INSET, y + 51, col - INSET * 2, index && tone === 'cobalt' ? PAL.cobalt : PAL.evidenceInk);
    if (!index || p > 0) {
      const valColor = index && hl === PAL.evidenceInk && tone !== 'cobalt' && tone !== 'vermilion' ? PAL.white : PAL.evidenceInk;
      fitText(ctx, value, left + INSET + 8, y + 126, col - INSET * 2 - 16, mono(31), valColor);
      const sub = index ? afterSub : beforeSub;
      if (sub) fitText(ctx, sub, left + INSET + 8, y + 188, col - INSET * 2 - 16, mono(22), PAL.border);
    }
  }
  if (delta) {
    fill(ctx, x, y + h + 16, w, 1, PAL.border);
    fitText(ctx, 'HIGHLIGHT EDGE ON CHANGED HALF ONLY', x, y + h + 44, w * 0.65, mono(18), PAL.inkSoft);
    fitText(ctx, delta, x + w, y + h + 44, w * 0.35, mono(20), PAL.ink, 'right');
  }
}

// Sheet 02 / 05: Source & Verdict closing plate — full white backing from frame 0, optional Vermilion/Cobalt rule & date.
export function sourceVerdict(ctx, { x, y, w }, { source, verdict, caveat, date = '', tone = 'beige', progress = 0 }) {
  const p = smoothstep(progress);
  if (p <= 0) return;
  const ruleCol = tone === 'bw' ? PAL.evidenceInk : accentColor(tone);
  fill(ctx, x, y, w, 133, PAL.evidenceSurface);
  fill(ctx, x, y + 127, w * p, 6, ruleCol);
  provenance(ctx, source, x + INSET, y + 41, w - INSET * 2);
  fitText(ctx, verdict, x + INSET, y + 98, w - INSET * 2, display(48), PAL.evidenceInk);
  if (caveat) {
    strip(ctx, caveat, x, y + 149, w, tone === 'vermilion' ? PAL.vermilion : tone === 'cobalt' ? PAL.cobalt : PAL.amber, p);
    if (date) fitText(ctx, date, x + w - INSET, y + 186, 180, mono(20), PAL.evidenceInk, 'right');
  }
}
