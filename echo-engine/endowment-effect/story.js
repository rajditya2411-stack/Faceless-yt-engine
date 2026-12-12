import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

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

/**
 * Bespoke flat 2D orthographic Cornell coffee mug specimen (MUG-01).
 */
function drawCornellMug(ctx, rect, { owned = false, light = false, badge = 'MUG-01', sub = 'CORNELL CERAMIC' } = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const fg = light ? '#161614' : '#F5F2E9';
  const fill = owned ? (light ? '#111110' : '#1D1D1A') : (light ? '#F5F2E9' : '#1D1D1A');
  const accent = light ? '#A63E24' : '#F0784A';
  const muted = light ? '#5E5B54' : '#A7A39B';

  ctx.save();
  try {
    const cx = rect.x + rect.w * 0.45;
    const cy = rect.y + rect.h * 0.50;
    const bodyW = Math.min(rect.w * 0.48, rect.h * 0.56);
    const bodyH = bodyW * 1.18;
    const bx = cx - bodyW * 0.5;
    const by = cy - bodyH * 0.5;

    // D-Handle (flat 2D architectural loop)
    const hw = bodyW * 0.34;
    const hh = bodyH * 0.54;
    const hx = bx + bodyW - 2;
    const hy = by + bodyH * 0.22;
    ctx.strokeStyle = owned ? accent : fg;
    ctx.lineWidth = Math.max(8, bodyW * 0.09);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + hw * 0.72, hy);
    ctx.arc(hx + hw * 0.72, hy + hh * 0.5, hh * 0.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(hx, hy + hh);
    ctx.stroke();

    // Offset shadow + Mug cylinder elevation
    ctx.fillStyle = owned ? accent : (light ? '#C7C2B7' : '#000000');
    ctx.fillRect(bx + 8, by + 8, bodyW, bodyH);
    ctx.fillStyle = fill;
    ctx.fillRect(bx, by, bodyW, bodyH);
    ctx.strokeStyle = owned ? accent : fg;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bodyW, bodyH);

    // Top rim band & liquid datum line
    ctx.fillStyle = owned ? accent : fg;
    ctx.fillRect(bx - 3, by - 4, bodyW + 6, Math.max(8, bodyH * 0.08));
    ctx.strokeStyle = owned ? '#F5F2E9' : muted;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(bx + 12, by + bodyH * 0.30);
    ctx.lineTo(bx + bodyW - 12, by + bodyH * 0.30);
    ctx.stroke();
    ctx.setLineDash([]);

    // Stencil specimen band across mug body
    const tagH = Math.max(28, bodyH * 0.22);
    const tagY = by + bodyH * 0.48;
    ctx.fillStyle = owned ? accent : (light ? '#EAE8E1' : '#111110');
    ctx.fillRect(bx + 10, tagY, bodyW - 20, tagH);
    fittedText(ctx, badge, cx, tagY + tagH * 0.5 + 1, bodyW - 28,
      `500 ${Math.max(14, Math.round(tagH * 0.46))}px "Spline Sans Mono", monospace`,
      owned ? '#111110' : fg, 'center', 'middle');

    if (sub) {
      fittedText(ctx, sub, cx, by + bodyH + 26, rect.w * 0.9,
        `500 15px "Spline Sans Mono", monospace`, owned ? accent : muted, 'center');
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Bespoke 2D Prospect Theory Loss-Aversion Value Curve (+1.0x Gain vs >2.0x Loss).
 */
function drawProspectAsymmetryChart(ctx, rect, p, { highlightTwice = false, PAL, FONT } = {}) {
  const ease = LIB.easeMaskReveal(LIB.clamp01(p));
  ctx.save();
  try {
    ctx.recordEchoPanel?.(rect);
    LIB.drawOffsetPlate(ctx, rect.x, rect.y, rect.w, rect.h, PAL.matte, PAL.ruleDark, PAL.ink, 8);

    fittedText(ctx, 'PROSPECT VALUE FUNCTION // REFERENCE = OWNERSHIP', rect.x + 28, rect.y + 38,
      rect.w - 220, `500 18px ${FONT.mono}`, PAL.signal);
    fittedText(ctx, highlightTwice ? 'ASYMMETRY: > 2.0X' : 'REFERENCE POINT (0)', rect.x + rect.w - 28, rect.y + 38,
      240, `500 16px ${FONT.mono}`, highlightTwice ? PAL.signal : PAL.mutedDark, 'right');

    const padX = 58;
    const topY = rect.y + 78;
    const botY = rect.y + rect.h - 46;
    const cx = rect.x + rect.w * 0.50;
    const cy = topY + (botY - topY) * 0.36;
    const halfW = rect.w * 0.50 - padX;
    const gainH = (cy - topY) * 0.72;
    const lossH = (botY - cy) * 0.88;

    // Quadrant grid
    ctx.strokeStyle = PAL.ruleDark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rect.x + padX, cy);
    ctx.lineTo(rect.x + rect.w - padX, cy);
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx, botY);
    ctx.stroke();

    // Gain curve (right quadrant: gentle +1.0x concave rise)
    const gp = LIB.clamp01(ease * 1.15);
    ctx.strokeStyle = PAL.altBlue;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * gp;
      const gx = cx + halfW * 0.86 * u;
      const gy = cy - gainH * Math.pow(u, 0.65);
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    }
    ctx.stroke();

    // Loss curve (left quadrant: steep >2.0x Signal plunge)
    const lp = LIB.clamp01(ease * 1.15);
    ctx.strokeStyle = PAL.signal;
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * lp;
      const lx = cx - halfW * 0.86 * u;
      const ly = cy + lossH * Math.pow(u, 0.72);
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();

    // Endpoint markers & comparison callouts
    const gxEnd = cx + halfW * 0.86 * gp;
    const gyEnd = cy - gainH * Math.pow(gp, 0.65);
    const lxEnd = cx - halfW * 0.86 * lp;
    const lyEnd = cy + lossH * Math.pow(lp, 0.72);

    ctx.fillStyle = PAL.altBlue;
    ctx.fillRect(gxEnd - 6, gyEnd - 6, 12, 12);
    fittedText(ctx, 'GAINING MUG-01', cx + 22, topY + 22, halfW - 30, `500 15px ${FONT.mono}`, PAL.altBlue);
    if (gp > 0.5) {
      fittedText(ctx, '+1.0x UTILITY', gxEnd - 8, gyEnd - 16, 180, `800 28px ${FONT.display}`, PAL.ivory, 'right');
    }

    ctx.fillStyle = PAL.signal;
    ctx.fillRect(lxEnd - 7, lyEnd - 7, 14, 14);
    fittedText(ctx, 'LOSING HELD MUG-01', cx - 20, cy - 16, halfW - 24, `500 15px ${FONT.mono}`, PAL.signal, 'right');

    if (highlightTwice && lp > 0.4) {
      // Explicit vertical >2X comparison bracket
      const bx = lxEnd + 24;
      ctx.strokeStyle = PAL.signal;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(bx, cy);
      ctx.lineTo(bx, lyEnd);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PAL.signal;
      ctx.fillRect(bx + 12, (cy + lyEnd) * 0.5 - 24, 214, 48);
      fittedText(ctx, '> 2.0X LOSS PAIN', bx + 119, (cy + lyEnd) * 0.5 + 2, 196,
        `900 28px ${FONT.display}`, PAL.onSignal, 'center', 'middle');
    }

    // Center fulcrum node
    ctx.fillStyle = PAL.ivory;
    ctx.fillRect(cx - 7, cy - 7, 14, 14);
    fittedText(ctx, 'ZERO REFERENCE (OWNED)', cx, botY + 26, 260, `500 13px ${FONT.mono}`, PAL.mutedDark, 'center');
  } finally {
    ctx.restore();
  }
}

