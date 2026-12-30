// ECHO Engine — Opt-in Stylised Captions Renderer (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { STAGE_W, STAGE_H, stageRectToOutput } from './stage.js';
import { T, lineWords } from './timing.js';
import { clamp01, easeMaskReveal, cueProgress, swissGrid } from './motion.js';
import { measureTextMetrics } from './typography.js';

export const STYLISED_DEFAULT_FPS = 30;
export const STYLISED_READABLE_FLOOR = 44; // px on 1920x1080 logical stage
export const STYLISED_MIN_SETTLE_HOLD = 2 / 30; // reserve >=2 settled frames before shot end

const normWord = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

export class StylisedCaptionError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'StylisedCaptionError';
    this.details = details;
  }
}

export class StylisedCaptionFitError extends StylisedCaptionError {
  constructor(message, details = {}) {
    super(message, details);
    this.name = 'StylisedCaptionFitError';
  }
}

function hexLuminance(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new StylisedCaptionError(`Expected 6-digit hex color token, got "${hex}"`);
  }
  const ch = hex.slice(1).match(/../g).map((p) => parseInt(p, 16) / 255);
  const lin = ch.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrastRatio(fgHex, bgHex) {
  const a = hexLuminance(fgHex);
  const b = hexLuminance(bgHex);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function assertReadableContrast(fgHex, bgHex, label, minRatio = 4.5) {
  const ratio = contrastRatio(fgHex, bgHex);
  if (ratio < minRatio) {
    throw new StylisedCaptionError(
      `Contrast violation for ${label}: ${fgHex} on ${bgHex} = ${ratio.toFixed(2)} (< ${minRatio})`,
      { label, fgHex, bgHex, ratio, minRatio }
    );
  }
  return ratio;
}

export function resolveStylisedPalette(field = 'ink', variant = 'signal-dark') {
  const isPaper = field === 'paper';
  const bg = isPaper ? PAL.paper : PAL.ink;
  const fg = isPaper ? PAL.paperText : PAL.ivory;
  const muted = isPaper ? PAL.mutedLight : PAL.mutedDark;

  let accentBg;
  let accentFg;
  let accentBorder = null;

  if (variant === 'ink-ivory') {
    accentBg = PAL.ink;
    accentFg = PAL.ivory;
  } else if (variant === 'light-dark') {
    accentBg = PAL.ivory;
    accentFg = PAL.paperText;
    accentBorder = PAL.ink;
  } else if (variant === 'burnt-ivory') {
    accentBg = PAL.burnt;
    accentFg = PAL.onBurnt;
  } else if (variant === 'signal-dark') {
    accentBg = PAL.signal;
    accentFg = PAL.onSignal;
  } else if (variant === 'clinical-blue') {
    accentBg = PAL.clinicalBlue;
    accentFg = PAL.onClinicalBlue;
  } else if (variant === 'cortisol-crimson') {
    accentBg = PAL.cortisolCrimson;
    accentFg = PAL.onCortisolCrimson;
  } else if (variant === 'neural-violet') {
    accentBg = PAL.neuralViolet;
    accentFg = PAL.onNeuralViolet;
  } else {
    throw new StylisedCaptionError(`Unsupported stylised caption accent variant "${variant}"`);
  }

  const emphasisRestFg = isPaper ? PAL.burnt : PAL.signal;
  assertReadableContrast(fg, bg, `${field}.fg/bg`);
  assertReadableContrast(muted, bg, `${field}.muted/bg`);
  assertReadableContrast(accentFg, accentBg, `${field}.${variant}.accent`);
  assertReadableContrast(emphasisRestFg, bg, `${field}.emphasisRest/bg`);

  return { field, bg, fg, muted, accentBg, accentFg, accentBorder, emphasisRestFg };
}

function resolveEmphasisRestColor(colorName, palette, { allowSignalOnPaperFallback = false } = {}) {
  if (!colorName) return palette.fg;
  if (colorName === 'accent') return palette.emphasisRestFg;
  if (colorName === 'signal') {
    return allowSignalOnPaperFallback && palette.field === 'paper' ? PAL.burnt : PAL.signal;
  }
  if (colorName === 'burnt') return PAL.burnt;
  if (colorName === 'clinicalBlue') return PAL.clinicalBlue;
  if (colorName === 'cortisolCrimson') return PAL.cortisolCrimson;
  if (colorName === 'neuralViolet') return PAL.neuralViolet;
  if (colorName === 'muted') return palette.muted;
  throw new StylisedCaptionError(`Unsupported stylised emphasis color "${colorName}"`, { colorName });
}

export function resolveCueTime(cueSpec, words = T.words, estimatedIndices = T.estimatedIndices) {
  if (typeof cueSpec === 'number' && Number.isFinite(cueSpec)) {
    return { at: cueSpec, end: cueSpec, wordIndices: [], uncertain: false };
  }
  if (!cueSpec || typeof cueSpec !== 'object') {
    throw new StylisedCaptionError('Cue specification must be a time number or { line, phrase, occurrence, edge }');
  }
  if (typeof cueSpec.at === 'number' && Number.isFinite(cueSpec.at)) {
    return { at: cueSpec.at, end: cueSpec.end ?? cueSpec.at, wordIndices: [], uncertain: false };
  }

  const { line, phrase, occurrence, edge = 's' } = cueSpec;
  if (!Number.isInteger(line) || line < 0) {
    throw new StylisedCaptionError(`Invalid cue line index: ${line}`);
  }
  const wanted = String(phrase ?? '').trim().split(/\s+/).map(normWord);
  if (wanted.length === 0 || wanted.some((w) => !w) || !['s', 'e'].includes(edge)) {
    throw new StylisedCaptionError(`Invalid cue phrase "${phrase}" or edge "${edge}"`);
  }

  const lw = Array.isArray(words) ? words.filter((w) => w.line === line) : lineWords(line);
  const matches = [];
  for (let i = 0; i <= lw.length - wanted.length; i++) {
    const ok = wanted.every((entry, off) => normWord(lw[i + off]?.w ?? '') === entry);
    if (ok) matches.push(i);
  }

  if (matches.length === 0) {
    throw new StylisedCaptionError(
      `Cue phrase "${phrase}" not found in line ${line}: "${lw.map((w) => w.w).join(' ')}"`,
      { line, phrase, matches: 0 }
    );
  }
  if (matches.length > 1 && occurrence == null) {
    throw new StylisedCaptionError(
      `Ambiguous cue phrase "${phrase}" in line ${line} (${matches.length} occurrences); specify explicit occurrence`,
      { line, phrase, matches: matches.length }
    );
  }
  const occ = occurrence == null ? 1 : occurrence;
  if (!Number.isInteger(occ) || occ < 1 || occ > matches.length) {
    throw new StylisedCaptionError(
      `Out-of-range occurrence ${occ} for "${phrase}" in line ${line} (found ${matches.length})`,
      { line, phrase, occurrence: occ, matches: matches.length }
    );
  }

  const startLocalIdx = matches[occ - 1];
  const endLocalIdx = startLocalIdx + wanted.length - 1;
  const firstWord = lw[startLocalIdx];
  const lastWord = lw[endLocalIdx];
  const globalIndices = [];
  for (let k = startLocalIdx; k <= endLocalIdx; k++) {
    const idx = words.indexOf(lw[k]);
    if (idx >= 0) globalIndices.push(idx);
  }
  const estSet = new Set(Array.isArray(estimatedIndices) ? estimatedIndices : []);
  const uncertain = globalIndices.some((idx) => estSet.has(idx));

  return {
    at: edge === 'e' ? lastWord.e : firstWord.s,
    startSec: firstWord.s,
    endSec: lastWord.e,
    wordIndices: globalIndices,
    uncertain,
  };
}

function findSubstringOccurrences(haystack, needle) {
  const hits = [];
  if (!needle) return hits;
  let from = 0;
  while (from <= haystack.length - needle.length) {
    const idx = haystack.indexOf(needle, from);
    if (idx === -1) break;
    hits.push({ start: idx, end: idx + needle.length });
    from = idx + needle.length;
  }
  return hits;
}

function findSpanInLine(lineText, target, occurrence, spanId) {
  const hits = findSubstringOccurrences(lineText, target);
  if (hits.length === 0) {
    throw new StylisedCaptionError(
      `Emphasis target "${target}" (${spanId}) not found verbatim in line "${lineText}"`,
      { spanId, target, lineText }
    );
  }
  if (hits.length > 1 && occurrence == null) {
    throw new StylisedCaptionError(
      `Ambiguous emphasis target "${target}" (${spanId}) appears ${hits.length} times in "${lineText}"; specify occurrence`,
      { spanId, target, occurrences: hits.length }
    );
  }
  const occ = occurrence == null ? 1 : occurrence;
  if (!Number.isInteger(occ) || occ < 1 || occ > hits.length) {
    throw new StylisedCaptionError(
      `Invalid emphasis occurrence ${occ} for "${target}" (${spanId}) in "${lineText}"`,
      { spanId, target, occurrence: occ, occurrences: hits.length }
    );
  }
  return hits[occ - 1];
}

function resolveEffectDuration(effect, fps) {
  if (Number.isFinite(effect?.frames) && effect.frames > 0) {
    return effect.frames / fps;
  }
  if (Number.isFinite(effect?.duration) && effect.duration >= 0) {
    return effect.duration;
  }
  if (effect?.type === 'word-strike') return 4 / fps;
  if (effect?.type === 'scale-snap') return 5 / fps;
  if (effect?.type === 'strike-and-snap') return 5 / fps;
  if (effect?.type === 'baseline-nudge') return 4 / fps;
  if (effect?.type === 'hard-underline') return 4 / fps;
  if (effect?.type === 'paper-inversion') return 1 / fps;
  return 4 / fps;
}

function clampEffectTiming(cueAt, rawDur, shotEnd, minSettleHold = STYLISED_MIN_SETTLE_HOLD) {
  if (!Number.isFinite(shotEnd)) return { duration: rawDur, skipped: false };
  const remaining = shotEnd - cueAt;
  if (remaining <= 0) return { duration: 0, skipped: true };
  const available = remaining - minSettleHold;
  if (available < 2 / 30) {
    return { duration: 0, skipped: true };
  }
  return { duration: Math.min(rawDur, available), skipped: false };
}

function measureSegment(ctx, text, font) {
  const m = measureTextMetrics(ctx, text, font);
  ctx.save();
  ctx.font = font;
  const raw = ctx.measureText(text);
  ctx.restore();
  const left = raw.actualBoundingBoxLeft ?? 0;
  const right = raw.actualBoundingBoxRight ?? m.width;
  return {
    width: m.width,
    ascent: m.ascent,
    descent: m.descent,
    height: m.height,
    leftBearing: left,
    rightBearing: right,
  };
}

function defaultLineTypography(layout, lineIdx, totalLines) {
  if (layout === 'single-hero') {
    return { fontSize: 108, fontWeight: 900, family: FONT.display };
  }
  if (layout === 'staggered-two-thought') {
    return lineIdx === 0
      ? { fontSize: 68, fontWeight: 800, family: FONT.display }
      : { fontSize: 88, fontWeight: 900, family: FONT.display };
  }
  // asymmetric-stack (default)
  if (totalLines >= 2 && lineIdx === 0) {
    return { fontSize: 64, fontWeight: 800, family: FONT.display };
  }
  return { fontSize: 92, fontWeight: 900, family: FONT.display };
}

const VALID_STYLISED_ENTRIES = new Set(['cut', 'mask', 'scale-snap']);
const VALID_STYLISED_TONES = new Set(['default', 'normal', 'primary', 'muted', 'accent', 'signal']);
const VALID_EFFECT_TYPES = new Set([
  'word-strike',
  'scale-snap',
  'strike-and-snap',
  'baseline-nudge',
  'hard-underline',
  'paper-inversion',
  'color-only',
]);

function tokenizeLineRuns(lineSpec, lineIndex, words, estimatedIndices, fps, shotStart, shotEnd) {
  const text = String(lineSpec.text ?? '');
  if (!text.trim()) {
    throw new StylisedCaptionError(`Line ${lineIndex} has empty text`);
  }
  const lineTone = lineSpec.tone ?? 'default';
  if (!VALID_STYLISED_TONES.has(lineTone)) {
    throw new StylisedCaptionError(`Unsupported stylised caption tone "${lineTone}"`, { lineIndex, tone: lineTone });
  }
  const defaultEntry = lineSpec.entry ?? 'cut';
  if (!VALID_STYLISED_ENTRIES.has(defaultEntry)) {
    throw new StylisedCaptionError(`Unsupported stylised caption entry "${defaultEntry}"`, { lineIndex, entry: defaultEntry });
  }

  // 1. Validate & map phrases sequentially onto [0, text.length]
  const rawPhrases = Array.isArray(lineSpec.phrases) && lineSpec.phrases.length > 0
    ? lineSpec.phrases
    : [{
        id: lineSpec.id ? `${lineSpec.id}-p0` : `L${lineIndex}-P0`,
        text,
        entry: defaultEntry,
        tone: lineTone,
        entryDuration: lineSpec.entryDuration,
        cue: lineSpec.cue ?? (lineSpec.at != null ? { at: lineSpec.at } : { at: shotStart ?? 0 }),
      }];

  const phrases = [];
  let cursor = 0;
  for (let pi = 0; pi < rawPhrases.length; pi++) {
    const p = rawPhrases[pi];
    const pText = String(p.text ?? '');
    if (!pText) {
      throw new StylisedCaptionError(`Line ${lineIndex} phrase ${pi} has empty text`);
    }
    const entry = p.entry ?? defaultEntry;
    if (!VALID_STYLISED_ENTRIES.has(entry)) {
      throw new StylisedCaptionError(`Unsupported stylised caption entry "${entry}"`, { lineIndex, phraseIndex: pi, entry });
    }
    const tone = p.tone ?? lineTone;
    if (!VALID_STYLISED_TONES.has(tone)) {
      throw new StylisedCaptionError(`Unsupported stylised caption tone "${tone}"`, { lineIndex, phraseIndex: pi, tone });
    }
    const idx = text.indexOf(pText, cursor);
    if (idx === -1) {
      throw new StylisedCaptionError(
        `Phrase "${pText}" does not align sequentially in line "${text}" from index ${cursor}`,
        { lineIndex, phrase: pText, lineText: text }
      );
    }
    const start = idx;
    const end = idx + pText.length;
    const cueInfo = resolveCueTime(
      p.cue ?? (p.at != null ? { at: p.at } : { at: shotStart ?? 0 }),
      words,
      estimatedIndices
    );
    const defaultEntryDur = entry === 'scale-snap' ? 5 / fps : 4 / fps;
    const rawEntryDur = Number.isFinite(p.entryDuration) ? p.entryDuration : defaultEntryDur;
    const entryClamped = clampEffectTiming(cueInfo.at, rawEntryDur, shotEnd);
    phrases.push({
      id: p.id || `L${lineIndex}-P${pi}`,
      text: pText,
      start,
      end,
      entry,
      tone,
      axis: p.axis || 'y',
      cue: p.cue ?? (p.at != null ? { at: p.at } : { at: cueInfo.at }),
      cueAt: cueInfo.at,
      cueInfo,
      entryDuration: entryClamped.skipped ? 0 : entryClamped.duration,
      entrySkipped: entryClamped.skipped,
    });
    cursor = end;
  }

  // Check uncovered non-whitespace characters between phrases
  let covered = new Array(text.length).fill(false);
  for (const ph of phrases) {
    for (let k = ph.start; k < ph.end; k++) covered[k] = true;
  }
  for (let k = 0; k < text.length; k++) {
    if (!covered[k] && !/\s/.test(text[k])) {
      throw new StylisedCaptionError(
        `Line "${text}" contains text "${text.slice(k)}" outside authored phrases`,
        { lineIndex, lineText: text }
      );
    }
  }

  // 2. Validate & map emphasis spans
  const rawEmphasis = Array.isArray(lineSpec.emphasis) ? lineSpec.emphasis : [];
  const emphasis = rawEmphasis.map((em, ei) => {
    const id = em.id || `L${lineIndex}-E${ei}`;
    const range = findSpanInLine(text, em.target, em.occurrence, id);
    let effect = null;
    if (em.effect) {
      const fx = em.effect;
      if (!VALID_EFFECT_TYPES.has(fx.type)) {
        throw new StylisedCaptionError(`Unsupported stylised effect type "${fx.type}"`, { lineIndex, effectType: fx.type });
      }
      const fxId = fx.id || `${id}-fx`;
      const cueInfo = resolveCueTime(
        fx.cue ?? (fx.at != null ? { at: fx.at } : { at: shotStart ?? 0 }),
        words,
        estimatedIndices
      );
      const rawDur = resolveEffectDuration(fx, fps);
      const clamped = clampEffectTiming(cueInfo.at, rawDur, shotEnd);
      effect = {
        ...fx,
        id: fxId,
        cueAt: cueInfo.at,
        cueInfo,
        rawDuration: rawDur,
        duration: clamped.duration,
        skipped: clamped.skipped,
        snapScale: fx.snapScale ?? 1.07,
        nudge: fx.nudge || { dx: 10, dy: 0 },
        variant: fx.variant || 'signal-dark',
      };
    }
    return {
      ...em,
      id,
      start: range.start,
      end: range.end,
      scale: Number.isFinite(em.scale) && em.scale > 0 ? em.scale : 1,
      effect,
    };
  }).sort((a, b) => a.start - b.start);

  for (let i = 1; i < emphasis.length; i++) {
    if (emphasis[i].start < emphasis[i - 1].end) {
      throw new StylisedCaptionError(
        `Overlapping emphasis spans "${emphasis[i - 1].id}" and "${emphasis[i].id}" in line "${text}"`,
        { lineIndex, prev: emphasis[i - 1].id, next: emphasis[i].id }
      );
    }
  }

  // 3. Split line into contiguous runs with (phraseIndex, emphasisIndex)
  const boundaries = new Set([0, text.length]);
  for (const ph of phrases) {
    boundaries.add(ph.start);
    boundaries.add(ph.end);
  }
  for (const em of emphasis) {
    boundaries.add(em.start);
    boundaries.add(em.end);
  }
  const pts = Array.from(boundaries).sort((a, b) => a - b);
  const runs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (a >= b) continue;
    const sub = text.slice(a, b);
    let phraseIndex = phrases.findIndex((p) => a >= p.start && b <= p.end);
    if (phraseIndex === -1) {
      // Inter-phrase whitespace attaches to the next phrase so spacing stays stable
      phraseIndex = phrases.findIndex((p) => p.start >= b);
      if (phraseIndex === -1) phraseIndex = phrases.length - 1;
    }
    const emphasisIndex = emphasis.findIndex((e) => a >= e.start && b <= e.end);
    runs.push({ text: sub, start: a, end: b, phraseIndex, emphasisIndex });
  }

  return { phrases, emphasis, runs };
}

