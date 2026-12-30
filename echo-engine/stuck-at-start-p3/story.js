// ECHO Long-Form Video #1 — Part 3: Chapter 3 "The Best-Option Freeze" (0:00 -> 1:21.24)
// Exact implementation of echo_part_3_shot_plan.md + Neon Storyboard Sheets 01-02 (18 shots, P3_S01 -> P3_S18).
// Semantic Sheet 02 Accent System (strict ONE accent per shot; S05 intentional Blue->Crimson pivot; S18 Signal Orange Ch.4 tease):
//   Neural Violet (#9D8DF1 / #6B56D6) -> Ch.3 lead identity (S01, S02, S06, S10, S12-S17)
//   Clinical Blue (#4A8FE7 / #1B5EB8) -> 2006 study & +20% starting salary (S03, S04, S05 Beat A)
//   Cortisol Crimson (#B92B27)        -> Cost/regret/overload (S05 Beat B-C, S07, S08, S09, S11)
//   Signal Orange (#F0784A)           -> RESERVED strictly for S18 Ch.4 "00:20 Wall" handoff!
// Strict 608x1080 center safe corridor (x: 656..1264) for Bridge Short #2 (0:00 -> 51.06s) vertical crop!

import { bootEngine } from '../core/engine.js';
import { loadScreenshotImage } from '../core/screenshot.js';
import {
  P, CORRIDOR, clamp, lerp, invLerp, seg, snapOut, whipSlash, easeOutExpo, easeInQuad, easeInOutCubic,
  springOver, impactSquash, shakeOffset, rectStroke, drawAtmosphere, drawWhipSlash,
  drawKineticWord, drawCircleMaskReveal, drawPullDownReveal, drawCaliperWipe,
  drawSideBarWipe, drawDiagonalWipe, drawCursorArrow, drawCorridorCaption,
} from './compositors.js';

const CX = CORRIDOR.cx; // 960

function cLabel(ctx, text, x, y, font, color, { align = 'center', baseline = 'middle', maxW = 540, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
}

function drawKeycap03(ctx, x, y, size, pressAmt = 0, rimColor = P.violetDeep) {
  // Sculpted mechanical trapezoid keycap 03 (strict flat straight-edged polygons, zero arcs!)
  ctx.save();
  const p = clamp(pressAmt);
  const dy = lerp(0, 14, p);
  const skirtH = lerp(34, 16, p);
  const topHW = size * 0.44;
  const botHW = size * 0.56;
  const topY = y - size * 0.46 + dy;
  const faceBotY = y + size * 0.36 + dy;
  const baseBotY = faceBotY + skirtH;

  ctx.fillStyle = '#070706';
  ctx.beginPath();
  ctx.moveTo(x - topHW, topY);
  ctx.lineTo(x + topHW, topY);
  ctx.lineTo(x + botHW, baseBotY);
  ctx.lineTo(x - botHW, baseBotY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.paper;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top Deep Violet accent rim
  ctx.fillStyle = rimColor;
  ctx.fillRect(x - topHW + 2, topY, (topHW - 2) * 2, 10);

  // Subtle side bevel facets
  ctx.fillStyle = '#24231F';
  ctx.beginPath();
  ctx.moveTo(x - topHW, topY + 10);
  ctx.lineTo(x - topHW + 14, topY + 16);
  ctx.lineTo(x - topHW + 8, faceBotY);
  ctx.lineTo(x - botHW, baseBotY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + topHW, topY + 10);
  ctx.lineTo(x + topHW - 14, topY + 16);
  ctx.lineTo(x + topHW - 8, faceBotY);
  ctx.lineTo(x + botHW, baseBotY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = rimColor;
  ctx.fillRect(x - botHW + 8, baseBotY - 8, (botHW - 8) * 2, 5);

  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.moveTo(x - topHW + 12, topY + 14);
  ctx.lineTo(x + topHW - 12, topY + 14);
  ctx.lineTo(x + topHW - 4, faceBotY - 4);
  ctx.lineTo(x - topHW + 4, faceBotY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.paper;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.font = `900 ${Math.round(size * 0.48)}px "Barlow Condensed", sans-serif`;
  ctx.fillStyle = P.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('03', x, (topY + faceBotY) * 0.5 + 10);
  ctx.restore();
}

function drawPortraitSlot(ctx, img, x, y, size, lastName, firstName, affil, {
  enterP = 1, highlight = 0, accent = P.blueDeep, monogram = null,
} = {}) {
  const ep = clamp(enterP);
  if (ep <= 0.01) return;
  const footerH = 54;
  const totalH = size + footerH;
  const hw = size * 0.5;
  const hh = totalH * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(1, ep * 3.5);
  const sc = lerp(0.86, 1.0, snapOut(ep));
  ctx.scale(sc, sc);

  // Hard flat editorial offset shadow
  ctx.fillStyle = highlight > 0.2 ? accent : P.ink;
  ctx.fillRect(-hw + 5, -hh + 5, size, totalH);
  ctx.fillStyle = P.paper;
  ctx.fillRect(-hw, -hh, size, totalH);

  // Portrait image OR honest editorial archival monogram plate (for Rachael E. Wells)
  ctx.save();
  ctx.beginPath(); ctx.rect(-hw, -hh, size, size); ctx.clip();
  if (img && (img.naturalWidth > 0 || img.width > 0)) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const s = Math.max(size / iw, size / ih);
    const dw = iw * s;
    const dh = ih * s;
    ctx.drawImage(img, -dw * 0.5, -hh + (size - dh) * 0.16, dw, dh);
  } else {
    // Clean honest archival typographic plate — zero fake/wrong face!
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-hw, -hh, size, size);
    ctx.strokeStyle = 'rgba(27,94,184,0.22)';
    ctx.lineWidth = 1.5;
    for (let g = -size; g <= size; g += 18) {
      ctx.beginPath(); ctx.moveTo(-hw + g, -hh); ctx.lineTo(-hw + g + size, -hh + size); ctx.stroke();
    }
    rectStroke(ctx, -hw + 12, -hh + 12, size - 24, size - 24, 2, P.ink);
    cLabel(ctx, monogram || 'R.E.W.', 0, -hh + size * 0.45, '900 44px "Barlow Condensed", sans-serif', P.ink, { maxW: size - 28 });
    cLabel(ctx, 'ARCHIVAL FILE', 0, -hh + size * 0.72, '600 11px "Spline Sans Mono", monospace', P.mutedLight, { maxW: size - 28 });
  }
  ctx.restore();

  const active = highlight > 0.35;
  ctx.fillStyle = active ? accent : P.ink;
  ctx.fillRect(-hw, -hh + size, size, footerH);
  cLabel(ctx, firstName, 0, -hh + size + 16, '600 12px "Spline Sans Mono", monospace', active ? P.paper : P.mutedDark, { maxW: size - 10 });
  cLabel(ctx, lastName, 0, -hh + size + 36, '900 23px "Barlow Condensed", sans-serif', P.paper, { maxW: size - 10 });
  rectStroke(ctx, -hw, -hh, size, totalH, 3.5, P.ink);
  if (active) {
    ctx.fillStyle = P.paper;
    ctx.fillRect(hw - 16, -hh + 8, 8, 8);
  }
  ctx.restore();

  if (ep > 0.6) {
    cLabel(ctx, affil, x, y + hh + 19, '600 12px "Spline Sans Mono", monospace', P.mutedLight, { maxW: size + 8, alpha: ep });
  }
}

function drawCurvedArrow(ctx, p0, p1, p2, p3, progress, { color = P.blueDeep, lw = 6 } = {}) {
  const prog = clamp(progress);
  if (prog <= 0.01) return;
  const sample = (u) => {
    const m = 1 - u;
    return [
      m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
      m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
    ];
  };
  const steps = 36;
  const maxS = Math.max(1, Math.floor(steps * prog));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let i = 0; i <= maxS; i++) {
    const [px, py] = sample(i / steps);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const uTip = maxS / steps;
  const tip = sample(uTip);
  const prev = sample(Math.max(0, uTip - 0.06));
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  ctx.translate(tip[0], tip[1]);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(11, 0); ctx.lineTo(-12, -10); ctx.lineTo(-7, 0); ctx.lineTo(-12, 10); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSemiDial(ctx, cx, cy, r, frac, {
  arcColor = P.blueDeep, bgColor = P.paperShade, needleColor = P.ink, alpha = 1, jitter = 0, ticks = 8, bandW = 34,
} = {}) {
  const f = clamp(frac);
  ctx.save();
  ctx.globalAlpha = alpha;
  // Base semicircular track (PI -> 2*PI)
  ctx.strokeStyle = bgColor;
  ctx.lineWidth = bandW;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2, false);
  ctx.stroke();
  // Active filled arc
  if (f > 0.005) {
    ctx.strokeStyle = arcColor;
    ctx.lineWidth = bandW;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * f, false);
    ctx.stroke();
  }
  // Crisp outer hairlines + radial ticks
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r + bandW * 0.54, Math.PI, Math.PI * 2, false);
  ctx.stroke();
  for (let i = 0; i <= ticks; i++) {
    const a = Math.PI + (i / ticks) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - bandW * 0.58), cy + Math.sin(a) * (r - bandW * 0.58));
    ctx.lineTo(cx + Math.cos(a) * (r + bandW * 0.54), cy + Math.sin(a) * (r + bandW * 0.54));
    ctx.stroke();
  }
  // Bold needle with optional redline stress tremor
  const ang = Math.PI + Math.PI * f + jitter;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = needleColor;
  ctx.beginPath();
  ctx.moveTo(-12, -7); ctx.lineTo(r - 4, 0); ctx.lineTo(-12, 7); ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = P.ink;
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.paper;
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFlatHammer(ctx, x, y, scale = 1, { selected = false, headColor = P.crimson } = {}) {
  // Chunkier flat claw hammer matching Sheet 01 S09 (real claw profile + flared face, zero arcs!)
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.62);
  if (selected) {
    ctx.rotate(0.62);
    rectStroke(ctx, -44, -38, 88, 76, 3.5, P.crimson);
    ctx.rotate(-0.62);
  }
  // Slightly flared wood/rubber grip handle
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(6, -12);
  ctx.lineTo(8, 38);
  ctx.lineTo(-8, 38);
  ctx.closePath();
  ctx.fill();
  // Grip stripe accent
  ctx.fillStyle = selected ? headColor : '#4A4842';
  ctx.fillRect(-6, 16, 12, 18);
  // Sculpted flat claw head polygon: flared striking face left -> curved claw forks right
  ctx.fillStyle = selected ? headColor : P.ink;
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.lineTo(-14, -30);
  ctx.lineTo(-10, -24);
  ctx.lineTo(14, -24);
  ctx.lineTo(30, -14);
  ctx.lineTo(24, -6);
  ctx.lineTo(10, -12);
  ctx.lineTo(-10, -12);
  ctx.lineTo(-14, -6);
  ctx.lineTo(-30, -6);
  ctx.closePath();
  ctx.fill();
  // Crimson striking face highlight bar
  ctx.fillStyle = P.crimson;
  ctx.fillRect(-30, -30, 10, 24);
  ctx.restore();
}

