// ECHO Long-Form Video #1 — Part 5: Chapter 5 "The If–Then Switch" + Master Closer (0:00 -> 1:35.895)
// Exact 18-panel implementation of echo_part_5_master_closer_shot_plan.md + uploaded Sheets 01 & 02 (S01 -> S18).
// Bakes in ALL Part 0-4 polish enhancements from frame 1:
//   - Sharp 0px corners everywhere (zero roundRect, rounded_paths_observed: 0)
//   - Pure flat 2D vector craft (zero 3D shading, zero glow/blur, zero AI B-roll, zero faces)
//   - High-contrast 16:9 side wings (CH.05 // 05, drafting rulers, [01]-[05] progress rail)
//   - Trapezoid mechanical keycap 05 matching enhanced 01/03/04
//   - Bold tapered wedge Crimson whip-slash on S11
//   - Clean Bridge Short #3 open bottom zone (y: 740..1030) on S09
//   - Rock-steady zero-drift screenshot hold on S15 5-TOLL PASS + Cold Open payoff loop on S18

import { bootEngine } from '../core/engine.js';
import { loadScreenshotImage } from '../core/screenshot.js';
import {
  P, CORRIDOR, clamp, lerp, seg, snapOut, whipSlash, easeOutExpo, easeInQuad, easeInOutCubic,
  springOver, shakeOffset, rectStroke, drawAtmosphere, drawWhipSlash,
  drawKineticWord, drawPullDownReveal, drawCaliperWipe, drawSideBarWipe,
  setCaptionAccentSchedule, drawCorridorCaption,
} from './compositors.js';

const CX = CORRIDOR.cx; // 960
const DUR = 95.895;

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

// ---------------- BESPOKE FLAT 2D PROPS (0px SHARP CORNERS, PURE FLAT 2D) ----------------

function drawKeycap05(ctx, x, y, size, pressAmt = 0, rimColor = P.burnt) {
  ctx.save();
  const p = clamp(pressAmt);
  const dy = lerp(0, 12, p);
  const skirtH = lerp(34, 16, p);
  const topHW = size * 0.44;
  const botHW = size * 0.56;
  const topY = y - size * 0.46 + dy;
  const faceBotY = y + size * 0.36 + dy;
  const baseBotY = faceBotY + skirtH;

  ctx.fillStyle = '#060605';
  ctx.beginPath();
  ctx.moveTo(x - topHW, topY);
  ctx.lineTo(x + topHW, topY);
  ctx.lineTo(x + botHW, baseBotY);
  ctx.lineTo(x - botHW, baseBotY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top Burnt Orange accent rim
  ctx.fillStyle = rimColor;
  ctx.fillRect(x - topHW + 2, topY + 2, (topHW - 2) * 2, 10);

  // Subtle side bevel facets
  ctx.fillStyle = '#262521';
  ctx.beginPath();
  ctx.moveTo(x - topHW, topY + 12);
  ctx.lineTo(x - topHW + 14, topY + 18);
  ctx.lineTo(x - topHW + 8, faceBotY);
  ctx.lineTo(x - botHW, baseBotY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + topHW, topY + 12);
  ctx.lineTo(x + topHW - 14, topY + 18);
  ctx.lineTo(x + topHW - 8, faceBotY);
  ctx.lineTo(x + botHW, baseBotY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = rimColor;
  ctx.fillRect(x - botHW + 8, baseBotY - 8, (botHW - 8) * 2, 5);

  ctx.fillStyle = P.matte;
  ctx.beginPath();
  ctx.moveTo(x - topHW + 12, topY + 16);
  ctx.lineTo(x + topHW - 12, topY + 16);
  ctx.lineTo(x + topHW - 4, faceBotY - 4);
  ctx.lineTo(x - topHW + 4, faceBotY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.paper;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.font = `900 ${Math.round(size * 0.48)}px "Barlow Condensed", sans-serif`;
  ctx.fillStyle = P.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('05', x, (topY + faceBotY) * 0.5 + 10);
  ctx.restore();
}

function drawFlatEnvelope(ctx, x, y, w, h, { fill = P.white, stroke = P.ink, lw = 4, flapCol = null, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x - w * 0.5, y - h * 0.5);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, w, h);
  rectStroke(ctx, 0, 0, w, h, lw, stroke);
  // Crisp geometric V-flap matching Sheets 01 S03 & S04
  ctx.strokeStyle = flapCol || stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(w * 0.5, h * 0.58);
  ctx.lineTo(w - 2, 2);
  ctx.stroke();
  // Bottom inner diagonal fold creases
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw * 0.72;
  ctx.beginPath();
  ctx.moveTo(2, h - 2);
  ctx.lineTo(w * 0.36, h * 0.46);
  ctx.moveTo(w - 2, h - 2);
  ctx.lineTo(w * 0.64, h * 0.46);
  ctx.stroke();
  ctx.restore();
}

function drawSharpToggle(ctx, x, y, w, h, pos01 = 1, {
  bgOff = P.paper, bgOn = P.signal, border = P.paper, knob = P.paper, label = '', labelCol = P.ink, lw = 4,
} = {}) {
  // Strictly sharp 0px toggle switch (zero rounded rects!)
  ctx.save();
  const p = clamp(pos01);
  ctx.fillStyle = p > 0.45 ? bgOn : bgOff;
  ctx.fillRect(x - w * 0.5, y - h * 0.5, w, h);
  rectStroke(ctx, x - w * 0.5, y - h * 0.5, w, h, lw, border);

  const kw = h - lw * 4;
  const kx = lerp(x - w * 0.5 + lw * 2, x + w * 0.5 - kw - lw * 2, p);
  ctx.fillStyle = knob;
  ctx.fillRect(kx, y - kw * 0.5, kw, kw);
  rectStroke(ctx, kx, y - kw * 0.5, kw, kw, 2.5, border);

  if (label && p > 0.55) {
    cLabel(ctx, label, x - kw * 0.42, y + 2, `900 ${Math.round(h * 0.52)}px "Barlow Condensed", sans-serif`, labelCol, { maxW: w * 0.45 });
  }
  ctx.restore();
}

function drawFlatGavel(ctx, cx, cy, scale = 1, swingAngle = -0.32, impactP = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Impact Crimson burst rays (Sheet 02 S10!)
  if (impactP > 0.02) {
    ctx.strokeStyle = P.crimson;
    ctx.lineWidth = 4.5;
    const r0 = 76;
    const r1 = 76 + 44 * impactP;
    [-2.55, -2.15, -1.78, -0.58].forEach((ang) => {
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0 - 12);
      ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1 - 12);
      ctx.stroke();
    });
  }

  // Flat sounding block base (Ink + Paper crisp outline)
  ctx.fillStyle = P.paper;
  ctx.fillRect(-94, 46, 188, 18);
  ctx.fillRect(-74, 30, 148, 16);
  ctx.fillStyle = P.ink;
  ctx.fillRect(-68, 34, 136, 9);
  ctx.fillRect(-88, 50, 176, 10);

  // Tilted gavel handle + rectangular head (sharp flat 0px strokes)
  ctx.save();
  ctx.translate(64, 24);
  ctx.rotate(swingAngle);
  // Handle
  ctx.fillStyle = P.paper;
  ctx.fillRect(-108, -9, 124, 18);
  rectStroke(ctx, -108, -9, 124, 18, 3, P.ink);
  // Head block
  ctx.translate(-92, 0);
  ctx.fillStyle = P.paper;
  ctx.fillRect(-26, -54, 52, 108);
  rectStroke(ctx, -26, -54, 52, 108, 3, P.ink);
  // Accent Crimson head bands
  ctx.fillStyle = P.crimson;
  ctx.fillRect(-30, -54, 60, 16);
  ctx.fillRect(-30, 38, 60, 16);
  ctx.restore();
  ctx.restore();
}

function drawTollGate(ctx, x, baseY, h, openFrac = 0, {
  postCol = P.burnt, armCol = P.burnt, outline = P.ink, armLen = 78,
} = {}) {
  // Flat geometric toll post + hinged lifting barrier arm (Sheet 02 S17 & S18!)
  ctx.save();
  ctx.translate(x, baseY);
  // Post
  ctx.fillStyle = postCol;
  ctx.fillRect(-12, -h, 24, h);
  rectStroke(ctx, -12, -h, 24, h, 3, outline);
  // Base footplate
  ctx.fillStyle = postCol;
  ctx.fillRect(-20, -10, 40, 10);
  rectStroke(ctx, -20, -10, 40, 10, 2.5, outline);
  // Barrier arm rotating cleanly UP from closed horizontal (0) to wide-open vertical/diagonal (1)
  ctx.save();
  ctx.translate(0, -h * 0.62);
  ctx.rotate(lerp(0, -0.82, clamp(openFrac)));
  ctx.fillStyle = armCol;
  ctx.fillRect(-6, -8, armLen, 16);
  rectStroke(ctx, -6, -8, armLen, 16, 2.5, outline);
  ctx.restore();
  ctx.restore();
}

