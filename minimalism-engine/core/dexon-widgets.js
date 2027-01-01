// DEXON Stitch Sheets 02, 03 & Sheet A — Editorial Evidence, Benchmark, Diff & Workflow Widgets
import { FONT, PAL, accentColor, accentOn, fitText } from './draw.js';
import { clamp, lerp, smoothstep } from './math.js';
import { trackedArtifactTransfer } from './evidence_widgets.js';
import { SNAP_EASE, orthogonalSignalRoute, registrationTicks } from './dexon-motion.js';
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
    fitText(ctx, delta, x + w, y + h + 44, w * 0.65, mono(22), PAL.ink, 'right');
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

// ---------------------------------------------------------------------------
// Sheet A — 6 Evidence-First Widgets (Stitch Project 13631307084182798015)
// ---------------------------------------------------------------------------

// Sheet A / 01: Dual-Mode Screenshot Zoom & Word-Gap Highlight Frame.
// Smoothly zooms from fullCrop -> zoomCrop with corner '+' ticks, pinned 28px topbar,
// and pixel-exact highlight marks strictly behind/beneath cited words.
export function ssZoomFrame(ctx, asset, bounds, opts = {}) {
  const { x, y, w, h } = bounds;
  const fullCrop = opts.fullCrop ?? asset.crop;
  const zoomCrop = opts.zoomCrop ?? fullCrop;
  const p = SNAP_EASE(clamp(opts.progress ?? 0, 0, 1));
  const showTopBar = opts.topBar !== false;
  const topH = showTopBar ? (opts.topBarH ?? 28) : 0;
  const imgBox = { x, y: y + topH, w, h: Math.max(1, h - topH) };
  const highlights = Array.isArray(opts.highlights) ? opts.highlights : [];
  const zoomed = p > 0.25;

  const crop = {
    x: lerp(fullCrop.x, zoomCrop.x, p),
    y: lerp(fullCrop.y, zoomCrop.y, p),
    w: lerp(fullCrop.w, zoomCrop.w, p),
    h: lerp(fullCrop.h, zoomCrop.h, p),
  };
  const scale = Math.min(imgBox.w / crop.w, imgBox.h / crop.h);
  const drawW = crop.w * scale;
  const drawH = crop.h * scale;
  const left = imgBox.x + (imgBox.w - drawW) / 2;
  const top = imgBox.y + (imgBox.h - drawH) / 2;

  ctx.save();
  fill(ctx, x, y, w, h, opts.bg ?? PAL.evidenceSurface);

  // Image clip + pixel-exact word-gap highlight layer.
  ctx.save();
  ctx.beginPath();
  ctx.rect(imgBox.x, imgBox.y, imgBox.w, imgBox.h);
  ctx.clip();
  ctx.drawImage(asset.image, crop.x, crop.y, crop.w, crop.h, left, top, drawW, drawH);

  // Wide-state subtle rule outline around target zoom region before zoom locks in.
  if (zoomCrop !== fullCrop && p < 0.72) {
    const ox = left + (zoomCrop.x - crop.x) * scale;
    const oy = top + (zoomCrop.y - crop.y) * scale;
    const ow = zoomCrop.w * scale;
    const oh = zoomCrop.h * scale;
    ctx.save();
    ctx.globalAlpha = clamp(1 - p / 0.72, 0, 1);
    keyline(ctx, ox, oy, ow, oh, PAL.cobalt, 1.5);
    ctx.restore();
  }

  for (const hl of highlights) {
    const hp = SNAP_EASE(clamp(hl.p ?? (p > 0.35 ? (p - 0.35) / 0.65 : 0), 0, 1));
    if (hp <= 0.01) continue;
    const padX = hl.padX ?? 4;
    const padY = hl.padY ?? 2;
    const hx = left + (hl.x - crop.x) * scale - padX;
    const hy = top + (hl.y - crop.y) * scale - padY;
    const hw = (hl.w * scale + padX * 2) * hp;
    const hh = hl.h * scale + padY * 2;
    const hlCol = accentColor(hl.tone ?? 'cobalt');
    const mode = hl.mode ?? 'underline';

    if (mode === 'tint') {
      ctx.save();
      ctx.globalAlpha = hl.alpha ?? 0.24;
      fill(ctx, hx, hy, hw, hh, hlCol);
      ctx.restore();
      if (hl.tone === 'beige') {
        fill(ctx, hx, hy + hh - 2, hw, 2, PAL.evidenceInk);
      } else {
        fill(ctx, hx, hy + hh - 3, hw, 3, hlCol);
      }
    } else if (mode === 'box') {
      keyline(ctx, hx, hy, hw, hh, hlCol, 2);
    } else {
      // Default word-gap underline strictly beneath the text baseline (never covers letters).
      const uy = hy + hh + (hl.offsetY ?? 1);
      if (hl.tone === 'beige') {
        fill(ctx, hx, uy, hw, 6, PAL.evidenceInk);
        fill(ctx, hx, uy + 1, hw, 4, PAL.beige);
      } else {
        fill(ctx, hx, uy, hw, 5, hlCol);
      }
    }
  }
  ctx.restore();

  // Pinned top monospace source/date strip.
  if (showTopBar) {
    const barBg = zoomed ? (opts.zoomBarBg ?? PAL.cobalt) : (opts.wideBarBg ?? PAL.bg);
    fill(ctx, x, y, w, topH, barBg);
    fill(ctx, x, y + topH - 1, w, 1, zoomed ? barBg : PAL.border);
    const leftText = opts.source ?? (asset.url ? new URL(asset.url).hostname.toUpperCase() : '');
    const rightText = opts.date ?? opts.label ?? '';
    fitText(ctx, leftText, x + 12, y + topH / 2 + 1, w * 0.58, mono(13), PAL.white, 'left', 'middle');
    if (rightText) {
      fitText(ctx, rightText, x + w - 12, y + topH / 2 + 1, w * 0.38, mono(13), zoomed ? PAL.white : PAL.muted ?? PAL.inkSoft, 'right', 'middle');
    }
  }

  // Sharp 0px frame border (1px #504D48 wide / 2px #FFFFFF or custom zoom).
  const borderCol = opts.borderColor ?? (zoomed ? PAL.white : PAL.border);
  const borderW = opts.borderW ?? (zoomed ? 2 : 1);
  keyline(ctx, x, y, w, h, borderCol, borderW);

  // Corner 12x12px '+' registration ticks.
  if (opts.ticks !== false) {
    registrationTicks(ctx, bounds, { size: 12, lw: 1, color: opts.tickColor ?? PAL.cobalt });
  }
  ctx.restore();
}

