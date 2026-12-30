// Neubrutalism Engine — Safe-Zone-Compliant Sticker & Karaoke Captions
// Bold Archivo/Inter Black stickers with thick 4.5px black ink outline + hard shadow,
// plus active-word karaoke tracking inside 9:16 safe zone (y <= 1497, x <= 950).
import { clamp, seg, BRUTAL_POP } from './math.js';
import { PAL, INK_W, FONT, brutalBox, rr } from './draw.js';
import { T, lineWords } from './timing.js';
import { captionPages, pageEnd } from '../../shared/caption-pages.js';
import {
  hasMotionCaptionShots,
  getMotionIntervals,
  wordOwner,
  isTimeInMotionInterval,
  partitionLineWordsByOwnership,
  computeOwnershipSummary,
} from '../../shared/caption_ownership.js';

export const CAP_SAFE = {
  x: 485,
  y: 1435,
  maxW: 760,
};

let caps = [];
let motionWords = [];
let activeMotionIntervals = [];
let ownershipSummary = null;
let captionStyle = { mode: 'karaoke' };

export function setCaptionStyle(styleOrOpts = 'karaoke') {
  if (typeof styleOrOpts === 'string') {
    captionStyle = { mode: styleOrOpts };
  } else if (styleOrOpts && typeof styleOrOpts === 'object') {
    captionStyle = { mode: 'karaoke', ...styleOrOpts };
  }
}

export const getCaptionStyle = () => ({ ...captionStyle });

function autoChunks(text, timings, normalize) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean);
  return captionPages(ws, timings, normalize).map((c) => {
    const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0);
    return c.map((w, j) => (j === k ? '*' + w : w)).join(' ');
  });
}

function matchChunksToWords(lineIdx, chunks, ws, nm, upperCase = true) {
  const counts = chunks.map((c) => c.split(/\s+/).length);
  const N = counts.reduce((a, b) => a + b, 0);
  let acc = 0, from = -1;
  const matched = [];

  chunks.forEach((c, j) => {
    const tokens = c.split(/\s+/).filter(Boolean);
    const first = nm(tokens[0]);
    let idx = ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
    if (idx < 0) {
      idx = j === 0 ? 0 : Math.min(ws.length - 1, Math.max(from + 1, Math.round(acc * ws.length / Math.max(1, N))));
    }
    acc += counts[j];

    let ptr = idx;
    const chunkStart = Math.max(0, ws[idx].s - 0.04);
    const words = tokens.map((tok, wi) => {
      const rawClean = tok.replace('*', '');
      const clean = upperCase ? rawClean.toUpperCase() : rawClean;
      const hi = tok.startsWith('*');
      const target = nm(clean);
      let matchIdx = Math.min(ws.length - 1, ptr);
      for (let scan = ptr; scan < Math.min(ws.length, ptr + 3); scan++) {
        const wNorm = nm(ws[scan].w);
        if (wNorm === target || (target.length > 2 && wNorm.startsWith(target))) {
          matchIdx = scan;
          break;
        }
      }
      const entry = ws[matchIdx] || ws[ws.length - 1];
      ptr = Math.min(ws.length - 1, matchIdx + 1);
      return {
        txt: clean,
        hi,
        s: wi === 0 ? chunkStart : entry.s,
        e: Math.max(entry.s + 0.08, entry.e || entry.s + 0.18),
        _entry: entry,
        _wsIdx: matchIdx,
      };
    });

    from = Math.max(idx, ptr - 1);
    matched.push({ line: lineIdx, s: chunkStart, words });
  });

  return matched;
}

