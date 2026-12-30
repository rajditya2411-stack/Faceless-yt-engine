// ECHO Long-Form Video #1 — Part 4: Chapter 4 "The 20-Second Wall" (0:00 -> 1:18.396)
// Exact implementation of echo_part_4_shot_plan.md + approved Neon Contact Sheets 01-02 (S01 -> S18).
// PLUS verified CC BY-SA 3.0 B&W portrait of Shawn Achor (assets/evidence/shawn_achor.png) in P4_S03_AchorBookPlate!
// Semantic Accent Discipline (strict ONE accent per shot; clean polarity alternation Paper <-> Ink):
//   Signal Orange (#F0784A / #A63E24 burnt) -> Ch.4 lead identity (S01, S02, S04A, S05, S06A/B, S07, S10A/B, S13-S16, S18)
//   Clinical Blue (#4A8FE7 / #1B5EB8 deep)  -> S03 Shawn Achor book/portrait citation, S08 12:00 PM noon, S12 9:00 AM reframe
//   Cortisol Crimson (#B92B27)              -> S04B 4-day quit, S09 9:00 PM brick wall, S11 slash-out, S17 ambush
// Strict 608x1080 center safe corridor (x: 656..1264) for Standalone Short #2 (04a, 0:02.66 -> 1:10.30) loop export!

import { bootEngine } from '../core/engine.js';
import { loadScreenshotImage } from '../core/screenshot.js';
import {
  P, CORRIDOR, clamp, lerp, invLerp, seg, snapOut, whipSlash, easeOutExpo, easeInQuad, easeInOutCubic,
  springOver, impactSquash, shakeOffset, rectStroke, drawAtmosphere, drawWhipSlash,
  drawKineticWord, drawPullDownReveal, drawCaliperWipe, drawSideBarWipe,
  setCaptionAccentSchedule, drawCorridorCaption,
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

// ---------------- BESPOKE FLAT 2D PROPS (ZERO ROUNDED RECTS, ZERO BLUR/3D) ----------------

function drawKeycap04(ctx, x, y, size, pressAmt = 0, rimColor = P.signal) {
  // Sculpted mechanical trapezoid keycap 04 (strict flat straight-edged polygons, zero arcs!)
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
  ctx.strokeStyle = P.paper;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top Signal Orange accent rim
  ctx.fillStyle = rimColor;
  ctx.fillRect(x - topHW + 2, topY, (topHW - 2) * 2, 10);

  // Subtle side bevel facets
  ctx.fillStyle = '#262521';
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

  ctx.fillStyle = P.matte;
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
  ctx.fillText('04', x, (topY + faceBotY) * 0.5 + 10);
  ctx.restore();
}

function drawAcousticGuitar(ctx, x, y, scale = 1, {
  bodyCol = P.paper, strokeCol = P.ink, holeCol = P.ink, neckCol = P.ink, accentCol = null, angle = 0,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Neck + headstock
  ctx.fillStyle = neckCol;
  ctx.fillRect(-5.5, -96, 11, 76);
  ctx.fillStyle = accentCol || strokeCol;
  ctx.fillRect(-9, -116, 18, 22);
  // Tuning pegs
  ctx.fillStyle = bodyCol;
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-13, -112 + i * 7, 4, 3);
    ctx.fillRect(9, -112 + i * 7, 4, 3);
  }
  // Figure-8 acoustic guitar body (upper & lower bouts)
  ctx.fillStyle = bodyCol;
  ctx.beginPath(); ctx.arc(0, -8, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 26, 30, 0, Math.PI * 2); ctx.fill();
  // Clean waist blend fill
  ctx.fillRect(-17, -6, 34, 24);
  // Outline
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, -8, 22, Math.PI * 0.78, Math.PI * 2.22, false); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 26, 30, Math.PI * -0.18, Math.PI * 1.18, false); ctx.stroke();
  // Sound hole + accent ring + bridge
  ctx.fillStyle = holeCol;
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  if (accentCol) {
    ctx.strokeStyle = accentCol; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = strokeCol;
  ctx.fillRect(-14, 30, 28, 7);
  // Crisp vertical strings
  ctx.fillStyle = accentCol || strokeCol;
  ctx.fillRect(-2.5, -94, 1.4, 124);
  ctx.fillRect(1.1, -94, 1.4, 124);
  ctx.restore();
}

function drawCouchFlat(ctx, x, y, scale = 1, { color = P.ink, trim = P.paper } = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillRect(-58, -32, 116, 30); // backrest
  ctx.fillRect(-68, -6, 136, 26);  // seat base
  ctx.fillRect(-72, -18, 18, 38);  // left armrest
  ctx.fillRect(54, -18, 18, 38);   // right armrest
  ctx.fillRect(-60, 20, 12, 14);   // left leg
  ctx.fillRect(48, 20, 12, 14);    // right leg
  // Crisp cushion seam
  ctx.fillStyle = trim;
  ctx.fillRect(-2, -30, 3, 24);
  ctx.fillRect(-52, -4, 104, 3);
  ctx.restore();
}

function drawRubberStamp(ctx, x, y, text, scale = 1, angle = -0.10, { color = P.crimson, bg = P.paper, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 44px "Barlow Condensed", sans-serif';
  const tw = ctx.measureText(text).width + 44;
  ctx.fillStyle = bg;
  ctx.fillRect(-tw * 0.5, -34, tw, 68);
  rectStroke(ctx, -tw * 0.5, -34, tw, 68, 5, color);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

function drawBrickWall(ctx, x, y, w, h, { fill = P.crimson, mortar = P.ink, label = 'BRICK WALL' } = {}) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  rectStroke(ctx, x, y, w, h, 4, mortar);
  // Crisp flat horizontal + staggered vertical mortar courses (ZERO 3D depth!)
  const rows = Math.max(4, Math.floor(h / 42));
  const rh = h / rows;
  ctx.fillStyle = mortar;
  for (let r = 1; r < rows; r++) {
    const ry = y + r * rh;
    ctx.fillRect(x, ry - 1.5, w, 3);
    const cols = 4;
    const cw = w / cols;
    const off = (r % 2) * (cw * 0.5);
    for (let c = 0; c < cols; c++) {
      const rx = x + off + c * cw;
      if (rx > x + 6 && rx < x + w - 6) {
        ctx.fillRect(rx - 1.5, ry - rh, 3, rh);
      }
    }
  }
  if (label && (y + h * 0.5 - 50) >= 8) {
    // Solid label plate so typography reads razor-sharp over mortar lines & stays strictly inside [0, 1080]!
    ctx.fillStyle = fill;
    ctx.fillRect(x + w * 0.5 - 102, y + h * 0.5 - 46, 204, 92);
    rectStroke(ctx, x + w * 0.5 - 102, y + h * 0.5 - 46, 204, 92, 3, P.paper);
    cLabel(ctx, 'BRICK', x + w * 0.5, y + h * 0.5 - 18, '900 42px "Barlow Condensed", sans-serif', P.paper, { maxW: 184 });
    cLabel(ctx, 'WALL', x + w * 0.5, y + h * 0.5 + 20, '900 42px "Barlow Condensed", sans-serif', P.paper, { maxW: 184 });
  }
  ctx.restore();
}

function drawRemoteSilhouette(ctx, x, y, scale = 1, { doorOpen = 0, accent = P.burnt } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Hard offset editorial shadow
  ctx.fillStyle = 'rgba(17,17,16,0.18)';
  ctx.fillRect(-38, -88, 84, 184);
  // Remote body
  ctx.fillStyle = P.ink;
  ctx.fillRect(-42, -92, 84, 184);
  // IR LED emitter tip
  ctx.fillStyle = accent;
  ctx.fillRect(-10, -98, 20, 6);
  // Power button
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(20, -68, 9, 0, Math.PI * 2); ctx.fill();
  // Directional ring (crisp raised D-pad circle!)
  ctx.strokeStyle = P.paper;
  ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.arc(0, -24, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = P.paper;
  ctx.beginPath(); ctx.arc(0, -24, 8, 0, Math.PI * 2); ctx.fill();
  // Keypad grid
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = P.paperShade;
      ctx.fillRect(-24 + c * 18, 16 + r * 16, 12, 9);
    }
  }
  // Open battery compartment bay on lower end
  if (doorOpen > 0.02) {
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-26, 62, 52 * clamp(doorOpen), 22);
    rectStroke(ctx, -26, 62, 52, 22, 2, accent);
  }
  ctx.restore();
}

function drawAABattery(ctx, x, y, scale = 1, { angle = 0, accent = P.signal } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Body
  ctx.fillStyle = P.ink;
  ctx.fillRect(-42, -16, 78, 32);
  // Positive copper/orange cap + terminal nub
  ctx.fillStyle = accent;
  ctx.fillRect(14, -16, 22, 32);
  ctx.fillStyle = P.ink;
  ctx.fillRect(36, -7, 7, 14);
  rectStroke(ctx, -42, -16, 78, 32, 2.5, P.ink);
  cLabel(ctx, 'AA', -14, 1, '800 18px "Spline Sans Mono", monospace', P.paper, { maxW: 48 });
  cLabel(ctx, '+', 25, 1, '900 18px "Spline Sans Mono", monospace', P.ink, { maxW: 16 });
  ctx.restore();
}

function drawPortraitCard(ctx, img, x, y, size, { enterP = 1, accent = P.blue } = {}) {
  const ep = clamp(enterP);
  if (ep <= 0.01) return;
  const footH = 44;
  const totalH = size + footH;
  const hw = size * 0.5;
  const hh = totalH * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(1, ep * 3.5);
  const sc = lerp(0.86, 1.0, snapOut(ep));
  ctx.scale(sc, sc);

  // Hard offset Clinical Blue plate shadow
  ctx.fillStyle = accent;
  ctx.fillRect(-hw + 6, -hh + 6, size, totalH);
  ctx.fillStyle = P.paper;
  ctx.fillRect(-hw, -hh, size, totalH);

  ctx.save();
  ctx.beginPath(); ctx.rect(-hw, -hh, size, size); ctx.clip();
  if (img && (img.naturalWidth > 0 || img.width > 0)) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const s = Math.max(size / iw, size / ih);
    const dw = iw * s;
    const dh = ih * s;
    ctx.drawImage(img, -dw * 0.5, -hh + (size - dh) * 0.08, dw, dh);
  }
  ctx.restore();

  // Crisp name footer bar
  ctx.fillStyle = accent;
  ctx.fillRect(-hw, -hh + size, size, footH);
  cLabel(ctx, 'SHAWN ACHOR', 0, -hh + size + 16, '900 22px "Barlow Condensed", sans-serif', P.paper, { maxW: size - 12 });
  cLabel(ctx, 'HARVARD · AUTHOR', 0, -hh + size + 34, '600 10px "Spline Sans Mono", monospace', P.paper, { maxW: size - 12, alpha: 0.90 });
  rectStroke(ctx, -hw, -hh, size, totalH, 3.5, P.paper);
  ctx.restore();
}