/**
 * Bespoke 2D Evolutionary Foraging / Territory Perimeter Map.
 */
function drawForagingTerritoryMap(ctx, rect, p, { breachP = 0, defendP = 0, PAL, FONT } = {}) {
  const ease = LIB.easeMaskReveal(LIB.clamp01(p));
  ctx.save();
  try {
    ctx.recordEchoPanel?.(rect);
    LIB.drawOffsetPlate(ctx, rect.x, rect.y, rect.w, rect.h, PAL.ivory, PAL.ruleLight, PAL.paperText, 6);

    fittedText(ctx, 'ANCESTRAL FORAGING FIELD // SURVIVAL CALCULUS', rect.x + 24, rect.y + 34,
      rect.w - 48, `500 16px ${FONT.mono}`, PAL.burnt);

    const map = { x: rect.x + 24, y: rect.y + 52, w: rect.w - 48, h: rect.h - 134 };
    ctx.fillStyle = '#EAE8E1';
    ctx.fillRect(map.x, map.y, map.w, map.h);

    // Coordinate grid
    ctx.strokeStyle = 'rgba(22, 22, 20, 0.10)';
    ctx.lineWidth = 1;
    for (let gx = map.x + 48; gx < map.x + map.w; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, map.y); ctx.lineTo(gx, map.y + map.h); ctx.stroke();
    }
    for (let gy = map.y + 48; gy < map.y + map.h; gy += 48) {
      ctx.beginPath(); ctx.moveTo(map.x, gy); ctx.lineTo(map.x + map.w, gy); ctx.stroke();
    }

    // Left: Secured Territory Perimeter Ring
    const secCx = map.x + map.w * 0.34;
    const secCy = map.y + map.h * 0.52;
    const r = Math.min(map.w * 0.25, map.h * 0.38);

    ctx.fillStyle = breachP > 0.1 ? 'rgba(240, 120, 74, 0.16)' : 'rgba(17, 17, 16, 0.06)';
    ctx.beginPath();
    ctx.arc(secCx, secCy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = breachP > 0.1 ? PAL.burnt : PAL.ink;
    ctx.lineWidth = defendP > 0.1 ? 5 : 3;
    ctx.beginPath();
    ctx.arc(secCx, secCy, r, 0, Math.PI * 2 * Math.max(0.25, ease));
    ctx.stroke();

    // Inner secured ration / territory block
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(secCx - 76, secCy - 36, 152, 72);
    fittedText(ctx, 'SECURED', secCx, secCy - 8, 136, `900 28px ${FONT.display}`, PAL.ivory, 'center', 'middle');
    fittedText(ctx, 'FOOD · TERRITORY', secCx, secCy + 18, 136, `500 12px ${FONT.mono}`, PAL.signal, 'center', 'middle');

    if (breachP > 0.05) {
      const bx = secCx - r - 18 + 26 * LIB.clamp01(breachP);
      ctx.fillStyle = PAL.burnt;
      ctx.fillRect(bx - 16, secCy - 16, 32, 32);
      fittedText(ctx, '!', bx, secCy + 1, 24, `900 22px ${FONT.display}`, PAL.ivory, 'center', 'middle');
      fittedText(ctx, 'LOSS = LETHAL RISK', secCx, secCy + r + 24, 240, `500 13px ${FONT.mono}`, PAL.burnt, 'center');
    } else {
      fittedText(ctx, 'PERIMETER HELD', secCx, secCy + r + 24, 220, `500 13px ${FONT.mono}`, PAL.ink, 'center');
    }

    // Right: Unclaimed Outside Windfall
    const winCx = map.x + map.w * 0.78;
    const winCy = map.y + map.h * 0.44;
    ctx.strokeStyle = PAL.mutedLight;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(winCx - 72, winCy - 46, 144, 92);
    ctx.setLineDash([]);
    fittedText(ctx, '+1 UPSIDE', winCx, winCy - 10, 128, `800 26px ${FONT.display}`, PAL.mutedLight, 'center', 'middle');
    fittedText(ctx, 'UNCLAIMED', winCx, winCy + 18, 128, `500 12px ${FONT.mono}`, PAL.mutedLight, 'center', 'middle');
    fittedText(ctx, 'MISSED GAIN = SURVIVABLE', winCx, winCy + 68, 220, `500 12px ${FONT.mono}`, PAL.mutedLight, 'center');

    // Bottom takeaway footer strip
    const fy = rect.y + rect.h - 68;
    ctx.fillStyle = defendP > 0.1 ? PAL.ink : '#EAE8E1';
    ctx.fillRect(rect.x + 24, fy, rect.w - 48, 46);
    fittedText(ctx, defendP > 0.1 ? 'EVOLUTIONARY RULE: GUARD WHAT YOU HOLD FIRST' : 'BASELINE: SURVIVAL WEIGHTS LOSS > GAIN',
      rect.x + 42, fy + 24, rect.w - 84, `500 16px ${FONT.mono}`,
      defendP > 0.1 ? PAL.signal : PAL.paperText, 'left', 'middle');
  } finally {
    ctx.restore();
  }
}

/**
 * Bespoke 2D Elevation Collapse Datum: drops Owner $7.12 column down to $2.87 parity when reversed.
 */