function measureLinesAtScale(ctx, lineDefs, layout, align, bounds, scaleFactor, spec) {
  const measuredLines = [];
  let maxLineW = 0;

  for (let li = 0; li < lineDefs.length; li++) {
    const ld = lineDefs[li];
    const baseDefaults = defaultLineTypography(layout, li, lineDefs.length);
    const baseFontSize = (ld.fontSize ?? baseDefaults.fontSize) * scaleFactor;
    const fontWeight = ld.fontWeight ?? baseDefaults.fontWeight;
    const family = ld.family ?? baseDefaults.family;

    const lineGap = Number.isFinite(ld.gapAfter) ? ld.gapAfter * scaleFactor : null;
    const indentX = layout === 'staggered-two-thought' && li > 0
      ? (ld.indentX ?? 120) * scaleFactor
      : (ld.indentX ?? 0) * scaleFactor;

    let cursorX = 0;
    let maxAscent = 0;
    let maxDescent = 0;
    let peakTopPad = 0;
    let peakBotPad = 0;
    let minGlyphX = Infinity;
    let maxGlyphX = -Infinity;
    const tokens = [];

    for (let ri = 0; ri < ld.runs.length; ri++) {
      const run = ld.runs[ri];
      const em = run.emphasisIndex >= 0 ? ld.emphasis[run.emphasisIndex] : null;
      const tokenFontSize = baseFontSize * (em ? em.scale : 1);
      const tokenWeight = em?.fontWeight ?? (em ? 900 : fontWeight);
      const font = `${tokenWeight} ${tokenFontSize.toFixed(2)}px ${family}`;
      const metrics = measureSegment(ctx, run.text, font);

      const fx = em?.effect;
      const isUnderline = fx?.type === 'hard-underline';
      const hasAccentBox = Boolean(
        fx && ['word-strike', 'strike-and-snap', 'paper-inversion', 'hard-underline'].includes(fx.type)
      ) || Boolean(em?.boxed) || Boolean(em?.invertBox);
      const padX = hasAccentBox ? (fx?.padding?.x ?? Math.max(14, Math.round(tokenFontSize * 0.16))) : 0;
      const padY = hasAccentBox ? (fx?.padding?.y ?? Math.max(10, Math.round(tokenFontSize * 0.12))) : 0;
      const underlineH = isUnderline ? Math.max(5, Math.round(tokenFontSize * 0.08)) : 0;
      const underlineBotPad = isUnderline ? Math.max(padY, 4 + underlineH + 2) : padY;

      const ph = ld.phrases[run.phraseIndex];
      const entrySnap = ph?.entry === 'scale-snap' ? 1.07 : 1;
      const fxSnap = fx && (fx.type === 'scale-snap' || fx.type === 'strike-and-snap')
        ? (fx.snapScale ?? 1.07)
        : 1;
      const snapScale = Math.max(entrySnap, fxSnap);
      const nudgeDx = fx && fx.type === 'baseline-nudge' ? (fx.nudge?.dx ?? 10) : 0;
      const nudgeDy = fx && fx.type === 'baseline-nudge' ? (fx.nudge?.dy ?? 0) : 0;

      const glyphSpanW = Math.max(metrics.width, metrics.leftBearing + metrics.rightBearing);
      const boxW = glyphSpanW + padX * 2;
      const boxH = metrics.ascent + metrics.descent + padY + underlineBotPad;
      const extraPeakX = ((snapScale - 1) * boxW * 0.5) + Math.abs(nudgeDx);
      const extraPeakY = ((snapScale - 1) * boxH * 0.5) + Math.abs(nudgeDy);

      // Reserve left peak clearance + accent padding only for accented/animated tokens
      if (ri > 0 && (hasAccentBox || extraPeakX > 0)) {
        cursorX += Math.max(0, metrics.leftBearing) + padX * 0.5 + extraPeakX;
      }

      const drawX = cursorX;
      const gLeft = drawX - metrics.leftBearing;
      const gRight = drawX + Math.max(metrics.width, metrics.rightBearing);
      const boxLeft = gLeft - padX;
      const boxRight = gRight + padX;
      const peakLeft = boxLeft - extraPeakX;
      const peakRight = boxRight + extraPeakX;

      minGlyphX = Math.min(minGlyphX, peakLeft);
      maxGlyphX = Math.max(maxGlyphX, peakRight);

      maxAscent = Math.max(maxAscent, metrics.ascent + padY + extraPeakY);
      maxDescent = Math.max(maxDescent, metrics.descent + underlineBotPad + extraPeakY);
      peakTopPad = Math.max(peakTopPad, padY + extraPeakY);
      peakBotPad = Math.max(peakBotPad, underlineBotPad + extraPeakY);

      tokens.push({
        ...run,
        font,
        fontSize: tokenFontSize,
        fontWeight: tokenWeight,
        relX: drawX,
        metrics,
        padX,
        padY,
        snapScale,
        nudgeDx,
        nudgeDy,
        extraPeakX,
        extraPeakY,
        relBox: {
          x: boxLeft,
          topOffset: -(metrics.ascent + padY),
          w: boxRight - boxLeft,
          h: boxH,
        },
        relPeakBox: {
          x: peakLeft,
          topOffset: -(metrics.ascent + padY + extraPeakY),
          w: peakRight - peakLeft,
          h: boxH + extraPeakY * 2,
        },
        emphasis: em,
      });

      const trailAdvance = (hasAccentBox || extraPeakX > 0)
        ? Math.max(metrics.width, metrics.rightBearing) + padX * 0.65 + extraPeakX
        : metrics.width;
      cursorX += trailAdvance;
    }

    const totalAdvance = Math.max(cursorX, maxGlyphX) - Math.min(0, minGlyphX);
    const leftShift = minGlyphX < 0 ? -minGlyphX : 0;
    const effectiveW = (align === 'center' ? 0 : indentX) + totalAdvance;
    maxLineW = Math.max(maxLineW, effectiveW);

    measuredLines.push({
      lineDef: ld,
      baseFontSize,
      indentX,
      leftShift,
      width: totalAdvance,
      effectiveW,
      maxAscent,
      maxDescent,
      peakTopPad,
      peakBotPad,
      lineGap,
      tokens,
    });
  }

  // Stack lines vertically
  const defaultGap = layout === 'staggered-two-thought' ? 42 * scaleFactor : 24 * scaleFactor;
  let relY = 0;
  for (let li = 0; li < measuredLines.length; li++) {
    const ml = measuredLines[li];
    const baselineY = relY + ml.maxAscent;
    ml.relBaselineY = baselineY;
    relY = baselineY + ml.maxDescent + (li < measuredLines.length - 1 ? (ml.lineGap ?? defaultGap) : 0);
  }
  const totalH = relY;

  // Position inside bounds
  const startY = bounds.y + Math.max(0, (bounds.h - totalH) * 0.5);
  for (const ml of measuredLines) {
    const lineBaseX = align === 'center'
      ? bounds.x + (bounds.w - ml.width) * 0.5 + ml.leftShift
      : bounds.x + ml.indentX + ml.leftShift;
    const baselineY = startY + ml.relBaselineY;
    ml.x = lineBaseX;
    ml.baselineY = baselineY;
    for (const tok of ml.tokens) {
      tok.x = lineBaseX + tok.relX;
      tok.y = baselineY;
      tok.box = {
        x: lineBaseX + tok.relBox.x,
        y: baselineY + tok.relBox.topOffset,
        w: tok.relBox.w,
        h: tok.relBox.h,
      };
      tok.peakBox = {
        x: lineBaseX + tok.relPeakBox.x,
        y: baselineY + tok.relPeakBox.topOffset,
        w: tok.relPeakBox.w,
        h: tok.relPeakBox.h,
      };
    }
  }

  // Check exact fit within bounds AND active 1920x1080 safe envelope
  let overflowLine = null;
  for (const ml of measuredLines) {
    for (const tok of ml.tokens) {
      if (!tok.text.trim()) continue;
      if (
        tok.peakBox.x < bounds.x - 1 ||
        tok.peakBox.x + tok.peakBox.w > bounds.x + bounds.w + 1 ||
        tok.peakBox.y < bounds.y - 1 ||
        tok.peakBox.y + tok.peakBox.h > bounds.y + bounds.h + 1
      ) {
        overflowLine = {
          text: ml.lineDef.text,
          token: tok.text,
          measuredWidth: Math.round(ml.effectiveW),
          availableWidth: Math.round(bounds.w),
          measuredHeight: Math.round(totalH),
          availableHeight: Math.round(bounds.h),
        };
        break;
      }
    }
    if (overflowLine) break;
  }

  const minTokenFont = Math.min(...measuredLines.flatMap((ml) => ml.tokens.map((t) => t.fontSize)));

  return {
    lines: measuredLines,
    totalH,
    maxLineW,
    scaleFactor,
    minTokenFont,
    fits: !overflowLine && maxLineW <= bounds.w + 1 && totalH <= bounds.h + 1,
    overflow: overflowLine,
  };
}