// Sheet A / 02: Live Document Audit / CTRL+F Companion Strip (h: 64-84px, flush below SS).
export function docAuditStrip(ctx, bounds, opts = {}) {
  const { x, y, w, h = 72 } = bounds;
  const source = String(opts.source ?? 'PRIMARY');
  const query = opts.query ?? '';
  const hits = Number(opts.hits ?? 0);
  const isZero = hits <= 0;
  const hitLabel = opts.hitLabel ?? (isZero ? '0 HITS' : `${hits} ${hits === 1 ? 'HIT' : 'HITS'}`);
  const pages = opts.pages ?? (isZero ? 'OMITTED IN PRIMARY' : '');
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));
  const dark = Boolean(opts.dark);

  ctx.save();
  fill(ctx, x, y, w, h, dark ? PAL.bg : PAL.evidenceSurface);
  keyline(ctx, x, y, w, h, dark ? PAL.border : PAL.evidenceInk, 2);

  // Source tag (left)
  ctx.font = mono(18);
  const srcW = Math.min(w * 0.28, Math.ceil(ctx.measureText(source).width) + 28);
  const tagH = Math.min(h - 24, 38);
  const tagY = y + (h - tagH) / 2;
  const srcBg = isZero ? (dark ? PAL.bg : PAL.evidenceSurface) : (dark ? PAL.white : PAL.evidenceInk);
  const srcFg = isZero ? (dark ? PAL.white : PAL.evidenceInk) : (dark ? PAL.evidenceInk : PAL.white);
  fill(ctx, x + 18, tagY, srcW, tagH, srcBg);
  if (isZero) keyline(ctx, x + 18, tagY, srcW, tagH, dark ? PAL.white : PAL.evidenceInk, 2);
  fitText(ctx, source, x + 18 + srcW / 2, y + h / 2 + 1, srcW - 14, mono(18), srcFg, 'center', 'middle');

  // Hit badge (right, clipped sweep)
  ctx.font = mono(20);
  const badgeW = Math.min(w * 0.24, Math.ceil(ctx.measureText(hitLabel).width) + 32);
  const badgeH = Math.min(h - 22, 42);
  const badgeX = x + w - 18 - badgeW;
  const badgeY = y + (h - badgeH) / 2;

  if (p > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(badgeX, badgeY, badgeW * p, badgeH);
    ctx.clip();
    fill(ctx, badgeX, badgeY, badgeW, badgeH, isZero ? (dark ? PAL.bg : PAL.evidenceSurface) : PAL.cobalt);
    if (isZero) keyline(ctx, badgeX, badgeY, badgeW, badgeH, PAL.vermilion, 2);
    fitText(ctx, hitLabel, badgeX + badgeW / 2, y + h / 2 + 1, badgeW - 16, mono(20), isZero ? PAL.vermilion : PAL.white, 'center', 'middle');
    ctx.restore();
  }

  // Quoted search term
  const qx = x + 18 + srcW + 18;
  const pagesReserved = pages ? Math.min(w * 0.28, 220) : 0;
  const qMaxW = Math.max(40, badgeX - qx - pagesReserved - 16);
  fitText(ctx, query ? `\u201C${query}\u201D` : '', qx, y + h / 2 + 1, qMaxW, display(28), dark ? PAL.white : PAL.evidenceInk, 'left', 'middle');

  // Optional pages / omission note
  if (pages) {
    fitText(ctx, pages, badgeX - 18, y + h / 2 + 1, pagesReserved - 10, mono(16), isZero ? PAL.vermilion : (dark ? PAL.inkSoft : PAL.border), 'right', 'middle');
  }
  ctx.restore();
}