function drawBrowserTab(ctx, x, y, w, h, {
  bg = P.paper, border = P.ink, dotColor = P.ink, dim = 0, showX = false, locked = false, accent = P.violet, barText = '',
} = {}) {
  ctx.save();
  ctx.globalAlpha = clamp(1 - dim * 0.72);
  ctx.fillStyle = dim > 0.5 ? P.paperShade : bg;
  ctx.fillRect(x - w * 0.5, y - h * 0.5, w, h);
  // Top chrome bar
  const barH = Math.max(12, Math.round(h * 0.25));
  ctx.fillStyle = locked ? accent : (dim > 0.5 ? P.ruleLight : border);
  ctx.fillRect(x - w * 0.5, y - h * 0.5, w, barH);
  // Three window dots
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = locked ? P.ink : (dim > 0.5 ? P.mutedLight : P.paper);
    ctx.fillRect(x - w * 0.5 + 8 + i * 10, y - h * 0.5 + (barH - 4) * 0.5, 4, 4);
  }
  if (showX) {
    cLabel(ctx, '×', x + w * 0.5 - 12, y - h * 0.5 + barH * 0.5 + 0.5, '900 18px "Spline Sans Mono", monospace', P.ink, { maxW: 16 });
  }
  rectStroke(ctx, x - w * 0.5, y - h * 0.5, w, h, locked ? 4 : 2.5, locked ? accent : (dim > 0.5 ? P.mutedLight : border));
  if (barText) {
    cLabel(ctx, barText, x, y + h * 0.14, '700 13px "Spline Sans Mono", monospace', dim > 0.5 ? P.mutedLight : P.ink, { maxW: w - 16 });
  }
  ctx.restore();
}

function drawPadlock(ctx, x, y, s = 1, { bodyCol = P.violet, shackleCol = P.ink, keyCol = P.ink, shutP = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  const shY = lerp(-24, -8, clamp(shutP));
  ctx.strokeStyle = shackleCol; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, shY, 13, Math.PI, 0, false); ctx.stroke();
  ctx.fillStyle = shackleCol;
  ctx.fillRect(-16, shY, 6, 16);
  ctx.fillRect(10, shY, 6, 16);
  ctx.fillStyle = bodyCol; ctx.fillRect(-20, -2, 40, 32);
  rectStroke(ctx, -20, -2, 40, 32, 3, P.ink);
  ctx.fillStyle = keyCol;
  ctx.beginPath(); ctx.arc(0, 10, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2.5, 11, 5, 10);
  ctx.restore();
}

