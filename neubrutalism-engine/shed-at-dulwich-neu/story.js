// Video 34 — The Garden Shed Ranked London's #1 Restaurant (Neubrutalism Engine)
import { clamp, lerp, seg, ez } from '../core/math.js';
import { PAL, INK_W, FONT, rr, brutalBox, comicStarburst, setPalette } from '../core/draw.js';
import { withCamera } from '../core/camera.js';
import { drawIllustratedMap } from '../core/cinematography.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

const INK = '#111111';

// ── Bespoke Story Worlds & Entities ─────────────────────────────────────────

registerEntity('gardenBackyard', (ctx, o = {}, t = 0) => {
  const dusk = o.dusk ?? true;
  ctx.save();

  // Dusk South London sky + crescent moon
  const sky = ctx.createLinearGradient(0, 0, 0, 1280);
  if (dusk) {
    sky.addColorStop(0, '#5E7CE2');
    sky.addColorStop(0.55, '#F5B98E');
    sky.addColorStop(1, '#FFF1C9');
  } else {
    sky.addColorStop(0, '#FFFDF5');
    sky.addColorStop(1, '#EFEAD8');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-140, -140, 1360, 1450);

  // Subtle halftone dots in sky
  ctx.fillStyle = 'rgba(17, 17, 17, 0.06)';
  for (let gx = 40; gx < 1080; gx += 64) {
    for (let gy = 40; gy < 920; gy += 64) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Far Dulwich terraced brick rowhouses & chimneys
  const houses = [
    [20, 620, 210, 460, '#C86D51'],
    [230, 585, 220, 495, '#D8835B'],
    [650, 605, 215, 475, '#B9644C'],
    [865, 575, 220, 505, '#CE7956'],
  ];
  for (const [hx, hy, hw, hh, hcol] of houses) {
    brutalBox(ctx, hx, hy, hw, hh, 4, hcol, { shadowX: 0, shadowY: 0, lw: 3, ink: INK });
    // Pitched slate roof + chimney pot
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy);
    ctx.lineTo(hx + hw * 0.5, hy - 68);
    ctx.lineTo(hx + hw + 8, hy);
    ctx.closePath();
    ctx.fillStyle = '#394052';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    brutalBox(ctx, hx + hw * 0.72, hy - 86, 22, 46, 2, '#7D4232', { shadowX: 0, shadowY: 0, lw: 2.5, ink: INK });
    // Warm lit terrace windows
    for (const wy of [hy + 44, hy + 135]) {
      brutalBox(ctx, hx + 34, wy, 48, 58, 4, '#FFE97F', { shadowX: 0, shadowY: 0, lw: 2.5, ink: INK });
      brutalBox(ctx, hx + hw - 82, wy, 48, 58, 4, '#FFFDF5', { shadowX: 0, shadowY: 0, lw: 2.5, ink: INK });
    }
  }

  // Backyard timber fence across full width
  for (let fx = -40; fx < 1140; fx += 68) {
    const fh = 290 + ((fx * 7) % 24);
    brutalBox(ctx, fx, 1060 - (fh - 290), 66, fh, 6, '#C8925A', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  }
  brutalBox(ctx, -40, 1085, 1180, 26, 0, '#9E6E3E', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });

  // String fairy lights bobbing along backyard fence
  ctx.beginPath();
  ctx.moveTo(-20, 955);
  ctx.bezierCurveTo(280, 1020, 780, 1020, 1100, 950);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const lx = lerp(20, 1040, u);
    const ly = 955 + Math.sin(u * Math.PI) * 52;
    const glow = 0.7 + Math.sin(t * 5 + i * 1.1) * 0.3;
    ctx.beginPath();
    ctx.arc(lx, ly + 10, 9, 0, Math.PI * 2);
    ctx.fillStyle = glow > 0.65 ? '#E8FF2A' : '#FFD166';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  // Grounded Dulwich garden lawn + stepping stones (extends cleanly below 1920)
  ctx.fillStyle = '#87E043';
  ctx.fillRect(-140, 1160, 1360, 900);
  ctx.beginPath();
  ctx.moveTo(-140, 1160);
  ctx.lineTo(1220, 1160);
  ctx.lineWidth = INK_W;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Garden grass blades + paving stones
  for (const [sx, sy, sw] of [[250, 1300, 150], [490, 1335, 165], [370, 1435, 175], [560, 1560, 180]]) {
    brutalBox(ctx, sx, sy, sw, 46, 14, '#D6D4C9', { shadowX: 5, shadowY: 5, lw: 3, ink: INK });
  }
  ctx.restore();
});