// Sheet A / 03: Version / Deadline Range Rail (h: 110-130px, 10x10px square markers, 0 curves).
export function versionRail(ctx, bounds, opts = {}) {
  const { x, y, w, h = 124 } = bounds;
  const dark = Boolean(opts.dark);
  const title = opts.title ?? '';
  const status = opts.status ?? '';
  const statusTone = opts.statusTone ?? 'vermilion';
  const nodes = Array.isArray(opts.nodes) ? opts.nodes : [];
  const range = opts.range ?? null;
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));
  const fg = dark ? PAL.white : PAL.evidenceInk;
  const baseLine = dark ? PAL.border : PAL.inkSoft;

  ctx.save();
  fill(ctx, x, y, w, h, dark ? PAL.bg : PAL.evidenceSurface);
  keyline(ctx, x, y, w, h, dark ? PAL.border : PAL.evidenceInk, 2);

  // Header metadata row
  if (title) fitText(ctx, title, x + 22, y + 26, w * 0.62, mono(15), dark ? PAL.beige : PAL.evidenceInk, 'left', 'middle');
  if (status) fitText(ctx, status, x + w - 22, y + 26, w * 0.34, mono(15), accentOn(statusTone, dark ? 'dark' : 'white'), 'right', 'middle');

  // Base horizontal rail
  const rx = x + 36;
  const rw = Math.max(40, w - 72);
  const ry = y + Math.round(h * 0.56);
  fill(ctx, rx, ry - 1, rw, 2, baseLine);

  // Affected / deadline range bracket
  if (range && p > 0.01) {
    const s = clamp(range.start ?? 0, 0, 1);
    const e = clamp(range.end ?? 1, s, 1);
    const rh = range.height ?? (range.tone === 'beige' ? 4 : 8);
    const segX = rx + rw * s;
    const segW = rw * (e - s) * p;
    fill(ctx, segX, ry - rh / 2, segW, rh, accentColor(range.tone ?? 'vermilion'));
  }

  // Square markers + 2x14px vertical stems + labels
  for (const node of nodes) {
    const pos = clamp(node.pos ?? 0, 0, 1);
    const nx = rx + rw * pos;
    const col = node.tone ? accentOn(node.tone, dark ? 'dark' : 'white') : fg;
    const showCol = dark && node.tone === 'ink' ? PAL.white : col;
    fill(ctx, nx - 5, ry - 5, 10, 10, showCol);
    fill(ctx, nx - 1, ry + 5, 2, 14, showCol);
    const align = pos <= 0.08 ? 'left' : pos >= 0.92 ? 'right' : 'center';
    const lx = align === 'left' ? nx - 5 : align === 'right' ? nx + 5 : nx;
    fitText(ctx, node.label ?? '', lx, ry + 34, Math.max(120, rw / Math.max(1.5, nodes.length)), mono(15), showCol, align, 'middle');
  }
  ctx.restore();
}

