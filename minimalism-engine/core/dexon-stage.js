// DEXON Host Stage & Sheet 06 Open-Frame Kinetic Typography (captionOwner: 'motion')
import { phrasePages } from './dexon-captions.js';
import { FONT, PAL, accentColor, fitText } from './draw.js';
import { seg, smoothstep } from './math.js';
import { SNAP_EASE } from './dexon-motion.js';

// Portrait coordinates for the future seated silhouette.
export const HOST_BOUNDS = Object.freeze({ x: 128, y: 332, w: 734, h: 708 });

export function hostStage(ctx) {
  const { x, y, w, h } = HOST_BOUNDS;
  const wash = ctx.createRadialGradient(x + w / 2, y + h * 0.57, 72, x + w / 2, y + h * 0.57, w * 0.65);
  wash.addColorStop(0, PAL.bgWarm);
  wash.addColorStop(1, PAL.bg);
  ctx.fillStyle = wash;
  ctx.fillRect(x, y, w, h);
}

// Return a timed drawing function for a shot with captionOwner: 'motion'.
// Words use the same line timings as the ordinary caption layer.
export function kineticCaption(words) {
  const pages = phrasePages(words);
  return (ctx, time, { x, y, w, light = false, tone = 'beige' }) => {
    const page = pages.find((pageWords, index) =>
      time >= pageWords[0].s && time < Math.min(pages[index + 1]?.[0].s ?? Infinity, pageWords.at(-1).e + .35));
    if (!page) return;
    const p = smoothstep(seg(time, page[0].s, page[0].s + 0.14));
    ctx.save();
    ctx.translate(x, y + (1 - p) * 10);
    ctx.font = `780 78px ${FONT.display}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const text = page.map(word => word.w).join(' ');
    const width = ctx.measureText(text).width;
    const scale = Math.min(1, w / width);
    ctx.scale(scale, scale);
    // Keep the phrase readable through the final syllable. Move only the rule.
    ctx.fillStyle = light ? PAL.evidenceInk : PAL.ink;
    ctx.fillText(text, 0, 0);
    const index = page.findLastIndex(word => word.s <= time);
    const word = page[index];
    if (word) {
      const prefix = page.slice(0, index).map(item => item.w).join(' ');
      const left = prefix ? ctx.measureText(prefix + ' ').width : 0;
      const reveal = smoothstep(seg(time, word.s, Math.min(word.e, word.s + .12)));
      ctx.fillStyle = light && tone === 'beige' ? PAL.evidenceInk : accentColor(tone);
      ctx.fillRect(left, 18, ctx.measureText(word.w).width * reveal, 6);
    }
    ctx.restore();
  };
}

// Sheet 06 / 01: Open-frame Strike-and-Replace Reversal (4-beat: Set -> Strike -> Cut -> Hold).
export function kineticStrikeReplace(ctx, time, { x = 72, y = 260, w = 936, before, after, cueStrike = 0.6, cueSwap = 0.9, light = false, tone = 'cobalt', tag = '' }) {
  const fg = light ? PAL.evidenceInk : PAL.ink;
  const muted = light ? PAL.border : PAL.inkSoft;
  const ac = accentColor(tone);
  const strikeP = SNAP_EASE(seg(time, cueStrike, cueStrike + 0.16));
  const swapP = SNAP_EASE(seg(time, cueSwap, cueSwap + 0.14));

  ctx.save();
  ctx.font = `750 62px ${FONT.display}`;
  const bw = Math.min(w, ctx.measureText(before).width);
  fitText(ctx, before, x, y, w, `750 62px ${FONT.display}`, strikeP > 0.2 ? muted : fg);
  if (strikeP > 0) {
    ctx.fillStyle = tone === 'vermilion' ? PAL.vermilion : fg;
    ctx.fillRect(x, y - 22, bw * strikeP, 6);
  }
  if (swapP > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, y + 12, w + 8, 120);
    ctx.clip();
    fitText(ctx, after, x, y + 102 + (1 - swapP) * 32, w, `850 92px ${FONT.display}`, fg);
    ctx.restore();
  }
  if (tag && swapP > 0.4) {
    ctx.font = `700 22px ${FONT.mono}`;
    const tw = Math.min(w, ctx.measureText(tag).width + 28);
    ctx.fillStyle = ac;
    ctx.fillRect(x, y + 132, tw, 38);
    fitText(ctx, tag, x + 14, y + 152, tw - 28, ctx.font, ac === PAL.beige ? PAL.evidenceInk : PAL.white, 'left', 'middle');
  }
  ctx.restore();
}

// Sheet 06 / 02: Open-frame Scale-Snap Hero Number (neighbors hold completely still).
export function kineticScaleSnap(ctx, time, { x = 72, y = 320, w = 936, prefix = '', hero = '', suffix = '', cueSnap = 0.5, light = false, tone = 'cobalt' }) {
  const fg = light ? PAL.evidenceInk : PAL.ink;
  const ac = tone === 'bw' ? fg : accentColor(tone);
  const p = SNAP_EASE(seg(time, cueSnap, cueSnap + 0.14));
  const snapScale = p > 0 ? (1.18 - 0.18 * p) : 1;

  ctx.save();
  const baseFont = `750 64px ${FONT.display}`;
  const heroFont = `900 164px ${FONT.display}`;
  ctx.font = baseFont;
  const pw = prefix ? ctx.measureText(prefix).width + 26 : 0;
  const sw = suffix ? ctx.measureText(suffix).width + 26 : 0;
  ctx.font = heroFont;
  const hw = ctx.measureText(hero).width;
  const fit = Math.min(1, w / Math.max(1, pw + hw + sw));
  ctx.translate(x, y);
  ctx.scale(fit, fit);

  if (prefix) fitText(ctx, prefix, 0, 0, pw, baseFont, fg);
  ctx.save();
  ctx.translate(pw + hw / 2, -26);
  ctx.scale(snapScale, snapScale);
  ctx.font = heroFont;
  ctx.fillStyle = ac;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(hero, 0, 32);
  ctx.restore();
  if (suffix) fitText(ctx, suffix, pw + hw + 26, 0, sw, baseFont, fg);
  ctx.restore();
}

// Sheet 06 / 03: Open-frame Two-Beat Verdict Split (lead -> accent rule -> body w/ bordered highlight word).
export function kineticVerdictSplit(ctx, time, { x = 72, y = 240, w = 936, lead = '', body = '', highlight = '', cueRule = 0.45, cueBody = 0.75, light = false, tone = 'vermilion' }) {
  const fg = light ? PAL.evidenceInk : PAL.ink;
  const ac = tone === 'bw' ? fg : accentColor(tone);
  const ruleP = SNAP_EASE(seg(time, cueRule, cueRule + 0.18));
  const bodyP = SNAP_EASE(seg(time, cueBody, cueBody + 0.12));

  ctx.save();
  fitText(ctx, lead, x, y, w, `850 86px ${FONT.display}`, fg);
  if (ruleP > 0) {
    ctx.fillStyle = ac;
    ctx.fillRect(x, y + 26, w * ruleP, 4);
  }
  if (bodyP > 0 && body) {
    const font = `750 56px ${FONT.display}`;
    ctx.font = font;
    const totalW = ctx.measureText(body).width + (highlight ? 26 : 0);
    const fit = Math.min(1, w / Math.max(1, totalW));
    ctx.translate(x, y + 112);
    ctx.scale(fit, fit);
    if (highlight && body.includes(highlight)) {
      const [before, after] = body.split(highlight);
      let cx = 0;
      if (before) {
        ctx.fillStyle = fg;
        ctx.fillText(before, cx, 0);
        cx += ctx.measureText(before).width;
      }
      const hw = ctx.measureText(highlight).width;
      ctx.fillStyle = tone === 'cobalt' ? PAL.cobalt : PAL.evidenceSurface;
      ctx.fillRect(cx - 8, -54, hw + 24, 74);
      ctx.strokeStyle = ac;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 8, -54, hw + 24, 74);
      ctx.fillStyle = tone === 'cobalt' ? PAL.white : PAL.evidenceInk;
      ctx.fillText(highlight, cx + 4, 0);
      cx += hw + 22;
      if (after) {
        ctx.fillStyle = fg;
        ctx.fillText(after, cx, 0);
      }
    } else {
      ctx.fillStyle = fg;
      ctx.fillText(body, 0, 0);
    }
  }
  ctx.restore();
}