function occurrenceInSlice(sliceText, target, relStart) {
  const hits = findSubstringOccurrences(sliceText, target);
  const idx = hits.findIndex((h) => h.start === relStart);
  return idx >= 0 ? idx + 1 : 1;
}

function alignTokensToLineWords(tokens, lw, words, estimatedIndices) {
  if (!Array.isArray(tokens) || tokens.length === 0 || !Array.isArray(lw) || lw.length === 0) return null;
  const estSet = new Set(Array.isArray(estimatedIndices) ? estimatedIndices : []);
  const normTokens = tokens.map(normWord);
  if (normTokens.some((t) => !t)) return null;

  const tryMatchFrom = (startLw) => {
    const out = [];
    let ti = 0;
    let wi = startLw;
    while (ti < normTokens.length && wi < lw.length) {
      const target = normTokens[ti];
      // 1:1 or 1:N (e.g. "forty-seven" <-> ["forty","seven"], "weren't" <-> ["weren","'t"])
      let matched = false;
      let acc = '';
      for (let span = 1; span <= 3 && wi + span <= lw.length; span++) {
        acc += normWord(lw[wi + span - 1]?.w ?? '');
        if (acc === target) {
          const indices = [];
          for (let k = wi; k < wi + span; k++) {
            const gi = Array.isArray(words) ? words.indexOf(lw[k]) : -1;
            if (gi >= 0) indices.push(gi);
          }
          out.push({
            s: lw[wi].s,
            e: lw[wi + span - 1].e,
            uncertain: indices.some((idx) => estSet.has(idx)),
          });
          ti += 1;
          wi += span;
          matched = true;
          break;
        }
        if (!target.startsWith(acc)) break;
      }
      if (matched) continue;

      // N:1 (e.g. two tokens matching one merged Whisper word)
      const wNorm = normWord(lw[wi]?.w ?? '');
      let tokAcc = '';
      let matchedMultiTok = false;
      for (let tSpan = 2; tSpan <= 3 && ti + tSpan <= normTokens.length; tSpan++) {
        tokAcc = normTokens.slice(ti, ti + tSpan).join('');
        if (tokAcc === wNorm) {
          const gi = Array.isArray(words) ? words.indexOf(lw[wi]) : -1;
          const unc = gi >= 0 && estSet.has(gi);
          for (let k = 0; k < tSpan; k++) {
            out.push({ s: lw[wi].s, e: lw[wi].e, uncertain: unc });
          }
          ti += tSpan;
          wi += 1;
          matchedMultiTok = true;
          break;
        }
        if (!wNorm.startsWith(tokAcc)) break;
      }
      if (!matchedMultiTok) return null;
    }
    return ti === normTokens.length ? out : null;
  };

  for (let startLw = 0; startLw < lw.length; startLw++) {
    const matched = tryMatchFrom(startLw);
    if (matched) return matched;
  }
  return null;
}

