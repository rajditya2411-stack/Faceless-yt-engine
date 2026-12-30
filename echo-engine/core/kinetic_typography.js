// ECHO Engine — Kinetic Typography Sheet 01 (10 Canvas 2D Widgets: 5 Types × Ink/Paper Variants)
import { PAL, FONT, ECHO_ACCENT_GROUPS } from './theme.js';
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

function easeOutExpo(t) {
  const u = clamp01(t);
  return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

function easePop(t) {
  const u = clamp01(t);
  if (u < 0.6) {
    const k = u / 0.6;
    return 0.82 + (1.22 - 0.82) * easeOutExpo(k);
  }
  const k = (u - 0.6) / 0.4;
  return 1.22 + (1.14 - 1.22) * easeMaskReveal(k);
}

function resolveGroup(d, fallbackKey = 'signalOrange') {
  const key = d.accentGroup || fallbackKey;
  const grp = ECHO_ACCENT_GROUPS[key] || ECHO_ACCENT_GROUPS[fallbackKey] || ECHO_ACCENT_GROUPS.signalOrange;
  return {
    accent: d.accent || grp.accent,
    onAccent: d.onAccent || grp.onAccent,
  };
}

function resolveColors(d, defaultLight = false, fallbackGroup = 'signalOrange') {
  const light = d.light ?? defaultLight;
  const bg = d.bg || (light ? PAL.paper : PAL.ink);
  const fg = d.fg || (light ? PAL.paperText : PAL.paper);
  const muted = d.muted || (light ? PAL.mutedLight : PAL.mutedDark);
  const rule = light ? PAL.ink : PAL.mutedDark;
  const { accent, onAccent } = resolveGroup(d, fallbackGroup);
  return { light, bg, fg, muted, rule, accent, onAccent };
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

function fitFontSize(ctx, text, maxW, startSize, minSize, weight, family) {
  let fs = startSize;
  ctx.font = `${weight} ${fs.toFixed(1)}px ${family}`;
  const tw = ctx.measureText(text).width;
  if (maxW > 0 && tw > maxW) {
    fs = Math.max(minSize, fs * (maxW / tw));
  }
  return fs;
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

function drawCornerBrackets(ctx, x, y, w, h, color, arm = 9, lw = 2.5) {
  const o = 5;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x - o, y - o + arm); ctx.lineTo(x - o, y - o); ctx.lineTo(x - o + arm, y - o);
  // Top-right
  ctx.moveTo(x + w + o - arm, y - o); ctx.lineTo(x + w + o, y - o); ctx.lineTo(x + w + o, y - o + arm);
  // Bottom-left
  ctx.moveTo(x - o, y + h + o - arm); ctx.lineTo(x - o, y + h + o); ctx.lineTo(x - o + arm, y + h + o);
  // Bottom-right
  ctx.moveTo(x + w + o - arm, y + h + o); ctx.lineTo(x + w + o, y + h + o); ctx.lineTo(x + w + o, y + h + o - arm);
  ctx.stroke();
  ctx.restore();
}

/**
 * Type 01A — Word-by-Word Velocity Pop (Ink default; pass light:true or use kineticSnapTrail for 01B)
 */
export function kineticVelocityPop(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  const d = safeData(data);
  if (d.mode === 'snap-trail' || (d.light === true && d.mode !== 'pop')) {
    return kineticSnapTrail(ctx, rect, d, progress);
  }
  ctx.recordEchoWidget?.('kineticVelocityPop');
  const p = safeProgress(progress);
  const { bg, fg, muted, accent, onAccent } = resolveColors(d, false, 'signalOrange');

  const before = String(d.before ?? 'YOUR BRAIN DETECTS A').toUpperCase();
  const target = String(d.target ?? 'SHRINKING').toUpperCase();
  const after = String(d.after ?? 'EXIT').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(24, rect.w * 0.06);
    const maxW = Math.max(60, rect.w - padX * 2);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;

    const baseFs = clamp(rect.h * 0.16, 22, 74);
    const fs = fitFontSize(ctx, `${before} ${target} ${after}`, maxW * 0.92, baseFs, 18, 900, FONT.display);
    const gap = fs * 0.30;

    ctx.font = `800 ${fs.toFixed(1)}px ${FONT.display}`;
    const wBefore = before ? ctx.measureText(before).width : 0;
    const wAfter = after ? ctx.measureText(after).width : 0;
    ctx.font = `900 ${fs.toFixed(1)}px ${FONT.display}`;
    const wTarget = ctx.measureText(target).width;

    const boxPadX = fs * 0.24;
    const boxPadY = fs * 0.14;
    const pillW = wTarget + boxPadX * 2;
    const pillH = fs + boxPadY * 2;
    const totalW = wBefore + (before ? gap : 0) + pillW + (after ? gap : 0) + wAfter;

    const popScale = p < 0.02 ? 0.85 : easePop(p);
    let cursor = cx - totalW * 0.5;

    if (before) {
      fittedText(ctx, before, cursor, cy, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, muted, 'left', 'middle');
      cursor += wBefore + gap;
    }

    const targetCx = cursor + pillW * 0.5;
    ctx.save();
    ctx.translate(targetCx, cy);
    ctx.scale(popScale, popScale);
    ctx.fillStyle = accent;
    ctx.fillRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH);
    drawCornerBrackets(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, accent, Math.max(6, fs * 0.20), 2.5);
    fittedText(ctx, target, 0, 2, pillW, `900 ${fs.toFixed(1)}px ${FONT.display}`, onAccent, 'center', 'middle');
    ctx.restore();

    cursor += pillW + (after ? gap : 0);
    if (after) {
      fittedText(ctx, after, cursor, cy, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    }
  });
}