function drawRubberStamp(ctx, x, y, text, scale = 1, angle = -0.10, { color = P.crimson, bg = P.paper, fg = P.paper, solid = false, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 44px "Barlow Condensed", sans-serif';
  const tw = ctx.measureText(text).width + 44;
  ctx.fillStyle = solid ? color : bg;
  ctx.fillRect(-tw * 0.5, -34, tw, 68);
  if (!solid) {
    rectStroke(ctx, -tw * 0.5, -34, tw, 68, 5, color);
  }
  ctx.fillStyle = solid ? fg : color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

function drawCouchFlat(ctx, x, y, scale = 1, color = P.paper) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillRect(-44, -22, 88, 24); // backrest
  ctx.fillRect(-52, -4, 104, 20); // seat
  ctx.fillRect(-54, -14, 14, 30); // left arm
  ctx.fillRect(40, -14, 14, 30);  // right arm
  ctx.fillRect(-46, 16, 10, 10);  // left leg
  ctx.fillRect(36, 16, 10, 10);   // right leg
  ctx.restore();
}

bootEngine(async ({ timing: { T, wordCue } }) => {
  const DUR = T.dur; // 81.237 s

  // Load 2 verified B&W real researcher portraits (Rachael E. Wells uses honest R.E.W. archival plate)
  const [imgIyengar, imgSchwartz] = await Promise.all([
    loadScreenshotImage('./assets/evidence/iyengar.png'),
    loadScreenshotImage('./assets/evidence/schwartz.png'),
  ]);

  // 18 alternating Paper <-> Ink shot cuts locked tightly to data/words.txt
  const tS02 = 3.24;
  const tS03 = 7.12;
  const tS03B = 13.90; // Split S03 cleanly on "job-hunting:" -> zero long_low_change_hold!
  const tS04 = 19.48;
  const tS05 = 20.80;
  const tS05B = 26.36; // Split S05 cleanly on "until you check the cost" -> Blue -> Crimson pivot!
  const tS06 = 32.74;
  const tS07 = 36.36;
  const tS08 = 38.68;
  const tS09 = 44.62; // <- Bridge Short #2 body ends at 51.06s!
  const tS10 = 51.06;
  const tS11 = 53.88;
  const tS12 = 55.60;
  const tS13 = 58.92;
  const tS14 = 63.32;
  const tS15 = 68.10;
  const tS16 = 72.80;
  const tS17 = 75.80;
  const tS18 = 78.26;

  // Exact word cues verified verbatim against data/words.txt
  const wThree = wordCue('three:', 0);
  const wBestOpt = wordCue('Best-Option', 0);
  const wFreeze0 = wordCue('Freeze.', 0);

  const wHunt = wordCue('hunting', 1);
  const wBest1 = wordCue('best', 1);
  const wSuccess = wordCue('successful?', 1);

  const wSheena = wordCue('Sheena', 2);
  const wRachael = wordCue('Rachael', 2);
  const wBarry = wordCue('Barry', 2);
  const w2006 = wordCue('2006.', 2);
  const wJobHunt = wordCue('job-hunting:', 3);
  const wExhaust = wordCue('exhaustive', 3);
  const wVersus3 = wordCue('versus', 3);
  const wGood3 = wordCue('good', 3);

  const wCatch = wordCue('catch.', 4);

  const wTwenty = wordCue('twenty', 5);
  const wSalaries = wordCue('salaries.', 5);
  const wUntil = wordCue('until', 6);
  const wCost = wordCue('cost.', 6);
  const wWorse = wordCue('worse,', 7);
  const wStressed = wordCue('stressed', 7);
  const wRegret = wordCue('regret', 7);

  const wMax = wordCue('Maximizers', 8);
  const wSat = wordCue('Satisficers.', 8);

  const wIntel = wordCue('intelligence', 9);
  const wBrutal = wordCue('brutal.', 9);

  const wVar = wordCue('variable,', 10);
  const wTool = wordCue('tool', 10);
  const wExcuse = wordCue('excuse', 10);

  const wResearch = wordCue('Research', 11);
  const wResp = wordCue('responsibility', 11);
  const wWeeks = wordCue('weeks', 11);
  const wHammer = wordCue('hammer', 11);
  const wTable = wordCue('table.', 11);

  const wThirty12 = wordCue('Thirty', 12);
  const wBreaks = wordCue('breaks', 12);
  const wLoop = wordCue('loop.', 12);

  const wStop = wordCue('Stop', 13);
  const wBest13 = wordCue('best?', 13);

  const wStart = wordCue('Start', 14);
  const wClears = wordCue('clears', 14);
  const wBar = wordCue('bar?', 14);

  const wFilterCap = wordCue('three-filter', 15);
  const wWrite = wordCue('Write', 16);
  const wMust = wordCue('must-have', 16);
  const wCriteria = wordCue('criteria', 16);

  const wLock = wordCue('Lock', 17);
  const wDays = wordCue('days', 17);
  const wClose = wordCue('close', 17);
  const wTab = wordCue('tab.', 17);

  const wShipped = wordCue('shipped', 18);
  const wPerfect = wordCue('perfect', 18);
  const wBookmarks = wordCue('bookmarks.', 18);

  const wLocked19 = wordCue('locked', 19);
  const wTimeline = wordCue('timeline', 19);
  const wReal = wordCue('real.', 19);

  const wSkip = wordCue('skip', 20);
  const wNine = wordCue('nine', 20);
  const wPM = wordCue('PM?', 20);

  const wBlocker = wordCue('blocker', 21);
  const wHead = wordCue('head.', 21);

  // ---------------- 18 SCENE PAINTERS ----------------

  function paintKeycap03(ctx, t) {
    // S01 · PAPER / DEEP VIOLET — Kallaway mechanical chapter reset (holds ~2.6s+)
    drawAtmosphere(ctx, t, { light: true, accent: P.violetDeep, shotId: 'P3_S01_Keycap03', dur: DUR, vignette: 0.10 });
    const press = t < 0.16 ? 0
      : t < 0.30 ? seg(t, 0.16, 0.30, easeOutExpo)
        : 1 - seg(t, 0.30, 0.56, snapOut);
    const breath = 1 + 0.01 * Math.sin(Math.max(0, t - 0.56) * 3.4);

    cLabel(ctx, 'TOLL THREE:', CX, 198, '700 22px "Spline Sans Mono", monospace', P.violetDeep, {
      alpha: seg(t, 0.05, 0.25), maxW: 480,
    });
    ctx.save();
    ctx.translate(CX, 370);
    ctx.scale(breath, breath);
    drawKeycap03(ctx, 0, 0, 224, press, P.violetDeep);
    ctx.restore();

    drawKineticWord(ctx, 'THE', CX, 568, seg(t, 0.10, Math.min(0.45, wBestOpt)), {
      size: 100, color: P.ink, fromY: 42, maxW: 500,
    });
    drawKineticWord(ctx, 'BEST-OPTION', CX, 680, seg(t, 0.20, 0.56), {
      size: 112, color: '#7A68DF', fromY: 48, maxW: 520,
    });
    drawKineticWord(ctx, 'FREEZE', CX, 792, seg(t, 0.34, 0.72), {
      size: 116, color: P.ink, fromY: 54, maxW: 500,
    });
    ctx.fillStyle = P.violetDeep;
    ctx.fillRect(CX - 140 * seg(t, 0.42, 0.78), 860, 280 * seg(t, 0.42, 0.78), 6);
  }

  function paintDecisionTree(ctx, t) {
    // S02 · INK / NEURAL VIOLET — 1 -> 2 -> 4 -> 8 -> 16 strictly inside 530px corridor!
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S02_DecisionTree', dur: DUR, vignette: 0.22 });
    const dt = t - tS02;

    cLabel(ctx, 'HUNTING FOR “THE BEST”', CX, 152, '700 20px "Spline Sans Mono", monospace', P.violet, { maxW: 500 });

    const tierY = [220, 342, 464, 586, 708];
    const spanW = [0, 260, 390, 456, 512]; // 512px max width <= 530px!
    const nodes = [];
    for (let lv = 0; lv < 5; lv++) {
      const cnt = 1 << lv;
      const arr = [];
      for (let i = 0; i < cnt; i++) {
        const x = cnt === 1 ? CX : lerp(CX - spanW[lv] * 0.5, CX + spanW[lv] * 0.5, i / (cnt - 1));
        arr.push([x, tierY[lv]]);
      }
      nodes.push(arr);
    }

    // Highlight path tracing down 0 -> 1 -> 2 -> 5 -> 10
    const hiIdx = [0, 1, 2, 5, 10];
    const tierDelay = [0, 0.18, 0.48, 0.80, 1.14];

    // Draw connecting branches first
    for (let lv = 0; lv < 4; lv++) {
      const p = seg(dt, tierDelay[lv + 1], tierDelay[lv + 1] + 0.34, snapOut);
      if (p <= 0.01) continue;
      for (let i = 0; i < nodes[lv].length; i++) {
        const [x0, y0] = nodes[lv][i];
        for (const c of [i * 2, i * 2 + 1]) {
          const [x1, y1] = nodes[lv + 1][c];
          const isHi = i === hiIdx[lv] && c === hiIdx[lv + 1];
          ctx.strokeStyle = isHi ? P.violet : 'rgba(241,239,232,0.62)';
          ctx.lineWidth = isHi ? 7 : 3;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p));
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (let lv = 0; lv < 5; lv++) {
      const p = seg(dt, tierDelay[lv], tierDelay[lv] + 0.22, snapOut);
      if (p <= 0.01) continue;
      const r = [16, 13, 11, 10, 9.5][lv];
      for (let i = 0; i < nodes[lv].length; i++) {
        const [nx, ny] = nodes[lv][i];
        const isHi = i === hiIdx[lv];
        ctx.fillStyle = isHi ? P.violet : P.ink;
        ctx.beginPath(); ctx.arc(nx, ny, r * p, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = isHi ? P.violet : P.paper;
        ctx.lineWidth = isHi ? 3.5 : 2.8;
        ctx.beginPath(); ctx.arc(nx, ny, r * p, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Cursor briskly chases path, pauses, backs up & darts nervously between leaves 9 & 10!
    const oscStart = wBest1 - 0.15;
    let curX = nodes[4][10][0];
    let curY = nodes[4][10][1] + 10;
    if (t < oscStart) {
      const u = clamp(dt / Math.max(0.2, oscStart - tS02));
      const idx = Math.min(3, Math.floor(u * 4));
      const frac = (u * 4) - idx;
      curX = lerp(nodes[idx][hiIdx[idx]][0], nodes[idx + 1][hiIdx[idx + 1]][0], easeInOutCubic(frac));
      curY = lerp(nodes[idx][hiIdx[idx]][1], nodes[idx + 1][hiIdx[idx + 1]][1], easeInOutCubic(frac));
    } else {
      const osc = Math.sin((t - oscStart) * 16);
      curX = lerp(nodes[4][9][0], nodes[4][10][0], osc * 0.5 + 0.5);
      curY = nodes[4][10][1] + 12;
      // Flashing ← → micro-arrows beneath oscillating leaves
      cLabel(ctx, '←  ?  →', (nodes[4][9][0] + nodes[4][10][0]) * 0.5, 756, '700 18px "Spline Sans Mono", monospace', P.violet, {
        alpha: 0.55 + 0.45 * Math.abs(osc), maxW: 160,
      });
    }
    drawCursorArrow(ctx, curX, curY, 0.92, P.violet, P.ink, -0.30);

    // Live node counter badge
    const curLeaves = t < tS02 + 0.48 ? 2 : t < tS02 + 0.80 ? 4 : t < tS02 + 1.14 ? 8 : 16;
    cLabel(ctx, `OPTIONS: ${curLeaves}  ·  STILL CHOOSING…`, CX, 826, '700 20px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });
  }

  function paintStudyPortraits(ctx, t) {
    // S03 · PAPER / CLINICAL BLUE — Verified B&W portraits (Iyengar, honest R.E.W. plate, Schwartz) + curved arrow -> split!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P3_S03_StudyPortraits', dur: DUR, vignette: 0.10 });
    const panY = lerp(0, -24, seg(t, wJobHunt - 0.1, wGood3 + 0.4, easeInOutCubic));
    ctx.save();
    ctx.translate(0, panY);

    // Sheet 01 S03: clean outer blue-bordered rectangular container wrapping all 3 slots + affiliations!
    const boxP = seg(t, tS03 + 0.04, tS03 + 0.34, snapOut);
    ctx.fillStyle = P.white;
    ctx.fillRect(CX - 266, 174, 532, 368);
    rectStroke(ctx, CX - 266, 174, 532, 368, 4, P.blueDeep);
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(CX - 266, 174, 532 * boxP, 50);
    cLabel(ctx, 'IYENGAR · WELLS · SCHWARTZ · 2006', CX, 200, '800 26px "Barlow Condensed", sans-serif', P.paper, {
      maxW: 496, alpha: boxP,
    });
    cLabel(ctx, 'PSYCHOLOGICAL SCIENCE  ·  JOB-SEARCH STUDY', CX, 244, '600 12px "Spline Sans Mono", monospace', P.mutedLight, {
      maxW: 490, alpha: seg(t, tS03 + 0.25, wSheena + 0.1),
    });

    // 3 cards centered tightly inside blue frame: 150px wide * 3 + 16px * 2 = 482px!
    const cardW = 150;
    const gap = 16;
    const cy = 358;
    drawPortraitSlot(ctx, imgIyengar, CX - cardW - gap, cy, cardW, 'IYENGAR', 'SHEENA', 'COLUMBIA', {
      enterP: seg(t, tS03 + 0.20, wSheena + 0.25),
      highlight: t >= wSheena - 0.15 && t < wRachael ? 1 : 0,
      accent: P.blueDeep,
    });
    drawPortraitSlot(ctx, null, CX, cy, cardW, 'WELLS', 'RACHAEL', 'COLUMBIA', {
      enterP: seg(t, tS03 + 0.34, wRachael + 0.20),
      highlight: t >= wRachael - 0.12 && t < wBarry ? 1 : 0,
      accent: P.blueDeep,
      monogram: 'R.E.W.',
    });
    drawPortraitSlot(ctx, imgSchwartz, CX + cardW + gap, cy, cardW, 'SCHWARTZ', 'BARRY', 'SWARTHMORE', {
      enterP: seg(t, tS03 + 0.48, wBarry + 0.20),
      highlight: t >= wBarry - 0.12 && t < w2006 + 0.6 ? 1 : 0,
      accent: P.blueDeep,
    });

    // Beat B: single bold smooth Clinical Blue curved arrow exiting bottom center into split! (Sheet 01 S03)
    const arrowP = seg(t, wJobHunt - 0.25, wExhaust + 0.25, snapOut);
    if (arrowP > 0.01) {
      drawCurvedArrow(ctx, [CX, 542], [CX, 588], [CX - 130, 560], [CX - 130, 622], arrowP, { color: P.blueDeep, lw: 7.5 });
      drawCurvedArrow(ctx, [CX, 542], [CX, 588], [CX + 130, 560], [CX + 130, 622], seg(t, wVersus3 - 0.45, wGood3 + 0.15, snapOut), { color: P.blueDeep, lw: 5.5 });
    }

    // Left track: ALL OFFERS (dense scanning lines)
    const leftP = seg(t, wExhaust - 0.35, wExhaust + 0.35, snapOut);
    if (leftP > 0.01) {
      const lx = CX - 230;
      cLabel(ctx, 'ALL OFFERS', lx + 100, 650, '900 28px "Barlow Condensed", sans-serif', P.blueDeep, { maxW: 200, alpha: leftP });
      for (let i = 0; i < 8; i++) {
        const y = 682 + i * 20;
        const w = lerp(110, 178, (i * 37 % 10) / 10);
        ctx.fillStyle = P.blueDeep;
        ctx.globalAlpha = leftP * 0.85;
        ctx.fillRect(lx + 10, y, w, 7);
      }
      ctx.globalAlpha = 1;
      // Moving exhaustive scan bar
      const scanY = 678 + ((t * 95) % 156);
      ctx.fillStyle = P.ink;
      ctx.fillRect(lx, scanY, 200, 4);
      cLabel(ctx, 'EXHAUSTIVE SCAN', lx + 100, 862, '600 13px "Spline Sans Mono", monospace', P.blueDeep, { maxW: 200, alpha: leftP });
    }

    // Center VS tag
    cLabel(ctx, 'VS', CX, 742, '900 32px "Barlow Condensed", sans-serif', P.ink, { maxW: 60, alpha: leftP });

    // Right track: GOOD ENOUGH (short 3-line list + crisp stop dot)
    const rightP = seg(t, wVersus3 - 0.20, wGood3 + 0.30, snapOut);
    if (rightP > 0.01) {
      const rx = CX + 30;
      cLabel(ctx, 'GOOD ENOUGH', rx + 100, 650, '900 28px "Barlow Condensed", sans-serif', P.ink, { maxW: 200, alpha: rightP });
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = P.ink;
        ctx.globalAlpha = rightP;
        ctx.fillRect(rx + 18, 686 + i * 26, [152, 134, 162][i], 9);
      }
      ctx.fillStyle = P.ink;
      ctx.beginPath(); ctx.arc(rx + 100, 796, 11 * rightP, 0, Math.PI * 2); ctx.fill();
      cLabel(ctx, 'STOP & PICK', rx + 100, 834, '600 13px "Spline Sans Mono", monospace', P.ink, { maxW: 200, alpha: rightP });
    }
    ctx.restore();
  }

  function paintHeresTheCatch(ctx, t) {
    // S04 · INK / CLINICAL BLUE — Monumental kinetic slam + clamping horizontal calipers
    const ext = seg(t, tS04 + 0.05, wCatch + 0.12, easeOutExpo);
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P3_S04_HeresTheCatch', dur: DUR, extra: { ext }, vignette: 0.24 });

    // Top & bottom clamping caliper hairlines
    const clampP = seg(t, wCatch - 0.10, wCatch + 0.18, snapOut);
    const cyOff = lerp(196, 146, clampP);
    ctx.fillStyle = P.blue;
    ctx.fillRect(CX - 256, 540 - cyOff, 512, 4);
    ctx.fillRect(CX - 256, 540 + cyOff, 512, 4);
    ctx.fillRect(CX - 256, 540 - cyOff, 4, 24);
    ctx.fillRect(CX + 252, 540 - cyOff, 4, 24);
    ctx.fillRect(CX - 256, 540 + cyOff - 20, 4, 24);
    ctx.fillRect(CX + 252, 540 + cyOff - 20, 4, 24);

    drawKineticWord(ctx, "HERE'S THE", CX, 466, seg(t, tS04 + 0.02, tS04 + 0.28), {
      size: 118, color: P.paper, fromY: -56, maxW: 500,
    });
    const catchScale = t >= wCatch - 0.05 ? lerp(1.16, 1.0, seg(t, wCatch - 0.05, wCatch + 0.22, snapOut)) : 0;
    if (catchScale > 0) {
      ctx.save();
      ctx.translate(CX, 608);
      ctx.scale(catchScale, catchScale);
      cLabel(ctx, 'CATCH.', 0, 0, '900 174px "Barlow Condensed", sans-serif', P.blue, { maxW: 500 });
      ctx.restore();
    }
  }

  function paintOpposingDials(ctx, t) {
    // S05 · PAPER / BLUE -> CRIMSON — Larger chunkier semicircle dials + bigger red badges! (Sheet 01 S05)
    const costP = seg(t, wUntil - 0.14, wCost + 0.14, snapOut);
    const isCost = costP > 0.25;
    const [sx, sy] = shakeOffset(t, wCost, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: isCost ? P.crimson : P.blueDeep, shotId: 'P3_S05_OpposingDials', dur: DUR, extra: { isCost }, vignette: 0.10 });

    const shiftY = lerp(0, -18, costP);
    ctx.translate(0, shiftY);

    // Beat A: Upper Clinical Blue SALARY dial (0% -> +20%)
    const salFrac = seg(t, tS05 + 0.35, wTwenty + 0.55, springOver) * 0.78;
    const pctVal = Math.round(seg(t, tS05 + 0.35, wTwenty + 0.55, springOver) * 20);
    drawSemiDial(ctx, CX, 392, 152, salFrac, {
      arcColor: isCost ? '#7B8A9C' : P.blueDeep,
      bgColor: P.paperShade,
      needleColor: P.ink,
      alpha: lerp(1, 0.42, costP),
      bandW: 36,
    });
    cLabel(ctx, `SALARY  ·  ~ +${pctVal}%`, CX, 452, '900 48px "Barlow Condensed", sans-serif', isCost ? P.mutedLight : P.blueDeep, { maxW: 490 });
    cLabel(ctx, t >= wSalaries - 0.3 ? 'HIGHER STARTING PAY' : 'PERFECTION HUNTERS', CX, 492, '700 15px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 430 });

    // Beat B: Horizontal hairline divider slicing across mid-frame
    if (costP > 0.01) {
      ctx.fillStyle = P.crimson;
      ctx.fillRect(CX - 252 * costP, 526, 504 * costP, 5);
    }

    // Beat C: Lower Cortisol Crimson SATISFACTION dial plunging DOWN!
    if (costP > 0.01) {
      const plunge = seg(t, wWorse - 0.45, wRegret + 0.15, easeInQuad);
      const jitter = t >= wWorse - 0.1 ? Math.sin(t * 42) * 0.045 : 0;
      const needleFrac = lerp(0.76, 0.12, plunge);
      drawSemiDial(ctx, CX, 718, 152, needleFrac, {
        arcColor: P.crimson,
        bgColor: P.paperShade,
        needleColor: P.crimsonDeep,
        alpha: costP,
        jitter,
        bandW: 36,
      });
      cLabel(ctx, 'SATISFACTION  ↓', CX, 774, '900 46px "Barlow Condensed", sans-serif', P.crimson, { maxW: 470, alpha: costP });

      // 3 crisp larger staggered Crimson badges (WORSE / STRESSED / REGRET)
      const pills = [
        { txt: 'WORSE', at: wWorse - 0.12, x: CX - 166 },
        { txt: 'STRESSED', at: wStressed - 0.10, x: CX },
        { txt: 'REGRET', at: wRegret - 0.10, x: CX + 166 },
      ];
      pills.forEach((p) => {
        const pp = seg(t, p.at, p.at + 0.22, snapOut);
        if (pp <= 0.01) return;
        ctx.save();
        ctx.translate(p.x, 838);
        ctx.scale(lerp(1.26, 1.0, pp), lerp(1.26, 1.0, pp));
        ctx.fillStyle = P.crimson;
        ctx.fillRect(-76, -25, 152, 50);
        cLabel(ctx, p.txt, 0, 2, '900 28px "Barlow Condensed", sans-serif', P.paper, { maxW: 138 });
        ctx.restore();
      });
    }
    ctx.restore();
  }

  function paintMaxVsSat(ctx, t) {
    // S06 · INK / NEURAL VIOLET — Vertically stacked taxonomy cards (strict 9:16 corridor lock!)
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S06_MaxVsSat', dur: DUR, vignette: 0.22 });

    // Top Card: MAXIMIZERS (Violet border, restless looping labyrinth paths)
    const maxP = seg(t, tS06 + 0.06, wMax + 0.18, snapOut);
    if (maxP > 0.01) {
      ctx.save();
      ctx.translate(CX, 344);
      ctx.scale(lerp(0.92, 1.0, maxP), lerp(0.92, 1.0, maxP));
      ctx.fillStyle = P.ink;
      ctx.fillRect(-230, -120, 460, 240);
      rectStroke(ctx, -230, -120, 460, 240, 4, P.violet);
      cLabel(ctx, 'MAXIMIZERS', 0, -76, '900 54px "Barlow Condensed", sans-serif', P.violet, { maxW: 410 });

      // Bolder animated tangled labyrinth curves + arrow tips inside MAXIMIZERS (Sheet 01 S06!)
      ctx.strokeStyle = P.violet;
      ctx.lineWidth = 5.5;
      for (let i = 0; i < 4; i++) {
        const phase = t * 2.2 + i * 1.65;
        ctx.beginPath();
        let lx = 0, ly = 0;
        for (let s = 0; s <= 28; s++) {
          const u = s / 28;
          const px = lerp(-168, 168, u);
          const py = 18 + Math.sin(u * 10 + phase + i) * 34 + Math.cos(u * 5.5 - phase * 0.7) * 18;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          lx = px; ly = py;
        }
        ctx.stroke();
        ctx.fillStyle = P.violet;
        ctx.beginPath();
        ctx.moveTo(lx + 10, ly); ctx.lineTo(lx - 8, ly - 8); ctx.lineTo(lx - 8, ly + 8); ctx.closePath();
        ctx.fill();
      }
      cLabel(ctx, 'EXHAUSTIVE HUNT · NEVER ENOUGH', 0, 92, '600 13px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 410 });
      ctx.restore();
    }

    // Center VS badge
    cLabel(ctx, 'VS', CX, 514, '900 32px "Barlow Condensed", sans-serif', P.mutedDark, { alpha: seg(t, wSat - 0.6, wSat - 0.2) });

    // Bottom Card: SATISFICERS (Solid Paper card, decisive Ink checkmark over threshold bar)
    const satP = seg(t, wSat - 0.42, wSat + 0.08, snapOut);
    if (satP > 0.01) {
      ctx.save();
      ctx.translate(CX, 684);
      ctx.scale(lerp(0.92, 1.0, satP), lerp(0.92, 1.0, satP));
      ctx.fillStyle = P.paper;
      ctx.fillRect(-230, -120, 460, 240);
      cLabel(ctx, 'SATISFICERS', 0, -76, '900 54px "Barlow Condensed", sans-serif', P.ink, { maxW: 410 });
      // Threshold bar
      ctx.fillStyle = P.ruleLight;
      ctx.fillRect(-156, 22, 312, 8);
      ctx.fillStyle = P.ink;
      ctx.fillRect(-156, 22, 312 * satP, 8);
      // Huge decisive checkmark draw-on (Sheet 01 S06!)
      const chkP = seg(t, wSat - 0.12, wSat + 0.28, snapOut);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.moveTo(-54, 4);
      ctx.lineTo(lerp(-54, -12, clamp(chkP * 2)), lerp(4, 44, clamp(chkP * 2)));
      if (chkP > 0.5) {
        const u2 = (chkP - 0.5) * 2;
        ctx.lineTo(lerp(-12, 62, u2), lerp(44, -44, u2));
      }
      ctx.stroke();
      cLabel(ctx, 'CLEARS THRESHOLD · MOVES ON', 0, 92, '600 13px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 410 });
      ctx.restore();
    }
  }

  function paintIntelBrutal(ctx, t) {
    // S07 · PAPER / CORTISOL CRIMSON — Jagged full-bleed Crimson fault line + tilted BRUTAL. slab + shake!
    const [sx, sy] = shakeOffset(t, wBrutal, 9, 0.22);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P3_S07_IntelBrutal', dur: DUR, vignette: 0.12 });

    drawKineticWord(ctx, 'INTELLIGENCE', CX, 382, seg(t, tS07 + 0.04, wIntel + 0.22), {
      size: 108, color: P.ink, fromY: -46, maxW: 500,
    });
    drawKineticWord(ctx, 'MAKES THIS', CX, 492, seg(t, wIntel + 0.16, wBrutal - 0.10), {
      size: 102, color: P.ink, fromY: -32, maxW: 480,
    });

    // Organic jagged lightning-fork cracks radiating tightly left & right from BRUTAL. (Sheet 01 S07!)
    const crackP = seg(t, wBrutal - 0.08, wBrutal + 0.18, whipSlash);
    if (crackP > 0.01) {
      const bolt = (pts, lw) => {
        ctx.strokeStyle = P.crimson;
        ctx.lineWidth = lw;
        ctx.beginPath();
        const maxSeg = crackP * (pts.length - 1);
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          if (i <= maxSeg) ctx.lineTo(pts[i][0], pts[i][1]);
          else if (i - 1 < maxSeg) {
            const u = maxSeg - (i - 1);
            ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u));
          }
        }
        ctx.stroke();
      };
      // Left primary bolt + sharp micro-forks
      bolt([[760, 626], [712, 610], [670, 646], [592, 608], [520, 654], [430, 622], [312, 668], [160, 624], [24, 650]], 11);
      bolt([[670, 646], [634, 692], [588, 704]], 5);
      bolt([[520, 654], [488, 606], [448, 590]], 4.5);
      // Right primary bolt + sharp micro-forks
      bolt([[1160, 626], [1218, 642], [1268, 598], [1346, 644], [1422, 592], [1518, 636], [1642, 588], [1768, 628], [1896, 602]], 11);
      bolt([[1268, 598], [1302, 548], [1348, 534]], 5);
      bolt([[1422, 592], [1458, 648], [1496, 668]], 4.5);

      // Solid tilted -3 deg BRUTAL. slab slamming dead center!
      const slabP = seg(t, wBrutal - 0.05, wBrutal + 0.16, snapOut);
      ctx.save();
      ctx.translate(CX, 630);
      ctx.rotate(-0.055);
      const sc = lerp(1.32, 1.0, slabP);
      ctx.scale(sc, sc);
      ctx.fillStyle = P.crimson;
      ctx.fillRect(-218, -72, 436, 144);
      cLabel(ctx, 'BRUTAL.', 0, 8, '900 132px "Barlow Condensed", sans-serif', P.paper, { maxW: 396 });
      ctx.restore();
    }
    ctx.restore();
  }

  function paintEndlessVariables(ctx, t) {
    // S08 · INK / CORTISOL CRIMSON — 3 heavy slabs drop on t^2 gravity crushing 0% START downward!
    const s1 = seg(t, wVar - 0.36, wVar + 0.04, easeInQuad);
    const s2 = seg(t, wTool - 0.36, wTool + 0.04, easeInQuad);
    const s3 = seg(t, wExcuse - 0.36, wExcuse + 0.04, easeInQuad);
    const crush = (s1 + s2 + s3) / 3;
    const [j1x, j1y] = shakeOffset(t, wVar + 0.02, 4, 0.12);
    const [j2x, j2y] = shakeOffset(t, wTool + 0.02, 5, 0.14);
    const [j3x, j3y] = shakeOffset(t, wExcuse + 0.02, 6, 0.16);
    ctx.save();
    ctx.translate(j1x + j2x + j3x, j1y + j2y + j3y);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P3_S08_EndlessVariables', dur: DUR, extra: { crush }, vignette: 0.24 });

    cLabel(ctx, 'A SHARP BRAIN INVENTS:', CX, 198, '700 20px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });

    // Razor-straight horizontal stacked Crimson bars matching Sheet 01 S08 (no tilt, no white border!):
    // [+1 VARIABLE] / [+1 TOOL] / [+1 EXCUSE TO WAIT] ↓ [0% / START]
    const slabH = 84;
    const stackTop = 310;
    const slabs = [
      { txt: '[+1 VARIABLE]', p: s1, y: stackTop + 42, w: 380 },
      { txt: '[+1 TOOL]', p: s2, y: stackTop + 144, w: 280 },
      { txt: '[+1 EXCUSE TO WAIT]', p: s3, y: stackTop + 246, w: 468 },
    ];
    slabs.forEach((sl) => {
      if (sl.p <= 0.01) return;
      const yy = lerp(sl.y - 160, sl.y, sl.p);
      ctx.save();
      ctx.translate(CX, yy);
      ctx.fillStyle = P.crimson;
      ctx.fillRect(-sl.w * 0.5, -slabH * 0.5, sl.w, slabH);
      cLabel(ctx, sl.txt, 0, 4, '900 46px "Barlow Condensed", sans-serif', P.paper, { maxW: sl.w - 28 });
      ctx.restore();
    });

    // Crisp downward ↓ arrow directly compressing into [0% / START]
    const arrP = Math.max(0.15, crush);
    const stemTop = stackTop + 306;
    const stemEnd = stemTop + 44 * arrP;
    ctx.save();
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(CX, stemTop);
    ctx.lineTo(CX, stemEnd);
    ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.moveTo(CX - 14, stemEnd - 4);
    ctx.lineTo(CX + 14, stemEnd - 4);
    ctx.lineTo(CX, stemEnd + 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Bottom floor rule + razor-straight [0% / START] Crimson block
    const startH = lerp(128, 86, crush);
    const [ssx, ssy] = impactSquash(t, wExcuse + 0.02, { ampX: 0.06, squashDur: 0.08, settleDur: 0.18 });
    ctx.save();
    ctx.translate(CX, 792 - startH * 0.5);
    ctx.scale(ssx, ssy);
    ctx.fillStyle = P.crimson;
    ctx.fillRect(-200, -startH * 0.5, 400, startH);
    cLabel(ctx, '[0% / START]', 0, 3, '900 52px "Barlow Condensed", sans-serif', P.paper, { maxW: 368 });
    ctx.restore();
    ctx.restore();
  }

  function paintTwelveHammers(ctx, t) {
    // S09 · PAPER / CORTISOL CRIMSON — BRIDGE SHORT #2 CUT POINT!
    // Beat A: sticker peel RESPONSIBILITY -> RESEARCH; Beat B: 3 weeks, 12 hammers vs dashed UNBUILT TABLE.
    // Bottom zone y: 780..1030 intentionally unobstructed for long-form captions OR Short #2 ↓ Related Video arrow!
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P3_S09_TwelveHammers', dur: DUR, vignette: 0.10 });
    const beatBP = seg(t, wWeeks - 0.85, wWeeks - 0.45, snapOut);

    if (beatBP < 0.99) {
      // Beat A: Sticker tag peel exposing RESEARCH beneath
      ctx.save();
      ctx.globalAlpha = 1 - beatBP;
      ctx.fillStyle = P.crimson;
      ctx.fillRect(CX - 224, 412, 448, 128);
      cLabel(ctx, 'RESEARCH', CX, 478, '900 78px "Barlow Condensed", sans-serif', P.paper, { maxW: 410 });
      // Peeling top sticker RESPONSIBILITY
      const peelP = seg(t, wResp - 0.12, wResp + 0.72, easeInOutCubic);
      ctx.save();
      ctx.translate(CX, 476 - peelP * 240);
      ctx.rotate(-peelP * 0.18);
      ctx.fillStyle = P.ink;
      ctx.fillRect(-228, -66, 456, 132);
      rectStroke(ctx, -228, -66, 456, 132, 3, P.crimson);
      cLabel(ctx, 'RESPONSIBILITY', 0, 4, '900 66px "Barlow Condensed", sans-serif', P.paper, { maxW: 420 });
      ctx.restore();
      cLabel(ctx, 'COSTUME OF:', CX, 372, '700 18px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 320 });
      ctx.restore();
    }

    if (beatBP > 0.01) {
      ctx.save();
      ctx.globalAlpha = beatBP;
      const wk = t < wWeeks - 0.15 ? 1 : t < wHammer - 0.3 ? 2 : 3;
      const pulse = wk === 3 ? 0.86 + 0.14 * Math.sin(t * 6.28) : 1;
      ctx.save();
      ctx.globalAlpha = beatBP * pulse;
      cLabel(ctx, `WEEK 0${wk}  ·  STILL PICKING`, CX, 198, '700 22px "Spline Sans Mono", monospace', P.crimson, { maxW: 480 });
      ctx.restore();

      // 3x4 grid of 12 identical flat hammers (y: 266..522, strictly inside 480px width!)
      const cols = 4;
      const rows = 3;
      const hx0 = CX - 168;
      const hy0 = 286;
      const dx = 112;
      const dy = 96;
      const hopIdx = Math.floor(t * 4.5) % 4;
      const hopTargets = [2, 7, 10, 4];
      const activeIdx = hopTargets[hopIdx];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const hp = seg(t, wWeeks - 0.55 + i * 0.045, wWeeks - 0.32 + i * 0.045, snapOut);
          if (hp <= 0.01) continue;
          drawFlatHammer(ctx, hx0 + c * dx, hy0 + r * dy, hp * 1.05, { selected: i === activeIdx });
        }
      }
      // Obsessive Ink cursor darting softly across hammers (keeps Bridge #2 hold alive!)
      const tx = hx0 + (activeIdx % cols) * dx + 18;
      const ty = hy0 + Math.floor(activeIdx / cols) * dy + 6;
      drawCursorArrow(ctx, tx, ty, 0.72, P.paper, P.ink, -0.25);

      // Stark empty dashed UNBUILT TABLE outline + bold crimson downward ↓ arrow (Sheet 01 S09!)
      cLabel(ctx, 'UNBUILT TABLE  ·  0% DONE', CX, 596, '700 18px "Spline Sans Mono", monospace', P.ink, { maxW: 460 });
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4.5;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(CX - 196, 624, 392, 24);
      ctx.strokeRect(CX - 170, 648, 22, 96);
      ctx.strokeRect(CX + 148, 648, 22, 96);
      ctx.setLineDash([]);
      // Bold downward crimson ↓ arrow pointing directly into empty unbuilt table gap
      ctx.strokeStyle = P.crimson;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(CX, 662); ctx.lineTo(CX, 720);
      ctx.stroke();
      ctx.fillStyle = P.crimson;
      ctx.beginPath();
      ctx.moveTo(CX - 18, 710); ctx.lineTo(CX + 18, 710); ctx.lineTo(CX, 738); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function paintThirtySeconds(ctx, t) {
    // S10 · INK / NEURAL VIOLET — Circular 00:30 loop breaks open straight into arrow!
    const breakP = seg(t, wBreaks - 0.14, wLoop + 0.18, snapOut);
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S10_ThirtySeconds', dur: DUR, extra: { calm: breakP }, vignette: 0.22 });

    ctx.save();
    ctx.translate(CX, 392);
    // Stopwatch crown button
    ctx.fillStyle = P.violet;
    ctx.fillRect(-16, -150, 32, 18);
    ctx.fillRect(-28, -162, 56, 14);
    // Thicker chunky Violet stopwatch ring breaking rightward into bold flat arrow (Sheet 02 S10!)
    const r = 116;
    const openGap = lerp(0.06, 0.85, breakP);
    ctx.strokeStyle = P.violet;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.5 + openGap, Math.PI * 2.5 - openGap, false);
    ctx.stroke();

    if (breakP > 0.08) {
      const arrowLen = lerp(0, 168, breakP);
      ctx.fillStyle = P.violet;
      ctx.fillRect(-58, r - 12, arrowLen + 32, 20);
      const ax = -26 + arrowLen;
      ctx.beginPath();
      ctx.moveTo(ax + 30, r - 2);
      ctx.lineTo(ax - 10, r - 26);
      ctx.lineTo(ax - 10, r + 22);
      ctx.closePath();
      ctx.fill();
    }
    const secDisp = t < wLoop ? `${String(Math.floor(lerp(0, 30, seg(t, tS10, wBreaks)))).padStart(2, '0')}` : '30';
    cLabel(ctx, `00:${secDisp}`, 0, 4, '900 72px "Spline Sans Mono", monospace', P.paper, { maxW: 210 });
    ctx.restore();

    drawKineticWord(ctx, '30 SECONDS', CX, 636, seg(t, tS10 + 0.06, wThirty12 + 0.34), {
      size: 112, color: P.violet, fromY: 44, maxW: 500,
    });
    drawKineticWord(ctx, 'BREAKS THE LOOP.', CX, 744, seg(t, wBreaks - 0.14, wLoop + 0.18), {
      size: 92, color: P.paper, fromY: 50, maxW: 520,
    });
  }

  function paintStopAskingBest(ctx, t) {
    // S11 · PAPER / CORTISOL CRIMSON — Strike-through rejection (-14 deg whip slash + shake)
    const [sx, sy] = shakeOffset(t, wBest13, 6, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P3_S11_StopAskingBest', dur: DUR, vignette: 0.10 });

    cLabel(ctx, 'STOP ASKING:', CX, 384, '700 28px "Spline Sans Mono", monospace', P.mutedLight, { alpha: seg(t, tS11 + 0.02, wStop + 0.2) });
    drawKineticWord(ctx, '“WHICH OPTION', CX, 492, seg(t, tS11 + 0.14, wBest13 - 0.24), {
      size: 98, color: P.ink, fromX: -72, fromY: 0, maxW: 510,
    });
    drawKineticWord(ctx, 'IS BEST?”', CX, 608, seg(t, tS11 + 0.26, wBest13 - 0.08), {
      size: 108, color: P.ink, fromX: 72, fromY: 0, maxW: 500,
    });
    const sp = seg(t, wBest13 - 0.10, wBest13 + 0.18, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 200, 745, 1720, 355, sp, { color: P.crimson, lw: 16, fullBleed: true });
    }
    ctx.restore();
  }

  function paintStartAskingBar(ctx, t) {
    // S12 · INK / NEURAL VIOLET — Horizontal clearance bar highlight lock (strictly <= 525px!)
    const lock = seg(t, wClears - 0.12, wBar + 0.18, snapOut);
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S12_StartAskingBar', dur: DUR, extra: { lock }, vignette: 0.22 });

    cLabel(ctx, 'START ASKING:', CX, 384, '700 28px "Spline Sans Mono", monospace', P.violet, { alpha: seg(t, tS12 + 0.02, wStart + 0.22) });
    drawKineticWord(ctx, '“WHICH OPTION', CX, 492, seg(t, tS12 + 0.12, wClears - 0.20), {
      size: 98, color: P.paper, fromX: -72, fromY: 0, maxW: 510,
    });
    drawKineticWord(ctx, 'CLEARS MY BAR?”', CX, 616, seg(t, wClears - 0.24, wBar + 0.14), {
      size: 92, color: P.paper, highlight: true, highlightColor: P.violet, highlightFg: P.ink,
      fromY: 44, maxW: 520, padXOverride: 14,
    });
  }

  function paintThreeFilterCap(ctx, t) {
    // S13 · PAPER / DEEP VIOLET — 3 horizontal chisel bars 01/02/03 filtering 8 tabs down to 1 SURVIVOR!
    const b1 = seg(t, wWrite - 0.10, wWrite + 0.22, snapOut);
    const b2 = seg(t, wMust - 0.12, wMust + 0.22, snapOut);
    const b3 = seg(t, wCriteria - 0.12, wCriteria + 0.24, snapOut);
    const rowYs = [362, 502, 642];
    drawAtmosphere(ctx, t, {
      light: true, accent: P.violetDeep, shotId: 'P3_S13_ThreeFilterCap', dur: DUR,
      extra: { barYs: rowYs, barOn: [b1, b2, b3] }, vignette: 0.10,
    });

    cLabel(ctx, '3-FILTER CAP', CX, 206, '900 74px "Barlow Condensed", sans-serif', P.ink, { maxW: 480 });
    cLabel(ctx, t >= wMust - 0.1 ? 'WRITE 3 MUST-HAVE CRITERIA FIRST' : 'SET YOUR BAR BEFORE SEARCHING', CX, 260, '600 15px "Spline Sans Mono", monospace', P.violetDeep, { maxW: 480 });

    // 8 browser tabs across 3 rows (3 + 3 + 2), centered right inside x: 700..1220!
    // Survivor is row 1, col 1 (index 4)!
    const tabs = [
      { r: 0, x: CX - 88, kill: b1 },
      { r: 0, x: CX + 44, kill: b1 },
      { r: 0, x: CX + 176, kill: b1 },
      { r: 1, x: CX - 88, kill: b2 },
      { r: 1, x: CX + 44, kill: 0, survivor: true }, // <- exact survivor!
      { r: 1, x: CX + 176, kill: b2 },
      { r: 2, x: CX - 22, kill: b3 },
      { r: 2, x: CX + 110, kill: b3 },
    ];
    tabs.forEach((tb) => {
      const y = rowYs[tb.r];
      drawBrowserTab(ctx, tb.x, y, 114, 78, {
        bg: tb.survivor && b3 > 0.4 ? P.ink : P.paper,
        border: P.ink,
        dim: tb.kill,
        locked: tb.survivor && b3 > 0.4,
        accent: P.violetDeep,
        barText: '',
      });
      if (tb.survivor && b3 > 0.4) {
        cLabel(ctx, '✓', tb.x, y + 10, '900 36px "Barlow Condensed", sans-serif', P.violet, { maxW: 60 });
      }
    });

    // 3 thicker continuous horizontal Deep Violet chisel filter bars [01], [02], [03] spanning straight across tabs! (Sheet 02 S13)
    const bars = [
      { n: '01', p: b1, y: rowYs[0] },
      { n: '02', p: b2, y: rowYs[1] },
      { n: '03', p: b3, y: rowYs[2] },
    ];
    bars.forEach((b) => {
      if (b.p <= 0.01) return;
      ctx.fillStyle = P.violetDeep;
      const bw = 468 * b.p;
      ctx.fillRect(CX - 220, b.y + 40, bw, 16);
      ctx.fillRect(CX - 252, b.y - 24, 56, 48);
      cLabel(ctx, b.n, CX - 224, b.y + 1, '800 24px "Spline Sans Mono", monospace', P.paper, { maxW: 50 });
    });

    const rem = b3 > 0.5 ? 1 : b2 > 0.5 ? 3 : b1 > 0.5 ? 5 : 8;
    cLabel(ctx, `REMAINING OPTIONS: ${rem}`, CX, 774, '700 20px "Spline Sans Mono", monospace', rem === 1 ? P.violetDeep : P.mutedLight, { maxW: 480 });
  }

  function paintLockThirtyDays(ctx, t) {
    // S14 · INK / NEURAL VIOLET — Survivor scales center with vault padlock; 7 tabs purge outward across 16:9 wings!
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S14_LockThirtyDays', dur: DUR, vignette: 0.22 });

    const lockP = seg(t, wLock - 0.12, wDays + 0.12, snapOut);
    const closeP = seg(t, wClose - 0.22, wTab + 0.28, easeInQuad);

    // 7 dismissed tabs stay clearly visible across BOTH dark 16:9 wings + curved Violet exit arrows! (Sheet 02 S14!)
    const purgeTabs = [
      { ox: CX - 132, oy: 330, tx: 290,  dir: -1, st: 0.00 },
      { ox: CX + 44,  oy: 330, tx: 1620, dir: 1,  st: 0.06 },
      { ox: CX + 176, oy: 495, tx: 1470, dir: 1,  st: 0.12 },
      { ox: CX - 132, oy: 495, tx: 460,  dir: -1, st: 0.18 },
      { ox: CX - 132, oy: 660, tx: 290,  dir: -1, st: 0.24 },
      { ox: CX + 44,  oy: 660, tx: 1620, dir: 1,  st: 0.30 },
      { ox: CX + 176, oy: 660, tx: 1790, dir: 1,  st: 0.36 },
    ];
    purgeTabs.forEach((pt) => {
      const tp = clamp((closeP - pt.st * 0.35) / (1 - pt.st * 0.35));
      const x = lerp(pt.ox, pt.tx, easeOutExpo(tp));
      // Subtle curved Violet exit arrow arching from locked center card outward to each dismissed wing tab!
      if (tp > 0.10) {
        drawCurvedArrow(
          ctx,
          [CX + pt.dir * 224, lerp(470, pt.oy, 0.35)],
          [CX + pt.dir * 320, pt.oy - 26],
          [x - pt.dir * 120, pt.oy + 12],
          [x - pt.dir * 66, pt.oy],
          tp,
          { color: 'rgba(157,141,241,0.68)', lw: 3.5 },
        );
      }
      drawBrowserTab(ctx, x, pt.oy, 128, 86, {
        bg: '#242320',
        border: '#7A766E',
        dim: lerp(0.18, 0.28, tp),
        showX: closeP > 0.02,
      });
    });

    // Hero locked tab dead-center scaling up cleanly from survivor position!
    const hx = lerp(CX + 44, CX, lockP);
    const hy = lerp(502, 470, lockP);
    const hw = lerp(114, 430, lockP);
    const hh = lerp(78, 272, lockP);
    drawBrowserTab(ctx, hx, hy, hw, hh, { bg: P.paper, border: P.paper, locked: false, dim: 0 });
    // Solid Neural Violet footer band LOCKED · 30 DAYS
    if (lockP > 0.35) {
      const fp = invLerp(0.35, 0.85, lockP);
      ctx.fillStyle = P.violet;
      ctx.fillRect(hx - hw * 0.5, hy + hh * 0.5 - 58, hw, 58);
      cLabel(ctx, 'LOCKED  ·  30 DAYS', hx, hy + hh * 0.5 - 28, '900 32px "Barlow Condensed", sans-serif', P.ink, { maxW: hw - 24, alpha: fp });
      // Geometric padlock snapping shut!
      drawPadlock(ctx, hx, hy - 6, lerp(0.6, 1.85, fp), {
        bodyCol: P.violet, shackleCol: P.ink, keyCol: P.ink, shutP: seg(t, wLock + 0.04, wLock + 0.30, snapOut),
      });
    }
    if (closeP > 0.10) {
      cLabel(ctx, 'CLOSE EVERY OTHER TAB', CX, 756, '700 20px "Spline Sans Mono", monospace', P.violet, {
        alpha: seg(t, wClose - 0.05, wTab + 0.05), maxW: 480,
      });
    }
  }

  function paintShippedVsBookmarks(ctx, t) {
    // S15 · PAPER / DEEP VIOLET — Solid GOOD CHOICE SHIPPED TODAY nudges down dashed X'd PERFECT IN BOOKMARKS!
    drawAtmosphere(ctx, t, { light: true, accent: P.violetDeep, shotId: 'P3_S15_ShippedVsBookmarks', dur: DUR, vignette: 0.10 });

    const topP = seg(t, tS15 + 0.06, wShipped + 0.22, snapOut);
    const botP = seg(t, wPerfect - 0.32, wBookmarks + 0.05, snapOut);
    const xP = seg(t, wBookmarks - 0.18, wBookmarks + 0.22, snapOut);

    // Larger lower muted dashed card: PERFECT CHOICE IN BOOKMARKS (Sheet 02 S15!)
    if (botP > 0.01) {
      ctx.save();
      ctx.translate(CX, lerp(584, 656, topP));
      ctx.fillStyle = P.paperShade;
      ctx.fillRect(-248, -94, 496, 188);
      ctx.strokeStyle = P.mutedLight;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(-248, -94, 496, 188);
      ctx.setLineDash([]);
      cLabel(ctx, 'PERFECT CHOICE', 0, -28, '900 58px "Barlow Condensed", sans-serif', P.mutedLight, { maxW: 440 });
      cLabel(ctx, 'ROTTING IN BOOKMARKS', 0, 34, '800 38px "Barlow Condensed", sans-serif', P.mutedLight, { maxW: 440 });

      // Bold overlapping bookmark icon + X strike-out at lower-right corner
      ctx.fillStyle = P.mutedLight;
      ctx.beginPath();
      ctx.moveTo(168, 52); ctx.lineTo(220, 52); ctx.lineTo(220, 120); ctx.lineTo(194, 98); ctx.lineTo(168, 120); ctx.closePath();
      ctx.fill();
      if (xP > 0.01) {
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(154, 44); ctx.lineTo(lerp(154, 234, xP), lerp(44, 124, xP));
        ctx.moveTo(234, 44); ctx.lineTo(lerp(234, 154, xP), lerp(44, 124, xP));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(22,22,20,0.38)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-222, 68); ctx.lineTo(lerp(-222, 222, xP), lerp(68, -68, xP));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Larger upper solid Deep Violet hero card: GOOD CHOICE SHIPPED TODAY
    ctx.save();
    ctx.translate(CX, lerp(260, 386, topP));
    ctx.fillStyle = P.violetDeep;
    ctx.fillRect(-252, -100, 504, 200);
    rectStroke(ctx, -252, -100, 504, 200, 3.5, P.ink);
    cLabel(ctx, 'GOOD CHOICE', 0, -30, '900 66px "Barlow Condensed", sans-serif', P.paper, { maxW: 452 });
    cLabel(ctx, 'SHIPPED TODAY  »', 0, 36, '800 50px "Barlow Condensed", sans-serif', P.paper, { maxW: 452 });
    ctx.restore();
  }

  function paintLockedAndReal(ctx, t) {
    // S16 · INK / NEURAL VIOLET — Calm "false summit" schematic (sets up the S17 twist!)
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P3_S16_LockedAndReal', dur: DUR, vignette: 0.22 });

    // Scaled-up authoritative locked tab, CHOICE: LOCKED pill, & DAY 01 -> DAY 30 bar! (Sheet 02 S16)
    drawBrowserTab(ctx, CX, 314, 220, 136, { bg: P.violet, border: P.paper, locked: true, accent: P.paper });
    drawPadlock(ctx, CX, 326, 1.12, { bodyCol: P.ink, shackleCol: P.ink, keyCol: P.violet, shutP: 1 });

    // CHOICE: LOCKED pill
    const lp = seg(t, tS16 + 0.08, wLocked19 + 0.14, snapOut);
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 196, 434, 392, 66);
    cLabel(ctx, 'CHOICE: LOCKED', CX, 469, '900 40px "Barlow Condensed", sans-serif', P.ink, { maxW: 360, alpha: lp });

    // Vertical plumb line down into timeline bar
    ctx.fillStyle = P.violet;
    ctx.fillRect(CX - 3.5, 500, 7, 114 * seg(t, wLocked19, wTimeline));

    // Horizontal DAY 01 -> DAY 30 · REAL timeline bar
    const barP = seg(t, wTimeline - 0.18, wReal + 0.18, easeInOutCubic);
    const tx = CX - 235;
    ctx.fillStyle = P.ruleDark;
    ctx.fillRect(tx, 622, 470, 18);
    ctx.fillStyle = P.violet;
    ctx.fillRect(tx, 622, 470 * barP, 18);
    ctx.beginPath(); ctx.arc(tx + 470 * barP, 631, 14, 0, Math.PI * 2); ctx.fill();
    cLabel(ctx, 'DAY 01', tx, 680, '700 22px "Spline Sans Mono", monospace', P.paper, { align: 'left', maxW: 130 });
    cLabel(ctx, 'DAY 30 · REAL', tx + 470, 680, '700 22px "Spline Sans Mono", monospace', P.violet, { align: 'right', maxW: 240 });
  }

  function paintSkipAtNinePM(ctx, t) {
    // S17 · PAPER / DEEP VIOLET — Stark tonal whiplash! 8:59 -> 9:00 PM + stalled idle tab (zero Orange yet!)
    drawAtmosphere(ctx, t, { light: true, accent: P.violetDeep, shotId: 'P3_S17_SkipAtNinePM', dur: DUR, vignette: 0.08 });

    const clockStr = t < tS17 + 0.18 ? '8:59 PM' : '9:00 PM';
    cLabel(ctx, clockStr, CX, 310, '900 108px "Spline Sans Mono", monospace', P.ink, { maxW: 510 });
    drawKineticWord(ctx, 'WHY STILL', CX, 468, seg(t, tS17 + 0.20, wSkip + 0.16), {
      size: 102, color: P.ink, fromY: 36, maxW: 480,
    });
    drawKineticWord(ctx, 'SKIP WORK?', CX, 578, seg(t, wSkip - 0.04, wNine + 0.10), {
      size: 108, color: P.ink, fromY: 42, maxW: 480,
    });

    // Larger stalled locked Deep Violet tab sitting dead-still below! (Sheet 02 S17)
    drawBrowserTab(ctx, CX, 756, 224, 134, { bg: P.violet, border: P.ink, locked: false, accent: P.violetDeep });
    drawPadlock(ctx, CX, 770, 1.08, { bodyCol: P.ink, shackleCol: P.ink, keyCol: P.violet, shutP: 1 });
  }

  function paintWallRehook20s(ctx, t) {
    // S18 · INK / SIGNAL ORANGE (#F0784A) — ONLY PANEL WITH SIGNAL ORANGE!
    // Continuous geometric morph: S17's small Violet tab squeezes laterally & stretches vertically into bisecting vertical wall!
    const morphP = seg(t, tS18, tS18 + 0.48, easeInOutCubic);
    const railP = seg(t, wBlocker, DUR - 0.4, easeInOutCubic);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P3_S18_WallRehook20s', dur: DUR, extra: { railP }, vignette: 0.24 });

    // Morphing tab -> razor-sharp Signal Orange vertical wall slice bisecting center corridor!
    const wallW = lerp(178, 34, morphP);
    const wallH = lerp(108, 560, morphP);
    const wallY = lerp(756, 486, morphP);
    const wallCol = morphP < 0.25 ? P.violet : P.signal;
    ctx.fillStyle = wallCol;
    ctx.fillRect(CX - wallW * 0.5, wallY - wallH * 0.5, wallW, wallH);

    // Left of wall: tiny flat Paper couch silhouette + "9:00 PM →"
    const sideP = seg(t, tS18 + 0.30, wHead + 0.15, snapOut);
    if (sideP > 0.01) {
      cLabel(ctx, '9:00 PM →', CX - 140, 486, '700 32px "Spline Sans Mono", monospace', P.paper, { maxW: 190, alpha: sideP });
      drawCouchFlat(ctx, CX - 140, 622, 1.0, P.paper);
      // Right of wall: monumental 00:20 timer in Signal Orange!
      cLabel(ctx, '00:20', CX + 146, 492, '900 108px "Barlow Condensed", sans-serif', P.signal, { maxW: 210, alpha: sideP });
      cLabel(ctx, 'FRICTION', CX + 146, 564, '700 15px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 180, alpha: sideP });
    }

    // Bottom handoff rail (sits cleanly BELOW Line 21 caption at y=892!)
    const nextP = seg(t, wHead - 0.35, wHead + 0.25, snapOut);
    cLabel(ctx, 'NEXT: CH. 04  ·  THE 20-SECOND WALL', CX, 968, '700 20px "Spline Sans Mono", monospace', P.signal, {
      maxW: 520, alpha: nextP,
    });
  }

  // ---------------- 18-SHOT TIMELINE ----------------
  const shots = [
    {
      id: 'P3_S01_Keycap03', at: 0, end: tS02, layout: 'centered-card', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Toll three: The Best-Option Freeze.',
      note: 'Spoken Toll Three title card (3.24s): Paper stage, Ink keycap 03 w/ Deep Violet rim + 3-line stacked title.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintKeycap03(ctxOf(), t),
    },
    {
      id: 'P3_S02_DecisionTree', at: tS02, end: tS03, layout: 'network', bg: P.ink,
      note: 'Top-to-bottom 1->2->4->8->16 tree compressed inside 530px; Violet cursor traps oscillating at bottom leaves.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.055 } },
      draw: ({ t }) => paintDecisionTree(ctxOf(), t),
    },
    {
      id: 'P3_S03A_StudyPortraits', at: tS03, end: tS03B, layout: 'timeline', bg: P.paper,
      note: 'Iyengar (Columbia) + honest R.E.W. plate + Schwartz (Swarthmore) 2006 archival portrait card.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintStudyPortraits(ctxOf(), t),
    },
    {
      id: 'P3_S03B_JobHuntSplit', at: tS03B, end: tS04, layout: 'split', bg: P.paper,
      note: 'Sliding curved Blue arrow descends from portrait card into ALL OFFERS vs GOOD ENOUGH job-hunt split.',
      cam: { from: { zoom: 1.02, y: -12 }, to: { zoom: 1.055, y: 12 } },
      draw: ({ t }) => paintStudyPortraits(ctxOf(), t),
    },
    {
      id: 'P3_S04_HeresTheCatch', at: tS04, end: tS05, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: "Here's the catch.",
      note: 'Hard Paper->Ink polarity slam + clamping Clinical Blue calipers around CATCH.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintHeresTheCatch(ctxOf(), t),
    },
    {
      id: 'P3_S05A_SalaryDial', at: tS05, end: tS05B, layout: 'centered-card', bg: P.paper,
      note: 'Horizontal caliper wipe -> Clinical Blue SALARY dial sweeps cleanly 0% -> ~+20%.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS05, tS05 + 0.24, (u) => u);
        if (wp < 1) paintHeresTheCatch(ctx, t);
        drawCaliperWipe(ctx, wp, () => paintOpposingDials(ctx, t), { barColor: P.blueDeep });
      },
    },
    {
      id: 'P3_S05B_CostDial', at: tS05B, end: tS06, layout: 'asymmetric', bg: P.paper,
      note: 'Intentional Blue->Crimson pivot: mid divider slices, SATISFACTION ↓ plunges + WORSE/STRESSED/REGRET.',
      cam: { from: { zoom: 1.02, y: -8 }, to: { zoom: 1.06, y: 14 } },
      draw: ({ t }) => paintOpposingDials(ctxOf(), t),
    },
    {
      id: 'P3_S06_MaxVsSat', at: tS06, end: tS07, layout: 'grid', bg: P.ink,
      note: 'Vertically stacked taxonomy cards inside 460px corridor: Violet MAXIMIZERS labyrinth over Paper SATISFICERS checkmark.',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintMaxVsSat(ctxOf(), t),
    },
    {
      id: 'P3_S07_IntelBrutal', at: tS07, end: tS08, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'And intelligence makes this brutal.',
      note: 'Angled fracture wipe -> jagged full-bleed Crimson fault line + tilted BRUTAL. slab + camera shake.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS07, tS07 + 0.18, (u) => u);
        if (wp < 1) paintMaxVsSat(ctx, t);
        drawDiagonalWipe(ctx, wp, () => paintIntelBrutal(ctx, t), { accent: P.crimson, angle: 320, reverse: true });
      },
    },
    {
      id: 'P3_S08_EndlessVariables', at: tS08, end: tS09, layout: 'asymmetric', bg: P.ink,
      note: '3 heavy Crimson slabs drop on t^2 gravity physically crushing 0% START downward.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintEndlessVariables(ctxOf(), t),
    },
    {
      id: 'P3_S09_TwelveHammers', at: tS09, end: tS10, layout: 'establishing', bg: P.paper,
      note: 'BRIDGE SHORT #2 CUT POINT: sticker peel RESPONSIBILITY->RESEARCH + WEEK 01-03, 12 identical hammers vs dashed UNBUILT TABLE.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS09, tS09 + 0.26, (u) => u);
        if (wp < 1) paintEndlessVariables(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintTwelveHammers(ctx, t), { barColor: P.crimson, upward: true });
      },
    },
    {
      id: 'P3_S10_ThirtySeconds', at: tS10, end: tS11, layout: 'centered-card', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Thirty seconds breaks the loop.',
      note: 'Circular iris reset wipe -> Neural Violet 00:30 stopwatch loop snaps open into forward arrow.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS10, tS10 + 0.28, (u) => u);
        if (wp < 1) paintTwelveHammers(ctx, t);
        drawCircleMaskReveal(ctx, CX, 480, wp, () => paintThirtySeconds(ctx, t), { maxR: 1240, ringColor: P.violet, ringW: 14 });
      },
    },
    {
      id: 'P3_S11_StopAskingBest', at: tS11, end: tS12, layout: 'editorial', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Stop asking, Which option is best?',
      note: 'Hard Ink->Paper polarity snap + full-bleed -14 deg Crimson strike-through slash.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintStopAskingBest(ctxOf(), t),
    },
    {
      id: 'P3_S12_StartAskingBar', at: tS12, end: tS13, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Start asking, Which option clears my bar?',
      note: 'Upward shutter wipe -> Neural Violet chisel highlight behind CLEARS MY BAR?.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS12, tS12 + 0.22, (u) => u);
        if (wp < 1) paintStopAskingBest(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintStartAskingBar(ctx, t), { barColor: P.violet, upward: true });
      },
    },
    {
      id: 'P3_S13_ThreeFilterCap', at: tS13, end: tS14, layout: 'grid', bg: P.paper,
      note: 'Bar-edge horizontal wipe -> 3 Deep Violet chisel bars (01/02/03) filtering 8 browser tabs down to 1 survivor.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS13, tS13 + 0.24, (u) => u);
        if (wp < 1) paintStartAskingBar(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintThreeFilterCap(ctx, t), { barColor: P.violetDeep, fromLeft: true });
      },
    },
    {
      id: 'P3_S14_LockThirtyDays', at: tS14, end: tS15, layout: 'mirror', bg: P.ink,
      note: 'Match-cut Paper->Ink flip: survivor scales center w/ LOCKED 30 DAYS padlock; 7 tabs fly outward across 16:9 wings.',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintLockThirtyDays(ctxOf(), t),
    },
    {
      id: 'P3_S15_ShippedVsBookmarks', at: tS15, end: tS16, layout: 'split', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'A good choice shipped today beats a perfect choice rotting in bookmarks.',
      note: 'Tab-edge push downward -> Deep Violet GOOD CHOICE SHIPPED TODAY defeats dashed X\'d PERFECT IN BOOKMARKS.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS15, tS15 + 0.24, (u) => u);
        if (wp < 1) paintLockThirtyDays(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintShippedVsBookmarks(ctx, t), { barColor: P.violetDeep, upward: false });
      },
    },
    {
      id: 'P3_S16_LockedAndReal', at: tS16, end: tS17, layout: 'timeline', bg: P.ink,
      note: 'Calm false-summit schematic: CHOICE: LOCKED above DAY 01 -> DAY 30 · REAL.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintLockedAndReal(ctxOf(), t),
    },
    {
      id: 'P3_S17_SkipAtNinePM', at: tS17, end: tS18, layout: 'centered-card', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'So why do you still skip work at nine PM?',
      note: 'Stark Ink->Paper jolt: 8:59->9:00 PM, WHY STILL SKIP WORK?, idle Deep Violet tab below (zero Orange yet).',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintSkipAtNinePM(ctxOf(), t),
    },
    {
      id: 'P3_S18_WallRehook20s', at: tS18, end: DUR, layout: 'asymmetric', bg: P.ink,
      note: 'ONLY Signal Orange panel: Violet tab morphs into bisecting #F0784A vertical wall slice, 9:00 PM -> 00:20, NEXT: CH.04.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => paintWallRehook20s(ctxOf(), t),
    },
  ];

  let activeCtx = null;
  const ctxOf = () => activeCtx;
  for (const s of shots) {
    const fn = s.draw;
    s.draw = (env) => {
      activeCtx = env.stage.overlayCtx;
      fn(env);
    };
  }

  // Targeted J-cut Type-2 SFX via earshot 1.0.0 (zero comedy SFX)
  const cues = [
    { t: 0.14, type: 'switch_toggle', gain: 0.72 },
    { t: 0.30, type: 'type_mech', gain: 0.68 },
    { t: tS02 - 0.04, type: 'cursor_click', gain: 0.60 },
    { t: tS02 + 0.22, type: 'tick_clock', gain: 0.44 },
    { t: tS02 + 0.52, type: 'tick_clock', gain: 0.46 },
    { t: tS02 + 0.84, type: 'tick_clock', gain: 0.48 },
    { t: tS02 + 1.18, type: 'data_ping', gain: 0.52 },
    { t: tS03 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wSheena - 0.10, type: 'shutter_snap', gain: 0.56 },
    { t: wRachael - 0.08, type: 'shutter_snap', gain: 0.56 },
    { t: wBarry - 0.08, type: 'shutter_snap', gain: 0.56 },
    { t: wJobHunt - 0.15, type: 'whoosh_tight', gain: 0.58 },
    { t: tS04 - 0.07, type: 'sub_drop', gain: 0.74 },
    { t: wCatch - 0.04, type: 'metal_latch', gain: 0.70 },
    { t: tS05 - 0.06, type: 'whoosh_tight', gain: 0.62 },
    { t: wTwenty - 0.04, type: 'data_ping', gain: 0.62 },
    { t: wUntil - 0.08, type: 'riser_short', gain: 0.64 },
    { t: wCost - 0.04, type: 'hit_verdict', gain: 0.74 },
    { t: wWorse - 0.06, type: 'slam_stamp', gain: 0.62 },
    { t: wStressed - 0.06, type: 'slam_stamp', gain: 0.64 },
    { t: wRegret - 0.06, type: 'slam_stamp', gain: 0.68 },
    { t: tS06 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wMax - 0.04, type: 'cursor_click', gain: 0.58 },
    { t: wSat - 0.12, type: 'metal_latch', gain: 0.68 },
    { t: tS07 - 0.07, type: 'strike_slash', gain: 0.74 },
    { t: wBrutal - 0.05, type: 'hit_verdict', gain: 0.78 },
    { t: tS08 - 0.05, type: 'sub_drop', gain: 0.64 },
    { t: wVar - 0.04, type: 'thump_editorial', gain: 0.66 },
    { t: wTool - 0.04, type: 'thump_editorial', gain: 0.70 },
    { t: wExcuse - 0.04, type: 'hit_verdict', gain: 0.74 },
    { t: tS09 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wResp - 0.06, type: 'whoosh_tight', gain: 0.58 },
    { t: wWeeks - 0.25, type: 'tick_clock', gain: 0.52 },
    { t: wHammer - 0.04, type: 'type_mech', gain: 0.58 },
    { t: wTable - 0.05, type: 'thump_editorial', gain: 0.64 },
    { t: tS10 - 0.07, type: 'switch_toggle', gain: 0.70 },
    { t: wBreaks - 0.04, type: 'metal_latch', gain: 0.68 },
    { t: tS11 - 0.06, type: 'sub_drop', gain: 0.70 },
    { t: wBest13 - 0.08, type: 'strike_slash', gain: 0.72 },
    { t: tS12 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wClears - 0.06, type: 'glass_chime', gain: 0.62 },
    { t: tS13 - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: wWrite - 0.06, type: 'metal_latch', gain: 0.64 },
    { t: wMust - 0.06, type: 'metal_latch', gain: 0.66 },
    { t: wCriteria - 0.06, type: 'metal_latch', gain: 0.68 },
    { t: tS14 - 0.06, type: 'slam_stamp', gain: 0.72 },
    { t: wClose - 0.04, type: 'whoosh_tight', gain: 0.64 },
    { t: wClose + 0.14, type: 'cursor_click', gain: 0.50 },
    { t: wClose + 0.28, type: 'cursor_click', gain: 0.50 },
    { t: tS15 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wShipped - 0.04, type: 'thump_editorial', gain: 0.66 },
    { t: wBookmarks - 0.08, type: 'strike_slash', gain: 0.60 },
    { t: tS16 - 0.06, type: 'resolve_tone', gain: 0.62 },
    { t: tS17 - 0.06, type: 'tick_clock', gain: 0.72 },
    { t: tS18 - 0.07, type: 'sub_drop', gain: 0.76 },
    { t: wHead - 0.04, type: 'slam_stamp', gain: 0.70 },
  ];

  // Tightly bounded qualityCues wrapping the exact high-contrast moving hero elements
  const qualityCues = [
    { id: 'p3_s02_tree', at: tS02 + 0.18, by: tS02 + 1.48, bounds: [690, 210, 540, 520] },
    { id: 'p3_s03_portraits', at: wSheena - 0.10, by: wBarry + 0.25, bounds: [700, 270, 520, 260] },
    { id: 'p3_s03_split', at: wJobHunt - 0.12, by: wExhaust + 0.35, bounds: [700, 550, 520, 310] },
    { id: 'p3_s04_catch', at: wCatch - 0.05, by: wCatch + 0.18, bounds: [700, 460, 520, 220] },
    { id: 'p3_s05_salary', at: tS05 + 0.35, by: wTwenty + 0.45, bounds: [720, 250, 480, 240] },
    { id: 'p3_s05_cost', at: wCost - 0.10, by: wRegret + 0.28, bounds: [710, 560, 500, 300] },
    { id: 'p3_s06_maxsat', at: wMax - 0.15, by: wSat + 0.25, bounds: [720, 220, 480, 590] },
    { id: 'p3_s07_brutal', at: wBrutal - 0.06, by: wBrutal + 0.16, bounds: [680, 530, 560, 200] },
    { id: 'p3_s08_slabs', at: wVar - 0.30, by: wExcuse + 0.28, bounds: [710, 320, 500, 500] },
    { id: 'p3_s09_hammers', at: wWeeks - 0.55, by: wHammer + 0.25, bounds: [700, 220, 520, 530] },
    { id: 'p3_s10_loop', at: wBreaks - 0.14, by: wLoop + 0.20, bounds: [700, 260, 520, 500] },
    { id: 'p3_s11_slash', at: wBest13 - 0.10, by: wBest13 + 0.18, bounds: [680, 440, 560, 260] },
    { id: 'p3_s12_bar', at: wClears - 0.22, by: wClears + 0.16, bounds: [680, 540, 560, 160] },
    { id: 'p3_s13_filters', at: wWrite - 0.10, by: wCriteria + 0.28, bounds: [690, 310, 540, 410] },
    { id: 'p3_s14_lock', at: wLock - 0.10, by: wClose + 0.38, bounds: [680, 310, 560, 330] },
    { id: 'p3_s15_shipped', at: wBookmarks - 0.18, by: wBookmarks + 0.20, bounds: [700, 550, 520, 210] },
    { id: 'p3_s16_timeline', at: wTimeline - 0.16, by: wReal + 0.18, bounds: [720, 580, 480, 100] },
    { id: 'p3_s18_wall', at: tS18 + 0.02, by: wHead + 0.24, bounds: [690, 220, 540, 540] },
  ];

  return {
    shots,
    cues,
    qualityCues,
    drawCaption: drawCorridorCaption,
  };
});
