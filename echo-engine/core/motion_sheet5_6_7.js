// ECHO Engine — Stitch Sheets 05, 06, 07: Object Motion, Connectors/Handoffs & Cut Archetypes (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal } from './motion.js';

const C = Object.freeze({
  bg: '#FBF9F2',
  card: '#F6F4EC',
  surface: '#F0EEE7',
  surfaceHigh: '#EAE8E1',
  surfaceVariant: '#E4E2DC',
  surfaceDim: '#DCDAD3',
  white: '#FFFFFF',
  ink: '#1B1C18',
  inkBorder: '#1C1C1A',
  dark: PAL.ink,
  black: '#000000',
  muted: '#464742',
  outline: '#777871',
  outlineVar: '#C7C7C0',
  signal: PAL.signal,
  onSignal: '#6E2100',
  burnt: PAL.burnt,
  error: '#BA1A1A',
});

function validRect(ctx, rect) {
  return Boolean(
    ctx &&
    rect &&
    Number.isFinite(rect.x) &&
    Number.isFinite(rect.y) &&
    Number.isFinite(rect.w) &&
    Number.isFinite(rect.h) &&
    rect.w > 0 &&
    rect.h > 0
  );
}

function normProgress(progress) {
  return Number.isFinite(progress) ? clamp01(progress) : 1;
}

function fittedText(ctx, text, x, y, maxW, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.save();
  try {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (maxW > 0) ctx.fillText(String(text), x, y, maxW);
    else ctx.fillText(String(text), x, y);
  } finally {
    ctx.restore();
  }
}

function hardShadowBox(ctx, x, y, w, h, fill, shadowColor = C.inkBorder, offset = 3, border = null, lw = 1.5) {
  if (w <= 0 || h <= 0) return;
  ctx.save();
  try {
    if (shadowColor && offset > 0) {
      ctx.fillStyle = shadowColor;
      ctx.fillRect(x + offset, y + offset, w, h);
    }
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

function drawCrosshair(ctx, cx, cy, arm = 6, color = C.burnt, lw = 1.5) {
  ctx.save();
  try {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

function drawFocusReticle(ctx, cx, cy, size, color = C.burnt, lw = 2) {
  const half = size * 0.5;
  const leg = Math.max(4, size * 0.28);
  ctx.save();
  try {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(cx - half, cy - half + leg);
    ctx.lineTo(cx - half, cy - half);
    ctx.lineTo(cx - half + leg, cy - half);
    // Top-right
    ctx.moveTo(cx + half - leg, cy - half);
    ctx.lineTo(cx + half, cy - half);
    ctx.lineTo(cx + half, cy - half + leg);
    // Bottom-right
    ctx.moveTo(cx + half, cy + half - leg);
    ctx.lineTo(cx + half, cy + half);
    ctx.lineTo(cx + half - leg, cy + half);
    // Bottom-left
    ctx.moveTo(cx - half + leg, cy + half);
    ctx.lineTo(cx - half, cy + half);
    ctx.lineTo(cx - half, cy + half - leg);
    ctx.stroke();
    // Center ring & dot
    const r = Math.max(2.5, size * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

function drawChevron(ctx, cx, cy, size = 4, color = C.inkBorder) {
  ctx.save();
  try {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - size, cy - size);
    ctx.lineTo(cx + size, cy);
    ctx.lineTo(cx - size, cy + size);
    ctx.closePath();
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

function drawPadlockIcon(ctx, cx, cy, size, color = C.black) {
  const w = size * 0.72;
  const h = size * 0.52;
  ctx.save();
  try {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.5, size * 0.11);
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.35, w * 0.32, Math.PI, 0);
    ctx.stroke();
    ctx.fillRect(cx - w * 0.5, cy - h * 0.3, w, h);
    ctx.fillStyle = C.surfaceVariant;
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.04, Math.max(1.5, size * 0.09), 0, Math.PI * 2);
    ctx.fill();
  } finally {
    ctx.restore();
  }
}

function drawVerifiedSeal(ctx, cx, cy, radius, bg = C.signal, fg = C.onSignal) {
  ctx.save();
  try {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.inkBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner scalloped / octagonal seal ring
    const ir = radius * 0.56;
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? ir : ir * 0.78;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Checkmark
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.22, cy + radius * 0.02);
    ctx.lineTo(cx - radius * 0.04, cy + radius * 0.2);
    ctx.lineTo(cx + radius * 0.24, cy - radius * 0.16);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

function drawReceiptIcon(ctx, x, y, size, color = C.onSignal) {
  ctx.save();
  try {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.rect(x, y, size * 0.78, size);
    ctx.moveTo(x + size * 0.18, y + size * 0.32);
    ctx.lineTo(x + size * 0.60, y + size * 0.32);
    ctx.moveTo(x + size * 0.18, y + size * 0.56);
    ctx.lineTo(x + size * 0.60, y + size * 0.56);
    ctx.moveTo(x + size * 0.18, y + size * 0.80);
    ctx.lineTo(x + size * 0.45, y + size * 0.80);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

function drawBookIcon(ctx, x, y, size, color = C.ink) {
  ctx.save();
  try {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.rect(x, y, size * 0.5, size * 0.86);
    ctx.rect(x + size * 0.5, y, size * 0.5, size * 0.86);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

// Shared 3-frame Sheet 05 card shell
function drawThreeFrameStudy(ctx, rect, spec, progress, renderFrame) {
  ctx.recordEchoPanel?.(rect);
  const p = normProgress(progress);
  const pad = Math.max(8, Math.min(16, rect.w * 0.026));
  const hdrH = Math.max(24, Math.min(34, rect.h * 0.14));
  const ftrH = Math.max(18, Math.min(24, rect.h * 0.10));

  ctx.save();
  try {
    hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, C.card, C.inkBorder, 3);
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    // Header strip
    const hx = rect.x + pad;
    const hy = rect.y + pad;
    const hw = rect.w - pad * 2;
    ctx.fillStyle = C.surfaceHigh;
    ctx.fillRect(hx, hy, hw, hdrH);

    const badgeW = Math.max(24, hdrH * 0.88);
    ctx.fillStyle = C.black;
    ctx.fillRect(hx + 6, hy + (hdrH - 18) * 0.5, badgeW, 18);
    fittedText(ctx, spec.num, hx + 6 + badgeW * 0.5, hy + hdrH * 0.5 + 4, badgeW - 4, `500 11px ${FONT.mono}`, C.white, 'center');

    const deltaW = Math.min(hw * 0.36, 150);
    const titleSize = Math.max(13, Math.min(20, Math.round(hdrH * 0.62)));
    fittedText(ctx, spec.title, hx + badgeW + 14, hy + hdrH * 0.5 + titleSize * 0.32, hw - badgeW - deltaW - 24, `800 ${titleSize}px ${FONT.display}`, C.ink);
    fittedText(ctx, spec.delta, hx + hw - 8, hy + hdrH * 0.5 + 4, deltaW, `500 11px ${FONT.mono}`, C.burnt, 'right');

    // 3-frame grid
    const gridY = hy + hdrH + Math.max(6, pad * 0.6);
    const gridH = Math.max(40, rect.h - pad * 2 - hdrH - ftrH - Math.max(10, pad * 1.1));
    const colGap = Math.max(5, Math.min(10, hw * 0.018));
    const colW = (hw - colGap * 2) / 3;
    const activePhase = p < 0.34 ? 0 : (p < 0.67 ? 1 : 2);
    const showActiveBorder = p < 0.999;

    const frameLabels = [
      { label: 'ENTRY T+00', color: C.muted },
      { label: 'ACTION T+12', color: C.burnt },
      { label: 'SETTLED T+24', color: C.ink },
    ];

    for (let i = 0; i < 3; i++) {
      const fx = hx + i * (colW + colGap);
      const border = showActiveBorder && i === activePhase ? C.signal : null;
      hardShadowBox(ctx, fx, gridY, colW, gridH, C.white, C.inkBorder, 1.5, border, 2);

      const fPad = Math.max(4, Math.min(7, colW * 0.045));
      const lblH = Math.max(13, Math.min(18, gridH * 0.12));
      fittedText(ctx, frameLabels[i].label, fx + fPad, gridY + fPad + lblH * 0.68, colW - fPad * 2, `500 10px ${FONT.mono}`, frameLabels[i].color);

      const stage = {
        x: fx + fPad,
        y: gridY + fPad + lblH + 2,
        w: Math.max(10, colW - fPad * 2),
        h: Math.max(10, gridH - fPad * 2 - lblH - 2),
      };
      ctx.fillStyle = C.surfaceHigh;
      ctx.fillRect(stage.x, stage.y, stage.w, stage.h);

      ctx.save();
      try {
        ctx.beginPath();
        ctx.rect(stage.x, stage.y, stage.w, stage.h);
        ctx.clip();
        renderFrame(ctx, stage, i, p);
      } finally {
        ctx.restore();
      }
    }

    // Footer metadata
    const ftrY = rect.y + rect.h - pad * 0.55;
    fittedText(ctx, spec.footerLeft, hx + 4, ftrY, hw * 0.64, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, spec.footerRight, hx + hw - 4, ftrY, hw * 0.34, `500 10px ${FONT.mono}`, spec.footerRightColor || C.ink, 'right');
  } finally {
    ctx.restore();
  }
}

// ============================================================================
// SHEET 05 — 9 OBJECT-MOTION 3-FRAME STUDIES
// ============================================================================

/**
 * Sheet 05 Study 01 — Slide Registration (3-frame horizontal travel into flush lock)
 */
export function slideRegistrationStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('slideRegistrationStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '01',
    title: d.title || 'SLIDE REGISTRATION',
    delta: d.delta || 'ΔX: 18.4mm → 0.00',
    footerLeft: d.footerLeft || 'TRIG: POS_ACCEL_DAMP (0.84 CUBIC)',
    footerRight: d.footerRight || 'CH: RAIL-A',
  }, progress, (c, s, idx, p) => {
    const railH = Math.max(18, s.h * 0.24);
    const railY = s.y + (s.h - railH) * 0.5;
    c.fillStyle = C.surfaceDim;
    c.fillRect(s.x + 6, railY, s.w - 12, railH);

    const blk = Math.min(s.w * 0.26, railH * 0.9);
    const by = s.y + (s.h - blk) * 0.5;
    const recvX = s.x + s.w - 8 - blk;
    c.fillStyle = C.black;
    c.fillRect(recvX, by, blk, blk);

    const startX = s.x + 8;
    const midShift = p < 0.999 ? easeMaskReveal(clamp01(p * 1.4)) : 0.78;
    const moveX = idx === 0
      ? startX
      : idx === 1
        ? startX + (recvX - blk - startX) * midShift
        : recvX - blk;

    hardShadowBox(c, moveX, by, blk, blk, C.signal, idx === 2 ? null : C.inkBorder, idx === 2 ? 0 : 2);

    if (idx === 0) {
      drawCrosshair(c, recvX - 5, s.y + s.h * 0.5, 4, C.inkBorder, 1.4);
    } else if (idx === 1) {
      fittedText(c, d.velLabel || 'V:820mm/s', s.x + 8, s.y + s.h - 6, s.w - 16, `500 10px ${FONT.mono}`, C.burnt);
    } else {
      const bw = Math.min(s.w - 14, 62);
      c.fillStyle = C.black;
      c.fillRect(s.x + s.w - 6 - bw, s.y + 6, bw, 14);
      fittedText(c, d.tolLabel || '0.00 TOL', s.x + s.w - 6 - bw * 0.5, s.y + 16, bw - 4, `500 9px ${FONT.mono}`, C.signal, 'center');
    }
  });
}

/**
 * Sheet 05 Study 02 — Cam-Lock Dowel Snap (3-frame vertical insertion & latch)
 */
export function camLockDowelSnapStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('camLockDowelSnapStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '02',
    title: d.title || 'CAM-LOCK DOWEL SNAP',
    delta: d.delta || 'LATCH // 140 N',
    footerLeft: d.footerLeft || 'TRIG: IMPULSE_DETENT_40MS',
    footerRight: d.footerRight || 'SHEAR RESIST: OK',
  }, progress, (c, s, idx, p) => {
    const cx = s.x + s.w * 0.5;
    const cy = s.y + s.h * 0.5;
    const mw = Math.min(26, s.w * 0.28);
    const mh = Math.min(40, s.h * 0.34);
    const rw = Math.min(42, s.w * 0.44);
    const rh = Math.min(34, s.h * 0.28);

    if (idx < 2) {
      const recY = cy + (idx === 0 ? 10 : 6);
      c.fillStyle = C.surfaceVariant;
      c.fillRect(cx - rw * 0.5, recY, rw, rh);
      c.fillStyle = idx === 0 ? C.surfaceDim : C.signal;
      c.fillRect(cx - mw * 0.5, recY + rh * 0.18, mw, rh * 0.64);

      const drop = idx === 0 ? 0 : (p < 0.999 ? clamp01(p * 1.5) : 1) * 14;
      c.fillStyle = C.black;
      c.fillRect(cx - mw * 0.5, cy - mh - 4 + drop, mw, mh);

      if (idx === 1) {
        fittedText(c, d.gapLabel || 'GAP: 1.2mm', s.x + s.w - 6, s.y + 15, s.w - 12, `500 9px ${FONT.mono}`, C.burnt, 'right');
      }
    } else {
      const hw = Math.min(44, s.w * 0.48);
      const hh = Math.min(58, s.h * 0.48);
      c.fillStyle = C.black;
      c.fillRect(cx - hw * 0.5, cy - hh * 0.55, hw, hh);
      c.fillStyle = C.signal;
      c.fillRect(cx - hw * 0.38, cy + hh * 0.45 - 12, hw * 0.76, 8);

      const pw = Math.min(s.w - 10, 68);
      c.fillStyle = C.signal;
      c.fillRect(cx - pw * 0.5, s.y + s.h - 20, pw, 14);
      fittedText(c, d.latchLabel || '[LATCHED]', cx, s.y + s.h - 10, pw - 4, `500 9px ${FONT.mono}`, C.onSignal, 'center');
    }
  });
}

/**
 * Sheet 05 Study 03 — Hinge Displacement (3-frame 0 -> 45 -> 90 degree flap rotation)
 */
export function hingeDisplacementStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('hingeDisplacementStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '03',
    title: d.title || 'HINGE DISPLACEMENT',
    delta: d.delta || 'θ: 0° → 90°',
    footerLeft: d.footerLeft || 'PIVOT_LOC: X=12.0 Y=4.0',
    footerRight: d.footerRight || 'AXIS: Z-NORMAL',
  }, progress, (c, s, idx, p) => {
    const pin = Math.max(8, Math.min(13, s.w * 0.14));
    const px = s.x + Math.max(12, s.w * 0.18);
    const py = s.y + s.h - Math.max(14, s.h * 0.16);
    const arm = Math.min(s.w * 0.62, s.h * 0.56);
    const thick = Math.max(6, Math.min(9, s.h * 0.08));

    const deg = idx === 0 ? 0 : idx === 1 ? (p < 0.999 ? 45 * clamp01(p * 1.4) : 45) : 90;
    const rad = (-deg * Math.PI) / 180;

    c.save();
    try {
      c.translate(px + pin * 0.5, py - pin * 0.5);
      c.rotate(rad);
      c.fillStyle = C.black;
      c.fillRect(0, -thick * 0.5, arm, thick);
    } finally {
      c.restore();
    }

    hardShadowBox(c, px, py - pin, pin, pin, C.signal, C.inkBorder, 1);

    const lbl = idx === 0 ? 'θ: 000°' : idx === 1 ? `θ: ${String(Math.round(deg)).padStart(3, '0')}°` : 'θ: 090° FULL';
    const col = idx === 0 ? C.muted : idx === 1 ? C.burnt : C.ink;
    fittedText(c, lbl, s.x + 6, s.y + 15, s.w - 12, `500 10px ${FONT.mono}`, col);
  });
}

/**
 * Sheet 05 Study 04 — Score & Crease Fold (3-frame stylus point -> score trace -> 180° split)
 */
export function scoreCreaseFoldStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('scoreCreaseFoldStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '04',
    title: d.title || 'SCORE & CREASE FOLD',
    delta: d.delta || 'VECTOR TRACE',
    footerLeft: d.footerLeft || 'SCORE_DEPTH: 0.35mm CARRIER',
    footerRight: d.footerRight || 'EDGE: RAW',
  }, progress, (c, s, idx, p) => {
    const cw = Math.min(64, s.w * 0.64);
    const ch = Math.min(82, s.h * 0.62);
    const cx = s.x + (s.w - cw) * 0.5;
    const cy = s.y + (s.h - ch) * 0.46;

    if (idx === 0) {
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx, cy, cw, ch);
      c.fillStyle = C.signal;
      c.fillRect(s.x + 12, s.y + 12, 6, 6);
      fittedText(c, 'FLAT 0.0pt', s.x + s.w * 0.5, s.y + s.h - 6, s.w - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    } else if (idx === 1) {
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx, cy, cw, ch);
      const lineLen = ch * (p < 0.999 ? clamp01(p * 1.4) : 1);
      c.fillStyle = C.signal;
      c.fillRect(cx + cw * 0.5 - 2, cy, 4, lineLen);
      fittedText(c, 'CUT LINE ADV', s.x + s.w * 0.5, s.y + s.h - 6, s.w - 10, `500 10px ${FONT.mono}`, C.burnt, 'center');
    } else {
      const half = cw * 0.45;
      const sx = s.x + s.w * 0.5 - half;
      c.fillStyle = C.inkBorder;
      c.fillRect(sx + 2, cy, half, ch);
      c.fillStyle = C.surfaceDim;
      c.fillRect(sx, cy, half, ch);
      c.fillStyle = 'rgba(0,0,0,0.82)';
      c.fillRect(sx + half, cy, half, ch);

      const pw = Math.min(s.w - 10, 74);
      c.fillStyle = C.black;
      c.fillRect(s.x + (s.w - pw) * 0.5, s.y + s.h - 20, pw, 14);
      fittedText(c, 'SPLIT 180°', s.x + s.w * 0.5, s.y + s.h - 10, pw - 4, `500 9px ${FONT.mono}`, C.white, 'center');
    }
  });
}