// Sheet A / 04: Surgical Status Stamp Overlay (h: 36px, 2px keyline, 0deg or -4deg max).
export function evidenceStamp(ctx, pos, opts = {}) {
  const { x, y } = pos;
  const label = String(opts.label ?? 'UNVERIFIED').toUpperCase();
  const tone = String(opts.tone ?? 'unverified').toLowerCase();
  const angleDeg = clamp(opts.angle ?? 0, -4, 4);
  const anchor = opts.anchor ?? 'left';
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));
  if (p <= 0.01) return { x, y, w: 0, h: 0 };

  const isUnverified = /\b(unverified|beige|pending|draft|neutral|caution)\b/.test(tone);
  const isRisk = !isUnverified && /\b(disputed|removed|wiped|vermilion|gated|denied|revoked|deprecated|error|failed|out|blocked)\b/.test(tone);
  const isVerified = !isUnverified && !isRisk && /\b(verified|patched|cobalt|live|approved|safe|confirmed)\b/.test(tone);
  const h = opts.h ?? 36;
  const padX = 14;
  const dotW = isRisk ? 14 : 0;

  ctx.save();
  ctx.font = mono(opts.size ?? 16);
  const w = Math.ceil(ctx.measureText(label).width) + padX * 2 + dotW;
  const ox = anchor === 'right' ? x - w : anchor === 'center' ? x - w / 2 : x;
  const oy = opts.vAnchor === 'bottom' ? y - h : opts.vAnchor === 'middle' ? y - h / 2 : y;

  const bg = isVerified ? PAL.cobalt : isRisk ? PAL.evidenceSurface : PAL.beige;
  const fg = isVerified ? PAL.white : isRisk ? PAL.vermilionTextWhite : PAL.evidenceInk;
  const borderCol = isRisk ? PAL.vermilion : PAL.evidenceInk;

  ctx.translate(ox + w / 2, oy + h / 2);
  if (angleDeg !== 0) ctx.rotate((angleDeg * Math.PI) / 180);
  // Clipped horizontal reveal keeps stamp razor sharp with zero ghosting.
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w * p, h);
  ctx.clip();

  fill(ctx, -w / 2, -h / 2, w, h, bg);
  keyline(ctx, -w / 2, -h / 2, w, h, borderCol, 2);
  if (isRisk) {
    fill(ctx, -w / 2 + padX, -3, 6, 6, PAL.vermilion);
  }
  fitText(ctx, label, -w / 2 + padX + dotW, 1, w - padX * 2 - dotW, mono(opts.size ?? 16), fg, 'left', 'middle');
  ctx.restore();
  return { x: ox, y: oy, w, h };
}

function wrapQuoteLines(ctx, text, maxW, fontSpec) {
  ctx.save();
  ctx.font = fontSpec;
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(next).width > maxW) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines;
}