function cloneEmphasisForSlice(emphasisList, sliceText, sliceStart, sliceEnd) {
  return emphasisList
    .filter((em) => em.start >= sliceStart && em.end <= sliceEnd)
    .map((em) => ({
      id: em.id,
      target: em.target,
      occurrence: occurrenceInSlice(sliceText, em.target, em.start - sliceStart),
      scale: em.scale,
      color: em.color,
      boxed: em.boxed,
      invertBox: em.invertBox,
      fontWeight: em.fontWeight,
      effect: em.effect
        ? {
            ...em.effect,
            cue: em.effect.cue ?? (em.effect.at != null ? { at: em.effect.at } : { at: em.effect.cueAt }),
          }
        : undefined,
    }));
}

function splitLongLineIntoWordPages(ctx, ld, li, layout, align, bounds, minFontSize, words, estimatedIndices, fps, shotEnd) {
  const tokens = ld.text.trim().split(/\s+/);
  const lineIndex = ld.line ?? ld.phrases?.[0]?.cue?.line ?? li;
  const lw = Array.isArray(words) ? words.filter((w) => w.line === lineIndex) : [];
  if (tokens.length <= 1 || lw.length === 0) return null;
  const tokenTimings = alignTokensToLineWords(tokens, lw, words, estimatedIndices);
  if (!tokenTimings || tokenTimings.length !== tokens.length) return null;

  // Greedily group words that fit within bounds at minFontSize
  const pages = [];
  let i = 0;
  let charCursor = 0;
  while (i < tokens.length) {
    let endIdx = i;
    let bestText = tokens[i];
    for (let j = i; j < tokens.length; j++) {
      const candidate = tokens.slice(i, j + 1).join(' ');
      const probeSpec = {
        id: `${ld.id || `L${li}`}-wpage-${pages.length}`,
        text: candidate,
        fontSize: minFontSize,
        fontWeight: ld.fontWeight,
        family: ld.family,
        phrases: [{ id: `wp-${li}-${pages.length}`, text: candidate, entry: 'cut', cue: { at: tokenTimings[i].s } }],
        emphasis: [],
      };
      const tok = tokenizeLineRuns(probeSpec, li, words, estimatedIndices, fps, tokenTimings[i].s, shotEnd);
      const m = measureLinesAtScale(ctx, [{ ...probeSpec, ...tok }], layout, align, bounds, 1.0, {});
      if (m.fits) {
        endIdx = j;
        bestText = candidate;
      } else {
        break;
      }
    }
    const startChar = ld.text.indexOf(bestText, charCursor);
    const endChar = startChar >= 0 ? startChar + bestText.length : charCursor + bestText.length;
    const subSpec = {
      id: `${ld.id || `L${li}`}-wpage-${pages.length}`,
      text: bestText,
      fontSize: minFontSize,
      fontWeight: ld.fontWeight,
      family: ld.family,
      phrases: [{ id: `L${li}-WP${pages.length}`, text: bestText, entry: 'cut', cue: { at: tokenTimings[i].s } }],
      emphasis: startChar >= 0 ? cloneEmphasisForSlice(ld.emphasis, bestText, startChar, endChar) : [],
    };
    const tokenized = tokenizeLineRuns(subSpec, li, words, estimatedIndices, fps, tokenTimings[i].s, shotEnd);
    if (tokenTimings[i].uncertain && tokenized.phrases[0]?.cueInfo) {
      tokenized.phrases[0].cueInfo.uncertain = true;
    }
    pages.push({
      id: `L${li}-wp-${pages.length}`,
      startAt: tokenTimings[i].s,
      lineDefs: [{ ...subSpec, ...tokenized }],
    });
    charCursor = endChar;
    i = endIdx + 1;
  }
  return pages;
}

