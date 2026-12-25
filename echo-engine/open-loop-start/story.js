// ECHO — The Open-Loop Start v2 (Full Motion-Graphics Overhaul)
// Applied everyday psychology (Spot + Build) + Ralston / Ronny / Kallaway / @bitterbuilds.
// Polarity: Ink -> Paper -> Ink -> Paper -> Ink -> Paper (47.8% open kinetic typography).
// Zero rigid card/table slop — organic spring physics, parabolic arcs, sheared slashes,
// sweeping chisel highlights, steaming vector coffee cup, concentric radar rings, and horizon slingshot.

import { bootEngine } from '../core/engine.js';
import { PAL, FONT } from '../core/theme.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (t, at, dur) => {
  const u = clamp((t - at) / Math.max(0.001, dur));
  return 1 - Math.pow(1 - u, 3);
};
const easeInOut = (t, at, dur) => {
  const u = clamp((t - at) / Math.max(0.001, dur));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};
const spring = (t, at, dur = 0.65, damp = 6.5, freq = 14) => {
  const u = clamp((t - at) / Math.max(0.001, dur));
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 - Math.exp(-damp * u) * Math.cos(freq * u);
};

// Subtle architectural drafting field with slow drifting parallax
function drawField(c, t, dark) {
  const ox = ((t * 14) % 160);
  c.save();
  c.strokeStyle = dark ? 'rgba(241,239,232,0.05)' : 'rgba(17,17,16,0.055)';
  c.lineWidth = 2;
  for (let x = -160 + ox; x < 2080; x += 160) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1080); c.stroke();
  }
  for (let y = 120; y < 1080; y += 160) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke();
  }
  // Corner registration ticks for editorial film look
  c.strokeStyle = dark ? 'rgba(241,239,232,0.18)' : 'rgba(17,17,16,0.18)';
  c.lineWidth = 3;
  for (const [cx, cy, sx, sy] of [[80, 64, 1, 1], [1840, 64, -1, 1], [80, 1016, 1, -1], [1840, 1016, -1, -1]]) {
    c.beginPath();
    c.moveTo(cx, cy + sy * 22);
    c.lineTo(cx, cy);
    c.lineTo(cx + sx * 22, cy);
    c.stroke();
  }
  c.restore();
}

function drawHeader(c, text, dark, accent = PAL.signal) {
  c.save();
  c.fillStyle = accent;
  c.fillRect(140, 92, 10, 32);
  c.fillStyle = dark ? PAL.mutedDark : PAL.mutedLight;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(text, 166, 109);
  c.restore();
}

// Reusable kinetic 270° broken-ring motif with orbiting comet bead
function drawBrokenRing(c, cx, cy, r, lw, color, trackColor, rotRad, gapRad = Math.PI * 0.44, showComet = true, cometPhase = 0) {
  c.save();
  c.translate(cx, cy);

  // Outer dashed drafting guide ring
  c.strokeStyle = trackColor;
  c.lineWidth = 3;
  c.setLineDash([8, 12]);
  c.beginPath(); c.arc(0, 0, r + lw * 0.95, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);

  // Faint full reference circle
  c.strokeStyle = trackColor;
  c.lineWidth = lw;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();

  c.rotate(rotRad);
  const startA = gapRad * 0.5;
  const endA = Math.PI * 2 - gapRad * 0.5;
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.lineCap = 'butt';
  c.beginPath();
  c.arc(0, 0, r, startA, endA);
  c.stroke();

  // Sharp gap terminal caps
  c.fillStyle = color;
  for (const a of [startA, endA]) {
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, lw * 0.48, 0, Math.PI * 2);
    c.fill();
  }

  // Orbiting comet trying to jump the missing gap
  if (showComet) {
    const u = ((cometPhase % 1) + 1) % 1;
    const ca = startA + u * (endA - startA);
    for (let k = 0; k < 5; k++) {
      const ta = ca - k * 0.11;
      if (ta < startA) continue;
      c.globalAlpha = (1 - k * 0.2) * 0.7;
      c.fillStyle = PAL.paper;
      c.beginPath();
      c.arc(Math.cos(ta) * r, Math.sin(ta) * r, lw * (0.28 - k * 0.04), 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  c.restore();
}

// Clip-masked sliding headline reveal
function maskedText(c, text, x, y, font, color, p, align = 'left', offset = 80) {
  c.save();
  c.font = font;
  const sizeMatch = font.match(/(\d+(?:\.\d+)?)px/);
  const fs = sizeMatch ? parseFloat(sizeMatch[1]) : 64;
  c.beginPath();
  c.rect(x - 1600, y - fs * 1.15, 3200, fs * 1.48);
  c.clip();
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillText(text, x, y + (1 - p) * offset);
  c.restore();
}

// Minimalist flat vector steaming espresso cup for S02
function drawEspressoCup(c, cx, cy, t, scale = 1, paid = false) {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);

  // Rising fluid steam wisps (3 animated sine plumes)
  if (!paid) {
    c.strokeStyle = 'rgba(17,17,16,0.28)';
    c.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      for (let k = 0; k <= 24; k++) {
        const f = k / 24;
        const sx = i * 26 + Math.sin(f * 6.5 - t * 4.5 + i * 1.8) * (7 + f * 9);
        const sy = -68 - f * 78;
        if (k === 0) c.moveTo(sx, sy);
        else c.lineTo(sx, sy);
      }
      c.stroke();
    }
  }

  // Handle arc
  c.strokeStyle = PAL.ink;
  c.lineWidth = 10;
  c.beginPath();
  c.arc(52, 4, 24, -Math.PI * 0.45, Math.PI * 0.45);
  c.stroke();

  // Cup body (bold Bauhaus silhouette + hard offset shadow)
  c.fillStyle = PAL.ink;
  c.fillRect(-48 + 8, -46 + 8, 96, 86);
  c.fillStyle = paid ? '#E1DDD3' : PAL.ivory;
  c.fillRect(-48, -46, 96, 86);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 6;
  c.strokeRect(-48, -46, 96, 86);

  // Accent coffee band
  c.fillStyle = paid ? PAL.clinicalBlue : PAL.signal;
  c.fillRect(-48, -22, 96, 20);

  // Saucer base
  c.fillStyle = PAL.ink;
  c.fillRect(-72, 46, 144, 14);
  c.restore();
}