/**
 * Type 01B — Downward Snap + 3-Line Motion Trail (Paper default)
 */
export function kineticSnapTrail(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('kineticSnapTrail');
  const d = safeData(data);
  const p = safeProgress(progress);
  const { bg, fg, muted, accent } = resolveColors(d, true, 'clinicalBlue');

  const target = String(d.target ?? 'COLD').toUpperCase();
  const lead = String(d.lead ?? 'THE MOMENT').toUpperCase();
  const follow = String(d.follow ?? 'THEY REPLY').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.54;
    const heroFs = clamp(rect.h * 0.26, 28, 112);
    const subFs = clamp(heroFs * 0.48, 16, 54);
    const e = easeOutExpo(p);
    const dropY = (1 - e) * (-heroFs * 0.55);

    ctx.font = `900 ${heroFs.toFixed(1)}px ${FONT.display}`;
    const tw = ctx.measureText(target).width;
    ctx.font = `800 ${subFs.toFixed(1)}px ${FONT.display}`;
    const fw = ctx.measureText(follow).width;
    const blockW = tw + 24 + fw;
    const startX = cx - blockW * 0.5;

    // 3-line motion trail above the target word
    const trailW = Math.max(40, tw * 0.72);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.globalAlpha = (0.3 + i * 0.28) * clamp01(p * 1.4);
      ctx.fillStyle = accent;
      ctx.fillRect(startX + 10, cy - heroFs * 0.78 + i * 8, trailW * (0.72 + i * 0.14), 2.5);
      ctx.restore();
    }

    // Target word with thick left bar snapping down
    ctx.save();
    ctx.translate(startX, cy + dropY);
    ctx.fillStyle = accent;
    ctx.fillRect(0, -heroFs * 0.48, 6, heroFs * 0.92);
    fittedText(ctx, target, 16, 2, rect.w * 0.5, `900 ${heroFs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    ctx.restore();

    // Supporting stacked phrase on the right
    const rightX = startX + tw + 32;
    fittedText(ctx, lead, rightX, cy - subFs * 0.35, rect.w * 0.45, `700 ${Math.max(12, subFs * 0.48).toFixed(1)}px ${FONT.mono}`, muted, 'left', 'middle');
    fittedText(ctx, follow, rightX, cy + subFs * 0.42, rect.w * 0.45, `900 ${subFs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
  });
}

/**
 * Type 02A — Split-Axis Contrast Slam (Horizontal opposing vectors + center diamond pivot)
 */