/**
 * Sheet 05 Study 05 — Staggered Parsing (3-frame 1 -> 2 -> 3 reading-order sequence)
 */
export function staggeredParsingStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('staggeredParsingStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '05',
    title: d.title || 'STAGGERED PARSING',
    delta: d.delta || '1 → 2 → 3 SEQ',
    footerLeft: d.footerLeft || 'CADENCE: +4F PER ARTIFACT',
    footerRight: d.footerRight || 'EASE: STEP-END',
  }, progress, (c, s, idx) => {
    const pad = 8;
    const w = s.w - pad * 2;
    const h1 = Math.max(10, s.h * 0.12);
    const h2 = Math.max(22, s.h * 0.34);
    const h3 = Math.max(14, s.h * 0.16);
    const gap = Math.max(5, s.h * 0.06);
    const x = s.x + pad;
    const y1 = s.y + pad;
    const y2 = y1 + h1 + gap;
    const y3 = y2 + h2 + gap;

    c.fillStyle = C.black;
    c.fillRect(x, y1, w, h1);

    if (idx === 0) {
      c.fillStyle = 'rgba(199,199,192,0.55)';
      c.fillRect(x, y2, w, h2);
      c.fillRect(x, y3, w, h3);
    } else if (idx === 1) {
      hardShadowBox(c, x, y2, w, h2, C.signal, C.inkBorder, 1.5);
      c.fillStyle = 'rgba(199,199,192,0.55)';
      c.fillRect(x, y3, w, h3);
    } else {
      c.fillStyle = C.signal;
      c.fillRect(x, y2, w, h2);
      c.fillStyle = C.black;
      c.fillRect(x, y3, w, h3);
      fittedText(c, d.confirmLabel || 'CONFIRMED', x + 5, y3 + h3 * 0.5 + 3, w - 10, `500 9px ${FONT.mono}`, C.white);
    }
  });
}

/**
 * Sheet 05 Study 06 — Physical Step Counter (3-frame discrete badge + stacked unit ticks)
 */
