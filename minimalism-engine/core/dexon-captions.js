import { FONT, PAL } from './draw.js';
import { seg, smoothstep } from './math.js';

export const DEXON_STYLES = Object.freeze(['editorial', 'focus', 'paper']);
export const DEXON_ACCENTS = Object.freeze(['bw', 'beige', 'cobalt', 'vermilion']);
export const CAPTION_SIZE = 52;
const number = /^(?:\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|point)$/i;

// Minimize awkward breaks across a whole aligned run. A question or a long
// pause always ends a page. A short tail can borrow words from the page before.
export function phrasePages(words) {
  const best = Array(words.length + 1);
  best[words.length] = { cost: 0 };
  for (let i = words.length - 1; i >= 0; i--) {
    let chars = 0;
    for (let j = i; j < Math.min(i + 5, words.length); j++) {
      const word = words[j], next = words[j + 1];
      chars += word.w.length + (j > i ? 1 : 0);
      const duration = word.e - words[i].s;
      if (j > i && (chars > 26 || duration > 1.85)) break;
      const stop = !next || /[!?….]["'”)]*$/.test(word.w) || next.s - word.e >= .45;
      let cost = 1 + (duration - 1.1) ** 2 * 2 + (j === i ? 2 : 0);
      if (!stop) {
        if (/^(a|an|the|to|of|from|into|its|and|for|with|is|in|on|at|what|before|through)$/i.test(word.w)) cost += 4;
        if (number.test(word.w) && (number.test(next.w) || /^(times|percent|bits?|bytes?|ms|milliseconds?|seconds?|minutes?|hours?|days?|years?|kb|mb|gb|tb|ghz|mhz|khz|hz|px|fps|mm|cm|km|kg|dollars?)\b/i.test(next.w))) cost += 6;
        if (/^(from|into|through|is|the|before)\b/i.test(next.w)) cost -= .45;
        if (/[,;:]$/.test(word.w) || next.s - word.e >= .2) cost -= .8;
      }
      cost += best[j + 1].cost;
      if (!best[i] || cost < best[i].cost) best[i] = { cost, end: j + 1 };
      if (stop) break;
    }
  }
  const pages = [];
  for (let i = 0; i < words.length; i = best[i].end) pages.push(words.slice(i, best[i].end));
  return pages;
}

export function captionLayout(ctx, words, maxW) {
  const font = `650 ${CAPTION_SIZE}px ${FONT.display}`;
  ctx.save();
  ctx.font = font;
  const widths = words.map(word => ctx.measureText(word.txt).width);
  ctx.restore();
  const gap = 18;
  const width = widths.reduce((sum, w) => sum + w, 0) + gap * (words.length - 1) + 52;
  return { font, gap, widths, width, scale: Math.min(1, maxW / width) };
}

export function drawDexonCaption(ctx, page, t, mode, { x, y, maxW, accent = 'beige' }) {
  const { font, gap, widths, width, scale } = captionLayout(ctx, page.words, maxW);
  const paper = mode === 'paper';
  const ac = ['bw', 'beige', 'cobalt', 'vermilion'].includes(accent) ? accent : 'beige';
  const blockFill = ac === 'cobalt' ? PAL.cobalt : ac === 'vermilion' ? PAL.evidenceSurface : ac === 'bw' ? PAL.evidenceSurface : PAL.accent;
  const blockText = ac === 'cobalt' ? PAL.white : ac === 'vermilion' ? PAL.vermilionTextWhite : PAL.evidenceInk;
  const blockBorder = ac === 'vermilion' ? PAL.vermilion : PAL.evidenceInk;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = paper ? (ac === 'vermilion' ? PAL.beige : blockFill) : PAL.bg;
  ctx.fillRect(-width / 2, -44, width, 88);
  if (!paper) {
    // Crisp 6px editorial left bar on dark captions (Stitch 13228698327301296925)
    ctx.fillStyle = ac === 'cobalt' ? PAL.cobaltTextDark : ac === 'vermilion' ? PAL.vermilionTextDark : ac === 'bw' ? PAL.white : PAL.accent;
    ctx.fillRect(-width / 2, -44, 6, 88);
  }
  if (paper) {
    ctx.strokeStyle = ac === 'vermilion' ? PAL.vermilion : PAL.evidenceInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(-width / 2, -44, width, 88);
  }
  let left = -width / 2 + 26;
  page.words.forEach((word, i) => {
    const active = t >= word.s && t < word.e;
    const focus = mode === 'focus' && active;
    if (focus) {
      ctx.fillStyle = blockFill;
      ctx.fillRect(left - 7, -35, widths[i] + 14, 70);
      if (ac === 'vermilion' || ac === 'beige' || ac === 'bw') {
        ctx.strokeStyle = blockBorder;
        ctx.lineWidth = 2;
        ctx.strokeRect(left - 7, -35, widths[i] + 14, 70);
      }
    }
    ctx.fillStyle = paper ? (ac === 'cobalt' ? PAL.white : PAL.evidenceInk) : (focus ? blockText : PAL.ink);
    ctx.fillText(word.txt, left, 1);
    left += widths[i] + gap;
  });
  if (paper) {
    const p = smoothstep(seg(t, page.s, page.e));
    ctx.fillStyle = ac === 'cobalt' ? PAL.white : ac === 'vermilion' ? PAL.vermilion : PAL.evidenceInk;
    ctx.fillRect(-width / 2, 39, width * p, 5);
  }
  ctx.restore();
}