// S02: Orbital Café Order Fan -> Diagonal PAID rubber-stamp shockwave collapses all 10 cards!
const CAFE_ITEMS = ['ESPRESSO', 'OAT LATTE', 'CROISSANT', 'MATCHA', 'SOUP', 'RYE TOAST', 'SALAD', 'PASTA', 'ORANGE', 'FIG TART'];

function drawCafeOrbital(c, t, s02, tOrders, tBill, tPaid) {
  const cx = 960;
  const cy = 540;
  const paidActive = t >= tBill - 0.08;
  const stampP = paidActive ? spring(t, tBill - 0.08, 0.42, 7.5, 16) : 0;
  const collapseP = paidActive ? easeInOut(t, tBill + 0.06, 0.48) : 0;
  const recoil = paidActive && t < tBill + 0.28 ? Math.sin((t - tBill) * 48) * 10 * Math.exp(-(t - tBill) * 12) : 0;

  c.save();
  c.translate(recoil, recoil * 0.4);

  // Concentric mind-orbit tracks around central café cup
  const ringR1 = 240;
  const ringR2 = 385;
  c.strokeStyle = paidActive ? 'rgba(74,143,231,0.22)' : 'rgba(17,17,16,0.10)';
  c.lineWidth = 3;
  c.setLineDash([12, 12]);
  c.beginPath(); c.arc(cx, cy + 40, ringR1, Math.PI, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(cx, cy + 40, ringR2, Math.PI * 0.94, Math.PI * 2.06); c.stroke();
  c.setLineDash([]);

  // Shockwave expanding ring on PAID impact
  if (paidActive) {
    const sw = clamp((t - tBill + 0.08) / 0.72);
    if (sw < 1) {
      c.save();
      c.globalAlpha = (1 - sw) * 0.8;
      c.strokeStyle = PAL.clinicalBlue;
      c.lineWidth = 14 * (1 - sw) + 2;
      c.beginPath();
      c.arc(cx, cy + 20, 90 + sw * 680, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }

  // 10 Parabolic Floating Order Tokens fanned in an organic semicircle
  let visibleCount = 0;
  for (let i = 0; i < 10; i++) {
    const appear = spring(t, s02 + 0.35 + i * 0.22, 0.55, 6.2, 12);
    if (appear <= 0.02) continue;
    const f = i / 9;
    const ang = Math.PI * (1.06 + f * 0.88); // smooth upper rainbow arc!
    const radBase = i % 2 === 0 ? ringR2 : ringR1 + 52;
    const rad = radBase * appear * (1 - collapseP * 0.92);
    const bob = Math.sin(t * 2.6 + i * 1.1) * 9 * (1 - collapseP);
    const tx = cx + Math.cos(ang) * (rad * 1.52);
    const ty = (cy + 85) + Math.sin(ang) * (rad * 0.92) + bob;
    const rot = (f - 0.5) * 0.26 * (1 - collapseP) + collapseP * (i % 2 === 0 ? 1.1 : -1.1);
    const alpha = clamp(appear) * (1 - collapseP);

    if (alpha > 0.05) visibleCount++;
    if (alpha <= 0.01) continue;

    // Hairline tether connecting ticket straight to mind hub
    c.save();
    c.globalAlpha = alpha * 0.25;
    c.strokeStyle = PAL.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(cx, cy + 40);
    c.lineTo(tx, ty);
    c.stroke();
    c.restore();

    // Angled tactile order token
    c.save();
    c.globalAlpha = alpha;
    c.translate(tx, ty);
    c.rotate(rot);
    const sc = 0.65 + 0.35 * clamp(appear) - collapseP * 0.55;
    c.scale(sc, sc);
    // Offset shadow
    c.fillStyle = PAL.ink;
    c.fillRect(-74 + 6, -34 + 6, 148, 68);
    c.fillStyle = PAL.ivory;
    c.fillRect(-74, -34, 148, 68);
    c.strokeStyle = PAL.ink;
    c.lineWidth = 3.5;
    c.strokeRect(-74, -34, 148, 68);
    // Signal number tab
    c.fillStyle = PAL.signal;
    c.fillRect(-74, -34, 38, 68);
    c.fillStyle = PAL.ink;
    c.font = `900 22px ${FONT.mono}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(i + 1).padStart(2, '0'), -55, 1);
    // Label
    c.font = `900 21px ${FONT.display}`;
    c.textAlign = 'left';
    c.fillText(CAFE_ITEMS[i], -26, 1);
    c.restore();
  }

  // Central steaming espresso cup hub
  drawEspressoCup(c, cx, cy + 50, t, 1.15, paidActive);

  // Live crisp counter badge pinned neatly under saucer
  c.fillStyle = paidActive ? PAL.clinicalBlue : PAL.ink;
  c.fillRect(cx - 175, cy + 148, 350, 56);
  c.fillStyle = paidActive ? PAL.ink : PAL.paper;
  c.font = `900 28px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(
    paidActive && collapseP > 0.5 ? 'WIPED:  0 / 10' : `HELD:  ${String(visibleCount).padStart(2, '0')} / 10`,
    cx,
    cy + 177
  );

  // Giant diagonal PAID rubber-stamp slamming onto center on "bill is paid?"
  if (paidActive) {
    c.save();
    c.translate(cx, cy - 115);
    c.rotate(-0.14);
    const sc = 1.65 - 0.65 * clamp(stampP);
    c.scale(sc, sc);
    c.globalAlpha = clamp(stampP * 1.4);
    c.strokeStyle = PAL.clinicalBlue;
    c.lineWidth = 10;
    c.fillStyle = 'rgba(241,239,232,0.92)';
    c.fillRect(-195, -62, 390, 124);
    c.strokeRect(-195, -62, 390, 124);
    c.fillStyle = PAL.clinicalBlue;
    c.font = `900 84px ${FONT.display}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('PAID ✓', 0, 5);
    c.restore();
  }

  c.restore();
}

// S03: Full-Bleed Kinetic Dual-Track Mind Engine (zero plain dark boxes!)
function drawMindEngineTracks(c, t, s03, tClosed, tWiped, tHalfOpen, tAlone) {
  const closedMove = easeInOut(t, s03 + 0.25, Math.max(0.8, tClosed - s03 + 0.4));
  const wipedP = easeOut(t, tWiped - 0.25, 0.50);
  const openP = easeOut(t, tHalfOpen - 0.35, 0.55);

  const leftX = 240;
  const gateX = 1280;
  const topY = 355;
  const botY = 665;

  // TOP TRACK: CLOSED TASK -> 360° circle rolls into gate & shatters into quiet dust
  c.strokeStyle = 'rgba(241,239,232,0.16)';
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(leftX - 80, topY); c.lineTo(1760, topY); c.stroke();

  c.fillStyle = PAL.mutedDark;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('CLOSED TASK  //  100% SEALED', leftX - 80, topY - 92);

  // Completion gate pillar
  c.fillStyle = wipedP > 0.2 ? PAL.ruleDark : PAL.clinicalBlue;
  c.fillRect(gateX, topY - 78, 12, 156);

  if (wipedP < 0.85) {
    const ballX = leftX + (gateX - 80 - leftX) * closedMove;
    c.save();
    c.globalAlpha = 1 - wipedP;
    c.strokeStyle = PAL.clinicalBlue;
    c.lineWidth = 18;
    c.beginPath();
    c.arc(ballX, topY, 60 * (1 + wipedP * 0.45), 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = PAL.paper;
    c.font = `900 28px ${FONT.mono}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('100%', ballX, topY + 2);
    c.restore();
  }

  // Shattering clean dissipating pixels on "wiped."
  if (wipedP > 0.02) {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2 + 0.2;
      const dist = 35 + wipedP * (130 + (k % 3) * 45);
      const px = gateX - 40 + Math.cos(a) * dist;
      const py = topY + Math.sin(a) * dist * 0.7;
      c.save();
      c.globalAlpha = (1 - wipedP) * 0.9;
      c.fillStyle = PAL.clinicalBlue;
      c.fillRect(px - 6, py - 6, 12, 12);
      c.restore();
    }
    c.fillStyle = PAL.mutedDark;
    c.font = `900 72px ${FONT.display}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('WIPED.  (0 KB)', gateX + 48, topY + 2);
  }

  // Divider hairline
  c.strokeStyle = 'rgba(241,239,232,0.08)';
  c.lineWidth = 2;
  c.setLineDash([10, 12]);
  c.beginPath(); c.moveTo(140, 510); c.lineTo(1780, 510); c.stroke();
  c.setLineDash([]);

  // BOTTOM TRACK: HALF-OPEN TASK -> 270° broken ring slams & rebounds at 62%!
  const wallX = 1140;
  c.strokeStyle = 'rgba(240,120,74,0.28)';
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(leftX - 80, botY); c.lineTo(wallX, botY); c.stroke();
  // Unfinished dashed runway past 62%
  c.strokeStyle = 'rgba(240,120,74,0.38)';
  c.setLineDash([12, 14]);
  c.beginPath(); c.moveTo(wallX + 18, botY); c.lineTo(1760, botY); c.stroke();
  c.setLineDash([]);

  c.fillStyle = PAL.signal;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('HALF-OPEN TASK  //  PINNED IN WORKING MEMORY', leftX - 80, botY - 102);

  // Rolling/rebounding broken orange ring stuck at 62%
  const rollIn = easeOut(t, s03 + 0.35, 1.8);
  const bounce = openP * Math.sin(t * 11.5) * 24;
  const rx = leftX + (wallX - 96 - leftX) * rollIn + bounce;

  // Expanding concentric radar pings radiating off open gap
  for (let pIdx = 0; pIdx < 3; pIdx++) {
    const ph = ((t * 1.15 + pIdx * 0.33) % 1);
    c.save();
    c.globalAlpha = (1 - ph) * (0.28 + 0.45 * openP);
    c.strokeStyle = PAL.signal;
    c.lineWidth = 4 * (1 - ph) + 1;
    c.beginPath();
    c.arc(rx, botY, 72 + ph * 145, -Math.PI * 0.4, Math.PI * 0.4);
    c.stroke();
    c.restore();
  }

  drawBrokenRing(c, rx, botY, 68, 18, PAL.signal, 'rgba(241,239,232,0.12)', t * 2.1, Math.PI * 0.48, true, t * 1.7);
  c.fillStyle = PAL.paper;
  c.font = `900 32px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('62%', rx, botY + 2);

  // Spring-damper stop bumper at wallX
  c.fillStyle = PAL.signal;
  c.fillRect(wallX, botY - 78, 14, 156);

  // Right kinetic pulsing readout
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  const blink = Math.sin(t * 10) > 0;
  c.fillStyle = PAL.signal;
  c.font = `900 74px ${FONT.display}`;
  c.fillText("WON'T LET GO.", wallX + 48, botY - 12);
  c.fillStyle = blink ? PAL.paper : PAL.mutedDark;
  c.font = `700 22px ${FONT.mono}`;
  c.fillText(`${blink ? '●' : '○'}  ACTIVE LOOP  —  STILL RUNNING`, wallX + 50, botY + 42);
}

// S05: Slanted Editorial Manuscript Sheet with gliding vector cursor nib & corner bookmark
function drawManuscriptDraft(c, t, s05, tTwo, tLines, tWalk, tMid) {
  const driftX = Math.sin(t * 0.8) * 10;
  const driftY = Math.cos(t * 0.9) * 6;
  const pEnter = spring(t, s05 + 0.02, 0.55, 6.8, 13);
  const pFreeze = easeOut(t, tWalk - 0.14, 0.42);

  c.save();
  c.translate(960 + driftX, 515 + driftY);
  // Subtle dynamic perspective tilt that straightens gracefully as you stop
  c.rotate((-0.028 * (1 - pFreeze * 0.45)) + (1 - pEnter) * 0.06);
  const sc = 0.88 + 0.12 * clamp(pEnter);
  c.scale(sc, sc);

  const w = 1480;
  const h = 590;
  const x0 = -w / 2;
  const y0 = -h / 2;

  // Multi-layer editorial shadow sheets
  c.fillStyle = 'rgba(240,120,74,0.18)';
  c.fillRect(x0 + 26, y0 + 26, w, h);
  c.fillStyle = PAL.paper;
  c.fillRect(x0 + 12, y0 + 12, w, h);

  // Main matte-ink manuscript page
  c.fillStyle = '#181816';
  c.fillRect(x0, y0, w, h);
  c.strokeStyle = PAL.paper;
  c.lineWidth = 4;
  c.strokeRect(x0, y0, w, h);

  // Subtle ruled editorial lines
  c.strokeStyle = 'rgba(241,239,232,0.08)';
  c.lineWidth = 2;
  for (let ly = y0 + 150; ly < y0 + h - 40; ly += 105) {
    c.beginPath(); c.moveTo(x0 + 110, ly); c.lineTo(x0 + w - 70, ly); c.stroke();
  }

  // Top bar
  c.fillStyle = PAL.ink;
  c.fillRect(x0, y0, w, 68);
  c.fillStyle = PAL.signal;
  c.fillRect(x0, y0, 14, h);
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('DRAFT_01.md   //   LEAVE IT AJAR', x0 + 48, y0 + 34);
  c.textAlign = 'right';
  c.fillStyle = pFreeze > 0.1 ? PAL.signal : PAL.mutedDark;
  c.fillText(pFreeze > 0.1 ? 'STOPPED MID-SENTENCE  ●' : 'WRITING...', x0 + w - 48, y0 + 34);

  // Typed text synced cleanly to voice
  const l1 = 'Start with one messy line nobody has to read,';
  const l2 = 'and keep going right until the second you—';
  const p1 = clamp((t - (s05 + 0.08)) / Math.max(0.32, tLines - s05 - 0.14));
  const p2 = clamp((t - (tLines - 0.08)) / Math.max(0.32, tMid - tLines + 0.05));
  const s1 = l1.slice(0, Math.floor(p1 * l1.length));
  const s2 = l2.slice(0, Math.floor(p2 * l2.length));

  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.font = `700 28px ${FONT.mono}`;
  c.fillStyle = 'rgba(241,239,232,0.28)';
  c.fillText('01', x0 + 54, y0 + 230);
  c.fillText('02', x0 + 54, y0 + 335);

  c.font = `600 48px ${FONT.reading}`;
  c.fillStyle = PAL.paper;
  c.fillText(s1, x0 + 128, y0 + 232);
  c.fillStyle = pFreeze > 0.1 ? PAL.signal : PAL.paper;
  c.fillText(s2, x0 + 128, y0 + 337);

  // Gliding cursor nib + soft pulsing ring when frozen mid-sentence
  const cw = p2 > 0.02 ? c.measureText(s2).width : c.measureText(s1).width;
  const cx = x0 + 138 + cw;
  const cy = p2 > 0.02 ? y0 + 290 : y0 + 185;
  if (pFreeze > 0.1) {
    const ph = (t * 1.4) % 1;
    c.save();
    c.strokeStyle = PAL.signal;
    c.globalAlpha = (1 - ph) * 0.7;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(cx + 11, cy + 28, 22 + ph * 48, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  c.fillStyle = PAL.signal;
  c.fillRect(cx, cy, 22, 56);

  // Folded bookmark ribbon locking in on "Walk away mid-sentence."
  if (pFreeze > 0.02) {
    const rx = x0 + 128;
    const ry = y0 + 425;
    c.fillStyle = PAL.signal;
    c.fillRect(rx, ry, 680 * pFreeze, 78);
    c.fillStyle = PAL.ink;
    c.font = `900 38px ${FONT.display}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    if (pFreeze > 0.35) c.fillText('WALK AWAY HERE  →  LOOP STAYS OPEN', rx + 30, ry + 40);
  }
  c.restore();
}

bootEngine(({ timing: { wordCue }, helpers: { stageRectToOutput } }) => {
  const cue = (w, line) => wordCue(w, line);

  const s02 = 5.30;
  const s03 = 13.95;
  const s04 = 21.95;
  const s05 = 30.72;
  const s06 = 34.72;

  const tDisc = cue('discipline', 0);      // 1.02
  const tOpenLoop = cue('open-loop', 0);   // 3.16
  const tTen = cue('ten', 1);              // 7.86
  const tOrders = cue('orders', 1);        // 8.26
  const tBill = cue('bill', 1);            // 12.20
  const tPaid = cue('paid?', 1);           // 12.48
  const tUnfin = cue('unfinished', 2);     // 15.58
  const tClosed = cue('Closed', 2);        // 17.52
  const tWiped = cue('wiped.', 2);         // 18.36
  const tHalfOpen = cue('Half-open', 2);   // 18.70
  const tAlone = cue('alone.', 2);         // 21.10
  const tStop = cue('stop', 3);            // 22.42
  const tMotivated = cue('motivated?', 3); // 24.22
  const tAsk = cue('Ask,', 3);             // 25.41
  const tSmallest = cue('smallest', 3);    // 26.94
  const tHalfFin = cue('half-finished?', 3); // 29.32
  const tTwo = cue('two', 4);              // 31.06
  const tLines = cue('lines.', 4);         // 31.72
  const tWalk = cue('Walk', 4);            // 32.76
  const tMid = cue('mid-sentence.', 4);    // 33.22
  const tOpen5 = cue('open', 5);           // 35.82
  const tTonight = cue('tonight,', 5);     // 36.18
  const tDrag = cue('drag', 5);            // 38.00
  const tTomorrow = cue('tomorrow.', 5);   // 38.90

  return {
    // Crisp, balanced Type-2 SFX (gain 0.42–0.58 => peaks cleanly ~8 dB under voice, NEVER louder!)
    cues: [
      { t: tDisc, type: 'strike_slash', gain: 0.50 },
      { t: tOpenLoop, type: 'switch_toggle', gain: 0.54 },
      { t: 3.86, type: 'thump_editorial', gain: 0.52 },
      { t: s02, type: 'whoosh_tight', gain: 0.44 },
      { t: tTen, type: 'tick_clock', gain: 0.42 },
      { t: tOrders, type: 'paper_slide', gain: 0.48 },
      { t: tBill, type: 'slam_stamp', gain: 0.58 },
      { t: tPaid, type: 'sub_drop', gain: 0.54 },
      { t: s03, type: 'whoosh_tight', gain: 0.44 },
      { t: tUnfin, type: 'heartbeat_sub', gain: 0.52 },
      { t: tClosed, type: 'metal_latch', gain: 0.48 },
      { t: tWiped, type: 'paper_slide', gain: 0.44 },
      { t: tHalfOpen, type: 'data_ping', gain: 0.50 },
      { t: s04, type: 'whoosh_tight', gain: 0.44 },
      { t: tStop + 0.08, type: 'strike_slash', gain: 0.50 },
      { t: tAsk, type: 'glass_chime', gain: 0.48 },
      { t: tSmallest, type: 'ink_mark', gain: 0.46 },
      { t: tHalfFin, type: 'bell_soft', gain: 0.48 },
      { t: s05, type: 'whoosh_tight', gain: 0.44 },
      { t: tTwo, type: 'key_tick', gain: 0.46 },
      { t: tLines - 0.1, type: 'type_mech', gain: 0.48 },
      { t: tWalk, type: 'switch_toggle', gain: 0.52 },
      { t: tMid, type: 'metal_latch', gain: 0.50 },
      { t: s06, type: 'whoosh_tight', gain: 0.44 },
      { t: tTonight, type: 'sub_drop', gain: 0.52 },
      { t: tDrag, type: 'hit_verdict', gain: 0.58 },
      { t: tTomorrow, type: 'resolve_tone', gain: 0.48 },
    ],
    qualityCues: [
      { id: 'disc_shear', shot: 'S01', at: tDisc - 0.05, by: tDisc + 0.55, bounds: stageRectToOutput(160, 260, 1200, 420) },
      { id: 'open_loop_orbit', shot: 'S01', at: 2.34, by: 4.10, bounds: stageRectToOutput(180, 220, 1560, 620) },
      { id: 'cafe_fan', shot: 'S02', at: s02 + 0.35, by: tOrders + 0.9, bounds: stageRectToOutput(200, 150, 1520, 680) },
      { id: 'paid_stamp', shot: 'S02', at: tBill - 0.1, by: tPaid + 0.5, bounds: stageRectToOutput(200, 150, 1520, 680) },
      { id: 'track_wiped', shot: 'S03', at: tClosed - 0.15, by: tWiped + 0.45, bounds: stageRectToOutput(160, 220, 1600, 260) },
      { id: 'track_pinned', shot: 'S03', at: tHalfOpen - 0.15, by: tAlone + 0.15, bounds: stageRectToOutput(160, 520, 1600, 280) },
      { id: 'stop_strike', shot: 'S04', at: tStop - 0.05, by: tMotivated + 0.25, bounds: stageRectToOutput(160, 240, 1300, 420) },
      { id: 'chisel_piece', shot: 'S04', at: tAsk - 0.05, by: tHalfFin + 0.35, bounds: stageRectToOutput(160, 220, 1600, 620) },
      { id: 'draft_type', shot: 'S05', at: tTwo - 0.1, by: tLines + 0.35, bounds: stageRectToOutput(160, 180, 1600, 660) },
      { id: 'draft_ribbon', shot: 'S05', at: tWalk - 0.1, by: tMid + 0.4, bounds: stageRectToOutput(160, 560, 1200, 220) },
      { id: 'horizon_tonight', shot: 'S06', at: s06 + 0.1, by: tTonight + 0.3, bounds: stageRectToOutput(160, 180, 1600, 680) },
      { id: 'slingshot_tomorrow', shot: 'S06', at: tDrag - 0.15, by: tTomorrow + 0.2, bounds: stageRectToOutput(160, 180, 1600, 680) },
    ],
    shots: [
      {
        id: 'S01',
        at: 0,
        layout: 'establishing',
        bg: PAL.ink,
        captionOwner: 'motion',
        motionText: "You don't have a discipline problem. You have an open-loop problem.",
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, true);
          if (t < 2.32) {
            const pIn = spring(t, 0.04, 0.50, 7.0, 14);
            const pSlash = easeOut(t, tDisc - 0.05, 0.34);
            const shear = pSlash * 18;
            const shake = t >= tDisc && t < tDisc + 0.22 ? Math.sin((t - tDisc) * 55) * 7 * (1 - (t - tDisc) / 0.22) : 0;

            c.save();
            c.translate(shake, 0);
            maskedText(c, "YOU DON'T HAVE A", 180, 330, `700 40px ${FONT.mono}`, PAL.mutedDark, pIn, 'left', 40);

            // Split-shear DISCIPLINE halves separating on slash!
            c.save();
            c.beginPath(); c.rect(0, 0, 1920, 452); c.clip();
            c.font = `900 186px ${FONT.display}`;
            c.fillStyle = pSlash > 0.2 ? 'rgba(241,239,232,0.52)' : PAL.paper;
            c.textAlign = 'left'; c.textBaseline = 'alphabetic';
            c.fillText('DISCIPLINE', 180 - shear, 520 + (1 - clamp(pIn)) * 45);
            c.restore();

            c.save();
            c.beginPath(); c.rect(0, 452, 1920, 628); c.clip();
            c.font = `900 186px ${FONT.display}`;
            c.fillStyle = pSlash > 0.2 ? 'rgba(241,239,232,0.34)' : PAL.paper;
            c.textAlign = 'left'; c.textBaseline = 'alphabetic';
            c.fillText('DISCIPLINE', 180 + shear, 520 + (1 - clamp(pIn)) * 45);
            c.restore();

            // Razor crimson slash slicing through exact word width
            if (pSlash > 0.01) {
              c.save();
              c.fillStyle = PAL.cortisolCrimson;
              c.fillRect(156, 444, 795 * pSlash, 18);
              c.restore();
            }

            maskedText(c, 'PROBLEM.', 180, 636, `800 84px ${FONT.display}`, PAL.paper, pIn, 'left', 42);
            c.restore();
          } else {
            const pIn = spring(t, 2.34, 0.52, 6.8, 13);
            const pRing = spring(t, 2.38, 0.65, 6.0, 11);

            maskedText(c, 'YOU HAVE AN', 180, 344, `700 40px ${FONT.mono}`, PAL.mutedDark, pIn, 'left', 36);
            maskedText(c, 'OPEN-LOOP', 180, 534, `900 192px ${FONT.display}`, PAL.signal, pIn, 'left', 85);
            maskedText(c, 'PROBLEM.', 180, 650, `800 92px ${FONT.display}`, PAL.paper, pIn, 'left', 48);

            // Live concentric broken ring + orbiting comet bead
            c.save();
            c.translate(1455, 500);
            c.scale(0.6 + 0.4 * pRing, 0.6 + 0.4 * pRing);
            drawBrokenRing(c, 0, 0, 215, 34, PAL.signal, 'rgba(241,239,232,0.10)', (t - 2.32) * 1.45 - 0.5, Math.PI * 0.44, true, (t - 2.32) * 0.95);
            c.fillStyle = PAL.signal;
            c.font = `700 24px ${FONT.mono}`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('GAP OPEN', 0, 2);
            c.restore();
          }
        },
      },
      {
        id: 'S02',
        at: s02,
        layout: 'editorial',
        bg: PAL.paper,
        trans: 'shutter',
        transDur: 0.22,
        cam: { from: { zoom: 1.0, y: 12 }, to: { zoom: 1.04, y: -12 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, false);
          drawHeader(c, '01 / VIENNA, 1927  —  UNPAID ORDERS ORBIT IN WORKING MEMORY', false, PAL.burnt);
          drawCafeOrbital(c, t, s02, tOrders, tBill, tPaid);
        },
      },
      {
        id: 'S03',
        at: s03,
        layout: 'split',
        bg: PAL.ink,
        trans: 'pushLeft',
        transDur: 0.24,
        cam: { from: { zoom: 1.0, x: -12 }, to: { zoom: 1.04, x: 12 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, true);
          drawHeader(c, '02 / THE MECHANISM  —  CLOSED WIPES, HALF-OPEN LOOPS', true, PAL.signal);
          drawMindEngineTracks(c, t, s03, tClosed, tWiped, tHalfOpen, tAlone);
        },
      },
      {
        id: 'S04',
        at: s04,
        layout: 'mirror',
        bg: PAL.paper,
        trans: 'shutter',
        transDur: 0.22,
        captionOwner: 'motion',
        motionText: "So stop asking, how do I get motivated? Ask, what's the smallest ugly piece I can leave half-finished?",
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, false);
          if (t < tAsk - 0.14) {
            const pIn = spring(t, s04 + 0.04, 0.50, 6.8, 13);
            const pStrike = easeOut(t, tStop + 0.06, 0.36);

            // Ambient drifting faint question marks fading out
            c.save();
            c.fillStyle = 'rgba(17,17,16,0.05)';
            c.font = `900 260px ${FONT.display}`;
            c.fillText('?', 1420 + (t - s04) * 28, 420);
            c.font = `900 180px ${FONT.display}`;
            c.fillText('?', 1580 - (t - s04) * 18, 690);
            c.restore();

            maskedText(c, 'SO STOP ASKING:', 180, 326, `700 38px ${FONT.mono}`, PAL.mutedLight, pIn, 'left', 34);
            maskedText(c, '“HOW DO I GET', 180, 482, `900 124px ${FONT.display}`, pStrike > 0.25 ? 'rgba(22,22,20,0.40)' : PAL.ink, pIn, 'left', 55);
            maskedText(c, 'MOTIVATED?”', 180, 620, `900 124px ${FONT.display}`, pStrike > 0.25 ? 'rgba(22,22,20,0.40)' : PAL.ink, pIn, 'left', 55);

            if (pStrike > 0.02) {
              c.fillStyle = PAL.cortisolCrimson;
              c.fillRect(166, 434, 725 * pStrike, 16);
              c.fillRect(166, 572, 625 * pStrike, 16);
            }
          } else {
            const pAsk = spring(t, tAsk - 0.12, 0.45, 7.0, 14);
            const pWipe = easeOut(t, tSmallest - 0.14, 0.60);
            const pHalf = spring(t, tHalfFin - 0.25, 0.50, 6.5, 13);

            maskedText(c, 'ASK INSTEAD:', 180, 274, `700 38px ${FONT.mono}`, PAL.burnt, pAsk, 'left', 30);
            maskedText(c, 'THE SMALLEST', 180, 438, `900 138px ${FONT.display}`, PAL.ink, pWipe, 'left', 60);

            // Chisel-marker Signal Orange highlight bar sweeping behind "UGLY PIECE"
            if (pWipe > 0.02) {
              c.fillStyle = PAL.signal;
              c.fillRect(164, 476, 610 * pWipe, 132);
            }
            maskedText(c, 'UGLY PIECE', 180, 584, `900 138px ${FONT.display}`, PAL.ink, pWipe, 'left', 55);

            if (pHalf > 0.02) {
              maskedText(c, 'YOU CAN LEAVE HALF-FINISHED.', 180, 742, `900 84px ${FONT.display}`, PAL.burnt, pHalf, 'left', 42);
              // Live miniature 65% arc that deliberately stays open on right!
              drawBrokenRing(c, 1545, 505, 138, 22, PAL.ink, 'rgba(17,17,16,0.12)', -0.35 + (t - tAsk) * 0.6, Math.PI * 0.72, false, 0);
              c.fillStyle = PAL.burnt;
              c.font = `900 44px ${FONT.mono}`;
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              c.fillText('65%', 1545, 506);
            }
          }
        },
      },
      {
        id: 'S05',
        at: s05,
        layout: 'close-up',
        bg: PAL.ink,
        trans: 'pushLeft',
        transDur: 0.22,
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, true);
          drawHeader(c, '03 / THE OVERRIDE  —  BUILD MOMENTUM WITHOUT PERFECTION', true, PAL.signal);
          drawManuscriptDraft(c, t, s05, tTwo, tLines, tWalk, tMid);
        },
      },
      {
        id: 'S06',
        at: s06,
        layout: 'establishing',
        bg: PAL.paper,
        trans: 'pushRight',
        transDur: 0.22,
        captionOwner: 'motion',
        motionText: 'Leave one loop open tonight, and watch your brain drag you back tomorrow.',
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawField(c, t, false);
          const pIn = spring(t, s06 + 0.04, 0.50, 6.8, 13);
          const pDrag = spring(t, tDrag - 0.16, 0.58, 6.0, 12);

          // Sweeping horizon arc bridging Night -> Morning
          c.strokeStyle = 'rgba(17,17,16,0.12)';
          c.lineWidth = 4;
          c.setLineDash([14, 14]);
          c.beginPath();
          c.arc(960, 1180, 770, Math.PI * 1.24, Math.PI * 1.76);
          c.stroke();
          c.setLineDash([]);

          // Left Night Node (23:15 TONIGHT + broken ring callback!)
          c.fillStyle = PAL.mutedLight;
          c.font = `700 28px ${FONT.mono}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('23:15  TONIGHT', 405, 222);

          drawBrokenRing(c, 405, 456, 152, 26, PAL.signal, 'rgba(17,17,16,0.12)', (t - s06) * 0.95 - 0.3, Math.PI * 0.44, true, (t - s06) * 1.1);
          c.fillStyle = PAL.ink;
          c.font = `900 44px ${FONT.display}`;
          c.fillText('1 LOOP', 405, 444);
          c.fillStyle = PAL.burnt;
          c.font = `700 24px ${FONT.mono}`;
          c.fillText('OPEN', 405, 492);

          // Elastic tension slingshot vector
          if (pDrag > 0.02) {
            const x0 = 590;
            const x1 = x0 + 530 * clamp(pDrag);
            const bow = Math.sin(clamp(pDrag) * Math.PI) * -42;
            c.strokeStyle = PAL.ink;
            c.lineWidth = 8;
            c.beginPath();
            c.moveTo(x0, 456);
            c.quadraticCurveTo((x0 + x1) / 2, 456 + bow, x1, 456);
            c.stroke();

            // Energized comet head
            c.fillStyle = PAL.signal;
            c.beginPath();
            c.moveTo(x1 + 26, 456);
            c.lineTo(x1 - 14, 432);
            c.lineTo(x1 - 14, 480);
            c.closePath();
            c.fill();

            c.fillStyle = PAL.burnt;
            c.font = `700 22px ${FONT.mono}`;
            c.fillText('DRAGS YOU BACK', (x0 + x1) / 2, 398 + bow * 0.5);
          }

          // Right Sunrise Morning Target
          if (pDrag > 0.22) {
            c.save();
            c.globalAlpha = clamp((pDrag - 0.22) / 0.55);
            // Warm glowing sunrise halo
            c.fillStyle = 'rgba(240,120,74,0.16)';
            c.beginPath(); c.arc(1465, 456, 210, 0, Math.PI * 2); c.fill();
            c.fillStyle = PAL.ink;
            c.fillRect(1185, 310, 560, 292);
            c.fillStyle = PAL.signal;
            c.fillRect(1185, 310, 560, 14);
            c.textAlign = 'left';
            c.fillStyle = PAL.signal;
            c.font = `700 26px ${FONT.mono}`;
            c.fillText('08:30  TOMORROW', 1234, 382);
            c.fillStyle = PAL.paper;
            c.font = `900 84px ${FONT.display}`;
            c.fillText('RESTART:', 1234, 474);
            c.fillStyle = PAL.signal;
            c.fillText('INSTANT.', 1234, 558);
            c.restore();
          }

          maskedText(
            c,
            t < tDrag - 0.16 ? 'LEAVE ONE LOOP OPEN TONIGHT.' : 'WATCH YOUR BRAIN DRAG YOU BACK.',
            180,
            820,
            `900 94px ${FONT.display}`,
            PAL.ink,
            pIn,
            'left',
            36
          );
          c.fillStyle = PAL.signal;
          c.fillRect(180, 846, 1240 * (t < tDrag - 0.16 ? clamp(pIn) : 1), 12);
        },
      },
    ],
  };
});