export function physicalStepCounterStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('physicalStepCounterStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '06',
    title: d.title || 'PHYSICAL STEP COUNTER',
    delta: d.delta || 'DISCRETE TICKS',
    footerLeft: d.footerLeft || 'TRIGGER_SOURCE: OPTICAL_GATE',
    footerRight: d.footerRight || 'TOTAL: 3/3',
  }, progress, (c, s, idx) => {
    const cx = s.x + s.w * 0.5;
    const bw = Math.min(46, s.w * 0.55);
    const bh = 18;
    const bgCol = idx === 1 ? C.burnt : C.black;
    const txtCol = idx === 2 ? C.signal : C.white;
    c.fillStyle = bgCol;
    c.fillRect(cx - bw * 0.5, s.y + 8, bw, bh);
    fittedText(c, `[0${idx + 1}]`, cx, s.y + 20, bw - 4, `500 11px ${FONT.mono}`, txtCol, 'center');

    const barW = Math.min(42, s.w * 0.5);
    const barH = Math.max(8, Math.min(12, s.h * 0.1));
    const gap = 4;
    const count = idx + 1;
    const totalH = count * barH + (count - 1) * gap;
    const startY = s.y + s.h * 0.54 - totalH * 0.5;
    for (let u = 0; u < count; u++) {
      c.fillStyle = idx === 2 && u === 2 ? C.black : C.signal;
      c.fillRect(cx - barW * 0.5, startY + u * (barH + gap), barW, barH);
    }

    const botText = idx === 0 ? 'QNT: 1.0' : idx === 1 ? 'QNT: 2.0' : 'FULL BATCH';
    const botCol = idx === 0 ? C.muted : idx === 1 ? C.burnt : C.ink;
    fittedText(c, botText, cx, s.y + s.h - 7, s.w - 10, `500 10px ${FONT.mono}`, botCol, 'center');
  });
}

/**
 * Sheet 05 Study 07 — Incomplete Stop Gap (3-frame approach -> brake -> 4.0mm air gap)
 */
export function incompleteStopGapStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('incompleteStopGapStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '07',
    title: d.title || 'INCOMPLETE STOP GAP',
    delta: d.delta || 'Δ 4.0mm HALT',
    footerLeft: d.footerLeft || 'STATUS: [!] REJECT UNSEATED',
    footerRight: d.footerRight || 'FAIL-SAFE HELD',
    footerRightColor: C.burnt,
  }, progress, (c, s, idx) => {
    const cx = s.x + s.w * 0.5;
    const sz = Math.min(34, s.w * 0.36, s.h * 0.25);

    if (idx === 0) {
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx - sz * 0.5, s.y + 10, sz, sz);
      c.fillStyle = C.black;
      c.fillRect(cx - sz * 0.5, s.y + s.h - 24 - sz * 1.1, sz, sz * 1.1);
      fittedText(c, 'APPROACH', cx, s.y + s.h - 7, s.w - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    } else if (idx === 1) {
      fittedText(c, 'BRAKE ENGAGED', cx, s.y + 14, s.w - 8, `500 9px ${FONT.mono}`, C.burnt, 'center');
      const midY = s.y + s.h * 0.54;
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx - sz * 0.5, midY - sz - 5, sz, sz);
      c.fillStyle = C.signal;
      c.fillRect(s.x + 6, midY - 1, s.w - 12, 2);
      c.fillStyle = C.black;
      c.fillRect(cx - sz * 0.5, midY + 5, sz, sz);
    } else {
      const midY = s.y + s.h * 0.52;
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx - sz * 0.5, midY - sz - 9, sz, sz);
      c.fillStyle = C.black;
      c.fillRect(cx - sz * 0.5, midY + 9, sz, sz);

      const pw = Math.min(s.w - 8, 62);
      c.fillStyle = C.signal;
      c.fillRect(cx - pw * 0.5, midY - 7, pw, 14);
      fittedText(c, d.gapLabel || '4.0mm GAP', cx, midY + 3, pw - 4, `500 9px ${FONT.mono}`, C.inkBorder, 'center');
    }
  });
}

/**
 * Sheet 05 Study 08 — Silhouette Surplus (3-frame base -> overlay -> exposed delta shelf)
 */
export function silhouetteSurplusStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('silhouetteSurplusStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '08',
    title: d.title || 'SILHOUETTE SURPLUS',
    delta: d.delta || 'DELTA COMPUTE',
    footerLeft: d.footerLeft || 'REGISTER: PIN-A // PIN-B CONGRUENT',
    footerRight: d.footerRight || 'DIFF: DETECTED',
  }, progress, (c, s, idx) => {
    const cx = s.x + s.w * 0.5;
    const cy = s.y + s.h * 0.46;
    const bw = Math.min(40, s.w * 0.42);
    const bh = Math.min(54, s.h * 0.44);

    if (idx === 0) {
      c.fillStyle = C.surfaceDim;
      c.fillRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
      fittedText(c, 'BASE FORM', cx, s.y + s.h - 7, s.w - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    } else if (idx === 1) {
      c.fillStyle = 'rgba(240,120,74,0.5)';
      c.fillRect(cx - (bw + 8) * 0.5, cy - (bh + 8) * 0.5, bw + 8, bh + 8);
      c.fillStyle = C.black;
      c.fillRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
      fittedText(c, 'OVERLAYING', cx, s.y + s.h - 7, s.w - 10, `500 10px ${FONT.mono}`, C.burnt, 'center');
    } else {
      const tw = bw + 10;
      const shelfW = Math.max(10, tw * 0.28);
      c.fillStyle = C.black;
      c.fillRect(cx - tw * 0.5, cy - bh * 0.5, tw - shelfW, bh);
      c.fillStyle = C.signal;
      c.fillRect(cx + tw * 0.5 - shelfW, cy - bh * 0.5, shelfW, bh);

      const pw = Math.min(s.w - 8, 72);
      c.fillStyle = C.black;
      c.fillRect(cx - pw * 0.5, s.y + s.h - 20, pw, 14);
      fittedText(c, d.volLabel || '+18.2% VOL', cx, s.y + s.h - 10, pw - 4, `500 9px ${FONT.mono}`, C.signal, 'center');
    }
  });
}

/**
 * Sheet 05 Study 09 — Hold & Detail Isolation (3-frame active quad -> reticle zoom -> stress lock)
 */
export function holdDetailIsolationStudy(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('holdDetailIsolationStudy');
  const d = data || {};
  drawThreeFrameStudy(ctx, rect, {
    num: '09',
    title: d.title || 'HOLD & DETAIL ISOLATION',
    delta: d.delta || 'RETICLE LOCK',
    footerLeft: d.footerLeft || 'HOLD_STABILITY: 100% (NULL JITTER)',
    footerRight: d.footerRight || 'ZOOM: 4.8X',
  }, progress, (c, s, idx) => {
    const cx = s.x + s.w * 0.5;
    const cy = s.y + s.h * 0.46;
    const gw = Math.min(54, s.w * 0.58);
    const gh = Math.min(62, s.h * 0.52);

    const drawQuad = (alpha) => {
      c.save();
      try {
        c.globalAlpha = alpha;
        c.fillStyle = C.surfaceDim;
        c.fillRect(cx - gw * 0.5, cy - gh * 0.5, gw, gh);
        const pad = 4;
        const cw = (gw - pad * 3) * 0.5;
        const ch = (gh - pad * 3) * 0.5;
        c.fillStyle = C.black;
        c.fillRect(cx - gw * 0.5 + pad, cy - gh * 0.5 + pad, cw, ch);
        c.fillRect(cx + pad * 0.5, cy - gh * 0.5 + pad, cw, ch);
        c.fillRect(cx - gw * 0.5 + pad, cy + pad * 0.5, cw, ch);
        c.fillRect(cx + pad * 0.5, cy + pad * 0.5, cw, ch);
      } finally {
        c.restore();
      }
    };

    if (idx === 0) {
      drawQuad(1);
      fittedText(c, 'ACTIVE VEL', cx, s.y + s.h - 7, s.w - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    } else if (idx === 1) {
      drawQuad(0.35);
      const rs = Math.min(34, s.w * 0.36);
      c.fillStyle = 'rgba(240,120,74,0.22)';
      c.fillRect(cx - rs * 0.5, cy - rs * 0.5, rs, rs);
      drawFocusReticle(c, cx, cy, rs * 0.72, C.burnt, 2);
    } else {
      c.fillStyle = 'rgba(0,0,0,0.2)';
      c.fillRect(cx - gw * 0.5, cy - gh * 0.5, gw, gh);
      const ns = Math.min(26, s.w * 0.28);
      hardShadowBox(c, cx - ns * 0.5, cy - ns * 0.5, ns, ns, C.signal, C.inkBorder, 2);
      fittedText(c, d.nodeId || '#04', cx, cy + 3, ns - 4, `500 9px ${FONT.mono}`, C.onSignal, 'center');

      const pw = Math.min(s.w - 8, 76);
      c.fillStyle = C.black;
      c.fillRect(cx - pw * 0.5, s.y + s.h - 20, pw, 14);
      fittedText(c, d.lockLabel || 'STRESS LOCK', cx, s.y + s.h - 10, pw - 4, `500 9px ${FONT.mono}`, C.signal, 'center');
    }
  });
}

// ============================================================================
// SHEET 06 — 7 CONNECTOR & ARTIFACT-HANDOFF PRIMITIVES
// ============================================================================

function drawSheet6Shell(ctx, rect, num, title, tag) {
  ctx.recordEchoPanel?.(rect);
  const pad = Math.max(10, Math.min(18, rect.w * 0.025));
  const hdrH = 26;
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, C.white, C.inkBorder, 2.5);

  const hx = rect.x + pad;
  const hy = rect.y + pad;
  const hw = rect.w - pad * 2;
  ctx.fillStyle = C.black;
  ctx.fillRect(hx, hy + 2, 24, 18);
  fittedText(ctx, num, hx + 12, hy + 15, 20, `500 11px ${FONT.mono}`, C.white, 'center');

  const tagW = Math.min(hw * 0.36, 150);
  fittedText(ctx, title, hx + 32, hy + 16, hw - tagW - 38, `500 12px ${FONT.mono}`, C.ink);
  fittedText(ctx, tag, hx + hw, hy + 15, tagW, `500 11px ${FONT.mono}`, C.burnt, 'right');

  return {
    x: hx,
    y: hy + hdrH + 4,
    w: hw,
    h: Math.max(40, rect.h - pad * 2 - hdrH - 4),
  };
}

function pointAlongPolyline(pts, t) {
  const legs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    legs.push(len);
    total += len;
  }
  if (total <= 0) return pts[0];
  let rem = clamp01(t) * total;
  for (let i = 0; i < legs.length; i++) {
    if (rem <= legs[i] || i === legs.length - 1) {
      const k = legs[i] > 0 ? clamp01(rem / legs[i]) : 0;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
      ];
    }
    rem -= legs[i];
  }
  return pts[pts.length - 1];
}

/**
 * Sheet 06 Study 01 — Orthogonal Clearance Bypass (90-degree route around obstacle card)
 */
