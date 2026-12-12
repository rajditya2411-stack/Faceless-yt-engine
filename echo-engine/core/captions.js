// ECHO Engine — Active-Picture Caption Paging & Layer Ownership
import { PAL, FONT } from './theme.js';
import { buildOwnedCaptions } from '../../shared/caption_ownership.js';

export { buildOwnedCaptions };

export function buildCaptions(words, script = {}) {
  return buildOwnedCaptions(words, [], script).pages;
}

export function drawActiveCaptions(ctx, t, pages, opts = {}) {
  const page = pages.find((p) => t >= p.s - 0.02 && t <= p.e + 0.08);
  if (!page) return;
  const stageW = opts.stageW || 1920;
  const stageH = opts.stageH || 1080;
  const y = opts.y ?? stageH - 76;

  ctx.save();
  ctx.font = `600 40px ${FONT.reading}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceW = ctx.measureText(' ').width;
  const widths = page.words.map((w) => ctx.measureText(w.w).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, page.words.length - 1);
  const padX = 26;
  const boxH = 62;
  const boxW = Math.min(stageW - 120, totalW + padX * 2);
  const bx = (stageW - boxW) * 0.5;
  const by = y - boxH * 0.5;

  ctx.fillStyle = PAL.ink;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeStyle = PAL.ruleDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, boxW, boxH);

  let cx = (stageW - totalW) * 0.5;
  for (let i = 0; i < page.words.length; i++) {
    const w = page.words[i];
    const active = t >= w.s - 0.02 && t <= w.e + 0.04;
    if (active) {
      ctx.fillStyle = PAL.signal;
      ctx.fillRect(cx - 6, by + 8, widths[i] + 12, boxH - 16);
      ctx.fillStyle = PAL.onSignal;
    } else {
      ctx.fillStyle = PAL.ivory;
    }
    ctx.fillText(w.w, cx, y + 1);
    cx += widths[i] + spaceW;
  }
  ctx.restore();
}
