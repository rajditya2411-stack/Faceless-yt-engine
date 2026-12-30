// ECHO Long-Form Video #1 — Part 2: Chapter 2 "The Planning Illusion" (0:00 -> 1:15.31)
// Master slice 89.55s -> 164.86s | 15 alternating Ink/Paper shots | Semantic Sheet 02 Accent System:
//   Clinical Blue (#4A8FE7) -> Planning, 1994 Study, Blueprints, ×1.6 Outside View
//   Cortisol Crimson (#B92B27) -> Reality Shatter (55.5d / 30%), Opera House $102M Overrun, Fake Relief
//   Neural Violet (#9D8DF1) -> Ch. 3 "Best-Option Freeze" Closing Teaser
// Strict 608x1080 center safe corridor (x: 656..1264) for Bridge Short #1 (0:00 -> 50.18s) vertical crop!

import { bootEngine } from '../core/engine.js';
import { loadScreenshotImage } from '../core/screenshot.js';
import {
  P, CORRIDOR, clamp, lerp, invLerp, t12, seg, snapOut, whipSlash, easeOutExpo, easeInQuad, easeInOutCubic,
  springOver, impactSquash, shakeOffset, drawAtmosphere, drawWhipSlash,
  drawKineticWord, drawMotionBlurText, drawCircleMaskReveal, drawDiagonalWipe, drawPullDownReveal,
  drawCursorArrow, drawCorridorCaption,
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

function drawKeycap02(ctx, x, y, size, pressAmt = 0, accent = P.blue) {
  ctx.save();
  const s = size;
  const hs = s * 0.5;
  const depth = lerp(22, 6, clamp(pressAmt));
  const dy = lerp(0, 14, clamp(pressAmt));
  // Extruded bevel skirt on dark Ink stage (Paper keycap face!)
  ctx.fillStyle = '#070706';
  ctx.fillRect(x - hs - 6, y - hs + dy + 14, s + 12, s + Math.max(0, depth - dy));
  ctx.fillStyle = accent;
  ctx.fillRect(x - hs, y - hs + Math.max(dy, depth) + s - 4, s, 8);
  // Crisp Paper face
  ctx.fillStyle = P.paper;
  ctx.fillRect(x - hs, y - hs + dy, s, s);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(x - hs + 10, y - hs + dy + 10, s - 20, s - 20);
  // Corner Clinical Blue indicator LED
  ctx.fillStyle = accent;
  ctx.fillRect(x + hs - 34, y - hs + dy + 22, 12, 12);
  ctx.font = `900 ${Math.round(s * 0.50)}px "Barlow Condensed", sans-serif`;
  ctx.fillStyle = P.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('02', x, y + dy + 6);
  ctx.restore();
}

function drawPortraitMini(ctx, img, x, y, size, lastName, firstName, affil, {
  enterP = 1, highlight = 0, accent = P.blue,
} = {}) {
  const ep = clamp(enterP);
  if (ep <= 0.01) return;
  const footerH = 56;
  const totalH = size + footerH;
  const hw = size * 0.5;
  const hh = totalH * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(1, ep * 3.5);
  const sc = lerp(0.86, 1.0, snapOut(ep));
  ctx.scale(sc, sc);

  // Hard editorial shadow
  ctx.fillStyle = highlight > 0.2 ? accent : P.ink;
  ctx.fillRect(-hw + 6, -hh + 6, size, totalH);
  ctx.fillStyle = P.paper;
  ctx.fillRect(-hw, -hh, size, totalH);

  // Square portrait photo
  ctx.save();
  ctx.beginPath(); ctx.rect(-hw, -hh, size, size); ctx.clip();
  if (img && (img.naturalWidth > 0 || img.width > 0)) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const s = Math.max(size / iw, size / ih);
    const dw = iw * s;
    const dh = ih * s;
    ctx.drawImage(img, -dw * 0.5, -hh + (size - dh) * 0.20, dw, dh);
  } else {
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-hw, -hh, size, size);
  }
  ctx.restore();

  // Name strip below portrait
  const active = highlight > 0.35;
  ctx.fillStyle = active ? accent : P.ink;
  ctx.fillRect(-hw, -hh + size, size, footerH);
  cLabel(ctx, `${firstName}`, 0, -hh + size + 16, '600 13px "Spline Sans Mono", monospace', active ? P.ink : P.mutedDark, { maxW: size - 10 });
  cLabel(ctx, `${lastName}`, 0, -hh + size + 36, '900 24px "Barlow Condensed", sans-serif', active ? P.ink : P.paper, { maxW: size - 10 });

  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-hw, -hh, size, totalH);
  if (active) {
    ctx.fillStyle = P.ink;
    ctx.fillRect(hw - 16, -hh + 7, 9, 9);
  }
  ctx.restore();

  // Subtle affiliation tag below footer (stays crisp on Paper)
  if (ep > 0.6) {
    cLabel(ctx, affil, x, y + hh + 20, '500 12px "Spline Sans Mono", monospace', P.mutedLight, { maxW: size + 8, alpha: ep });
  }
}

function drawCurvedArrow(ctx, p0, p1, p2, p3, progress, { color = P.blue, lw = 6 } = {}) {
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
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= maxS; i++) {
    const [px, py] = sample(i / steps);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const uTip = maxS / steps;
  const tip = sample(uTip);
  const prev = sample(Math.max(0, uTip - 0.05));
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  ctx.translate(tip[0], tip[1]);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-13, -11); ctx.lineTo(-8, 0); ctx.lineTo(-13, 11); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRubberStamp(ctx, x, y, text, scale = 1, angle = -0.12, { color = P.crimson, bg = 'rgba(244,241,234,0.92)', alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 40px "Barlow Condensed", sans-serif';
  const tw = Math.min(300, ctx.measureText(text).width);
  const w = tw + 36;
  const h = 62;
  ctx.fillStyle = bg;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
  ctx.lineWidth = 2;
  ctx.strokeRect(-w * 0.5 + 6, -h * 0.5 + 6, w - 12, h - 12);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2, tw + 8);
  ctx.restore();
}

function drawShards(ctx, cx, cy, dt, { count = 12, accent = P.crimsonHot, alt = P.paper } = {}) {
  if (dt <= 0 || dt > 1.0) return;
  const fade = 1 - seg(dt, 0.45, 0.95, (u) => u);
  if (fade <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = fade;
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.5 + ((i - count * 0.5) / count) * Math.PI * 1.45;
    const spd = 220 + ((i * 83) % 240);
    const sx = cx + Math.cos(ang) * spd * dt;
    const sy = cy + Math.sin(ang) * spd * dt + 380 * dt * dt;
    const sz = 9 + (i % 3) * 5;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(dt * (i % 2 === 0 ? 7.0 : -6.2) + i);
    ctx.fillStyle = i % 2 === 0 ? accent : alt;
    ctx.beginPath();
    ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.72, sz * 0.65); ctx.lineTo(-sz * 0.55, sz * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Flat geometric padlock
function drawPadlock(ctx, x, y, s = 1, color = P.paper, keyhole = P.ink) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -6, 8, Math.PI, 0, false); ctx.stroke();
  ctx.fillStyle = color; ctx.fillRect(-11, -5, 22, 18);
  ctx.fillStyle = keyhole; ctx.fillRect(-2.5, 1, 5, 7);
  ctx.restore();
}