function buildSequentialPages(ctx, lineDefs, layout, align, bounds, minFontSize, words, estimatedIndices, fps, shotEnd) {
  // Split authored lines/phrases into individual verified-cue sequential pages
  const pages = [];
  for (let li = 0; li < lineDefs.length; li++) {
    const ld = lineDefs[li];
    if (ld.phrases.length > 1) {
      for (let pi = 0; pi < ld.phrases.length; pi++) {
        const ph = ld.phrases[pi];
        const subSpec = {
          id: `${ld.id || `L${li}`}-page-${pi}`,
          text: ph.text,
          fontSize: ld.fontSize,
          fontWeight: ld.fontWeight,
          family: ld.family,
          phrases: [{ ...ph, entry: ph.entry || 'cut' }],
          emphasis: cloneEmphasisForSlice(ld.emphasis, ph.text, ph.start, ph.end),
        };
        const tokenized = tokenizeLineRuns(subSpec, li, words, estimatedIndices, fps, ph.cueAt, shotEnd);
        pages.push({
          id: `${ph.id}-page`,
          startAt: ph.cueAt,
          lineDefs: [{ ...subSpec, ...tokenized }],
        });
      }
    } else {
      const singleAttempt = measureLinesAtScale(ctx, [ld], layout, align, bounds, 1.0, {});
      if (!singleAttempt.fits) {
        const wordPages = splitLongLineIntoWordPages(ctx, ld, li, layout, align, bounds, minFontSize, words, estimatedIndices, fps, shotEnd);
        if (wordPages && wordPages.length > 1) {
          pages.push(...wordPages);
          continue;
        }
      }
      let startAt = ld.phrases[0].cueAt;
      if (pages.length > 0 && startAt <= pages[pages.length - 1].startAt && ld.line != null) {
        const tokens = ld.text.trim().split(/\s+/);
        const lw = Array.isArray(words) ? words.filter((w) => w.line === ld.line) : [];
        const aligned = alignTokensToLineWords(tokens, lw, words, estimatedIndices);
        if (aligned && aligned[0].s > pages[pages.length - 1].startAt) {
          startAt = aligned[0].s;
        }
      }
      pages.push({
        id: `L${li}-page`,
        startAt,
        lineDefs: [ld],
      });
    }
  }

  // Merge simultaneous/non-advancing consecutive pages rather than producing zero-duration pages
  const normalizedPages = [];
  for (const pg of pages) {
    const prev = normalizedPages[normalizedPages.length - 1];
    if (prev && pg.startAt <= prev.startAt + 1e-6) {
      prev.lineDefs = prev.lineDefs.concat(pg.lineDefs);
      prev.id = `${prev.id}+${pg.id}`;
    } else {
      normalizedPages.push({ ...pg, lineDefs: pg.lineDefs.slice() });
    }
  }
  for (let i = 0; i < normalizedPages.length; i++) {
    normalizedPages[i].endAt = i + 1 < normalizedPages.length ? normalizedPages[i + 1].startAt : (shotEnd ?? Infinity);
  }
  return normalizedPages;
}