// Sheet A / 05: Editorial Pull-Quote Strip (left 4px accent, zero avatars/social chrome).
export function pressQuoteCard(ctx, bounds, opts = {}) {
  const { x, y, w } = bounds;
  const surface = String(opts.surface ?? 'dark').toLowerCase();
  const dark = surface === 'dark';
  const beige = surface === 'beige';
  const bg = dark ? PAL.bg : beige ? PAL.beige : PAL.evidenceSurface;
  const fg = dark ? PAL.white : PAL.evidenceInk;
  const metaCol = dark ? PAL.beige : beige ? PAL.evidenceInk : PAL.border;
  const borderCol = dark ? PAL.border : beige ? PAL.evidenceInk : PAL.inkSoft;
  const accentCol = accentColor(opts.tone ?? (dark ? 'cobalt' : beige ? 'vermilion' : 'bw'));
  const quoteFont = `600 ${opts.size ?? 24}px ${FONT.display}`;
  const lineH = Math.round((opts.size ?? 24) * 1.42);
  const padL = 26;
  const padR = 22;
  const padT = 20;
  const padB = 20;
  const innerW = Math.max(40, w - padL - padR);
  const lines = wrapQuoteLines(ctx, opts.quote ?? '', innerW, quoteFont);
  const h = opts.h ?? (padT + 26 + lines.length * lineH + padB);
  const highlight = String(opts.highlight ?? '').trim();
  const hlTone = opts.highlightTone ?? (beige ? 'vermilion' : dark ? 'cobalt' : 'beige');
  const hlBg = hlTone === 'vermilion' ? PAL.vermilion : hlTone === 'cobalt' ? PAL.cobalt : PAL.beige;
  const hlFg = hlTone === 'beige' ? PAL.evidenceInk : PAL.white;
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));

  // Locate optional multi-line highlight word span [startWord, endWord].
  const allWords = String(opts.quote ?? '').split(/\s+/).filter(Boolean);
  const hlWords = highlight ? highlight.split(/\s+/).filter(Boolean) : [];
  let hlStart = -1;
  let hlEnd = -1;
  if (hlWords.length) {
    const clean = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
    const target = hlWords.map(clean);
    for (let i = 0; i <= allWords.length - target.length; i++) {
      if (target.every((tok, j) => clean(allWords[i + j]) === tok)) {
        hlStart = i;
        hlEnd = i + target.length - 1;
        break;
      }
    }
  }

  ctx.save();
  fill(ctx, x, y, w, h, bg);
  keyline(ctx, x, y, w, h, borderCol, beige ? 2 : 1);
  fill(ctx, x, y, 4, h * p, accentCol);

  if (opts.meta) {
    fitText(ctx, String(opts.meta).toUpperCase(), x + padL, y + padT + 6, innerW, mono(14), metaCol, 'left', 'middle');
  }

  ctx.font = quoteFont;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let ly = y + padT + 38;
  let wordIdx = 0;
  for (const row of lines) {
    const rowWords = row.split(/\s+/).filter(Boolean);
    const spaceW = ctx.measureText(' ').width;
    let cx = x + padL;
    rowWords.forEach((word, wi) => {
      const idx = wordIdx + wi;
      const inHl = hlStart >= 0 && idx >= hlStart && idx <= hlEnd;
      const ww = ctx.measureText(word).width;
      const nextInHl = hlStart >= 0 && idx + 1 <= hlEnd && wi < rowWords.length - 1;
      if (inHl) {
        const bgW = ww + (nextInHl ? spaceW : 0) + 4;
        fill(ctx, cx - 2, ly - lineH * 0.42, bgW, lineH * 0.84, hlBg);
        if (hlTone === 'beige') {
          fill(ctx, cx - 2, ly - lineH * 0.42, bgW, 2, PAL.evidenceInk);
          fill(ctx, cx - 2, ly + lineH * 0.42 - 2, bgW, 2, PAL.evidenceInk);
        }
        ctx.fillStyle = hlFg;
      } else {
        ctx.fillStyle = fg;
      }
      ctx.fillText(word, cx, ly);
      cx += ww + spaceW;
    });
    wordIdx += rowWords.length;
    ly += lineH;
  }
  ctx.restore();
  return h;
}