bootEngine(async ({ timing: { T, wordCue } }) => {
  const DUR = T.dur;

  // Preload all 4 verified evidence assets (assets/evidence/manifest.json)
  const [imgBuehler, imgGriffin, imgRoss, imgOpera] = await Promise.all([
    loadScreenshotImage('./assets/evidence/buehler.png'),
    loadScreenshotImage('./assets/evidence/griffin.png'),
    loadScreenshotImage('./assets/evidence/ross.png'),
    loadScreenshotImage('./assets/evidence/opera_house.png'),
  ]);

  // 15 alternating Ink <-> Paper shot cuts locked tightly to data/words.txt
  const tQuiz = 2.86;
  const tWrong = 3.92;
  const tS02 = 5.642;
  const tS03 = 10.442;
  const tS04 = 17.702;
  const tS05 = 19.502;
  const tS06 = 26.202;
  const tS07 = 27.822;
  const tS08 = 36.902;
  const tS09 = 39.142;
  const tS10 = 47.302;
  const tS11 = 53.002; // <- Exact Bridge Short #1 cut point!
  const tS12 = 55.242;
  const tS13 = 60.922;
  const tS14 = 67.682;
  const tS15 = 73.942;

  // Word cues verified against data/words.txt
  const wQuick = wordCue('Quick', 1);
  const wQuiz = wordCue('quiz', 1);
  const wWrong = wordCue('wrong', 1);
  const wDeadline = wordCue('deadline', 1);
  const wRoger = wordCue('Roger', 2);
  const wDale = wordCue('Dale', 2);
  const wMichael = wordCue('Michael', 2);
  const w1994 = wordCue('1994', 2);
  const wThesis = wordCue('thesis', 3);
  const wBest = wordCue('best', 4);
  const w33 = wordCue('Thirty-three', 4);
  const wReality = wordCue('reality', 5);
  const w55 = wordCue('fifty-five', 6);
  const wThirty = wordCue('thirty', 7);
  const wWorst = wordCue('worst-case', 7);
  const wMissed = wordCue('missed', 7);
  const wStudents = wordCue('students', 8);
  const wSydney = wordCue('Sydney', 9);
  const wFour = wordCue('four', 9);
  const wSeven = wordCue('seven', 9);
  const wOpened = wordCue('opened', 10);
  const wFourteen = wordCue('fourteen', 10);
  const wHundred = wordCue('hundred', 10);
  const wPlanning = wordCue('Planning', 11);
  const wInside = wordCue('Inside', 12);
  const wTuesday = wordCue('Tuesday', 12);
  const wBreaks = wordCue('breaks', 12);
  const wInterrupts = wordCue('interrupts', 12);
  const wEnergy = wordCue('energy', 12);
  const wColor = wordCue('Color-coding', 13);
  const wFake = wordCue('fake', 13);
  const wProgress = wordCue('progress', 13);
  const wEquation = wordCue('equation', 14);
  const wKills = wordCue('kills', 14);
  const wStop = wordCue('Stop', 15);
  const wFast = wordCue('fast', 15);
  const wStart = wordCue('Start', 16);
  const wLast = wordCue('last', 16);
  const wOutside = wordCue('Outside', 17);
  const wRule = wordCue('six', 17);
  const wEstimate = wordCue('estimate', 18);
  const wMultiply = wordCue('Multiply', 18);
  const wSix2 = wordCue('six', 18);
  const wSlow = wordCue('slow', 19);
  const wSurvives = wordCue('survives', 19);
  const wHonest = wordCue('honest', 20);
  const wFreeze = wordCue('freeze', 21);
  const wPath = wordCue('path', 21);

  // ---------------- SCENE PAINTERS ----------------

  function paintKeycap02(ctx, t) {
    // Ink stage + Paper keycap 02 + Clinical Blue (#4A8FE7) — holds crisp >2.5s!
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P2_S01_Keycap02', dur: DUR, vignette: 0.22 });
    const press = t < 0.12 ? seg(t, 0.0, 0.12, easeOutExpo) * 0.2
      : t < 0.24 ? seg(t, 0.12, 0.24, easeOutExpo)
        : 1 - seg(t, 0.24, 0.44, springOver);
    const breath = 1 + 0.012 * Math.sin(Math.max(0, t - 0.44) * 3.8);
    ctx.save();
    ctx.translate(CX, 408);
    ctx.scale(breath, breath);
    drawKeycap02(ctx, 0, 0, 266, press, P.blue);
    ctx.restore();

    drawKineticWord(ctx, 'THE PLANNING', CX, 666, seg(t, 0.04, 0.24), {
      size: 80, color: P.blue, fromY: 22, maxW: 520,
    });
    drawKineticWord(ctx, 'ILLUSION', CX, 750, seg(t, 0.08, 0.28), {
      size: 98, color: P.paper, fromY: 22, maxW: 480,
    });
    const ruleW = 320 * seg(t, 0.12, 0.42);
    ctx.fillStyle = P.blue;
    ctx.fillRect(CX - ruleW * 0.5, 810, ruleW, 5);
    cLabel(ctx, 'TOLL TWO:', CX, 224, '700 32px "Spline Sans Mono", monospace', P.blue, { alpha: seg(t, 0.02, 0.22) });
    cLabel(ctx, 'TOLL TWO  ·  OF 05', CX, 846, '700 22px "Spline Sans Mono", monospace', P.paper, { alpha: seg(t, 0.10, 0.30) });
  }

  function paintQuickQuiz(ctx, t) {
    // BRAND-NEW Attention-Grabbing Beat A ("Quick quiz.") — Hard Ink->Paper flash + spinning stopwatch + starburst!
    const [sx, sy] = shakeOffset(t, wQuick, 9, 0.22);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S01B_QuickQuiz', dur: DUR, vignette: 0.08 });

    // Giant ticking stopwatch emblem with sweeping Clinical Blue countdown wedge
    const swX = CX;
    const swY = 336;
    const swR = 92;
    const swIn = seg(t, tQuiz, tQuiz + 0.18, springOver);
    ctx.save();
    ctx.translate(swX, swY);
    ctx.scale(swIn, swIn);
    ctx.fillStyle = P.ink;
    ctx.fillRect(-18, -swR - 24, 36, 18);
    ctx.fillRect(-6, -swR - 10, 12, 12);
    ctx.fillStyle = P.white;
    ctx.beginPath(); ctx.arc(0, 0, swR, 0, Math.PI * 2); ctx.fill();
    const ang = -Math.PI * 0.5 + (t - tQuiz) * 5.2;
    ctx.fillStyle = P.blue;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, swR - 8, -Math.PI * 0.5, ang); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, swR, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
    cLabel(ctx, '?', 0, 4, '900 66px "Barlow Condensed", sans-serif', P.paper, { maxW: 60 });
    ctx.restore();

    // Radial impact burst ticks radiating from center
    const bp = seg(t, tQuiz + 0.04, tQuiz + 0.42, easeOutExpo);
    if (bp > 0.01 && bp < 0.98) {
      ctx.strokeStyle = P.blueDeep;
      ctx.lineWidth = 5 * (1 - bp * 0.6);
      ctx.globalAlpha = 1 - bp * 0.7;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(a) * lerp(105, 165, bp), 336 + Math.sin(a) * lerp(105, 165, bp));
        ctx.lineTo(CX + Math.cos(a) * lerp(155, 230, bp), 336 + Math.sin(a) * lerp(155, 230, bp));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    drawKineticWord(ctx, 'QUICK', CX, 548, seg(t, wQuick - 0.16, wQuick + 0.10), {
      size: 138, color: P.ink, fromX: -120, fromY: 0, maxW: 520,
    });
    drawKineticWord(ctx, 'QUIZ.', CX, 704, seg(t, wQuiz - 0.18, wQuiz + 0.12), {
      size: 158, color: P.ink, highlight: true, highlightColor: P.blue, highlightFg: P.ink, fromY: 70, maxW: 520,
    });
    ctx.restore();
  }

  function paintHowWrong(ctx, t) {
    // BRAND-NEW Attention-Grabbing Beat B ("How wrong is your next deadline?") — Paper->Ink Crimson error gauge slam!
    const [sx, sy] = shakeOffset(t, wWrong, 10, 0.22);
    const [sx2, sy2] = shakeOffset(t, wDeadline, 11, 0.24);
    ctx.save();
    ctx.translate(sx + sx2, sy + sy2);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimsonHot, shotId: 'P2_S01C_HowWrong', dur: DUR, vignette: 0.24 });

    drawKineticWord(ctx, 'HOW', CX - 134, 236, seg(t, tWrong + 0.02, wWrong + 0.14), {
      size: 112, color: P.paper, fromX: -80, fromY: 0, maxW: 240,
    });
    drawKineticWord(ctx, 'WRONG', CX + 82, 236, seg(t, wWrong - 0.14, wWrong + 0.14), {
      size: 124, color: P.paper, highlight: true, highlightColor: P.crimsonHot, highlightFg: P.paper, fromX: 90, fromY: 0, maxW: 310,
    });
    cLabel(ctx, 'IS YOUR NEXT DEADLINE?', CX, 336, '700 28px "Spline Sans Mono", monospace', P.paper, {
      maxW: 520, alpha: seg(t, wWrong + 0.18, wDeadline - 0.12),
    });

    const gx = CX;
    const gy = 656;
    const rMid = 190;
    const bandW = 60;
    const sweepRaw = seg(t, tWrong + 0.08, wDeadline + 0.18, easeOutExpo);
    const tremor = Math.sin(t * 58) * 0.055;
    const errPct = Math.round(lerp(10, 150, sweepRaw) + Math.sin(t * 42) * 8);

    const segs = [
      { label: '+20%', a0: Math.PI, a1: Math.PI * 1.33, fill: P.paper, fg: P.ink },
      { label: '+60%', a0: Math.PI * 1.33, a1: Math.PI * 1.67, fill: '#E5B2B0', fg: P.ink },
      { label: 'OFF!', a0: Math.PI * 1.67, a1: Math.PI * 2, fill: P.crimsonHot, fg: P.paper },
    ];
    segs.forEach((z) => {
      ctx.save();
      ctx.lineWidth = bandW;
      ctx.strokeStyle = z.fill;
      ctx.beginPath(); ctx.arc(gx, gy, rMid, z.a0 + 0.02, z.a1 - 0.02); ctx.stroke();
      const am = (z.a0 + z.a1) * 0.5;
      ctx.translate(gx, gy);
      ctx.rotate(am + Math.PI * 0.5);
      ctx.font = '900 30px "Barlow Condensed", sans-serif';
      ctx.fillStyle = z.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(z.label, 0, -rMid + 1);
      ctx.restore();
    });

    const ang = Math.PI + clamp(sweepRaw * 0.96 + tremor, 0.04, 1.02) * Math.PI;
    ctx.save();
    ctx.translate(gx, gy); ctx.rotate(ang);
    ctx.fillStyle = P.crimsonHot;
    ctx.beginPath(); ctx.moveTo(-16, -9); ctx.lineTo(rMid + 24, 0); ctx.lineTo(-16, 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.paper; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = P.paper; ctx.beginPath(); ctx.arc(gx, gy, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.crimsonHot; ctx.beginPath(); ctx.arc(gx, gy, 9, 0, Math.PI * 2); ctx.fill();

    cLabel(ctx, `+${Math.max(10, errPct)}%?!`, CX, 738, '900 84px "Barlow Condensed", sans-serif', P.crimsonHot, { maxW: 360 });
    const dShake = t >= wDeadline - 0.14 ? Math.sin(t * 72) * 0.06 : -0.03;
    ctx.save();
    ctx.translate(CX, 826);
    ctx.rotate(dShake);
    ctx.fillStyle = P.paper;
    ctx.fillRect(-168, -28, 336, 56);
    ctx.strokeStyle = P.crimsonHot; ctx.lineWidth = 4;
    ctx.strokeRect(-168, -28, 336, 56);
    cLabel(ctx, 'DEADLINE:  ???', 0, 2, '700 26px "Spline Sans Mono", monospace', P.ink, { maxW: 304 });
    ctx.restore();
    ctx.restore();
  }

  function paintStudyTrio(ctx, t) {
    // Paper stage + Clinical Blue + 3 REAL official portraits of Buehler, Griffin & Ross (1994)!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S02_StudyTrio', dur: DUR, vignette: 0.12 });

    cLabel(ctx, 'BUEHLER, GRIFFIN & ROSS  ·  1994', CX, 206, '700 26px "Spline Sans Mono", monospace', P.ink, {
      maxW: 520, alpha: seg(t, tS02 + 0.04, tS02 + 0.32),
    });
    cLabel(ctx, 'Journal of Personality and Social Psychology', CX, 244, '500 20px "Commissioner", sans-serif', P.mutedLight, {
      maxW: 500, alpha: seg(t, tS02 + 0.10, tS02 + 0.40),
    });

    // 3-up horizontal corridor-safe portraits (154px each, gap 18 -> 498px total span!)
    const size = 154;
    const step = 174;
    const cy = 468;
    const xs = [CX - step, CX, CX + step];

    // Subtle dashed frame placeholders so frame 0 is structured immediately
    ctx.save();
    ctx.strokeStyle = P.ruleLight;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    [
      { x: xs[0], hideAt: wRoger - 0.35 },
      { x: xs[1], hideAt: wDale - 0.35 },
      { x: xs[2], hideAt: wMichael - 0.35 },
    ].forEach((p) => {
      if (t < p.hideAt) ctx.strokeRect(p.x - size * 0.5, cy - (size + 56) * 0.5, size, size + 56);
    });
    ctx.setLineDash([]);
    ctx.restore();

    const pB = seg(t, wRoger - 0.45, wRoger + 0.08, snapOut);
    const pG = seg(t, wDale - 0.45, wDale + 0.08, snapOut);
    const pR = seg(t, wMichael - 0.45, wMichael + 0.08, snapOut);

    drawPortraitMini(ctx, imgBuehler, xs[0], cy, size, 'BUEHLER', 'ROGER', 'LAURIER', {
      enterP: pB, highlight: (t >= wRoger - 0.05 && t <= wDale + 0.10) ? 1 : 0, accent: P.blue,
    });
    drawPortraitMini(ctx, imgGriffin, xs[1], cy, size, 'GRIFFIN', 'DALE', 'UBC SAUDER', {
      enterP: pG, highlight: (t >= wDale - 0.05 && t <= wMichael + 0.10) ? 1 : 0, accent: P.blue,
    });
    drawPortraitMini(ctx, imgRoss, xs[2], cy, size, 'ROSS', 'MICHAEL', 'WATERLOO', {
      enterP: pR, highlight: (t >= wMichael - 0.05 && t <= w1994 + 0.35) ? 1 : 0, accent: P.blue,
    });

    // Crisp 1994 Clinical Blue badge + sliding curved arrow down toward thesis prediction!
    const yrP = seg(t, w1994 - 0.10, w1994 + 0.20, snapOut);
    if (yrP > 0.01) {
      ctx.save();
      ctx.translate(CX, 694);
      ctx.scale(lerp(1.25, 1.0, yrP), lerp(1.25, 1.0, yrP));
      ctx.fillStyle = P.blue;
      ctx.fillRect(-108, -28, 216, 56);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-108, -28, 216, 56);
      cLabel(ctx, 'JPSP · 1994', 0, 2, '700 24px "Spline Sans Mono", monospace', P.ink, { maxW: 196 });
      ctx.restore();
    }
    const arP = seg(t, w1994 + 0.12, tS02 + 4.65, snapOut);
    if (arP > 0.01) {
      drawCurvedArrow(ctx, [CX, 728], [CX + 58, 768], [CX + 18, 822], [CX - 28, 854], arP, { color: P.blueDeep, lw: 6 });
    }
  }

  function paintThesisPredict(ctx, t) {
    // Ink stage + Clinical Blue — HONORS THESIS + crisp 0d -> 60d track halting neatly at 33.9 DAYS!
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P2_S03_ThesisPredict', dur: DUR, vignette: 0.22 });

    // Top blueprint dossier tag
    cLabel(ctx, 'EXPERIMENT // HONORS THESIS', CX, 198, '600 18px "Spline Sans Mono", monospace', P.blue, {
      maxW: 500, alpha: seg(t, tS03 + 0.05, tS03 + 0.34),
    });
    drawKineticWord(ctx, '“WHEN WILL YOU FINISH?”', CX, 258, seg(t, wThesis - 1.5, wThesis - 0.1), {
      size: 56, color: P.paper, fromY: 20, maxW: 520,
    });

    // Horizontal Blueprint Track inside 520px corridor (x: 700..1220 = 0..60 DAYS)
    const trX = CX - 256;
    const trW = 512;
    const trY = 508;
    const trH = 92;
    const scaleMax = 60;

    // Axis ticks (0, 15, 30, 45, 60)
    ctx.strokeStyle = P.ruleDark;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(trX, trY + trH + 20); ctx.lineTo(trX + trW, trY + trH + 20); ctx.stroke();
    [0, 15, 30, 45, 60].forEach((d) => {
      const tx = trX + (d / scaleMax) * trW;
      ctx.beginPath(); ctx.moveTo(tx, trY + trH + 10); ctx.lineTo(tx, trY + trH + 30); ctx.stroke();
      cLabel(ctx, `${d}d`, tx, trY + trH + 54, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 60 });
    });

    // Background track
    ctx.fillStyle = P.matte;
    ctx.fillRect(trX, trY, trW, trH);
    ctx.strokeStyle = P.ruleDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(trX, trY, trW, trH);

    // Calm Clinical Blue elastic bar: live searching ghost sweep during question -> snaps to 33.9 DAYS on "best guess"!
    const guessing = t < wBest - 0.25;
    const fillP = seg(t, wBest - 0.25, w33 + 0.95, snapOut);
    const searchFrac = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin((t - tS03) * 3.1));
    const curDays = guessing ? 0 : 33.9 * fillP;
    const barW = guessing ? searchFrac * trW : (curDays / scaleMax) * trW;

    if (guessing) {
      // Subtle translucent searching scan bar + moving crosshair indicator ("??.? DAYS")
      ctx.fillStyle = 'rgba(74, 143, 231, 0.36)';
      ctx.fillRect(trX + 4, trY + 4, Math.max(8, barW - 8), trH - 8);
      ctx.fillStyle = P.blue;
      ctx.fillRect(trX + barW - 4, trY - 12, 8, trH + 24);
      cLabel(ctx, '??.? DAYS', CX, 728, '900 112px "Barlow Condensed", sans-serif', P.blue, { maxW: 500 });
      cLabel(ctx, 'ESTIMATING SENIOR THESIS…', CX, 804, '600 19px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });
    } else {
      ctx.fillStyle = P.blue;
      ctx.fillRect(trX + 4, trY + 4, Math.max(0, barW - 8), trH - 8);
      // Crisp finish notch flag right at 33.9d
      const flagX = trX + (33.9 / scaleMax) * trW;
      if (fillP > 0.15) {
        ctx.strokeStyle = P.paper;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(flagX, trY - 30); ctx.lineTo(flagX, trY + trH + 12); ctx.stroke();
        ctx.fillStyle = P.paper;
        ctx.fillRect(flagX - 58, trY - 68, 116, 40);
        cLabel(ctx, 'BEST GUESS', flagX, trY - 47, '700 17px "Spline Sans Mono", monospace', P.ink, { maxW: 108 });
      }
      // Monumental odometer readout beneath track
      cLabel(ctx, `${curDays.toFixed(1)} DAYS`, CX, 728, '900 112px "Barlow Condensed", sans-serif', P.blue, { maxW: 500 });
      cLabel(ctx, 'STUDENTS’ PREDICTED TIMELINE', CX, 804, '600 19px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });
    }
  }

  function paintRealityCheck(ctx, t) {
    // Paper stage + Cortisol Crimson (#B92B27) polarity shock + FULL-BLEED whip slash!
    const [sx, sy] = shakeOffset(t, wReality, 9, 0.20);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P2_S04_RealityCheck', dur: DUR, vignette: 0.10 });

    drawKineticWord(ctx, 'NOW CHECK', CX, 428, seg(t, tS04 + 0.04, tS04 + 0.28), {
      size: 112, color: P.ink, fromX: -90, fromY: 0, maxW: 520,
    });
    drawKineticWord(ctx, 'REALITY.', CX, 588, seg(t, wReality - 0.12, wReality + 0.22), {
      size: 152, color: P.paper, highlight: true, highlightColor: P.crimson, highlightFg: P.paper, fromY: 70, maxW: 520,
    });

    const sp = seg(t, wReality + 0.02, wReality + 0.28, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 0, 728, 1920, 408, sp, { color: P.crimson, lw: 16, fullBleed: true });
    }
    ctx.restore();
  }

  function paintActual55Days(ctx, t) {
    // Ink stage + Cortisol Crimson — 33.9d finish notch SHATTERS -> 55.5d blasts past -> 30% ring -> WORST-CASE MISSED!
    const shatterT = w55 - 0.05;
    const [sx, sy] = shakeOffset(t, shatterT, 11, 0.26);
    const [sx2, sy2] = shakeOffset(t, wMissed, 6, 0.18);
    ctx.save();
    ctx.translate(sx + sx2, sy + sy2);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimsonHot, shotId: 'P2_S05_Actual55Days', dur: DUR, vignette: 0.24 });

    const trX = CX - 256;
    const trW = 512;
    const trY = 266;
    const trH = 88;
    const scaleMax = 60;
    const predW = (33.9 / scaleMax) * trW;
    const actualP = seg(t, w55 - 0.18, w55 + 0.85, snapOut);
    const curDays = lerp(33.9, 55.5, actualP);
    const barW = (curDays / scaleMax) * trW;
    const flagX = trX + predW;

    cLabel(ctx, 'PREDICTED vs. ACTUAL', CX, 192, '600 20px "Spline Sans Mono", monospace', P.crimsonHot, { maxW: 500 });

    // Track & axis
    ctx.fillStyle = P.matte;
    ctx.fillRect(trX, trY, trW, trH);
    ctx.strokeStyle = P.ruleDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(trX, trY, trW, trH);

    // Ghost outline of original 33.9d bar + blasting Crimson overrun!
    ctx.fillStyle = '#383A40';
    ctx.fillRect(trX + 4, trY + 4, predW - 4, trH - 8);
    ctx.fillStyle = P.crimsonHot;
    ctx.fillRect(trX + 4 + Math.max(0, predW - 4) * (1 - clamp(actualP * 0.1)), trY + 4, Math.max(0, barW - 8) - (predW - 4) * (1 - clamp(actualP * 0.1)), trH - 8);
    ctx.fillStyle = P.paper;
    ctx.font = '700 20px "Spline Sans Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('33.9d', trX + 16, trY + trH * 0.5 + 1);
    ctx.fillText(`${curDays.toFixed(1)}d`, Math.min(trX + trW - 86, trX + barW - 86), trY + trH * 0.5 + 1);

    // Shattering finish notch at 33.9d!
    if (t < shatterT) {
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(flagX, trY - 22); ctx.lineTo(flagX, trY + trH + 14); ctx.stroke();
    } else {
      drawShards(ctx, flagX, trY + trH * 0.5, t - shatterT, { count: 14, accent: P.crimsonHot, alt: P.paper });
    }

    // Hero figure readout beneath track
    cLabel(ctx, `${curDays.toFixed(1)} DAYS`, CX, 424, '900 92px "Barlow Condensed", sans-serif', P.paper, { maxW: 480 });
    cLabel(ctx, '+64% LONGER THAN PREDICTED', CX, 480, '600 18px "Spline Sans Mono", monospace', P.crimsonHot, { maxW: 500 });

    // Beat 2: 30% ON TIME ring gauge pops cleanly below!
    const ringIn = seg(t, wThirty - 0.14, wThirty + 0.55, snapOut);
    if (ringIn > 0.01) {
      const gx = CX - 134;
      const gy = 656;
      const gr = 82;
      ctx.save();
      ctx.globalAlpha = Math.min(1, ringIn * 2.5);
      ctx.strokeStyle = P.matte;
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(gx, gy, gr, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * 0.30 * ringIn); ctx.stroke();
      cLabel(ctx, `${Math.round(30 * ringIn)}%`, gx, gy - 4, '900 54px "Barlow Condensed", sans-serif', P.paper, { maxW: 110 });
      cLabel(ctx, 'ON TIME', gx, gy + 32, '600 14px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 100 });
      ctx.restore();

      // Right companion: 70% LATE readout
      cLabel(ctx, `${Math.round(70 * ringIn)}%`, CX + 124, gy - 16, '900 84px "Barlow Condensed", sans-serif', P.crimsonHot, { maxW: 210, alpha: ringIn });
      cLabel(ctx, 'FINISHED LATE', CX + 124, gy + 44, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 210, alpha: ringIn });
    }

    // Beat 3: Worst-case guesses MISSED stamp!
    const missP = seg(t, wWorst - 0.10, wMissed + 0.18, snapOut);
    if (missP > 0.01) {
      drawRubberStamp(ctx, CX, 822, 'EVEN WORST-CASE: MISSED', lerp(1.28, 0.86, missP), -0.04, {
        color: P.crimsonHot, bg: 'rgba(17,17,16,0.92)', alpha: missP,
      });
    }
    ctx.restore();
  }

  function paintJustStudents(ctx, t) {
    // Paper stage + Clinical Blue kinetic micro-rehook
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S06_JustStudents', dur: DUR, vignette: 0.10 });
    drawKineticWord(ctx, 'JUST', CX, 384, seg(t, tS06 + 0.02, tS06 + 0.24), {
      size: 112, color: P.mutedLight, fromY: -36, maxW: 480,
    });
    drawKineticWord(ctx, 'COLLEGE', CX, 514, seg(t, tS06 + 0.16, tS06 + 0.42), {
      size: 132, color: P.ink, fromX: -90, fromY: 0, maxW: 520,
    });
    drawKineticWord(ctx, 'STUDENTS?', CX, 652, seg(t, wStudents - 0.18, wStudents + 0.18), {
      size: 134, color: P.paper, highlight: true, highlightColor: P.blue, highlightFg: P.ink, fromY: 60, maxW: 520,
    });
  }

  function paintOperaHouse(ctx, t) {
    // Ink stage + REAL Wikimedia Commons Sydney Opera House photograph!
    // Blue blueprint promise ($7M / 4 YRS) -> Crimson reality overrun ($102M / 14+ YRS)!
    const isOverrun = t >= wOpened - 0.08;
    const accent = isOverrun ? P.crimsonHot : P.blue;
    const [sx, sy] = shakeOffset(t, wHundred - 0.04, 7, 0.22);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent, shotId: 'P2_S07_OperaHouse', dur: DUR, vignette: 0.22 });

    cLabel(ctx, 'SYDNEY OPERA HOUSE  ·  1959—1973', CX, 198, '600 18px "Spline Sans Mono", monospace', accent, { maxW: 510 });

    // Framed Wikimedia photo inside corridor (520 x 281 px — sharp, authentic, 100% crop-safe!)
    const px = CX - 260;
    const py = 228;
    const pw = 520;
    const ph = 281;
    const imgIn = seg(t, tS07 + 0.04, tS07 + 0.36, snapOut);
    ctx.save();
    ctx.globalAlpha = imgIn;
    ctx.fillStyle = accent;
    ctx.fillRect(px + 6, py + 6, pw, ph);
    ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    // Subtle slow architectural push-in inside frame
    const iz = lerp(1.0, 1.07, seg(t, tS07, tS08, (u) => u));
    const dw = pw * iz;
    const dh = ph * iz;
    ctx.drawImage(imgOpera, CX - dw * 0.5, py + ph * 0.5 - dh * 0.5, dw, dh);
    ctx.restore();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(px, py, pw, ph);
    cLabel(ctx, 'SRC // WIKIMEDIA COMMONS', px + pw, py + ph + 14, '500 11px "Spline Sans Mono", monospace', P.mutedDark, { align: 'right', maxW: 260 });

    // Phase 1: Promised Blue specs ($7M / 4 YRS) -> Phase 2: Overrun Crimson roll-up ($102M / 14+ YRS)!
    const rollP = seg(t, wFourteen - 0.16, wHundred + 0.55, snapOut);
    const yrsNum = rollP > 0.01 ? lerp(4, 14, rollP) : lerp(0, 4, seg(t, wFour - 0.18, wFour + 0.25));
    const costNum = rollP > 0.01 ? lerp(7, 102, rollP) : lerp(0, 7, seg(t, wSeven - 0.18, wSeven + 0.25));
    const yrsTxt = rollP > 0.90 ? '14+ YRS' : `${Math.round(yrsNum)} YRS`;
    const costTxt = `$${Math.round(costNum)}M`;

    // Stacked twin comparison strip (corridor-safe, crisp breathing room below photo credit!)
    const rowY1 = 588;
    const rowY2 = 706;
    // Row 1: TIME
    cLabel(ctx, 'TIME', CX - 246, rowY1, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left', maxW: 90 });
    cLabel(ctx, yrsTxt, CX + 246, rowY1, '900 72px "Barlow Condensed", sans-serif', isOverrun ? P.crimsonHot : P.blue, { align: 'right', maxW: 240 });
    ctx.fillStyle = P.matte;
    ctx.fillRect(CX - 246, rowY1 + 36, 492, 16);
    ctx.fillStyle = isOverrun ? P.crimsonHot : P.blue;
    ctx.fillRect(CX - 246, rowY1 + 36, 492 * clamp(yrsNum / 15), 16);
    // Original promised 4yr notch marker
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 246 + 492 * (4 / 15), rowY1 + 30, 4, 28);

    // Row 2: COST
    cLabel(ctx, 'COST', CX - 246, rowY2, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left', maxW: 90 });
    cLabel(ctx, costTxt, CX + 246, rowY2, '900 76px "Barlow Condensed", sans-serif', isOverrun ? P.crimsonHot : P.blue, { align: 'right', maxW: 240 });
    ctx.fillStyle = P.matte;
    ctx.fillRect(CX - 246, rowY2 + 38, 492, 16);
    ctx.fillStyle = isOverrun ? P.crimsonHot : P.blue;
    ctx.fillRect(CX - 246, rowY2 + 38, 492 * clamp(costNum / 108), 16);
    // Original promised $7M notch marker
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 246 + 492 * (7 / 108), rowY2 + 32, 4, 28);

    if (rollP > 0.65) {
      const sp = seg(rollP, 0.65, 1.0, snapOut);
      drawRubberStamp(ctx, CX, 822, '14.6× OVER BUDGET', lerp(1.3, 0.88, sp), -0.04, {
        color: P.crimsonHot, bg: 'rgba(17,17,16,0.92)', alpha: sp,
      });
    } else {
      cLabel(ctx, 'PROMISED: 4 YRS · $7M', CX, 822, '600 18px "Spline Sans Mono", monospace', P.blue, { maxW: 480 });
    }
    ctx.restore();
  }

  function paintPlanningFallacy(ctx, t) {
    // Paper stage + Clinical Blue label-after-proof editorial stamp!
    const snap = seg(t, wPlanning - 0.14, wPlanning + 0.30, snapOut);
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S08_PlanningFallacy', dur: DUR, extra: { snap }, vignette: 0.10 });

    cLabel(ctx, 'THAT’S THE', CX, 382, '600 32px "Spline Sans Mono", monospace', P.mutedLight, { alpha: seg(t, tS08 + 0.04, tS08 + 0.28) });
    drawKineticWord(ctx, 'PLANNING', CX, 504, seg(t, wPlanning - 0.16, wPlanning + 0.22), {
      size: 138, color: P.ink, highlight: true, highlightColor: P.blue, highlightFg: P.ink, fromY: 50, maxW: 520,
    });
    drawKineticWord(ctx, 'FALLACY.', CX, 650, seg(t, wPlanning + 0.14, wPlanning + 0.54), {
      size: 138, color: P.ink, fromY: 60, maxW: 520,
    });
  }

  function paintInsideView(ctx, t) {
    // Ink stage + Clinical Blue — Minimalist "FANTASY TUESDAY" Inside View calendar grid!
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P2_S09_InsideView', dur: DUR, vignette: 0.22 });

    cLabel(ctx, 'INSIDE VIEW  ·  FANTASY TUESDAY', CX, 198, '700 22px "Spline Sans Mono", monospace', P.blue, {
      maxW: 520, alpha: seg(t, tS09 + 0.04, tS09 + 0.32),
    });

    // Neat architectural calendar card (492 x 428) inside corridor
    const cx0 = CX - 246;
    const cy0 = 236;
    const cw = 492;
    const ch = 418;
    ctx.fillStyle = P.matte;
    ctx.fillRect(cx0, cy0, cw, ch);
    ctx.strokeStyle = P.blue;
    ctx.lineWidth = 4;
    ctx.strokeRect(cx0, cy0, cw, ch);

    // Header bar
    ctx.fillStyle = P.blue;
    ctx.fillRect(cx0, cy0, cw, 48);
    cLabel(ctx, 'TUE  ·  BEST-CASE PLAN', CX, cy0 + 25, '700 20px "Spline Sans Mono", monospace', P.ink, { maxW: cw - 20 });

    const blocks = [
      { time: '09:00', task: 'DEEP WORK BLOCK 1', w: 0.92, at: wTuesday - 0.15 },
      { time: '11:00', task: 'WRITE + SHIP DRAFT', w: 0.96, at: wTuesday + 0.15 },
      { time: '13:00', task: 'ZERO-FRICTION LUNCH', w: 0.88, at: wTuesday + 0.40 },
      { time: '14:00', task: 'FINAL POLISH', w: 0.92, at: wTuesday + 0.65 },
      { time: '16:30', task: 'COMPLETE! (100%)', w: 0.98, at: wTuesday + 0.90 },
    ];
    blocks.forEach((b, i) => {
      const ry = cy0 + 68 + i * 68;
      const bp = seg(t, Math.min(b.at, tS09 + 0.25 + i * 0.18), Math.min(b.at + 0.35, tS09 + 0.60 + i * 0.18), snapOut);
      cLabel(ctx, b.time, cx0 + 16, ry + 26, '600 17px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left', maxW: 72 });
      const bx = cx0 + 96;
      const bw = (cw - 118) * bp;
      ctx.fillStyle = i === 4 ? P.blue : '#273447';
      ctx.fillRect(bx, ry, bw, 50);
      ctx.fillStyle = P.blue;
      ctx.fillRect(bx, ry, 6, 50);
      if (bp > 0.65) {
        cLabel(ctx, b.task, bx + 18, ry + 26, '700 19px "Barlow Condensed", sans-serif', i === 4 ? P.ink : P.paper, { align: 'left', maxW: bw - 28 });
      }
    });

    // 3 status chips popping sequentially directly on "nothing breaks / nobody interrupts / energy never dips"!
    const chips = [
      { label: 'BREAKS: 0', at: wBreaks - 0.18, x: CX - 168 },
      { label: 'INTERRUPTS: 0', at: wInterrupts - 0.18, x: CX },
      { label: 'ENERGY: 100%', at: wEnergy - 0.18, x: CX + 168 },
    ];
    chips.forEach((chItem) => {
      const cp = seg(t, chItem.at, chItem.at + 0.26, snapOut);
      if (cp <= 0.01) return;
      ctx.save();
      ctx.translate(chItem.x, 738 + lerp(18, 0, cp));
      ctx.globalAlpha = cp;
      ctx.fillStyle = P.paper;
      ctx.fillRect(-78, -28, 156, 56);
      ctx.strokeStyle = P.blue;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-78, -28, 156, 56);
      cLabel(ctx, chItem.label, 0, 2, '700 16px "Spline Sans Mono", monospace', P.ink, { maxW: 142 });
      ctx.restore();
    });
    cLabel(ctx, t >= wInside ? 'NO BUFFER · NO REALITY CHECK' : 'YOUR BRAIN’S DEFAULT SIMULATION', CX, 822, '600 17px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });
  }

  function paintFakeRelief(ctx, t) {
    // Paper stage + Cortisol Crimson (#B92B27) — Color-coded schedule triggers FAKE RELIEF -> PROGRESS: 0%!
    const crackT = wFake - 0.05;
    const [sx, sy] = shakeOffset(t, crackT, 8, 0.22);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P2_S10_FakeRelief', dur: DUR, vignette: 0.12 });

    cLabel(ctx, 'COLOR-CODED SCHEDULE', CX, 200, '700 22px "Spline Sans Mono", monospace', P.ink, { maxW: 500 });

    // Neat flat monochrome schedule grid that gets "color-coded" into tinted shades -> cracks!
    const gx = CX - 236;
    const gy = 240;
    const gw = 472;
    const gh = 340;
    ctx.fillStyle = P.white;
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(gx, gy, gw, gh);

    const shades = ['#2E2D2A', '#5E5B54', '#161614', '#858077', '#3B3935', '#B92B27'];
    const colorP = seg(t, wColor - 0.1, wColor + 1.15, (u) => u);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const idx = r * 4 + c;
        const bx = gx + 18 + c * 112;
        const by = gy + 22 + r * 102;
        const fill = colorP > idx / 12 ? shades[idx % shades.length] : P.paperShade;
        ctx.fillStyle = fill;
        ctx.fillRect(bx, by, 100, 84);
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, 100, 84);
        if (colorP > idx / 12 + 0.08 && t < crackT) {
          cLabel(ctx, '✓', bx + 50, by + 44, '900 32px "Barlow Condensed", sans-serif', P.paper);
        }
      }
    }

    // Diagonal crack + FAKE RELIEF rubber stamp slamming over schedule!
    if (t >= crackT) {
      const cp = seg(t, crackT, crackT + 0.25, snapOut);
      drawWhipSlash(ctx, gx - 18, gy + gh + 16, gx + gw + 18, gy - 16, cp, { color: P.crimson, lw: 12 });
      drawRubberStamp(ctx, CX, gy + gh * 0.5, 'FAKE RELIEF', lerp(1.5, 1.1, cp), -0.14, { color: P.crimson, alpha: cp });
    }

    // Bottom meter: "ORGANIZING" 100% vs "REAL PROGRESS" 0%!
    const my = 656;
    cLabel(ctx, 'ORGANIZING', gx, my, '700 18px "Spline Sans Mono", monospace', P.ink, { align: 'left' });
    cLabel(ctx, '100%', gx + gw, my, '700 20px "Spline Sans Mono", monospace', P.ink, { align: 'right' });
    ctx.fillStyle = P.paperShade; ctx.fillRect(gx, my + 20, gw, 28);
    ctx.fillStyle = P.ink; ctx.fillRect(gx, my + 20, gw * seg(t, tS10 + 0.2, wColor + 1.0), 28);

    const py = 746;
    cLabel(ctx, 'ACTUAL PROGRESS', gx, py, '700 18px "Spline Sans Mono", monospace', P.crimson, { align: 'left' });
    cLabel(ctx, '0%', gx + gw, py, '700 22px "Spline Sans Mono", monospace', P.crimson, { align: 'right' });
    ctx.fillStyle = P.paperShade; ctx.fillRect(gx, py + 20, gw, 28);
    ctx.strokeStyle = P.crimson; ctx.lineWidth = 3; ctx.strokeRect(gx, py + 20, gw, 28);
    cLabel(ctx, t >= wProgress - 0.3 ? 'ORGANIZING ≠ PROGRESS' : '', CX, 836, '700 20px "Spline Sans Mono", monospace', P.crimson, { maxW: 480 });
    ctx.restore();
  }

  function paintOneEquation(ctx, t) {
    // Ink stage + Clinical Blue kinetic reset (post-Bridge-#1 resume!)
    const [sx, sy] = shakeOffset(t, wKills, 8, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P2_S11_OneEquation', dur: DUR, vignette: 0.22 });

    drawKineticWord(ctx, 'ONE EQUATION', CX, 396, seg(t, tS11 + 0.04, wEquation + 0.24), {
      size: 112, color: P.ink, highlight: true, highlightColor: P.blue, highlightFg: P.ink, fromY: -40, maxW: 520,
    });
    drawKineticWord(ctx, 'KILLS THE', CX, 536, seg(t, wKills - 0.14, wKills + 0.22), {
      size: 108, color: P.paper, fromX: -90, fromY: 0, maxW: 520,
    });
    drawKineticWord(ctx, 'ILLUSION.', CX, 668, seg(t, wKills + 0.18, wKills + 0.56), {
      size: 132, color: P.blue, fromY: 60, maxW: 520,
    });

    const sp = seg(t, wKills + 0.02, wKills + 0.28, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 0, 742, 1920, 488, sp, { color: P.blue, lw: 14, fullBleed: true });
    }
    ctx.restore();
  }

  function paintReframeQuestions(ctx, t) {
    // Paper stage + Clinical Blue — 2-phase @bitterbuilds open kinetic flip!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S12_ReframeQuestions', dur: DUR, vignette: 0.10 });
    const phase2At = wStart - 0.12;

    if (t < phase2At) {
      cLabel(ctx, 'STOP ASKING:', CX, 368, '600 30px "Spline Sans Mono", monospace', P.mutedLight, { alpha: seg(t, tS12 + 0.04, wStop + 0.26) });
      drawKineticWord(ctx, 'HOW FAST COULD', CX, 486, seg(t, tS12 + 0.20, wFast + 0.14), { size: 96, color: P.ink, fromX: -80, fromY: 0, maxW: 520 });
      drawKineticWord(ctx, 'I FINISH THIS?', CX, 608, seg(t, wFast + 0.10, wFast + 0.50), { size: 98, color: P.ink, fromX: 80, fromY: 0, maxW: 520 });
      const sp = seg(t, wFast + 0.55, wFast + 0.85, (u) => u);
      if (sp > 0.01) {
        drawWhipSlash(ctx, 180, 670, 1740, 420, sp, { color: P.crimson, lw: 14, fullBleed: true });
      }
    } else {
      cLabel(ctx, 'START ASKING:', CX, 368, '700 30px "Spline Sans Mono", monospace', P.blueDeep, { alpha: seg(t, phase2At, phase2At + 0.24) });
      drawKineticWord(ctx, 'HOW LONG DID IT', CX, 486, seg(t, phase2At + 0.10, wLast - 0.10), { size: 94, color: P.ink, fromX: -80, fromY: 0, maxW: 520 });
      drawKineticWord(ctx, 'TAKE LAST TIME?', CX, 616, seg(t, wLast - 0.34, wLast + 0.12), {
        size: 98, color: P.ink, highlight: true, highlightColor: P.blue, highlightFg: P.ink, fromY: 48, maxW: 520, padXOverride: 16,
      });
    }
  }

  function paintMultiplier16(ctx, t) {
    // Ink stage + Clinical Blue — OUTSIDE VIEW + Elastic × 1.6 Timeline Stretch!
    const stretch = seg(t, wMultiply - 0.15, wSix2 + 0.45, springOver);
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P2_S13_Multiplier16', dur: DUR, extra: { stretch }, vignette: 0.22 });

    cLabel(ctx, 'OUTSIDE VIEW  ·  THE 1.6× RULE', CX, 198, '700 22px "Spline Sans Mono", monospace', P.blue, {
      maxW: 520, alpha: seg(t, tS13 + 0.04, wOutside + 0.24),
    });

    // Monumental × 1.6 equation badge
    const eqPop = t >= wRule - 0.12 ? 1 + 0.09 * Math.exp(-Math.max(0, t - wMultiply) * 6) : 1;
    ctx.save();
    ctx.translate(CX, 356);
    ctx.scale(eqPop, eqPop);
    ctx.fillStyle = P.blue;
    ctx.fillRect(-156, -78, 312, 156);
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 4;
    ctx.strokeRect(-156, -78, 312, 156);
    cLabel(ctx, '× 1.6', 0, 6, '900 124px "Barlow Condensed", sans-serif', P.ink, { maxW: 280 });
    ctx.restore();

    // Example elastic bar stretching live from 10 DAYS (1.0×) -> 16 DAYS (1.6×)!
    const trX = CX - 246;
    const baseW = 300; // 10 days
    const maxW = 480;  // 16 days
    const curW = lerp(baseW, maxW, stretch);
    const estDays = Math.round(lerp(10, 16, stretch));

    // Row A: Honest estimate
    cLabel(ctx, 'YOUR ESTIMATE', trX, 514, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left' });
    ctx.fillStyle = P.matte;
    ctx.fillRect(trX, 536, maxW, 56);
    ctx.fillStyle = P.paper;
    ctx.fillRect(trX, 536, baseW, 56);
    cLabel(ctx, '10 DAYS (1.0×)', trX + 16, 565, '800 28px "Barlow Condensed", sans-serif', P.ink, { align: 'left', maxW: 240 });

    // Row B: Multiplied by 1.6!
    cLabel(ctx, 'REALISTIC PLAN', trX, 646, '600 18px "Spline Sans Mono", monospace', P.blue, { align: 'left' });
    ctx.fillStyle = P.matte;
    ctx.fillRect(trX, 668, maxW, 68);
    ctx.fillStyle = P.blue;
    ctx.fillRect(trX, 668, curW, 68);
    if (stretch > 0.05) {
      // +6 day safety buffer hatch segment
      ctx.fillStyle = '#1E4E8C';
      ctx.fillRect(trX + baseW, 668, Math.max(0, curW - baseW), 68);
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(trX + baseW, 662); ctx.lineTo(trX + baseW, 742); ctx.stroke();
    }
    cLabel(ctx, `${estDays} DAYS (${lerp(1.0, 1.6, stretch).toFixed(1)}×)`, trX + 18, 704, '900 34px "Barlow Condensed", sans-serif', P.ink, { align: 'left', maxW: 280 });
    if (stretch > 0.65) {
      cLabel(ctx, '+60% BUFFER', trX + baseW + 90, 704, '700 17px "Spline Sans Mono", monospace', P.paper, { maxW: 164 });
    }
    cLabel(ctx, t >= wEstimate ? 'ESTIMATE × 1.6 = REALITY' : 'BASED ON LAST TIME', CX, 814, '600 19px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 500 });
  }

  function paintHonestTimeline(ctx, t) {
    // Paper stage + Clinical Blue — 16-DAY honest plan absorbs 3 real-life bumps without breaking!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P2_S14_HonestTimeline', dur: DUR, extra: { stretch: 1 }, vignette: 0.12 });

    cLabel(ctx, 'BUILT FOR REAL LIFE', CX, 206, '700 22px "Spline Sans Mono", monospace', P.blueDeep, { maxW: 500 });
    drawKineticWord(ctx, 'PAINFULLY SLOW = GOOD', CX, 268, seg(t, tS14 + 0.04, wSlow + 0.25), {
      size: 62, color: P.ink, fromY: 20, maxW: 520,
    });

    const trX = CX - 246;
    const trW = 492;
    const trY = 532;
    const trH = 96;

    // 3 real-life disruption blocks dropping down cleanly INTO the +60% buffer zone (never breaking the deadline!)
    const bumps = [
      { label: 'BREAK', x: trX + 330, at: wSurvives - 0.85 },
      { label: 'PING', x: trX + 394, at: wSurvives - 0.55 },
      { label: 'LOW E', x: trX + 458, at: wSurvives - 0.25 },
    ];
    bumps.forEach((b) => {
      const bp = seg(t, b.at, b.at + 0.34, easeInQuad);
      if (bp <= 0.01) return;
      const by = lerp(340, trY - 46, bp);
      ctx.fillStyle = P.ink;
      ctx.fillRect(b.x - 27, by, 54, 42);
      ctx.strokeStyle = P.blue;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x - 27, by, 54, 42);
      cLabel(ctx, b.label, b.x, by + 22, '700 13px "Spline Sans Mono", monospace', P.paper, { maxW: 48 });
    });

    // Absorbing Honest Timeline bar
    const [bsx, bsy] = impactSquash(t, wSurvives - 0.05, { ampX: 0.04, squashDur: 0.1, settleDur: 0.2 });
    ctx.save();
    ctx.translate(CX, trY + trH * 0.5);
    ctx.scale(bsx, bsy);
    // Work core (10d)
    ctx.fillStyle = P.ink;
    ctx.fillRect(-trW * 0.5, -trH * 0.5, 300, trH);
    cLabel(ctx, 'CORE WORK (10d)', -trW * 0.5 + 150, 2, '800 30px "Barlow Condensed", sans-serif', P.paper, { maxW: 260 });
    // Real-life buffer (+6d)
    ctx.fillStyle = P.blue;
    ctx.fillRect(-trW * 0.5 + 300, -trH * 0.5, trW - 300, trH);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(-trW * 0.5, -trH * 0.5, trW, trH);
    cLabel(ctx, 'BUFFER', -trW * 0.5 + 396, 2, '800 28px "Barlow Condensed", sans-serif', P.ink, { maxW: 164 });
    ctx.restore();

    // Deadline flag holds rock-solid!
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(trX + trW - 4, trY - 30, 8, trH + 60);
    cLabel(ctx, 'DAY 16 ✓', trX + trW - 4, trY + trH + 46, '700 18px "Spline Sans Mono", monospace', P.blueDeep, { align: 'right', maxW: 140 });

    // Honest Timeline lock stamp
    const lockP = seg(t, wHonest - 0.45, wHonest + 0.12, snapOut);
    if (lockP > 0.01) {
      ctx.save();
      ctx.translate(CX, 790);
      ctx.scale(lerp(1.25, 1.0, lockP), lerp(1.25, 1.0, lockP));
      ctx.fillStyle = P.ink;
      ctx.fillRect(-196, -34, 392, 68);
      ctx.fillStyle = P.blue;
      ctx.fillRect(-196, -34, 14, 68);
      cLabel(ctx, '✓  HONEST TIMELINE', 8, 2, '900 36px "Barlow Condensed", sans-serif', P.paper, { maxW: 340 });
      ctx.restore();
    }
  }

  function paintCh3DoorFan(ctx, t) {
    // Ink stage + NEURAL VIOLET (#9D8DF1) — Teases Ch. 3 "The Best-Option Freeze"!
    const railP = seg(t, tS15 + 0.2, DUR - 0.3, easeInOutCubic);
    drawAtmosphere(ctx, t, { light: false, accent: P.violet, shotId: 'P2_S15_Ch3DoorFan', dur: DUR, extra: { railP }, vignette: 0.26 });

    cLabel(ctx, 'TIMELINE: HONEST  ·  NOW WHAT?', CX, 198, '600 18px "Spline Sans Mono", monospace', P.violet, { maxW: 510 });

    // Radial fan of 8 flat Paper door slits inside 540px corridor (zero overlap, zero glow!)
    const fanP = seg(t, tS15 + 0.04, tS15 + 0.72, snapOut);
    const nDoors = 8;
    const pivotX = CX;
    const pivotY = 676;
    for (let i = 0; i < nDoors; i++) {
      const ang = lerp(-0.92, 0.92, i / (nDoors - 1)) * fanP;
      const len = 290;
      const selected = t >= wFreeze && i === 3;
      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(ang);
      ctx.fillStyle = selected ? P.violet : P.paper;
      ctx.fillRect(-18, -len, 36, len - 44);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(-18, -len, 36, len - 44);
      // Door slit handle notch
      ctx.fillStyle = selected ? P.ink : P.violet;
      ctx.fillRect(4, -len + 76, 6, 18);
      ctx.restore();
    }

    // Hesitant Neural Violet cursor darting indecisively between doors, then FREEZING on "freeze"!
    const frozen = t >= wFreeze;
    const dartX = frozen ? CX - 18 : CX + Math.sin((t - tS15) * 9.5) * 168 * fanP;
    const dartY = frozen ? 464 : 472 + Math.cos((t - tS15) * 14.0) * 18;
    drawCursorArrow(ctx, dartX, dartY, 1.32, P.violet, P.ink, -0.35);

    if (t >= wFreeze - 0.1) {
      const fp = seg(t, wFreeze - 0.1, wFreeze + 0.16, snapOut);
      drawRubberStamp(ctx, CX, 668, 'FROZEN', lerp(1.35, 0.92, fp), -0.05, {
        color: P.violet, bg: 'rgba(17,17,16,0.92)', alpha: fp,
      });
    }

    cLabel(
      ctx,
      t >= wPath - 0.9 ? 'NEXT: CH. 03  ·  THE BEST-OPTION FREEZE' : 'TOO MANY “BEST” OPTIONS',
      CX, 796, '600 20px "Spline Sans Mono", monospace', P.violet, { maxW: 520 },
    );
  }

  // ---------------- 15-SHOT TIMELINE ----------------
  const shots = [
    {
      id: 'P2_S01_Keycap02', at: 0, end: tQuiz, layout: 'centered-card', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Toll two: The Planning Illusion.',
      note: 'Spoken Toll Two title card (2.86s): Paper keycap 02 + Clinical Blue THE PLANNING ILLUSION.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintKeycap02(ctxOf(), t),
    },
    {
      id: 'P2_S01B_QuickQuiz', at: tQuiz, end: tWrong, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Quick quiz.',
      note: 'Attention-grabbing Paper flash: spinning stopwatch ? emblem + starburst + QUICK QUIZ slam.',
      cam: { from: { zoom: 1.08 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintQuickQuiz(ctxOf(), t),
    },
    {
      id: 'P2_S01C_HowWrong', at: tWrong, end: tS02, layout: 'close-up', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'How wrong is your next deadline?',
      note: 'Attention-grabbing Ink->Crimson error gauge whipping +10%->+150%?! + shaking DEADLINE: ??? badge.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintHowWrong(ctxOf(), t),
    },
    {
      id: 'P2_S02_StudyTrio', at: tS02, end: tS03, layout: 'timeline', bg: P.paper,
      note: '3 verified B&W portraits of Roger Buehler, Dale Griffin & Michael Ross (1994) + sliding curved arrow.',
      cam: { from: { zoom: 1.0, y: -4 }, to: { zoom: 1.045, y: 6 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS02, tS02 + 0.28, (u) => u);
        if (wp < 1) paintHowWrong(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintStudyTrio(ctx, t), { barColor: P.blue });
      },
    },
    {
      id: 'P2_S03_ThesisPredict', at: tS03, end: tS04, layout: 'editorial', bg: P.ink,
      note: 'Honors thesis blueprint track (0-60d) halting neatly at Clinical Blue 33.9 DAYS.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.055 } },
      draw: ({ t }) => paintThesisPredict(ctxOf(), t),
    },
    {
      id: 'P2_S04_RealityCheck', at: tS04, end: tS05, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Now check reality.',
      note: 'Hard Ink->Paper polarity flip + Cortisol Crimson full-bleed whip slash.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintRealityCheck(ctxOf(), t),
    },
    {
      id: 'P2_S05_Actual55Days', at: tS05, end: tS06, layout: 'split', bg: P.ink,
      note: '33.9d finish notch shatters with geometric shards; Crimson bar hits 55.5d + 30% ring + WORST-CASE MISSED.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintActual55Days(ctxOf(), t),
    },
    {
      id: 'P2_S06_JustStudents', at: tS06, end: tS07, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Just college students?',
      note: 'Kinetic scale-snap micro-rehook into Sydney Opera House proof.',
      cam: { from: { zoom: 1.06 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintJustStudents(ctxOf(), t),
    },
    {
      id: 'P2_S07_OperaHouse', at: tS07, end: tS08, layout: 'establishing', bg: P.ink,
      note: 'Real Wikimedia Sydney Opera House photograph + Blue $7M/4yr flipping to Crimson $102M/14+yr overrun.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS07, tS07 + 0.30, (u) => u);
        if (wp < 1) paintJustStudents(ctx, t);
        drawCircleMaskReveal(ctx, CX, 380, wp, () => paintOperaHouse(ctx, t), { maxR: 1240, ringColor: P.blue, ringW: 14 });
      },
    },
    {
      id: 'P2_S08_PlanningFallacy', at: tS08, end: tS09, layout: 'centered-card', bg: P.paper,
      captionOwner: 'motion',
      motionText: "That's the Planning Fallacy.",
      note: 'Label-after-proof Clinical Blue editorial stamp + snapping drafting crosshair wings.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintPlanningFallacy(ctxOf(), t),
    },
    {
      id: 'P2_S09_InsideView', at: tS09, end: tS10, layout: 'grid', bg: P.ink,
      note: 'Inside View FANTASY TUESDAY blueprint schedule + 3 live flipping status chips.',
      cam: { from: { zoom: 1.0, y: 6 }, to: { zoom: 1.045, y: -4 } },
      draw: ({ t }) => paintInsideView(ctxOf(), t),
    },
    {
      id: 'P2_S10_FakeRelief', at: tS10, end: tS11, layout: 'asymmetric', bg: P.paper,
      note: 'Color-coded schedule cracks under Crimson FAKE RELIEF + 0% progress meter (Bridge Short #1 cut point).',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS10, tS10 + 0.28, (u) => u);
        if (wp < 1) paintInsideView(ctx, t);
        drawDiagonalWipe(ctx, wp, () => paintFakeRelief(ctx, t), { accent: P.crimson, angle: 360 });
      },
    },
    {
      id: 'P2_S11_OneEquation', at: tS11, end: tS12, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'One equation kills the illusion.',
      note: 'Master post-Bridge resume kinetic slam + full-bleed Clinical Blue whip slash.',
      cam: { from: { zoom: 1.06 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintOneEquation(ctxOf(), t),
    },
    {
      id: 'P2_S12_ReframeQuestions', at: tS12, end: tS13, layout: 'editorial', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Stop asking, How fast could I finish this? Start asking, How long did it take last time?',
      note: '2-phase open kinetic reframe slashing fantasy speed -> highlighting LAST TIME?.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => paintReframeQuestions(ctxOf(), t),
    },
    {
      id: 'P2_S13_Multiplier16', at: tS13, end: tS14, layout: 'network', bg: P.ink,
      note: 'Outside View monumental × 1.6 badge + elastic blueprint bar stretching 10d -> 16d (+60% buffer).',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintMultiplier16(ctxOf(), t),
    },
    {
      id: 'P2_S14_HonestTimeline', at: tS14, end: tS15, layout: 'timeline', bg: P.paper,
      note: '16-day honest timeline absorbs BREAK/PING/LOW E disruption blocks cleanly -> HONEST TIMELINE lock.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS14, tS14 + 0.24, (u) => u);
        if (wp < 1) paintMultiplier16(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintHonestTimeline(ctx, t), { barColor: P.blue, upward: true });
      },
    },
    {
      id: 'P2_S15_Ch3DoorFan', at: tS15, end: DUR, layout: 'mirror', bg: P.ink,
      note: 'Neural Violet tease: 8 radial flat Paper door slits + hesitating cursor freezing -> NEXT: CH.03.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.055 } },
      draw: ({ t }) => paintCh3DoorFan(ctxOf(), t),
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
    { t: 0.08, type: 'switch_toggle', gain: 0.72 },
    { t: 0.22, type: 'type_mech', gain: 0.70 },
    { t: tQuiz - 0.06, type: 'sub_drop', gain: 0.72 },
    { t: wQuick - 0.02, type: 'tick_clock', gain: 0.72 },
    { t: wQuiz - 0.04, type: 'slam_stamp', gain: 0.70 },
    { t: tWrong - 0.06, type: 'riser_short', gain: 0.66 },
    { t: wWrong - 0.04, type: 'hit_verdict', gain: 0.74 },
    { t: wDeadline - 0.05, type: 'slam_stamp', gain: 0.72 },
    { t: tS02 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wRoger - 0.30, type: 'shutter_snap', gain: 0.60 },
    { t: wDale - 0.30, type: 'shutter_snap', gain: 0.60 },
    { t: wMichael - 0.30, type: 'shutter_snap', gain: 0.60 },
    { t: w1994 - 0.06, type: 'slam_stamp', gain: 0.60 },
    { t: w1994 + 0.14, type: 'whoosh_tight', gain: 0.56 },
    { t: tS03 - 0.06, type: 'whoosh_tight', gain: 0.60 },
    { t: w33 - 0.05, type: 'data_ping', gain: 0.62 },
    { t: tS04 - 0.07, type: 'sub_drop', gain: 0.72 },
    { t: wReality + 0.01, type: 'strike_slash', gain: 0.72 },
    { t: tS05 - 0.06, type: 'whoosh_tight', gain: 0.64 },
    { t: w55 - 0.06, type: 'hit_verdict', gain: 0.74 },
    { t: wThirty - 0.05, type: 'data_ping', gain: 0.56 },
    { t: wMissed - 0.06, type: 'slam_stamp', gain: 0.68 },
    { t: tS06 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: tS07 - 0.07, type: 'shutter_snap', gain: 0.64 },
    { t: wFour - 0.04, type: 'tick_clock', gain: 0.50 },
    { t: wSeven - 0.04, type: 'tick_clock', gain: 0.50 },
    { t: wOpened - 0.06, type: 'riser_short', gain: 0.54 },
    { t: wHundred - 0.05, type: 'hit_verdict', gain: 0.74 },
    { t: tS08 - 0.07, type: 'paper_slide', gain: 0.60 },
    { t: wPlanning - 0.04, type: 'slam_stamp', gain: 0.64 },
    { t: tS09 - 0.07, type: 'switch_toggle', gain: 0.62 },
    { t: wBreaks - 0.05, type: 'cursor_click', gain: 0.56 },
    { t: wInterrupts - 0.05, type: 'cursor_click', gain: 0.56 },
    { t: wEnergy - 0.05, type: 'data_ping', gain: 0.56 },
    { t: tS10 - 0.07, type: 'whoosh_tight', gain: 0.64 },
    { t: wFake - 0.06, type: 'strike_slash', gain: 0.70 },
    { t: wFake + 0.04, type: 'slam_stamp', gain: 0.66 },
    { t: tS11 - 0.08, type: 'sub_drop', gain: 0.74 },
    { t: wKills + 0.01, type: 'strike_slash', gain: 0.70 },
    { t: tS12 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wFast + 0.54, type: 'strike_slash', gain: 0.64 },
    { t: wLast - 0.14, type: 'glass_chime', gain: 0.58 },
    { t: tS13 - 0.07, type: 'switch_toggle', gain: 0.64 },
    { t: wMultiply - 0.05, type: 'riser_short', gain: 0.52 },
    { t: wSix2 - 0.04, type: 'resolve_tone', gain: 0.62 },
    { t: tS14 - 0.07, type: 'whoosh_tight', gain: 0.60 },
    { t: wSurvives - 0.80, type: 'thump_editorial', gain: 0.54 },
    { t: wSurvives - 0.50, type: 'thump_editorial', gain: 0.54 },
    { t: wSurvives - 0.20, type: 'thump_editorial', gain: 0.56 },
    { t: wHonest - 0.06, type: 'slam_stamp', gain: 0.62 },
    { t: tS15 - 0.07, type: 'metal_latch', gain: 0.62 },
    { t: wFreeze - 0.05, type: 'slam_stamp', gain: 0.66 },
  ];

  const qualityCues = [
    { id: 'p2_s01b_quiz', at: tQuiz + 0.04, by: wQuiz + 0.28, bounds: [700, 220, 520, 560] },
    { id: 'p2_s01c_wrong', at: tWrong + 0.06, by: wDeadline + 0.22, bounds: [680, 180, 560, 680] },
    { id: 'p2_s02_trio', at: wRoger - 0.15, by: w1994 + 0.30, bounds: [700, 320, 520, 360] },
    { id: 'p2_s03_predict', at: wBest - 0.15, by: w33 + 1.00, bounds: [700, 480, 520, 290] },
    { id: 'p2_s04_reality', at: wReality - 0.14, by: wReality + 0.35, bounds: [680, 440, 560, 260] },
    { id: 'p2_s05_shatter', at: w55 - 0.20, by: wMissed + 0.35, bounds: [690, 250, 540, 580] },
    { id: 'p2_s07_opera', at: wOpened - 0.12, by: wHundred + 0.60, bounds: [700, 540, 520, 310] },
    { id: 'p2_s08_label', at: wPlanning - 0.16, by: wPlanning + 0.55, bounds: [680, 420, 560, 300] },
    { id: 'p2_s09_chips', at: wBreaks - 0.20, by: wEnergy + 0.30, bounds: [690, 690, 540, 100] },
    { id: 'p2_s10_fake', at: wFake - 0.12, by: wFake + 0.38, bounds: [710, 330, 500, 200] },
    { id: 'p2_s11_slash', at: wKills - 0.10, by: wKills + 0.42, bounds: [680, 440, 560, 300] },
    { id: 'p2_s12_reframe', at: wLast - 0.25, by: wLast + 0.35, bounds: [680, 540, 560, 160] },
    { id: 'p2_s13_mult16', at: wMultiply - 0.15, by: wSix2 + 0.45, bounds: [700, 640, 520, 120] },
    { id: 'p2_s14_bumps', at: wSurvives - 0.85, by: wHonest + 0.25, bounds: [700, 450, 520, 380] },
    { id: 'p2_s15_freeze', at: wFreeze - 0.14, by: wFreeze + 0.35, bounds: [700, 400, 520, 340] },
  ];

  return {
    shots,
    cues,
    qualityCues,
    drawCaption: drawCorridorCaption,
  };
});