export function buildCaptions(script, opts = {}) {
  caps = [];
  motionWords = [];
  const shots = Array.isArray(opts) ? opts : (opts?.shots || []);
  const totalDuration = Array.isArray(opts) ? T.dur : (opts?.duration ?? T.dur);
  const optInMotion = hasMotionCaptionShots(shots);
  activeMotionIntervals = optInMotion ? getMotionIntervals(shots, totalDuration) : [];

  const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const pauseAware = script.captionPaging === 'pause-aware';
  let boundarySplits = 0;

  (script.lines || []).forEach((ln, i) => {
    const ws = lineWords(i);
    if (!ws.length) return;

    if (!optInMotion) {
      const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text, pauseAware ? ws : [], nm))
        .map((s) => s.trim()).filter(Boolean);
      for (const page of matchChunksToWords(i, chunks, ws, nm, true)) {
        caps.push({
          line: page.line,
          s: page.s,
          words: page.words.map(({ txt, hi, s, e }) => ({ txt, hi, s, e })),
        });
      }
      return;
    }

    if (!ln.caps) {
      const part = partitionLineWordsByOwnership(ws, activeMotionIntervals);
      boundarySplits += part.boundarySplits;
      motionWords.push(...part.motionWords);
      for (const run of part.ordinaryRuns) {
        const runText = run.words.map((w) => w.w).join(' ');
        const chunks = autoChunks(runText, pauseAware ? run.words : [], nm)
          .map((s) => s.trim()).filter(Boolean);
        for (const page of matchChunksToWords(i, chunks, run.words, nm, true)) {
          caps.push({
            line: page.line,
            s: page.s,
            words: page.words.map(({ txt, hi, s, e }) => ({ txt, hi, s, e })),
          });
        }
      }
      return;
    }

    const chunks = ln.caps.split('|').map((s) => s.trim()).filter(Boolean);
    const matchedPages = matchChunksToWords(i, chunks, ws, nm, true);
    const seenMotionIdx = new Set();
    for (const page of matchedPages) {
      let curWords = [];
      const flushSub = () => {
        if (!curWords.length) return;
        const subStart = Math.max(0, curWords[0]._entry.s - 0.04);
        const wordsOut = curWords.map(({ txt, hi, s, e }, wi) => ({
          txt,
          hi,
          s: wi === 0 ? subStart : s,
          e,
        }));
        caps.push({ line: i, s: subStart, words: wordsOut });
        curWords = [];
      };
      for (const tok of page.words) {
        const own = wordOwner(tok._entry, activeMotionIntervals);
        if (own.layer === 'motion') {
          if (curWords.length) {
            flushSub();
            boundarySplits++;
          }
          if (!seenMotionIdx.has(tok._wsIdx)) {
            seenMotionIdx.add(tok._wsIdx);
            motionWords.push({ ...tok._entry, shotId: own.shotId });
          }
        } else {
          curWords.push(tok);
        }
      }
      flushSub();
    }
  });

  caps.forEach((c, k) => {
    const next = caps[k + 1];
    const lineEnd = T.lines[c.line]?.end ?? T.dur;
    let end = pageEnd(c, next, lineEnd, T.dur, pauseAware && !script.lines[c.line].caps);
    if (activeMotionIntervals.length) {
      const nextMotion = activeMotionIntervals.find((iv) => iv.s >= c.s - 0.005);
      if (nextMotion) end = Math.min(end, nextMotion.s);
    }
    c.e = Math.max(c.s + 0.05, end);

    for (let w = 0; w < c.words.length; w++) {
      const cur = c.words[w];
      const nxt = c.words[w + 1];
      if (cur.s < c.s) cur.s = c.s;
      if (nxt) {
        if (nxt.s <= cur.s) nxt.s = cur.s + 0.05;
        cur.e = nxt.s;
      } else {
        cur.e = Math.max(cur.s + 0.05, c.e);
      }
    }
  });

  const ordinaryCount = caps.reduce((acc, c) => acc + c.words.length, 0);
  ownershipSummary = computeOwnershipSummary(
    T.words.length,
    ordinaryCount,
    motionWords.length,
    boundarySplits,
    activeMotionIntervals
  );

  return caps;
}