export function kineticContrastSlam(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  const d = safeData(data);
  if (d.mode === 'vertical' || (d.light === true && d.mode !== 'horizontal')) {
    return kineticSplitCompare(ctx, rect, d, progress);
  }
  ctx.recordEchoWidget?.('kineticContrastSlam');
  const p = safeProgress(progress);
  const { bg, fg, rule, accent } = resolveColors(d, false, 'signalOrange');

  const topWord = String(d.topWord ?? d.top ?? 'WANTED').toUpperCase();
  const bottomWord = String(d.bottomWord ?? d.bottom ?? 'PULLED AWAY').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(32, rect.w * 0.12);
    const maxW = Math.max(80, rect.w - padX * 2);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;
    const fs = clamp(rect.h * 0.20, 26, 92);
    const e = easeOutExpo(p);
    const travel = Math.min(84, rect.w * 0.12) * (1 - e);

    // Center horizontal rule + 45° diamond pivot
    ctx.strokeStyle = rule;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rect.x + padX, cy);
    ctx.lineTo(rect.x + rect.w - padX, cy);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = bg;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();

    // Top word from left
    ctx.save();
    ctx.globalAlpha = clamp01(p * 2.2);
    fittedText(ctx, topWord, rect.x + padX - travel, cy - fs * 0.72, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    ctx.restore();

    // Bottom word from right
    ctx.save();
    ctx.globalAlpha = clamp01(p * 2.2);
    fittedText(ctx, bottomWord, rect.x + rect.w - padX + travel, cy + fs * 0.76, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, accent, 'right', 'middle');
    ctx.restore();
  });
}

/**
 * Type 02B — Vertical Contrast Split + Delta Callout (Paper default)
 */
export function kineticSplitCompare(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('kineticSplitCompare');
  const d = safeData(data);
  const p = safeProgress(progress);
  const { bg, fg, muted, accent, onAccent } = resolveColors(d, true, 'signalOrange');
  const rightAccent = d.rightAccent || PAL.clinicalBlue;
  const onRightAccent = d.onRightAccent || PAL.onClinicalBlue;

  const leftLabel = String(d.leftLabel ?? 'ESTIMATED').toUpperCase();
  const leftValue = String(d.leftValue ?? '50%').toUpperCase();
  const rightLabel = String(d.rightLabel ?? 'ACTUAL').toUpperCase();
  const rightValue = String(d.rightValue ?? '< 25%').toUpperCase();
  const deltaText = String(d.delta ?? '-25% ERROR').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.45;
    const e = easeOutExpo(p);
    const travel = Math.min(48, rect.w * 0.08) * (1 - e);

    // Vertical divider
    ctx.strokeStyle = fg;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, rect.y + rect.h * 0.14);
    ctx.lineTo(cx, rect.y + rect.h * 0.76);
    ctx.stroke();

    const lblFs = clamp(rect.h * 0.07, 13, 24);
    const valFs = clamp(rect.h * 0.22, 28, 92);
    const colW = rect.w * 0.42;

    const drawCol = (colCx, lbl, val, boxBg, boxFg, offset) => {
      ctx.save();
      ctx.globalAlpha = clamp01(p * 2.0);
      fittedText(ctx, lbl, colCx + offset, cy - valFs * 0.65, colW, `700 ${lblFs.toFixed(1)}px ${FONT.mono}`, muted, 'center', 'middle');
      ctx.font = `900 ${valFs.toFixed(1)}px ${FONT.display}`;
      const vw = Math.min(colW * 0.86, ctx.measureText(val).width + valFs * 0.5);
      const vh = valFs * 1.18;
      ctx.fillStyle = boxBg;
      ctx.fillRect(colCx + offset - vw * 0.5, cy + valFs * 0.15 - vh * 0.5, vw, vh);
      fittedText(ctx, val, colCx + offset, cy + valFs * 0.17, vw - 12, `900 ${valFs.toFixed(1)}px ${FONT.display}`, boxFg, 'center', 'middle');
      ctx.restore();
    };

    drawCol(rect.x + rect.w * 0.25, leftLabel, leftValue, accent, onAccent, -travel);
    drawCol(rect.x + rect.w * 0.75, rightLabel, rightValue, rightAccent, onRightAccent, travel);

    // Bottom delta chip
    const chipW = Math.min(rect.w * 0.48, 260);
    const chipH = Math.max(28, rect.h * 0.11);
    const chipY = rect.y + rect.h * 0.84 - chipH * 0.5;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(cx - chipW * 0.5, chipY, chipW, chipH);
    fittedText(ctx, `◄── ${deltaText} ──►`, cx, chipY + chipH * 0.5 + 1, chipW - 16, `700 ${Math.max(12, lblFs * 0.95).toFixed(1)}px ${FONT.mono}`, PAL.paper, 'center', 'middle');
  });
}