registerEntity('gardenShed', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 510;
  const y = o.y ?? 970;
  const popP = clamp(o.popP ?? 1);
  const stampP = clamp(o.stampP ?? 0);
  const sc = lerp(0.86, 1.0, ez.back(popP));

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  // Dark grass shadow right under shed base (grounded on lawn, no floating rectangle)
  brutalBox(ctx, -230, 98, 460, 32, 12, '#499F22', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });

  // Wooden garden shed body + horizontal timber planks
  brutalBox(ctx, -205, -175, 410, 285, 10, '#C67D3E', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  for (let py = -125; py <= 65; py += 46) {
    ctx.beginPath();
    ctx.moveTo(-200, py);
    ctx.lineTo(200, py);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Pitched red corrugated shed roof
  ctx.beginPath();
  ctx.moveTo(-245, -170);
  ctx.lineTo(0, -300);
  ctx.lineTo(245, -170);
  ctx.closePath();
  ctx.save();
  ctx.translate(10, 10);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#FF5E6C';
  ctx.fill();
  ctx.lineWidth = INK_W;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Shed door + warm glowing window
  brutalBox(ctx, -138, -80, 132, 190, 8, '#7E4C28', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  ctx.beginPath();
  ctx.arc(-26, 20, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#E8FF2A';
  ctx.fill();
  ctx.stroke();
  brutalBox(ctx, 35, -108, 120, 96, 8, '#E8FF2A', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  ctx.beginPath();
  ctx.moveTo(95, -108);
  ctx.lineTo(95, -12);
  ctx.moveTo(35, -60);
  ctx.lineTo(155, -60);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Swinging "THE SHED" signboard
  const swing = Math.sin(t * 3.5) * 0.04;
  ctx.save();
  ctx.translate(0, -218);
  ctx.rotate(swing);
  brutalBox(ctx, -155, -28, 310, 56, 10, '#FFFDF5', { shadowX: 6, shadowY: 6, lw: 3.5, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `900 26px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.label || 'THE SHED · DULWICH', 0, 0);
  ctx.restore();

  // #1 LONDON starburst seal on roof corner
  if (stampP > 0.05) {
    const sSc = ez.back(stampP);
    ctx.save();
    ctx.translate(215, -245);
    ctx.scale(sSc, sSc);
    comicStarburst(ctx, 0, 0, 108, 72, 12, '#E8FF2A', t * 0.25);
    ctx.fillStyle = INK;
    ctx.font = `900 42px ${FONT.display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('#1', 0, -14);
    ctx.font = `900 18px ${FONT.mono}`;
    ctx.fillText('LONDON', 0, 22);
    ctx.restore();
  }

  ctx.restore();
});

registerEntity('tripAdvisorCard', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 510;
  const y = o.y ?? 1030;
  const p = clamp(o.p ?? 1);
  const stampP = clamp(o.stampP ?? 0);
  const sc = lerp(0.88, 1.0, ez.back(p));

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  brutalBox(ctx, -390, -200, 780, 400, 18, '#FFFDF5', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  brutalBox(ctx, -390, -200, 780, 76, 18, '#A6F750', { shadowX: 0, shadowY: 0, lw: INK_W, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `900 30px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TRIPADVISOR // LONDON', -355, -162);

  for (const ox of [280, 330]) {
    ctx.beginPath();
    ctx.arc(ox, -162, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ox, -162, 7, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
  }

  ctx.fillStyle = INK;
  ctx.font = `900 44px ${FONT.display}`;
  ctx.fillText('THE SHED AT DULWICH', -355, -60);

  for (let i = 0; i < 5; i++) {
    const cx = -335 + i * 44;
    ctx.beginPath();
    ctx.arc(cx, 5, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#A6F750';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.font = `700 26px ${FONT.mono}`;
  ctx.fillText('5.0 ★  ·  APRIL 2017', -100, 7);

  brutalBox(ctx, -355, 58, 710, 96, 12, '#19D3DA', { shadowX: 6, shadowY: 6, lw: 3.5, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `900 28px ${FONT.display}`;
  ctx.fillText('BACKYARD SHED · SOUTH LONDON', -330, 92);
  ctx.font = `700 22px ${FONT.mono}`;
  ctx.fillText('STATUS: APPOINTMENT ONLY (UNLISTED)', -330, 128);

  if (stampP > 0.05) {
    ctx.save();
    ctx.translate(205, 8);
    ctx.rotate(-0.14);
    const s = lerp(1.5, 1.0, ez.back(stampP));
    ctx.scale(s, s);
    brutalBox(ctx, -165, -34, 330, 68, 10, '#FF5E6C', { shadowX: 6, shadowY: 6, lw: INK_W, ink: INK });
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `900 28px ${FONT.display}`;
    ctx.textAlign = 'center';
    ctx.fillText('FAKE LISTING LIVE!', 0, 2);
    ctx.restore();
  }

  ctx.restore();
});

registerEntity('fakeFoodPlating', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 510;
  const y = o.y ?? 890;
  const foamP = clamp(o.foamP ?? 0);
  const tabP = clamp(o.tabP ?? 0);
  const footP = clamp(o.footP ?? 0);
  const flashP = clamp(o.flashP ?? 0);

  ctx.save();
  ctx.translate(x, y);

  brutalBox(ctx, -400, -250, 800, 500, 20, '#FFFDF5', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  ctx.beginPath();
  ctx.arc(0, 20, 185, 0, Math.PI * 2);
  ctx.fillStyle = '#E6E9EE';
  ctx.fill();
  ctx.lineWidth = INK_W;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 20, 132, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.stroke();

  if (foamP > 0.05) {
    const s = ez.back(foamP);
    ctx.save();
    ctx.translate(-85, 25);
    ctx.scale(s, s);
    for (const [dx, dy, r] of [[0, 18, 52], [-22, -6, 38], [24, -4, 36], [0, -28, 30]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    brutalBox(ctx, -100, 74, 200, 42, 8, '#E8FF2A', { shadowX: 4, shadowY: 4, lw: 3, ink: INK });
    ctx.fillStyle = INK;
    ctx.font = `900 20px ${FONT.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHAVING FOAM', 0, 95);
    ctx.restore();
  }

  if (tabP > 0.05) {
    const s = ez.back(tabP);
    ctx.save();
    ctx.translate(95, 10);
    ctx.scale(s, s);
    brutalBox(ctx, -58, -42, 116, 84, 10, '#19D3DA', { shadowX: 6, shadowY: 6, lw: INK_W, ink: INK });
    brutalBox(ctx, -44, -28, 88, 34, 6, '#FFFDF5', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });
    ctx.beginPath();
    ctx.arc(0, 20, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#FF5E6C';
    ctx.fill();
    ctx.stroke();
    brutalBox(ctx, -110, 62, 220, 42, 8, '#19D3DA', { shadowX: 4, shadowY: 4, lw: 3, ink: INK });
    ctx.fillStyle = INK;
    ctx.font = `900 18px ${FONT.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DISHWASHER TAB', 0, 83);
    ctx.restore();
  }

  if (footP > 0.05) {
    const dy = lerp(100, 0, ez.back(footP));
    ctx.save();
    ctx.translate(0, -82 + dy);
    brutalBox(ctx, -54, -64, 108, 88, 28, '#F5C49E', { shadowX: 6, shadowY: 6, lw: INK_W, ink: INK });
    for (let tx = -36; tx <= 36; tx += 18) {
      ctx.beginPath();
      ctx.arc(tx, -64, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#F5C49E';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    brutalBox(ctx, -88, -124, 176, 40, 8, '#FF5E6C', { shadowX: 4, shadowY: 4, lw: 3, ink: INK });
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `900 19px ${FONT.mono}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+ OWN FOOT', 0, -104);
    ctx.restore();
  }

  brutalBox(ctx, -375, -234, 300, 44, 10, '#111111', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });
  ctx.fillStyle = '#E8FF2A';
  ctx.font = `700 20px ${FONT.mono}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CAM // 5★ ILLUSION', -358, -212);

  if (flashP > 0.05) {
    const fAlpha = clamp(0.45 + Math.sin(flashP * Math.PI) * 0.55);
    ctx.save();
    ctx.globalAlpha = fAlpha;
    comicStarburst(ctx, 275, -165, 98, 60, 12, '#E8FF2A', t * 2);
    ctx.fillStyle = INK;
    ctx.font = `900 32px ${FONT.display}`;
    ctx.textAlign = 'center';
    ctx.fillText('5★!', 275, -165);
    ctx.restore();
  }

  ctx.restore();
});

registerEntity('rankClimbBoard', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 310;
  const y = o.y ?? 775;
  const climbP = clamp(o.climbP ?? 1);
  const rank = Math.max(1, Math.round(lerp(18149, 1, ez.out3(climbP))));
  const hitOne = rank <= 10 || climbP > 0.85;

  ctx.save();
  ctx.translate(x, y);

  // Leaderboard panel (stays safely inside x = 90..530)
  brutalBox(ctx, -215, -305, 430, 610, 18, '#FFFDF5', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  brutalBox(ctx, -215, -305, 430, 68, 18, hitOne ? '#E8FF2A' : '#19D3DA', { shadowX: 0, shadowY: 0, lw: INK_W, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `900 23px ${FONT.mono}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TRIPADVISOR // LONDON', -190, -271);

  // Rank readout box
  brutalBox(ctx, -185, -212, 370, 150, 14, hitOne ? '#A6F750' : '#FFFFFF', { shadowX: 6, shadowY: 6, lw: 3.5, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `700 20px ${FONT.mono}`;
  ctx.fillText('CURRENT LONDON RANK', -162, -180);
  ctx.font = `900 72px ${FONT.punch}`;
  ctx.fillText(`#${rank.toLocaleString()}`, -162, -110);

  // Upward trajectory chart inside leaderboard
  brutalBox(ctx, -185, -35, 370, 185, 12, '#1A1E28', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  for (const gy of [10, 58, 105]) {
    ctx.beginPath();
    ctx.moveTo(-165, gy);
    ctx.lineTo(165, gy);
    ctx.stroke();
  }
  const pts = [
    [-150, 122],
    [-70, 96],
    [5, 58],
    [78, 22],
    [148, -6],
  ];
  const nDraw = Math.max(1, Math.floor((pts.length - 1) * ez.out3(climbP)));
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= nDraw; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  const tipX = nDraw < pts.length - 1 ? lerp(pts[nDraw][0], pts[nDraw + 1][0], (climbP * (pts.length - 1)) % 1) : pts[pts.length - 1][0];
  const tipY = nDraw < pts.length - 1 ? lerp(pts[nDraw][1], pts[nDraw + 1][1], (climbP * (pts.length - 1)) % 1) : pts[pts.length - 1][1];
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = '#A6F750';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tipX, tipY, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#E8FF2A';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Waitlist tag at bottom
  brutalBox(ctx, -185, 175, 370, 96, 12, '#FF5E6C', { shadowX: 6, shadowY: 6, lw: 3.5, ink: INK });
  ctx.fillStyle = '#FFFDF5';
  ctx.font = `900 28px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.fillText(hitOne ? '#1 OF 18,149 SPOTS' : 'RISING EVERY REVIEW', 0, 208);
  ctx.font = `700 20px ${FONT.mono}`;
  ctx.fillText('WAITLIST: 6 MONTHS FULL', 0, 244);

  ctx.restore();
});

registerEntity('burnerPhone', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 725;
  const y = o.y ?? 775;
  const ringP = clamp(o.ringP ?? 1);
  const vib = ringP > 0.1 ? Math.sin(t * 48) * 6 : 0;

  ctx.save();
  ctx.translate(x + vib, y);
  ctx.rotate(ringP > 0.1 ? Math.sin(t * 40) * 0.05 : 0);

  brutalBox(ctx, -135, -225, 270, 450, 26, '#23293A', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  brutalBox(ctx, 68, -280, 34, 65, 10, '#111111', { shadowX: 5, shadowY: 5, lw: 3.5, ink: INK });
  brutalBox(ctx, -104, -185, 208, 175, 12, '#A6F750', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  ctx.fillStyle = INK;
  ctx.font = `900 24px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('INCOMING', 0, -142);
  ctx.font = `900 38px ${FONT.display}`;
  ctx.fillText('99+ CALLS', 0, -95);
  ctx.font = `700 19px ${FONT.mono}`;
  ctx.fillText('BOOKED OUT!', 0, -48);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      brutalBox(ctx, -84 + col * 60, 15 + row * 46, 48, 34, 8, row === 0 && col === 0 ? '#A6F750' : row === 0 && col === 2 ? '#FF5E6C' : '#FFFDF5', { shadowX: 3, shadowY: 3, lw: 2.5, ink: INK });
    }
  }

  ctx.restore();
});

registerEntity('microwaveMealPrep', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 510;
  const y = o.y ?? 580;
  const cookP = clamp(o.cookP ?? 1);
  const done = cookP >= 0.92;

  ctx.save();
  ctx.translate(x, y);

  brutalBox(ctx, -350, -160, 700, 305, 18, '#FFFDF5', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  brutalBox(ctx, -315, -125, 450, 235, 12, done ? '#E8FF2A' : '#FF5E6C', { shadowX: 0, shadowY: 0, lw: INK_W, ink: INK });

  const spinW = 160 + Math.sin(t * 6) * 18;
  brutalBox(ctx, -spinW / 2 - 90, -10, spinW, 70, 10, '#111111', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });
  brutalBox(ctx, -spinW / 2 - 78, -2, spinW - 24, 48, 6, '#F5C49E', { shadowX: 0, shadowY: 0, lw: 2, ink: INK });
  ctx.fillStyle = done ? INK : '#FFFDF5';
  ctx.font = `900 22px ${FONT.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('£1 READY MEAL', -90, -64);

  brutalBox(ctx, 165, -125, 150, 235, 12, '#19D3DA', { shadowX: 0, shadowY: 0, lw: 3.5, ink: INK });
  brutalBox(ctx, 182, -102, 116, 58, 8, '#111111', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });
  ctx.fillStyle = '#A6F750';
  ctx.font = `700 28px ${FONT.mono}`;
  ctx.fillText(done ? 'DING!' : '00:15', 240, -73);

  ctx.beginPath();
  ctx.arc(240, 32, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.restore();
});

registerEntity('openingNightTable', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 510;
  const y = o.y ?? 1075;
  const guestsP = clamp(o.guestsP ?? 1);
  const praiseP = clamp(o.praiseP ?? 0);

  ctx.save();
  ctx.translate(x, y);

  // Candlelit backyard dining table top
  brutalBox(ctx, -390, -105, 780, 230, 22, '#C67D3E', { shadowX: 12, shadowY: 12, lw: INK_W, ink: INK });
  // White checkered runner
  brutalBox(ctx, -365, -24, 730, 68, 8, '#FFFDF5', { shadowX: 0, shadowY: 0, lw: 3, ink: INK });

  // Diners top & bottom rows + microwave trays on plates
  const seatXs = [-290, -145, 0, 145, 290];
  seatXs.forEach((sx, idx) => {
    const sp = ez.back(clamp((guestsP - idx * 0.08) / 0.45));
    if (sp <= 0.01) return;
    // Top row diner + plate
    ctx.save();
    ctx.translate(sx, -135);
    ctx.scale(sp, sp);
    ctx.beginPath();
    ctx.arc(0, -14, 24, 0, Math.PI * 2);
    ctx.fillStyle = idx % 2 ? '#19D3DA' : '#FF5E6C';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(sx, -64, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    brutalBox(ctx, sx - 16, -74, 32, 20, 4, '#F5C49E', { shadowX: 0, shadowY: 0, lw: 2, ink: INK });

    // Bottom row diner + plate
    ctx.save();
    ctx.translate(sx, 155);
    ctx.scale(sp, sp);
    ctx.beginPath();
    ctx.arc(0, 14, 24, 0, Math.PI * 2);
    ctx.fillStyle = idx % 2 ? '#A6F750' : '#E8FF2A';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(sx, 82, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    brutalBox(ctx, sx - 16, 72, 32, 20, 4, '#F5C49E', { shadowX: 0, shadowY: 0, lw: 2, ink: INK });
  });

  // Table summary badge
  brutalBox(ctx, -165, -24, 330, 68, 12, '#111111', { shadowX: 4, shadowY: 4, lw: 3, ink: INK });
  ctx.fillStyle = '#E8FF2A';
  ctx.font = `900 22px ${FONT.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('10 GUESTS · BLINDFOLDED', 0, 10);

  // Praise comic bubbles popping when guests praise the £1 meal!
  if (praiseP > 0.05) {
    const s = ez.back(praiseP);
    ctx.save();
    ctx.translate(230, -205);
    ctx.scale(s, s);
    brutalBox(ctx, -135, -34, 270, 68, 14, '#A6F750', { shadowX: 6, shadowY: 6, lw: INK_W, ink: INK });
    ctx.fillStyle = INK;
    ctx.font = `900 26px ${FONT.display}`;
    ctx.fillText('5★ "SO GOURMET!"', 0, 0);
    ctx.restore();
  }

  ctx.restore();
});

// ── Story Builder ───────────────────────────────────────────────────────────

function buildStory() {
  const S = [];
  const CUES = [];
  const QC = [];
  const cue = (t, type, opts = {}) => CUES.push({ t, type, ...opts });
  const qcue = (id, at, by, bounds) => QC.push({ id, at, by, bounds });
  const add = (s) => S.push(s);

  const cut = (i) => L(i);

  // SHOT 1 (0.00 - 3.34s): HOOK — Garden Shed in South London Backyard Ranked #1
  {
    const st = 0;
    const topAt = Wd('top', 0) - st;
    cue(st + 0.02, 'slam', { gain: 0.95 });
    cue(st + topAt, 'boom', { gain: 0.9 });
    qcue('s01_hook_shed_no1', st + topAt, st + topAt + 0.45, [150, 420, 740, 760]);

    add({
      id: 'S01',
      at: st,
      cam: {
        from: { x: 540, y: 960, zoom: 1.04 },
        to: { x: 540, y: 920, zoom: 1.12 },
        drift: 0.55,
        punches: [{ at: topAt, zoom: 0.14, dur: 0.30 }],
        shakes: [{ at: topAt, trauma: 0.40, dur: 0.28, freq: 24 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');

        withCamera(ctx, cam, 0.96, () => {
          drawEntity(ctx, 'gardenBackyard', { dusk: true }, t);
        });

        MG.microTagPill(ctx, 76, 176, 'LONDON // #1 RESTAURANT');

        MG.kineticSlam(ctx, [
          { text: 'LONDON’S #1', fg: INK, bg: PAL.yellow },
          { text: 'WAS A GARDEN SHED', fg: INK, bg: PAL.white },
        ], 510, 395, seg(lt, 0.03, 0.48), { size: 52, mode: 'highlight' });

        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'gardenShed', {
            x: 510,
            y: 1055,
            popP: seg(lt, 0.02, 0.40),
            stampP: seg(lt, Math.max(0.4, topAt - 0.15), topAt + 0.28),
          }, t);
        });
      },
    });
  }

  // SHOT 2 (3.34 - 10.63s): APRIL 2017 — Dulwich Location + TripAdvisor Listing
  {
    const st = cut(1);
    const listAt = Wd('TripAdvisor', 1) - st;
    const dulAt = Wd('Dulwich', 1) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.78 });
    cue(st + listAt, 'stamp', { gain: 0.95 });
    cue(st + dulAt, 'click', { gain: 0.85 });
    qcue('s02_tripadvisor_listing', st + listAt, st + listAt + 0.55, [120, 440, 780, 720]);

    add({
      id: 'S02',
      at: st,
      trans: 'shutterWipe',
      transDur: 0.24,
      cam: {
        from: { x: 540, y: 940, zoom: 1.01 },
        to: { x: 525, y: 920, zoom: 1.09 },
        drift: 0.45,
        punches: [{ at: listAt, zoom: 0.10, dur: 0.28 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');

        withCamera(ctx, cam, 0.98, () => {
          drawIllustratedMap(ctx, {
            mode: 'cityGrid',
            river: false,
            parks: [{ x: 110, y: 290, w: 340, h: 250 }],
            route: { from: [210, 610], to: [810, 390], speed: 54 },
            vignette: 0.14,
          }, t);
        });

        MG.microTagPill(ctx, 76, 176, 'APRIL 2017 // OOBAH BUTLER');
        MG.microTagPill(ctx, 76, 224, 'DULWICH · SOUTH LONDON', { bg: PAL.yellow, fg: INK });

        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'tripAdvisorCard', {
            x: 510,
            y: 1030,
            p: seg(lt, 0.12, 0.58),
            stampP: seg(lt, listAt - 0.1, listAt + 0.25),
          }, t);
        });
      },
    });
  }

  // SHOT 3 (10.63 - 17.57s): HARDEST BEAT — Shaving Foam, Dishwasher Tablets & Own Foot
  {
    const st = cut(2);
    const foamAt = Wd('shaving', 2) - st;
    const tabAt = Wd('dishwasher', 2) - st;
    const footAt = Wd('foot', 2) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.78 });
    cue(st + foamAt, 'pop', { gain: 0.9 });
    cue(st + tabAt, 'pop', { gain: 0.9 });
    cue(st + footAt, 'shutter', { gain: 1.0 });
    qcue('s03_fake_food_macro', st + foamAt, st + foamAt + 0.65, [110, 540, 800, 600]);

    add({
      id: 'S03',
      at: st,
      cam: {
        from: { x: 540, y: 950, zoom: 1.02 },
        to: { x: 540, y: 920, zoom: 1.12 },
        drift: 0.45,
        punches: [
          { at: foamAt, zoom: 0.06, dur: 0.22 },
          { at: tabAt, zoom: 0.06, dur: 0.22 },
          { at: footAt, zoom: 0.12, dur: 0.26 },
        ],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 74, hudBar: true, tag: 'STAGED PHOTOS // 5★ ILLUSION' });

        MG.kineticSlam(ctx, [
          { text: 'MICHELIN LOOKS', fg: '#FFFDF5' },
          { text: 'ZERO REAL FOOD', fg: '#FFFDF5', bg: PAL.coral },
        ], 510, 395, seg(lt, 0.04, 0.44), { size: 48, mode: 'highlight' });

        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'fakeFoodPlating', {
            x: 510,
            y: 890,
            foamP: seg(lt, foamAt - 0.15, foamAt + 0.25),
            tabP: seg(lt, tabAt - 0.15, tabAt + 0.25),
            footP: seg(lt, footAt - 0.22, footAt + 0.15),
            flashP: seg(lt, footAt - 0.05, footAt + 0.30),
          }, t);
        });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 4 (17.57 - 25.30s): NOV 2017 — TripAdvisor #1 Climb + Burner Phone Flood
  {
    const st = cut(3);
    const oneAt = Wd('one', 3) - st;
    const phoneAt = Wd('burner', 3) - st;
    cue(st + 0.02, 'riser', { gain: 0.8 });
    cue(st + oneAt, 'bell', { gain: 0.95 });
    cue(st + phoneAt, 'click', { gain: 0.9 });
    qcue('s04_rank_one_burner', st + oneAt, st + oneAt + 0.60, [80, 440, 860, 740]);

    add({
      id: 'S04',
      at: st,
      trans: 'comicIris',
      transDur: 0.26,
      cam: {
        from: { x: 540, y: 940, zoom: 1.02 },
        to: { x: 540, y: 925, zoom: 1.08 },
        drift: 0.45,
        punches: [{ at: oneAt, zoom: 0.10, dur: 0.28 }],
        shakes: [{ at: phoneAt, trauma: 0.35, dur: 0.65, freq: 26 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 74, hudBar: true, tag: 'NOV 2017 // #1 IN LONDON' });

        withCamera(ctx, cam, 1.02, () => {
          drawEntity(ctx, 'rankClimbBoard', {
            x: 310,
            y: 780,
            climbP: seg(lt, 0.10, oneAt + 0.20),
          }, t);

          drawEntity(ctx, 'burnerPhone', {
            x: 725,
            y: 780,
            ringP: seg(lt, phoneAt - 0.3, phoneAt + 0.2),
          }, t);
        });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 5 (25.30 - 31.71s): OPENING NIGHT — £1 Microwave Meals Served to 10 Fooled Guests
  {
    const st = cut(4);
    const tenAt = Wd('ten', 4) - st;
    const microAt = Wd('microwave', 4) - st;
    const praiseAt = Wd('praised', 4) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.78 });
    cue(st + tenAt, 'thump', { gain: 0.9 });
    cue(st + microAt, 'bell', { gain: 0.95 });
    cue(st + praiseAt, 'pop', { gain: 0.85 });
    qcue('s05_microwave_night', st + microAt, st + microAt + 0.55, [110, 520, 800, 620]);

    add({
      id: 'S05',
      at: st,
      cam: {
        from: { x: 540, y: 950, zoom: 1.02 },
        to: { x: 540, y: 925, zoom: 1.10 },
        drift: 0.45,
        punches: [{ at: microAt, zoom: 0.11, dur: 0.26 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 76, hudBar: true, tag: 'OPENING NIGHT // 10 GUESTS' });

        withCamera(ctx, cam, 1.03, () => {
          drawEntity(ctx, 'microwaveMealPrep', {
            x: 510,
            y: 590,
            cookP: seg(lt, 0.15, microAt + 0.35),
          }, t);

          drawEntity(ctx, 'openingNightTable', {
            x: 510,
            y: 1085,
            guestsP: seg(lt, Math.max(0.05, tenAt - 0.25), tenAt + 0.40),
            praiseP: seg(lt, praiseAt - 0.15, praiseAt + 0.30),
          }, t);
        });
      },
    });
  }

  // SHOT 6 (31.71 - 34.33s): PAYOFF & LOOP — Don't Trust Online Rankings Callback
  {
    const st = cut(5);
    const trustAt = Wd('trust', 5) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.78 });
    cue(st + trustAt, 'slam', { gain: 0.95 });
    qcue('s06_payoff_loop', st + trustAt, st + trustAt + 0.45, [150, 420, 740, 740]);

    add({
      id: 'S06',
      at: st,
      trans: 'slide',
      transDur: 0.22,
      cam: {
        from: { x: 540, y: 945, zoom: 1.08 },
        to: { x: 540, y: 920, zoom: 1.03 },
        drift: 0.45,
        punches: [{ at: trustAt, zoom: 0.10, dur: 0.25 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');

        withCamera(ctx, cam, 0.96, () => {
          drawEntity(ctx, 'gardenBackyard', { dusk: true }, t);
        });

        MG.microTagPill(ctx, 76, 176, 'VERDICT // RANKING HACK');

        MG.kineticSlam(ctx, [
          { text: 'DON’T TRUST', fg: INK, bg: PAL.white },
          { text: 'ONLINE RANKINGS', fg: '#FFFDF5', bg: PAL.coral },
        ], 510, 405, seg(lt, 0.03, 0.45), { size: 54, mode: 'highlight' });

        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'gardenShed', {
            x: 510,
            y: 1055,
            popP: 1,
            stampP: seg(lt, Math.max(0.2, trustAt - 0.1), trustAt + 0.2),
            label: 'FAKE #1 · £1 MEAL',
          }, t);
        });
      },
    });
  }

  return {
    title: "The Garden Shed Ranked London's #1 Restaurant",
    palette: 'classicArcade',
    shots: S,
    cues: CUES,
    qualityCues: QC,
  };
}

bootEngine(buildStory);