export function prepareStylisedCaptions(ctx, spec, runtime = {}) {
  if (!ctx) throw new StylisedCaptionError('prepareStylisedCaptions requires a Canvas 2D context');
  if (!spec || typeof spec !== 'object') throw new StylisedCaptionError('Stylised caption spec must be an object');

  const fps = spec.fps ?? runtime.fps ?? STYLISED_DEFAULT_FPS;
  const words = runtime.words ?? T.words;
  const estimatedIndices = runtime.estimatedIndices ?? T.estimatedIndices;
  const shotStart = runtime.shotStart ?? spec.shotStart ?? 0;
  const shotEnd = runtime.shotEnd ?? spec.shotEnd ?? Infinity;
  const layout = spec.layout || 'asymmetric-stack';
  const align = spec.align || (layout === 'single-hero' ? 'center' : 'left');
  const field = spec.field || 'ink';
  const minFontSize = spec.minFontSize ?? STYLISED_READABLE_FLOOR;
  const allowPagingFallback = spec.allowPagingFallback !== false;

  if (!['asymmetric-stack', 'single-hero', 'staggered-two-thought'].includes(layout)) {
    throw new StylisedCaptionError(`Unsupported stylised caption layout "${layout}"`);
  }
  if (!['ink', 'paper'].includes(field)) {
    throw new StylisedCaptionError(`Unsupported field palette "${field}"`);
  }

  // Validate active 1920x1080 safe area defaults
  const grid = swissGrid(spec.gridCol ?? 1, spec.gridSpan ?? 11);
  const defaultBounds = { x: grid.x, y: 140, w: grid.w, h: 800 };
  const bounds = spec.bounds ? { ...defaultBounds, ...spec.bounds } : defaultBounds;
  if (bounds.x < 48 || bounds.y < 36 || bounds.x + bounds.w > STAGE_W - 48 || bounds.y + bounds.h > STAGE_H - 36) {
    throw new StylisedCaptionError(
      `Stylised caption bounds [${bounds.x}, ${bounds.y}, ${bounds.w}, ${bounds.h}] exceed 1920x1080 safe stage`,
      { bounds }
    );
  }

  // Resolve and validate shot-level effects (e.g. paper-inversion)
  const rawEffects = Array.isArray(spec.effects) ? spec.effects : [];
  const seenEffectIds = new Set();
  const shotEffects = rawEffects.map((fx, i) => {
    const id = fx.id || `shot-fx-${i}`;
    if (seenEffectIds.has(id)) {
      throw new StylisedCaptionError(`Duplicate effect id "${id}"`);
    }
    seenEffectIds.add(id);
    const cueInfo = resolveCueTime(
      fx.cue ?? (fx.at != null ? { at: fx.at } : { at: shotStart }),
      words,
      estimatedIndices
    );
    return {
      ...fx,
      id,
      cueAt: cueInfo.at,
      cueInfo,
      variant: fx.variant || 'ink-ivory',
    };
  });

  const inversionEffects = shotEffects.filter((e) => e.type === 'paper-inversion');

  // Tokenize and validate lines, phrases, emphasis spans & cues
  if (!Array.isArray(spec.lines) || spec.lines.length === 0) {
    throw new StylisedCaptionError('Stylised caption spec requires non-empty lines array');
  }
  const seenPhraseIds = new Set();
  const lineDefs = spec.lines.map((lineSpec, li) => {
    const tok = tokenizeLineRuns(lineSpec, li, words, estimatedIndices, fps, shotStart, shotEnd);
    for (const ph of tok.phrases) {
      if (seenPhraseIds.has(ph.id)) throw new StylisedCaptionError(`Duplicate phrase id "${ph.id}"`);
      seenPhraseIds.add(ph.id);
    }
    for (const em of tok.emphasis) {
      if (seenEffectIds.has(em.id)) throw new StylisedCaptionError(`Duplicate emphasis/effect id "${em.id}"`);
      seenEffectIds.add(em.id);
      if (em.effect) {
        if (seenEffectIds.has(em.effect.id)) throw new StylisedCaptionError(`Duplicate effect id "${em.effect.id}"`);
        seenEffectIds.add(em.effect.id);
        if (em.effect.type === 'paper-inversion') {
          em.invertBox = true;
          inversionEffects.push(em.effect);
        } else {
          resolveStylisedPalette(field, em.effect.variant);
        }
      }
    }
    return { ...lineSpec, ...tok };
  });

  if (inversionEffects.length > 1) {
    throw new StylisedCaptionError(
      'Only one paper-inversion switch is allowed per shot to avoid repeated inversion flashes',
      { count: inversionEffects.length }
    );
  }

  // Validate contrast on initial field and inverted field if used
  const basePalette = resolveStylisedPalette(field, 'signal-dark');
  let invertedPalette = null;
  if (inversionEffects.length === 1) {
    const invertedField = field === 'ink' ? 'paper' : 'ink';
    const invVariant = inversionEffects[0].variant || (invertedField === 'paper' ? 'ink-ivory' : 'light-dark');
    invertedPalette = resolveStylisedPalette(invertedField, invVariant);
    if (invertedPalette.accentBg.toLowerCase() === invertedPalette.bg.toLowerCase() && !invertedPalette.accentBorder) {
      throw new StylisedCaptionError(
        `Paper-inversion variant "${invVariant}" matches inverted field "${invertedField}" background without border`,
        { invertedField, invVariant }
      );
    }
  }

  for (const ld of lineDefs) {
    for (const em of ld.emphasis) {
      if (em.color) {
        const baseColor = resolveEmphasisRestColor(em.color, basePalette);
        assertReadableContrast(baseColor, basePalette.bg, `${spec.id || 'beat'}.${em.id}.baseColor(${em.color})`);
        if (invertedPalette && !(em.invertBox || em.effect?.type === 'paper-inversion' || em.boxed)) {
          const invColor = resolveEmphasisRestColor(em.color, invertedPalette, { allowSignalOnPaperFallback: true });
          assertReadableContrast(invColor, invertedPalette.bg, `${spec.id || 'beat'}.${em.id}.invertedColor(${em.color})`);
        }
      }
      if (em.effect && em.effect.type !== 'paper-inversion') {
        const baseFxPal = resolveStylisedPalette(field, em.effect.variant);
        if ((em.effect.type === 'word-strike' || em.effect.type === 'strike-and-snap') &&
            baseFxPal.accentBg.toLowerCase() === baseFxPal.bg.toLowerCase() && !baseFxPal.accentBorder) {
          throw new StylisedCaptionError(
            `Strike variant "${em.effect.variant}" matches "${field}" background without border`,
            { effectId: em.effect.id, field, variant: em.effect.variant }
          );
        }
        em.effect.resolvedPalette = baseFxPal;
        if (invertedPalette) {
          em.effect.resolvedInvertedPalette = resolveStylisedPalette(invertedPalette.field, em.effect.variant);
        }
      }
    }
  }

  // 4-step layout fallback:
  // 1. Authored line split at nominal font size (scaleFactor = 1.0)
  let fitMode = 'authored-split';
  let layoutAttempt = measureLinesAtScale(ctx, lineDefs, layout, align, bounds, 1.0, spec);
  let compiledPages = null;

  if (layoutAttempt.fits) {
    compiledPages = [{ id: 'page-0', startAt: shotStart, endAt: shotEnd, layout: layoutAttempt }];
  } else {
    // 2. Scale down type proportionally down to tested readable floor
    const wRatio = layoutAttempt.maxLineW > 0 ? (bounds.w - 4) / layoutAttempt.maxLineW : 1;
    const hRatio = layoutAttempt.totalH > 0 ? (bounds.h - 4) / layoutAttempt.totalH : 1;
    const neededScale = Math.min(1, wRatio, hRatio);
    const minNominal = Math.min(...lineDefs.map((ld, li) => ld.fontSize ?? defaultLineTypography(layout, li, lineDefs.length).fontSize));
    const floorScale = minFontSize / minNominal;

    if (neededScale >= floorScale) {
      const scaled = measureLinesAtScale(ctx, lineDefs, layout, align, bounds, neededScale * 0.98, spec);
      if (scaled.fits && scaled.minTokenFont >= minFontSize - 0.5) {
        fitMode = 'scaled-to-floor';
        compiledPages = [{ id: 'page-0', startAt: shotStart, endAt: shotEnd, layout: scaled }];
      }
    }

    // 3. Sequential phrase pages with verified cues
    if (!compiledPages && allowPagingFallback) {
      const seqPages = buildSequentialPages(ctx, lineDefs, layout, align, bounds, minFontSize, words, estimatedIndices, fps, shotEnd);
      const measuredSeq = [];
      let failedPage = null;

      for (const page of seqPages) {
        let attempt = measureLinesAtScale(ctx, page.lineDefs, layout, align, bounds, 1.0, spec);
        if (!attempt.fits) {
          const pWRatio = attempt.maxLineW > 0 ? (bounds.w - 4) / attempt.maxLineW : 1;
          const pHRatio = attempt.totalH > 0 ? (bounds.h - 4) / attempt.totalH : 1;
          const pScale = Math.min(1, pWRatio, pHRatio) * 0.98;
          const pMinNom = Math.min(...page.lineDefs.map((ld, li) => ld.fontSize ?? defaultLineTypography(layout, li, page.lineDefs.length).fontSize));
          if (pScale >= minFontSize / pMinNom) {
            attempt = measureLinesAtScale(ctx, page.lineDefs, layout, align, bounds, pScale, spec);
          }
        }
        if (!attempt.fits || attempt.minTokenFont < minFontSize - 0.5) {
          failedPage = {
            failingPhrase: page.lineDefs.map((l) => l.text).join(' '),
            overflow: attempt.overflow,
            minTokenFont: attempt.minTokenFont,
          };
          break;
        }
        measuredSeq.push({ id: page.id, startAt: page.startAt, endAt: page.endAt, layout: attempt });
      }

      if (!failedPage && measuredSeq.length > 0) {
        fitMode = 'sequential-phrase-pages';
        compiledPages = measuredSeq;
      } else {
        throw new StylisedCaptionFitError(
          `Unfit copy exceeds readable floor (${minFontSize}px) inside bounds: failing phrase "${failedPage?.failingPhrase || lineDefs[0].text}"`,
          failedPage || { failingPhrase: lineDefs[0].text }
        );
      }
    }

    // 4. Flag genuinely unfit copy
    if (!compiledPages) {
      const failingPhrase = layoutAttempt.overflow?.text || lineDefs[0].text;
      throw new StylisedCaptionFitError(
        `Unfit copy exceeds bounds [${bounds.w}x${bounds.h}] at readable floor (${minFontSize}px): failing phrase "${failingPhrase}"`,
        { failingPhrase, overflow: layoutAttempt.overflow }
      );
    }
  }

  // Collect anchors for match-cuts & uncertain-timing metadata
  const targetBoxes = {};
  const uncertainCues = [];
  for (const page of compiledPages) {
    for (const ml of page.layout.lines) {
      for (const ph of ml.lineDef.phrases) {
        if (ph.cueInfo?.uncertain) uncertainCues.push({ id: ph.id, at: ph.cueAt });
      }
      for (const tok of ml.tokens) {
        if (tok.emphasis) {
          targetBoxes[tok.emphasis.id] = {
            box: tok.box,
            peakBox: tok.peakBox,
            baselineY: tok.y,
            text: tok.text,
          };
          if (tok.emphasis.effect?.cueInfo?.uncertain) {
            uncertainCues.push({ id: tok.emphasis.effect.id, at: tok.emphasis.effect.cueAt });
          }
        }
      }
    }
  }

  return {
    id: spec.id || 'stylised-beat',
    fps,
    field,
    layout,
    align,
    bounds,
    fieldRect: spec.fieldRect || null,
    fitMode,
    basePalette,
    invertedPalette,
    inversion: inversionEffects[0] || null,
    pages: compiledPages,
    targetBoxes,
    uncertainCues,
    motionText: lineDefs.map((l) => l.text).join(' '),
  };
}

