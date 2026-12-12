// ECHO Engine — Typography Widgets (Ink & Signal Editorial System)
import { PAL, FONT } from './theme.js';
import { cueProgress, drawMaskReveal, drawOffsetPlate, drawRule, swissGrid } from './motion.js';

export function measureTextMetrics(ctx, text, font) {
  ctx.save();
  ctx.font = font;
  const m = ctx.measureText(text);
  const ascent = m.actualBoundingBoxAscent || 0;
  const descent = m.actualBoundingBoxDescent || 0;
  ctx.restore();
  return { width: m.width, ascent, descent, height: ascent + descent };
}

export function drawEditorialChrome(ctx, { leftTag = 'ECHO', rightTag = '', light = false } = {}) {
  const g = swissGrid(1, 12);
  ctx.save();
  ctx.font = `500 22px ${FONT.mono}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = light ? PAL.mutedLight : PAL.mutedDark;
  ctx.fillText(String(leftTag).toUpperCase(), g.x, 76);

  if (rightTag) {
    ctx.textAlign = 'right';
    ctx.fillStyle = light ? PAL.burnt : PAL.signal;
    ctx.fillText(String(rightTag).toUpperCase(), g.x + g.w, 76);
  }
  drawRule(ctx, g.x, 108, g.x + g.w, 108, light, 2);
  ctx.restore();
}

// 01. Brutal Typographic Hook (Neutral -> Emphasis strip on cue)
export function brutalTypographicHook(ctx, { lead, body, emphasisWord, t, emphasisAt, light = false }) {
  ctx.recordEchoWidget?.('brutalTypographicHook');
  const g = swissGrid(1, 11);
  const yLead = 320;
  const yBody = 445;
  const accentBg = light ? PAL.burnt : PAL.signal;
  const accentFg = light ? PAL.onBurnt : PAL.onSignal;
  const baseFg = light ? PAL.paperText : PAL.ivory;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  if (lead) {
    ctx.font = `800 58px ${FONT.display}`;
    ctx.fillStyle = light ? PAL.mutedLight : PAL.mutedDark;
    ctx.fillText(lead, g.x, yLead);
  }

  const bodyFont = `900 94px ${FONT.display}`;
  ctx.font = bodyFont;
  const idx = emphasisWord ? body.toLowerCase().indexOf(emphasisWord.toLowerCase()) : -1;
  const emphP = emphasisAt != null ? cueProgress(t, emphasisAt, 0.14) : 1;

  if (idx === -1) {
    ctx.fillStyle = baseFg;
    ctx.fillText(body, g.x, yBody);
  } else {
    const before = body.slice(0, idx);
    const target = body.slice(idx, idx + emphasisWord.length);
    const after = body.slice(idx + emphasisWord.length);
    const wBefore = ctx.measureText(before).width;
    const mTarget = measureTextMetrics(ctx, target, bodyFont);

    ctx.fillStyle = baseFg;
    ctx.fillText(before, g.x, yBody);

    const padX = 14;
    const padY = 12;
    const bx = g.x + wBefore - padX * 0.4;
    const by = yBody - mTarget.ascent - padY;
    const bw = mTarget.width + padX * 2;
    const bh = mTarget.height + padY * 2;

    if (emphP > 0.02) {
      ctx.fillStyle = accentBg;
      ctx.fillRect(bx, by, bw * emphP, bh);
    }
    ctx.fillStyle = emphP > 0.5 ? accentFg : baseFg;
    ctx.fillText(target, g.x + wBefore + padX * 0.6, yBody);
    ctx.fillStyle = baseFg;
    ctx.fillText(after, g.x + wBefore + mTarget.width + padX * 1.4, yBody);
  }
  ctx.restore();
}

// 02. One-Line Bridge (Paper or Ink editorial statement)
export function oneLineBridge(ctx, { text, tag = 'BRIDGE', light = true }) {
  const g = swissGrid(2, 10);
  ctx.recordEchoWidget?.('oneLineBridge');
  ctx.recordEchoPanel?.({ x: g.x, y: 300, w: g.w, h: 420 });
  const bg = light ? PAL.paper : PAL.ink;
  const fg = light ? PAL.paperText : PAL.ivory;
  const muted = light ? PAL.mutedLight : PAL.mutedDark;
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(g.x, 300, g.w, 420);
  ctx.strokeStyle = light ? PAL.ruleLight : PAL.ruleDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(g.x, 300, g.w, 420);

  ctx.font = `500 22px ${FONT.mono}`;
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag.toUpperCase(), g.x + 48, 368);

  ctx.font = `600 54px ${FONT.reading}`;
  ctx.fillStyle = fg;
  ctx.fillText(text, g.x + 48, 515);
  drawRule(ctx, g.x + 48, 635, g.x + g.w - 48, 635, light, 2);
  ctx.restore();
}

// 03. Phenomenon Reveal (3-state 0/120/240ms mask -> settled Ink/Paper plate)
export function phenomenonReveal(ctx, { leadIn = 'It’s called…', title, t, at }) {
  const g = swissGrid(2, 10);
  ctx.recordEchoWidget?.('phenomenonReveal');
  ctx.recordEchoPanel?.({ x: g.x, y: 310, w: g.w, h: 400 });
  const p = cueProgress(t, at, 0.24);
  const settled = p >= 0.95;

  ctx.save();
  if (settled) {
    drawOffsetPlate(ctx, g.x, 310, g.w, 400, PAL.paper, PAL.paperText, PAL.signal, 8);
  } else {
    ctx.fillStyle = PAL.matte;
    ctx.fillRect(g.x, 310, g.w, 400);
    ctx.strokeStyle = PAL.ruleDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(g.x, 310, g.w, 400);
  }

  ctx.font = `500 30px ${FONT.reading}`;
  ctx.fillStyle = settled ? PAL.mutedLight : PAL.mutedDark;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(leadIn, g.x + 54, 405);

  if (p > 0.02) {
    const titleRect = { x: g.x + 54, y: 455, w: g.w - 108, h: 165 };
    ctx.fillStyle = settled ? PAL.burnt : PAL.signal;
    ctx.fillRect(titleRect.x, titleRect.y + 18, 6, 118);

    drawMaskReveal(ctx, titleRect, p, (c) => {
      c.font = `900 104px ${FONT.display}`;
      c.fillStyle = settled ? PAL.paperText : PAL.ivory;
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(String(title).toUpperCase(), titleRect.x + 28, titleRect.y + 82);
    }, 'y');
  }
  ctx.restore();
}

// 09. Authored Motion Caption Beat (blank field, cue-locked lines, stable layout)
export function motionCaptionBeat(ctx, { lines = [], t, light = false }) {
  ctx.recordEchoWidget?.('motionCaptionBeat');
  const g = swissGrid(1, 11);
  const baseFg = light ? PAL.paperText : PAL.ivory;
  const accentBg = light ? PAL.burnt : PAL.signal;
  const accentFg = light ? PAL.onBurnt : PAL.onSignal;
  const font = `900 84px ${FONT.display}`;

  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const startY = 400;
  const stepY = 118;
  lines.forEach((lineObj, i) => {
    const p = cueProgress(t, lineObj.at ?? 0, 0.16);
    if (p <= 0.01) return;
    const y = startY + i * stepY;
    const rect = { x: g.x - 16, y: y - 92, w: g.w + 32, h: 120 };

    drawMaskReveal(ctx, rect, p, (c) => {
      const txt = lineObj.text || '';
      const emph = lineObj.emphasis || '';
      const idx = emph ? txt.toLowerCase().indexOf(emph.toLowerCase()) : -1;
      if (idx === -1) {
        c.fillStyle = baseFg;
        c.fillText(txt, g.x, y);
        return;
      }
      const before = txt.slice(0, idx);
      const target = txt.slice(idx, idx + emph.length);
      const after = txt.slice(idx + emph.length);
      const wb = c.measureText(before).width;
      const mt = measureTextMetrics(c, target, font);
      const ep = cueProgress(t, lineObj.emphasisAt ?? lineObj.at ?? 0, 0.14);

      c.fillStyle = baseFg;
      c.fillText(before, g.x, y);
      if (ep > 0.02) {
        c.fillStyle = accentBg;
        c.fillRect(g.x + wb - 6, y - mt.ascent - 10, (mt.width + 20) * ep, mt.height + 20);
      }
      c.fillStyle = ep > 0.5 ? accentFg : baseFg;
      c.fillText(target, g.x + wb + 4, y);
      c.fillStyle = baseFg;
      c.fillText(after, g.x + wb + mt.width + 18, y);
    }, 'y');
  });
  ctx.restore();
}

// 10. Mirror Card (Lead-in + settled Mirror payoff with 1.5s-2.0s hold)
export function mirrorCard(ctx, { leadIn = 'So here’s the mirror…', line1, line2, emphasis, t, leadAt, mirrorAt }) {
  const gLeft = swissGrid(1, 4);
  const gRight = swissGrid(5, 8);
  ctx.recordEchoWidget?.('mirrorCard');
  ctx.recordEchoPanel?.({ x: gLeft.x, y: 260, w: gLeft.w, h: 540 });
  ctx.recordEchoPanel?.({ x: gRight.x, y: 260, w: gRight.w, h: 540 });
  const pMirror = cueProgress(t, mirrorAt, 0.24);

  ctx.save();
  // Left lead-in plate
  ctx.fillStyle = PAL.matte;
  ctx.fillRect(gLeft.x, 260, gLeft.w, 540);
  ctx.strokeStyle = PAL.ruleDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(gLeft.x, 260, gLeft.w, 540);

  ctx.font = `500 22px ${FONT.mono}`;
  ctx.fillStyle = PAL.mutedDark;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('01 // LEAD-IN', gLeft.x + 36, 324);

  if (t >= (leadAt ?? 0)) {
    ctx.font = `600 42px ${FONT.reading}`;
    ctx.fillStyle = PAL.ivory;
    ctx.fillText(leadIn, gLeft.x + 36, 510);
  }
  drawRule(ctx, gLeft.x + 36, 720, gLeft.x + 156, 720, false, 2);

  // Right settled mirror payoff
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(gRight.x, 260, gRight.w, 540);
  ctx.strokeStyle = pMirror > 0.5 ? PAL.signal : PAL.ruleDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(gRight.x, 260, gRight.w, 540);

  ctx.font = `500 22px ${FONT.mono}`;
  ctx.fillStyle = PAL.signal;
  ctx.fillText('02 // MIRROR PAYOFF', gRight.x + 42, 324);

  if (pMirror > 0.02) {
    drawMaskReveal(ctx, { x: gRight.x + 36, y: 370, w: gRight.w - 72, h: 340 }, pMirror, (c) => {
      c.font = `900 72px ${FONT.display}`;
      c.fillStyle = PAL.ivory;
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillText(line1, gRight.x + 42, 480);

      if (line2) {
        const idx = emphasis ? line2.toLowerCase().indexOf(emphasis.toLowerCase()) : -1;
        if (idx === -1) {
          c.fillText(line2, gRight.x + 42, 590);
        } else {
          const before = line2.slice(0, idx);
          const target = line2.slice(idx, idx + emphasis.length);
          const after = line2.slice(idx + emphasis.length);
          const wb = c.measureText(before).width;
          const wt = c.measureText(target).width;
          c.fillStyle = PAL.ivory;
          c.fillText(before, gRight.x + 42, 590);
          c.fillStyle = PAL.signal;
          c.fillText(target, gRight.x + 42 + wb, 590);
          c.fillStyle = PAL.ivory;
          c.fillText(after, gRight.x + 42 + wb + wt, 590);
        }
      }
    }, 'y');
  }
  drawRule(ctx, gRight.x + 42, 720, gRight.x + gRight.w - 42, 720, false, 2);
  ctx.restore();
}