/**
 * Type 03A — Strike-and-Replace Reframe (Strike bar + clipped baseline rise)
 */
export function kineticStrikeReplace(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  const d = safeData(data);
  if (d.mode === 'stamp' || (d.light === true && d.mode !== 'rise')) {
    return kineticStampReframe(ctx, rect, d, progress);
  }
  ctx.recordEchoWidget?.('kineticStrikeReplace');
  const p = safeProgress(progress);
  const { bg, fg, muted, accent } = resolveColors(d, false, 'signalOrange');

  const prefix = String(d.prefix ?? "YOU WEREN'T").toUpperCase();
  const strikeWord = String(d.strikeWord ?? 'LOSING').toUpperCase();
  const suffix = String(d.suffix ?? 'FEELINGS.').toUpperCase();
  const replaceWord = String(d.replaceWord ?? 'DEFENDING').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(24, rect.w * 0.06);
    const maxW = Math.max(60, rect.w - padX * 2);
    const cx = rect.x + rect.w * 0.5;
    const topY = rect.y + rect.h * 0.36;
    const fs = fitFontSize(ctx, `${prefix} ${strikeWord} ${suffix}`, maxW * 0.92, clamp(rect.h * 0.16, 22, 68), 18, 800, FONT.display);
    const gap = fs * 0.28;

    ctx.font = `800 ${fs.toFixed(1)}px ${FONT.display}`;
    const wPre = prefix ? ctx.measureText(prefix).width : 0;
    const wStr = ctx.measureText(strikeWord).width;
    const wSuf = suffix ? ctx.measureText(suffix).width : 0;
    const totalW = wPre + (prefix ? gap : 0) + wStr + (suffix ? gap : 0) + wSuf;
    let cursor = cx - totalW * 0.5;

    if (prefix) {
      fittedText(ctx, prefix, cursor, topY, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
      cursor += wPre + gap;
    }

    // Strike word + sweeping bar
    const strikeP = easeOutExpo(clamp01(p / 0.45));
    fittedText(ctx, strikeWord, cursor, topY, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, strikeP > 0.2 ? muted : fg, 'left', 'middle');
    if (strikeP > 0.02) {
      ctx.fillStyle = accent;
      ctx.fillRect(cursor - 4, topY - 3, (wStr + 8) * strikeP, 6);
    }
    cursor += wStr + (suffix ? gap : 0);

    if (suffix) {
      fittedText(ctx, suffix, cursor, topY, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    }

    // Clipped rising replacement below
    const repFs = clamp(fs * 1.24, 24, 86);
    const repY = rect.y + rect.h * 0.68;
    const riseP = easeOutExpo(clamp01((p - 0.25) / 0.6));
    const clipH = repFs * 1.2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x + padX, repY - clipH * 0.5, maxW, clipH);
    ctx.clip();
    const offsetY = (1 - riseP) * clipH;
    fittedText(ctx, replaceWord, cx, repY + offsetY, maxW, `900 ${repFs.toFixed(1)}px ${FONT.display}`, accent, 'center', 'middle');
    ctx.restore();

    ctx.font = `900 ${repFs.toFixed(1)}px ${FONT.display}`;
    const rw = Math.min(maxW, ctx.measureText(replaceWord).width + 32);
    ctx.fillStyle = accent;
    ctx.fillRect(cx - rw * 0.5, repY + clipH * 0.5 - 2, rw, 3);
  });
}

/**
 * Type 03B — Struck Lead + -2° Tilted Stamp Block (Paper default)
 */