export function validateCaptions(script) {
  const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const issues = [];
  (script.lines || []).forEach((ln, i) => {
    const textWords = ln.text.split(/\s+/).map(nm).filter(Boolean);
    const lineCaps = caps.filter((c) => c.line === i);
    const lineMotion = activeMotionIntervals.length
      ? motionWords.filter((w) => w.line === i)
      : [];
    const covered = activeMotionIntervals.length
      ? [
          ...lineCaps.flatMap((c) => c.words.map((w) => ({ w: nm(w.txt), s: w.s }))),
          ...lineMotion.map((w) => ({ w: nm(w.w), s: w.s })),
        ].filter((x) => x.w).sort((a, b) => a.s - b.s).map((x) => x.w)
      : lineCaps.flatMap((c) => c.words.map((w) => nm(w.txt))).filter(Boolean);

    if (covered.length !== textWords.length) {
      issues.push(`Line ${i}: word count mismatch (text=${textWords.length}, caps=${covered.length})`);
      return;
    }
    for (let k = 0; k < textWords.length; k++) {
      if (covered[k] !== textWords[k]) {
        issues.push(`Line ${i} word ${k}: "${covered[k]}" !== "${textWords[k]}"`);
        break;
      }
    }
  });
  if (activeMotionIntervals.length && ownershipSummary) {
    if (ownershipSummary.duplicatedWords > 0 || ownershipSummary.uncoveredWords > 0) {
      issues.push(`Ownership mismatch: duplicated=${ownershipSummary.duplicatedWords}, uncovered=${ownershipSummary.uncoveredWords}`);
    }
  }
  return issues;
}

export const captionList = () => caps;
export const captionOwnership = () => ownershipSummary;
export const motionCaptionWords = () => motionWords;

export function drawCaption(ctx, t, opts = {}) {
  if (isTimeInMotionInterval(t, activeMotionIntervals)) return;
  const c = caps.find((it) => t >= it.s && t < it.e);
  if (!c) return;
  const lt = t - c.s;
  const sc = lt < 0.16 ? (0.72 + 0.28 * BRUTAL_POP(seg(lt, 0, 0.16))) : 1;
  const mode = opts.mode || captionStyle.mode || 'karaoke';

  ctx.save();
  ctx.font = `900 54px ${FONT.display}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sp = 18;
  const ws = c.words.map((w) => ctx.measureText(w.txt).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, c.words.length - 1);
  const padX = 36;
  const pillW = tw + padX * 2;
  const fit = Math.min(1, CAP_SAFE.maxW / Math.max(1, pillW));

  ctx.translate(CAP_SAFE.x, CAP_SAFE.y);
  ctx.scale(sc * fit, sc * fit);

  if (mode === 'frostedKaraoke') {
    rr(ctx, -pillW * 0.5 + 4, -46 + 4, pillW, 92, 18);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fill();
    rr(ctx, -pillW * 0.5, -46, pillW, 92, 18);
    ctx.fillStyle = 'rgba(13, 16, 23, 0.90)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    let cx = -tw * 0.5;
    c.words.forEach((w, i) => {
      const active = t >= w.s && t < w.e;
      if (active) {
        const pop = 1 + 0.06 * BRUTAL_POP(seg(t - w.s, 0, 0.12));
        ctx.save();
        ctx.translate(cx + ws[i] * 0.5, 3);
        ctx.scale(pop, pop);
        ctx.fillStyle = w.hi ? PAL.yellow : PAL.white;
        ctx.fillText(w.txt, -ws[i] * 0.5, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = w.hi ? 'rgba(232, 255, 42, 0.50)' : 'rgba(255, 255, 255, 0.46)';
        ctx.fillText(w.txt, cx, 3);
      }
      cx += ws[i] + sp;
    });
    ctx.restore();
    return;
  }

  // Default Neubrutalist sticker with live active-word karaoke tracking
  const karaoke = mode !== 'static';
  const stickerInk = PAL.cardText || '#111111';
  brutalBox(ctx, -pillW * 0.5, -46, pillW, 92, 16, PAL.white, { shadowX: 8, shadowY: 8, lw: INK_W });

  let cx = -tw * 0.5;
  c.words.forEach((w, i) => {
    const active = karaoke && t >= w.s && t < w.e;
    const showBox = karaoke ? (active && (w.hi || c.words.length > 1)) : w.hi;
    if (showBox && (!karaoke || w.hi || active)) {
      ctx.fillStyle = active ? (w.hi ? PAL.yellow : PAL.lime) : PAL.yellow;
      ctx.fillRect(cx - 8, -32, ws[i] + 16, 64);
      ctx.strokeStyle = stickerInk;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 8, -32, ws[i] + 16, 64);
    }
    ctx.fillStyle = (!karaoke || active) ? stickerInk : '#6E747C';
    ctx.fillText(w.txt, cx, 3);
    cx += ws[i] + sp;
  });

  ctx.restore();
}