export function stylisedMotionText(specOrCompiled) {
  if (!specOrCompiled) return '';
  if (typeof specOrCompiled.motionText === 'string') return specOrCompiled.motionText;
  if (Array.isArray(specOrCompiled.lines)) {
    return specOrCompiled.lines.map((l) => String(l.text || '').trim()).filter(Boolean).join(' ');
  }
  return '';
}

export function getStylisedTargetBox(compiled, targetId) {
  return compiled?.targetBoxes?.[targetId] || null;
}

export function stylisedQualityCue(compiled, cueId, targetId, { at, byOffset = 0.34 } = {}) {
  const hit = getStylisedTargetBox(compiled, targetId);
  if (!hit) {
    throw new StylisedCaptionError(`Target "${targetId}" not found for qualityCue "${cueId}"`);
  }
  let resolvedAt = at;
  if (resolvedAt == null) {
    for (const page of compiled.pages) {
      for (const ml of page.layout.lines) {
        for (const tok of ml.tokens) {
          if (tok.emphasis?.id === targetId && tok.emphasis.effect) {
            resolvedAt = tok.emphasis.effect.cueAt;
          }
        }
      }
    }
  }
  if (!Number.isFinite(resolvedAt)) {
    throw new StylisedCaptionError(`Missing cue start time for qualityCue "${cueId}"`);
  }
  const b = hit.peakBox || hit.box;
  return {
    id: cueId,
    at: resolvedAt,
    by: resolvedAt + byOffset,
    bounds: stageRectToOutput(b.x, b.y, b.w, b.h),
  };
}

function drawTokenWithEffects(ctx, tok, palette, t, fps, inverted, ml, lineIdx, compiled, phrase = null) {
  const em = tok.emphasis;
  const fx = em?.effect;
  const fxActive = fx && !fx.skipped && t >= fx.cueAt;
  const fxProg = fx && !fx.skipped && fx.duration > 0
    ? clamp01((t - fx.cueAt) / fx.duration)
    : (fx && t >= fx.cueAt ? 1 : 0);

  // Determine resting foreground color
  const activeTone = phrase?.tone ?? ml.lineDef.tone ?? 'default';
  let restFg = palette.fg;
  if (em?.color) {
    restFg = resolveEmphasisRestColor(em.color, palette, { allowSignalOnPaperFallback: inverted });
  } else if (activeTone === 'muted') {
    restFg = palette.muted;
  } else if (activeTone === 'accent' || activeTone === 'signal') {
    restFg = palette.emphasisRestFg;
  } else if (compiled.layout === 'staggered-two-thought' && lineIdx === 0 && ml.lineDef.subdueOnReply) {
    const replyLine = compiled.pages[0]?.layout?.lines?.[1];
    const replyAt = replyLine?.lineDef?.phrases?.[0]?.cueAt ?? Infinity;
    if (t >= replyAt) restFg = palette.muted;
  }

  // Scale-snap (1.00 -> 1.07 -> 1.00) and baseline-nudge transforms around target anchor
  let scale = 1;
  let dx = 0;
  let dy = 0;
  if (fx && !fx.skipped && (fx.type === 'scale-snap' || fx.type === 'strike-and-snap') && t >= fx.cueAt) {
    const u = fx.duration > 0 ? clamp01((t - fx.cueAt) / fx.duration) : 1;
    scale = u >= 1 ? 1 : 1 + (tok.snapScale - 1) * Math.sin(Math.PI * u);
  }
  if (fx && !fx.skipped && fx.type === 'baseline-nudge' && t >= fx.cueAt) {
    const u = fx.duration > 0 ? clamp01((t - fx.cueAt) / fx.duration) : 1;
    const pulse = u >= 1 ? 0 : Math.sin(Math.PI * u);
    dx = tok.nudgeDx * pulse;
    dy = tok.nudgeDy * pulse;
  }

  const cx = tok.box.x + tok.box.w * 0.5;
  const cy = tok.box.y + tok.box.h * 0.5;

  ctx.save();
  try {
    if (dx !== 0 || dy !== 0) ctx.translate(dx, dy);
    if (scale !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
    }

    ctx.font = tok.font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const drawTextAt = (color) => {
      ctx.fillStyle = color;
      ctx.fillText(tok.text, tok.x, tok.y);
    };

    // Paper inversion active highlight box on target
    if (inverted && (em?.invertBox || fx?.type === 'paper-inversion' || em?.boxed)) {
      const pal = palette;
      ctx.fillStyle = pal.accentBg;
      ctx.fillRect(tok.box.x, tok.box.y, tok.box.w, tok.box.h);
      if (pal.accentBorder) {
        ctx.strokeStyle = pal.accentBorder;
        ctx.lineWidth = 2;
        ctx.strokeRect(tok.box.x, tok.box.y, tok.box.w, tok.box.h);
      }
      drawTextAt(pal.accentFg);
      return;
    }

    // Word-strike or Strike-and-snap with clipped dual-draw
    if (fx && (fx.type === 'word-strike' || fx.type === 'strike-and-snap')) {
      const strikePal = (inverted && fx.resolvedInvertedPalette)
        ? fx.resolvedInvertedPalette
        : (fx.resolvedPalette || resolveStylisedPalette(palette.field, fx.variant));
      // 1. Paint resting glyphs once
      drawTextAt(restFg);

      // 2. Paint moving rectangle and clip second draw with inverse foreground
      const wp = fx.skipped ? (t >= fx.cueAt ? 1 : 0) : easeMaskReveal(fxProg);
      if (wp > 0.005) {
        const wipeW = tok.box.w * wp;
        ctx.fillStyle = strikePal.accentBg;
        ctx.fillRect(tok.box.x, tok.box.y, wipeW, tok.box.h);
        if (strikePal.accentBorder) {
          ctx.strokeStyle = strikePal.accentBorder;
          ctx.lineWidth = 2;
          ctx.strokeRect(tok.box.x, tok.box.y, wipeW, tok.box.h);
        }
        ctx.save();
        try {
          ctx.beginPath();
          ctx.rect(tok.box.x, tok.box.y, wipeW, tok.box.h);
          ctx.clip();
          drawTextAt(strikePal.accentFg);
        } finally {
          ctx.restore();
        }
      }
      return;
    }

    // Hard underline
    if (fx && fx.type === 'hard-underline') {
      drawTextAt(restFg);
      const up = fx.skipped ? (t >= fx.cueAt ? 1 : 0) : easeMaskReveal(fxProg);
      if (up > 0.005) {
        const ruleH = Math.max(5, Math.round(tok.fontSize * 0.08));
        const ruleY = tok.y + tok.metrics.descent + 4;
        ctx.fillStyle = palette.emphasisRestFg;
        ctx.fillRect(tok.box.x, ruleY, tok.box.w * up, ruleH);
      }
      return;
    }

    // Color-only cue
    if (fx && fx.type === 'color-only') {
      drawTextAt(fxActive ? palette.emphasisRestFg : restFg);
      return;
    }

    // Default / scale-snap / baseline-nudge
    drawTextAt(restFg);
  } finally {
    ctx.restore();
  }
}