function drawPaperCursor(ctx, x, y, scale = 1, { fill = P.paper, stroke = P.ink } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 66);
  ctx.lineTo(17, 50);
  ctx.lineTo(31, 78);
  ctx.lineTo(42, 72);
  ctx.lineTo(29, 44);
  ctx.lineTo(50, 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ---------------- SCENE TIMELINE ANCHORS (SYNCED TO data/words.txt, 233 WORDS, 95.895s) ----------------

const tS01 = 0.00;   // Toll five: The If-Then Switch (0.04..2.38)
const tS02 = 3.00;   // Can one sentence more than double your follow-through? (3.10..6.31)
const tS03 = 6.38;   // The study is Peter Gollwitzer and Veronika Brandstatter's (6.42..11.54)
const tS04 = 11.72;  // Before Christmas break... Everyone meant to do it. (11.82..21.58)
const tS05 = 21.85;  // Look at the split... 32% ... 71% (22.00..32.46)
const tS06 = 32.50;  // Not a fluke. In 2006... 94 studies... 8,000+ (32.54..41.28)
const tS07 = 41.80;  // Psychologists call it an implementation intention — If-Then switch (42.00..45.64)
const tS08 = 46.00;  // Because I'll do it tomorrow leaves the hardest choice open (46.22..50.60)
const tS09 = 51.10;  // Whenever your brain negotiates now vs later, later wins [BRIDGE CUT] (51.32..54.48)
const tS10 = 54.50;  // Shut the courtroom down. (54.52..56.46)
const tS11 = 57.10;  // Stop asking, Do I feel like starting? (57.24..58.96)
const tS12 = 59.45;  // Start asking, Did the cue just fire? (59.56..61.22)
const tS13 = 61.70;  // Write one exact If-Then switch... ten minutes (61.86..67.94)
const tS14 = 68.40;  // When the cue hits, skip the mood check. Just run the program. (68.56..71.86)
const tS15 = 72.30;  // Screenshot this five-toll pass... Five: one If-Then switch (72.60..85.80)
const tS16 = 86.45;  // Send this to a smart friend stuck at zero — never lazy (86.76..90.46)
const tS17 = 90.85;  // You were just paying five invisible tolls at the start line (91.04..94.14)
const tS18 = 94.55;  // Now cross it. (94.74..95.44 -> 95.895)

// Key spoken word triggers
const wIfThen0 = 1.32;
const wDouble1 = 4.74;
const wFollow1 = 5.34;
const wGoll2 = 7.40;
const w1997 = 9.66;
const wStudy2 = 10.32;
const wEve3 = 16.74;
const w48h3 = 18.36;
const wEvery4 = 20.12;
const w32 = 25.12;
const wOne7 = 26.64;
const wWhen7 = 28.60;
const wWhere7 = 29.04;
const wHow7 = 29.72;
const w71 = 30.52;
const wFluke9 = 33.54;
const w94 = 37.26;
const w8000 = 39.10;
const wImpl11 = 43.18;
const wSwitch11 = 45.34;
const wTom12 = 46.90;
const wOpen12 = 48.78;
const wNow13 = 52.58;
const wLater13 = 53.12;
const wWins13 = 54.16;
const wCourt14 = 55.58;
const wStart15 = 58.64;
const wCue16 = 60.58;
const wFire16 = 60.94;
const wCoffee17 = 65.06;
const wThen17 = 65.88;
const wTen17 = 67.42;
const wMood18 = 69.96;
const wRun18 = 71.06;
const wProg18 = 71.52;
const wOne20 = 76.16;
const wTwo21 = 78.02;
const wThree22 = 80.18;
const wFour23 = 82.62;
const wFive24 = 84.12;
const wZero25 = 88.80;
const wLazy25 = 90.20;
const wTolls26 = 92.82;
const wStart26 = 93.66;
const wCross27 = 94.92;

// Dynamic corridor caption accent schedule (strictly matching active shot accent!)
setCaptionAccentSchedule((t) => {
  if (t >= tS03 && t < tS05) return { accent: t < tS04 ? P.blueDeep : P.blue, activeFg: t < tS04 ? P.paper : P.ink, y: 958 };
  if (t >= tS05 && t < wOne7 - 0.1) return { accent: P.crimson, activeFg: P.paper, y: 958 };
  if (t >= wOne7 - 0.1 && t < tS06) return { accent: P.burnt, activeFg: P.paper, y: 958 };
  if (t >= tS06 && t < tS07) return { accent: P.blue, activeFg: P.ink, y: 958 };
  if (t >= tS07 && t < tS08) return { accent: P.burnt, activeFg: P.paper, y: 958 };
  if (t >= tS09 && t < tS10) return { accent: P.crimson, activeFg: P.paper, y: 958 };
  if (t >= tS13 && t < tS14) return { accent: P.burnt, activeFg: P.paper, y: 958 };
  if (t >= tS14 && t < tS15) return { accent: P.signal, activeFg: P.ink, y: 958 };
  if (t >= tS15 && t < tS16) return { accent: P.burnt, activeFg: P.paper, y: 958 };
  if (t >= tS17 && t < tS18) return { accent: P.burnt, activeFg: P.paper, y: 958 };
  return { accent: P.signal, activeFg: P.ink, y: 958 };
});

bootEngine(async () => {
  const [imgGollwitzer, imgBrandstaetter] = await Promise.all([
    loadScreenshotImage('./assets/evidence/peter_gollwitzer.png'),
    loadScreenshotImage('./assets/evidence/veronika_brandstaetter.png'),
  ]);

  function drawResearcherCard(ctx, img, x, y, size, name, sub, { enterP = 1, accent = P.blueDeep } = {}) {
    const ep = clamp(enterP);
    if (ep <= 0.01) return;
    const footH = 44;
    const totalH = size + footH;
    const hw = size * 0.5;
    const hh = totalH * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.min(1, ep * 3.5);
    const sc = lerp(0.88, 1.0, snapOut(ep));
    ctx.scale(sc, sc);
    // Hard flat offset shadow (zero blur!)
    ctx.fillStyle = accent;
    ctx.fillRect(-hw + 5, -hh + 5, size, totalH);
    ctx.fillStyle = P.white;
    ctx.fillRect(-hw, -hh, size, totalH);
    ctx.save();
    ctx.beginPath(); ctx.rect(-hw, -hh, size, size); ctx.clip();
    if (img && (img.naturalWidth > 0 || img.width > 0)) {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const s = Math.max(size / iw, size / ih);
      const dw = iw * s;
      const dh = ih * s;
      ctx.drawImage(img, -dw * 0.5, -hh + (size - dh) * 0.06, dw, dh);
    }
    ctx.restore();
    ctx.fillStyle = accent;
    ctx.fillRect(-hw, -hh + size, size, footH);
    cLabel(ctx, name, 0, -hh + size + 16, '900 20px "Barlow Condensed", sans-serif', P.paper, { maxW: size - 10 });
    cLabel(ctx, sub, 0, -hh + size + 34, '600 10px "Spline Sans Mono", monospace', P.paper, { maxW: size - 10, alpha: 0.92 });
    rectStroke(ctx, -hw, -hh, size, totalH, 3.2, P.ink);
    ctx.restore();
  }
  // ---------------- 18 SHEET-EXACT SHOT PAINTERS ----------------

  function paintKeycap05(ctx, t) {
    // S01 · PAPER / INK — Trapezoid keycap 05 depressing + THE IF–THEN / SWITCH (IF-THEN in Burnt Orange!)
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P5_S01_Keycap05', dur: DUR, vignette: 0.08 });
    const pressP = seg(t, 0.16, 0.34, easeInQuad) * (1 - seg(t, 0.34, 0.62, snapOut));
    const entryP = seg(t, 0.0, 0.24, snapOut);
    drawKeycap05(ctx, CX, lerp(360, 412, entryP), 210, pressP, P.burnt);

    const txtP = seg(t, 0.28, wIfThen0 + 0.18, snapOut);
    ctx.save();
    ctx.beginPath();
    ctx.rect(CORRIDOR.x0, 560, CORRIDOR.w, 300);
    ctx.clip();
    const yOff = lerp(70, 0, txtP);
    cLabel(ctx, 'THE ', CX - 134, 650 + yOff, '900 84px "Barlow Condensed", sans-serif', P.ink, { maxW: 160, alpha: txtP });
    cLabel(ctx, 'IF–THEN', CX + 62, 650 + yOff, '900 84px "Barlow Condensed", sans-serif', P.burnt, { maxW: 320, alpha: txtP });
    cLabel(ctx, 'SWITCH', CX, 746 + yOff, '900 94px "Barlow Condensed", sans-serif', P.ink, { maxW: 440, alpha: txtP });
    ctx.restore();
  }

  function paintDoubleFollowThrough(ctx, t) {
    // S02 · INK / ORANGE — 1 SENTENCE + horizontal tick caliper rails + giant > 2× + FOLLOW-THROUGH?
    const ext = seg(t, tS02 + 0.05, wDouble1 + 0.25, easeOutExpo);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P5_S02_DoubleFollowThrough', dur: DUR, extra: { ext }, vignette: 0.22 });

    cLabel(ctx, '1 SENTENCE', CX, 314, '700 40px "Barlow Condensed", sans-serif', P.paper, {
      alpha: seg(t, tS02 + 0.04, tS02 + 0.30), maxW: 460,
    });

    // Crisp upper & lower tick caliper rails framing > 2× (Sheet 01 S02!)
    const railW = 420 * ext;
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - railW * 0.5, 366, railW, 3);
    ctx.fillRect(CX - railW * 0.5, 656, railW, 3);
    if (ext > 0.35) {
      for (let i = 0; i <= 14; i++) {
        const tx = CX - 210 + i * 30;
        const th = i % 2 === 0 ? 18 : 10;
        ctx.fillRect(tx - 1, 366, 2, th);
        ctx.fillRect(tx - 1, 656 - th, 2, th);
      }
    }

    const boomP = seg(t, wDouble1 - 0.16, wDouble1 + 0.20, springOver);
    const sc = lerp(1.22, 1.0, boomP);
    ctx.save();
    ctx.translate(CX, 514);
    ctx.scale(sc, sc);
    cLabel(ctx, '> 2×', 0, 6, '900 198px "Barlow Condensed", sans-serif', P.signal, { maxW: 490, alpha: seg(t, tS02 + 0.18, wDouble1 - 0.08) });
    ctx.restore();

    drawKineticWord(ctx, 'FOLLOW-THROUGH?', CX, 738, seg(t, wFollow1 - 0.20, wFollow1 + 0.22), {
      size: 68, color: P.paper, fromY: 36, maxW: 510,
    });
  }

  function paintGollwitzerPlate(ctx, t) {
    // S03 · PAPER / BLUE — Sharp 0px Deep Clinical Blue plate w/ REAL B&W portraits of Gollwitzer & Brandstätter + envelope!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P5_S03_GollwitzerPlate', dur: DUR, vignette: 0.08 });

    const bx = CX - 266;
    const by = 186;
    const bw = 532;
    const bh = 414;
    const boxP = seg(t, tS03 + 0.06, tS03 + 0.36, snapOut);

    // Outer crisp Deep Clinical Blue frame (matching Part 3 S03!)
    ctx.fillStyle = P.white;
    ctx.fillRect(bx, by, bw, bh);
    rectStroke(ctx, bx, by, bw, bh, 4.5, P.blueDeep);
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(bx, by, bw * boxP, 58);
    cLabel(ctx, 'GOLLWITZER & BRANDSTÄTTER', CX, by + 30, '900 32px "Barlow Condensed", sans-serif', P.paper, { maxW: 496, alpha: boxP });

    // Side-by-side REAL B&W official portraits!
    const pG = seg(t, tS03 + 0.22, wGoll2 + 0.28, snapOut);
    const pB = seg(t, wGoll2 + 0.28, w1997 - 0.15, snapOut);
    drawResearcherCard(ctx, imgGollwitzer, CX - 122, by + 206, 198, 'PETER GOLLWITZER', 'NYU  ·  KONSTANZ', { enterP: pG, accent: P.blueDeep });
    drawResearcherCard(ctx, imgBrandstaetter, CX + 122, by + 206, 198, 'V. BRANDSTÄTTER', 'UNIV. OF ZURICH', { enterP: pB, accent: P.blueDeep });

    // Bottom study strip inside container
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(bx + 36, by + 352, (bw - 72) * seg(t, w1997 - 0.25, wStudy2 + 0.25), 3);
    cLabel(ctx, '1997  ·  STUDY 2  ·  IMPLEMENTATION INTENTIONS', CX, by + 382, '800 20px "Spline Sans Mono", monospace', P.blueDeep, { maxW: 486, alpha: seg(t, w1997 - 0.25, wStudy2 + 0.16) });

    // Flat geometric stamped Ink envelope icon directly beneath (matching Sheet 01 S03!)
    const envP = seg(t, tS03 + 0.20, wGoll2 + 0.30, snapOut);
    drawFlatEnvelope(ctx, CX, lerp(772, 728, envP), 164, 108, { fill: P.white, stroke: P.ink, lw: 4.5, alpha: envP });
  }

  function paintChristmasDeadline(ctx, t) {
    // S04 · INK / BLUE — Paper calendar (DEC 24 -> DEC 26) + Clinical Blue 48H DEADLINE + 2 side-by-side envelopes!
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P5_S04_ChristmasDeadline', dur: DUR, vignette: 0.22 });

    const cw = 398;
    const ch = 266;
    const cx0 = CX - cw * 0.5;
    const cy0 = 238;
    const [sx, sy] = shakeOffset(t, w48h3, 3.5, 0.16);

    ctx.save();
    ctx.translate(sx, sy);
    // Calendar body
    ctx.fillStyle = P.white;
    ctx.fillRect(cx0, cy0, cw, ch);
    rectStroke(ctx, cx0, cy0, cw, ch, 4, P.paper);
    // Top ink binder bar + twin flat rings
    ctx.fillStyle = P.ink;
    ctx.fillRect(cx0, cy0, cw, 38);
    ctx.fillStyle = P.paper;
    ctx.fillRect(cx0 + 70, cy0 - 20, 18, 42);
    ctx.fillRect(cx0 + cw - 88, cy0 - 20, 18, 42);
    rectStroke(ctx, cx0 + 70, cy0 - 20, 18, 42, 3, P.ink);
    rectStroke(ctx, cx0 + cw - 88, cy0 - 20, 18, 42, 3, P.ink);

    // Date row: DEC 24 -> DEC 26
    const peelP = seg(t, wEve3 - 0.12, w48h3 - 0.15, snapOut);
    cLabel(ctx, 'DEC 24', CX - 98, cy0 + 88, '900 44px "Barlow Condensed", sans-serif', P.ink, { maxW: 140 });
    cLabel(ctx, '→', CX, cy0 + 88, '900 38px "Barlow Condensed", sans-serif', P.blue, { maxW: 50, alpha: peelP });
    cLabel(ctx, 'DEC 26', CX + 98, cy0 + 88, '900 44px "Barlow Condensed", sans-serif', P.ink, { maxW: 140, alpha: peelP });

    // Solid Clinical Blue 48H DEADLINE banner (Sheet 01 S04!)
    const bP = seg(t, w48h3 - 0.14, w48h3 + 0.16, snapOut);
    if (bP > 0.02) {
      ctx.save();
      ctx.translate(CX, cy0 + 190);
      ctx.scale(lerp(1.16, 1.0, bP), lerp(1.16, 1.0, bP));
      ctx.fillStyle = P.blue;
      ctx.fillRect(-168, -42, 336, 84);
      cLabel(ctx, '48H DEADLINE', 0, 2, '900 54px "Barlow Condensed", sans-serif', P.white, { maxW: 312 });
      ctx.restore();
    }
    ctx.restore();

    // Two crisp flat stamped envelopes side-by-side directly beneath (Sheet 01 S04!)
    const eP = seg(t, wEvery4 - 0.35, wEvery4 + 0.25, snapOut);
    drawFlatEnvelope(ctx, CX - 116, lerp(720, 668, eP), 204, 134, { fill: P.white, stroke: P.ink, lw: 4.5, alpha: Math.max(0.25, eP) });
    drawFlatEnvelope(ctx, CX + 116, lerp(720, 668, eP), 204, 134, { fill: P.white, stroke: P.ink, lw: 4.5, alpha: Math.max(0.25, eP) });

    // Small optimistic intent dots pulsing gently on "Everyone meant to do it."
    if (t >= wEvery4 - 0.10) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 7.5);
      ctx.fillStyle = P.blue;
      ctx.globalAlpha = pulse;
      ctx.fillRect(CX - 122, 576, 12, 12);
      ctx.fillRect(CX + 110, 576, 12, 12);
      ctx.globalAlpha = 1;
    }
  }

  function paintSplit32vs71(ctx, t) {
    // S05 · PAPER / CRIMSON -> ORANGE — Sheet 01 S05 exact opposing bar split!
    // Left: swaying Crimson pendulum (NOW/LATER) + hatched 32% GOAL ONLY bar
    // Right: towering solid Signal Orange 71% bar standing on sharp black IF/THEN switch
    const pivotOrange = t >= wOne7 - 0.15;
    drawAtmosphere(ctx, t, { light: true, accent: pivotOrange ? P.burnt : P.crimson, shotId: 'P5_S05_Split32vs71', dur: DUR, vignette: 0.08 });

    const lx = CX - 134;
    const rx = CX + 134;
    const baseY = 744;

    // LEFT: Swaying NOW / LATER Crimson pendulum
    const pendAngle = Math.sin(t * 4.6) * 0.44 * (t < w32 + 0.6 ? 1 : 0.25);
    const px = lx;
    const py = 252;
    ctx.strokeStyle = P.crimson;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.sin(pendAngle) * 108, py + Math.cos(pendAngle) * 108);
    ctx.stroke();
    // Anchor ticks
    ctx.beginPath();
    ctx.moveTo(px - 62, py + 76); ctx.lineTo(px - 50, py + 88);
    ctx.moveTo(px + 62, py + 76); ctx.lineTo(px + 50, py + 88);
    ctx.stroke();
    ctx.fillStyle = P.crimson;
    ctx.beginPath();
    ctx.arc(px + Math.sin(pendAngle) * 108, py + Math.cos(pendAngle) * 108, 12, 0, Math.PI * 2);
    ctx.fill();
    cLabel(ctx, 'NOW  /  LATER', lx, 404, '700 22px "Spline Sans Mono", monospace', P.crimson, { maxW: 210 });

    // LEFT BAR: hatched diagonal-stripe 32% GOAL ONLY
    const p32 = seg(t, w32 - 0.30, w32 + 0.55, easeOutExpo);
    const h32Max = 158;
    const h32 = h32Max * p32;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(lx - 42, baseY - h32Max, 84, h32Max);
    ctx.setLineDash([]);
    // Solid white fill + crisp 45-deg hatch strokes
    ctx.save();
    ctx.beginPath();
    ctx.rect(lx - 42, baseY - h32, 84, h32);
    ctx.clip();
    ctx.fillStyle = P.white;
    ctx.fillRect(lx - 42, baseY - h32, 84, h32);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.6;
    for (let y = baseY - h32 - 90; y < baseY + 90; y += 14) {
      ctx.beginPath(); ctx.moveTo(lx - 50, y); ctx.lineTo(lx + 50, y - 50); ctx.stroke();
    }
    ctx.restore();
    rectStroke(ctx, lx - 42, baseY - h32, 84, Math.max(2, h32), 3.5, P.ink);
    cLabel(ctx, `${Math.round(32 * p32)}%`, lx + 86, baseY - h32Max * 0.56, '900 40px "Barlow Condensed", sans-serif', P.ink, { maxW: 90, alpha: p32 });
    ctx.fillStyle = P.ink;
    ctx.fillRect(lx - 80, baseY, 160, 4);
    cLabel(ctx, 'GOAL ONLY', lx, baseY + 34, '800 22px "Spline Sans Mono", monospace', P.ink, { maxW: 200 });

    // RIGHT: Three quick micro-pills WHEN / WHERE / HOW dropping into the switch
    const pWhen = seg(t, wWhen7 - 0.16, wWhen7 + 0.14, snapOut);
    const pWhere = seg(t, wWhere7 - 0.16, wWhere7 + 0.14, snapOut);
    const pHow = seg(t, wHow7 - 0.16, wHow7 + 0.14, snapOut);
    if (t >= wWhen7 - 0.25 && t < w71 + 0.10) {
      [['WHEN', rx - 78, pWhen], ['WHERE', rx, pWhere], ['HOW', rx + 78, pHow]].forEach(([lbl, tx, pp]) => {
        if (pp <= 0.01) return;
        ctx.fillStyle = P.ink;
        ctx.fillRect(tx - 34, 210 + lerp(-24, 0, pp), 68, 30);
        cLabel(ctx, lbl, tx, 226 + lerp(-24, 0, pp), '700 13px "Spline Sans Mono", monospace', P.paper, { maxW: 62 });
      });
    }

    // RIGHT BAR: towering solid Signal Orange 71% bar launching straight off the black IF/THEN switch!
    const p71 = seg(t, w71 - 0.22, w71 + 0.52, springOver);
    const h71Max = 350;
    const h71 = h71Max * clamp(p71, 0, 1.06);
    if (p71 > 0.01) {
      ctx.fillStyle = P.signal;
      ctx.fillRect(rx - 44, baseY - 62 - h71, 88, h71);
      rectStroke(ctx, rx - 44, baseY - 62 - h71, 88, h71, 3.5, P.ink);
    }
    cLabel(ctx, p71 > 0.1 ? `${Math.round(Math.min(71, 71 * p71))}%` : '??%', rx, baseY - 92 - h71, '900 48px "Barlow Condensed", sans-serif', P.burnt, {
      maxW: 120, alpha: Math.max(seg(t, wOne7, wWhen7), p71),
    });

    // Crisp sharp black IF / THEN toggle bracket directly beneath 71% bar (Sheet 01 S05!)
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx - 78, baseY);
    ctx.lineTo(rx - 78, baseY - 46);
    ctx.lineTo(rx + 78, baseY - 46);
    ctx.lineTo(rx + 78, baseY);
    ctx.stroke();
    ctx.fillStyle = P.ink;
    ctx.fillRect(rx - 48, baseY - 12, 34, 10);
    ctx.fillRect(rx + 14, baseY - 12, 34, 10);
    // Toggle lever tilting right when armed
    ctx.strokeStyle = pivotOrange ? P.burnt : P.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(rx - 14, baseY - 6);
    ctx.lineTo(rx + 18, baseY - (pivotOrange ? 24 : 6));
    ctx.stroke();
    cLabel(ctx, 'IF  /  THEN', rx, baseY + 34, '800 22px "Spline Sans Mono", monospace', P.ink, { maxW: 200 });
  }

  function paintMetaReceipt94(ctx, t) {
    // S06 · INK / BLUE — NOT A FLUKE. + solid Clinical Blue receipt strip (Sheet 01 S06!)
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P5_S06_MetaReceipt94', dur: DUR, vignette: 0.22 });

    drawKineticWord(ctx, 'NOT A FLUKE.', CX, 408, seg(t, tS06 + 0.04, wFluke9 + 0.14), {
      size: 98, color: P.paper, fromY: -28, maxW: 510,
    });

    const rP = seg(t, w94 - 0.85, w94 + 0.18, snapOut);
    const num94 = Math.round(94 * seg(t, w94 - 0.18, w94 + 0.35));
    const num8k = Math.round(8000 * seg(t, w8000 - 0.22, w8000 + 0.35));
    if (rP > 0.01) {
      const rw = 516;
      const rh = 148;
      ctx.fillStyle = P.blue;
      ctx.fillRect(CX - rw * 0.5, lerp(612, 540, rP), rw, rh);
      cLabel(ctx, `${num94} STUDIES  ·  ${num8k.toLocaleString()}+ PEOPLE`, CX, lerp(658, 586, rP), '800 32px "Spline Sans Mono", monospace', P.ink, { maxW: 486 });
      cLabel(ctx, 'GOLLWITZER & SHEERAN  ·  2006', CX, lerp(706, 634, rP), '700 24px "Spline Sans Mono", monospace', P.paper, { maxW: 486 });
    }
  }

  function paintImplIntentionLabel(ctx, t) {
    // S07 · PAPER / ORANGE — IMPLEMENTATION / INTENTION + sharp split IF/THEN | SWITCH bar (Sheet 01 S07!)
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P5_S07_ImplIntentionLabel', dur: DUR, vignette: 0.08 });

    cLabel(ctx, 'PSYCHOLOGY TERM', CX, 286, '700 18px "Spline Sans Mono", monospace', P.burnt, { alpha: seg(t, tS07 + 0.04, tS07 + 0.28) });
    drawKineticWord(ctx, 'IMPLEMENTATION', CX, 400, seg(t, wImpl11 - 0.35, wImpl11 + 0.18), {
      size: 92, color: P.ink, fromY: 28, maxW: 510,
    });
    drawKineticWord(ctx, 'INTENTION', CX, 496, seg(t, wImpl11 - 0.10, wImpl11 + 0.40), {
      size: 92, color: P.ink, fromY: 28, maxW: 510,
    });

    // Crisp split IF / THEN | SWITCH block snapping closed on "switch"
    const sP = seg(t, wSwitch11 - 0.45, wSwitch11 + 0.16, springOver);
    if (sP > 0.01) {
      const bw = 424;
      const bh = 86;
      const y = 638;
      // Left half: Ink / IF / THEN
      ctx.fillStyle = P.ink;
      ctx.fillRect(CX - bw * 0.5, y - bh * 0.5, bw * 0.5, bh);
      // Right half: Signal Orange / SWITCH
      ctx.fillStyle = P.signal;
      ctx.fillRect(CX, y - bh * 0.5, bw * 0.5, bh);
      rectStroke(ctx, CX - bw * 0.5, y - bh * 0.5, bw, bh, 4, P.ink);
      // Diagonal center divider
      ctx.strokeStyle = P.paper; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(CX - 10, y + bh * 0.5 - 4); ctx.lineTo(CX + 10, y - bh * 0.5 + 4); ctx.stroke();
      cLabel(ctx, 'IF / THEN', CX - bw * 0.25 - 6, y + 3, '900 44px "Barlow Condensed", sans-serif', P.paper, { maxW: 184 });
      cLabel(ctx, 'SWITCH', CX + bw * 0.25 + 6, y + 3, '900 44px "Barlow Condensed", sans-serif', P.ink, { maxW: 184 });
    }
  }

  function paintTomorrowOpenSlot(ctx, t) {
    // S08 · INK / CRIMSON — “I’LL DO IT TOMORROW” + nervous blinking Crimson WHEN? [ _____ ] (Sheet 01 S08!)
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P5_S08_TomorrowOpenSlot', dur: DUR, vignette: 0.22 });

    drawKineticWord(ctx, '“I’LL DO IT', CX, 388, seg(t, tS08 + 0.04, wTom12 - 0.14), {
      size: 98, color: P.paper, fromY: -24, maxW: 510,
    });
    drawKineticWord(ctx, 'TOMORROW”', CX, 488, seg(t, wTom12 - 0.14, wTom12 + 0.20), {
      size: 98, color: P.paper, fromY: 24, maxW: 510,
    });

    const slotP = seg(t, wOpen12 - 0.40, wOpen12 + 0.18, snapOut);
    if (slotP > 0.01) {
      const bw = 428;
      const bh = 88;
      const y = 636;
      ctx.fillStyle = P.ink;
      ctx.fillRect(CX - bw * 0.5, y - bh * 0.5, bw, bh);
      rectStroke(ctx, CX - bw * 0.5, y - bh * 0.5, bw, bh, 4, P.crimson);
      cLabel(ctx, 'WHEN?  [             ]', CX, y + 2, '800 38px "Spline Sans Mono", monospace', P.crimsonHot, { maxW: 396 });
      // Rapid 3 Hz nervous blinking cursor inside empty slot
      if (Math.floor(t * 6) % 2 === 0) {
        ctx.fillStyle = P.crimsonHot;
        ctx.fillRect(CX - 22, y - 20, 6, 42);
      }
    }
  }

  function paintLaterWinsCut(ctx, t) {
    // S09 · PAPER / CRIMSON · BRIDGE CUT — Exact Sheet 01 S09!
    // Locked pendulum -> LATER Crimson bob -> LATER WINS stamp -> Signal Orange downward arrow (y:740..1030 clean!)
    const lockP = seg(t, wLater13 - 0.10, wWins13 + 0.08, snapOut);
    const [sx, sy] = shakeOffset(t, wWins13, 4.5, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P5_S09_LaterWinsCut', dur: DUR, extra: { locked: lockP }, vignette: 0.08 });

    const px = CX;
    const py = 248;
    const L = 196;
    const swing = lockP < 0.99 ? Math.sin((t - tS09) * 10.5) * 0.56 * (1 - lockP) + 0.52 * lockP : 0.52 + Math.sin(t * 14) * 0.015;
    const bx = px + Math.sin(swing) * L;
    const by = py + Math.cos(swing) * L;

    // Dashed swing arc
    ctx.strokeStyle = P.mutedLight;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(px, py, L, Math.PI * 0.5 - 0.56, Math.PI * 0.5 + 0.56); ctx.stroke();
    ctx.setLineDash([]);

    // Rod + anchor + glowing Crimson bob
    ctx.strokeStyle = P.ink; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = P.ink;
    ctx.fillRect(px - 22, py - 8, 44, 16);
    ctx.fillStyle = P.crimson;
    ctx.beginPath(); ctx.arc(bx, by, 24, 0, Math.PI * 2); ctx.fill();

    cLabel(ctx, 'NOW', CX - 168, 396, '800 32px "Barlow Condensed", sans-serif', P.mutedLight, { maxW: 90 });
    cLabel(ctx, 'LATER', CX + 178, 396, '800 32px "Barlow Condensed", sans-serif', P.ink, { maxW: 110 });

    // Heavy solid Cortisol Crimson LATER WINS banner (Sheet 01 S09!)
    const stampP = seg(t, wWins13 - 0.22, wWins13 + 0.14, snapOut);
    if (stampP > 0.01) {
      ctx.save();
      ctx.translate(CX, 578);
      ctx.scale(lerp(1.22, 1.0, stampP), lerp(1.22, 1.0, stampP));
      ctx.fillStyle = P.crimson;
      ctx.fillRect(-206, -54, 412, 108);
      cLabel(ctx, 'LATER WINS', 0, 4, '900 84px "Barlow Condensed", sans-serif', P.paper, { maxW: 384 });
      ctx.restore();
    }

    // Crisp Signal Orange downward arrow pointing straight to open Bridge Short #3 zone
    const bob = Math.sin(t * 6.5) * 6;
    const ay = 700 + bob;
    ctx.fillStyle = P.signal;
    ctx.fillRect(CX - 5, ay - 22, 10, 34);
    ctx.beginPath(); ctx.moveTo(CX - 20, ay + 6); ctx.lineTo(CX + 20, ay + 6); ctx.lineTo(CX, ay + 30); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function paintShutCourtroom(ctx, t) {
    // S10 · INK / CRIMSON — Sheet 02 S10 exact gavel + SHUT THE / COURTROOM / DOWN. (COURTROOM in Crimson!)
    const [sx, sy] = shakeOffset(t, wCourt14, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P5_S10_ShutCourtroom', dur: DUR, extra: { shock: seg(t, tS10, wCourt14 + 0.4) }, vignette: 0.24 });

    const slamP = seg(t, tS10 + 0.06, wCourt14 - 0.06, easeInQuad);
    const swing = lerp(-0.68, 0.04, slamP);
    drawFlatGavel(ctx, CX, 386, 1.24, swing, slamP > 0.72 ? seg(t, wCourt14 - 0.10, wCourt14 + 0.35) : 0);

    drawKineticWord(ctx, 'SHUT THE', CX, 560, seg(t, tS10 + 0.06, wCourt14 - 0.25), {
      size: 92, color: P.paper, fromY: -20, maxW: 480,
    });
    drawKineticWord(ctx, 'COURTROOM', CX, 654, seg(t, wCourt14 - 0.25, wCourt14 + 0.12), {
      size: 96, color: P.crimson, fromY: 20, maxW: 510,
    });
    drawKineticWord(ctx, 'DOWN.', CX, 748, seg(t, wCourt14 + 0.05, wCourt14 + 0.40), {
      size: 92, color: P.paper, fromY: 24, maxW: 480,
    });
    ctx.restore();
  }

  function paintStopAskingFeel(ctx, t) {
    // S11 · PAPER / CRIMSON — STOP ASKING + bold tapered wedge Crimson slash (Sheet 02 S11 + Part 0-4 polish!)
    const [sx, sy] = shakeOffset(t, wStart15, 4.5, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.crimson, shotId: 'P5_S11_StopAskingFeel', dur: DUR, vignette: 0.08 });

    cLabel(ctx, 'STOP ASKING:', CX, 304, '700 32px "Spline Sans Mono", monospace', P.ink, { maxW: 460 });
    cLabel(ctx, '“DO I FEEL', CX, 434, '900 102px "Barlow Condensed", sans-serif', P.ink, { maxW: 510 });
    cLabel(ctx, 'LIKE', CX, 536, '900 102px "Barlow Condensed", sans-serif', P.ink, { maxW: 510 });
    cLabel(ctx, 'STARTING?”', CX, 638, '900 102px "Barlow Condensed", sans-serif', P.ink, { maxW: 510 });

    const slashP = seg(t, wStart15 - 0.22, wStart15 + 0.18, whipSlash);
    drawWhipSlash(ctx, CX - 226, 730, CX + 226, 330, slashP, { color: P.crimson, lw: 26 });
    ctx.restore();
  }

  function paintStartAskingCue(ctx, t) {
    // S12 · INK / ORANGE — START ASKING + “DID THE / [CUE JUST] / FIRE?” (Sheet 02 S12!)
    const hlP = seg(t, wCue16 - 0.18, wFire16 + 0.14, snapOut);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P5_S12_StartAskingCue', dur: DUR, extra: { lock: hlP }, vignette: 0.22 });

    cLabel(ctx, 'START ASKING:', CX, 306, '700 32px "Spline Sans Mono", monospace', P.paper, { maxW: 460 });
    cLabel(ctx, '“DID THE', CX, 430, '900 102px "Barlow Condensed", sans-serif', P.paper, { maxW: 510 });

    // Solid Signal Orange highlight block behind CUE JUST (Ink text!)
    const bw = 460 * Math.max(0.12, hlP);
    ctx.fillStyle = P.signal;
    ctx.fillRect(CX - bw * 0.5, 488, bw, 108);
    cLabel(ctx, 'CUE JUST', CX, 544, '900 102px "Barlow Condensed", sans-serif', hlP > 0.35 ? P.ink : P.paper, { maxW: 440 });

    cLabel(ctx, 'FIRE?”', CX, 660, '900 104px "Barlow Condensed", sans-serif', P.paper, { maxW: 510 });
  }

  function paintIfThenFormula(ctx, t) {
    // S13 · PAPER / ORANGE — Sheet 02 S13 exact IF -> ↓ -> THEN + sharp 0px toggle snapping ARMED!
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P5_S13_IfThenFormula', dur: DUR, vignette: 0.08 });

    const pIf = seg(t, tS13 + 0.12, wCoffee17 + 0.18, snapOut);
    const pThen = seg(t, wThen17 - 0.18, wTen17 + 0.20, snapOut);
    const pArm = seg(t, wTen17 - 0.30, wTen17 + 0.22, springOver);

    // Row 1: [IF | MORNING COFFEE ENDS]
    const wTot = 508;
    const x0 = CX - wTot * 0.5;
    const r1Y = 368;
    ctx.fillStyle = P.ink;
    ctx.fillRect(x0, r1Y, 92, 74);
    ctx.fillStyle = P.white;
    ctx.fillRect(x0 + 92, r1Y, wTot - 92, 74);
    rectStroke(ctx, x0, r1Y, wTot, 74, 4, P.ink);
    cLabel(ctx, 'IF', x0 + 46, r1Y + 39, '900 42px "Barlow Condensed", sans-serif', P.paper, { maxW: 80 });
    cLabel(ctx, 'MORNING COFFEE ENDS', x0 + 300, r1Y + 39, '800 28px "Spline Sans Mono", monospace', P.ink, { maxW: 386, alpha: pIf });

    // Downward connector arrow
    const aP = seg(t, wCoffee17 + 0.08, wThen17 - 0.04, snapOut);
    if (aP > 0.05) {
      ctx.fillStyle = P.ink;
      ctx.fillRect(CX - 2.5, r1Y + 86, 5, 68 * aP);
      if (aP > 0.7) {
        ctx.beginPath(); ctx.moveTo(CX - 14, r1Y + 144); ctx.lineTo(CX + 14, r1Y + 144); ctx.lineTo(CX, r1Y + 166); ctx.closePath(); ctx.fill();
      }
    }

    // Row 2: [THEN | OPEN DRAFT · 10 MIN]
    const r2Y = 556;
    ctx.fillStyle = P.signal;
    ctx.fillRect(x0, r2Y, 114, 74);
    ctx.fillStyle = P.white;
    ctx.fillRect(x0 + 114, r2Y, wTot - 114, 74);
    rectStroke(ctx, x0, r2Y, wTot, 74, 4, P.ink);
    cLabel(ctx, 'THEN', x0 + 57, r2Y + 39, '900 38px "Barlow Condensed", sans-serif', P.ink, { maxW: 102 });
    cLabel(ctx, 'OPEN DRAFT · 10 MIN', x0 + 311, r2Y + 39, '800 27px "Spline Sans Mono", monospace', P.ink, { maxW: 368, alpha: pThen });

    // Sharp 0px toggle switch snapping right to ARMED (Sheet 02 S13!)
    drawSharpToggle(ctx, CX, 712, 178, 66, pArm, {
      bgOff: P.paperShade, bgOn: P.signal, border: P.ink, knob: P.white, label: 'ON', labelCol: P.ink, lw: 4,
    });
  }

  function paintRunTheProgram(ctx, t) {
    // S14 · INK / ORANGE — Crossed-out MOOD CHECK + sharp 0px ON toggle + RUN THE / PROGRAM. (Sheet 02 S14!)
    const skipP = seg(t, wMood18 - 0.35, wMood18 + 0.16, snapOut);
    const onP = seg(t, wRun18 - 0.25, wProg18 + 0.10, springOver);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P5_S14_RunTheProgram', dur: DUR, extra: { fire: onP }, vignette: 0.22 });

    // Crossed-out dimmed MOOD CHECK
    cLabel(ctx, 'MOOD CHECK', CX, 314, '700 44px "Barlow Condensed", sans-serif', P.mutedDark, { maxW: 360, alpha: 0.72 });
    if (skipP > 0.02) {
      ctx.fillStyle = P.mutedDark;
      ctx.fillRect(CX - 140 * skipP, 312, 280 * skipP, 4);
    }

    // Crisp sharp 0px ON toggle switch
    drawSharpToggle(ctx, CX, 434, 198, 76, onP, {
      bgOff: P.matte, bgOn: P.signal, border: P.paper, knob: P.paper, label: 'ON', labelCol: P.ink, lw: 4,
    });

    // RUN THE / PROGRAM.
    drawKineticWord(ctx, 'RUN THE', CX, 588, seg(t, wRun18 - 0.18, wRun18 + 0.18), {
      size: 102, color: P.paper, fromY: 28, maxW: 480,
    });
    drawKineticWord(ctx, 'PROGRAM.', CX, 692, seg(t, wProg18 - 0.16, wProg18 + 0.20), {
      size: 106, color: P.signal, fromY: 32, maxW: 510,
    });
  }

  function paintFiveTollPass(ctx, t) {
    // S15 · PAPER / ORANGE · PASS — Rock-steady zero-drift screenshot-ready 5-TOLL PASS (Sheet 02 S15!)
    const rows = [
      { n: '01', text: '90S TRASH DRAFT', at: wOne20 },
      { n: '02', text: '×1.6 RULE', at: wTwo21 },
      { n: '03', text: '3-FILTER CAP', at: wThree22 },
      { n: '04', text: 'ZERO-CLICK SETUP', at: wFour23 },
      { n: '05', text: 'IF–THEN SWITCH', at: wFive24 },
    ];
    let doneCount = 0;
    for (const r of rows) if (t >= r.at + 0.08) doneCount += 1;
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P5_S15_FiveTollPass', dur: DUR, extra: { doneFrac: doneCount / 5 }, vignette: 0.08 });

    const cw = 504;
    const ch = 534;
    const cx0 = CX - cw * 0.5;
    const cy0 = 248;

    // White archival card with crisp Ink frame
    ctx.fillStyle = P.white;
    ctx.fillRect(cx0, cy0, cw, ch);
    rectStroke(ctx, cx0, cy0, cw, ch, 4.5, P.ink);

    // Solid Ink top header band: 5-TOLL PASS
    ctx.fillStyle = P.ink;
    ctx.fillRect(cx0, cy0, cw, 92);
    cLabel(ctx, '5-TOLL PASS', CX, cy0 + 48, '900 62px "Barlow Condensed", sans-serif', P.paper, { maxW: 460 });

    // Five crisp numbered checkbox rows (ticks fire cleanly one by one in Signal Orange!)
    rows.forEach((r, i) => {
      const ry = cy0 + 148 + i * 78;
      const tickP = seg(t, r.at - 0.14, r.at + 0.16, snapOut);
      const bx = cx0 + 42;
      const bs = 34;

      // Subtle hairline divider between rows
      if (i > 0) {
        ctx.fillStyle = P.ruleLight;
        ctx.fillRect(cx0 + 34, ry - 38, cw - 68, 1.5);
      }

      // Square sharp 0px checkbox
      ctx.fillStyle = tickP > 0.25 ? P.signal : P.paper;
      ctx.fillRect(bx, ry - bs * 0.5, bs, bs);
      rectStroke(ctx, bx, ry - bs * 0.5, bs, bs, 3, P.ink);
      // Crisp Ink checkmark stroke
      if (tickP > 0.35) {
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(bx + 7, ry + 1);
        ctx.lineTo(bx + 14, ry + 9);
        ctx.lineTo(bx + 27, ry - 8);
        ctx.stroke();
      }
      cLabel(ctx, `${r.n} ·`, bx + 54, ry + 2, '800 28px "Spline Sans Mono", monospace', tickP > 0.2 ? P.ink : P.mutedLight, { align: 'left', maxW: 76 });
      cLabel(ctx, r.text, bx + 130, ry + 2, '800 30px "Spline Sans Mono", monospace', tickP > 0.2 ? P.ink : P.mutedLight, { align: 'left', maxW: 310 });
    });
  }

  function paintSendSmartFriend(ctx, t) {
    // S16 · INK / ORANGE — SEND TO A / SMART FRIEND + crisp bordered 0% · NOT LAZY box (Sheet 02 S16!)
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P5_S16_SendSmartFriend', dur: DUR, vignette: 0.22 });

    drawKineticWord(ctx, 'SEND TO A', CX, 392, seg(t, tS16 + 0.08, tS16 + 0.45), {
      size: 86, color: P.paper, fromY: -22, maxW: 510,
    });
    drawKineticWord(ctx, 'SMART FRIEND', CX, 488, seg(t, tS16 + 0.26, wZero25 - 0.15), {
      size: 92, color: P.paper, fromY: 22, maxW: 510,
    });

    const bP = seg(t, wZero25 - 0.25, wLazy25 + 0.12, snapOut);
    if (bP > 0.01) {
      const bw = 420;
      const bh = 90;
      ctx.fillStyle = P.ink;
      ctx.fillRect(CX - bw * 0.5, 588, bw, bh);
      rectStroke(ctx, CX - bw * 0.5, 588, bw, bh, 4, P.signal);
      cLabel(ctx, '0%  ·  NOT LAZY', CX, 635, '900 54px "Barlow Condensed", sans-serif', P.signal, { maxW: 392, alpha: bP });
    }
  }

  function paintFiveInvisibleTolls(ctx, t) {
    // S17 · PAPER / ORANGE — 5 INVISIBLE TOLLS lifting sequentially 01->05 above START LINE (Sheet 02 S17!)
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P5_S17_FiveInvisibleTolls', dur: DUR, vignette: 0.08 });

    cLabel(ctx, '5 INVISIBLE TOLLS', CX, 316, '900 72px "Barlow Condensed", sans-serif', P.ink, { maxW: 510 });

    const baseY = 668;
    // Horizontal start track line
    ctx.fillStyle = P.ink;
    ctx.fillRect(CORRIDOR.x0 + 36, baseY, CORRIDOR.w - 72, 6);

    for (let i = 0; i < 5; i++) {
      const gx = CX - 188 + i * 94;
      const openP = seg(t, wTolls26 - 0.85 + i * 0.18, wTolls26 - 0.35 + i * 0.18, easeOutExpo);
      drawTollGate(ctx, gx, baseY, 198, openP, { postCol: P.burnt, armCol: P.signal, outline: P.ink, armLen: 74 });
    }
    cLabel(ctx, 'START LINE', CX, 736, '800 32px "Spline Sans Mono", monospace', P.ink, { maxW: 340, alpha: seg(t, wStart26 - 0.25, wStart26 + 0.18) });
  }

  function paintNowCrossItLoop(ctx, t) {
    // S18 · INK / ORANGE · LOOP — NOW CROSS IT. + 5 open Signal Orange gates + Paper cursor gliding straight through!
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P5_S18_NowCrossItLoop', dur: DUR, vignette: 0.22 });

    // Top bold header: NOW CROSS IT. (CROSS IT. in Signal Orange!)
    cLabel(ctx, 'NOW ', CX - 148, 304, '900 74px "Barlow Condensed", sans-serif', P.paper, { maxW: 160 });
    cLabel(ctx, 'CROSS IT.', CX + 64, 304, '900 74px "Barlow Condensed", sans-serif', P.signal, { maxW: 280 });

    const baseY = 678;
    const trackY = 548;
    // Dashed clear trajectory through all 5 open gates
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(CORRIDOR.x0 + 24, trackY); ctx.lineTo(CORRIDOR.x1 - 36, trackY); ctx.stroke();
    ctx.setLineDash([]);
    // Arrowhead at right edge
    ctx.beginPath(); ctx.moveTo(CORRIDOR.x1 - 54, trackY - 12); ctx.lineTo(CORRIDOR.x1 - 30, trackY); ctx.lineTo(CORRIDOR.x1 - 54, trackY + 12); ctx.stroke();

    // 5 wide-open Signal Orange toll gates receding along base rail
    ctx.fillStyle = P.signal;
    ctx.fillRect(CORRIDOR.x0 + 24, baseY, CORRIDOR.w - 48, 6);
    for (let i = 0; i < 5; i++) {
      const gx = CX - 196 + i * 98;
      // Clean wide-open vertical orange frame posts (exact Sheet 02 S18 look!)
      ctx.fillStyle = P.ink;
      ctx.fillRect(gx - 12, baseY - 224, 24, 224);
      rectStroke(ctx, gx - 12, baseY - 224, 24, 224, 4, P.signal);
      ctx.fillStyle = P.signal;
      ctx.fillRect(gx - 22, baseY - 16, 44, 16);
    }

    // Flat Paper cursor gliding cleanly unobstructed across ALL 5 open gates!
    const glideP = seg(t, tS18 + 0.04, wCross27 + 0.65, easeOutExpo);
    const curX = lerp(CORRIDOR.x0 + 54, CORRIDOR.x1 - 92, glideP);
    drawPaperCursor(ctx, curX, trackY - 26, 0.92, { fill: P.paper, stroke: P.ink });
  }

  // ---------------- SHOTS ARRAY (18 STRICT ALTERNATING PANELS!) ----------------

  const shots = [
    {
      id: 'P5_S01_Keycap05', at: tS01, end: tS02, layout: 'centered-card', bg: P.paper,
      captionOwner: 'motion', motionText: 'Toll five: The If-Then Switch.',
      note: 'Trapezoid mechanical keycap 05 depressing + THE IF–THEN / SWITCH.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintKeycap05(ctxOf(), t),
    },
    {
      id: 'P5_S02_DoubleFollowThrough', at: tS02, end: tS03, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion', motionText: 'Can one sentence more than double your follow-through?',
      note: 'Downward vertical shutter wipe -> 1 SENTENCE, tick calipers, giant > 2x.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS02, tS02 + 0.20, (u) => u);
        if (wp < 1) paintKeycap05(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintDoubleFollowThrough(ctx, t), { barColor: P.signal, upward: false });
      },
    },
    {
      id: 'P5_S03_GollwitzerPlate', at: tS03, end: tS04, layout: 'centered-card', bg: P.paper,
      note: 'Deep Clinical Blue citation plate GOLLWITZER & BRANDSTATTER 1997 STUDY 2 + flat envelope.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintGollwitzerPlate(ctxOf(), t),
    },
    {
      id: 'P5_S04_ChristmasDeadline', at: tS04, end: tS05, layout: 'establishing', bg: P.ink,
      note: 'Horizontal wipe -> DEC 24->DEC 26 calendar w/ Blue 48H DEADLINE over 2 stamped envelopes.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS04, tS04 + 0.24, (u) => u);
        if (wp < 1) paintGollwitzerPlate(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintChristmasDeadline(ctx, t), { barColor: P.blue, fromLeft: true });
      },
    },
    {
      id: 'P5_S05_Split32vs71', at: tS05, end: tS06, layout: 'split', bg: P.paper,
      note: 'Opposing spring bars: 32% hatched GOAL ONLY + pendulum vs 71% solid Orange IF/THEN switch.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintSplit32vs71(ctxOf(), t),
    },
    {
      id: 'P5_S06_MetaReceipt94', at: tS06, end: tS07, layout: 'editorial', bg: P.ink,
      note: 'Upward push wipe -> NOT A FLUKE. + Clinical Blue 94 STUDIES 8,000+ PEOPLE strip.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS06, tS06 + 0.22, (u) => u);
        if (wp < 1) paintSplit32vs71(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintMetaReceipt94(ctx, t), { barColor: P.blue, upward: true });
      },
    },
    {
      id: 'P5_S07_ImplIntentionLabel', at: tS07, end: tS08, layout: 'centered-card', bg: P.paper,
      note: 'IMPLEMENTATION INTENTION title + sharp split IF/THEN | SWITCH block.',
      cam: { from: { zoom: 1.03 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintImplIntentionLabel(ctxOf(), t),
    },
    {
      id: 'P5_S08_TomorrowOpenSlot', at: tS08, end: tS09, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion', motionText: "Because I'll do it tomorrow leaves the hardest choice open: when tomorrow begins.",
      note: 'Open quote + blinking Crimson WHEN? [ _____ ] unfilled slot trap.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintTomorrowOpenSlot(ctxOf(), t),
    },
    {
      id: 'P5_S09_LaterWinsCut', at: tS09, end: tS10, layout: 'asymmetric', bg: P.paper,
      note: 'BRIDGE SHORT #3 CUT: locked NOW/LATER pendulum + heavy Crimson LATER WINS + open bottom arrow.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
      draw: ({ t }) => paintLaterWinsCut(ctxOf(), t),
    },
    {
      id: 'P5_S10_ShutCourtroom', at: tS10, end: tS11, layout: 'centered-card', bg: P.ink,
      captionOwner: 'motion', motionText: 'Shut the courtroom down.',
      note: 'Downward gavel slam wipe -> flat gavel + SHUT THE / COURTROOM / DOWN.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS10, tS10 + 0.16, (u) => u);
        if (wp < 1) paintLaterWinsCut(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintShutCourtroom(ctx, t), { barColor: P.crimson, upward: false });
      },
    },
    {
      id: 'P5_S11_StopAskingFeel', at: tS11, end: tS12, layout: 'editorial', bg: P.paper,
      captionOwner: 'motion', motionText: 'Stop asking, Do I feel like starting?',
      note: 'Tapered wedge Crimson whip-slash across DO I FEEL LIKE STARTING?',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintStopAskingFeel(ctxOf(), t),
    },
    {
      id: 'P5_S12_StartAskingCue', at: tS12, end: tS13, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion', motionText: 'Start asking, Did the cue just fire?',
      note: 'Upward shutter wipe -> Signal Orange highlight block behind CUE JUST.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS12, tS12 + 0.20, (u) => u);
        if (wp < 1) paintStopAskingFeel(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintStartAskingCue(ctx, t), { barColor: P.signal, upward: true });
      },
    },
    {
      id: 'P5_S13_IfThenFormula', at: tS13, end: tS14, layout: 'grid', bg: P.paper,
      note: 'Stacked IF / THEN conditional formula card + sharp 0px toggle snapping armed.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS13, tS13 + 0.22, (u) => u);
        if (wp < 1) paintStartAskingCue(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintIfThenFormula(ctx, t), { barColor: P.burnt, fromLeft: true });
      },
    },
    {
      id: 'P5_S14_RunTheProgram', at: tS14, end: tS15, layout: 'centered-card', bg: P.ink,
      note: 'Crossed-out MOOD CHECK + sharp 0px ON toggle + RUN THE PROGRAM.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintRunTheProgram(ctxOf(), t),
    },
    {
      id: 'P5_S15_FiveTollPass', at: tS15, end: tS16, layout: 'establishing', bg: P.paper,
      note: 'Screenshot-ready 5-TOLL PASS card ticking 01->05 + 100% locked steady hold.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS15, tS15 + 0.24, (u) => u);
        if (wp < 1) paintRunTheProgram(ctx, t);
        drawCaliperWipe(ctx, wp, () => paintFiveTollPass(ctx, t), { barColor: P.burnt });
      },
    },
    {
      id: 'P5_S16_SendSmartFriend', at: tS16, end: tS17, layout: 'editorial', bg: P.ink,
      captionOwner: 'motion', motionText: 'Send this to a smart friend stuck at zero — because you were never lazy.',
      note: 'Cold Open identity callback: SEND TO A SMART FRIEND / 0% · NOT LAZY.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintSendSmartFriend(ctxOf(), t),
    },
    {
      id: 'P5_S17_FiveInvisibleTolls', at: tS17, end: tS18, layout: 'split', bg: P.paper,
      note: 'Center-out caliper wipe -> 5 toll gates lifting sequentially open above START LINE.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS17, tS17 + 0.22, (u) => u);
        if (wp < 1) paintSendSmartFriend(ctx, t);
        drawCaliperWipe(ctx, wp, () => paintFiveInvisibleTolls(ctx, t), { barColor: P.burnt });
      },
    },
    {
      id: 'P5_S18_NowCrossItLoop', at: tS18, end: DUR, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion', motionText: 'Now cross it.',
      note: 'Cold Open payoff loop: Paper cursor gliding cleanly unobstructed past 5 open Signal Orange gates.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintNowCrossItLoop(ctxOf(), t),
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
    { t: 0.16, type: 'switch_toggle', gain: 0.72 },
    { t: 0.34, type: 'type_mech', gain: 0.66 },
    { t: tS02 - 0.04, type: 'whoosh_tight', gain: 0.62 },
    { t: wDouble1 - 0.06, type: 'sub_drop', gain: 0.76 },
    { t: tS03 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: w1997 - 0.08, type: 'ink_mark', gain: 0.56 },
    { t: tS04 - 0.06, type: 'whoosh_tight', gain: 0.60 },
    { t: w48h3 - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: wEvery4 - 0.08, type: 'cursor_click', gain: 0.58 },
    { t: tS05 - 0.06, type: 'tick_clock', gain: 0.54 },
    { t: w32 - 0.06, type: 'thump_editorial', gain: 0.64 },
    { t: wWhen7 - 0.06, type: 'cursor_click', gain: 0.56 },
    { t: wWhere7 - 0.06, type: 'cursor_click', gain: 0.56 },
    { t: wHow7 - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: w71 - 0.06, type: 'switch_toggle', gain: 0.76 },
    { t: w71 + 0.06, type: 'data_ping', gain: 0.72 },
    { t: tS06 - 0.06, type: 'sub_drop', gain: 0.72 },
    { t: w94 - 0.08, type: 'type_mech', gain: 0.58 },
    { t: w8000 - 0.06, type: 'data_ping', gain: 0.62 },
    { t: tS07 - 0.06, type: 'paper_slide', gain: 0.60 },
    { t: wSwitch11 - 0.06, type: 'switch_toggle', gain: 0.72 },
    { t: tS08 - 0.06, type: 'sub_drop', gain: 0.68 },
    { t: wOpen12 - 0.04, type: 'tick_clock', gain: 0.54 },
    { t: tS09 - 0.06, type: 'metal_latch', gain: 0.66 },
    { t: wWins13 - 0.06, type: 'hit_verdict', gain: 0.80 },
    { t: tS10 - 0.04, type: 'slam_stamp', gain: 0.82 },
    { t: wCourt14 - 0.04, type: 'hit_verdict', gain: 0.78 },
    { t: tS11 - 0.06, type: 'paper_slide', gain: 0.60 },
    { t: wStart15 - 0.14, type: 'strike_slash', gain: 0.76 },
    { t: tS12 - 0.06, type: 'whoosh_tight', gain: 0.62 },
    { t: wCue16 - 0.06, type: 'data_ping', gain: 0.68 },
    { t: tS13 - 0.06, type: 'paper_slide', gain: 0.60 },
    { t: wCoffee17 - 0.04, type: 'cursor_click', gain: 0.58 },
    { t: wTen17 - 0.06, type: 'switch_toggle', gain: 0.74 },
    { t: tS14 - 0.06, type: 'sub_drop', gain: 0.70 },
    { t: wMood18 - 0.06, type: 'strike_slash', gain: 0.64 },
    { t: wProg18 - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: tS15 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wOne20 - 0.04, type: 'cursor_click', gain: 0.62 },
    { t: wTwo21 - 0.04, type: 'cursor_click', gain: 0.64 },
    { t: wThree22 - 0.04, type: 'cursor_click', gain: 0.66 },
    { t: wFour23 - 0.04, type: 'cursor_click', gain: 0.68 },
    { t: wFive24 - 0.04, type: 'resolve_tone', gain: 0.72 },
    { t: tS16 - 0.06, type: 'sub_drop', gain: 0.72 },
    { t: wZero25 - 0.06, type: 'glass_chime', gain: 0.60 },
    { t: tS17 - 0.06, type: 'whoosh_tight', gain: 0.62 },
    { t: wTolls26 - 0.75, type: 'metal_latch', gain: 0.56 },
    { t: wTolls26 - 0.55, type: 'metal_latch', gain: 0.58 },
    { t: wTolls26 - 0.35, type: 'metal_latch', gain: 0.60 },
    { t: wTolls26 - 0.15, type: 'metal_latch', gain: 0.62 },
    { t: wTolls26 + 0.05, type: 'metal_latch', gain: 0.64 },
    { t: tS18 - 0.04, type: 'resolve_tone', gain: 0.80 },
    { t: wCross27 - 0.04, type: 'whoosh_low', gain: 0.74 },
  ];

  // Tightly bounded qualityCues wrapping the exact moving hero region per shot
  const qualityCues = [
    { id: 'p5_s02_double', at: wDouble1 - 0.16, by: wDouble1 + 0.24, bounds: [740, 410, 440, 210] },
    { id: 'p5_s03_plate', at: w1997 - 0.25, by: wStudy2 + 0.22, bounds: [722, 410, 476, 80] },
    { id: 'p5_s04_48h', at: w48h3 - 0.14, by: w48h3 + 0.20, bounds: [780, 380, 360, 100] },
    { id: 'p5_s05_71', at: w71 - 0.22, by: w71 + 0.42, bounds: [1000, 300, 188, 390] },
    { id: 'p5_s06_meta', at: w94 - 0.18, by: w8000 + 0.32, bounds: [702, 540, 516, 148] },
    { id: 'p5_s07_switch', at: wSwitch11 - 0.45, by: wSwitch11 + 0.18, bounds: [740, 590, 440, 96] },
    { id: 'p5_s08_slot', at: wOpen12 - 0.40, by: wOpen12 + 0.20, bounds: [740, 588, 440, 96] },
    { id: 'p5_s09_wins', at: wWins13 - 0.22, by: wWins13 + 0.16, bounds: [750, 520, 420, 120] },
    { id: 'p5_s10_court', at: wCourt14 - 0.25, by: wCourt14 + 0.20, bounds: [710, 600, 500, 110] },
    { id: 'p5_s11_slash', at: wStart15 - 0.22, by: wStart15 + 0.18, bounds: [724, 320, 472, 420] },
    { id: 'p5_s12_cue', at: wCue16 - 0.18, by: wFire16 + 0.16, bounds: [720, 480, 480, 124] },
    { id: 'p5_s13_armed', at: wTen17 - 0.30, by: wTen17 + 0.24, bounds: [860, 670, 200, 84] },
    { id: 'p5_s14_prog', at: wRun18 - 0.25, by: wProg18 + 0.22, bounds: [710, 390, 500, 350] },
    { id: 'p5_s15_five', at: wFive24 - 0.14, by: wFive24 + 0.20, bounds: [720, 670, 480, 80] },
    { id: 'p5_s16_zero', at: wZero25 - 0.25, by: wLazy25 + 0.16, bounds: [740, 580, 440, 106] },
    { id: 'p5_s17_gates', at: wTolls26 - 0.85, by: wTolls26 + 0.45, bounds: [720, 460, 480, 220] },
    { id: 'p5_s18_glide', at: tS18 + 0.04, by: wCross27 + 0.55, bounds: [680, 460, 560, 220] },
  ];

  return {
    shots,
    cues,
    qualityCues,
    drawCaption: drawCorridorCaption,
  };
});