export function kineticStampReframe(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('kineticStampReframe');
  const d = safeData(data);
  const p = safeProgress(progress);
  const { bg, fg, muted, accent, onAccent } = resolveColors(d, true, 'clinicalBlue');

  const strikeLine = String(d.strikeLine ?? 'NOT ATTRACTION —').toUpperCase();
  const stampWord = String(d.stampWord ?? 'REACTANCE.').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const cx = rect.x + rect.w * 0.5;
    const padX = Math.max(24, rect.w * 0.08);
    const maxW = Math.max(60, rect.w - padX * 2);
    const topFs = clamp(rect.h * 0.14, 18, 56);
    const topY = rect.y + rect.h * 0.34;

    const strikeP = easeOutExpo(clamp01(p / 0.45));
    ctx.font = `800 ${topFs.toFixed(1)}px ${FONT.display}`;
    const tw = Math.min(maxW, ctx.measureText(strikeLine).width);
    fittedText(ctx, strikeLine, cx, topY, maxW, `800 ${topFs.toFixed(1)}px ${FONT.display}`, muted, 'center', 'middle');
    if (strikeP > 0.02) {
      ctx.fillStyle = fg;
      ctx.fillRect(cx - tw * 0.5 - 6, topY - 2.5, (tw + 12) * strikeP, 5);
    }

    // Tilted stamp block
    const stampP = easeOutExpo(clamp01((p - 0.22) / 0.65));
    if (stampP > 0.02) {
      const stFs = clamp(rect.h * 0.22, 24, 88);
      ctx.font = `900 ${stFs.toFixed(1)}px ${FONT.display}`;
      const sw = Math.min(maxW * 0.9, ctx.measureText(stampWord).width + stFs * 0.7);
      const sh = stFs * 1.24;
      const scale = 1.32 - 0.32 * stampP;

      ctx.save();
      ctx.translate(cx, rect.y + rect.h * 0.66);
      ctx.rotate(-2 * Math.PI / 180);
      ctx.scale(scale, scale);
      ctx.globalAlpha = clamp01(stampP * 1.8);
      ctx.fillStyle = accent;
      ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 3;
      ctx.strokeRect(-sw * 0.5, -sh * 0.5, sw, sh);
      fittedText(ctx, stampWord, 0, 2, sw - 16, `900 ${stFs.toFixed(1)}px ${FONT.display}`, onAccent, 'center', 'middle');
      ctx.restore();
    }
  });
}

/**
 * Type 04A — Baseline Clip-Mask Rise + L-Leader Telemetry Callout
 */
export function kineticMaskedWipe(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  const d = safeData(data);
  if (d.mode === 'wiper' || (d.light === true && d.mode !== 'telemetry')) {
    return kineticWiperUnderline(ctx, rect, d, progress);
  }
  ctx.recordEchoWidget?.('kineticMaskedWipe');
  const p = safeProgress(progress);
  const { bg, fg, muted, accent } = resolveColors(d, false, 'signalOrange');
  const tagAccent = d.tagAccent || PAL.clinicalBlue;

  const text = String(d.text ?? 'TWO SECONDS').toUpperCase();
  const tag = String(d.tag ?? '114 BPM // +46').toUpperCase();
  const footLeft = String(d.footLeft ?? 'BASELINE CLIP-MASK').toUpperCase();
  const footRight = String(d.footRight ?? '00:02.00').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(30, rect.w * 0.10);
    const maxW = Math.max(80, rect.w - padX * 2);
    const fs = fitFontSize(ctx, text, maxW, clamp(rect.h * 0.24, 24, 96), 20, 900, FONT.display);
    const baseY = rect.y + rect.h * 0.68;
    const clipH = fs * 1.12;
    const riseP = easeOutExpo(p);

    // Top-right telemetry chip + L-shaped leader line
    const chipW = Math.min(rect.w * 0.44, 260);
    const chipH = Math.max(28, rect.h * 0.11);
    const chipX = rect.x + rect.w - padX - chipW;
    const chipY = rect.y + rect.h * 0.18;
    ctx.fillStyle = PAL.matte;
    ctx.fillRect(chipX, chipY, chipW, chipH);
    ctx.strokeStyle = tagAccent;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(chipX, chipY, chipW, chipH);
    fittedText(ctx, tag, chipX + chipW * 0.5, chipY + chipH * 0.5 + 1, chipW - 18, `700 ${clamp(rect.h * 0.06, 12, 20).toFixed(1)}px ${FONT.mono}`, tagAccent, 'center', 'middle');

    const lineStartX = chipX + chipW * 0.68;
    const lineEndX = rect.x + padX + maxW * 0.42;
    const midY = chipY + chipH + (baseY - clipH - (chipY + chipH)) * 0.55;
    ctx.strokeStyle = muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lineStartX, chipY + chipH);
    ctx.lineTo(lineStartX, midY);
    ctx.lineTo(lineEndX, midY);
    ctx.lineTo(lineEndX, baseY - clipH + 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lineEndX, baseY - clipH + 6, 4, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    // Baseline clip-reveal hero text
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x + padX, baseY - clipH, maxW, clipH);
    ctx.clip();
    fittedText(ctx, text, rect.x + padX, baseY - clipH * 0.46 + (1 - riseP) * clipH, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    ctx.restore();

    // Baseline rule + micro footer
    ctx.fillStyle = muted;
    ctx.fillRect(rect.x + padX, baseY, maxW, 2.5);
    const metaFs = clamp(rect.h * 0.055, 11, 18);
    fittedText(ctx, footLeft, rect.x + padX, baseY + metaFs * 1.4, maxW * 0.6, `500 ${metaFs.toFixed(1)}px ${FONT.mono}`, muted, 'left', 'middle');
    fittedText(ctx, footRight, rect.x + rect.w - padX, baseY + metaFs * 1.4, maxW * 0.35, `700 ${metaFs.toFixed(1)}px ${FONT.mono}`, accent, 'right', 'middle');
  });
}