bootEngine(async ({ timing: { T, wordCue } }) => {
  const DUR = T.dur; // 78.396 s

  // Verified CC BY-SA 3.0 B&W portrait of Shawn Achor (Wikimedia Commons)
  const imgAchor = await loadScreenshotImage('./assets/evidence/shawn_achor.png');

  // 20 alternating Paper <-> Ink shot cuts locked verbatim to data/words.txt
  const tS02 = 2.52;
  const tS03 = 6.46;
  const tS04A = 10.42;
  const tS04B = 13.60;
  const tS05 = 19.86;
  const tS06A = 21.86;
  const tS06B = 27.96;
  const tS07 = 31.26;
  const tS08 = 36.22;
  const tS09 = 38.44;
  const tS10A = 41.08;
  const tS10B = 47.64;
  const tS11 = 50.56;
  const tS12 = 53.50;
  const tS13 = 56.46;
  const tS14 = 58.64;
  const tS15 = 65.58; // <- Standalone Short #2 loop-cut end frame!
  const tS16 = 70.30; // <- Master Ch. 5 Rehook begins
  const tS17 = 73.00;
  const tS18 = 76.26;

  // Dynamic caption accent schedule locked to each shot's semantic color
  setCaptionAccentSchedule((t) => {
    if (t >= tS03 && t < tS04A) return { accent: P.blue, activeFg: P.ink, y: 958 };
    if (t >= tS04B && t < tS05) return { accent: P.crimsonHot, activeFg: P.paper, y: 958 };
    if (t >= tS08 && t < tS09) return { accent: P.blue, activeFg: P.ink, y: 958 };
    if (t >= tS09 && t < tS10A) return { accent: P.crimsonHot, activeFg: P.paper, y: 958 };
    if (t >= tS18) return { accent: P.burnt, activeFg: P.paper, y: 882 }; // sits cleanly ABOVE NEXT: CH.05 rail!
    return { accent: P.signal, activeFg: P.ink, y: 958 };
  });

  // Exact word cues verified verbatim against data/words.txt
  const wKill1 = wordCue('kill', 1);
  const wHabit1 = wordCue('habit', 1);
  const wAchor2 = wordCue("Achor's,", 2);
  const wHappy2 = wordCue('Happiness', 2);
  const wAdv2 = wordCue('Advantage.', 2);
  const wGuitar3 = wordCue('guitar', 3);
  const wNightly3 = wordCue('nightly', 3);
  const wFour4 = wordCue('Four', 4);
  const wQuit4 = wordCue('quit.', 4);
  const wCloset5 = wordCue('closet', 5);
  const wTwenty5 = wordCue('twenty', 5);
  const wCouch5 = wordCue('couch.', 5);
  const wTwo6 = wordCue('two', 6);
  const wChanged6 = wordCue('changed.', 6);
  const wStand7 = wordCue('stand', 7);
  const wLiving7 = wordCue('living', 7);
  const wSameGuy8 = wordCue('guy.', 8);
  const wSameMot8 = wordCue('motivation.', 8);
  const wTwentyOne9 = wordCue('twenty-one', 9);
  const wStraight9 = wordCue('straight.', 9);
  const wFee10 = wordCue('fee:', 10);
  const wAct10 = wordCue('activation', 10);
  const wEnergy10 = wordCue('energy.', 10);
  const wTiny11 = wordCue('tiny', 11);
  const wNoon11 = wordCue('noon.', 11);
  const wNinePM11 = wordCue('nine', 11);
  const wEmpty11 = wordCue('empty,', 11);
  const wBrick11 = wordCue('brick', 11);
  const wWall11 = wordCue('wall.', 11);
  const wPull12 = wordCue('pull', 12);
  const wBatteries12 = wordCue('batteries', 12);
  const wStash12 = wordCue('stash', 12);
  const wTwenty12 = wordCue('twenty', 12);
  const wStop12 = wordCue('stop', 12);
  const wAccident12 = wordCue('accident.', 12);
  const wStop13 = wordCue('Stop', 13);
  const wStronger13 = wordCue('stronger', 13);
  const wPM13 = wordCue('PM?', 13);
  const wStart14 = wordCue('Start', 14);
  const wRig14 = wordCue('rig', 14);
  const wRoom14 = wordCue('room', 14);
  const wAM14 = wordCue('AM?', 14);
  const wZero15 = wordCue('zero-click', 15);
  const wSetup15 = wordCue('setup.', 15);
  const wNotebook16 = wordCue('notebook', 16);
  const wPen16 = wordCue('pen', 16);
  const wFile16 = wordCue('file', 16);
  const wLine16 = wordCue('line.', 16);
  const wZero17 = wordCue('zero', 17);
  const wTwenty17 = wordCue('twenty', 17);
  const wDist17 = wordCue('distractions.', 17);
  const wCleared18 = wordCue('cleared', 18);
  const wCrushed18 = wordCue('crushed', 18);
  const wAmbush19 = wordCue('ambushes', 19);
  const wBegin19 = wordCue('begin:', 19);
  const wBrain19 = wordCue('brain', 19);
  const wNeg19 = wordCue('negotiating.', 19);

  // ---------------- 18 SCENE PAINTERS (MATCHING NEON CONTACT SHEETS 01 & 02) ----------------

  function paintKeycap04(ctx, t) {
    // S01 · INK / SIGNAL ORANGE — Opens out of Part 3 vertical #F0784A wall morphing into Keycap 04!
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P4_S01_Keycap04', dur: DUR, vignette: 0.22 });
    const morphP = seg(t, 0.0, 0.28, easeOutExpo);
    const press = t < 0.28 ? 0
      : t < 0.42 ? seg(t, 0.28, 0.42, easeOutExpo)
        : 1 - seg(t, 0.42, 0.68, snapOut);
    const breath = 1 + 0.01 * Math.sin(Math.max(0, t - 0.68) * 3.4);

    if (morphP < 0.99) {
      // Morph Part 3's vertical bisecting Signal Orange wall (34x560) straight into Keycap 04 top rim!
      const ww = lerp(34, 212, morphP);
      const wh = lerp(560, 10, morphP);
      const wy = lerp(486, 286, morphP);
      ctx.fillStyle = P.signal;
      ctx.fillRect(CX - ww * 0.5, wy - wh * 0.5, ww, wh);
    }

    cLabel(ctx, 'TOLL FOUR:', CX, 214, '700 22px "Spline Sans Mono", monospace', P.signal, {
      alpha: seg(t, 0.14, 0.36), maxW: 480,
    });
    if (morphP > 0.22) {
      ctx.save();
      ctx.globalAlpha = invLerp(0.22, 0.85, morphP);
      ctx.translate(CX, 386);
      ctx.scale(breath, breath);
      drawKeycap04(ctx, 0, 0, 212, press, P.signal);
      ctx.restore();
    }

    drawKineticWord(ctx, 'THE', CX, 578, seg(t, 0.24, 0.58), {
      size: 100, color: P.paper, fromY: 42, maxW: 500,
    });
    drawKineticWord(ctx, '20-SECOND', CX, 688, seg(t, 0.36, 0.74), {
      size: 112, color: P.signal, fromY: 48, maxW: 520,
    });
    drawKineticWord(ctx, 'WALL', CX, 798, seg(t, 0.50, 0.88), {
      size: 118, color: P.paper, fromY: 54, maxW: 500,
    });
    ctx.fillStyle = P.signal;
    const lineP = seg(t, 0.58, 0.94);
    ctx.fillRect(CX - 140 * lineP, 868, 280 * lineP, 6);
  }

  function paintTwentySecHook(ctx, t) {
    // S02 · PAPER / BURNT ORANGE — Vertical 00:20 slab slams downward cracking HABIT progress bar at 0%!
    const hitT = wKill1 - 0.14;
    const dropP = seg(t, tS02 + 0.24, hitT + 0.12, easeInQuad);
    const [sx, sy] = shakeOffset(t, hitT + 0.10, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P4_S02_TwentySecHook', dur: DUR, vignette: 0.10 });

    drawKineticWord(ctx, '20 SECONDS', CX, 250, seg(t, tS02 + 0.04, tS02 + 0.34), {
      size: 94, color: P.burnt, fromY: -36, maxW: 510,
    });
    drawKineticWord(ctx, 'KILLS THE HABIT', CX, 344, seg(t, tS02 + 0.18, wHabit1 + 0.16), {
      size: 86, color: P.ink, fromY: 32, maxW: 510,
    });

    // Horizontal HABIT progress track (510px wide, strictly inside corridor)
    const tx = CX - 255;
    const ty = 696;
    const barW = 510;
    const barH = 44;
    const cracked = t >= hitT + 0.10;
    const fillFrac = cracked ? 0.48 : lerp(0.18, 0.48, seg(t, tS02 + 0.15, hitT + 0.10));

    // Left / right split pieces tilt slightly down on impact!
    ctx.save();
    ctx.translate(CX, ty + barH * 0.5);
    if (cracked) {
      const tilt = seg(t, hitT + 0.10, hitT + 0.32, snapOut) * 0.045;
      // Left half
      ctx.save(); ctx.rotate(-tilt);
      ctx.fillStyle = P.ink; ctx.fillRect(-barW * 0.5, -barH * 0.5, barW * 0.5 - 4, barH);
      cLabel(ctx, 'HABIT', -barW * 0.5 + 18, 2, '800 24px "Barlow Condensed", sans-serif', P.paper, { align: 'left', maxW: 110 });
      ctx.restore();
      // Right empty outline half
      ctx.save(); ctx.rotate(tilt);
      ctx.fillStyle = P.paper; ctx.fillRect(4, -barH * 0.5, barW * 0.5 - 4, barH);
      rectStroke(ctx, 4, -barH * 0.5, barW * 0.5 - 4, barH, 3.5, P.ink);
      ctx.restore();
    } else {
      ctx.fillStyle = P.paper; ctx.fillRect(-barW * 0.5, -barH * 0.5, barW, barH);
      ctx.fillStyle = P.ink; ctx.fillRect(-barW * 0.5, -barH * 0.5, barW * fillFrac, barH);
      rectStroke(ctx, -barW * 0.5, -barH * 0.5, barW, barH, 3.5, P.ink);
      cLabel(ctx, 'HABIT', -barW * 0.5 + 18, 2, '800 24px "Barlow Condensed", sans-serif', P.paper, { align: 'left', maxW: 110 });
    }
    ctx.restore();

    // Vertical 00:20 Signal Orange wall slab slamming down into the wider center notch crack! (Sheet 01 S02)
    const wallY = lerp(220, 668, dropP);
    if (dropP > 0.01) {
      ctx.fillStyle = P.signal;
      ctx.fillRect(CX - 28, wallY - 232, 56, 232);
      ctx.beginPath();
      ctx.moveTo(CX - 28, wallY); ctx.lineTo(CX + 28, wallY); ctx.lineTo(CX, wallY + 30); ctx.closePath();
      ctx.fill();
      cLabel(ctx, '00:20', CX + 82, wallY - 104, '800 28px "Spline Sans Mono", monospace', P.burnt, { maxW: 126 });
    }
    // Crisp impact shatter ticks on contact
    if (cracked) {
      const sp = seg(t, hitT + 0.10, hitT + 0.42, easeOutExpo);
      ctx.strokeStyle = P.burnt;
      ctx.lineWidth = 4;
      [[-42, -32, -74, -56], [42, -32, 74, -56], [-32, -46, -50, -78], [32, -46, 50, -78]].forEach(([x0, y0, x1, y1]) => {
        ctx.beginPath();
        ctx.moveTo(CX + lerp(x0, x1, sp * 0.5), ty + lerp(y0, y1, sp * 0.5));
        ctx.lineTo(CX + lerp(x0, x1, sp), ty + lerp(y0, y1, sp));
        ctx.stroke();
      });
    }
    cLabel(ctx, '0%', CX, 774, '900 32px "Spline Sans Mono", monospace', P.ink, { maxW: 100 });
    ctx.restore();
  }

  function paintAchorBookPlate(ctx, t) {
    // S03 · INK / CLINICAL BLUE — VERIFIED B&W Shawn Achor portrait + The Happiness Advantage book cover + guitar!
    drawAtmosphere(ctx, t, { light: false, accent: P.blue, shotId: 'P4_S03_AchorBookPlate', dur: DUR, vignette: 0.22 });

    // Top eyebrow
    cLabel(ctx, 'THE EXPERIMENT  ·  REAL WORLD TEST', CX, 178, '700 17px "Spline Sans Mono", monospace', P.blue, { maxW: 500 });

    // Left hero: Verified CC BY-SA 3.0 B&W portrait of Shawn Achor (x: 706..918)
    drawPortraitCard(ctx, imgAchor, CX - 144, 412, 206, {
      enterP: seg(t, tS03 + 0.08, wAchor2 + 0.12),
      accent: P.blue,
    });

    // Right hero: Crisp flat Clinical Blue book cover "THE HAPPINESS ADVANTAGE" (slightly tucked behind upright guitar!)
    const bkP = seg(t, wHappy2 - 0.55, wAdv2 + 0.06, snapOut);
    if (bkP > 0.01) {
      ctx.save();
      ctx.translate(CX + 86, 412);
      ctx.scale(lerp(0.88, 1.0, bkP), lerp(0.88, 1.0, bkP));
      ctx.fillStyle = P.paper;
      ctx.fillRect(-100, -144, 18, 288);
      ctx.fillStyle = P.blue;
      ctx.fillRect(-82, -144, 192, 288);
      rectStroke(ctx, -100, -144, 210, 288, 3.5, P.paper);
      cLabel(ctx, 'THE', 10, -72, '800 28px "Barlow Condensed", sans-serif', P.paper, { maxW: 164 });
      cLabel(ctx, 'HAPPINESS', 10, -34, '900 40px "Barlow Condensed", sans-serif', P.paper, { maxW: 170 });
      cLabel(ctx, 'ADVANTAGE', 10, 6, '900 38px "Barlow Condensed", sans-serif', P.paper, { maxW: 170 });
      ctx.fillStyle = P.paper;
      ctx.fillRect(-52, 42, 124, 3);
      cLabel(ctx, 'SHAWN ACHOR', 10, 78, '700 16px "Spline Sans Mono", monospace', P.ink, { maxW: 164 });
      ctx.restore();
    }

    // Upright taller flat acoustic guitar overlapping the right edge of the book cover! (Sheet 01 S03 drama!)
    const gP = seg(t, tS03 + 0.45, wAdv2 + 0.12, snapOut);
    if (gP > 0.01) {
      drawAcousticGuitar(ctx, CX + 190, 494, 1.48 * gP, {
        bodyCol: P.paper, strokeCol: P.blue, holeCol: P.ink, neckCol: P.paper, accentCol: P.blue, angle: 0,
      });
    }
    ctx.fillStyle = P.blue;
    const ruleW = 486 * seg(t, wHappy2 - 0.12, wAdv2 + 0.25, snapOut);
    ctx.fillRect(CX - ruleW * 0.5, 728, ruleW, 5);
    cLabel(ctx, 'PHOTO: GAGE SKIDMORE / CC BY-SA 3.0', CX, 764, '500 11px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 480 });
  }

  function paintFloorplanCloset(ctx, t, phaseB = false) {
    // S04A (Nightly goal + 01..04 ticks) & S04B (4 DAYS · QUIT + couch -> +20 SEC -> closet guitar!)
    const [sx, sy] = shakeOffset(t, wQuit4 - 0.04, 5, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, {
      light: true, accent: phaseB ? P.crimson : P.burnt,
      shotId: phaseB ? 'P4_S04B_ClosetQuit' : 'P4_S04A_NightlyGoal', dur: DUR, vignette: 0.10,
    });

    const floorY = 616;
    const panX = phaseB ? lerp(0, -14, seg(t, wCloset5 - 0.35, wCouch5 + 0.15, easeInOutCubic)) : 0;
    ctx.translate(panX, 0);

    // Top mono eyebrow
    cLabel(ctx, phaseB ? 'PROBLEM: HIDDEN FRICTION' : 'GOAL: PRACTICE GUITAR NIGHTLY', CX, 204, '700 20px "Spline Sans Mono", monospace', phaseB ? P.crimson : P.burnt, { maxW: 500 });

    // Clean flat floor datum inside corridor
    ctx.fillStyle = P.ink;
    ctx.fillRect(CX - 252, floorY, 504, 6);

    // Left: Chunkier flat Ink Couch silhouette (Sheet 01 S04!)
    const couchP = seg(t, tS04A + 0.08, tS04A + 0.42, snapOut);
    drawCouchFlat(ctx, CX - 166, floorY - 36, 1.06 * couchP, { color: P.ink, trim: P.paper });
    cLabel(ctx, 'COUCH', CX - 166, floorY + 28, '700 15px "Spline Sans Mono", monospace', P.ink, { maxW: 120 });

    if (!phaseB) {
      // Beat A: floating guitar silhouette + 4 square NIGHTLY day-ticks lighting up cleanly
      drawAcousticGuitar(ctx, CX + 132, floorY - 78, 1.05 * seg(t, wGuitar3 - 0.25, wNightly3 + 0.12, snapOut), {
        bodyCol: P.paper, strokeCol: P.ink, holeCol: P.ink, neckCol: P.ink, accentCol: P.burnt,
      });
      cLabel(ctx, 'NIGHTLY GOAL', CX + 132, floorY + 26, '700 14px "Spline Sans Mono", monospace', P.burnt, { maxW: 150 });
      // 01 .. 04 day slots warming up
      for (let i = 0; i < 4; i++) {
        const dp = seg(t, wNightly3 - 0.20 + i * 0.16, wNightly3 + 0.04 + i * 0.16, snapOut);
        const bx = CX - 150 + i * 100;
        ctx.fillStyle = dp > 0.2 ? P.burnt : P.paperShade;
        ctx.fillRect(bx - 30, 318, 60, 52);
        rectStroke(ctx, bx - 30, 318, 60, 52, 3, P.ink);
        cLabel(ctx, `D0${i + 1}`, bx, 345, '700 20px "Spline Sans Mono", monospace', dp > 0.2 ? P.paper : P.ink, { maxW: 52 });
      }
    } else {
      // Beat B: Chunkier closet door frame + dashed Crimson +20 SEC distance line + clean negative space above! (Sheet 01 S04)
      const closetP = seg(t, wCloset5 - 0.45, wCloset5 + 0.08, snapOut);
      if (closetP > 0.01) {
        const cxR = CX + 178;
        ctx.fillStyle = P.paperShade;
        ctx.fillRect(cxR - 59, floorY - 228 * closetP, 118, 228 * closetP);
        rectStroke(ctx, cxR - 59, floorY - 228 * closetP, 118, 228 * closetP, 5, P.ink);
        ctx.fillStyle = P.ink;
        ctx.fillRect(cxR - 67, floorY - 236 * closetP, 134, 12);
        ctx.fillStyle = P.crimson;
        ctx.fillRect(cxR - 48, floorY - 116, 7, 28);
        drawAcousticGuitar(ctx, cxR + 4, floorY - 72, 0.78 * closetP, {
          bodyCol: P.ink, strokeCol: P.ink, holeCol: P.paperShade, neckCol: P.ink,
        });
        cLabel(ctx, 'CLOSET', cxR, floorY + 28, '700 15px "Spline Sans Mono", monospace', P.crimson, { maxW: 120 });
      }

      // Dashed Cortisol Crimson +20 SEC horizontal caliper between couch & closet!
      const distP = seg(t, wTwenty5 - 0.26, wCouch5 + 0.14, snapOut);
      if (distP > 0.01) {
        const xA = CX - 80;
        const xB = lerp(xA, CX + 108, distP);
        ctx.strokeStyle = P.crimson;
        ctx.lineWidth = 4.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(xA, floorY - 98); ctx.lineTo(xB, floorY - 98); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = P.crimson;
        ctx.fillRect(xA - 2, floorY - 116, 4.5, 36);
        if (distP > 0.8) ctx.fillRect(xB - 2, floorY - 116, 4.5, 36);
        cLabel(ctx, '+20 SEC', (xA + (CX + 108)) * 0.5, floorY - 134, '900 34px "Barlow Condensed", sans-serif', P.crimson, { maxW: 180, alpha: distP });
      }

      // Tilted solid Crimson stamp: 4 DAYS · QUIT!
      const stampP = seg(t, wFour4 - 0.04, wQuit4 + 0.08, snapOut);
      if (stampP > 0.01) {
        drawRubberStamp(ctx, CX, 748, '4 DAYS · QUIT', lerp(1.36, 1.0, stampP), -0.09, {
          color: P.crimson, bg: P.paper, alpha: stampP,
        });
      }
    }
    ctx.restore();
  }

  function paintTwoDollarPivot(ctx, t) {
    // S05 · INK / SIGNAL ORANGE — Monumental kinetic pivot: WATCH WHAT / $2 / CHANGED.
    const ext = seg(t, tS05 + 0.05, wTwo6 + 0.25, easeOutExpo);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P4_S05_TwoDollarPivot', dur: DUR, extra: { ext }, vignette: 0.24 });

    // Slightly wider, bolder horizontal Paper drafting calipers above & below $2
    const cP = seg(t, wTwo6 - 0.14, wTwo6 + 0.18, snapOut);
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 200 * cP, 422, 400 * cP, 5);
    ctx.fillRect(CX - 200 * cP, 654, 400 * cP, 5);
    if (cP > 0.5) {
      ctx.fillRect(CX - 200, 408, 5, 28);
      ctx.fillRect(CX + 195, 408, 5, 28);
      ctx.fillRect(CX - 200, 644, 5, 28);
      ctx.fillRect(CX + 195, 644, 5, 28);
    }

    drawKineticWord(ctx, 'WATCH WHAT', CX, 344, seg(t, tS05 + 0.02, tS05 + 0.24), {
      size: 76, color: P.paper, fromY: -40, maxW: 480,
    });
    const dScale = t >= wTwo6 - 0.12 ? lerp(1.18, 1.0, seg(t, wTwo6 - 0.12, wTwo6 + 0.22, snapOut)) : 0;
    if (dScale > 0) {
      ctx.save();
      ctx.translate(CX, 540);
      ctx.scale(dScale, dScale);
      cLabel(ctx, '$2', 0, 8, '900 186px "Barlow Condensed", sans-serif', P.signal, { maxW: 420 });
      ctx.restore();
    }
    drawKineticWord(ctx, 'CHANGED.', CX, 738, seg(t, wChanged6 - 0.22, wChanged6 + 0.14), {
      size: 98, color: P.paper, fromY: 46, maxW: 480,
    });
  }

  function paintStandAndStreak(ctx, t, showMatrix = false) {
    // S06A ($2 STAND · 0 SEC beside couch + SAME GUY / SAME MOTIVATION)
    // S06B (3x7 grid of 21 Signal Orange streak ticks lighting sequentially -> 21 DAYS STRAIGHT!)
    const streakP = showMatrix ? seg(t, wTwentyOne9 - 0.25, wStraight9 + 0.12, (u) => u) : 0;
    drawAtmosphere(ctx, t, {
      light: true, accent: P.burnt,
      shotId: showMatrix ? 'P4_S06B_TwentyOneDays' : 'P4_S06A_TwoDollarStand',
      dur: DUR, extra: { streakP }, vignette: 0.10,
    });

    const floorY = showMatrix ? 406 : 566;
    ctx.fillStyle = P.ink;
    ctx.fillRect(CX - 236, floorY, 472, 5);

    // Couch right beside guitar on $2 A-frame stand!
    const shX = showMatrix ? -18 : 0;
    drawCouchFlat(ctx, CX - 102 + shX, floorY - 34, 0.92, { color: P.ink, trim: P.paper });
    const snapP = seg(t, tS06A + 0.26, wStand7 + 0.14, springOver);
    const gx = showMatrix ? CX + 62 + shX : lerp(CX + 186, CX + 62, snapP);
    // Flat $2 A-frame stand legs
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx - 22, floorY); ctx.lineTo(gx, floorY - 34); ctx.lineTo(gx + 22, floorY);
    ctx.stroke();
    drawAcousticGuitar(ctx, gx, floorY - 76, 1.06, {
      bodyCol: P.signal, strokeCol: P.ink, holeCol: P.ink, neckCol: P.ink, accentCol: P.ink,
    });
    // Tag: $2 STAND / 0 SEC
    ctx.fillStyle = P.burnt;
    ctx.fillRect(gx + 46, floorY - 122, 128, 60);
    cLabel(ctx, '$2 STAND', gx + 110, floorY - 104, '900 24px "Barlow Condensed", sans-serif', P.paper, { maxW: 116 });
    cLabel(ctx, '0 SEC', gx + 110, floorY - 76, '700 18px "Spline Sans Mono", monospace', P.paper, { maxW: 116 });

    if (!showMatrix) {
      cLabel(ctx, 'LIVING ROOM  ·  ZERO FRICTION', CX, 224, '700 20px "Spline Sans Mono", monospace', P.burnt, { maxW: 500 });
      // Beat B pills: SAME GUY / SAME MOTIVATION (zero human silhouettes!)
      const p1 = seg(t, wSameGuy8 - 0.34, wSameGuy8 + 0.08, snapOut);
      const p2 = seg(t, wSameMot8 - 0.56, wSameMot8 + 0.04, snapOut);
      if (p1 > 0.01) {
        ctx.save(); ctx.translate(CX - 116, 706); ctx.scale(lerp(1.2, 1, p1), lerp(1.2, 1, p1));
        ctx.fillStyle = P.ink; ctx.fillRect(-106, -26, 212, 52);
        cLabel(ctx, 'SAME GUY', 0, 2, '800 28px "Barlow Condensed", sans-serif', P.paper, { maxW: 196 });
        ctx.restore();
      }
      if (p2 > 0.01) {
        ctx.save(); ctx.translate(CX + 116, 706); ctx.scale(lerp(1.2, 1, p2), lerp(1.2, 1, p2));
        ctx.fillStyle = P.paper; ctx.fillRect(-118, -26, 236, 52);
        rectStroke(ctx, -118, -26, 236, 52, 3.5, P.ink);
        cLabel(ctx, 'SAME MOTIVATION', 0, 2, '800 26px "Barlow Condensed", sans-serif', P.ink, { maxW: 220 });
        ctx.restore();
      }
      if (t >= wLiving7 - 0.1 && t < wSameGuy8 - 0.3) {
        cLabel(ctx, 'CLOSET WALL: REMOVED', CX, 680, '700 18px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 400 });
      }
    } else {
      // Beat C: Crisp 3x7 matrix of 21 flat Signal Orange calendar streak ticks!
      const litCount = Math.min(21, Math.floor(streakP * 21.8));
      const cols = 7;
      const rows = 3;
      const cell = 54;
      const gap = 14;
      const gw = cols * cell + (cols - 1) * gap; // 462px <= 540px!
      const gx0 = CX - gw * 0.5;
      const gy0 = 492;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const x = gx0 + c * (cell + gap);
          const y = gy0 + r * (cell + gap + 4);
          const on = idx < litCount;
          ctx.fillStyle = on ? P.signal : P.paperShade;
          ctx.fillRect(x, y, cell, cell);
          // Calendar twin stub rings along top edge
          ctx.fillStyle = P.ink;
          ctx.fillRect(x + 12, y - 5, 6, 10);
          ctx.fillRect(x + cell - 18, y - 5, 6, 10);
          rectStroke(ctx, x, y, cell, cell, 2.8, P.ink);
          cLabel(ctx, String(idx + 1).padStart(2, '0'), x + cell * 0.5, y + cell * 0.54, '700 17px "Spline Sans Mono", monospace', on ? P.ink : P.mutedLight, { maxW: 44 });
        }
      }
      drawKineticWord(ctx, '21 DAYS STRAIGHT', CX, 774, seg(t, wTwentyOne9 - 0.14, wStraight9 + 0.16), {
        size: 76, color: P.burnt, fromY: 32, maxW: 510,
      });
    }
  }

  function paintActivationEnergy(ctx, t) {
    // S07 · INK / SIGNAL ORANGE — Steep dashed curve stalls sphere -> flattens so sphere rolls effortlessly!
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P4_S07_ActivationEnergy', dur: DUR, vignette: 0.22 });

    cLabel(ctx, 'ACTIVATION ENERGY', CX, 206, '900 72px "Barlow Condensed", sans-serif', P.paper, { maxW: 510 });
    cLabel(ctx, t >= wFee10 - 0.15 ? 'THE ENTRANCE FEE' : 'WHY WILLPOWER BREAKS', CX, 266, '700 18px "Spline Sans Mono", monospace', P.signal, { maxW: 480 });

    const ox = CX - 236;
    const baseY = 740;
    const axW = 472;
    const flattenP = seg(t, wAct10 - 0.24, wEnergy10 + 0.28, easeInOutCubic);

    // Coordinate axes
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(ox, 332); ctx.lineTo(ox, baseY); ctx.lineTo(ox + axW, baseY);
    ctx.stroke();

    // Curve height helper: steep hump at u=0.22 -> flattens cleanly!
    const steepY = (u) => {
      const hump = Math.exp(-Math.pow((u - 0.28) / 0.16, 2)) * 310;
      const tail = (1 - u) * 56;
      return baseY - 36 - tail - hump;
    };
    const flatY = (u) => {
      const hump = Math.exp(-Math.pow((u - 0.28) / 0.22, 2)) * 58;
      const tail = (1 - u) * 32;
      return baseY - 36 - tail - hump;
    };
    const curY = (u) => lerp(steepY(u), flatY(u), flattenP);

    // Ghost dashed reference of original steep curve
    ctx.strokeStyle = 'rgba(240,120,74,0.48)';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const px = ox + 16 + u * (axW - 32);
      if (i === 0) ctx.moveTo(px, steepY(u)); else ctx.lineTo(px, steepY(u));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Live solid Signal Orange flattening curve
    ctx.strokeStyle = P.signal;
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const px = ox + 16 + u * (axW - 32);
      if (i === 0) ctx.moveTo(px, curY(u)); else ctx.lineTo(px, curY(u));
    }
    ctx.stroke();

    // Rolling sphere: stalls & falls back before flattenP -> glides smoothly across after flattenP!
    let uBall = 0.08;
    if (flattenP < 0.25) {
      const attempt = seg(t, tS07 + 0.35, wFee10 - 0.25, easeInOutCubic);
      uBall = attempt < 0.55 ? lerp(0.06, 0.24, attempt / 0.55) : lerp(0.24, 0.08, (attempt - 0.55) / 0.45);
    } else {
      uBall = lerp(0.10, 0.88, seg(t, wAct10 - 0.10, wEnergy10 + 0.32, easeInOutCubic));
    }
    const bx = ox + 16 + uBall * (axW - 32);
    const by = curY(uBall) - 22;
    // Crisp tiny directional → arrow along flattened slope (Sheet 01 S07!)
    if (flattenP > 0.45) {
      const au = Math.min(0.84, uBall + 0.14);
      const ax0 = ox + 16 + (au - 0.08) * (axW - 32);
      const ay0 = curY(au - 0.08) - 22;
      const ax1 = ox + 16 + au * (axW - 32);
      const ay1 = curY(au) - 22;
      ctx.strokeStyle = P.signal;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(ax0, ay0); ctx.lineTo(ax1, ay1); ctx.stroke();
      ctx.fillStyle = P.signal;
      ctx.beginPath();
      ctx.moveTo(ax1 + 8, ay1); ctx.lineTo(ax1 - 6, ay1 - 6); ctx.lineTo(ax1 - 6, ay1 + 6); ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = P.signal;
    ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2); ctx.fill();

    cLabel(ctx, 'START', ox + 28, baseY + 30, '600 14px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left', maxW: 90 });
    cLabel(ctx, 'HABIT RUNWAY →', ox + axW - 8, baseY + 30, '600 14px "Spline Sans Mono", monospace', P.signal, { align: 'right', maxW: 180 });
  }

  function paintNoonTiny(ctx, t) {
    // S08 · PAPER / DEEP CLINICAL BLUE — Calm 12:00 PM · NOON tiny 20 SEC bump!
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P4_S08_NoonTiny', dur: DUR, vignette: 0.08 });

    cLabel(ctx, '12:00 PM · NOON', CX, 260, '900 72px "Barlow Condensed", sans-serif', P.blueDeep, { maxW: 480 });
    cLabel(ctx, 'FULL ENERGY  ·  TINY BUMP', CX, 322, '700 18px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 460 });

    const baseY = 676;
    const ox = CX - 224;
    const axW = 448;
    // Baseline with slightly taller, clearer 20 SEC bump dead-center (Sheet 01 S08!)
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ox, baseY);
    ctx.lineTo(CX - 54, baseY);
    ctx.quadraticCurveTo(CX, baseY - 52, CX + 54, baseY);
    ctx.lineTo(ox + axW, baseY);
    ctx.stroke();

    // Small caliper label "20 SEC"
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(CX - 48, baseY - 76, 96, 3.5);
    ctx.fillRect(CX - 48, baseY - 84, 3.5, 20);
    ctx.fillRect(CX + 44.5, baseY - 84, 3.5, 20);
    cLabel(ctx, '20 SEC', CX, baseY - 102, '800 25px "Spline Sans Mono", monospace', P.blueDeep, { maxW: 140 });

    // Blue sphere glides effortlessly over bump + crisp horizontal → arrow!
    const u = seg(t, tS08 + 0.14, wNoon11 + 0.12, easeInOutCubic);
    const bx = lerp(ox + 32, ox + axW - 36, u);
    const bump = Math.abs(bx - CX) < 54 ? Math.cos(((bx - CX) / 54) * Math.PI * 0.5) * 26 : 0;
    ctx.fillStyle = P.blueDeep;
    ctx.beginPath(); ctx.arc(bx, baseY - 22 - bump, 22, 0, Math.PI * 2); ctx.fill();
    if (bx < CX - 64) {
      ctx.strokeStyle = P.blueDeep; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx + 30, baseY - 22); ctx.lineTo(bx + 76, baseY - 22); ctx.stroke();
      ctx.fillStyle = P.blueDeep;
      ctx.beginPath();
      ctx.moveTo(bx + 84, baseY - 22); ctx.lineTo(bx + 68, baseY - 30); ctx.lineTo(bx + 68, baseY - 14); ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = P.blueDeep;
    ctx.fillRect(bx - 52, baseY - 26 - bump, 18, 3);
    ctx.fillRect(bx - 64, baseY - 16 - bump, 24, 3);
  }

  function paintNinePMBrickWall(ctx, t) {
    // S09 · INK / CORTISOL CRIMSON — 9:00 PM · ON EMPTY 0% battery + tall flat Crimson BRICK WALL slam!
    const slamT = wBrick11 - 0.10;
    const slamP = seg(t, tS09 + 0.30, slamT + 0.14, easeInQuad);
    const [sx, sy] = shakeOffset(t, slamT + 0.14, 8, 0.22);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P4_S09_NinePMBrickWall', dur: DUR, extra: { slam: slamP }, vignette: 0.24 });

    cLabel(ctx, '9:00 PM · ON EMPTY', CX, 206, '900 66px "Barlow Condensed", sans-serif', P.paper, { maxW: 500 });

    // Empty 0% flat battery outline pulsing Crimson
    const batCol = P.crimsonHot;
    rectStroke(ctx, CX - 66, 260, 88, 38, 3.5, P.paper);
    ctx.fillStyle = P.paper; ctx.fillRect(CX + 22, 270, 8, 18);
    ctx.fillStyle = batCol; ctx.fillRect(CX - 58, 268, 12, 22);
    cLabel(ctx, '0%', CX + 64, 280, '900 32px "Spline Sans Mono", monospace', batCol, { maxW: 80 });

    const baseY = 768;
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 246, baseY, 492, 5);

    // Massive flat 2D solid Crimson BRICK WALL slamming straight down!
    const wallH = 382;
    const wallW = 248;
    const wy = lerp(-wallH, baseY - wallH, slamP);
    drawBrickWall(ctx, CX - wallW * 0.5 + 32, wy, wallW, wallH, {
      fill: P.crimson, mortar: P.ink, label: 'BRICK WALL',
    });

    // Dead-stopped small Paper sphere bouncing flat against the brick wall!
    const hitU = seg(t, tS09 + 0.15, slamT + 0.12, easeInQuad);
    const bX = lerp(CX - 208, CX - wallW * 0.5 + 10, hitU);
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(bX, baseY - 22, 20, 0, Math.PI * 2); ctx.fill();
    if (hitU > 0.6) {
      ctx.fillStyle = P.paper;
      ctx.fillRect(bX - 52, baseY - 26, 20, 3);
      ctx.fillRect(bX - 44, baseY - 16, 14, 3);
    }
    ctx.restore();
  }

  function paintRemoteBatteries(ctx, t, blockedState = false) {
    // S10A (remote ejects 2 AA batteries + +20 SEC barrier slams) & S10B (OFF pill clicks, DISTRACTION BLOCKED)
    const barOn = blockedState ? 1 : seg(t, wStash12 - 0.14, wTwenty12 + 0.18, snapOut);
    drawAtmosphere(ctx, t, {
      light: true, accent: P.burnt,
      shotId: 'P4_S10_RemoteBatteries', dur: DUR, extra: { barOn }, vignette: 0.10,
    });

    cLabel(ctx, blockedState ? 'DISTRACTION BLOCKED' : 'FLIP IT ON DISTRACTIONS', CX, 174, '700 20px "Spline Sans Mono", monospace', P.burnt, { maxW: 500 });

    // Top: TV remote silhouette (y: 344) + OFF pill
    const doorOpen = blockedState ? 1 : seg(t, wPull12 - 0.10, wBatteries12 + 0.10, snapOut);
    drawRemoteSilhouette(ctx, CX, 344, 1.05, { doorOpen, accent: P.signal });
    const offP = blockedState ? 1 : seg(t, wStop12 - 0.10, wStop12 + 0.20, snapOut);
    if (offP > 0.01) {
      ctx.save();
      ctx.translate(CX + 116, 278);
      ctx.scale(lerp(1.25, 1.0, offP), lerp(1.25, 1.0, offP));
      ctx.fillStyle = P.paper; ctx.fillRect(-46, -24, 92, 48);
      rectStroke(ctx, -46, -24, 92, 48, 3.5, P.ink);
      cLabel(ctx, 'OFF', 0, 2, '900 30px "Barlow Condensed", sans-serif', P.ink, { maxW: 72 });
      ctx.restore();
    }

    // Middle: Bold solid horizontal Signal Orange +20 SEC barrier bar dividing remote & batteries!
    if (barOn > 0.01) {
      const bw = 486 * barOn;
      ctx.fillStyle = P.signal;
      ctx.fillRect(CX - bw * 0.5, 480, bw, 52);
      rectStroke(ctx, CX - bw * 0.5, 480, bw, 52, 3, P.ink);
      if (barOn > 0.45) {
        cLabel(ctx, '+20 SEC BARRIER', CX, 507, '900 30px "Spline Sans Mono", monospace', P.ink, { maxW: 420, alpha: invLerp(0.45, 0.85, barOn) });
      }
    }

    // Bottom: Two crisp chunkier AA batteries pulled right beneath +20 SEC barrier! (Sheet 02 S10)
    const ejectP = blockedState ? 1 : seg(t, wBatteries12 - 0.15, wStash12 + 0.42, easeInOutCubic);
    const by = lerp(430, 594, ejectP);
    if (ejectP > 0.01) {
      drawAABattery(ctx, CX - 78, by, 1.24, { angle: lerp(-0.18, 0, ejectP), accent: P.signal });
      drawAABattery(ctx, CX + 78, by, 1.24, { angle: lerp(0.18, 0, ejectP), accent: P.signal });
    }

    if (blockedState) {
      const tagP = seg(t, wStop12 - 0.1, wAccident12 + 0.08, snapOut);
      cLabel(ctx, 'ZERO ACCIDENTAL BINGING', CX, 760, '800 34px "Barlow Condensed", sans-serif', P.burnt, { maxW: 480, alpha: tagP });
    }
  }

  function paintStopAskingStronger(ctx, t) {
    // S11 · INK / CORTISOL CRIMSON — Diagonal -14 deg whip slash crossing the willpower question!
    const [sx, sy] = shakeOffset(t, wPM13, 6, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P4_S11_StopAskingStronger', dur: DUR, vignette: 0.22 });

    cLabel(ctx, 'STOP ASKING:', CX, 344, '700 28px "Spline Sans Mono", monospace', P.mutedDark, { alpha: seg(t, tS11 + 0.02, wStop13 + 0.18) });
    drawKineticWord(ctx, '“HOW DO I', CX, 456, seg(t, tS11 + 0.12, wStronger13 - 0.30), {
      size: 102, color: P.paper, fromX: -72, fromY: 0, maxW: 510,
    });
    drawKineticWord(ctx, 'STAY STRONGER', CX, 568, seg(t, tS11 + 0.24, wStronger13 + 0.04), {
      size: 102, color: P.paper, fromX: 72, fromY: 0, maxW: 510,
    });
    drawKineticWord(ctx, 'AT 9 PM?”', CX, 680, seg(t, wStronger13, wPM13 - 0.08), {
      size: 104, color: P.paper, fromY: 42, maxW: 500,
    });
    const sp = seg(t, wPM13 - 0.12, wPM13 + 0.18, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 200, 782, 1720, 326, sp, { color: P.crimson, lw: 18, fullBleed: true });
    }
    ctx.restore();
  }

  function paintStartAskingRig(ctx, t) {
    // S12 · PAPER / DEEP CLINICAL BLUE — Calm 9 AM chisel highlight bar behind RIG THE ROOM!
    const lock = seg(t, wRig14 - 0.12, wRoom14 + 0.20, snapOut);
    drawAtmosphere(ctx, t, { light: true, accent: P.blueDeep, shotId: 'P4_S12_StartAskingRig', dur: DUR, extra: { lock }, vignette: 0.08 });

    cLabel(ctx, 'START ASKING:', CX, 344, '700 28px "Spline Sans Mono", monospace', P.blueDeep, { alpha: seg(t, tS12 + 0.02, wStart14 + 0.20) });
    drawKineticWord(ctx, '“HOW DO I', CX, 456, seg(t, tS12 + 0.10, wRig14 - 0.18), {
      size: 102, color: P.ink, fromX: -72, fromY: 0, maxW: 510,
    });
    drawKineticWord(ctx, 'RIG THE ROOM', CX, 568, seg(t, wRig14 - 0.12, wRoom14 + 0.18), {
      size: 98, color: P.ink, highlight: true, highlightColor: P.blueDeep, highlightFg: P.paper,
      fromY: 40, maxW: 520, padXOverride: 16,
    });
    drawKineticWord(ctx, 'AT 9 AM?”', CX, 680, seg(t, wRoom14 + 0.06, wAM14 + 0.04), {
      size: 104, color: P.ink, fromY: 44, maxW: 500,
    });
  }

  function paintZeroClickTitle(ctx, t) {
    // S13 · INK / SIGNAL ORANGE — Giant 00:00 framed by horizontal Paper calipers + ZERO-CLICK SETUP!
    const ext = seg(t, tS13 + 0.04, wZero15 + 0.24, easeOutExpo);
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P4_S13_ZeroClickTitle', dur: DUR, extra: { ext }, vignette: 0.22 });

    cLabel(ctx, 'BUILD A:', CX, 286, '700 24px "Spline Sans Mono", monospace', P.mutedDark, { alpha: seg(t, tS13 + 0.02, tS13 + 0.24) });
    // Horizontal caliper rails above & below 00:00
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 220 * ext, 344, 440 * ext, 3);
    ctx.fillRect(CX - 220 * ext, 564, 440 * ext, 3);
    if (ext > 0.4) {
      for (let i = 0; i <= 10; i++) {
        const tx = CX - 220 + i * 44;
        ctx.fillRect(tx - 1, 336, 2, 16);
        ctx.fillRect(tx - 1, 556, 2, 16);
      }
    }
    const zScale = lerp(1.16, 1.0, seg(t, tS13 + 0.04, wZero15 + 0.14, snapOut));
    ctx.save();
    ctx.translate(CX, 456);
    ctx.scale(zScale, zScale);
    cLabel(ctx, '00:00', 0, 6, '900 176px "Barlow Condensed", sans-serif', P.signal, { maxW: 480 });
    ctx.restore();

    drawKineticWord(ctx, 'ZERO-CLICK', CX, 686, seg(t, wZero15 - 0.16, wZero15 + 0.22), {
      size: 108, color: P.paper, fromY: 44, maxW: 510,
    });
    drawKineticWord(ctx, 'SETUP', CX, 790, seg(t, wSetup15 - 0.22, wSetup15 + 0.12), {
      size: 112, color: P.paper, fromY: 48, maxW: 480,
    });
  }

  function paintZeroClickDesk(ctx, t) {
    // S14 · PAPER / BURNT ORANGE — Top-down architectural line-art desk: notebook + pen + laptop cursor!
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P4_S14_ZeroClickDesk', dur: DUR, vignette: 0.08 });

    cLabel(ctx, 'ZERO-CLICK SETUP', CX, 204, '900 68px "Barlow Condensed", sans-serif', P.ink, { maxW: 500 });
    cLabel(ctx, 'LEAVE TOMORROW’S FIRST STEP OPEN', CX, 260, '700 16px "Spline Sans Mono", monospace', P.burnt, { maxW: 500 });

    const nbP = seg(t, wNotebook16 - 0.18, wNotebook16 + 0.24, snapOut);
    const penP = seg(t, wPen16 - 0.16, wPen16 + 0.22, snapOut);
    const fileP = seg(t, wFile16 - 0.16, wLine16 + 0.08, snapOut);

    // Pre-beat dashed architectural desk blueprint so frame never looks empty before narration names each item!
    ctx.save();
    ctx.strokeStyle = 'rgba(166,62,36,0.34)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    if (nbP < 0.99) ctx.strokeRect(CX - 240, 436, 192, 176);
    if (penP < 0.99) ctx.strokeRect(CX - 26, 448, 16, 152);
    if (fileP < 0.99) {
      ctx.strokeRect(CX + 24, 408, 216, 134);
      ctx.strokeRect(CX + 18, 548, 228, 72);
    }
    ctx.setLineDash([]);
    ctx.restore();
    if (nbP < 0.2) {
      cLabel(ctx, '01 · NOTEBOOK', CX - 144, 524, '600 13px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 160 });
      cLabel(ctx, '02 · PEN', CX - 18, 636, '600 11px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 90 });
      cLabel(ctx, '03 · EXACT FILE', CX + 132, 475, '600 13px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 180 });
    }

    // 1. Open flat notebook (left of desk center)
    if (nbP > 0.01) {
      ctx.save();
      ctx.translate(CX - 144, 524);
      ctx.scale(lerp(0.84, 1.0, nbP), lerp(0.84, 1.0, nbP));
      ctx.fillStyle = P.burnt; ctx.fillRect(-102, -96, 204, 192);
      ctx.fillStyle = P.white; ctx.fillRect(-94, -88, 92, 176); ctx.fillRect(2, -88, 92, 176);
      // Spine & ruled ink lines
      ctx.fillStyle = P.ink; ctx.fillRect(-2, -92, 4, 184);
      rectStroke(ctx, -96, -90, 192, 180, 3, P.ink);
      ctx.fillStyle = P.ruleLight;
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(-80, -60 + i * 24, 64, 2.5);
        ctx.fillRect(16, -60 + i * 24, 64, 2.5);
      }
      ctx.restore();
    }

    // 2. Aligned sleek pen resting vertically beside notebook
    if (penP > 0.01) {
      ctx.save();
      ctx.translate(CX - 18, lerp(360, 524, penP));
      ctx.fillStyle = P.ink; ctx.fillRect(-7, -76, 14, 134);
      ctx.fillStyle = P.signal; ctx.fillRect(-7, -76, 14, 16);
      // Nib tip
      ctx.beginPath(); ctx.moveTo(-7, 58); ctx.lineTo(7, 58); ctx.lineTo(0, 76); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill();
      ctx.restore();
    }

    // 3. Minimal open laptop / exact file line with blinking Signal Orange cursor!
    if (fileP > 0.01) {
      ctx.save();
      ctx.translate(CX + 132, 524);
      ctx.scale(lerp(0.84, 1.0, fileP), lerp(0.84, 1.0, fileP));
      // Screen lid
      ctx.fillStyle = P.white; ctx.fillRect(-108, -116, 216, 134);
      rectStroke(ctx, -108, -116, 216, 134, 3.5, P.ink);
      // Top file line bar
      ctx.fillStyle = P.ruleLight;
      ctx.fillRect(-88, -86, 140, 6);
      ctx.fillRect(-88, -66, 118, 6);
      // Highlighted exact active line + blinking Orange cursor!
      ctx.fillStyle = P.signal;
      ctx.fillRect(-88, -42, 160, 12);
      if (Math.floor(t * 4) % 2 === 0) {
        ctx.fillStyle = P.ink;
        ctx.fillRect(76, -46, 5, 20);
      }
      // Keyboard deck
      ctx.fillStyle = P.paperShade; ctx.fillRect(-114, 24, 228, 72);
      rectStroke(ctx, -114, 24, 228, 72, 3.5, P.ink);
      // Trackpad
      rectStroke(ctx, -30, 56, 60, 30, 2, P.ink);
      ctx.restore();
    }

    // Ready pill badge
    const rdP = seg(t, wFile16 + 0.12, wLine16 + 0.28, snapOut);
    if (rdP > 0.01) {
      ctx.fillStyle = P.burnt;
      ctx.fillRect(CX - 134, 710, 268, 52);
      cLabel(ctx, '00:00  ·  READY', CX, 738, '800 24px "Spline Sans Mono", monospace', P.paper, { maxW: 244 });
    }
  }

  function paintLoopCutDualLane(ctx, t) {
    // S15 · INK / SIGNAL ORANGE · STANDALONE SHORT #2 LOOP CUT!
    // Upper lane: GOOD HABIT · 00:00 (open dashed runway)
    // Lower lane: DISTRACTION · +20 SEC (completely flat 2D vertical wall bar — ZERO 3D!)
    drawAtmosphere(ctx, t, { light: false, accent: P.signal, shotId: 'P4_S15_LoopCutDualLane', dur: DUR, vignette: 0.22 });

    // Sheet 02 S15: Left-aligned GOOD HABIT / DISTRACTION labels right beside compact lanes (all inside x: 676..1244!)
    const lx0 = 842;
    const lw = 382;
    // Upper Lane: GOOD HABIT (open, sphere glides straight through!)
    const goodP = seg(t, tS15 + 0.08, wZero17 + 0.22, easeInOutCubic);
    cLabel(ctx, 'GOOD', lx0 - 16, 334, '900 32px "Barlow Condensed", sans-serif', P.paper, { align: 'right', maxW: 150 });
    cLabel(ctx, 'HABIT', lx0 - 16, 366, '900 32px "Barlow Condensed", sans-serif', P.paper, { align: 'right', maxW: 150 });
    ctx.fillStyle = P.paper;
    ctx.fillRect(lx0, 306, lw, 4);
    ctx.fillRect(lx0, 390, lw, 4);
    ctx.strokeStyle = P.ruleDark; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(lx0, 348); ctx.lineTo(lx0 + lw, 348); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(lerp(lx0 + 24, lx0 + lw - 24, goodP), 348, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.paper;
    ctx.fillRect(lx0 + lw * 0.5 - 72, 412, 144, 42);
    cLabel(ctx, '00:00', lx0 + lw * 0.5, 434, '800 24px "Spline Sans Mono", monospace', P.ink, { maxW: 124 });

    // Lower Lane: DISTRACTION (blocked dead-center by flat 2D vertical Signal Orange wall!)
    const wallP = seg(t, wTwenty17 - 0.16, wDist17 + 0.06, snapOut);
    cLabel(ctx, 'DIST-', lx0 - 16, 612, '900 32px "Barlow Condensed", sans-serif', P.signal, { align: 'right', maxW: 150 });
    cLabel(ctx, 'RACTION', lx0 - 16, 644, '900 32px "Barlow Condensed", sans-serif', P.signal, { align: 'right', maxW: 150 });
    ctx.fillStyle = P.signal;
    ctx.fillRect(lx0, 586, lw, 4);
    ctx.fillRect(lx0, 670, lw, 4);
    ctx.strokeStyle = 'rgba(240,120,74,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(lx0, 628); ctx.lineTo(lx0 + lw, 628); ctx.stroke();
    ctx.setLineDash([]);
    if (wallP > 0.01) {
      const wh = 128 * wallP;
      const wallX = lx0 + lw * 0.5;
      ctx.fillStyle = P.signal;
      ctx.fillRect(wallX - 18, 628 - wh * 0.5, 36, wh);
      cLabel(ctx, '+20 SEC', wallX + 78, 628, '800 28px "Barlow Condensed", sans-serif', P.signal, { maxW: 112, alpha: wallP });
    }
    const badU = seg(t, wTwenty17 - 0.30, wTwenty17 + 0.10, easeInQuad);
    ctx.fillStyle = P.signal;
    ctx.beginPath(); ctx.arc(lerp(lx0 + 24, lx0 + lw * 0.5 - 40, badU), 628, 16, 0, Math.PI * 2); ctx.fill();

    // Bolder crisp 2-arrow circular loop glyph below lanes (Sheet 02 S15!)
    ctx.save();
    ctx.translate(CX, 756);
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0.15, Math.PI - 0.25, false); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 22, Math.PI + 0.15, Math.PI * 2 - 0.25, false); ctx.stroke();
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(13, -15); ctx.lineTo(29, -15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(-13, 15); ctx.lineTo(-29, 15); ctx.closePath(); ctx.fill();
    ctx.restore();
    cLabel(ctx, 'SHORT LOOP  ·  00:20 WALL', CX, 804, '600 13px "Spline Sans Mono", monospace', P.mutedDark, { maxW: 360 });
  }

  function paintClearedDesk(ctx, t) {
    // S16 · PAPER / BURNT ORANGE — Calm minimalist flat desk elevation + ROOM: CLEARED ✓ / FRICTION: 00:00 ✓!
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P4_S16_ClearedDesk', dur: DUR, vignette: 0.08 });

    const sweepP = seg(t, tS16 + 0.12, wCrushed18 + 0.10, easeInOutCubic);

    // Upper Ink badge: ROOM: CLEARED ✓
    ctx.fillStyle = P.ink;
    ctx.fillRect(CX - 168, 250, 336, 56);
    cLabel(ctx, 'ROOM: CLEARED  ✓', CX, 280, '800 28px "Spline Sans Mono", monospace', P.signal, { maxW: 312, alpha: seg(t, tS16 + 0.06, wCleared18 + 0.18) });

    // Minimalist flat desk elevation strictly centered inside corridor
    const topY = 472;
    ctx.fillStyle = P.paperShade; ctx.fillRect(CX - 210, topY, 420, 26);
    rectStroke(ctx, CX - 210, topY, 420, 26, 3.5, P.ink);
    // Left & right desk legs
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 186, topY + 26, 20, 148); rectStroke(ctx, CX - 186, topY + 26, 20, 148, 3.5, P.ink);
    ctx.fillRect(CX + 166, topY + 26, 20, 148); rectStroke(ctx, CX + 166, topY + 26, 20, 148, 3.5, P.ink);
    // Single right drawer
    ctx.fillStyle = P.paperShade; ctx.fillRect(CX + 56, topY + 26, 110, 56);
    rectStroke(ctx, CX + 56, topY + 26, 110, 56, 3.5, P.ink);
    ctx.fillStyle = P.ink; ctx.fillRect(CX + 96, topY + 50, 30, 6);

    // Two residual friction blocks sweeping cleanly outward off the desk!
    if (sweepP < 0.99) {
      const off = sweepP * 540;
      ctx.fillStyle = P.burnt;
      ctx.fillRect(CX - 140 - off, topY - 40, 42, 40);
      ctx.fillRect(CX + 98 + off, topY - 40, 42, 40);
    }

    // Lower Burnt Orange badge: FRICTION: 00:00 ✓
    ctx.fillStyle = P.paper;
    ctx.fillRect(CX - 184, 718, 368, 56);
    rectStroke(ctx, CX - 184, 718, 368, 56, 3.5, P.burnt);
    cLabel(ctx, 'FRICTION: 00:00  ✓', CX, 748, '800 28px "Spline Sans Mono", monospace', P.burnt, { maxW: 344, alpha: seg(t, wCrushed18 - 0.14, wCrushed18 + 0.18) });
  }

  function paintOneFinalToll(ctx, t) {
    // S17 · INK / CORTISOL CRIMSON — Stark ambush + Paper desk-edge line beginning to tilt down on right!
    const [sx, sy] = shakeOffset(t, wAmbush19, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, accent: P.crimson, shotId: 'P4_S17_OneFinalToll', dur: DUR, vignette: 0.24 });

    cLabel(ctx, 'YET', CX, 314, '700 26px "Spline Sans Mono", monospace', P.mutedDark, { alpha: seg(t, tS17 + 0.02, tS17 + 0.24) });
    drawKineticWord(ctx, 'ONE FINAL TOLL', CX, 418, seg(t, tS17 + 0.08, wAmbush19 - 0.14), {
      size: 98, color: P.paper, fromY: -40, maxW: 510,
    });
    const slabP = seg(t, wAmbush19 - 0.10, wAmbush19 + 0.18, snapOut);
    if (slabP > 0.01) {
      ctx.save();
      ctx.translate(CX, 540);
      ctx.scale(lerp(1.26, 1.0, slabP), lerp(1.26, 1.0, slabP));
      ctx.fillStyle = P.crimson;
      ctx.fillRect(-246, -60, 492, 120);
      cLabel(ctx, 'AMBUSHES YOU', 0, 6, '900 84px "Barlow Condensed", sans-serif', P.paper, { maxW: 468 });
      ctx.restore();
    }
    cLabel(ctx, 'THE SECOND YOU BEGIN:', CX, 668, '700 24px "Spline Sans Mono", monospace', P.paper, {
      alpha: seg(t, wBegin19 - 0.35, wBegin19 + 0.06), maxW: 490,
    });

    // Horizontal Paper desk-edge line + crisp bottom-right desk leg silhouette (Sheet 02 S17!)
    const tiltP = seg(t, wBegin19 - 0.20, tS18, easeInOutCubic);
    const deskY = 796;
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, deskY);
    ctx.lineTo(CX + 180, deskY);
    ctx.lineTo(1920, deskY + lerp(0, 140, tiltP));
    ctx.stroke();
    // Crisp flat Paper desk leg descending bottom-right inside corridor (x: 1126..1152)
    ctx.fillStyle = P.ink;
    ctx.fillRect(CX + 166, deskY + 3, 24, 280);
    rectStroke(ctx, CX + 166, deskY + 3, 24, 280, 5, P.paper);
    ctx.restore();
  }

  function paintIfThenRehook(ctx, t) {
    // S18 · PAPER / BURNT ORANGE — Desk edge folds into hovering wobbling IF / THEN toggle stuck between NOW? & LATER?!
    const foldP = seg(t, tS18, tS18 + 0.44, easeInOutCubic);
    const railP = seg(t, wBrain19, DUR - 0.25, easeInOutCubic);
    drawAtmosphere(ctx, t, { light: true, accent: P.burnt, shotId: 'P4_S18_IfThenRehook', dur: DUR, extra: { railP }, vignette: 0.08 });

    // Crisp stepped architectural polyline connecting left/right corridor edges into wobbling toggle (Sheet 02 S18!)
    ctx.save();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(CORRIDOR.x0, 588);
    ctx.lineTo(CORRIDOR.x0 + 36, 588);
    ctx.lineTo(CORRIDOR.x0 + 62, 650);
    ctx.lineTo(CX - 150, 650);
    ctx.moveTo(CX + 150, 650);
    ctx.lineTo(CORRIDOR.x1 - 62, 650);
    ctx.lineTo(CORRIDOR.x1 - 36, 588);
    ctx.lineTo(CORRIDOR.x1, 588);
    ctx.stroke();
    ctx.restore();

    cLabel(ctx, 'CH. 05  ·  NEGOTIATION TRAP', CX, 314, '700 20px "Spline Sans Mono", monospace', P.burnt, { maxW: 480 });

    // Wobbling hovering IF / THEN toggle switch (half Ink black, half Signal Orange #F0784A!)
    const wobble = Math.sin((t - tS18) * 14.5) * 0.19;
    ctx.save();
    ctx.translate(CX, 540);
    ctx.rotate(wobble * seg(t, tS18 + 0.25, tS18 + 0.50));
    const swW = lerp(380, 276, foldP);
    const swH = lerp(12, 108, foldP);
    // Left half: Ink / IF
    ctx.fillStyle = P.ink;
    ctx.fillRect(-swW * 0.5, -swH * 0.5, swW * 0.5, swH);
    // Right half: Signal Orange / THEN
    ctx.fillStyle = P.signal;
    ctx.fillRect(0, -swH * 0.5, swW * 0.5, swH);
    rectStroke(ctx, -swW * 0.5, -swH * 0.5, swW, swH, 4, P.ink);
    // Center diagonal divider slash
    if (foldP > 0.45) {
      ctx.strokeStyle = P.paper; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-14, swH * 0.5 - 6); ctx.lineTo(14, -swH * 0.5 + 6); ctx.stroke();
      cLabel(ctx, 'IF', -swW * 0.26, 4, '900 54px "Barlow Condensed", sans-serif', P.paper, { maxW: 96 });
      cLabel(ctx, 'THEN', swW * 0.25, 4, '900 52px "Barlow Condensed", sans-serif', P.ink, { maxW: 112 });
    }
    ctx.restore();

    // Stuck oscillating labels: NOW? (left) & LATER? (right) strictly inside corridor!
    const lblP = seg(t, wBrain19 - 0.12, wNeg19 + 0.08, snapOut);
    cLabel(ctx, 'NOW?', CX - 204, 540, '800 32px "Barlow Condensed", sans-serif', P.ink, {
      maxW: 100, alpha: lblP * (0.62 + 0.38 * Math.max(0, -Math.sin((t - tS18) * 14.5))),
    });
    cLabel(ctx, 'LATER?', CX + 206, 540, '800 32px "Barlow Condensed", sans-serif', P.burnt, {
      maxW: 108, alpha: lblP * (0.62 + 0.38 * Math.max(0, Math.sin((t - tS18) * 14.5))),
    });

    // Bottom Chapter 5 handoff rail (sits cleanly BELOW caption at y=882!)
    const nextP = seg(t, wNeg19 - 0.40, wNeg19 + 0.12, snapOut);
    cLabel(ctx, 'NEXT: CH. 05  ·  THE IF–THEN SWITCH', CX, 968, '700 20px "Spline Sans Mono", monospace', P.burnt, {
      maxW: 520, alpha: nextP,
    });
  }

  // ---------------- 20-SEGMENT TIMELINE (STRICT INK <-> PAPER ALTERNATION ON ALL 18 PANELS!) ----------------
  const shots = [
    {
      id: 'P4_S01_Keycap04', at: 0, end: tS02, layout: 'centered-card', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Toll four: The 20-Second Wall.',
      note: 'Morphs Part 3 vertical #F0784A wall into Keycap 04 + stacked THE / 20-SECOND / WALL.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintKeycap04(ctxOf(), t),
    },
    {
      id: 'P4_S02_TwentySecHook', at: tS02, end: tS03, layout: 'asymmetric', bg: P.paper,
      note: 'Vertical downward shutter wipe -> 00:20 slab slams cracking HABIT progress bar at 0%.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS02, tS02 + 0.22, (u) => u);
        if (wp < 1) paintKeycap04(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintTwentySecHook(ctx, t), { barColor: P.burnt, upward: false });
      },
    },
    {
      id: 'P4_S03_AchorBookPlate', at: tS03, end: tS04A, layout: 'split', bg: P.ink,
      note: 'Verified B&W Shawn Achor CC BY-SA portrait + The Happiness Advantage book plate + acoustic guitar silhouette.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintAchorBookPlate(ctxOf(), t),
    },
    {
      id: 'P4_S04A_NightlyGoal', at: tS04A, end: tS04B, layout: 'establishing', bg: P.paper,
      note: 'Horizontal wipe -> flat living-room couch + NIGHTLY guitar goal + D01..D04 chips lighting up.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS04A, tS04A + 0.24, (u) => u);
        if (wp < 1) paintAchorBookPlate(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintFloorplanCloset(ctx, t, false), { barColor: P.blueDeep, fromLeft: true });
      },
    },
    {
      id: 'P4_S04B_FourDaysQuit', at: tS04B, end: 15.60, layout: 'centered-card', bg: P.paper,
      note: '4 days lit then quit: tilted 4 DAYS · QUIT rubber stamp slams over floorplan.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
      draw: ({ t }) => paintFloorplanCloset(ctxOf(), t, true),
    },
    {
      id: 'P4_S04C_ClosetWall', at: 15.60, end: tS05, layout: 'timeline', bg: P.paper,
      note: 'Side-view closet wall reveals guitar +20 SEC dashed Crimson path from couch.',
      cam: { from: { zoom: 1.02, x: -8 }, to: { zoom: 1.05, x: 10 } },
      draw: ({ t }) => paintFloorplanCloset(ctxOf(), t, true),
    },
    {
      id: 'P4_S05_TwoDollarPivot', at: tS05, end: tS06A, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Watch what two dollars changed.',
      note: 'Hard Paper->Ink polarity slam + drafting calipers framing giant Signal Orange $2.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintTwoDollarPivot(ctxOf(), t),
    },
    {
      id: 'P4_S06A_TwoDollarStand', at: tS06A, end: 25.96, layout: 'establishing', bg: P.paper,
      note: 'Caliper wipe -> closet dissolves, guitar snaps onto $2 STAND (0 SEC) by couch.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS06A, tS06A + 0.24, (u) => u);
        if (wp < 1) paintTwoDollarPivot(ctx, t);
        drawCaliperWipe(ctx, wp, () => paintStandAndStreak(ctx, t, false), { barColor: P.burnt });
      },
    },
    {
      id: 'P4_S06B_SameGuy', at: 25.96, end: tS06B, layout: 'centered-card', bg: P.paper,
      note: 'SAME GUY / SAME MOTIVATION typographic control pills stamp cleanly beneath floorplan.',
      cam: { from: { zoom: 1.02 }, to: { zoom: 1.045 } },
      draw: ({ t }) => paintStandAndStreak(ctxOf(), t, false),
    },
    {
      id: 'P4_S06C_TwentyOneDays', at: tS06B, end: tS07, layout: 'grid', bg: P.paper,
      note: '3x7 matrix of 21 Signal Orange calendar ticks firing sequentially -> 21 DAYS STRAIGHT.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintStandAndStreak(ctxOf(), t, true),
    },
    {
      id: 'P4_S07_ActivationEnergy', at: tS07, end: tS08, layout: 'network', bg: P.ink,
      note: 'Physics energy curve stalls sphere, then flattens downward under ACTIVATION ENERGY so sphere glides.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintActivationEnergy(ctxOf(), t),
    },
    {
      id: 'P4_S08_NoonTiny', at: tS08, end: tS09, layout: 'centered-card', bg: P.paper,
      note: 'Calm Clinical Blue 12:00 PM · NOON tiny 20 SEC bump; Blue sphere rolls effortlessly.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.02 } },
      draw: ({ t }) => paintNoonTiny(ctxOf(), t),
    },
    {
      id: 'P4_S09_NinePMBrickWall', at: tS09, end: tS10A, layout: 'full-bleed', bg: P.ink,
      note: '9:00 PM · ON EMPTY 0% battery + tall flat Crimson BRICK WALL slams dead-stopping Paper sphere.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintNinePMBrickWall(ctxOf(), t),
    },
    {
      id: 'P4_S10A_FlipPrompt', at: tS10A, end: 43.80, layout: 'split', bg: P.paper,
      note: 'Upward push wipe -> TV remote silhouette establishes distraction flip premise.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.025 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS10A, tS10A + 0.24, (u) => u);
        if (wp < 1) paintNinePMBrickWall(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintRemoteBatteries(ctx, t, false), { barColor: P.signal, upward: true });
      },
    },
    {
      id: 'P4_S10B_RemoteEject', at: 43.80, end: tS10B, layout: 'asymmetric', bg: P.paper,
      note: 'Battery bay opens, 2 AA batteries eject below solid horizontal +20 SEC Signal Orange barrier.',
      cam: { from: { zoom: 1.01 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintRemoteBatteries(ctxOf(), t, false),
    },
    {
      id: 'P4_S10C_DistractionOff', at: tS10B, end: tS11, layout: 'centered-card', bg: P.paper,
      note: 'OFF pill pops beside remote + DISTRACTION BLOCKED / ZERO ACCIDENTAL BINGING.',
      cam: { from: { zoom: 1.02 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintRemoteBatteries(ctxOf(), t, true),
    },
    {
      id: 'P4_S11_StopAskingStronger', at: tS11, end: tS12, layout: 'editorial', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Stop asking, How do I stay stronger at nine PM?',
      note: 'Hard Paper->Ink snap + full-bleed -14 deg Crimson whip slash across the willpower question.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
      draw: ({ t }) => paintStopAskingStronger(ctxOf(), t),
    },
    {
      id: 'P4_S12_StartAskingRig', at: tS12, end: tS13, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Start asking, How do I rig the room at nine AM?',
      note: 'Upward shutter wipe -> Deep Clinical Blue chisel highlight behind RIG THE ROOM.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS12, tS12 + 0.22, (u) => u);
        if (wp < 1) paintStopAskingStronger(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintStartAskingRig(ctx, t), { barColor: P.blueDeep, upward: true });
      },
    },
    {
      id: 'P4_S13_ZeroClickTitle', at: tS13, end: tS14, layout: 'centered-card', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Build a zero-click setup.',
      note: 'Monumental 00:00 framed by horizontal Paper calipers + ZERO-CLICK / SETUP.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintZeroClickTitle(ctxOf(), t),
    },
    {
      id: 'P4_S14A_DeskBlueprint', at: tS14, end: 61.50, layout: 'establishing', bg: P.paper,
      note: 'Dashed top-down architectural blueprint stages 01 NOTEBOOK, 02 PEN, 03 EXACT FILE.',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.01 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS14, tS14 + 0.24, (u) => u);
        if (wp < 1) paintZeroClickTitle(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintZeroClickDesk(ctx, t), { barColor: P.burnt, fromLeft: true });
      },
    },
    {
      id: 'P4_S14B_DeskAssemble', at: 61.50, end: tS15, layout: 'grid', bg: P.paper,
      note: 'Notebook, aligned pen, and laptop w/ blinking Orange cursor snap solid + 00:00 READY.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
      draw: ({ t }) => paintZeroClickDesk(ctxOf(), t),
    },
    {
      id: 'P4_S15_LoopCutDualLane', at: tS15, end: tS16, layout: 'split', bg: P.ink,
      note: 'STANDALONE SHORT #2 LOOP CUT: GOOD HABIT 00:00 open runway over DISTRACTION +20 SEC flat vertical wall.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintLoopCutDualLane(ctxOf(), t),
    },
    {
      id: 'P4_S16_ClearedDesk', at: tS16, end: tS17, layout: 'centered-card', bg: P.paper,
      note: 'Calm false-summit desk elevation: friction blocks sweep away, ROOM CLEARED & FRICTION 00:00.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS16, tS16 + 0.24, (u) => u);
        if (wp < 1) paintLoopCutDualLane(ctx, t);
        drawSideBarWipe(ctx, wp, () => paintClearedDesk(ctx, t), { barColor: P.burnt, fromLeft: false });
      },
    },
    {
      id: 'P4_S17_OneFinalToll', at: tS17, end: tS18, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Yet one final toll ambushes you the second you begin:',
      note: 'Stark Ink/Crimson ambush slab + horizontal Paper desk edge starting to bend down on right.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
      draw: ({ t }) => paintOneFinalToll(ctxOf(), t),
    },
    {
      id: 'P4_S18_IfThenRehook', at: tS18, end: DUR, layout: 'asymmetric', bg: P.paper,
      note: 'Desk edge folds into wobbling IF / THEN binary toggle stuck NOW? / LATER?, NEXT: CH. 05 & [05] wing.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
      draw: ({ t }) => paintIfThenRehook(ctxOf(), t),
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
    { t: 0.26, type: 'switch_toggle', gain: 0.72 },
    { t: 0.44, type: 'type_mech', gain: 0.66 },
    { t: tS02 - 0.04, type: 'whoosh_tight', gain: 0.60 },
    { t: wKill1 - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: tS03 - 0.06, type: 'paper_slide', gain: 0.64 },
    { t: wAchor2 - 0.08, type: 'shutter_snap', gain: 0.58 },
    { t: wAdv2 - 0.14, type: 'glass_chime', gain: 0.54 },
    { t: tS04A - 0.06, type: 'paper_slide', gain: 0.58 },
    { t: wNightly3 - 0.18, type: 'tick_clock', gain: 0.48 },
    { t: wNightly3 - 0.02, type: 'tick_clock', gain: 0.48 },
    { t: wNightly3 + 0.14, type: 'tick_clock', gain: 0.48 },
    { t: wFour4 - 0.06, type: 'slam_stamp', gain: 0.74 },
    { t: wCloset5 - 0.08, type: 'metal_latch', gain: 0.62 },
    { t: tS05 - 0.06, type: 'sub_drop', gain: 0.74 },
    { t: wTwo6 - 0.06, type: 'data_ping', gain: 0.66 },
    { t: tS06A - 0.06, type: 'whoosh_tight', gain: 0.62 },
    { t: wStand7 - 0.06, type: 'thump_editorial', gain: 0.66 },
    { t: wSameGuy8 - 0.28, type: 'cursor_click', gain: 0.56 },
    { t: wSameMot8 - 0.46, type: 'cursor_click', gain: 0.58 },
    { t: wTwentyOne9 - 0.20, type: 'type_mech', gain: 0.52 },
    { t: wTwentyOne9 + 0.08, type: 'type_mech', gain: 0.52 },
    { t: wTwentyOne9 + 0.36, type: 'type_mech', gain: 0.54 },
    { t: wStraight9 - 0.06, type: 'resolve_tone', gain: 0.68 },
    { t: tS07 - 0.06, type: 'paper_slide', gain: 0.60 },
    { t: wFee10 - 0.06, type: 'riser_short', gain: 0.58 },
    { t: wAct10 - 0.06, type: 'whoosh_tight', gain: 0.64 },
    { t: wEnergy10 - 0.04, type: 'glass_chime', gain: 0.58 },
    { t: tS08 - 0.05, type: 'tick_clock', gain: 0.52 },
    { t: tS09 - 0.06, type: 'sub_drop', gain: 0.74 },
    { t: wBrick11 - 0.04, type: 'hit_verdict', gain: 0.80 },
    { t: tS10A - 0.06, type: 'whoosh_tight', gain: 0.60 },
    { t: wBatteries12 - 0.06, type: 'metal_latch', gain: 0.64 },
    { t: wTwenty12 - 0.06, type: 'slam_stamp', gain: 0.70 },
    { t: wStop12 - 0.06, type: 'switch_toggle', gain: 0.68 },
    { t: tS11 - 0.06, type: 'sub_drop', gain: 0.70 },
    { t: wPM13 - 0.10, type: 'strike_slash', gain: 0.74 },
    { t: tS12 - 0.06, type: 'paper_slide', gain: 0.62 },
    { t: wRig14 - 0.06, type: 'glass_chime', gain: 0.62 },
    { t: tS13 - 0.06, type: 'sub_drop', gain: 0.68 },
    { t: wZero15 - 0.06, type: 'data_ping', gain: 0.64 },
    { t: tS14 - 0.06, type: 'paper_slide', gain: 0.60 },
    { t: wNotebook16 - 0.08, type: 'thump_editorial', gain: 0.56 },
    { t: wPen16 - 0.08, type: 'cursor_click', gain: 0.56 },
    { t: wFile16 - 0.08, type: 'type_mech', gain: 0.60 },
    { t: tS15 - 0.06, type: 'glass_chime', gain: 0.58 },
    { t: wTwenty17 - 0.06, type: 'slam_stamp', gain: 0.74 },
    { t: tS16 - 0.06, type: 'resolve_tone', gain: 0.62 },
    { t: tS17 - 0.06, type: 'sub_drop', gain: 0.76 },
    { t: wAmbush19 - 0.06, type: 'hit_verdict', gain: 0.78 },
    { t: tS18 - 0.06, type: 'switch_toggle', gain: 0.70 },
    { t: wBrain19 - 0.04, type: 'type_mech', gain: 0.56 },
    { t: wNeg19 - 0.06, type: 'metal_latch', gain: 0.68 },
  ];

  // Tightly bounded qualityCues wrapping the exact rising/moving hero element on each beat
  const qualityCues = [
    { id: 'p4_s02_slam', at: wKill1 - 0.30, by: wKill1 + 0.28, bounds: [860, 460, 220, 260] },
    { id: 'p4_s03_achor', at: tS03 + 0.14, by: wAdv2 + 0.16, bounds: [700, 220, 520, 560] },
    { id: 'p4_s04_quit', at: wFour4 - 0.06, by: wCloset5 + 0.24, bounds: [700, 380, 520, 420] },
    { id: 'p4_s05_two', at: wTwo6 - 0.18, by: wTwo6 + 0.28, bounds: [760, 420, 400, 240] },
    { id: 'p4_s06_stand', at: tS06A + 0.30, by: wStand7 + 0.20, bounds: [720, 380, 480, 220] },
    { id: 'p4_s06_streak', at: wTwentyOne9 - 0.20, by: wStraight9 + 0.18, bounds: [710, 480, 500, 330] },
    { id: 'p4_s07_flatten', at: wAct10 - 0.22, by: wAct10 + 0.38, bounds: [810, 340, 140, 150] },
    { id: 'p4_s08_noon', at: tS08 + 0.18, by: wNoon11 + 0.14, bounds: [720, 600, 480, 100] },
    { id: 'p4_s09_brick', at: tS09 + 0.36, by: wBrick11 + 0.24, bounds: [720, 360, 480, 430] },
    { id: 'p4_s10_remote', at: wBatteries12 - 0.16, by: wTwenty12 + 0.20, bounds: [710, 450, 500, 260] },
    { id: 'p4_s11_slash', at: wPM13 - 0.16, by: wPM13 + 0.26, bounds: [720, 460, 480, 190] },
    { id: 'p4_s12_rig', at: wRig14 - 0.20, by: wRoom14 + 0.18, bounds: [700, 505, 520, 125] },
    { id: 'p4_s13_zero', at: tS13 + 0.08, by: wZero15 + 0.24, bounds: [700, 360, 520, 360] },
    { id: 'p4_s14_desk', at: wNotebook16 - 0.18, by: wLine16 + 0.14, bounds: [700, 400, 520, 260] },
    { id: 'p4_s15_loop', at: wTwenty17 - 0.18, by: wDist17 + 0.14, bounds: [720, 540, 480, 180] },
    { id: 'p4_s16_clear', at: tS16 + 0.18, by: wCrushed18 + 0.20, bounds: [690, 410, 540, 120] },
    { id: 'p4_s17_ambush', at: wAmbush19 - 0.14, by: wAmbush19 + 0.24, bounds: [714, 476, 492, 128] },
    { id: 'p4_s18_toggle', at: tS18 + 0.04, by: wNeg19 + 0.16, bounds: [720, 460, 480, 160] },
  ];

  return {
    shots,
    cues,
    qualityCues,
    drawCaption: drawCorridorCaption,
  };
});
