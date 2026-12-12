// ECHO Engine — Stitch Sheets 08 & 09: Stylised Caption Beats & Video Proof Comparisons (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal } from './motion.js';

function validRect(rect, ctx) {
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

function safeData(data) {
  return data && typeof data === 'object' ? data : {};
}

function safeProgress(progress) {
  return clamp01(Number.isFinite(progress) ? progress : 1);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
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

function fillRectBox(ctx, x, y, w, h, fill, border = null, lineWidth = 2) {
  ctx.save();
  try {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.stroke();
    }
  } finally {
    ctx.restore();
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawClippedStage(ctx, rect, bg, drawBody) {
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    drawBody();
  } finally {
    ctx.restore();
  }
}

function drawSpacedLine(ctx, text, cx, cy, fontSize, weight, family, color, letterSpacingPx, maxW) {
  const str = String(text);
  const chars = Array.from(str);
  if (chars.length === 0) return;

  ctx.save();
  try {
    let fs = fontSize;
    let ls = letterSpacingPx;
    ctx.font = `${weight} ${fs.toFixed(2)}px ${family}`;
    const measureTotal = () => {
      let sum = 0;
      for (let i = 0; i < chars.length; i++) {
        sum += ctx.measureText(chars[i]).width;
        if (i < chars.length - 1) sum += ls;
      }
      return sum;
    };
    let totalW = measureTotal();
    if (maxW > 0 && totalW > maxW) {
      const ratio = maxW / totalW;
      fs = Math.max(14, fs * ratio);
      ls = ls * ratio;
      ctx.font = `${weight} ${fs.toFixed(2)}px ${family}`;
      totalW = measureTotal();
    }

    let cursor = cx - totalW * 0.5;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      ctx.fillText(ch, cursor, cy);
      cursor += ctx.measureText(ch).width + ls;
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Shared layout & renderer for inline single-line 3-segment caption beats (T-04, T-05, T-06).
 */
function drawInlinePhraseBeat(ctx, rect, opts) {
  const {
    bg,
    fg,
    before,
    target,
    after,
    accentBg = PAL.signal,
    accentFg = PAL.onSignal,
    highlightProgress = 0,
    wipeProgress = 1,
    targetScale = 1,
    showBox = false,
    boxBorder = null,
    useTargetBgDuringScale = false,
  } = opts;

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(20, rect.w * 0.06);
    const maxW = Math.max(40, rect.w - padX * 2);
    let fs = clamp(rect.h * 0.24, 22, 92);

    const segBefore = before ? `${before} ` : '';
    const segTarget = String(target || '');
    const segAfter = after ? ` ${after}` : '';

    ctx.font = `800 ${fs.toFixed(2)}px ${FONT.display}`;
    const measureW = (size) => {
      ctx.font = `800 ${size.toFixed(2)}px ${FONT.display}`;
      const wB = segBefore ? ctx.measureText(segBefore).width : 0;
      const wA = segAfter ? ctx.measureText(segAfter).width : 0;
      ctx.font = `900 ${size.toFixed(2)}px ${FONT.display}`;
      const wT = ctx.measureText(segTarget).width;
      const boxPadX = Math.max(10, size * 0.22);
      return { wB, wT, wA, boxPadX, total: wB + wT + wA + boxPadX * 2.2 };
    };

    let m = measureW(fs);
    if (m.total > maxW) {
      fs = Math.max(16, fs * (maxW / m.total));
      m = measureW(fs);
    }

    const boxPadX = m.boxPadX;
    const boxPadY = Math.max(6, fs * 0.16);
    const startX = rect.x + (rect.w - m.total) * 0.5;
    const baselineY = rect.y + rect.h * 0.5 + fs * 0.34;

    // Surrounding words
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 ${fs.toFixed(2)}px ${FONT.display}`;
    ctx.fillStyle = fg;
    if (segBefore) ctx.fillText(segBefore, startX, baselineY);
    const targetTextX = startX + m.wB + boxPadX;
    if (segAfter) ctx.fillText(segAfter, targetTextX + m.wT + boxPadX * 1.2, baselineY);

    // Target box + glyph metrics
    ctx.font = `900 ${fs.toFixed(2)}px ${FONT.display}`;
    const tm = ctx.measureText(segTarget);
    const asc = tm.actualBoundingBoxAscent || fs * 0.72;
    const desc = tm.actualBoundingBoxDescent || fs * 0.14;
    const boxX = targetTextX - boxPadX * 0.65;
    const boxY = baselineY - asc - boxPadY;
    const boxW = m.wT + boxPadX * 1.3;
    const boxH = asc + desc + boxPadY * 2;
    const cx = boxX + boxW * 0.5;
    const cy = boxY + boxH * 0.5;

    ctx.save();
    try {
      if (targetScale !== 1) {
        ctx.translate(cx, cy);
        ctx.scale(targetScale, targetScale);
        ctx.translate(-cx, -cy);
      }

      if (showBox && highlightProgress > 0.01) {
        const fillW = boxW * clamp01(wipeProgress);
        if (wipeProgress < 0.999) {
          // Draw resting target first, then wipe accent box + inverted text over it
          ctx.fillStyle = fg;
          ctx.fillText(segTarget, targetTextX, baselineY);
          if (fillW > 1) {
            fillRectBox(ctx, boxX, boxY, fillW, boxH, accentBg, boxBorder);
            ctx.save();
            try {
              ctx.beginPath();
              ctx.rect(boxX, boxY, fillW, boxH);
              ctx.clip();
              ctx.fillStyle = accentFg;
              ctx.fillText(segTarget, targetTextX, baselineY);
            } finally {
              ctx.restore();
            }
          }
        } else {
          fillRectBox(ctx, boxX, boxY, boxW, boxH, accentBg, boxBorder);
          ctx.fillStyle = accentFg;
          ctx.fillText(segTarget, targetTextX, baselineY);
        }
      } else {
        if (useTargetBgDuringScale && highlightProgress > 0.01) {
          fillRectBox(ctx, boxX, boxY, boxW, boxH, accentBg);
          ctx.fillStyle = accentFg;
        } else {
          ctx.fillStyle = fg;
        }
        ctx.fillText(segTarget, targetTextX, baselineY);
      }
    } finally {
      ctx.restore();
    }
  });
}

// ============================================================================
// SHEET 08 — STYLISED ECHO CAPTIONS (T-01 through T-09)
// ============================================================================

/**
 * Sheet 08 T-01 — Asymmetric Two-Line Stack (Monolithic root word + staggered mono subline)
 */
export function asymmetricTwoLineCaptionBeat(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('asymmetricTwoLineCaptionBeat');
  const d = safeData(data);
  const p = safeProgress(progress);
  const light = d.light ?? true;
  const bg = d.bg || (light ? '#FFFFFF' : PAL.ink);
  const fg = light ? '#000000' : PAL.ivory;
  const subFg = light ? PAL.burnt : PAL.signal;
  const tagFg = light ? '#A7A39B' : '#858382';

  const pWord = easeMaskReveal(clamp01(p / 0.65));
  const pSub = easeMaskReveal(clamp01((p - 0.22) / 0.65));

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(20, rect.w * 0.06);
    const maxW = Math.max(40, rect.w - padX * 2);

    if (d.fieldTag !== false) {
      const tag = d.fieldTag || (light ? 'FIELD: PAPER' : 'FIELD: INK');
      const tagSize = clamp(rect.h * 0.048, 10, 14);
      fittedText(ctx, tag, rect.x + rect.w - Math.max(12, rect.w * 0.025), rect.y + Math.max(18, rect.h * 0.09), maxW * 0.4, `500 ${tagSize.toFixed(1)}px ${FONT.mono}`, tagFg, 'right');
    }

    const heroSize = clamp(rect.h * 0.28, 32, 108);
    const subSize = clamp(rect.h * 0.078, 11, 24);
    const gap = clamp(rect.h * 0.06, 8, 22);
    const blockH = heroSize * 0.85 + gap + subSize;
    const baseHeroY = rect.y + (rect.h - blockH) * 0.5 + heroSize * 0.82;
    const baseSubY = baseHeroY + gap + subSize * 0.7;

    const headline = String(d.headline || 'SURPLUS').toUpperCase();
    const subline = String(d.subline || '// BEYOND CALCULATED REQUIREMENT').toUpperCase();

    ctx.save();
    try {
      ctx.globalAlpha = 0.08 + 0.92 * pWord;
      const dyHero = (1 - pWord) * Math.min(18, rect.h * 0.08);
      fittedText(ctx, headline, rect.x + padX, baseHeroY + dyHero, maxW, `900 ${heroSize.toFixed(1)}px ${FONT.display}`, fg);
    } finally {
      ctx.restore();
    }

    ctx.save();
    try {
      ctx.globalAlpha = pSub;
      const dySub = (1 - pSub) * Math.min(10, rect.h * 0.05);
      fittedText(ctx, subline, rect.x + padX + 4, baseSubY + dySub, maxW - 4, `500 ${subSize.toFixed(1)}px ${FONT.mono}`, subFg);
    } finally {
      ctx.restore();
    }
  });
}

/**
 * Sheet 08 T-02 — Single Hero Line // Micro-Letter-Spacing Expansion -> Lock
 */
export function microSpacingHeroCaption(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('microSpacingHeroCaption');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);
  const light = d.light ?? false;
  const bg = d.bg || (light ? '#FFFFFF' : '#000000');
  const fg = light ? '#000000' : '#FFFFFF';
  const tagFg = light ? '#777871' : '#858382';

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(20, rect.w * 0.05);
    const maxW = Math.max(40, rect.w - padX * 2);

    if (d.fieldTag !== false) {
      const tag = d.fieldTag || (light ? 'FIELD: PAPER' : 'FIELD: INK');
      const tagSize = clamp(rect.h * 0.048, 10, 14);
      fittedText(ctx, tag, rect.x + rect.w - Math.max(12, rect.w * 0.025), rect.y + Math.max(18, rect.h * 0.09), maxW * 0.4, `500 ${tagSize.toFixed(1)}px ${FONT.mono}`, tagFg, 'right');
    }

    const text = String(d.text || 'STRUCTURAL VERIFICATION').toUpperCase();
    const fs = clamp(rect.h * 0.22, 24, 82);
    const spacingEm = 0.34 - 0.28 * e; // 0.34em -> 0.06em lock
    const lsPx = fs * spacingEm;
    const alpha = 0.38 + 0.62 * e;

    ctx.save();
    try {
      ctx.globalAlpha = alpha;
      const cx = rect.x + rect.w * 0.5;
      const cy = rect.y + rect.h * 0.52;

      // Wrap to 2 lines cleanly if narrow aspect
      const words = text.split(/\s+/).filter(Boolean);
      const shouldWrap = words.length >= 2 && rect.w < fs * text.length * 0.56;
      if (shouldWrap) {
        const mid = Math.ceil(words.length / 2);
        const line1 = words.slice(0, mid).join(' ');
        const line2 = words.slice(mid).join(' ');
        const lineStep = fs * 0.96;
        drawSpacedLine(ctx, line1, cx, cy - lineStep * 0.5, fs, 800, FONT.display, fg, lsPx, maxW);
        drawSpacedLine(ctx, line2, cx, cy + lineStep * 0.5, fs, 800, FONT.display, fg, lsPx, maxW);
      } else {
        drawSpacedLine(ctx, text, cx, cy, fs, 800, FONT.display, fg, lsPx, maxW);
      }
    } finally {
      ctx.restore();
    }
  });
}

/**
 * Sheet 08 T-03 — Hard Cut-In vs Baseline Mask Dual Comparison
 */
export function cutVsBaselineMaskCompare(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('cutVsBaselineMaskCompare');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);
  const light = d.light ?? true;
  const outerBg = d.bg || (light ? '#F0EEE7' : PAL.ink);
  const cardBg = light ? '#FFFFFF' : PAL.matte;
  const cardBorder = light ? '#DCDAD3' : PAL.ruleDark;
  const fg = light ? '#000000' : PAL.ivory;
  const muted = light ? '#777871' : '#A7A39B';

  drawClippedStage(ctx, rect, outerBg, () => {
    const pad = Math.max(8, Math.min(rect.w, rect.h) * 0.04);
    const gap = Math.max(8, rect.w * 0.02);
    const cw = (rect.w - pad * 2 - gap) * 0.5;
    const ch = rect.h - pad * 2;
    const left = { x: rect.x + pad, y: rect.y + pad, w: cw, h: ch };
    const right = { x: left.x + cw + gap, y: left.y, w: cw, h: ch };

    const labelSize = clamp(ch * 0.075, 10, 15);
    const heroSize = clamp(Math.min(ch * 0.24, cw * 0.14), 20, 62);
    const stampSize = clamp(ch * 0.068, 10, 14);

    // Left: Method A (0-frame hard cut)
    fillRectBox(ctx, left.x, left.y, left.w, left.h, cardBg, cardBorder, 1.5);
    fittedText(ctx, d.leftLabel || 'METHOD A: 0-FRAME HARD CUT', left.x + 14, left.y + 16 + labelSize * 0.5, left.w - 28, `500 ${labelSize.toFixed(1)}px ${FONT.mono}`, light ? PAL.burnt : PAL.signal);
    if (p >= 0.2) {
      fittedText(ctx, String(d.leftText || 'INSTANT IMPACT').toUpperCase(), left.x + left.w * 0.5, left.y + left.h * 0.54, left.w - 24, `900 ${heroSize.toFixed(1)}px ${FONT.display}`, fg, 'center', 'middle');
    }
    fittedText(ctx, d.leftStamp || 'FRAME: 00 [SNAP]', left.x + 14, left.y + left.h - 12, left.w - 28, `500 ${stampSize.toFixed(1)}px ${FONT.mono}`, muted);

    // Right: Method B (Baseline mask slide)
    fillRectBox(ctx, right.x, right.y, right.w, right.h, cardBg, cardBorder, 1.5);
    fittedText(ctx, d.rightLabel || 'METHOD B: BASELINE MASK', right.x + 14, right.y + 16 + labelSize * 0.5, right.w - 28, `500 ${labelSize.toFixed(1)}px ${FONT.mono}`, light ? '#464742' : '#C7C2B7');

    const maskH = heroSize * 1.15;
    const maskY = right.y + right.h * 0.54 - maskH * 0.5;
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(right.x + 8, maskY, right.w - 16, maskH);
      ctx.clip();
      const slideY = (1 - e) * maskH;
      fittedText(ctx, String(d.rightText || 'SMOOTH VECTOR').toUpperCase(), right.x + right.w * 0.5, right.y + right.h * 0.54 + slideY, right.w - 24, `900 ${heroSize.toFixed(1)}px ${FONT.display}`, fg, 'center', 'middle');
    } finally {
      ctx.restore();
    }
    fittedText(ctx, d.rightStamp || 'FRAME: 08 [EASE-OUT]', right.x + 14, right.y + right.h - 12, right.w - 28, `500 ${stampSize.toFixed(1)}px ${FONT.mono}`, muted);
  });
}

/**
 * Sheet 08 T-04 — Restrained Scale Snap (1.0 -> 1.14 -> 1.00 energetic phonetic accent)
 */
export function scaleSnapCaptionBeat(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('scaleSnapCaptionBeat');
  const d = safeData(data);
  const p = safeProgress(progress);
  const light = d.light ?? true;
  const pulse = p > 0.02 && p < 0.98 ? Math.sin(Math.PI * p) : 0;
  const scale = 1 + (d.maxScale ? d.maxScale - 1 : 0.14) * pulse;

  drawInlinePhraseBeat(ctx, rect, {
    bg: d.bg || (light ? '#FFFFFF' : PAL.ink),
    fg: light ? '#1B1C18' : PAL.ivory,
    before: d.before ?? 'PREVENT',
    target: d.target ?? 'TOTAL',
    after: d.after ?? 'FAILURE',
    accentBg: PAL.signal,
    accentFg: '#380D00',
    highlightProgress: pulse > 0.18 ? 1 : 0,
    targetScale: scale,
    showBox: false,
    useTargetBgDuringScale: true,
  });
}

/**
 * Sheet 08 T-05 — Word-Level Signal Rectangle (calibration tape wipe beneath dark glyphs)
 */
export function signalMarkerCaptionBeat(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('signalMarkerCaptionBeat');
  const d = safeData(data);
  const p = safeProgress(progress);
  const wipe = easeMaskReveal(p);
  const light = d.light ?? true;

  drawInlinePhraseBeat(ctx, rect, {
    bg: d.bg || (light ? '#FFFFFF' : PAL.ink),
    fg: light ? '#1B1C18' : PAL.ivory,
    before: d.before ?? 'PRIMARY',
    target: d.target ?? 'VECTOR',
    after: d.after ?? 'ALLOCATION',
    accentBg: PAL.signal,
    accentFg: '#1B1C18',
    highlightProgress: wipe,
    wipeProgress: wipe,
    showBox: true,
  });
}

/**
 * Sheet 08 T-06 — Paper-Field Inversion (brutalist negative snap-pop box)
 */
export function paperInversionCaptionBeat(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('paperInversionCaptionBeat');
  const d = safeData(data);
  const p = safeProgress(progress);
  const light = d.light ?? true;
  // Deterministic snap-pop: flash on -> off -> locked on
  const inverted = (p >= 0.12 && p < 0.28) || p >= 0.42;

  drawInlinePhraseBeat(ctx, rect, {
    bg: d.bg || (light ? '#FFFFFF' : PAL.ink),
    fg: light ? '#1B1C18' : PAL.ivory,
    before: d.before ?? 'THE',
    target: d.target ?? 'MECHANISM',
    after: d.after ?? 'ENGAGES',
    accentBg: light ? '#000000' : PAL.ivory,
    accentFg: light ? '#FFFFFF' : '#111110',
    highlightProgress: inverted ? 1 : 0,
    wipeProgress: 1,
    showBox: inverted,
  });
}

/**
 * Sheet 08 T-07 — Two-Thought Reveal (static anchor line + clipped resolution line)
 */
export function twoThoughtRevealCaption(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('twoThoughtRevealCaption');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);
  const light = d.light ?? false;
  const bg = d.bg || (light ? PAL.paper : '#000000');
  const leadFg = light ? '#1B1C18' : '#FFFFFF';
  const replyFg = light ? PAL.burnt : PAL.signal;

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(24, rect.w * 0.08);
    const maxW = Math.max(40, rect.w - padX * 2);
    const fs = clamp(rect.h * 0.22, 22, 72);
    const lineH = fs * 1.12;
    const totalH = lineH * 2;
    const topY = rect.y + (rect.h - totalH) * 0.5;

    const lead = String(d.lead || 'YOU ALREADY WROTE').toUpperCase();
    const reply = String(d.reply || 'THE ENDING.').toUpperCase();

    fittedText(ctx, lead, rect.x + padX, topY + fs * 0.85, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, leadFg);

    // Clipped lower track for second thought
    const clipY = topY + lineH;
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(rect.x + padX - 4, clipY, maxW + 8, lineH);
      ctx.clip();
      const offsetY = (1 - e) * lineH;
      fittedText(ctx, reply, rect.x + padX, clipY + fs * 0.85 + offsetY, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, replyFg);
    } finally {
      ctx.restore();
    }
  });
}

/**
 * Sheet 08 T-08 — Baseline Nudge & Hard Underline Rule
 */
export function baselineNudgeRuleCaption(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('baselineNudgeRuleCaption');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);
  const light = d.light ?? true;
  const bg = d.bg || (light ? '#FFFFFF' : PAL.ink);
  const fg = light ? '#1B1C18' : PAL.ivory;
  const ruleColor = light ? PAL.burnt : PAL.signal;

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(24, rect.w * 0.06);
    const maxW = Math.max(40, rect.w - padX * 2);
    let fs = clamp(rect.h * 0.13, 14, 34);
    const text = String(d.text || 'LATITUDE CONFIRMED: 45.1092°N').toUpperCase();

    ctx.font = `500 ${fs.toFixed(1)}px ${FONT.mono}`;
    let tw = ctx.measureText(text).width;
    if (tw > maxW) {
      fs = Math.max(12, fs * (maxW / tw));
      ctx.font = `500 ${fs.toFixed(1)}px ${FONT.mono}`;
      tw = ctx.measureText(text).width;
    }

    const nudgeY = -3 * e;
    const textX = rect.x + (rect.w - tw) * 0.5;
    const baselineY = rect.y + rect.h * 0.5 + fs * 0.25 + nudgeY;

    fittedText(ctx, text, textX, baselineY, maxW, `500 ${fs.toFixed(1)}px ${FONT.mono}`, fg);

    const ruleY = baselineY + Math.max(6, fs * 0.32);
    const ruleW = tw * e;
    if (ruleW > 1) {
      ctx.fillStyle = ruleColor;
      ctx.fillRect(textX, ruleY, ruleW, Math.max(2.5, fs * 0.11));
    }
  });
}

/**
 * Sheet 08 T-09 — Type-to-Object Match Cut (typographic envelope -> hard-cut schematic cross-section)
 */
export function typeToObjectMatchCut(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('typeToObjectMatchCut');
  const d = safeData(data);
  const p = safeProgress(progress);
  const isObjectPhase = d.phase === 'object' || (d.phase !== 'typography' && p >= 0.5);
  const bg = d.bg || '#000000';

  drawClippedStage(ctx, rect, bg, () => {
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.46;

    if (!isObjectPhase) {
      const fs = clamp(rect.h * 0.24, 24, 72);
      const maxW = rect.w * 0.84;
      fittedText(ctx, String(d.topWord || 'CRITICAL').toUpperCase(), cx, cy - fs * 0.42, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, '#FFFFFF', 'center', 'middle');
      fittedText(ctx, String(d.bottomWord || 'JOINT').toUpperCase(), cx, cy + fs * 0.48, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, PAL.signal, 'center', 'middle');
    } else {
      // Schematic cross-section proportional to typography bounding box
      const unit = clamp(Math.min(rect.w * 0.36, rect.h * 0.56), 60, 260);
      const blockW = unit * 1.15;
      const blockH = unit * 0.72;
      const barW = blockW * 0.18;
      const barH = blockH * 1.24;

      // Joint block outline
      ctx.fillStyle = '#E4E2DC';
      ctx.fillRect(cx - blockW * 0.5, cy - blockH * 0.5, blockW, blockH);

      // Signal fastener cross-section
      ctx.fillStyle = PAL.signal;
      ctx.fillRect(cx - barW * 0.5, cy - barH * 0.5, barW, barH);

      // Dashed centerline
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - blockW * 0.5, cy);
      ctx.lineTo(cx + blockW * 0.5, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Center pin concentric rings
      const rOuter = blockH * 0.19;
      const rInner = blockH * 0.085;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
      ctx.fill();

      // Registration markers
      const tick = Math.max(8, blockW * 0.10);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - blockW * 0.5 - tick * 0.6, cy);
      ctx.lineTo(cx - blockW * 0.5 + tick * 0.4, cy);
      ctx.moveTo(cx + blockW * 0.5 - tick * 0.4, cy);
      ctx.lineTo(cx + blockW * 0.5 + tick * 0.6, cy);
      ctx.moveTo(cx, cy - barH * 0.5 - tick * 0.5);
      ctx.lineTo(cx, cy - barH * 0.5 + tick * 0.25);
      ctx.moveTo(cx, cy + barH * 0.5 - tick * 0.25);
      ctx.lineTo(cx, cy + barH * 0.5 + tick * 0.5);
      ctx.stroke();

      const lblSize = clamp(rect.h * 0.055, 10, 16);
      fittedText(ctx, d.schematicLabel || 'SCHEMATIC SEC.04-B', cx, cy + barH * 0.5 + tick + lblSize * 0.85, rect.w * 0.7, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, PAL.signal, 'center');
    }

    const statusSize = clamp(rect.h * 0.048, 10, 14);
    const statusText = isObjectPhase ? 'PHASE: OBJECT SCHEMATIC' : 'PHASE: TYPOGRAPHY';
    fittedText(ctx, statusText, rect.x + rect.w - 14, rect.y + rect.h - 10, rect.w * 0.6, `500 ${statusSize.toFixed(1)}px ${FONT.mono}`, '#858382', 'right');
  });
}

// ============================================================================
// SHEET 09 — ASSEMBLED VIDEO PROOFS (SEQ 01 through SEQ 04)
// ============================================================================

/**
 * Shared dark Ink video-proof stage shell that adapts cleanly between portrait 9:16
 * and landscape/banner rects (e.g. 936x292 or 1920x1080) without overlap or clipping.
 */
function layoutVideoProofStage(ctx, rect, { camTag, statusTag, statusBg = PAL.signal, statusFg = '#111110', drawChamber, drawLedger }) {
  drawClippedStage(ctx, rect, '#000000', () => {
    const pad = Math.max(10, Math.min(rect.w, rect.h) * 0.032);
    const topH = clamp(rect.h * 0.11, 22, 34);
    const metaSize = clamp(topH * 0.45, 10, 14);

    // Top metadata stamp row
    fittedText(ctx, camTag, rect.x + pad, rect.y + pad + metaSize * 0.9, rect.w * 0.68, `500 ${metaSize.toFixed(1)}px ${FONT.mono}`, '#A7A39B');

    ctx.font = `500 ${metaSize.toFixed(1)}px ${FONT.mono}`;
    const pillW = Math.min(rect.w * 0.34, ctx.measureText(statusTag).width + 18);
    const pillH = Math.max(18, metaSize + 7);
    const pillX = rect.x + rect.w - pad - pillW;
    const pillY = rect.y + pad;
    fillRectBox(ctx, pillX, pillY, pillW, pillH, statusBg);
    fittedText(ctx, statusTag, pillX + pillW * 0.5, pillY + pillH * 0.5 + 1, pillW - 8, `500 ${metaSize.toFixed(1)}px ${FONT.mono}`, statusFg, 'center', 'middle');

    const bodyY = rect.y + pad + Math.max(topH, pillH + 6);
    const bodyH = Math.max(20, rect.y + rect.h - pad - bodyY);
    const isWide = rect.w / rect.h >= 1.35;

    if (isWide) {
      const gap = pad;
      const ledgerW = clamp(rect.w * 0.34, 210, 420);
      const chamberW = Math.max(60, rect.w - pad * 2 - gap - ledgerW);
      const chamber = { x: rect.x + pad, y: bodyY, w: chamberW, h: bodyH };
      const ledger = { x: chamber.x + chamberW + gap, y: bodyY, w: ledgerW, h: bodyH };

      fillRectBox(ctx, chamber.x, chamber.y, chamber.w, chamber.h, 'rgba(228, 226, 220, 0.10)');
      drawChamber(chamber);
      ctx.recordEchoPanel?.(ledger);
      drawLedger(ledger);
    } else {
      const ledgerH = clamp(bodyH * 0.22, 74, 150);
      const chamberH = Math.max(60, bodyH - ledgerH - pad);
      const chamber = { x: rect.x, y: bodyY + (chamberH - Math.min(chamberH, rect.w * 9 / 16)) * 0.5, w: rect.w, h: Math.min(chamberH, rect.w * 9 / 16) };
      const ledger = { x: rect.x + pad, y: rect.y + rect.h - pad - ledgerH, w: rect.w - pad * 2, h: ledgerH };

      fillRectBox(ctx, chamber.x, chamber.y, chamber.w, chamber.h, 'rgba(228, 226, 220, 0.10)');
      drawChamber(chamber);
      ctx.recordEchoPanel?.(ledger);
      drawLedger(ledger);
    }
  });
}

/**
 * Sheet 09 SEQ 01 — Box Study // IKEA Effect Ledger
 */
export function boxStudyVideoProof(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('boxStudyVideoProof');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);

  layoutVideoProofStage(ctx, rect, {
    camTag: d.camTag || 'CAM_01 // 9:16 VERTICAL CAPTURE',
    statusTag: d.statusTag || 'LIVE STAGE',
    statusBg: PAL.signal,
    statusFg: '#380D00',
    drawChamber: (ch) => {
      const tagSize = clamp(ch.h * 0.055, 9, 13);
      fittedText(ctx, '16:9 ACTIVE PICTURE', ch.x + 10, ch.y + 14, ch.w * 0.5, `500 ${tagSize.toFixed(1)}px ${FONT.mono}`, 'rgba(251,249,242,0.52)');
      fittedText(ctx, 'AXIS X/Y ALIGNED', ch.x + ch.w - 10, ch.y + ch.h - 8, ch.w * 0.5, `500 ${tagSize.toFixed(1)}px ${FONT.mono}`, 'rgba(251,249,242,0.52)', 'right');

      const cx = ch.x + ch.w * 0.5;
      const cy = ch.y + ch.h * 0.5;
      const env = Math.min(ch.w * 0.52, ch.h * 0.72);

      // Ghost target envelope
      ctx.save();
      try {
        drawRoundedRectPath(ctx, cx - env * 0.5, cy - env * 0.5, env, env, 4);
        ctx.fillStyle = 'rgba(251, 249, 242, 0.06)';
        ctx.fill();
      } finally {
        ctx.restore();
      }
      if (e < 0.7) {
        fittedText(ctx, 'TARGET ENVELOPE', cx, cy, env * 0.9, `500 ${clamp(env * 0.08, 9, 12).toFixed(1)}px ${FONT.mono}`, 'rgba(251,249,242,0.22)', 'center', 'middle');
      }

      // Assembled core #09
      const coreS = env * 0.46;
      ctx.save();
      try {
        ctx.globalAlpha = 0.25 + 0.75 * e;
        fillRectBox(ctx, cx - coreS * 0.5, cy - coreS * 0.5, coreS, coreS, 'rgba(251,249,242,0.14)');
        fittedText(ctx, d.coreTag || '#09', cx, cy + 1, coreS * 0.85, `800 ${clamp(coreS * 0.42, 14, 34).toFixed(1)}px ${FONT.display}`, 'rgba(251,249,242,0.38)', 'center', 'middle');
      } finally {
        ctx.restore();
      }

      // Orthogonal traveling crate slats
      const slatLen = env * 0.56;
      const slatThk = Math.max(5, env * 0.065);
      const spread = 1 - e;
      const settled = env * 0.11;

      const drawBar = (x, y, w, h, fill, rot = 0) => {
        ctx.save();
        try {
          ctx.translate(x, y);
          if (rot) ctx.rotate(rot);
          ctx.fillStyle = fill;
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        } finally {
          ctx.restore();
        }
      };

      // Orange vertical slats
      drawBar(cx - settled - spread * env * 0.24, cy - spread * env * 0.12, slatThk, slatLen, PAL.signal);
      drawBar(cx + settled + spread * env * 0.24, cy + spread * env * 0.16, slatThk, slatLen, PAL.signal);
      // Ivory horizontal slats
      drawBar(cx - spread * env * 0.08, cy - settled - spread * env * 0.24, slatLen, slatThk, '#FBF9F2');
      drawBar(cx + spread * env * 0.10, cy + settled + spread * env * 0.26, slatLen, slatThk, '#FBF9F2');

      // Dowels rotating into orthogonal lock
      const dowelW = Math.max(4, slatThk * 0.72);
      const dowelH = env * 0.18;
      const d1Rot = ((1 - e) * 45 + e * 90) * (Math.PI / 180);
      const d2Rot = ((1 - e) * -45 + e * 90) * (Math.PI / 180);
      drawBar(cx - spread * env * 0.42, cy + spread * env * 0.28, dowelW, dowelH, '#FBF9F2', d1Rot);
      drawBar(cx + spread * env * 0.42, cy - spread * env * 0.24, dowelW, dowelH, '#FBF9F2', d2Rot);
    },
    drawLedger: (lg) => {
      const cardAlpha = 0.28 + 0.72 * clamp01((e - 0.15) / 0.85);
      ctx.save();
      try {
        ctx.globalAlpha = cardAlpha;
        fillRectBox(ctx, lg.x, lg.y, lg.w, lg.h, '#EAE8E1');
        const pad = Math.max(8, lg.w * 0.045);
        const usableW = Math.max(40, lg.w - pad * 2);
        const hdrGap = Math.max(8, usableW * 0.04);
        const leftHdrW = (usableW - hdrGap) * 0.56;
        const rightHdrW = (usableW - hdrGap) * 0.44;
        const hdrSize = clamp(lg.h * 0.08, 9, 13);
        const hdrY = lg.y + pad + hdrSize * 0.8;

        fittedText(ctx, d.ledgerTitle || 'PAIRED VALUATION LEDGER', lg.x + pad, hdrY, leftHdrW, `500 ${hdrSize.toFixed(1)}px ${FONT.mono}`, '#464742');
        fittedText(ctx, d.ledgerTag || 'IKEA EFFECT STAT', lg.x + lg.w - pad, hdrY, rightHdrW, `500 ${hdrSize.toFixed(1)}px ${FONT.mono}`, PAL.burnt, 'right');

        ctx.strokeStyle = '#C7C2B7';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lg.x + pad, hdrY + 6);
        ctx.lineTo(lg.x + lg.w - pad, hdrY + 6);
        ctx.stroke();

        const cellsY = hdrY + 12;
        const cellsH = Math.max(36, lg.y + lg.h - pad - cellsY);
        const gap = Math.max(6, pad * 0.7);
        const cw = (lg.w - pad * 2 - gap) * 0.5;
        const leftCell = { x: lg.x + pad, y: cellsY, w: cw, h: cellsH };
        const rightCell = { x: leftCell.x + cw + gap, y: cellsY, w: cw, h: cellsH };

        const lblSize = clamp(cellsH * 0.14, 9, 12);
        const valSize = clamp(Math.min(cellsH * 0.42, cw * 0.28), 18, 42);

        fillRectBox(ctx, leftCell.x, leftCell.y, leftCell.w, leftCell.h, '#FBF9F2');
        fittedText(ctx, d.benchmarkLabel || 'BENCHMARK COST', leftCell.x + 8, leftCell.y + 8 + lblSize * 0.8, leftCell.w - 16, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, '#464742');
        fittedText(ctx, d.benchmarkValue || '$24.00', leftCell.x + 8, leftCell.y + leftCell.h - 10, leftCell.w - 16, `900 ${valSize.toFixed(1)}px ${FONT.display}`, '#1B1C18');

        fillRectBox(ctx, rightCell.x, rightCell.y, rightCell.w, rightCell.h, PAL.burnt);
        fittedText(ctx, d.perceivedLabel || 'PERCEIVED VALUE', rightCell.x + 8, rightCell.y + 8 + lblSize * 0.8, rightCell.w - 16, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, 'rgba(251,249,242,0.85)');
        fittedText(ctx, d.perceivedValue || '$78.00', rightCell.x + 8, rightCell.y + rightCell.h - 10, rightCell.w - 16, `900 ${valSize.toFixed(1)}px ${FONT.display}`, '#FFFFFF');
      } finally {
        ctx.restore();
      }
    },
  });
}

/**
 * Sheet 09 SEQ 02 — Origami Fold // 135° Flap Translation
 */
export function origamiFoldVideoProof(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('origamiFoldVideoProof');
  const d = safeData(data);
  const p = safeProgress(progress);
  const e = easeMaskReveal(p);
  const targetAngle = Number.isFinite(d.targetAngle) ? d.targetAngle : 135;
  const angleDeg = targetAngle * e;

  layoutVideoProofStage(ctx, rect, {
    camTag: d.camTag || 'SPECIMEN REF: ORG-135 // MACRO LENS',
    statusTag: d.statusTag || 'SCORE VALIDATED',
    statusBg: PAL.signal,
    statusFg: '#380D00',
    drawChamber: (ch) => {
      const sheetS = clamp(Math.min(ch.w * 0.52, ch.h * 0.80), 60, 260);
      const sx = ch.x + (ch.w - sheetS) * 0.5;
      const sy = ch.y + (ch.h - sheetS) * 0.5;

      // Rigid paper substrate
      fillRectBox(ctx, sx, sy, sheetS, sheetS, '#FBF9F2');
      fittedText(ctx, d.substrateLabel || 'P1 SUBSTRATE', sx + 8, sy + 16, sheetS * 0.72, `500 ${clamp(sheetS * 0.072, 9, 12).toFixed(1)}px ${FONT.mono}`, 'rgba(27,28,24,0.34)');

      // Diagonal dashed score line
      ctx.save();
      try {
        ctx.strokeStyle = PAL.burnt;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + sheetS, sy + sheetS);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = PAL.burnt;
        ctx.beginPath();
        ctx.arc(sx + sheetS * 0.5, sy + sheetS * 0.5, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } finally {
        ctx.restore();
      }

      // Rotating/folding triangular FLAP_A across the diagonal crease
      // Maps 0° (unfolded upper-right triangle) -> 135° (folded/skewed flap across diagonal)
      const rad = (angleDeg * Math.PI) / 180;
      const foldScale = Math.cos(rad * 0.65); // shrinks & flips across scoreline
      const p0 = [sx, sy];
      const p1 = [sx + sheetS, sy + sheetS];
      // Corner sweeps from top-right (sx+sheetS, sy) across diagonal toward bottom-left
      const tipX = sx + sheetS * (0.5 + 0.5 * foldScale);
      const tipY = sy + sheetS * (0.5 - 0.5 * foldScale);

      ctx.save();
      try {
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(p1[0], p1[1]);
        ctx.closePath();
        ctx.fillStyle = 'rgba(240, 120, 74, 0.90)';
        ctx.fill();
        ctx.strokeStyle = PAL.burnt;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } finally {
        ctx.restore();
      }

      // Angle readout pill inside bottom-right of substrate
      const readText = `ANGLE: ${Math.round(angleDeg).toString().padStart(3, '0')}°`;
      const readSize = clamp(sheetS * 0.078, 9, 12);
      ctx.font = `500 ${readSize.toFixed(1)}px ${FONT.mono}`;
      const rw = Math.min(sheetS - 12, ctx.measureText(readText).width + 14);
      const rh = readSize + 8;
      fillRectBox(ctx, sx + sheetS - rw - 6, sy + sheetS - rh - 6, rw, rh, '#000000');
      fittedText(ctx, readText, sx + sheetS - rw * 0.5 - 6, sy + sheetS - rh * 0.5 - 5, rw - 6, `500 ${readSize.toFixed(1)}px ${FONT.mono}`, '#FFFFFF', 'center', 'middle');
    },
    drawLedger: (lg) => {
      fillRectBox(ctx, lg.x, lg.y, lg.w, lg.h, '#EAE8E1');
      const pad = Math.max(10, lg.w * 0.045);
      const badgeS = clamp(Math.min(lg.h * 0.52, lg.w * 0.22), 36, 62);
      const badgeX = lg.x + lg.w - pad - badgeS;
      const badgeY = lg.y + (lg.h - badgeS) * 0.5;
      const textMaxW = Math.max(40, badgeX - lg.x - pad * 1.5);

      const lblSize = clamp(lg.h * 0.11, 9, 13);
      const titleSize = clamp(Math.min(lg.h * 0.26, textMaxW * 0.13), 16, 32);
      const cy = lg.y + lg.h * 0.5;

      fittedText(ctx, d.identityLabel || 'SILHOUETTE IDENTITY', lg.x + pad, cy - titleSize * 0.42, textMaxW, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, '#464742');
      fittedText(ctx, d.rigTitle || 'PRESERVED TEMPORAL RIG', lg.x + pad, cy + titleSize * 0.58, textMaxW, `800 ${titleSize.toFixed(1)}px ${FONT.display}`, '#1B1C18');

      fillRectBox(ctx, badgeX, badgeY, badgeS, badgeS, '#FBF9F2');
      fittedText(ctx, `${Math.round(targetAngle)}°`, badgeX + badgeS * 0.5, badgeY + badgeS * 0.5 + 1, badgeS - 8, `500 ${clamp(badgeS * 0.30, 11, 18).toFixed(1)}px ${FONT.mono}`, PAL.burnt, 'center', 'middle');
    },
  });
}

/**
 * Sheet 09 SEQ 03 — Unfinished Build // Joint Obstruction
 */
export function unfinishedJointVideoProof(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('unfinishedJointVideoProof');
  const d = safeData(data);
  const p = safeProgress(progress);
  const advance = easeMaskReveal(clamp01(p / 0.55));
  const pinScale = p < 0.35 ? 0.82 : p < 0.7 ? 1.15 : 1.25;

  layoutVideoProofStage(ctx, rect, {
    camTag: d.camTag || 'ORTHOGRAPHIC JOINT ANGLE',
    statusTag: d.statusTag || 'HALT TRIGGERED',
    statusBg: '#BA1A1A',
    statusFg: '#FFFFFF',
    drawChamber: (ch) => {
      const rigW = Math.min(ch.w * 0.78, ch.h * 1.48);
      const rigH = Math.min(ch.h * 0.68, rigW * 0.62);
      const rx = ch.x + (ch.w - rigW) * 0.5;
      const ry = ch.y + (ch.h - rigH) * 0.44;

      // Left fixed Mortise block
      const mW = rigW * 0.32;
      const mH = rigH * 0.86;
      const mx = rx + rigW * 0.06;
      const my = ry + (rigH - mH) * 0.5;
      fillRectBox(ctx, mx, my, mW, mH, '#FBF9F2');
      const mTagSize = clamp(mH * 0.12, 8, 12);
      fittedText(ctx, 'MORTISE', mx + 6, my + mTagSize + 4, mW - 12, `500 ${mTagSize.toFixed(1)}px ${FONT.mono}`, 'rgba(27,28,24,0.45)');
      fillRectBox(ctx, mx + mW * 0.34, my + mH * 0.28, mW * 0.32, mH * 0.44, '#000000');
      fittedText(ctx, '#40', mx + mW - 6, my + mH - 6, mW - 12, `500 ${mTagSize.toFixed(1)}px ${FONT.mono}`, 'rgba(27,28,24,0.45)', 'right');

      // Right moving Tenon block (halts at 4.0mm abort gap)
      const tW = rigW * 0.34;
      const tH = rigH * 0.74;
      const travel = (1 - advance) * (rigW * 0.16);
      const tx = mx + mW + rigW * 0.14 + travel;
      const ty = ry + (rigH - tH) * 0.5;
      fillRectBox(ctx, tx, ty, tW, tH, PAL.signal);
      fillRectBox(ctx, tx, ty + tH * 0.28, tW * 0.34, tH * 0.44, PAL.burnt);
      fittedText(ctx, 'TENON', tx + tW * 0.40, ty + tH * 0.5 + 1, tW * 0.56, `500 ${mTagSize.toFixed(1)}px ${FONT.mono}`, '#380D00', 'left', 'middle');

      // Obstruction Pin (!)
      const pinW = Math.max(10, rigW * 0.055) * pinScale;
      const pinH = Math.max(22, rigH * 0.26) * pinScale;
      const pinX = mx + mW + rigW * 0.045 - pinW * 0.5;
      const pinY = ry + rigH * 0.5 - pinH * 0.5;
      fillRectBox(ctx, pinX, pinY, pinW, pinH, '#BA1A1A');
      fittedText(ctx, '!', pinX + pinW * 0.5, pinY + pinH * 0.5 + 1, pinW, `500 ${clamp(pinH * 0.55, 10, 18).toFixed(1)}px ${FONT.mono}`, '#FFFFFF', 'center', 'middle');

      // Caliper readout below blocks
      const gapText = p < 0.33
        ? 'TRANSIT: 24.0mm'
        : p < 0.67
          ? 'IMPACT: 4.0mm CONTACT'
          : (d.gapText || 'ABORT GAP: 4.00mm');
      const gapSize = clamp(ch.h * 0.065, 10, 14);
      fittedText(ctx, gapText, ch.x + ch.w * 0.5, ch.y + ch.h - Math.max(10, ch.h * 0.06), ch.w * 0.88, `500 ${gapSize.toFixed(1)}px ${FONT.mono}`, '#FFDAD6', 'center');
    },
    drawLedger: (lg) => {
      fillRectBox(ctx, lg.x, lg.y, lg.w, lg.h, '#EAE8E1');
      const pad = Math.max(10, lg.w * 0.045);
      const badgeW = clamp(lg.w * 0.34, 84, 138);
      const badgeH = clamp(lg.h * 0.34, 24, 34);
      const badgeX = lg.x + lg.w - pad - badgeW;
      const badgeY = lg.y + (lg.h - badgeH) * 0.5;
      const textMaxW = Math.max(40, badgeX - lg.x - pad * 1.5);

      const lblSize = clamp(lg.h * 0.11, 9, 13);
      const valSize = clamp(Math.min(lg.h * 0.28, textMaxW * 0.14), 16, 34);
      const cy = lg.y + lg.h * 0.5;

      fittedText(ctx, d.collapseLabel || 'VALUE COLLAPSE DETECTED', lg.x + pad, cy - valSize * 0.42, textMaxW, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, '#BA1A1A');
      fittedText(ctx, d.perceivedValue || '$32.50 PERCEIVED', lg.x + pad, cy + valSize * 0.58, textMaxW, `800 ${valSize.toFixed(1)}px ${FONT.display}`, '#1B1C18');

      fillRectBox(ctx, badgeX, badgeY, badgeW, badgeH, '#FFDAD6');
      fittedText(ctx, d.deficitTag || '-58.3% DEFICIT', badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 1, badgeW - 10, `500 ${clamp(badgeH * 0.44, 9, 13).toFixed(1)}px ${FONT.mono}`, '#93000A', 'center', 'middle');
    },
  });
}

/**
 * Sheet 09 SEQ 04 — Heidelberg Press // Dispatch Impact (with hard-cut ECHO caption flash)
 */
export function heidelbergPressVideoProof(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('heidelbergPressVideoProof');
  const d = safeData(data);
  const p = safeProgress(progress);
  const isFlashPhase = d.phase === 'flash' || (d.phase !== 'rig' && d.phase !== 'rupture' && p >= 0.33 && p < 0.67);
  const isRuptured = d.phase === 'rupture' || (d.phase !== 'flash' && p >= 0.67);

  layoutVideoProofStage(ctx, rect, {
    camTag: d.camTag || 'HEIDELBERG IMPRESSION // RUPTURE RIG',
    statusTag: d.statusTag || 'HIGH-G IMPACT',
    statusBg: PAL.signal,
    statusFg: '#380D00',
    drawChamber: (ch) => {
      if (isFlashPhase) {
        // Hard-cut ECHO stylised flash card overlay
        fillRectBox(ctx, ch.x, ch.y, ch.w, ch.h, '#000000');
        const cx = ch.x + ch.w * 0.5;
        const cy = ch.y + ch.h * 0.5;
        const kSize = clamp(ch.h * 0.065, 10, 14);
        const hSize = clamp(ch.h * 0.22, 22, 54);
        fittedText(ctx, d.flashKicker || 'STRIKE DETECTED', cx, cy - hSize * 0.95, ch.w * 0.86, `500 ${kSize.toFixed(1)}px ${FONT.mono}`, PAL.signal, 'center');
        fittedText(ctx, d.flashLine1 || 'FORCE', cx, cy - hSize * 0.22, ch.w * 0.86, `900 ${hSize.toFixed(1)}px ${FONT.display}`, '#FFFFFF', 'center', 'middle');
        fittedText(ctx, d.flashLine2 || 'UNCHECKED', cx, cy + hSize * 0.55, ch.w * 0.86, `900 ${hSize.toFixed(1)}px ${FONT.display}`, '#FFFFFF', 'center', 'middle');
        fittedText(ctx, d.flashFooter || 'HARD-CUT // EVIDENCE REVEALED', cx, cy + hSize * 1.35, ch.w * 0.86, `500 ${kSize.toFixed(1)}px ${FONT.mono}`, 'rgba(255,255,255,0.6)', 'center');
        return;
      }

      const rigW = clamp(ch.w * 0.64, 120, 280);
      const cx = ch.x + ch.w * 0.5;
      const cy = ch.y + ch.h * 0.5;
      const headH = clamp(ch.h * 0.22, 24, 46);
      const bedH = clamp(ch.h * 0.16, 18, 34);
      const zoneH = clamp(ch.h * 0.15, 16, 30);
      const dropY = isRuptured ? Math.min(12, ch.h * 0.07) : easeMaskReveal(clamp01(p / 0.33)) * Math.min(6, ch.h * 0.03);

      // Rotary cylinder head
      const headY = cy - zoneH * 0.5 - headH - 6 + dropY;
      fillRectBox(ctx, cx - rigW * 0.45, headY, rigW * 0.90, headH, '#FBF9F2');
      const tagSize = clamp(headH * 0.34, 9, 14);
      fittedText(ctx, d.cylinderLabel || 'ROTARY 480KN', cx - rigW * 0.38, headY + headH * 0.5 + 1, rigW * 0.62, `500 ${tagSize.toFixed(1)}px ${FONT.mono}`, '#1B1C18', 'left', 'middle');

      // Vector sync arrow ring on right of cylinder
      const icX = cx + rigW * 0.34;
      const icY = headY + headH * 0.5;
      const icR = Math.max(5, headH * 0.22);
      ctx.save();
      try {
        ctx.strokeStyle = PAL.burnt;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(icX, icY, icR, 0.3, Math.PI * 1.75);
        ctx.stroke();
      } finally {
        ctx.restore();
      }

      // Pressure zone with slats + center dowel
      const zW = rigW;
      const zY = cy - zoneH * 0.5;
      fillRectBox(ctx, cx - zW * 0.5, zY, zW, zoneH, 'rgba(228,226,220,0.28)');

      const slatW = zW * 0.22;
      const slatH = zoneH * 0.52;
      const dowelW = zW * 0.28;
      const dowelH = zoneH * 0.36;

      const drawPiece = (x, y, w, h, fill, rotDeg) => {
        ctx.save();
        try {
          ctx.translate(x, y);
          if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);
          ctx.fillStyle = fill;
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        } finally {
          ctx.restore();
        }
      };

      const splay = isRuptured ? 6 : 0;
      drawPiece(cx - zW * 0.31 - splay, cy, slatW, slatH, PAL.signal, isRuptured ? -8 : 0);
      drawPiece(cx, cy + (isRuptured ? 3 : 0), dowelW, dowelH, '#FBF9F2', isRuptured ? 18 : 0);
      drawPiece(cx + zW * 0.31 + splay, cy, slatW, slatH, PAL.signal, isRuptured ? 8 : 0);

      // Hydraulic anvil bed
      const bedY = cy + zoneH * 0.5 + 8;
      fillRectBox(ctx, cx - rigW * 0.45, bedY, rigW * 0.90, bedH, 'rgba(251,249,242,0.85)');
      fittedText(ctx, d.bedLabel || 'BED // ANVIL 0.0mm', cx, bedY + bedH * 0.5 + 1, rigW * 0.82, `500 ${clamp(bedH * 0.42, 9, 13).toFixed(1)}px ${FONT.mono}`, '#1B1C18', 'center', 'middle');
    },
    drawLedger: (lg) => {
      fillRectBox(ctx, lg.x, lg.y, lg.w, lg.h, '#EAE8E1');
      const pad = Math.max(10, lg.w * 0.045);
      const badgeS = clamp(Math.min(lg.h * 0.52, lg.w * 0.20), 32, 50);
      const badgeX = lg.x + lg.w - pad - badgeS;
      const badgeY = lg.y + (lg.h - badgeS) * 0.5;
      const textMaxW = Math.max(40, badgeX - lg.x - pad * 1.5);

      const lblSize = clamp(lg.h * 0.11, 9, 13);
      const valSize = clamp(Math.min(lg.h * 0.26, textMaxW * 0.13), 16, 32);
      const cy = lg.y + lg.h * 0.5;

      fittedText(ctx, d.evidenceLabel || 'TENSILE BREAK EVIDENCE', lg.x + pad, cy - valSize * 0.42, textMaxW, `500 ${lblSize.toFixed(1)}px ${FONT.mono}`, '#464742');
      fittedText(ctx, d.ruptureValue || 'SPLIT AT 1,420 PSI', lg.x + pad, cy + valSize * 0.58, textMaxW, `800 ${valSize.toFixed(1)}px ${FONT.display}`, '#BA1A1A');

      // Warning triangle glyph inside red box
      fillRectBox(ctx, badgeX, badgeY, badgeS, badgeS, '#BA1A1A');
      ctx.save();
      try {
        const tx = badgeX + badgeS * 0.5;
        const ty = badgeY + badgeS * 0.5;
        const r = badgeS * 0.28;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty - r);
        ctx.lineTo(tx + r, ty + r * 0.85);
        ctx.lineTo(tx - r, ty + r * 0.85);
        ctx.closePath();
        ctx.stroke();
        fittedText(ctx, '!', tx, ty + r * 0.48, badgeS, `500 ${clamp(badgeS * 0.30, 10, 16).toFixed(1)}px ${FONT.mono}`, '#FFFFFF', 'center', 'middle');
      } finally {
        ctx.restore();
      }
    },
  });
}