export function drawStylisedCaptions(ctx, compiled, t) {
  if (!compiled || !compiled.pages?.length) return;
  ctx.recordEchoWidget?.('stylisedCaptions');

  const fps = compiled.fps || STYLISED_DEFAULT_FPS;
  const frame = Math.floor(t * fps + 1e-6);

  // Determine frame-indexed field inversion
  let inverted = false;
  if (compiled.inversion) {
    const switchFrame = Math.ceil(compiled.inversion.cueAt * fps - 1e-6);
    inverted = frame >= switchFrame;
  }
  const activePalette = inverted && compiled.invertedPalette ? compiled.invertedPalette : compiled.basePalette;

  ctx.save();
  try {
    // 1. Paint plain Ink or Paper field first
    ctx.fillStyle = activePalette.bg;
    if (compiled.fieldRect) {
      const r = compiled.fieldRect;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    } else {
      ctx.fillRect(-240, -240, STAGE_W + 480, STAGE_H + 480);
    }

    // 2. Select active page (for multi-page fallback; single page is always active)
    const activePage = compiled.pages.length === 1
      ? compiled.pages[0]
      : (compiled.pages.find((p) => t >= p.startAt && t < p.endAt) ||
          (t >= compiled.pages[compiled.pages.length - 1].startAt ? compiled.pages[compiled.pages.length - 1] : null));
    if (!activePage) return;

    // 3. Draw each line's phrases at their fixed pre-measured coordinates
    for (let li = 0; li < activePage.layout.lines.length; li++) {
      const ml = activePage.layout.lines[li];
      const phrases = ml.lineDef.phrases;

      for (let pi = 0; pi < phrases.length; pi++) {
        const ph = phrases[pi];
        if (t < ph.cueAt) continue;

        const phraseTokens = ml.tokens.filter((tok) => tok.phraseIndex === pi);
        if (phraseTokens.length === 0) continue;

        const rawU = !ph.entrySkipped && ph.entryDuration > 0
          ? clamp01((t - ph.cueAt) / ph.entryDuration)
          : 1;

        if (ph.entry === 'scale-snap' && rawU < 0.999) {
          const minX = Math.min(...phraseTokens.map((tk) => tk.box.x));
          const maxX = Math.max(...phraseTokens.map((tk) => tk.box.x + tk.box.w));
          const minY = Math.min(...phraseTokens.map((tk) => tk.box.y));
          const maxY = Math.max(...phraseTokens.map((tk) => tk.box.y + tk.box.h));
          const cx = (minX + maxX) * 0.5;
          const cy = (minY + maxY) * 0.5;
          const snapS = rawU < 0.55
            ? 0.90 + 0.17 * easeMaskReveal(rawU / 0.55)
            : 1.07 - 0.07 * easeMaskReveal((rawU - 0.55) / 0.45);
          const alpha = 0.25 + 0.75 * clamp01(rawU / 0.35);

          ctx.save();
          try {
            ctx.globalAlpha *= alpha;
            ctx.translate(cx, cy);
            ctx.scale(snapS, snapS);
            ctx.translate(-cx, -cy);
            for (const tok of phraseTokens) {
              drawTokenWithEffects(ctx, tok, activePalette, t, fps, inverted, ml, li, compiled, ph);
            }
          } finally {
            ctx.restore();
          }
          continue;
        }

        const entryP = ph.entry === 'mask' && !ph.entrySkipped && ph.entryDuration > 0
          ? easeMaskReveal(rawU)
          : 1;
        if (entryP <= 0.005) continue;

        if (entryP < 0.999) {
          const minX = Math.min(...phraseTokens.map((tk) => tk.peakBox.x));
          const maxX = Math.max(...phraseTokens.map((tk) => tk.peakBox.x + tk.peakBox.w));
          const minY = Math.min(...phraseTokens.map((tk) => tk.peakBox.y));
          const maxY = Math.max(...phraseTokens.map((tk) => tk.peakBox.y + tk.peakBox.h));
          const clipW = (maxX - minX) * entryP;
          const clipH = (maxY - minY) * entryP;

          ctx.save();
          try {
            ctx.beginPath();
            if (ph.axis === 'x') {
              ctx.rect(minX, minY, clipW, maxY - minY);
            } else {
              ctx.rect(minX, maxY - clipH, maxX - minX, clipH);
            }
            ctx.clip();
            for (const tok of phraseTokens) {
              drawTokenWithEffects(ctx, tok, activePalette, t, fps, inverted, ml, li, compiled, ph);
            }
          } finally {
            ctx.restore();
          }
        } else {
          for (const tok of phraseTokens) {
            drawTokenWithEffects(ctx, tok, activePalette, t, fps, inverted, ml, li, compiled, ph);
          }
        }
      }
    }
  } finally {
    ctx.restore();
  }
}

export function createStylisedCaptions(ctx, spec, runtime = {}) {
  const compiled = prepareStylisedCaptions(ctx, spec, runtime);
  return {
    compiled,
    motionText: compiled.motionText,
    draw(drawCtx, t) {
      drawStylisedCaptions(drawCtx, compiled, t);
    },
    targetBox(targetId) {
      return getStylisedTargetBox(compiled, targetId);
    },
    qualityCue(cueId, targetId, opts) {
      return stylisedQualityCue(compiled, cueId, targetId, opts);
    },
  };
}