/**
 * Type 04B — L-to-R Wiper Reveal + 4px Hard Underline (Paper default)
 */
export function kineticWiperUnderline(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('kineticWiperUnderline');
  const d = safeData(data);
  const p = safeProgress(progress);
  const { bg, fg, accent } = resolveColors(d, true, 'signalOrange');

  const lead = String(d.lead ?? 'AUDIENCE OF').toUpperCase();
  const target = String(d.target ?? 'ONE').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(24, rect.w * 0.08);
    const maxW = Math.max(60, rect.w - padX * 2);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;
    const fs = fitFontSize(ctx, `${lead} ${target}`, maxW * 0.9, clamp(rect.h * 0.22, 24, 88), 18, 900, FONT.display);
    const gap = fs * 0.3;

    ctx.font = `800 ${fs.toFixed(1)}px ${FONT.display}`;
    const wLead = ctx.measureText(lead).width;
    ctx.font = `900 ${fs.toFixed(1)}px ${FONT.display}`;
    const wTgt = ctx.measureText(target).width;
    const totalW = wLead + gap + wTgt;
    const startX = cx - totalW * 0.5;

    fittedText(ctx, lead, startX, cy, maxW, `800 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');

    const tgtX = startX + wLead + gap;
    const wipeP = easeOutExpo(p);
    const revealW = (wTgt + 8) * wipeP;

    ctx.save();
    ctx.beginPath();
    ctx.rect(tgtX - 2, cy - fs * 0.65, revealW, fs * 1.3);
    ctx.clip();
    fittedText(ctx, target, tgtX, cy, maxW, `900 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
    ctx.restore();

    // Hard 4px underline + vertical wiper bar
    const ruleY = cy + fs * 0.52;
    ctx.fillStyle = accent;
    ctx.fillRect(tgtX, ruleY, Math.max(4, revealW), 5);
    ctx.fillRect(tgtX + revealW, cy - fs * 0.5, 5, fs * 1.04);
  });
}

/**
 * Type 05A — 3-Beat Down-Right Kinetic Cascade (Ink default)
 */