// Sheet A / 06: Rule Threshold / Eligibility Gate (binary cutoff bar, NOT a benchmark chart).
export function thresholdGate(ctx, bounds, opts = {}) {
  const { x, y, w } = bounds;
  const h = opts.h ?? 138;
  const dark = Boolean(opts.dark);
  const cutoff = clamp(opts.cutoff ?? 0.75, 0.08, 0.92);
  const actual = clamp(opts.actual ?? 1, 0, 1);
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));
  const curVal = actual * p;
  const over = actual > cutoff;
  const isPass = opts.pass !== undefined ? Boolean(opts.pass) : !over;
  const statusCol = isPass
    ? (dark ? PAL.cobaltTextDark : PAL.cobalt)
    : (dark ? PAL.vermilionTextDark : PAL.vermilionTextWhite);
  const fg = dark ? PAL.white : PAL.evidenceInk;

  ctx.save();
  fill(ctx, x, y, w, h, dark ? PAL.bg : PAL.evidenceSurface);
  keyline(ctx, x, y, w, h, dark ? PAL.border : PAL.evidenceInk, 2);

  // Header line
  if (opts.title) fitText(ctx, String(opts.title).toUpperCase(), x + 24, y + 26, w * 0.62, mono(15), dark ? PAL.beige : PAL.evidenceInk, 'left', 'middle');
  if (opts.status) fitText(ctx, String(opts.status).toUpperCase(), x + w - 24, y + 26, w * 0.34, mono(15), statusCol, 'right', 'middle');

  // Track (h: 28px, 2px keyline)
  const tx = x + 24;
  const tw = Math.max(60, w - 48);
  const ty = y + 66;
  const th = 28;
  const cutX = tx + tw * cutoff;

  // Cutoff label above vertical line
  if (opts.cutoffLabel) {
    const cAlign = cutoff < 0.16 ? 'left' : cutoff > 0.84 ? 'right' : 'center';
    fitText(ctx, opts.cutoffLabel, cutX, ty - 18, tw * 0.52, mono(13), fg, cAlign, 'middle');
  }

  // Zones
  fill(ctx, tx, ty, tw * cutoff, th, PAL.cobalt);
  fill(ctx, cutX, ty, tw * (1 - cutoff), th, PAL.vermilion);
  keyline(ctx, tx, ty, tw, th, dark ? PAL.white : PAL.evidenceInk, 2);

  if (opts.allowedLabel && tw * cutoff > 100) {
    fitText(ctx, opts.allowedLabel, tx + 10, ty + th / 2 + 1, tw * cutoff - 20, mono(13), PAL.white, 'left', 'middle');
  }
  if (opts.disqualifiedLabel && tw * (1 - cutoff) > 84) {
    fitText(ctx, opts.disqualifiedLabel, tx + tw - 10, ty + th / 2 + 1, tw * (1 - cutoff) - 20, mono(13), PAL.white, 'right', 'middle');
  }

  // 2px vertical gate cutoff line extending ±12px beyond track
  fill(ctx, cutX - 1, ty - 12, 2, th + 24, dark ? PAL.white : PAL.evidenceInk);

  // Case marker (12x12px square + 2px keyline) sweeping smoothly to actual value
  const mx = tx + tw * curVal;
  const mCol = curVal > cutoff
    ? (dark ? PAL.vermilionTextDark : PAL.vermilionTextWhite)
    : (dark ? PAL.cobaltTextDark : PAL.cobalt);
  fill(ctx, mx - 6, ty + th + 10, 12, 12, mCol);
  keyline(ctx, mx - 6, ty + th + 10, 12, 12, dark ? PAL.white : PAL.evidenceInk, 2);
  if (opts.actualLabel) {
    // Always place the label beside the marker square (never over it).
    const placeLeft = curVal > 0.62;
    const mAlign = placeLeft ? 'right' : 'left';
    const lx = placeLeft ? mx - 14 : mx + 14;
    fitText(ctx, opts.actualLabel, lx, ty + th + 17, tw * 0.48, mono(14), mCol, mAlign, 'middle');
  }
  ctx.restore();
  return h;
}

// Stitch 13228698327301296925 Frame 06: TRAP "P" Push-to-Next teaser strip (0px corners, WCAG AA on Dark/White/Beige).
export function pushToNextBar(ctx, bounds, opts = {}) {
  const { x, y, w } = bounds;
  const h = opts.h ?? 94;
  const surface = opts.surface ?? 'beige';
  const p = SNAP_EASE(clamp(opts.progress ?? 1, 0, 1));
  if (p <= 0.01) return h;

  const isDark = surface === 'dark';
  const isBeige = surface === 'beige';
  const bg = isDark ? PAL.bgCard : isBeige ? PAL.beige : PAL.evidenceSurface;
  const border = isDark ? PAL.border : PAL.evidenceInk;
  const eyebrowCol = isDark ? PAL.inkSoft : PAL.evidenceInk;
  const linkCol = isDark ? PAL.cobaltTextDark : isBeige ? PAL.cobaltTextBeige : PAL.cobalt;
  const arrowBg = isDark ? PAL.cobaltTextDark : PAL.cobalt;
  const arrowFg = isDark ? PAL.evidenceInk : PAL.white;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w * p, h);
  ctx.clip();
  fill(ctx, x, y, w, h, bg);
  keyline(ctx, x, y, w, h, border, 2);

  const eyebrow = String(opts.eyebrow ?? 'NEXT CLAIM TO AUDIT').toUpperCase();
  const title = String(opts.title ?? 'Next breakdown');
  fitText(ctx, eyebrow, x + 24, y + 29, w - 110, mono(16), eyebrowCol, 'left', 'middle');
  fitText(ctx, title, x + 24, y + 64, w - 116, display(34), linkCol, 'left', 'middle');

  const btn = 46;
  const bx = x + w - btn - 20;
  const by = y + Math.round((h - btn) / 2);
  fill(ctx, bx, by, btn, btn, arrowBg);
  fitText(ctx, '→', bx + btn / 2, by + btn / 2 + 1, btn - 8, mono(24), arrowFg, 'center', 'middle');
  ctx.restore();
  return h;
}