function drawElevationCollapseDatum(ctx, rect, dropP, { vanished = false, PAL, FONT } = {}) {
  const ease = LIB.easeMaskReveal(LIB.clamp01(dropP));
  ctx.save();
  try {
    ctx.recordEchoPanel?.(rect);
    LIB.drawOffsetPlate(ctx, rect.x, rect.y, rect.w, rect.h, PAL.ivory, PAL.ruleLight, PAL.paperText, 6);

    fittedText(ctx, 'REVERSAL TEST // VALUATION DATUM COLLAPSE', rect.x + 24, rect.y + 34,
      rect.w - 220, `500 16px ${FONT.mono}`, PAL.paperText);
    fittedText(ctx, vanished ? 'PREMIUM: $0.00' : 'SURPLUS: +$4.25', rect.x + rect.w - 24, rect.y + 34,
      200, `500 15px ${FONT.mono}`, vanished ? PAL.paperText : PAL.burnt, 'right');

    const chart = { x: rect.x + 24, y: rect.y + 54, w: rect.w - 48, h: rect.h - 78 };
    ctx.fillStyle = '#EAE8E1';
    ctx.fillRect(chart.x, chart.y, chart.w, chart.h);

    const floorY = chart.y + chart.h - 86;
    const colW = 240;
    const baseH = 156;
    const fullOwnerH = 386;
    const curOwnerH = vanished ? baseH : fullOwnerH - (fullOwnerH - baseH) * ease * 0.72;
    const lx = chart.x + chart.w * 0.27 - colW * 0.5;
    const rx = chart.x + chart.w * 0.73 - colW * 0.5;

    // Common floor & $2.87 dashed parity line
    ctx.fillStyle = PAL.paperText;
    ctx.fillRect(chart.x + 24, floorY, chart.w - 48, 3);
    const parityY = floorY - baseH;
    ctx.strokeStyle = vanished ? PAL.burnt : PAL.mutedLight;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(chart.x + 24, parityY);
    ctx.lineTo(chart.x + chart.w - 24, parityY);
    ctx.stroke();
    ctx.setLineDash([]);
    fittedText(ctx, 'BUYER BASELINE ($2.87)', chart.x + 32, parityY - 10, 260, `500 13px ${FONT.mono}`, PAL.mutedLight);

    // Left column: Buyer / Never-Owned Baseline ($2.87)
    ctx.fillStyle = '#C7C2B7';
    ctx.fillRect(lx, parityY, colW, baseH);
    ctx.strokeStyle = PAL.paperText;
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, parityY, colW, baseH);
    fittedText(ctx, '$2.87', lx + colW * 0.5, parityY + baseH * 0.5, colW - 24, `900 52px ${FONT.display}`, PAL.paperText, 'center', 'middle');
    fittedText(ctx, 'NEVER OWNED (CHOOSER)', lx + colW * 0.5, floorY + 28, colW + 40, `500 14px ${FONT.mono}`, PAL.paperText, 'center');
    fittedText(ctx, 'OUTSIDE FRAME', lx + colW * 0.5, floorY + 50, colW + 40, `500 12px ${FONT.mono}`, PAL.mutedLight, 'center');

    // Right column: Owner Valuation dropping down to parity
    const ry = floorY - curOwnerH;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(rx + 6, ry + 6, colW, curOwnerH);
    ctx.fillStyle = vanished ? PAL.ink : PAL.ink;
    ctx.fillRect(rx, ry, colW, curOwnerH);
    ctx.strokeStyle = PAL.signal;
    ctx.lineWidth = 3;
    ctx.strokeRect(rx, ry, colW, curOwnerH);

    if (!vanished && curOwnerH > baseH + 14) {
      // Highlight collapsing premium zone
      const premH = curOwnerH - baseH;
      ctx.fillStyle = 'rgba(240, 120, 74, 0.25)';
      ctx.fillRect(rx + 2, ry + 2, colW - 4, premH - 2);
      fittedText(ctx, 'COLLAPSING', rx + colW * 0.5, ry + premH * 0.5, colW - 20, `500 13px ${FONT.mono}`, PAL.signal, 'center', 'middle');
    }
    fittedText(ctx, vanished ? '$2.87' : '$7.12', rx + colW * 0.5, floorY - baseH * 0.5, colW - 24, `900 52px ${FONT.display}`, vanished ? PAL.signal : PAL.ivory, 'center', 'middle');
    fittedText(ctx, vanished ? 'REVERSED TO BASELINE' : 'OWNER ASK (DROPPING)', rx + colW * 0.5, floorY + 28, colW + 40, `500 14px ${FONT.mono}`, PAL.burnt, 'center');
    fittedText(ctx, vanished ? 'GAP = $0.00' : 'LOSING PREMIUM', rx + colW * 0.5, floorY + 50, colW + 40, `500 12px ${FONT.mono}`, PAL.mutedLight, 'center');

    // Center badge
    const midX = chart.x + chart.w * 0.5;
    ctx.fillStyle = vanished ? PAL.ink : PAL.burnt;
    ctx.fillRect(midX - 88, parityY - 22, 176, 44);
    fittedText(ctx, vanished ? 'DELTA: $0.00' : 'PREMIUM VANISHING', midX, parityY + 1, 160,
      `500 14px ${FONT.mono}`, vanished ? PAL.signal : PAL.ivory, 'center', 'middle');
  } finally {
    ctx.restore();
  }
}