export function orthogonalClearanceBypass(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('orthogonalClearanceBypass');
  const d = data || {};
  const p = normProgress(progress);

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '01', d.title || 'ORTHOGONAL CLEARANCE BYPASS', d.tag || '[90° DRAFT]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    // Dotted grid
    ctx.fillStyle = C.outlineVar;
    for (let gx = s.x + 12; gx < s.x + s.w - 6; gx += 16) {
      for (let gy = s.y + 12; gy < s.y + s.h - 6; gy += 16) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    fittedText(ctx, d.originLabel || 'ORIGIN: [X:12, Y:88]', s.x + 10, s.y + 18, s.w * 0.46, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.clearanceLabel || 'CLEARANCE: 14.5MM', s.x + s.w - 10, s.y + 18, s.w * 0.46, `500 10px ${FONT.mono}`, C.muted, 'right');

    const yMid = s.y + s.h * 0.5;
    const yTop = s.y + Math.max(24, s.h * 0.16);
    const x0 = s.x + s.w * 0.08;
    const x1 = s.x + s.w * 0.25;
    const x2 = s.x + s.w * 0.72;
    const x3 = s.x + s.w * 0.91;
    const pts = [[x0, yMid], [x1, yMid], [x1, yTop], [x2, yTop], [x2, yMid], [x3, yMid]];

    ctx.strokeStyle = C.inkBorder;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();

    drawCrosshair(ctx, x0, yMid, 6, C.burnt, 1.5);
    drawCrosshair(ctx, x3, yMid, 6, C.burnt, 1.5);

    // Animated pulse dot along path
    const pulseT = p < 0.999 ? p : 0.36;
    const [dx, dy] = pointAlongPolyline(pts, pulseT);
    ctx.fillStyle = C.signal;
    ctx.beginPath();
    ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Central Obstacle Card
    const ow = Math.min(200, s.w * 0.48);
    const oh = Math.min(82, s.h * 0.48);
    const ox = s.x + (s.w - ow) * 0.5;
    const oy = s.y + (s.h - oh) * 0.54;
    hardShadowBox(ctx, ox, oy, ow, oh, C.surfaceVariant, C.inkBorder, 2);
    fittedText(ctx, d.obstacleTitle || 'OBSTACLE // B-02', ox + 8, oy + 18, ow - 26, `500 10px ${FONT.mono}`, C.ink);
    ctx.fillStyle = C.black;
    ctx.fillRect(ox + ow - 14, oy + 10, 6, 6);
    fittedText(ctx, d.obstacleNote1 || 'Component zone occupied.', ox + 8, oy + 38, ow - 16, `500 12px ${FONT.reading}`, C.muted);
    fittedText(ctx, d.obstacleNote2 || 'Zero penetration permissible.', ox + 8, oy + 54, ow - 16, `500 12px ${FONT.reading}`, C.muted);

    fittedText(ctx, d.footerLeft || 'VECTOR: DIVERGENT', s.x + 10, s.y + s.h - 10, s.w * 0.46, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, d.footerRight || 'COLLISION RISK: 0.00%', s.x + s.w - 10, s.y + s.h - 10, s.w * 0.46, `500 10px ${FONT.mono}`, C.burnt, 'right');
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 02 — Branch & Merge Bifurcation (active Signal curve vs latent dashed branch)
 */
export function branchMergeBifurcation(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('branchMergeBifurcation');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '02', d.title || 'BRANCH & MERGE BIFURCATION', d.tag || '[STREAM: DUAL]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    fittedText(ctx, d.routeALabel || 'ROUTE_A: ACTIVE // SIGNAL', s.x + 10, s.y + 18, s.w * 0.48, `500 10px ${FONT.mono}`, C.burnt);
    fittedText(ctx, d.routeBLabel || 'ROUTE_B: MUTED // LATENT', s.x + s.w - 10, s.y + 18, s.w * 0.48, `500 10px ${FONT.mono}`, C.muted, 'right');

    const lx = s.x + s.w * 0.1;
    const rx = s.x + s.w * 0.9;
    const cy = s.y + s.h * 0.5;
    const topY = s.y + s.h * 0.24;
    const botY = s.y + s.h * 0.76;
    const c1 = lx + (rx - lx) * 0.25;
    const c2 = rx - (rx - lx) * 0.25;

    // Inactive Branch B (dashed bottom)
    ctx.strokeStyle = C.outlineVar;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(lx, cy);
    ctx.bezierCurveTo(c1, cy, c1, botY, lx + (rx - lx) * 0.36, botY);
    ctx.lineTo(rx - (rx - lx) * 0.36, botY);
    ctx.bezierCurveTo(c2, botY, c2, cy, rx, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Branch A (Signal top)
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(lx - 6, s.y, (rx - lx + 12) * Math.max(0.15, p), s.h);
      ctx.clip();
      ctx.strokeStyle = C.signal;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, cy);
      ctx.bezierCurveTo(c1, cy, c1, topY, lx + (rx - lx) * 0.36, topY);
      ctx.lineTo(rx - (rx - lx) * 0.36, topY);
      ctx.bezierCurveTo(c2, topY, c2, cy, rx, cy);
      ctx.stroke();
    } finally {
      ctx.restore();
    }

    drawChevron(ctx, s.x + s.w * 0.52, topY, 4.5, C.inkBorder);
    drawChevron(ctx, s.x + s.w * 0.52, botY, 4.5, C.outline);

    // Source & Sink square nodes
    ctx.fillStyle = C.inkBorder;
    ctx.fillRect(lx - 6, cy - 6, 12, 12);
    ctx.fillRect(rx - 6, cy - 6, 12, 12);

    // Floating data tags
    const tagW = Math.min(148, s.w * 0.36);
    const tagH = 26;
    hardShadowBox(ctx, s.x + s.w * 0.14, cy - tagH * 0.5, tagW, tagH, C.signal, C.inkBorder, 2);
    fittedText(ctx, d.ch1 || 'CH-1: 60 FPS LOADED', s.x + s.w * 0.14 + tagW * 0.5, cy + 4, tagW - 10, `500 10px ${FONT.mono}`, C.onSignal, 'center');

    hardShadowBox(ctx, s.x + s.w * 0.86 - tagW, cy - tagH * 0.5, tagW, tagH, C.surfaceVariant, C.outline, 1.5);
    fittedText(ctx, d.ch2 || 'CH-2: IDLE FLUSH', s.x + s.w * 0.86 - tagW * 0.5, cy + 4, tagW - 10, `500 10px ${FONT.mono}`, C.muted, 'center');

    fittedText(ctx, d.sourceLabel || 'SOURCE: SIG_098', s.x + 10, s.y + s.h - 10, s.w * 0.46, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, d.sinkLabel || 'SINK: REG_098', s.x + s.w - 10, s.y + s.h - 10, s.w * 0.46, `500 10px ${FONT.mono}`, C.ink, 'right');
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 03 — Parallel Alignment Rails (two guided tracks advancing into mating deck)
 */
export function parallelAlignmentRails(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('parallelAlignmentRails');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '03', d.title || 'PARALLEL ALIGNMENT RAILS', d.tag || '[TOLERANCE: 0.05MM]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    fittedText(ctx, d.axisA || 'CHUCK AXIS A', s.x + 10, s.y + 18, s.w * 0.3, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.axisB || 'CHUCK AXIS B', s.x + s.w * 0.34, s.y + 18, s.w * 0.3, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.dockTitle || 'PORT MATING DECK', s.x + s.w - 10, s.y + 18, s.w * 0.34, `500 10px ${FONT.mono}`, C.burnt, 'right');

    const rx0 = s.x + 16;
    const rx1 = s.x + s.w - 16;
    const yA = s.y + s.h * 0.36;
    const yB = s.y + s.h * 0.64;

    // Guideways
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.moveTo(rx0, yA - 12);
    ctx.lineTo(rx1, yA - 12);
    ctx.moveTo(rx0, yB + 12);
    ctx.lineTo(rx1, yB + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = C.inkBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx0, yA);
    ctx.lineTo(rx1, yA);
    ctx.moveTo(rx0, yB);
    ctx.lineTo(rx1, yB);
    ctx.stroke();

    // Alignment ticks
    ctx.strokeStyle = C.outlineVar;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 1; k <= 4; k++) {
      const tx = rx0 + ((rx1 - rx0) * k) / 5.5;
      ctx.moveTo(tx, yA - 16);
      ctx.lineTo(tx, yA + 6);
      ctx.moveTo(tx, yB - 6);
      ctx.lineTo(tx, yB + 16);
    }
    ctx.stroke();

    // Port mating deck on right
    const portW = Math.min(38, s.w * 0.11);
    const portX = s.x + s.w * 0.78;
    const portY = yA - 18;
    const portH = yB - yA + 36;
    ctx.fillStyle = C.surfaceHigh;
    ctx.fillRect(portX, portY, portW, portH);
    ctx.strokeStyle = C.inkBorder;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(portX, portY, portW, portH);
    ctx.stroke();
    ctx.fillStyle = C.burnt;
    ctx.fillRect(portX + 4, yA - 8, 10, 18);
    ctx.fillRect(portX + 4, yB - 10, 10, 18);

    // Sliding widgets advancing along rails
    const widW = Math.min(108, s.w * 0.30);
    const widH = 24;
    const maxA = portX - widW - 8;
    const xA = rx0 + 18 + (maxA - rx0 - 18) * (0.28 + 0.56 * p);
    const xB = rx0 + 36 + (maxA - rx0 - 36) * (0.48 + 0.44 * p);

    hardShadowBox(ctx, xA, yA - widH * 0.5, widW, widH, C.black, C.signal, 2);
    fittedText(ctx, d.widgetA || 'WIDGET-α', xA + 8, yA + 4, widW - 34, `500 10px ${FONT.mono}`, C.white);
    fittedText(ctx, '►►', xA + widW - 8, yA + 4, 24, `500 10px ${FONT.mono}`, C.signal, 'right');

    hardShadowBox(ctx, xB, yB - widH * 0.5, widW, widH, C.surfaceVariant, C.inkBorder, 2);
    fittedText(ctx, d.widgetB || 'WIDGET-β', xB + 8, yB + 4, widW - 34, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, '►►', xB + widW - 8, yB + 4, 24, `500 10px ${FONT.mono}`, C.black, 'right');

    fittedText(ctx, d.footerLeft || 'VECTOR VELOCITY: 120PX/S', s.x + 10, s.y + s.h - 10, s.w * 0.52, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, d.footerRight || 'DOCK STATE: ENGAGING', s.x + s.w - 10, s.y + s.h - 10, s.w * 0.44, `500 10px ${FONT.mono}`, C.burnt, 'right');
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 04 — Persistent Silhouette Transfer (3-state invariant geometry handoff)
 */
export function persistentSilhouetteTransfer(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('persistentSilhouetteTransfer');
  const d = data || {};
  const p = normProgress(progress);

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '04', d.title || 'PERSISTENT SILHOUETTE TRANSFER', d.tag || '[KINETIC ANCHOR]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    const pad = 10;
    fittedText(ctx, d.artifactTag || 'TAG ARTIFACT: HEX-NUT // 04-981-L', s.x + pad, s.y + 18, s.w * 0.54, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.integrityTag || 'SILHOUETTE INTEGRITY: 100%', s.x + s.w - pad, s.y + 18, s.w * 0.42, `500 10px ${FONT.mono}`, C.muted, 'right');

    const noteH = 34;
    const gridY = s.y + 26;
    const gridH = Math.max(60, s.h - 26 - noteH - pad * 2);
    const gap = 8;
    const colW = (s.w - pad * 2 - gap * 2) / 3;
    const activeIdx = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;

    const states = [
      { head: '01 // IDLE', time: 'T: 0.00s', cardBg: C.bg, sh: C.inkBorder, boxBg: C.surfaceVariant, lugBg: C.black, txt: C.ink, rot: 0, headCol: C.muted },
      { head: '02 // TRANSIT', time: 'T: +0.45s', cardBg: C.surfaceHigh, sh: C.signal, boxBg: C.signal, lugBg: C.black, txt: C.onSignal, rot: 3, headCol: C.burnt },
      { head: '03 // ARRIVED', time: 'T: +1.10s', cardBg: C.bg, sh: C.inkBorder, boxBg: C.black, lugBg: C.burnt, txt: C.white, rot: 0, headCol: C.muted },
    ];

    states.forEach((st, i) => {
      const fx = s.x + pad + i * (colW + gap);
      const border = p < 0.999 && i === activeIdx ? C.signal : null;
      hardShadowBox(ctx, fx, gridY, colW, gridH, st.cardBg, st.sh, i === 1 ? 2 : 1, border, 1.5);
      fittedText(ctx, st.head, fx + colW * 0.5, gridY + 16, colW - 8, `500 10px ${FONT.mono}`, st.headCol, 'center');

      const bw = Math.min(48, colW * 0.46);
      const bh = Math.min(54, gridH * 0.48);
      const bx = fx + colW * 0.5;
      const by = gridY + gridH * 0.52;

      ctx.save();
      try {
        ctx.translate(bx, by);
        if (st.rot) ctx.rotate((st.rot * Math.PI) / 180);
        hardShadowBox(ctx, -bw * 0.5, -bh * 0.5, bw, bh, st.boxBg, C.inkBorder, i === 1 ? 2 : 1);
        ctx.fillStyle = st.lugBg;
        ctx.fillRect(-bw * 0.25, -bh * 0.5 - 3, bw * 0.5, 5);
        fittedText(ctx, d.idCode || '#981', 0, 4, bw - 8, `500 11px ${FONT.mono}`, st.txt, 'center');
      } finally {
        ctx.restore();
      }

      fittedText(ctx, st.time, fx + colW * 0.5, gridY + gridH - 8, colW - 8, `500 10px ${FONT.mono}`, st.headCol, 'center');
    });

    // Bottom note strip
    const ny = gridY + gridH + 8;
    ctx.fillStyle = C.surface;
    ctx.fillRect(s.x + pad, ny, s.w - pad * 2, noteH);
    fittedText(
      ctx,
      d.note || 'Notice invariant corner geometry and registration lockup preserved across temporal cut-boundaries.',
      s.x + pad + 8,
      ny + 21,
      s.w - pad * 2 - 16,
      `500 12px ${FONT.reading}`,
      C.ink
    );
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 05 — Endpoint Contact Acknowledge (feeder latch + SHA-256 indelible seal)
 */
export function endpointContactAcknowledge(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('endpointContactAcknowledge');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '05', d.title || 'ENDPOINT CONTACT ACKNOWLEDGE', d.tag || '[LATCH VERIFIED]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    const pad = 14;
    const rowY = s.y + Math.max(20, s.h * 0.16);

    // Moving feeder stem
    const stemTravel = (1 - p) * Math.min(36, s.w * 0.12);
    const stemX = s.x + pad - stemTravel;
    const stemW = Math.min(82, s.w * 0.22);
    ctx.fillStyle = C.black;
    ctx.fillRect(stemX, rowY, stemW, 14);
    ctx.fillStyle = C.burnt;
    ctx.fillRect(stemX + stemW, rowY - 7, 11, 28);

    // Latch mechanism right
    const badgeW = Math.min(148, s.w * 0.42);
    const badgeX = s.x + s.w - pad - badgeW;
    hardShadowBox(ctx, badgeX, rowY - 4, badgeW, 24, C.black, C.signal, 2);
    fittedText(ctx, d.portBadge || 'PORT 08 LATCHED', badgeX + badgeW * 0.5, rowY + 12, badgeW - 12, `500 11px ${FONT.mono}`, C.white, 'center');

    const lockX = badgeX - 34;
    hardShadowBox(ctx, lockX, rowY - 7, 28, 28, C.surfaceVariant, C.inkBorder, 1);
    drawPadlockIcon(ctx, lockX + 14, rowY + 8, 18, C.black);

    // Registry stamp block
    const regY = rowY + 34;
    const regH = Math.max(46, s.h * 0.34);
    hardShadowBox(ctx, s.x + pad, regY, s.w - pad * 2, regH, C.bg, C.inkBorder, 1.5);
    fittedText(ctx, d.sealTitle || 'INDELIBLE SEAL REGISTRATION:', s.x + pad + 10, regY + 18, s.w - pad * 2 - 58, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.hash || 'SHA-256 :: e4f891b002c9', s.x + pad + 10, regY + 37, s.w - pad * 2 - 58, `500 12px ${FONT.mono}`, C.ink);
    drawVerifiedSeal(ctx, s.x + s.w - pad - 24, regY + regH * 0.5, Math.min(16, regH * 0.34), C.signal, C.onSignal);

    fittedText(ctx, d.footerLeft || 'CONTACT IMPEDANCE: 0.02 Ω', s.x + pad, s.y + s.h - 10, s.w * 0.5, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, d.footerRight || 'FRAME SHIFT: LOCKED', s.x + s.w - pad, s.y + s.h - 10, s.w * 0.42, `500 10px ${FONT.mono}`, C.burnt, 'right');
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 06 — Minimal Direct Hairline Link (low-visual-tier 1px calibrated connection)
 */
export function minimalDirectHairlineLink(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('minimalDirectHairlineLink');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '06', d.title || 'MINIMAL DIRECT HAIRLINE LINK', d.tag || '[LOW VISUAL TIER]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    const pad = 16;
    const nodeW = Math.min(92, s.w * 0.24);
    const nodeH = 38;
    const cy = s.y + s.h * 0.5;
    const leftX = s.x + pad;
    const rightX = s.x + s.w - pad - nodeW;
    const lineX1 = leftX + nodeW;
    const lineX2 = rightX;

    // Hairline
    ctx.strokeStyle = C.inkBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lineX1, cy);
    ctx.lineTo(lineX1 + (lineX2 - lineX1) * Math.max(0.05, p), cy);
    ctx.stroke();

    // Endpoints & center calibration tick
    ctx.fillStyle = C.inkBorder;
    ctx.beginPath();
    ctx.arc(lineX1, cy, 2.5, 0, Math.PI * 2);
    ctx.arc(lineX2, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();

    const midX = (lineX1 + lineX2) * 0.5;
    ctx.strokeStyle = C.burnt;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, cy - 8);
    ctx.lineTo(midX, cy + 8);
    ctx.stroke();

    // Node A & B
    hardShadowBox(ctx, leftX, cy - nodeH * 0.5, nodeW, nodeH, C.surfaceVariant, C.inkBorder, 1);
    fittedText(ctx, d.pointA || 'POINT_A', leftX + nodeW * 0.5, cy - 2, nodeW - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    fittedText(ctx, d.timeA || '0.00ms', leftX + nodeW * 0.5, cy + 12, nodeW - 10, `500 10px ${FONT.mono}`, C.ink, 'center');

    hardShadowBox(ctx, rightX, cy - nodeH * 0.5, nodeW, nodeH, C.surfaceVariant, C.inkBorder, 1);
    fittedText(ctx, d.pointB || 'POINT_B', rightX + nodeW * 0.5, cy - 2, nodeW - 10, `500 10px ${FONT.mono}`, C.muted, 'center');
    fittedText(ctx, d.timeB || '+16.6ms', rightX + nodeW * 0.5, cy + 12, nodeW - 10, `500 10px ${FONT.mono}`, C.ink, 'center');

    // Center badge
    const pillW = Math.min(132, Math.max(70, (lineX2 - lineX1) * 0.7));
    ctx.fillStyle = C.surfaceVariant;
    ctx.fillRect(midX - pillW * 0.5, cy - 10, pillW, 20);
    fittedText(ctx, d.distLabel || '172.0 PX [DIRECT]', midX, cy + 4, pillW - 8, `500 10px ${FONT.mono}`, C.muted, 'center');
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 06 Study 07 — Cross-Domain Handoff (Crate -> Migrating Waybill -> Ledger Audit)
 */
export function crossDomainHandoff(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('crossDomainHandoff');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w + 4, rect.h + 4);
    ctx.clip();

    const s = drawSheet6Shell(ctx, rect, '07', d.title || 'CROSS-DOMAIN HANDOFF', d.tag || '[CANVAS MIGRATION]');
    ctx.fillStyle = C.card;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    const pad = 10;
    fittedText(ctx, d.domain1 || 'DOMAIN 01: LOGISTICS CRATE', s.x + pad, s.y + 18, s.w * 0.46, `500 10px ${FONT.mono}`, C.ink);
    fittedText(ctx, d.domain2 || 'DOMAIN 02: LEDGER AUDIT', s.x + s.w - pad, s.y + 18, s.w * 0.46, `500 10px ${FONT.mono}`, C.burnt, 'right');

    const stage = { x: s.x + pad, y: s.y + 24, w: s.w - pad * 2, h: Math.max(70, s.h - 50) };
    ctx.fillStyle = C.bg;
    ctx.fillRect(stage.x, stage.y, stage.w, stage.h);

    const colW = Math.min(118, stage.w * 0.30);
    const colH = Math.min(stage.h - 16, 118);
    const colY = stage.y + (stage.h - colH) * 0.5;

    // Left: Crate mockup
    const cx = stage.x + 10;
    hardShadowBox(ctx, cx, colY, colW, colH, C.surfaceVariant, C.inkBorder, 2);
    fittedText(ctx, d.crateLabel || 'CRATE 41', cx + 8, colY + 16, colW - 24, `500 10px ${FONT.mono}`, C.ink);
    ctx.fillStyle = C.burnt;
    ctx.fillRect(cx + colW - 14, colY + 10, 6, 6);
    ctx.fillStyle = 'rgba(199,199,192,0.7)';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(cx + 8, colY + colH * 0.42 + r * 8, colW - 16, 3);
    }
    fittedText(ctx, d.crateMeta || 'FRAGILE_EXP', cx + 8, colY + colH - 8, colW - 16, `500 10px ${FONT.mono}`, C.muted);

    // Right: Ledger column
    const lx = stage.x + stage.w - 10 - colW;
    hardShadowBox(ctx, lx, colY, colW, colH, C.surfaceHigh, C.inkBorder, 2);
    fittedText(ctx, d.ledgerLabel || 'LEDGER #08', lx + 8, colY + 16, colW - 28, `500 10px ${FONT.mono}`, C.burnt);
    drawBookIcon(ctx, lx + colW - 20, colY + 8, 12, C.ink);
    hardShadowBox(ctx, lx + 8, colY + colH * 0.38, colW - 16, 7, C.bg, C.inkBorder, 1);
    hardShadowBox(ctx, lx + 8, colY + colH * 0.38 + 13, colW - 16, 7, C.bg, C.inkBorder, 1);
    ctx.fillStyle = C.black;
    ctx.fillRect(lx + 8, colY + colH * 0.38 + 26, (colW - 16) * 0.75, 7);
    fittedText(ctx, d.ledgerMeta || 'LOG RECORDED', lx + 8, colY + colH - 8, colW - 16, `500 10px ${FONT.mono}`, C.ink);

    // Migrating tilted waybill slip
    const slipW = Math.min(118, stage.w * 0.32);
    const slipH = 44;
    const travelStart = cx + colW * 0.65;
    const travelEnd = stage.x + stage.w * 0.5;
    const sx = travelStart + (travelEnd - travelStart) * p;
    const sy = stage.y + stage.h * 0.52;

    ctx.save();
    try {
      ctx.translate(sx, sy);
      ctx.rotate((-6 * Math.PI) / 180);
      hardShadowBox(ctx, -slipW * 0.5, -slipH * 0.5, slipW, slipH, C.signal, C.inkBorder, 3);
      drawReceiptIcon(ctx, -slipW * 0.5 + 7, -slipH * 0.5 + 7, 11, C.onSignal);
      fittedText(ctx, d.waybillId || 'WAYBILL-990', -slipW * 0.5 + 22, -slipH * 0.5 + 17, slipW - 28, `500 10px ${FONT.mono}`, C.onSignal);
      fittedText(ctx, d.waybillStatus || 'STATUS: DETACHED', -slipW * 0.5 + 7, slipH * 0.5 - 8, slipW - 14, `500 9px ${FONT.mono}`, C.onSignal);
    } finally {
      ctx.restore();
    }

    fittedText(ctx, d.footerLeft || 'PARALLAX FACTOR: 1.42x', s.x + pad, s.y + s.h - 6, s.w * 0.45, `500 10px ${FONT.mono}`, C.muted);
    fittedText(ctx, d.footerRight || 'PERSISTENT ID: WBL-990-2D', s.x + s.w - pad, s.y + s.h - 6, s.w * 0.52, `500 10px ${FONT.mono}`, C.ink, 'right');
  } finally {
    ctx.restore();
  }
}

// ============================================================================
// SHEET 07 — 8 CUT & TRANSITION PRIMITIVES
// ============================================================================

function drawCutShell(ctx, rect, typeTag, title, data = {}) {
  if (data.stageOnly) {
    return { x: rect.x, y: rect.y, w: rect.w, h: rect.h, stageOnly: true };
  }
  ctx.recordEchoPanel?.(rect);
  const pad = Math.max(8, Math.min(14, rect.w * 0.025));
  const hdrH = 40;
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, C.card, null, 0);

  const bx = rect.x + pad;
  const by = rect.y + pad;
  const bw = rect.w - pad * 2;
  const tagW = Math.min(bw, Math.max(120, typeTag.length * 7.2 + 16));
  ctx.fillStyle = C.black;
  ctx.fillRect(bx, by, tagW, 16);
  fittedText(ctx, typeTag, bx + 6, by + 12, tagW - 12, `500 10px ${FONT.mono}`, C.white);
  fittedText(ctx, title, bx, by + 35, bw, `800 18px ${FONT.display}`, C.ink);

  return {
    x: bx,
    y: by + hdrH + 4,
    w: bw,
    h: Math.max(40, rect.h - pad * 2 - hdrH - 4),
    stageOnly: false,
  };
}

function drawSeamChip(ctx, x, y, text) {
  const w = Math.max(96, text.length * 6.5 + 12);
  ctx.fillStyle = 'rgba(251,249,242,0.92)';
  ctx.fillRect(x, y, w, 16);
  fittedText(ctx, text, x + 6, y + 11.5, w - 12, `500 9px ${FONT.mono}`, C.ink);
}

/**
 * Sheet 07 Type 01 — Cognitive Hard Cut (instant 0ms semantic question -> forensic macro inversion)
 */
export function cognitiveHardCut(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('cognitiveHardCut');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= (d.cutAt ?? 0.5);

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 01 // INSTANT SEAM', d.title || '01. THE COGNITIVE HARD CUT', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      if (!showB) {
        if (typeof d.drawA === 'function') {
          d.drawA(ctx, s, p);
        } else {
          ctx.fillStyle = C.bg;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          const cx = s.x + s.w * 0.5;
          fittedText(ctx, d.promptTag || 'FRAME A // OUTGOING PROMPT', cx, s.y + s.h * 0.25, s.w - 24, `500 10px ${FONT.mono}`, C.burnt, 'center');
          const fs = Math.max(18, Math.min(28, Math.round(s.h * 0.17)));
          fittedText(ctx, d.question || '"WHAT LIES AT CRITICAL DEPTH?"', cx, s.y + s.h * 0.54, s.w - 28, `800 ${fs}px ${FONT.display}`, C.ink, 'center');
          fittedText(ctx, d.resolvingTag || '[ 00:00:11 // RESOLVING ]', cx, s.y + s.h * 0.73, s.w - 24, `500 10px ${FONT.mono}`, C.muted, 'center');
        }
      } else {
        if (typeof d.drawB === 'function') {
          d.drawB(ctx, s, p);
        } else {
          ctx.fillStyle = C.inkBorder;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          fittedText(ctx, d.specimenTag || 'FRAME B // INCOMING SPECIMEN', s.x + 12, s.y + 18, s.w * 0.6, `500 10px ${FONT.mono}`, C.burnt);
          fittedText(ctx, d.macroTag || 'MACRO: 800X', s.x + s.w - 12, s.y + 18, s.w * 0.34, `500 10px ${FONT.mono}`, C.burnt, 'right');

          const cx = s.x + s.w * 0.5;
          const cy = s.y + s.h * 0.5;
          const r = Math.min(s.w, s.h) * 0.26;
          ctx.strokeStyle = C.signal;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 2]);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
          ctx.stroke();
          drawCrosshair(ctx, cx, cy, r * 0.85, C.signal, 1);
          ctx.fillStyle = C.signal;
          ctx.fillRect(cx - 5, cy - 5, 10, 10);

          fittedText(ctx, d.fractureTag || 'FRACTURE // 0.04MM', cx + r + 8, cy - r * 0.4, s.w * 0.35, `500 9px ${FONT.mono}`, PAL.mutedDark);
          fittedText(ctx, d.answerTag || 'ANSWER: COLD SHEAR NUCLEUS', cx, s.stageOnly ? s.y + s.h - 14 : s.y + s.h - 32, s.w - 24, `500 10px ${FONT.mono}`, C.surfaceDim, 'center');
        }
      }

      if (!s.stageOnly) {
        drawSeamChip(ctx, s.x + 8, s.y + s.h - 22, d.seamText || 'SEAM TIME: 0ms // INVERSION [100%->0%]');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 02 — Shape Match Cut (isomorphic 1:1 contour resonance on central registration axis)
 */
export function shapeMatchCut(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('shapeMatchCut');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= 0.5;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 02 // GEOMETRIC ANCHOR', d.title || '02. SHAPE MATCH (ISOMORPHIC)', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      ctx.fillStyle = C.surfaceDim;
      ctx.fillRect(s.x, s.y, s.w, s.h);

      const cx = s.x + s.w * 0.5;
      const cy = s.y + s.h * 0.45;
      const boxSz = Math.min(88, s.h * 0.52, s.w * 0.36);

      if (!showB) {
        const sc = p < 0.5 ? 1 - 0.15 * clamp01(p * 2) : 1;
        if (typeof d.drawA === 'function') {
          ctx.save();
          try {
            ctx.translate(cx, cy);
            ctx.scale(sc, sc);
            ctx.translate(-cx, -cy);
            d.drawA(ctx, s, p);
          } finally {
            ctx.restore();
          }
        } else {
          ctx.save();
          try {
            ctx.translate(cx, cy);
            ctx.scale(sc, sc);
            ctx.fillStyle = C.black;
            ctx.fillRect(-boxSz * 0.5, -boxSz * 0.5, boxSz, boxSz);
            fittedText(ctx, d.solidLabel || 'SOLID', 0, -2, boxSz - 10, `500 10px ${FONT.mono}`, C.white, 'center');
            fittedText(ctx, d.solidSub || 'ENCLOSURE', 0, 12, boxSz - 10, `500 10px ${FONT.mono}`, C.white, 'center');
          } finally {
            ctx.restore();
          }
          fittedText(ctx, d.outgoingLabel || 'CHASSIS PAYLOAD // OUTGOING', cx, cy + boxSz * 0.5 + 18, s.w - 20, `500 10px ${FONT.mono}`, C.muted, 'center');
        }
      } else {
        const sc = p >= 0.5 ? 1.15 - 0.15 * easeMaskReveal((p - 0.5) * 2) : 1;
        if (typeof d.drawB === 'function') {
          ctx.save();
          try {
            ctx.translate(cx, cy);
            ctx.scale(sc, sc);
            ctx.translate(-cx, -cy);
            d.drawB(ctx, s, p);
          } finally {
            ctx.restore();
          }
        } else {
          ctx.save();
          try {
            ctx.translate(cx, cy);
            ctx.scale(sc, sc);
            ctx.fillStyle = C.bg;
            ctx.fillRect(-boxSz * 0.5, -boxSz * 0.5, boxSz, boxSz);
            ctx.strokeStyle = C.burnt;
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.rect(-boxSz * 0.5 + 4, -boxSz * 0.5 + 4, boxSz - 8, boxSz - 8);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-boxSz * 0.5 + 4, -boxSz * 0.5 + 4);
            ctx.lineTo(boxSz * 0.5 - 4, boxSz * 0.5 - 4);
            ctx.moveTo(boxSz * 0.5 - 4, -boxSz * 0.5 + 4);
            ctx.lineTo(-boxSz * 0.5 + 4, boxSz * 0.5 - 4);
            ctx.stroke();
            ctx.fillStyle = 'rgba(240,120,74,0.45)';
            ctx.beginPath();
            ctx.arc(0, 0, boxSz * 0.16, 0, Math.PI * 2);
            ctx.fill();
          } finally {
            ctx.restore();
          }
          fittedText(ctx, d.incomingLabel || 'SCHEMATIC INTERNALS // INCOMING', cx, cy + boxSz * 0.5 + 18, s.w - 20, `500 10px ${FONT.mono}`, C.burnt, 'center');
        }
      }

      // Persistent center axis crosshair across the seam
      drawCrosshair(ctx, cx, cy, 16, C.signal, 1.5);
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 03 — Cut on Action (continuous downward lever momentum across wide -> macro seam)
 */
export function cutOnAction(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('cutOnAction');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= 0.5;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 03 // VECTOR PERSISTENCE', d.title || '03. CUT ON ACTION (LEVER DROP)', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      ctx.fillStyle = showB ? C.surface : C.surfaceDim;
      ctx.fillRect(s.x, s.y, s.w, s.h);

      if (!showB) {
        if (typeof d.drawA === 'function') {
          d.drawA(ctx, s, p);
        } else {
          const tx = s.x + 22;
          const tw = s.w - 44;
          const ty = s.y + s.h * 0.42;
          fittedText(ctx, d.shotALabel || 'SHOT A // WIDE ACTUATION', tx, ty - 10, tw * 0.65, `500 10px ${FONT.mono}`, C.muted);
          fittedText(ctx, d.angleLabel || 'ANGLE: 45° ↘', tx + tw, ty - 10, tw * 0.34, `500 10px ${FONT.mono}`, C.burnt, 'right');

          ctx.fillStyle = C.bg;
          ctx.fillRect(tx, ty, tw, 40);

          const angDeg = -45 + 65 * clamp01(p * 2);
          ctx.save();
          try {
            ctx.translate(tx + 14, ty + 20);
            ctx.rotate((angDeg * Math.PI) / 180);
            ctx.fillStyle = C.black;
            ctx.fillRect(0, -7, Math.min(64, tw * 0.32), 14);
          } finally {
            ctx.restore();
          }

          ctx.fillStyle = C.signal;
          ctx.beginPath();
          ctx.arc(tx + tw - 22, ty + 20, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        if (typeof d.drawB === 'function') {
          d.drawB(ctx, s, p);
        } else {
          const tx = s.x + 22;
          const tw = s.w - 44;
          const ty = s.y + s.h * 0.38;
          fittedText(ctx, d.shotBLabel || 'SHOT B // CLOSE IMPACT CONTACT', tx, ty - 10, tw * 0.65, `500 10px ${FONT.mono}`, C.burnt);
          fittedText(ctx, d.vecLabel || 'VECTOR: ↘ PERSISTENT', tx + tw, ty - 10, tw * 0.34, `500 10px ${FONT.mono}`, C.burnt, 'right');

          ctx.fillStyle = C.black;
          ctx.fillRect(tx, ty, tw, 52);
          const plungerDrop = 12 * easeMaskReveal((p - 0.5) * 2);
          ctx.fillStyle = C.burnt;
          ctx.fillRect(tx + 16, ty + 8 + plungerDrop, Math.min(84, tw * 0.36), 20);
          fittedText(ctx, d.detentLabel || 'SEAT DETENT // LOCK', tx + tw - 16, ty + 30, tw * 0.5, `500 10px ${FONT.mono}`, C.white, 'right');
        }
      }

      if (!s.stageOnly) {
        drawSeamChip(ctx, s.x + 8, s.y + s.h - 22, d.seamText || 'VELOCITY SEAM: CONTINUOUS 1400px/s');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 04 — Macro Insert Cut (1.0X assembly view -> 40X shear fracture inspection)
 */
export function macroInsertCut(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('macroInsertCut');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= 0.5;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 04 // RESOLUTION JUMP', d.title || '04. MACRO INSERT (FRACTURE)', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      if (!showB) {
        if (typeof d.drawA === 'function') {
          d.drawA(ctx, s, p);
        } else {
          ctx.fillStyle = C.surfaceDim;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          const cw = Math.min(168, s.w * 0.56);
          const ch = Math.min(80, s.h * 0.54);
          const cx = s.x + (s.w - cw) * 0.5;
          const cy = s.y + (s.h - ch) * 0.54;
          hardShadowBox(ctx, cx, cy, cw, ch, C.bg, C.inkBorder, 1);
          fittedText(ctx, d.assemblyLabel || 'ASSEMBLY 89', cx + 10, cy + 20, cw * 0.55, `500 10px ${FONT.mono}`, C.muted);
          fittedText(ctx, d.faultLabel || '● FAULT', cx + cw - 10, cy + 20, cw * 0.4, `500 10px ${FONT.mono}`, C.error, 'right');

          ctx.fillStyle = C.surfaceVariant;
          ctx.fillRect(cx + 10, cy + ch * 0.5, cw - 20, 4);
          ctx.fillStyle = C.burnt;
          ctx.fillRect(cx + cw * 0.5 - 4, cy + ch * 0.5 - 5, 8, 14);
          fittedText(ctx, d.nominalLabel || 'NOMINAL 1.0X VIEW', cx + cw * 0.5, cy + ch - 12, cw - 20, `500 10px ${FONT.mono}`, C.ink, 'center');
        }
      } else {
        if (typeof d.drawB === 'function') {
          d.drawB(ctx, s, p);
        } else {
          ctx.fillStyle = C.black;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          const vx = s.x + 20;
          const vy = s.y + s.h * 0.24;
          const sz = Math.min(72, s.h * 0.54);
          ctx.strokeStyle = C.signal;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(vx + sz * 0.1, vy + sz * 0.2);
          ctx.lineTo(vx + sz * 0.4, vy + sz * 0.5);
          ctx.lineTo(vx + sz * 0.35, vy + sz * 0.6);
          ctx.lineTo(vx + sz * 0.6, vy + sz * 0.8);
          ctx.lineTo(vx + sz * 0.9, vy + sz * 0.9);
          ctx.stroke();

          ctx.fillStyle = C.burnt;
          ctx.beginPath();
          ctx.arc(vx + sz * 0.4, vy + sz * 0.5, 6, 0, Math.PI * 2);
          ctx.fill();

          const tx = vx + sz + 14;
          const tw = s.x + s.w - tx - 14;
          fittedText(ctx, d.micronLabel || 'MICRON PROFILE: 0.40MM', tx, vy + sz * 0.3, tw, `500 10px ${FONT.mono}`, C.burnt);
          fittedText(ctx, d.stressLabel || 'SHEAR CRACK STRESS', tx, vy + sz * 0.54, tw, `500 11px ${FONT.mono}`, C.white);
          fittedText(ctx, d.latLabel || 'LATITUDE: 44.187 // FAULT DETECTED', tx, vy + sz * 0.78, tw, `500 9px ${FONT.mono}`, PAL.mutedDark);
        }
      }

      if (!s.stageOnly) {
        const pw = 128;
        ctx.fillStyle = C.burnt;
        ctx.fillRect(s.x + s.w - pw - 8, s.y + 8, pw, 16);
        fittedText(ctx, d.magBadge || 'MAGNIFICATION: 40X', s.x + s.w - pw * 0.5 - 8, s.y + 19.5, pw - 8, `500 9px ${FONT.mono}`, C.white, 'center');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 05 — Direction Carry Cut (continuous X-axis velocity across screen exit -> entry)
 */
export function directionCarryCut(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('directionCarryCut');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= 0.5;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 05 // MOMENTUM CARRY', d.title || '05. DIRECTION CARRY (X-AXIS)', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      ctx.fillStyle = showB ? C.surface : C.surfaceDim;
      ctx.fillRect(s.x, s.y, s.w, s.h);

      const tx = s.x + 14;
      const tw = s.w - 28;
      const th = 46;
      const ty = s.y + (s.h - th) * 0.45;
      const bw = Math.min(72, tw * 0.25);
      const bh = 30;

      if (!showB) {
        if (typeof d.drawA === 'function') {
          d.drawA(ctx, s, p);
        } else {
          ctx.fillStyle = C.bg;
          ctx.fillRect(tx, ty, tw, th);
          const bx = tx + 6 + (tw - bw * 0.35) * clamp01(p * 2);
          ctx.fillStyle = C.black;
          ctx.fillRect(bx, ty + (th - bh) * 0.5, bw, bh);
          fittedText(ctx, d.carrierLabel || 'CARRIER', bx + bw * 0.5, ty + th * 0.5 + 4, bw - 8, `500 10px ${FONT.mono}`, C.white, 'center');
          fittedText(ctx, 'SEAM EXIT →', tx + tw - 8, ty + th * 0.5 + 4, 96, `500 10px ${FONT.mono}`, C.muted, 'right');
        }
      } else {
        if (typeof d.drawB === 'function') {
          d.drawB(ctx, s, p);
        } else {
          ctx.fillStyle = C.inkBorder;
          ctx.fillRect(tx, ty, tw, th);
          const enter = easeMaskReveal((p - 0.5) * 2);
          const bx = tx - bw + (bw + tw * 0.54) * enter;
          ctx.fillStyle = C.burnt;
          ctx.fillRect(bx, ty + (th - bh) * 0.5, bw, bh);
          fittedText(ctx, d.payloadLabel || 'PAYLOAD', bx + bw * 0.5, ty + th * 0.5 + 4, bw - 8, `500 10px ${FONT.mono}`, C.white, 'center');
          fittedText(ctx, '→ SEAM ENTERED', tx + tw - 10, ty + th * 0.5 + 4, 112, `500 10px ${FONT.mono}`, C.signal, 'right');
        }
      }

      if (!s.stageOnly) {
        drawSeamChip(ctx, s.x + 8, s.y + s.h - 22, d.seamText || 'VECTOR: [ +1.0, 0.0 ] // PARALLAX LOCKED');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 06 — Mechanical Evidence Shutter (rectilinear blade wipe exposing truth layer)
 */
export function mechanicalEvidenceShutter(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('mechanicalEvidenceShutter');
  const d = data || {};
  const p = normProgress(progress);
  const wipe = easeMaskReveal(d.bladeProgress ?? p);

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 06 // PLANAR SLICE', d.title || '06. MECHANICAL EVIDENCE SHUTTER', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      // Underlying truth layer
      if (typeof d.drawB === 'function') {
        d.drawB(ctx, s, p);
      } else {
        ctx.fillStyle = C.inkBorder;
        ctx.fillRect(s.x, s.y, s.w, s.h);
        fittedText(ctx, d.truthTag || 'SUB-SURFACE REALITY // TRUTH LAYER', s.x + 14, s.y + s.h * 0.28, s.w - 28, `500 10px ${FONT.mono}`, C.burnt);
        const fs = Math.max(18, Math.min(26, Math.round(s.h * 0.17)));
        fittedText(ctx, d.truthHeadline || 'ALL PARAMETERS NOMINAL', s.x + 14, s.y + s.h * 0.54, s.w - 28, `800 ${fs}px ${FONT.display}`, C.white);
        fittedText(ctx, d.truthMeta || 'FLUX: 94.2%   TEMP: 198K   LOCK: CONFIRMED', s.x + 14, s.y + s.h * 0.74, s.w - 28, `500 10px ${FONT.mono}`, PAL.mutedDark);
      }

      // Sliding shutter blade (slides left as wipe goes 0 -> 1)
      const bladeX = s.x - s.w * wipe;
      if (wipe < 0.999) {
        ctx.save();
        try {
          ctx.beginPath();
          ctx.rect(s.x, s.y, Math.max(0, s.w * (1 - wipe)), s.h);
          ctx.clip();
          ctx.translate(bladeX - s.x, 0);
          if (typeof d.drawA === 'function') {
            d.drawA(ctx, s, p);
          } else {
            ctx.fillStyle = C.bg;
            ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = C.signal;
            ctx.fillRect(s.x + 14, s.y + 18, 168, 16);
            fittedText(ctx, d.maskBadge || 'OBSCURED OBSERVER STATE', s.x + 98, s.y + 30, 160, `500 9px ${FONT.mono}`, C.onSignal, 'center');
            fittedText(ctx, d.maskMeta || 'METADATA ENCRYPTED', s.x + s.w - 14, s.y + 30, s.w * 0.36, `500 10px ${FONT.mono}`, C.muted, 'right');

            ctx.fillStyle = C.surfaceHigh;
            ctx.fillRect(s.x + 14, s.y + 42, s.w - 28, 36);
            fittedText(ctx, d.maskTitle || 'SURFACE HOUSING // MASK 01', s.x + 26, s.y + 66, s.w - 52, `800 16px ${FONT.display}`, C.ink);
            fittedText(ctx, d.bladeVel || 'BLADE VELOCITY: 2400MM/S', s.x + 14, s.y + 98, s.w - 28, `500 10px ${FONT.mono}`, C.burnt);
          }
        } finally {
          ctx.restore();
        }
      }

      // Cutting edge line
      const edgeX = s.x + s.w * (1 - wipe);
      if (wipe > 0.01 && wipe < 0.99) {
        ctx.fillStyle = C.burnt;
        ctx.fillRect(edgeX - 2, s.y, 4, s.h);
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 07 — Planar Co-Axial Push (horizontal shared-horizon relocation)
 */
export function planarCoaxialPush(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('planarCoaxialPush');
  const d = data || {};
  const p = easeMaskReveal(normProgress(progress));

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 07 // ORTHOGONAL SHIFT', d.title || '07. PLANAR CO-AXIAL PUSH', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      const shift = s.w * p;
      // Slide A
      if (p < 0.999) {
        ctx.save();
        try {
          ctx.translate(-shift, 0);
          if (typeof d.drawA === 'function') {
            d.drawA(ctx, s, p);
          } else {
            ctx.fillStyle = C.bg;
            ctx.fillRect(s.x, s.y, s.w, s.h);
            fittedText(ctx, d.matrixA || 'POSITION MATRIX [01, A]', s.x + 14, s.y + 22, s.w * 0.6, `500 10px ${FONT.mono}`, C.muted);
            ctx.fillStyle = C.black;
            ctx.fillRect(s.x + s.w - 74, s.y + 10, 60, 16);
            fittedText(ctx, 'CANVAS 01', s.x + s.w - 44, s.y + 21, 52, `500 9px ${FONT.mono}`, C.white, 'center');
            const fs = Math.max(20, Math.min(28, Math.round(s.h * 0.19)));
            fittedText(ctx, d.deckA || 'WEST TEST DECK', s.x + 14, s.y + s.h * 0.56, s.w - 28, `800 ${fs}px ${FONT.display}`, C.ink);
            fittedText(ctx, d.horizonA || 'SHARED HORIZON LINE: 68.0°', s.x + 14, s.y + s.h - 14, s.w * 0.6, `500 10px ${FONT.mono}`, C.burnt);
          }
        } finally {
          ctx.restore();
        }
      }

      // Slide B
      if (p > 0.001) {
        ctx.save();
        try {
          ctx.translate(s.w - shift, 0);
          if (typeof d.drawB === 'function') {
            d.drawB(ctx, s, p);
          } else {
            ctx.fillStyle = C.surfaceHigh;
            ctx.fillRect(s.x, s.y, s.w, s.h);
            fittedText(ctx, d.matrixB || 'POSITION MATRIX [02, B]', s.x + 14, s.y + 22, s.w * 0.6, `500 10px ${FONT.mono}`, C.burnt);
            ctx.fillStyle = C.burnt;
            ctx.fillRect(s.x + s.w - 74, s.y + 10, 60, 16);
            fittedText(ctx, 'CANVAS 02', s.x + s.w - 44, s.y + 21, 52, `500 9px ${FONT.mono}`, C.white, 'center');
            const fs = Math.max(20, Math.min(28, Math.round(s.h * 0.19)));
            fittedText(ctx, d.deckB || 'EAST CALIBRATION PIT', s.x + 14, s.y + s.h * 0.56, s.w - 28, `800 ${fs}px ${FONT.display}`, C.ink);
            fittedText(ctx, d.horizonB || 'ORTHOGONAL DISPLACEMENT: 120M', s.x + 14, s.y + s.h - 14, s.w * 0.65, `500 10px ${FONT.mono}`, C.muted);
          }
        } finally {
          ctx.restore();
        }
      }

      if (!s.stageOnly) {
        drawSeamChip(ctx, s.x + s.w - 118, s.y + s.h - 22, d.axisBadge || 'AXIS: DUAL EQUATOR');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Sheet 07 Type 08 — Short Masked Overlap (background cut bridged by persistent central reticle)
 */
export function shortMaskedOverlap(ctx, rect, data = {}, progress = 1) {
  if (!validRect(ctx, rect)) return;
  ctx.recordEchoWidget?.('shortMaskedOverlap');
  const d = data || {};
  const p = normProgress(progress);
  const showB = d.phase === 'b' ? true : d.phase === 'a' ? false : p >= 0.5;

  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    const s = drawCutShell(ctx, rect, d.typeTag || 'TYPE 08 // RETICLE ANCHOR', d.title || '08. SHORT MASKED OVERLAP', d);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(s.x, s.y, s.w, s.h);
      ctx.clip();

      const cutY = s.stageOnly ? s.y + s.h - 14 : s.y + s.h - 32;
      if (!showB) {
        if (typeof d.drawA === 'function') {
          d.drawA(ctx, s, p);
        } else {
          ctx.fillStyle = C.bg;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          fittedText(ctx, d.zoneALabel || 'ZONE 1 // TERRESTRIAL ENVIRONMENT', s.x + 14, s.y + 22, s.w - 28, `500 10px ${FONT.mono}`, C.muted);
          fittedText(ctx, d.titleA || 'TOPOGRAPHIC SURVEY GROUND', s.x + 14, s.y + s.h * 0.52, s.w - 28, `800 19px ${FONT.display}`, C.ink);
          fittedText(ctx, d.cutA || 'BACKGROUND CUT POINT: T+08F', s.x + 14, cutY, s.w - 28, `500 10px ${FONT.mono}`, C.muted);
        }
      } else {
        if (typeof d.drawB === 'function') {
          d.drawB(ctx, s, p);
        } else {
          ctx.fillStyle = C.inkBorder;
          ctx.fillRect(s.x, s.y, s.w, s.h);
          fittedText(ctx, d.zoneBLabel || 'ZONE 2 // UNDERWATER SUBSTRATE', s.x + 14, s.y + 22, s.w - 28, `500 10px ${FONT.mono}`, C.burnt);
          fittedText(ctx, d.titleB || 'HYDROSTATIC VESSEL INTERIOR', s.x + 14, s.y + s.h * 0.52, s.w - 28, `800 19px ${FONT.display}`, C.white);
          fittedText(ctx, d.cutB || 'ANCHOR SURVIVES TRANSITION', s.x + 14, cutY, s.w - 28, `500 10px ${FONT.mono}`, C.surfaceDim);
        }
      }

      // Persistent focal reticle above the background cut
      const cx = s.x + s.w * 0.5;
      const cy = s.y + s.h * 0.5;
      const rs = Math.min(54, s.h * 0.36);
      ctx.fillStyle = 'rgba(240,120,74,0.22)';
      ctx.fillRect(cx - rs * 0.5, cy - rs * 0.5, rs, rs);
      drawFocusReticle(ctx, cx, cy, rs * 0.62, C.burnt, 2.2);

      const tagW = 112;
      ctx.fillStyle = C.burnt;
      ctx.fillRect(cx - tagW * 0.5, cy - rs * 0.5 - 12, tagW, 14);
      fittedText(ctx, d.anchorLabel || 'PERSISTENT ANCHOR', cx, cy - rs * 0.5 - 2, tagW - 6, `500 9px ${FONT.mono}`, C.white, 'center');

      if (!s.stageOnly) {
        drawSeamChip(ctx, s.x + 8, s.y + s.h - 22, d.retentionBadge || 'TARGET RETENTION: 100%');
      }
    } finally {
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}