export function kineticCascade(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  const d = safeData(data);
  if (d.mode === 'lockup' || (d.light === true && d.mode !== 'cascade')) {
    return kineticOpposingLockup(ctx, rect, d, progress);
  }
  ctx.recordEchoWidget?.('kineticCascade');
  const p = safeProgress(progress);
  const { bg, fg, accent, onAccent } = resolveColors(d, false, 'signalOrange');

  const lines = Array.isArray(d.lines) && d.lines.length >= 2
    ? d.lines.slice(0, 3).map((s) => String(s).toUpperCase())
    : ['TOO CLOSE.', 'EXIT SHRINKS.', 'BOLT LOCKS.'];

  drawClippedStage(ctx, rect, bg, () => {
    const padX = Math.max(32, rect.w * 0.12);
    const maxW = Math.max(80, rect.w - padX * 2);
    const fs = clamp(rect.h * 0.16, 20, 68);
    const lineGap = fs * 1.34;
    const totalH = lineGap * (lines.length - 1);
    const startY = rect.y + (rect.h - totalH) * 0.5;
    const baseX = rect.x + padX;
    const indentStep = Math.min(72, rect.w * 0.08);

    // Dashed diagonal cascade vector cue on left
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(baseX - 18, startY - fs * 0.35);
    ctx.lineTo(baseX + indentStep * (lines.length - 1) - 18, startY + totalH + fs * 0.25);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    lines.forEach((line, idx) => {
      const startAt = idx * 0.22;
      const beatP = easeOutExpo(clamp01((p - startAt) / 0.45));
      if (beatP <= 0.02) return;
      const isLast = idx === lines.length - 1;
      const lx = baseX + indentStep * idx - (1 - beatP) * 18;
      const ly = startY + lineGap * idx;
      const alpha = isLast ? beatP : (idx === 0 ? 0.48 : 0.76) * beatP;

      ctx.save();
      ctx.globalAlpha = alpha;
      if (isLast) {
        ctx.font = `900 ${fs.toFixed(1)}px ${FONT.display}`;
        const bw = Math.min(maxW - indentStep * idx, ctx.measureText(line).width + fs * 0.46);
        const bh = fs * 1.15;
        ctx.fillStyle = accent;
        ctx.fillRect(lx - 8, ly - bh * 0.5, bw, bh);
        fittedText(ctx, line, lx + 4, ly + 2, bw - 16, `900 ${fs.toFixed(1)}px ${FONT.display}`, onAccent, 'left', 'middle');
      } else {
        fittedText(ctx, line, lx, ly, maxW - indentStep * idx, `800 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'left', 'middle');
      }
      ctx.restore();
    });
  });
}

/**
 * Type 05B — Opposing-Direction Lockup + Two-Tone Corner Crop Marks (Paper default)
 */
export function kineticOpposingLockup(ctx, rect, data = {}, progress = 1) {
  if (!validRect(rect, ctx)) return;
  ctx.recordEchoWidget?.('kineticOpposingLockup');
  const d = safeData(data);
  const p = safeProgress(progress);
  const { bg, fg, accent } = resolveColors(d, true, 'signalOrange');
  const altAccent = d.altAccent || PAL.clinicalBlue;

  const topLine = String(d.topLine ?? 'EMERGENCY').toUpperCase();
  const bottomLine = String(d.bottomLine ?? 'FREEDOM OVERRIDE').toUpperCase();

  drawClippedStage(ctx, rect, bg, () => {
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;
    const padX = Math.max(28, rect.w * 0.10);
    const maxW = Math.max(80, rect.w - padX * 2);
    const fs = fitFontSize(ctx, bottomLine, maxW * 0.78, clamp(rect.h * 0.18, 22, 74), 16, 900, FONT.display);
    const e = easeOutExpo(p);
    const travel = Math.min(54, rect.w * 0.08) * (1 - e);

    // Corner crop marks (Clinical Blue TL/BR, Signal Orange TR/BL)
    ctx.font = `900 ${fs.toFixed(1)}px ${FONT.display}`;
    const boxW = Math.min(maxW * 0.9, ctx.measureText(bottomLine).width + fs * 1.1);
    const boxH = fs * 2.85;
    const bx = cx - boxW * 0.5;
    const by = cy - boxH * 0.5;
    const arm = Math.max(12, fs * 0.35);

    const mark = (mx, my, dx, dy, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(mx + dx * arm, my);
      ctx.lineTo(mx, my);
      ctx.lineTo(mx, my + dy * arm);
      ctx.stroke();
    };
    mark(bx, by, 1, 1, altAccent);
    mark(bx + boxW, by, -1, 1, accent);
    mark(bx, by + boxH, 1, -1, accent);
    mark(bx + boxW, by + boxH, -1, -1, altAccent);

    ctx.save();
    ctx.globalAlpha = clamp01(p * 4.0);
    fittedText(ctx, `◄ ${topLine}`, cx + travel, cy - fs * 0.56, boxW - 24, `900 ${fs.toFixed(1)}px ${FONT.display}`, fg, 'center', 'middle');

    const pillW = Math.min(boxW - 20, ctx.measureText(bottomLine).width + fs * 0.65);
    const pillH = fs * 1.18;
    ctx.fillStyle = fg;
    ctx.fillRect(cx - travel - pillW * 0.5, cy + fs * 0.58 - pillH * 0.5, pillW, pillH);
    fittedText(ctx, `${bottomLine} ►`, cx - travel, cy + fs * 0.60, pillW - 14, `900 ${(fs * 0.88).toFixed(1)}px ${FONT.display}`, bg, 'center', 'middle');
    ctx.restore();
  });
}