bootEngine(({ stage, theme: { PAL, FONT }, timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const ctx = stage.overlayCtx;
  const dur = L(8) > 0 ? 54.019 : 54.019;

  // Word cues verified against data/words.json
  const mugHookCue = wordCue('mug', 0);
  const nowHookCue = wordCue('Now', 0);
  const sevenHookCue = wordCue('seven', 0);

  const year1990Cue = wordCue('1990', 1);
  const testedCue = wordCue('tested', 1);
  const identicalCue = wordCue('identical', 1);

  const buyersCue = wordCue('Buyers', 2);
  const eightySevenCue = wordCue('eighty-seven', 2);
  const ownersCue = wordCue('Owners', 2);
  const sevenTwelveCue = wordCue('seven', 2);

  const endowmentCue = wordCue('Endowment', 3);

  const lossCue = wordCue('loss', 4);
  const losingCue = wordCue('Losing', 4);
  const twiceCue = wordCue('twice', 4);
  const sameItemCue = wordCue('exact', 4);

  const foragingCue = wordCue('foraging', 5);
  const threatenedCue = wordCue('threatened', 5);
  const defendCue = wordCue('defend', 5);

  const reversalCue = wordCue('reversal', 6);
  const stopCue = wordCue('Stop', 6);
  const giveUpCue = wordCue('give', 6);

  const neverOwnedCue = wordCue('never', 7);
  const vanishesCue = wordCue('vanishes', 7);
  const immediatelyCue = wordCue('immediately', 7);

  const mirrorCue = wordCue('mirror', 8);
  const ownershipCue = wordCue('Ownership', 8);
  const costCue = wordCue('cost', 8);

  // Motion-owned stylised caption beats
  const hookBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S01_Hook',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 112, y: 156, w: 1080, h: 760 },
    shotStart: 0,
    shotEnd: L(1),
    lines: [
      {
        id: 'hook-l1',
        line: 0,
        text: "You didn't want that mug",
        fontSize: 64,
        fontWeight: 800,
        cue: { at: 0 },
        gapAfter: 16,
      },
      {
        id: 'hook-l2',
        line: 0,
        text: 'ten minutes ago.',
        fontSize: 64,
        fontWeight: 800,
        cue: { at: 0 },
        gapAfter: 34,
      },
      {
        id: 'hook-l3',
        line: 0,
        text: "Now you won't",
        fontSize: 80,
        fontWeight: 800,
        cue: { line: 0, phrase: 'Now', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 14,
      },
      {
        id: 'hook-l4',
        line: 0,
        text: 'sell it for seven.',
        fontSize: 92,
        fontWeight: 900,
        cue: { line: 0, phrase: 'Now', occurrence: 1, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'hook-seven',
            target: 'seven.',
            scale: 1.44,
            color: 'signal',
            effect: {
              id: 'fx-hook-strike',
              type: 'word-strike',
              cue: { line: 0, phrase: 'seven', occurrence: 1, edge: 's' },
              frames: 4,
              variant: 'signal-dark',
            },
          },
        ],
      },
    ],
  });

  const revealBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S04_Reveal',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 140, y: 180, w: 1640, h: 720 },
    shotStart: L(3),
    shotEnd: L(4),
    lines: [
      {
        id: 'rev-lead',
        line: 3,
        text: "It's called",
        fontSize: 60,
        fontWeight: 800,
        cue: { at: L(3) },
        gapAfter: 20,
      },
      {
        id: 'rev-title',
        line: 3,
        text: 'the Endowment Effect.',
        fontSize: 108,
        fontWeight: 900,
        entry: 'mask',
        cue: { line: 3, phrase: 'the', occurrence: 1, edge: 's' },
        emphasis: [
          {
            id: 'rev-name',
            target: 'Endowment Effect.',
            color: 'signal',
            effect: {
              id: 'fx-rev-snap',
              type: 'scale-snap',
              cue: { line: 3, phrase: 'Endowment', occurrence: 1, edge: 's' },
              frames: 5,
              snapScale: 1.07,
            },
          },
        ],
      },
    ],
  });

  const mirrorBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S09_MirrorPayoff',
    field: 'ink',
    layout: 'staggered-two-thought',
    align: 'left',
    bounds: { x: 132, y: 148, w: 1656, h: 780 },
    shotStart: L(8),
    shotEnd: dur,
    lines: [
      {
        id: 'mir-lead',
        line: 8,
        text: "So here's the mirror.",
        fontSize: 52,
        fontWeight: 800,
        cue: { at: L(8) },
        subdueOnReply: true,
        gapAfter: 26,
      },
      {
        id: 'mir-t1',
        line: 8,
        text: "Ownership doesn't raise the value of an object.",
        fontSize: 66,
        fontWeight: 900,
        indentX: 0,
        cue: { line: 8, phrase: 'Ownership', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 24,
      },
      {
        id: 'mir-t2',
        line: 8,
        text: 'It only raises the cost of letting it go.',
        fontSize: 72,
        fontWeight: 900,
        indentX: 48,
        cue: { line: 8, phrase: 'It', occurrence: 1, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'mir-cost',
            target: 'cost',
            scale: 1.24,
            color: 'signal',
            effect: {
              id: 'fx-mir-inversion',
              type: 'paper-inversion',
              cue: { line: 8, phrase: 'cost', occurrence: 1, edge: 's' },
              variant: 'ink-ivory',
            },
          },
        ],
      },
    ],
  });

  const cue = (t, at, d) => (t - at) / d;
  const read = (id, at, by, area) => ({ id, at, by, bounds: stageRectToOutput(area.x, area.y, area.w, area.h) });

  // Regions
  const hookMugRect = { x: 1250, y: 185, w: 540, h: 660 };
  const s2SourceRect = { x: 104, y: 146, w: 740, h: 526 };
  const s2TagRect = { x: 104, y: 696, w: 740, h: 132 };
  const s2RailsRect = { x: 882, y: 146, w: 934, h: 430 };
  const s2GroupsRect = { x: 882, y: 600, w: 934, h: 228 };
  const s3LedgerRect = { x: 104, y: 146, w: 830, h: 690 };
  const s3DeltaRect = { x: 966, y: 146, w: 850, h: 380 };
  const s3TagLeft = { x: 966, y: 556, w: 410, h: 280 };
  const s3TagRight = { x: 1406, y: 556, w: 410, h: 280 };
  const s5ChartRect = { x: 104, y: 146, w: 960, h: 690 };
  const s5StudyRect = { x: 1094, y: 146, w: 722, h: 332 };
  const s5CompareRect = { x: 1094, y: 504, w: 722, h: 332 };
  const s6MapRect = { x: 104, y: 146, w: 830, h: 690 };
  const s6BranchRect = { x: 964, y: 146, w: 852, h: 420 };
  const s6CalcRect = { x: 964, y: 590, w: 852, h: 246 };
  const s7StageRect = { x: 108, y: 146, w: 1704, h: 690 };
  const s8PlaceRect = { x: 104, y: 146, w: 1010, h: 690 };
  const s8LedgerRect = { x: 1146, y: 146, w: 670, h: 690 };

  return {
    shots: [
      {
        id: 'S01_Hook',
        at: 0,
        layout: 'editorial',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: hookBeat.motionText,
        note: 'intentional_callback: ECHO Ink & Signal typographic hook paired with MUG-01 prop',
        draw({ stage: { overlayCtx: c }, t }) {
          hookBeat.draw(c, t);
          const isHeld = t >= nowHookCue;
          LIB.editorialField(c, hookMugRect);
          drawCornellMug(c, { x: hookMugRect.x + 56, y: hookMugRect.y + 34, w: 428, h: 370 }, {
            owned: isHeld,
            badge: 'MUG-01',
            sub: isHeld ? 'HELD IN HAND · OWNED' : 'CORNELL STORE · UNOWNED',
          });
          LIB.priceTagProp(c, { x: hookMugRect.x + 64, y: hookMugRect.y + 436, w: 412, h: 192 }, {
            code: isHeld ? 'STATUS: ENDOWED' : 'STATUS: NEUTRAL',
            price: t >= sevenHookCue ? '$7.00+ REFUSED' : (isHeld ? 'HOLDING MUG' : '$0 · UNWANTED'),
            stock: 'CORNELL SPECIMEN // 01',
          });
        },
      },
      {
        id: 'S02_CornellSetup',
        at: L(1),
        bg: PAL.paper,
        layout: 'establishing',
        cam: { to: { x: 28, zoom: 1.04 } },
        widgets: ['researchSourceCrop', 'artifactIdTag', 'parallelAlignmentRails'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EXPERIMENT // CORNELL 1990', rightTag: 'KAHNEMAN, KNETSCH & THALER', light: true });
          const studyP = LIB.clamp01(cue(t, year1990Cue, Math.max(1.2, testedCue - year1990Cue + 0.6)));
          LIB.researchSourceCrop(c, s2SourceRect, {
            badge: t >= identicalCue ? 'IDENTICAL CORNELL MUGS' : 'RANDOM ASSIGNMENT · 1990',
            citation: 'Kahneman, Knetsch & Thaler · J. Pol. Econ. (1990)',
            ocrTag: '[CORNELL LAB]',
          }, studyP);
          // Overlay a clean flat MUG-01 blueprint inside the source crop field
          drawCornellMug(c, { x: s2SourceRect.x + 170, y: s2SourceRect.y + 84, w: 400, h: 350 }, {
            owned: false,
            light: true,
            badge: 'MUG-01',
            sub: 'IDENTICAL UNIVERSITY COFFEE MUG',
          });

          LIB.artifactIdTag(c, s2TagRect, {
            id: '[CORNELL-MUG-01]',
            pin: 'RANDOM SPLIT',
            note: 'Identical coffee mugs split across Buyers vs Owners.',
          });

          const railP = LIB.clamp01(cue(t, testedCue - 0.15, Math.max(0.8, identicalCue - testedCue + 0.8)));
          LIB.parallelAlignmentRails(c, s2RailsRect, {
            title: 'RANDOMIZED GROUP ASSIGNMENT',
            tag: '[SAME MUG-01]',
            axisA: 'TRACK A · NO MUG',
            axisB: 'TRACK B · GIVEN MUG',
            dockTitle: 'VALUATION BID',
            widgetA: 'BUYERS (WTP)',
            widgetB: 'OWNERS (WTA)',
            footerLeft: 'CONTROLLED VARIABLE: IDENTICAL MUG-01',
            footerRight: t >= identicalCue ? 'GROUPS LOCKED' : 'ASSIGNING SUBJECTS',
          }, railP);

          // Large phone-readable group summary cards below rails
          const gw = (s2GroupsRect.w - 20) * 0.5;
          const gA = { x: s2GroupsRect.x, y: s2GroupsRect.y, w: gw, h: s2GroupsRect.h };
          const gB = { x: s2GroupsRect.x + gw + 20, y: s2GroupsRect.y, w: gw, h: s2GroupsRect.h };
          LIB.drawOffsetPlate(c, gA.x, gA.y, gA.w, gA.h, PAL.ivory, PAL.ruleLight, PAL.paperText, 5);
          fittedText(c, 'GROUP A // BUYERS', gA.x + 24, gA.y + 38, gA.w - 48, `500 16px ${FONT.mono}`, PAL.mutedLight);
          fittedText(c, 'NO MUG HELD', gA.x + 24, gA.y + 108, gA.w - 48, `900 46px ${FONT.display}`, PAL.paperText);
          fittedText(c, 'Asked cash bid to acquire one', gA.x + 24, gA.y + 168, gA.w - 48, `500 20px ${FONT.reading}`, PAL.mutedLight);

          LIB.drawOffsetPlate(c, gB.x, gB.y, gB.w, gB.h, PAL.ink, PAL.signal, PAL.burnt, 5);
          fittedText(c, 'GROUP B // OWNERS', gB.x + 24, gB.y + 38, gB.w - 48, `500 16px ${FONT.mono}`, PAL.signal);
          fittedText(c, 'HANDED MUG-01', gB.x + 24, gB.y + 108, gB.w - 48, `900 46px ${FONT.display}`, PAL.ivory);
          fittedText(c, 'Asked minimum price to sell it', gB.x + 24, gB.y + 168, gB.w - 48, `500 20px ${FONT.reading}`, PAL.mutedDark);
        },
      },
      {
        id: 'S03_CornellData',
        at: L(2),
        bg: PAL.paper,
        layout: 'split',
        transition: { type: 'shutter', axis: 'x', direction: 1, duration: 0.18 },
        cam: { to: { y: -24, zoom: 1.045 } },
        widgets: ['pairedValuationLedger', 'baselineDeltaStrip'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EMPIRICAL RESULT // CORNELL MUGS', rightTag: 'MEDIAN VALUATION GAP', light: true });
          const buyerDone = t >= eightySevenCue;
          const ownerP = LIB.clamp01(cue(t, ownersCue, Math.max(0.6, sevenTwelveCue - ownersCue + 0.45)));
          const deltaVal = ownerP >= 0.6 ? '+$4.25 (+148%)' : 'MEASURING WTA...';

          LIB.pairedValuationLedger(c, s3LedgerRect, {
            title: 'CORNELL MUG VALUATION (MEDIAN)',
            deltaTag: ownerP >= 0.6 ? 'RATIO: 2.48X' : 'BASELINE: $2.87',
            metricLabel: 'METRIC: MEDIAN PRICE (USD)',
            scaleLabel: 'SCALE: $0.00 – $10.00',
            ticks: ['$2.50', '$5.00', '$7.50'],
            leftRatio: 0.29,
            rightRatio: 0.72,
            leftBarTag: 'WTP',
            rightBarTag: 'WTA',
            leftValue: '$2.87',
            rightValue: ownerP >= 0.45 ? '$7.12' : 'PENDING',
            leftAxis: 'BUYERS',
            rightAxis: 'OWNERS',
            deltaBadge: ownerP >= 0.6 ? '+$4.25' : '...',
            leftTitle: 'BUYERS (WILLING TO PAY)',
            leftNote: 'No mug held · cash valuation.',
            rightTitle: 'OWNERS (WILLING TO ACCEPT)',
            rightNote: 'Handed exact same mug.',
          }, Math.max(0.08, ownerP));

          LIB.baselineDeltaStrip(c, s3DeltaRect, {
            title: 'OWNERSHIP VALUATION SURPLUS',
            coeffTag: ownerP >= 0.6 ? '2.48X RATIO' : 'BUYER ANCHOR',
            originTag: 'BUYER MEDIAN: $2.87',
            surplusTag: deltaVal,
            baseRatio: 0.40,
            baseVal: '$2.87',
            baseSub: 'MUG-01 MARKET',
            deltaHeadline: 'ENDOWMENT PREMIUM',
            deltaSub: ownerP >= 0.6 ? 'ADDED LOSS COST = +$4.25' : 'MEASURING...',
            deltaBig: ownerP >= 0.6 ? '+$4.25' : '...',
            ruler: ['| $0', '| $2.87 BUYER', '| $5.00', '▲ $7.12 OWNER'],
          }, ownerP);

          LIB.drawOffsetPlate(c, s3TagLeft.x, s3TagLeft.y, s3TagLeft.w, s3TagLeft.h, PAL.ivory, PAL.ruleLight, PAL.paperText, 5);
          fittedText(c, 'NO MUG · BUYER WTP', s3TagLeft.x + 20, s3TagLeft.y + 30, s3TagLeft.w - 40, `500 14px ${FONT.mono}`, PAL.mutedLight);
          drawCornellMug(c, { x: s3TagLeft.x + 28, y: s3TagLeft.y + 48, w: 180, h: 190 }, {
            owned: false, light: true, badge: 'MUG-01', sub: '',
          });
          fittedText(c, buyerDone ? '$2.87' : '$2.87...', s3TagLeft.x + s3TagLeft.w - 24, s3TagLeft.y + 152, 160,
            `900 54px ${FONT.display}`, PAL.paperText, 'right');

          LIB.drawOffsetPlate(c, s3TagRight.x, s3TagRight.y, s3TagRight.w, s3TagRight.h, PAL.ink, PAL.signal, PAL.burnt, 5);
          fittedText(c, 'HELD · OWNER WTA', s3TagRight.x + 20, s3TagRight.y + 30, s3TagRight.w - 40, `500 14px ${FONT.mono}`, PAL.signal);
          drawCornellMug(c, { x: s3TagRight.x + 28, y: s3TagRight.y + 48, w: 180, h: 190 }, {
            owned: true, light: false, badge: 'MUG-01', sub: '',
          });
          fittedText(c, t >= sevenTwelveCue ? '$7.12' : (t >= ownersCue ? 'ASK...' : 'WAIT'),
            s3TagRight.x + s3TagRight.w - 24, s3TagRight.y + 152, 160,
            `900 54px ${FONT.display}`, PAL.signal, 'right');
        },
      },
      {
        id: 'S04_Reveal',
        at: L(3),
        layout: 'centered-card',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: revealBeat.motionText,
        note: 'intentional_callback: ECHO mechanism reveal typography',
        draw({ stage: { overlayCtx: c }, t }) {
          revealBeat.draw(c, t);
        },
      },
      {
        id: 'S05_LossAversion',
        at: L(4),
        layout: 'network',
        cam: { to: { x: -26, zoom: 1.045 } },
        widgets: ['silhouetteSurplusStudy'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'MECHANISM // LOSS AVERSION', rightTag: '> 2X ASYMMETRY' });
          const curveP = LIB.clamp01(cue(t, lossCue - 0.2, Math.max(1.2, twiceCue - lossCue + 0.5)));
          drawProspectAsymmetryChart(c, s5ChartRect, curveP, {
            highlightTwice: t >= twiceCue - 0.1,
            PAL,
            FONT,
          });

          const studyP = LIB.clamp01(cue(t, losingCue - 0.15, Math.max(1.2, sameItemCue - losingCue + 0.7)));
          LIB.silhouetteSurplusStudy(c, s5StudyRect, {
            title: 'SAME MUG-01 // REFERENCE SHIFT',
            delta: t >= twiceCue ? '> 2X LOSS MARGIN' : 'COMPARING SAME OBJECT',
            volLabel: '+148% ASK',
            footerLeft: 'OBJECT: IDENTICAL MUG-01',
            footerRight: t >= sameItemCue ? 'ASYMMETRY LOCKED' : 'MEASURING...',
          }, studyP);

          LIB.drawOffsetPlate(c, s5CompareRect.x, s5CompareRect.y, s5CompareRect.w, s5CompareRect.h, PAL.matte, PAL.ruleDark, PAL.black, 6);
          fittedText(c, 'SAME OBJECT · OPPOSITE DIRECTION', s5CompareRect.x + 24, s5CompareRect.y + 34, s5CompareRect.w - 48, `500 16px ${FONT.mono}`, PAL.mutedDark);
          const halfC = (s5CompareRect.w - 64) * 0.5;
          // Gain box
          c.fillStyle = PAL.ink;
          c.fillRect(s5CompareRect.x + 24, s5CompareRect.y + 56, halfC, 246);
          c.strokeStyle = PAL.altBlue;
          c.lineWidth = 2;
          c.strokeRect(s5CompareRect.x + 24, s5CompareRect.y + 56, halfC, 246);
          fittedText(c, 'GAINING MUG-01', s5CompareRect.x + 42, s5CompareRect.y + 92, halfC - 36, `500 16px ${FONT.mono}`, PAL.altBlue);
          fittedText(c, '+1.0X', s5CompareRect.x + 42, s5CompareRect.y + 188, halfC - 36, `900 74px ${FONT.display}`, PAL.ivory);
          fittedText(c, 'Mild positive utility', s5CompareRect.x + 42, s5CompareRect.y + 256, halfC - 36, `500 22px ${FONT.reading}`, PAL.mutedDark);
          // Loss box
          const lxBox = s5CompareRect.x + 40 + halfC;
          c.fillStyle = PAL.ink;
          c.fillRect(lxBox, s5CompareRect.y + 56, halfC, 246);
          c.strokeStyle = PAL.signal;
          c.lineWidth = 3;
          c.strokeRect(lxBox, s5CompareRect.y + 56, halfC, 246);
          fittedText(c, 'LOSING MUG-01', lxBox + 18, s5CompareRect.y + 92, halfC - 36, `500 16px ${FONT.mono}`, PAL.signal);
          fittedText(c, t >= twiceCue ? '> 2.0X' : 'LOSING...', lxBox + 18, s5CompareRect.y + 188, halfC - 36, `900 74px ${FONT.display}`, PAL.signal);
          fittedText(c, 'Hurts twice as hard', lxBox + 18, s5CompareRect.y + 256, halfC - 36, `500 22px ${FONT.reading}`, PAL.ivory);
        },
      },
      {
        id: 'S06_EvolutionOrigin',
        at: L(5),
        bg: PAL.paper,
        layout: 'map',
        cam: { to: { x: 26, zoom: 1.045 } },
        widgets: ['branchMergeBifurcation'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EVOLUTIONARY ORIGIN // FORAGING', rightTag: 'TERRITORY DEFENSE', light: true });
          const mapP = LIB.clamp01(cue(t, L(5), Math.max(1.4, foragingCue - L(5) + 0.6)));
          const breachP = LIB.clamp01(cue(t, threatenedCue - 0.35, 0.9));
          const defendP = LIB.clamp01(cue(t, defendCue - 0.25, 0.8));

          drawForagingTerritoryMap(c, s6MapRect, mapP, {
            breachP,
            defendP,
            PAL,
            FONT,
          });

          const branchP = LIB.clamp01(cue(t, threatenedCue - 0.4, Math.max(1.2, defendCue - threatenedCue + 0.8)));
          LIB.branchMergeBifurcation(c, s6BranchRect, {
            title: 'SURVIVAL DECISION ROUTING',
            tag: '[2:1 THREAT BIAS]',
            routeALabel: 'ROUTE A: DEFEND POSSESSION',
            routeBLabel: 'ROUTE B: CHASE NEW UPSIDE',
            ch1: 'ACTIVE // SURVIVAL',
            ch2: 'LATENT // OPTIONAL',
            sourceLabel: 'TRIGGER: LOSS THREAT',
            sinkLabel: defendP > 0.1 ? 'PRIORITY: DEFEND HELD' : 'ROUTING...',
          }, Math.max(0.15, branchP));

          LIB.drawOffsetPlate(c, s6CalcRect.x, s6CalcRect.y, s6CalcRect.w, s6CalcRect.h, PAL.ivory, PAL.ruleLight, PAL.paperText, 5);
          const cw6 = (s6CalcRect.w - 60) * 0.5;
          c.fillStyle = PAL.ink;
          c.fillRect(s6CalcRect.x + 20, s6CalcRect.y + 22, cw6, s6CalcRect.h - 44);
          fittedText(c, 'ACTIVE PRIORITY', s6CalcRect.x + 40, s6CalcRect.y + 56, cw6 - 40, `500 15px ${FONT.mono}`, PAL.signal);
          fittedText(c, 'DEFEND HELD FOOD', s6CalcRect.x + 40, s6CalcRect.y + 116, cw6 - 40, `900 40px ${FONT.display}`, PAL.ivory);
          fittedText(c, 'Loss of reserves risks death', s6CalcRect.x + 40, s6CalcRect.y + 178, cw6 - 40, `500 20px ${FONT.reading}`, PAL.mutedDark);

          const rx6 = s6CalcRect.x + 40 + cw6;
          c.fillStyle = '#EAE8E1';
          c.fillRect(rx6, s6CalcRect.y + 22, cw6, s6CalcRect.h - 44);
          fittedText(c, 'LATENT OPTION', rx6 + 20, s6CalcRect.y + 56, cw6 - 40, `500 15px ${FONT.mono}`, PAL.mutedLight);
          fittedText(c, 'CHASE NEW UPSIDE', rx6 + 20, s6CalcRect.y + 116, cw6 - 40, `900 40px ${FONT.display}`, PAL.paperText);
          fittedText(c, 'Missed windfall stays survivable', rx6 + 20, s6CalcRect.y + 178, cw6 - 40, `500 20px ${FONT.reading}`, PAL.mutedLight);
        },
      },
      {
        id: 'S07_ReversalTest',
        at: L(6),
        layout: 'asymmetric',
        transition: { type: 'shutter', axis: 'x', direction: -1, duration: 0.18 },
        cam: { to: { zoom: 1.045 } },
        widgets: ['signalMarkerCaptionBeat', 'endpointContactAcknowledge'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'INTERVENTION // REVERSAL TEST', rightTag: 'REFRAME OWNERSHIP' });
          c.recordEchoPanel?.(s7StageRect);
          LIB.editorialField(c, s7StageRect);

          const flipped = t >= stopCue;
          const bannerRect = { x: s7StageRect.x + 28, y: s7StageRect.y + 24, w: s7StageRect.w - 56, h: 124 };
          const bannerP = LIB.clamp01(cue(t, reversalCue - 0.2, 0.9));
          LIB.signalMarkerCaptionBeat(c, bannerRect, {
            light: false,
            bg: PAL.black,
            before: 'BREAK IT WITH THE',
            target: 'REVERSAL',
            after: 'TEST',
          }, bannerP);

          const leftCard = { x: s7StageRect.x + 28, y: s7StageRect.y + 174, w: 770, h: 484 };
          const rightCard = { x: s7StageRect.x + s7StageRect.w - 798, y: s7StageRect.y + 174, w: 770, h: 484 };

          // Left Card: Trapped Owner Frame (struck out at "Stop asking")
          LIB.drawOffsetPlate(c, leftCard.x, leftCard.y, leftCard.w, leftCard.h,
            flipped ? '#181816' : PAL.matte, flipped ? PAL.ruleDark : PAL.signal, PAL.black, 6);
          fittedText(c, 'FRAME 01 // OWNER QUESTION', leftCard.x + 28, leftCard.y + 42, leftCard.w - 56,
            `500 17px ${FONT.mono}`, flipped ? PAL.mutedDark : PAL.signal);
          fittedText(c, '“WHAT WOULD IT TAKE', leftCard.x + 28, leftCard.y + 132, leftCard.w - 56,
            `900 50px ${FONT.display}`, flipped ? PAL.mutedDark : PAL.ivory);
          fittedText(c, 'TO GIVE THIS UP?”', leftCard.x + 28, leftCard.y + 196, leftCard.w - 56,
            `900 50px ${FONT.display}`, flipped ? PAL.mutedDark : PAL.ivory);

          if (flipped) {
            const strikeP = LIB.easeMaskReveal(LIB.clamp01(cue(t, stopCue, Math.max(0.35, giveUpCue - stopCue))));
            c.fillStyle = PAL.burnt;
            c.fillRect(leftCard.x + 24, leftCard.y + 112, 430 * strikeP, 8);
            c.fillRect(leftCard.x + 24, leftCard.y + 176, 370 * strikeP, 8);
            c.fillStyle = PAL.burnt;
            c.fillRect(leftCard.x + 28, leftCard.y + 240, 260, 42);
            fittedText(c, 'REJECTED FRAME', leftCard.x + 158, leftCard.y + 262, 236,
              `500 16px ${FONT.mono}`, PAL.ivory, 'center', 'middle');
          }

          drawCornellMug(c, { x: leftCard.x + 28, y: leftCard.y + 300, w: 220, h: 162 }, {
            owned: !flipped,
            badge: 'MUG-01',
            sub: flipped ? 'ANCHOR BROKEN' : 'LOCKED AT $7.12',
          });

          // Right Card: Outside Chooser Reversal Frame
          const routeArrived = LIB.drawSignalRoute(c,
            [[leftCard.x + leftCard.w, leftCard.y + 240], [rightCard.x, rightCard.y + 240]],
            cue(t, stopCue + 0.1, 0.5),
            { color: PAL.signal, guide: PAL.ruleDark });

          const rightTop = { x: rightCard.x, y: rightCard.y, w: rightCard.w, h: 274 };
          const rightBot = { x: rightCard.x, y: rightCard.y + 294, w: rightCard.w, h: 190 };

          LIB.endpointContactAcknowledge(c, rightTop, {
            title: 'FRAME 02 // OUTSIDE CHOOSER TEST',
            tag: routeArrived ? '[FRAME FLIPPED]' : '[WAITING FLIP]',
            portBadge: routeArrived ? 'CHOOSER LENS ON' : 'OWNER LENS',
            sealTitle: 'REVERSAL PROMPT:',
            hash: 'WHAT CASH IF YOU NEVER OWNED IT?',
            footerLeft: 'LOSS PENALTY: STRIPPED',
            footerRight: routeArrived ? 'BASELINE RESTORED' : 'PENDING',
          }, routeArrived ? 1 : LIB.clamp01(cue(t, stopCue, 0.8)));

          LIB.drawOffsetPlate(c, rightBot.x, rightBot.y, rightBot.w, rightBot.h, PAL.ink,
            routeArrived ? PAL.signal : PAL.ruleDark, PAL.black, 5);
          drawCornellMug(c, { x: rightBot.x + 22, y: rightBot.y + 18, w: 170, h: 150 }, {
            owned: false, light: false, badge: 'MUG-01', sub: '',
          });
          fittedText(c, 'EVALUATE AS NON-OWNER', rightBot.x + 216, rightBot.y + 46, rightBot.w - 240,
            `500 16px ${FONT.mono}`, PAL.signal);
          fittedText(c, '“WHAT WOULD I PAY RIGHT NOW?”', rightBot.x + 216, rightBot.y + 106, rightBot.w - 240,
            `900 40px ${FONT.display}`, PAL.ivory);
          fittedText(c, 'Reversal removes loss penalty before pricing.', rightBot.x + 216, rightBot.y + 154, rightBot.w - 240,
            `500 20px ${FONT.reading}`, PAL.mutedDark);
        },
      },
      {
        id: 'S08_PremiumCollapse',
        at: L(7),
        bg: PAL.paper,
        layout: 'timeline',
        cam: { to: { y: 24, zoom: 1.045 } },
        widgets: ['stampedBomLedger'],
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'REVERSAL OUTCOME // PRICE COLLAPSE', rightTag: 'PREMIUM VANISHES', light: true });
          const dropP = LIB.clamp01(cue(t, neverOwnedCue, Math.max(1.0, vanishesCue - neverOwnedCue + 0.3)));
          const vanished = t >= vanishesCue - 0.08;

          drawElevationCollapseDatum(c, s8PlaceRect, dropP, { vanished, PAL, FONT });

          const stampP = LIB.clamp01(cue(t, vanishesCue - 0.15, Math.max(0.45, immediatelyCue - vanishesCue + 0.35)));
          LIB.stampedBomLedger(c, s8LedgerRect, {
            title: 'MUG-01 // OUTSIDE AUDIT',
            serial: 'KAHNEMAN · KNETSCH · THALER (1990)',
            rows: [
              ['01 // CERAMIC MUG ASSET', '$2.87 BASELINE', false],
              ['02 // OWNER ATTACHMENT', vanished ? '$0.00 REMOVED' : '+$4.25 ACTIVE', !vanished],
              ['03 // CHOOSER VALUATION', '≈ BUYER BASELINE', false],
              ['04 // NET ASK PREMIUM', vanished ? 'VANISHED' : 'PENDING', vanished],
            ],
            auditor: 'TEST: NEVER-OWNED FRAME',
            checksum: vanished ? 'RESULT: COLLAPSED' : 'EVALUATING...',
            stampTitle: vanished ? 'PREMIUM NULLIFIED' : 'AUDITING FRAME',
            stampSub: vanished ? '$7.12 → $2.87 BASELINE' : 'REVERSAL IN PROGRESS',
          }, stampP);
        },
      },
      {
        id: 'S09_MirrorPayoff',
        at: L(8),
        layout: 'mirror',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: mirrorBeat.motionText,
        note: 'intentional_callback: ECHO Mirror payoff inversion',
        draw({ stage: { overlayCtx: c }, t }) {
          mirrorBeat.draw(c, t);
        },
      },
    ],
    cues: [
      { t: mugHookCue, type: 'click', gain: 0.22 },
      { t: sevenHookCue, type: 'slam', gain: 0.34 },
      { t: year1990Cue, type: 'bell', gain: 0.22 },
      { t: eightySevenCue, type: 'click', gain: 0.24 },
      { t: sevenTwelveCue, type: 'slam', gain: 0.32 },
      { t: endowmentCue, type: 'slam', gain: 0.33 },
      { t: losingCue, type: 'whoosh', gain: 0.24 },
      { t: twiceCue, type: 'slam', gain: 0.33 },
      { t: threatenedCue, type: 'thump', gain: 0.28 },
      { t: defendCue, type: 'bell', gain: 0.23 },
      { t: reversalCue, type: 'whoosh', gain: 0.25 },
      { t: stopCue, type: 'click', gain: 0.26 },
      { t: vanishesCue, type: 'bell', gain: 0.26 },
      { t: mirrorCue, type: 'click', gain: 0.18 },
      { t: costCue, type: 'thump', gain: 0.34 },
    ],
    qualityCues: [
      hookBeat.qualityCue('hook-seven-strike', 'hook-seven', { byOffset: 0.34 }),
      read('cornell-split', identicalCue - 0.20, identicalCue + 0.50, s2RailsRect),
      read('cornell-712-gap', sevenTwelveCue - 0.15, sevenTwelveCue + 0.60, s3LedgerRect),
      revealBeat.qualityCue('reveal-endowment-snap', 'rev-name', { byOffset: 0.32 }),
      read('loss-aversion-curve', twiceCue - 0.20, twiceCue + 0.55, s5ChartRect),
      read('foraging-defend-route', defendCue - 0.25, defendCue + 0.55, s6BranchRect),
      read('reversal-frame-flip', stopCue, giveUpCue + 0.45, s7StageRect),
      read('premium-collapse-stamp', vanishesCue - 0.15, immediatelyCue + 0.35, s8LedgerRect),
      mirrorBeat.qualityCue('mirror-cost-flip', 'mir-cost', { byOffset: 0.34 }),
    ],
  };
});
