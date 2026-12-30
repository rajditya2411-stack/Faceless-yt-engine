// ECHO Long-Form Video #1 — Parts 0–1 (0:00 -> 1:29.02) — NEON UPGRADE v2
// "Why Smart People Stay Stuck at the Start Line" (Cold Open + Ch. 1 + Ch. 2 Rehook)
// Flat Ink #111110 / Paper #F4F1EA / Signal #F0784A / Burnt #A63E24
// Dual-format 1920x1080 with lush non-essential 16:9 side wings + strict 608x1080 Shorts corridor (x: 656..1264).
import { bootEngine } from '../core/engine.js';
import { loadScreenshotImage } from '../core/screenshot.js';
import {
  P, CORRIDOR, clamp, lerp, invLerp, t12, seg, snapOut, whipSlash, easeOutExpo, easeInQuad, easeInOutCubic,
  springOver, impactSquash, impactBounce, shakeOffset, drawAtmosphere, drawWhipSlash,
  drawKineticWord, drawMotionBlurText, drawCircleMaskReveal, drawDiagonalWipe, drawPullDownReveal,
  drawCursorArrow, drawFolder, drawCouch, drawScribbleBlock, drawCorridorCaption,
} from './compositors.js';

const CX = CORRIDOR.cx; // 960 — dead center of 608x1080 Shorts corridor (x: 656..1264)

function corridorLabel(ctx, text, x, y, font, color, { align = 'center', baseline = 'middle', maxW = 540, alpha = 1 } = {}) {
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

function drawKeycap01(ctx, x, y, size, pressAmt = 0, { alpha = 1 } = {}) {
  // Sculpted mechanical trapezoid keycap 01 (strict flat straight-edged polygons, zero arcs!)
  ctx.save();
  ctx.globalAlpha = alpha;
  const p = clamp(pressAmt);
  const dy = lerp(0, 14, p);
  const skirtH = lerp(38, 18, p);
  const topHW = size * 0.44;
  const botHW = size * 0.56;
  const topY = y - size * 0.48 + dy;
  const faceBotY = y + size * 0.36 + dy;
  const baseBotY = faceBotY + skirtH;

  // Outer trapezoid base body (dark matte skirt — classic mechanical keycap silhouette!)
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

  // Subtle side bevel facet polygons
  ctx.fillStyle = '#24231F';
  ctx.beginPath();
  ctx.moveTo(x - topHW, topY);
  ctx.lineTo(x - topHW + 14, topY + 12);
  ctx.lineTo(x - topHW + 8, faceBotY);
  ctx.lineTo(x - botHW, baseBotY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + topHW, topY);
  ctx.lineTo(x + topHW - 14, topY + 12);
  ctx.lineTo(x + topHW - 8, faceBotY);
  ctx.lineTo(x + botHW, baseBotY);
  ctx.closePath();
  ctx.fill();

  // Bottom lip bevel ridge highlighting Signal accent along underside rim
  ctx.fillStyle = P.signal;
  ctx.fillRect(x - botHW + 8, baseBotY - 8, (botHW - 8) * 2, 5);

  // Recessed flat top cap face
  ctx.fillStyle = P.ink;
  ctx.beginPath();
  ctx.moveTo(x - topHW + 12, topY + 10);
  ctx.lineTo(x + topHW - 12, topY + 10);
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
  ctx.fillText('01', x, (topY + faceBotY) * 0.5 + 8);
  ctx.restore();
}

function drawFlatClock(ctx, x, y, r, angleRad, { color = P.ink, accent = P.signal, crossed = 0 } = {}) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Cardinal tick marks
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16));
    ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
    ctx.stroke();
  }
  // Spinning hands
  ctx.lineWidth = 7;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(angleRad) * r * 0.64, y - Math.cos(angleRad) * r * 0.64);
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(angleRad * 0.16 + 1.2) * r * 0.44, y - Math.cos(angleRad * 0.16 + 1.2) * r * 0.44);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  if (crossed > 0.01) {
    drawWhipSlash(ctx, x - r * 1.18, y + r * 1.18, x + r * 1.18, y - r * 1.18, crossed, { color: accent, lw: 10 });
  }
  ctx.restore();
}

function drawSignalBarRule(ctx, y, w, p, color = P.signal, h = 5) {
  const f = clamp(p);
  if (f <= 0.01) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(CX - (w * f) * 0.5, y - h * 0.5, w * f, h);
  ctx.restore();
}

function drawNotchedTicket(ctx, x, y, w, h, label, { fill = P.signal, fg = P.ink, angle = -0.24 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const hw = w * 0.5;
  const hh = h * 0.5;
  const notch = 10;
  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  ctx.lineTo(hw, -notch);
  ctx.arc(hw, 0, notch, -Math.PI * 0.5, Math.PI * 0.5, true);
  ctx.lineTo(hw, hh);
  ctx.lineTo(-hw, hh);
  ctx.lineTo(-hw, notch);
  ctx.arc(-hw, 0, notch, Math.PI * 0.5, -Math.PI * 0.5, true);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-hw + 14, -hh + 8); ctx.lineTo(hw - 14, -hh + 8);
  ctx.moveTo(-hw + 14, hh - 8); ctx.lineTo(hw - 14, hh - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  corridorLabel(ctx, label, 0, 2, '800 32px "Barlow Condensed", sans-serif', fg, { maxW: w - 28 });
  ctx.restore();
}

function drawRubberStamp(ctx, x, y, text, scale = 1, angle = -0.15, { color = P.burnt, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.font = '900 44px "Barlow Condensed", sans-serif';
  const tw = Math.min(280, ctx.measureText(text).width);
  const w = tw + 36;
  const h = 68;
  ctx.fillStyle = 'rgba(244,241,234,0.88)';
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
  ctx.lineWidth = 2;
  ctx.strokeRect(-w * 0.5 + 6, -h * 0.5 + 6, w - 12, h - 12);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3, tw + 6);
  ctx.restore();
}

function drawAlarmOffPill(ctx, x, y, offP) {
  const o = clamp(offP);
  const w = 136;
  const h = 68;
  ctx.save();
  ctx.fillStyle = o > 0.5 ? P.ink : P.signal;
  ctx.fillRect(x - w * 0.5, y - h * 0.5, w, h);
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 4;
  ctx.strokeRect(x - w * 0.5, y - h * 0.5, w, h);
  const kx = lerp(x + w * 0.5 - 32, x - w * 0.5 + 32, o);
  ctx.fillStyle = o > 0.5 ? P.paper : P.ink;
  ctx.beginPath();
  ctx.arc(kx, y, 22, 0, Math.PI * 2);
  ctx.fill();
  corridorLabel(ctx, o > 0.5 ? 'ALARM OFF' : 'ALARM ON', x, y + 60, '700 22px "Spline Sans Mono", monospace', o > 0.5 ? P.ink : P.burnt);
  ctx.restore();
}

// Helper for animated dashed orthogonal trace (lineDashOffset flow)
function drawFlowTrace(ctx, pts, progress, t, { color = P.signal, guide = P.ruleLight, width = 7, arrow = true } = {}) {
  const p = clamp(progress);
  if (pts.length < 2) return;
  let total = 0;
  const lens = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(l);
    total += l;
  }
  ctx.save();
  // Guide track
  ctx.strokeStyle = guide;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();
  ctx.setLineDash([]);

  // Active progressing stroke
  const drawLen = total * p;
  if (drawLen > 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    let rem = drawLen;
    let tip = pts[0];
    let prev = pts[0];
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < lens.length && rem > 0; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const l = lens[i];
      if (rem >= l) {
        ctx.lineTo(b[0], b[1]);
        prev = a;
        tip = b;
        rem -= l;
      } else {
        const f = rem / Math.max(1e-5, l);
        tip = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
        prev = a;
        ctx.lineTo(tip[0], tip[1]);
        rem = 0;
      }
    }
    ctx.stroke();

    // Animated signal dash pulses racing along active trace
    ctx.strokeStyle = P.paper;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 36]);
    ctx.lineDashOffset = -t * 180;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    if (arrow && p > 0.90) {
      const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
      ctx.translate(tip[0], tip[1]);
      ctx.rotate(ang);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-16, -12);
      ctx.lineTo(-16, 12);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// 5 bold solid thick orange stacked flow ribbons sweeping aggressively edge-to-edge (Board 02 S18!)
function drawMomentumRibbons(ctx, morphP, t, { yCenter = 540 } = {}) {
  const m = clamp(morphP);
  const count = 5;
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  for (let i = 0; i < count; i++) {
    const lane = i - 2; // -2..+2
    const edgeY = yCenter + lane * 44;
    const partOffset = lane === 0 ? -198 : Math.sign(lane) * (162 + Math.abs(lane) * 52);
    const col = i % 2 === 0 ? P.signal : P.signalHot;
    const lw = lerp(8, 28, m);
    ctx.strokeStyle = col;
    ctx.globalAlpha = lerp(0.88, 1.0, m);
    ctx.lineWidth = lw;
    ctx.beginPath();
    const steps = 80;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = u * 1920;
      const bell = Math.exp(-Math.pow((x - CX) / 365, 2));
      const wave = Math.sin(u * Math.PI * 3.0 - t * 4.2 + i * 0.55) * 14 * m * (1 - bell * 0.65);
      const jag = Math.sin(s * 3.2 + i * 5.7) * 20 * (1 - m);
      const targetY = edgeY + bell * partOffset + wave;
      const startX = lerp(CX - 220, -20, m);
      const endX = lerp(CX + 220, 1940, m);
      const px = lerp(startX, endX, u);
      const startY = yCenter + lane * 42 + jag;
      const py = lerp(startY, targetY, m);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Flat geometric shattering crack effect spanning the entire 1920x1080 canvas + diagonal slab split!
function drawShatterCrack(ctx, cx, cy, pPrimary, pSecondary, t, { boxRect = null } = {}) {
  const p1 = clamp(pPrimary);
  const p2 = clamp(pSecondary);
  if (p1 <= 0.005) return;

  // Deterministic jagged fracture rays radiating from impact epicenter across full 1920x1080 frame
  const rays = [
    [[0, 0], [-95, -52], [-182, -18], [-320, -108], [-495, -72], [-740, -195], [-1020, -290]],
    [[0, 0], [88, -64], [190, -28], [310, -124], [520, -88], [760, -240], [1020, -340]],
    [[0, 0], [-110, 42], [-210, 22], [-370, 118], [-580, 96], [-820, 240], [-1020, 320]],
    [[0, 0], [104, 48], [225, 18], [360, 110], [560, 148], [800, 260], [1020, 380]],
    [[0, 0], [-22, -110], [18, -210], [-36, -350], [28, -510], [-16, -620]],
    [[0, 0], [30, 108], [-24, 215], [44, 345], [-18, 520], [14, 620]],
    [[0, 0], [-138, -2], [-280, -38], [-460, 14], [-720, -28], [-1020, 8]],
  ];
  const branches = [
    { pts: [[-182, -18], [-238, -96], [-290, -172]], at: 0.12 },
    { pts: [[-320, -108], [-410, -205], [-470, -280]], at: 0.25 },
    { pts: [[190, -28], [248, -112], [295, -188]], at: 0.16 },
    { pts: [[310, -124], [435, -218], [520, -275]], at: 0.30 },
    { pts: [[-210, 22], [-260, 108], [-320, 178]], at: 0.18 },
    { pts: [[-370, 118], [-455, 220], [-510, 295]], at: 0.34 },
    { pts: [[225, 18], [278, 104], [336, 184]], at: 0.20 },
    { pts: [[360, 110], [450, 198], [535, 262]], at: 0.36 },
    { pts: [[-22, -110], [-104, -176], [-168, -225]], at: 0.14 },
    { pts: [[18, -210], [108, -282], [176, -342]], at: 0.28 },
    { pts: [[30, 108], [116, 178], [186, 226]], at: 0.22 },
    { pts: [[-24, 215], [-118, 286], [-192, 344]], at: 0.32 },
  ];

  const strokePolyline = (pts, frac) => {
    const f = clamp(frac);
    if (f <= 0.01) return;
    let total = 0;
    const lens = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens.push(l);
      total += l;
    }
    let rem = total * f;
    ctx.beginPath();
    ctx.moveTo(cx + pts[0][0], cy + pts[0][1]);
    for (let i = 0; i < lens.length && rem > 0; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const l = lens[i];
      if (rem >= l) {
        ctx.lineTo(cx + b[0], cy + b[1]);
        rem -= l;
      } else {
        const u = rem / Math.max(1e-5, l);
        ctx.lineTo(cx + lerp(a[0], b[0], u), cy + lerp(a[1], b[1], u));
        rem = 0;
      }
    }
    ctx.stroke();
  };

  // Primary fissures radiating across dark Ink background (Paper + Signal crisp flat strokes)
  ctx.save();
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
  const rGrow = easeOutExpo(p1);
  rays.forEach((pts, idx) => {
    const reach = clamp(rGrow * (idx < 4 ? 1.05 : 0.92) + p2 * 0.15);
    // Bold bright Paper core fracture
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = idx < 4 ? lerp(3.5, 6.5, p2) : lerp(2.5, 4.5, p2);
    ctx.globalAlpha = lerp(0.88, 0.96, p2);
    strokePolyline(pts, reach);
    // Razor thin Signal accent edge on primary rays
    if (idx % 2 === 0 && p2 > 0.05) {
      ctx.strokeStyle = P.signal;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.72 * p2;
      strokePolyline(pts.map(([px, py]) => [px + 3, py - 3]), reach * 0.85);
    }
  });

  // Secondary branching spiderweb cracks bursting on "all five"
  if (p2 > 0.01) {
    branches.forEach((br) => {
      const bp = clamp((p2 - br.at * 0.55) / 0.55);
      if (bp <= 0.01) return;
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.78;
      strokePolyline(br.pts, easeOutExpo(bp));
    });
  }
  ctx.restore();

  // Sharp dark Ink fissure cutting directly across the Signal ALL FIVE slab so crack clearly cuts the box!
  if (boxRect) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(boxRect.x - 10, boxRect.y - 10, boxRect.w + 20, boxRect.h + 20);
    ctx.clip();
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = lerp(4.5, 8.5, p2);
    rays.slice(0, 6).forEach((pts) => strokePolyline(pts, easeOutExpo(p1 * 1.15)));
    ctx.lineWidth = lerp(2.0, 4.0, p2);
    branches.slice(0, 6).forEach((br) => strokePolyline(br.pts, clamp(p2 * 1.3)));
    ctx.restore();
  }

  // Impact white/paper flash ring right at fracture origin
  if (p1 > 0.02 && p1 < 0.78) {
    const ip = invLerp(0.02, 0.78, p1);
    ctx.save();
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = Math.max(1.5, 7 * (1 - ip));
    ctx.globalAlpha = 1 - ip;
    ctx.beginPath();
    ctx.arc(cx, cy, lerp(16, 148, easeOutExpo(ip)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 14 crisp flat triangular shards flying outward with ballistic gravity on "all five"
  if (p2 > 0.04) {
    const dt = Math.max(0, t - 15.74);
    const fade = 1 - seg(dt, 0.48, 0.92, (u) => u);
    if (fade > 0.02) {
      ctx.save();
      ctx.globalAlpha = fade;
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + ((i * 37) % 13) * 0.08 - 0.3;
        const spd = 280 + ((i * 97) % 260);
        const sx = cx + Math.cos(ang) * spd * dt;
        const sy = cy + Math.sin(ang) * spd * dt + 340 * dt * dt;
        const sz = 10 + (i % 4) * 5;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(dt * (i % 2 === 0 ? 7.2 : -6.4) + i);
        ctx.fillStyle = i % 3 === 0 ? P.signal : (i % 3 === 1 ? P.paper : P.ink);
        ctx.strokeStyle = P.paper;
        ctx.lineWidth = i % 3 === 2 ? 2 : 0;
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.72, sz * 0.65);
        ctx.lineTo(-sz * 0.55, sz * 0.45);
        ctx.closePath();
        ctx.fill();
        if (i % 3 === 2) ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }
}

// Flat editorial researcher portrait card (official university B&W headshot + Ink border + name strip below)
function drawPortraitCard(ctx, img, x, y, size, name, affil, {
  enterP = 1,
  highlight = 0,
  compact = false,
} = {}) {
  const ep = clamp(enterP);
  if (ep <= 0.01) return;
  const footerH = compact ? 36 : 62;
  const totalH = size + footerH;
  const hw = size * 0.5;
  const hh = totalH * 0.5;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.min(1, ep * 3.5);
  const sc = lerp(0.88, 1.0, snapOut(ep));
  ctx.scale(sc, sc);

  // Hard offset editorial shadow (zero blur!)
  ctx.fillStyle = highlight > 0.15 ? P.signal : P.ink;
  ctx.fillRect(-hw + (compact ? 4 : 7), -hh + (compact ? 4 : 7), size, totalH);

  // Card backing
  ctx.fillStyle = P.paper;
  ctx.fillRect(-hw, -hh, size, totalH);

  // Portrait photo clipped inside square upper area
  ctx.save();
  ctx.beginPath();
  ctx.rect(-hw, -hh, size, size);
  ctx.clip();
  if (img && (img.naturalWidth > 0 || img.width > 0)) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const s = Math.max(size / iw, size / ih);
    const dw = iw * s;
    const dh = ih * s;
    ctx.drawImage(img, -dw * 0.5, -hh + (size - dh) * 0.25, dw, dh);
  } else {
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-hw, -hh, size, size);
  }
  ctx.restore();

  // Crisp Ink name strip footer directly below portrait
  ctx.fillStyle = highlight > 0.35 ? P.signal : P.ink;
  ctx.fillRect(-hw, -hh + size, size, footerH);
  const fgName = highlight > 0.35 ? P.ink : P.paper;
  const fgAff = highlight > 0.35 ? P.ink : P.mutedDark;
  if (compact) {
    corridorLabel(ctx, name, 0, -hh + size + footerH * 0.52, '800 17px "Barlow Condensed", sans-serif', fgName, { maxW: size - 8 });
  } else {
    corridorLabel(ctx, name, 0, -hh + size + 22, '800 28px "Barlow Condensed", sans-serif', fgName, { maxW: size - 14 });
    corridorLabel(ctx, affil, 0, -hh + size + 46, '500 13px "Spline Sans Mono", monospace', fgAff, { maxW: size - 14 });
  }

  // Outer crisp frame border
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = compact ? 3 : 4;
  ctx.strokeRect(-hw, -hh, size, totalH);
  // Subtle Signal top corner marker
  if (!compact) {
    ctx.fillStyle = P.signal;
    ctx.fillRect(hw - 20, -hh + 8, 12, 12);
  }
  ctx.restore();
}

// Animated sliding curved cubic-Bezier arrow with arrowhead (traces smoothly 0..1)
function drawCurvedSlideArrow(ctx, p0, p1, p2, p3, progress, {
  color = P.signal,
  lw = 7,
  dashed = false,
  t = 0,
} = {}) {
  const prog = clamp(progress);
  if (prog <= 0.01) return;
  const sample = (u) => {
    const m = 1 - u;
    return [
      m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
      m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
    ];
  };
  const steps = 40;
  const maxS = Math.max(1, Math.floor(steps * prog));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dashed) {
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 90;
  }
  ctx.beginPath();
  for (let i = 0; i <= maxS; i++) {
    const [px, py] = sample((i / steps));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Tapered arrowhead following tangent at current tip!
  const uTip = maxS / steps;
  const uPrev = Math.max(0, uTip - 0.04);
  const tip = sample(uTip);
  const prev = sample(uPrev);
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  ctx.translate(tip[0], tip[1]);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-14, -12);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Flat geometric alarm bell (calm outline or shaking ringing Signal dome + radiating arcs!)
function drawAlarmBell(ctx, x, y, scale = 1, {
  ringing = 0,
  color = P.ink,
  accent = P.signal,
  t = 0,
} = {}) {
  const r = clamp(ringing);
  const shake = r > 0.05 ? Math.sin(t * 58) * 0.24 * r : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Radiating flat soundwave arcs when ringing
  if (r > 0.05) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const ph = (t * 3.4 + i * 0.5) % 1;
        const rr = 38 + ph * 28 * r;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4 * (1 - ph * 0.45);
        ctx.globalAlpha = (1 - ph) * 0.95 * r;
        ctx.beginPath();
        const base = side < 0 ? Math.PI : 0;
        ctx.arc(0, -4, rr, base - 0.62, base + 0.62);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  ctx.rotate(shake);
  // Top twin striker ears (classic alarm clock bell look — instantly recognizable!)
  ctx.fillStyle = r > 0.3 ? accent : color;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 22, -26, 10, side < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, side < 0 ? Math.PI * 1.9 : Math.PI * 0.9);
    ctx.closePath();
    ctx.fill();
  }
  // Bell dome
  ctx.fillStyle = r > 0.3 ? accent : 'rgba(17,17,16,0.08)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-26, 16);
  ctx.lineTo(-22, -4);
  ctx.arc(0, -4, 22, Math.PI, 0, false);
  ctx.lineTo(26, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Base brim & clapper
  ctx.fillStyle = color;
  ctx.fillRect(-30, 14, 60, 7);
  ctx.beginPath();
  ctx.arc(0, 24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Crisp flat padlock glyph for STALLED badge
function drawPadlock(ctx, x, y, s = 1, color = P.ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -6, 8, Math.PI, 0, false);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(-11, -5, 22, 18);
  ctx.fillStyle = P.signal;
  ctx.fillRect(-2.5, 1, 5, 7);
  ctx.restore();
}

bootEngine(async ({ timing: { T, wordCue } }) => {
  const DUR = T.dur;

  // Preload verified official university portraits (assets/evidence/manifest.json)
  const [imgSirois, imgPychyl] = await Promise.all([
    loadScreenshotImage('./assets/evidence/sirois.png'),
    loadScreenshotImage('./assets/evidence/pychyl.png'),
  ]);

  // Locked Whisper-aligned cut boundaries
  const tS02 = 4.22;
  const tS03 = 8.78;
  const tS04 = 13.70;
  const tS05 = 18.44;
  const tS06 = 21.74; // Gives S05 a full 2.24s shot (~2.06s fully settled hold!) right up to "twenty minutes"
  const tS07 = 26.808;
  const tS08 = 28.668;
  const tS09 = 36.288;
  const tS10 = 38.508;
  const tS11 = 43.428;
  const tS12 = 50.448;
  const tS13 = 53.628;
  const tS14 = 57.308;
  const tS15 = 63.768;
  const tS16 = 66.128;
  const tS17 = 68.728;
  const tS18 = 78.048;
  const tS19 = 83.448;

  // Word cues
  const wZero = wordCue('zero', 0);
  const wNotLazy = wordCue('not', 0);
  const wFiveTolls = wordCue('five', 1);
  const wCharges = wordCue('charges', 2);
  const wCouch = wordCue('couch', 2);
  const wBreaking = wordCue('breaking', 3);
  const wAll = wordCue('all', 3);
  const wFive = wordCue('five', 3);
  const wFinish = wordCue('finish', 3);
  const wThreeSec = wordCue('three', 5);
  const wFolders = wordCue('folders', 5);
  const wDistraction = wordCue('distraction', 6);
  const wFuschia = wordCue('Fuschia', 7);
  const wSirois = wordCue('Sirois', 7);
  const wTimothy = wordCue('Timothy', 7);
  const wPychyl = wordCue("Pychyl's", 7);
  const w2013 = wordCue('2013', 7);
  const wFlipped = wordCue('flipped', 8);
  const wLaziness = wordCue('laziness', 8);
  const wUpside = wordCue('upside', 8);
  const wActually = wordCue('actually', 9);
  const wTimeMgmt = wordCue('time-management', 10);
  const wMoodRepair = wordCue('mood-repair', 10);
  const wVague = wordCue('vague', 11);
  const wHard = wordCue('hard', 11);
  const wEgo = wordCue('ego', 11);
  const wMediocre = wordCue('mediocre', 11);
  const wThreat = wordCue('threat', 11);
  const wWalkAway = wordCue('walk', 12);
  const wRelief = wordCue('relief', 13);
  const wGuilt = wordCue('guilt', 13);
  const wStall = wordCue('stall', 14);
  const wCare = wordCue('care', 14);
  const wMost = wordCue('most', 14);
  const wStandards = wordCue('standards', 14);
  const wLouder = wordCue('louder', 14);
  const wAlarm = wordCue('alarm', 14);
  const wStopLazy = wordCue('lazy', 15);
  const wDodging = wordCue('dodging', 16);
  const wTrashDraft = wordCue('ninety-second', 17);
  const wZeroPolish = wordCue('Zero', 18, { occurrence: 1 });
  const wZeroJudge = wordCue('Zero', 18, { occurrence: 2 });
  const wShutsOff = wordCue('shuts', 19);
  const wMomentum = wordCue('momentum', 19);
  const wStarted = wordCue('started', 20);
  const wMissDead = wordCue('miss', 21);
  const wDeadlines = wordCue('deadlines', 21);
  const wWantFinish = wordCue('finish', 21);

  // ---------------- SCENE PAINTERS ----------------

  function paintHookSlam(ctx, t) {
    // 2f anticipation wind-up (-28px) -> brutal slam at 0.24s -> 3f damped ±5px shake
    const [sx, sy] = shakeOffset(t, 0.24, 9, 0.22);
    const [sx2, sy2] = shakeOffset(t, wNotLazy, 5, 0.16);
    ctx.save();
    ctx.translate(sx + sx2, sy + sy2);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S01_HookSlam', dur: DUR, vignette: 0.24 });

    // Barrier slightly left-of-center inside corridor, bold 0% / NOT / LAZY right (matches Board 01 S01!)
    const barX = CX - 56;
    const barTop = 185;
    const barBot = 825;
    const barH = (barBot - barTop) * seg(t, 0.0, 0.16, easeOutExpo);
    ctx.fillStyle = P.signal;
    ctx.fillRect(barX - 16, barBot - barH, 32, barH);
    // Ruler caps 0% / 0
    ctx.fillStyle = P.paper;
    ctx.fillRect(barX - 24, barBot - barH, 48, 4);
    ctx.fillRect(barX - 24, barBot, 48, 4);
    corridorLabel(ctx, '0%', barX + 38, barTop + 10, '600 18px "Spline Sans Mono", monospace', P.signal, { align: 'left', maxW: 60 });
    corridorLabel(ctx, '0', barX + 38, barBot - 2, '600 18px "Spline Sans Mono", monospace', P.mutedDark, { align: 'left', maxW: 40 });

    // 2f anticipation pull-back -> high-speed slam
    const curX = t < 0.08 ? lerp(barX - 150, barX - 178, seg(t, 0.0, 0.08, easeInQuad))
      : t < 0.24 ? lerp(barX - 178, barX - 58, seg(t, 0.08, 0.24, easeOutExpo))
        : barX - 58 - Math.exp(-(t - 0.24) * 10) * Math.sin((t - 0.24) * 32) * 20;

    // Tapered speed lines + bold geometric comic-spike starburst bursting off barrier impact! (Board 01 S01)
    if (t < 1.15) {
      const spA = 1 - seg(t, 0.42, 1.15);
      ctx.save();
      ctx.globalAlpha = spA * 0.92;
      ctx.fillStyle = P.paper;
      // 3 crisp tapered horizontal speed wedges flying left behind cursor
      for (const [syOff, slen, sh] of [[-46, 155, 8], [0, 195, 11], [44, 145, 7]]) {
        ctx.beginPath();
        ctx.moveTo(curX - 24, 520 + syOff - sh * 0.5);
        ctx.lineTo(curX - 24 - slen, 520 + syOff);
        ctx.lineTo(curX - 24, 520 + syOff + sh * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    if (t >= 0.22 && t < 1.25) {
      const ip = seg(t, 0.22, 1.25, easeOutExpo);
      const burstA = Math.max(0, 1 - seg(t, 0.65, 1.25));
      ctx.save();
      ctx.translate(barX - 18, 522);
      ctx.scale(lerp(0.62, 1.08, ip), lerp(0.62, 1.08, ip));
      ctx.globalAlpha = burstA;
      ctx.fillStyle = P.paper;
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const spikes = [
        [-18, -74], [-4, -30], [-62, -48], [-24, -14], [-82, -2],
        [-26, 14], [-66, 46], [-10, 26], [-20, 74], [4, 24], [12, 0], [6, -24],
      ];
      spikes.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawCursorArrow(ctx, curX - 30, 500, 1.38, P.paper, P.ink, -0.45);

    // Monumental stacked right-side type tightly aligned between barTop..barBot (Board 01 S01!)
    const zeroPulse = t >= wZero ? 1 + 0.12 * Math.exp(-(t - wZero) * 8) : 1;
    ctx.save();
    ctx.translate(CX + 112, 344);
    ctx.scale(zeroPulse, zeroPulse);
    corridorLabel(ctx, '0%', 0, 0, '900 176px "Barlow Condensed", sans-serif', P.paper, { maxW: 256 });
    ctx.restore();
    drawKineticWord(ctx, 'NOT', CX + 112, 526, seg(t, wNotLazy - 0.12, wNotLazy + 0.22), {
      size: 146, color: P.paper, fromX: 80, fromY: 0, maxW: 250,
    });
    drawKineticWord(ctx, 'LAZY', CX + 112, 682, seg(t, wNotLazy + 0.04, wNotLazy + 0.36), {
      size: 146, color: P.signal, fromX: 96, fromY: 0, maxW: 250,
    });

    // Bottom crisp status pill flash on "not lazy"
    if (t >= wNotLazy - 0.04) {
      const fp = seg(t, wNotLazy - 0.04, wNotLazy + 0.22, snapOut);
      ctx.fillStyle = P.signal;
      ctx.globalAlpha = fp;
      ctx.fillRect(CX - 165, 858, 330, 38);
      corridorLabel(ctx, 'MONTH 3 OF 3  ·  0%', CX, 878, '600 18px "Spline Sans Mono", monospace', P.ink, { maxW: 306, alpha: fp });
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function paintFiveTolls(ctx, t) {
    drawAtmosphere(ctx, t, { light: false, shotId: 'S02_FiveTolls', dur: DUR, vignette: 0.22 });

    drawKineticWord(ctx, '5 INVISIBLE TOLLS', CX, 198, seg(t, tS02 + 0.02, tS02 + 0.40), {
      size: 94, color: P.paper, fromY: 36, maxW: 520,
    });

    // Horizontal 5-row toll bar rack (matches Board 01 S02 — bold outer rails, clean uncluttered rows!)
    const rackLeft = CX - 160;
    const rackTop = 326;
    const rowStep = 104;
    // Bold vertical spine rails framing the rack (open top/bottom editorial ladder — zero faint box clutter)
    ctx.fillStyle = '#6E6B64';
    ctx.fillRect(rackLeft, rackTop - 26, 8, rowStep * 4 + 98);
    ctx.fillRect(rackLeft + 332, rackTop - 26, 8, rowStep * 4 + 98);
    ctx.fillStyle = '#4A4842';
    ctx.fillRect(rackLeft, rackTop - 26, 340, 6);
    ctx.fillRect(rackLeft, rackTop + rowStep * 4 + 66, 340, 6);

    const barFracs = [0.92, 0.80, 0.72, 0.64, 0.56];
    for (let i = 0; i < 5; i++) {
      const ry = rackTop + i * rowStep + 22;
      const delay = tS02 + 0.14 + i * 0.09; // 90 ms stagger
      const bp = seg(t, delay, delay + 0.34, snapOut);
      const bw = 304 * barFracs[i] * bp;
      const active = i === 0;
      corridorLabel(ctx, `0${i + 1}`, rackLeft - 46, ry, '700 30px "Spline Sans Mono", monospace',
        active ? P.signal : P.mutedDark, { align: 'right', maxW: 60 });
      ctx.fillStyle = P.matte;
      ctx.fillRect(rackLeft + 18, ry - 18, 304, 36);
      ctx.fillStyle = active ? P.signal : '#737068';
      ctx.fillRect(rackLeft + 18, ry - 18, bw, 36);
      if (active) {
        ctx.fillStyle = P.paper;
        ctx.fillRect(rackLeft + 18 + bw - 7, ry - 18, 7, 36);
      }
    }

    // Cursor ramming right end of Gate 01 with ±1.5px tension tremor + 4px Signal impact ticks
    const hitX = rackLeft + 14 + 310 * barFracs[0];
    const hitY = rackTop + 22;
    const tremor = Math.sin(t * 62) * 2.2;
    const pushIn = seg(t, wFiveTolls - 0.5, wFiveTolls + 0.1, snapOut);
    ctx.strokeStyle = P.signal;
    ctx.lineWidth = 4;
    for (let k = -2; k <= 2; k++) {
      const ang = -Math.PI * 0.5 + k * 0.52;
      const pulse = 0.65 + 0.35 * Math.sin(t * 28 + k);
      ctx.beginPath();
      ctx.moveTo(hitX + Math.cos(ang) * 16, hitY + Math.sin(ang) * 16);
      ctx.lineTo(hitX + Math.cos(ang) * (28 + 14 * pulse * pushIn), hitY + Math.sin(ang) * (28 + 14 * pulse * pushIn));
      ctx.stroke();
    }
    drawCursorArrow(ctx, hitX - 4 + tremor, hitY + 4, 1.32, P.paper, P.ink, -0.35);
    corridorLabel(ctx, 'BLOCKED AT GATE 01', CX, 868, '600 20px "Spline Sans Mono", monospace', P.signal, { maxW: 480 });
  }

  function paintChargeToll(ctx, t) {
    const [sx, sy] = shakeOffset(t, wCharges, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, shotId: 'S03_ChargeToll', dur: DUR, vignette: 0.12 });

    // Barrier pillar & pivot on left inside corridor (matching Board 01 S03!)
    const pillarX = CX - 180;
    const pivotY = 478;
    // Arm drops (8f ease-in + 3f bounce cushion!) to strike & launch ticket
    const dropEnd = wCharges - 0.02;
    const dropP = seg(t, dropEnd - 0.26, dropEnd, easeInQuad);
    const bounceP = t >= dropEnd ? impactBounce(seg(t, dropEnd, dropEnd + 0.22, (u) => u)) : 1;
    const armAngle = t < dropEnd ? lerp(-0.88, -0.10, dropP) : lerp(-0.10, 0.0, bounceP);

    ctx.fillStyle = P.ink;
    ctx.fillRect(pillarX - 30, pivotY - 40, 60, 290);
    ctx.fillRect(pillarX - 52, pivotY + 238, 104, 18);
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(pillarX, pivotY, 16, 0, Math.PI * 2); ctx.fill();

    // Striped hazard arm (285px fits comfortably inside corridor!)
    ctx.save();
    ctx.translate(pillarX, pivotY);
    ctx.rotate(armAngle);
    ctx.fillStyle = P.ink;
    ctx.fillRect(-16, -18, 300, 36);
    ctx.fillStyle = P.paper;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(28 + i * 64, -14);
      ctx.lineTo(54 + i * 64, -14);
      ctx.lineTo(36 + i * 64, 14);
      ctx.lineTo(10 + i * 64, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Parabolic dashed launch arc from barrier pivot to notched Signal "-1 TOLL" ticket!
    const tkP = seg(t, wCharges - 0.04, wCharges + 0.42, snapOut);
    const arcPts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      arcPts.push([lerp(pillarX + 20, CX + 135, u), lerp(pivotY - 10, 316, u) - Math.sin(u * Math.PI) * 140]);
    }
    if (tkP > 0.02) {
      ctx.save();
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      const maxI = Math.max(1, Math.floor(tkP * 20));
      for (let i = 0; i <= maxI; i++) (i === 0 ? ctx.moveTo(...arcPts[i]) : ctx.lineTo(...arcPts[i]));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const [tx, ty] = arcPts[maxI];
      drawNotchedTicket(ctx, tx, ty, 178, 72, '−1 TOLL', { fill: P.signal, fg: P.ink, angle: lerp(-0.55, -0.22, tkP) });
    }

    // Cursor falls with t^2 gravity straight onto flat couch -> volume-preserving squash [1.18, 0.84]!
    const fallStart = wCharges + 0.14;
    const fallEnd = wCouch - 0.02;
    const fallP = seg(t, fallStart, fallEnd, easeInQuad);
    const [csx, csy] = impactSquash(t, fallEnd, { ampX: 0.18, squashDur: 0.13, settleDur: 0.24 });
    drawCouch(ctx, CX + 40, 742, 1.32, { fill: P.ink, accent: P.paper, sx: csx, sy: csy });
    const curY = t < fallStart ? 510 : lerp(510, 646, fallP);
    drawCursorArrow(ctx, CX + 22, curY, 1.15, P.paper, P.ink, lerp(-0.32, 0.05, fallP));
    corridorLabel(ctx, 'BACK TO COUCH', CX + 40, 842, '600 20px "Spline Sans Mono", monospace', P.mutedLight);
    ctx.restore();
  }

  function paintBreakFive(ctx, t) {
    // 3 sequential kinetic beat-cards + SHATTERING CRACK EFFECT on "breaking all five" + FULL-BLEED whip slash!
    const [sx, sy] = shakeOffset(t, wBreaking + 0.02, 9, 0.22);
    const [sx2, sy2] = shakeOffset(t, wFive - 0.02, 12, 0.26);
    ctx.save();
    ctx.translate(sx + sx2, sy + sy2);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S04_BreakFive', dur: DUR, vignette: 0.22 });

    const beat2At = 14.92;
    const beat3At = wFinish - 0.30;

    if (t < beat2At) {
      drawKineticWord(ctx, 'IN', CX, 388, seg(t, tS04 + 0.04, tS04 + 0.26), { size: 78, weight: 700, color: P.mutedDark, fromY: -36 });
      drawKineticWord(ctx, '7 MINUTES', CX, 534, seg(t, tS04 + 0.14, tS04 + 0.44), {
        size: 146, color: P.ink, highlight: true, highlightColor: P.signal, highlightFg: P.ink, fromY: 70, maxW: 520,
      });
    } else if (t < beat3At) {
      // Crack timings synchronized directly to "breaking" (15.38) -> "all" (15.78) -> "five" (16.14)!
      const crack1 = seg(t, wBreaking - 0.02, wBreaking + 0.28, (u) => u);
      const crack2 = seg(t, wAll - 0.04, wFive + 0.22, (u) => u);
      const allFiveEnter = seg(t, wBreaking - 0.08, wBreaking + 0.24);

      drawKineticWord(ctx, "WE'RE BREAKING", CX, 420, seg(t, beat2At, beat2At + 0.30), {
        size: 84, color: P.paper, fromX: -120, fromY: 0, maxW: 520,
      });

      // Split the ALL FIVE Signal plate cleanly along a diagonal fracture seam when "all five" hits!
      const boxW = 492;
      const boxH = 166;
      const bx = CX - boxW * 0.5;
      const by = 578 - boxH * 0.5;
      const shear = crack2 * 6.5;
      const tilt = crack2 * 0.017;
      const drawSlab = () => {
        drawKineticWord(ctx, 'ALL FIVE', CX, 578, allFiveEnter, {
          size: 152, color: P.ink, highlight: true, highlightColor: P.signal, highlightFg: P.ink, fromY: 76, maxW: 520,
        });
      };
      if (crack2 > 0.04) {
        // Upper-left fractured half
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(1920, 0); ctx.lineTo(1920, 460);
        ctx.lineTo(CX + 18, 578); ctx.lineTo(CX - 34, 608); ctx.lineTo(0, 690);
        ctx.closePath();
        ctx.clip();
        ctx.translate(CX, 578); ctx.rotate(-tilt); ctx.translate(-CX - shear * 0.65, -578 - shear * 0.55);
        drawSlab();
        ctx.restore();
        // Lower-right fractured half
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 690); ctx.lineTo(CX - 34, 608); ctx.lineTo(CX + 18, 578);
        ctx.lineTo(1920, 460); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080);
        ctx.closePath();
        ctx.clip();
        ctx.translate(CX, 578); ctx.rotate(tilt); ctx.translate(-CX + shear * 0.65, -578 + shear * 0.55);
        drawSlab();
        ctx.restore();
      } else {
        drawSlab();
      }

      // Full-bleed jagged fracture cracks + spiderweb branches + flying geometric shards!
      if (crack1 > 0.01) {
        drawShatterCrack(ctx, CX + 14, 578, crack1, crack2, t, {
          boxRect: { x: bx, y: by, w: boxW, h: boxH },
        });
      }
      // Subtle crisp 2-frame Paper impact flash on "five"
      const flash = t >= wFive - 0.02 && t < wFive + 0.08 ? 0.14 * (1 - invLerp(wFive - 0.02, wFive + 0.08, t)) : 0;
      if (flash > 0.005) {
        ctx.fillStyle = P.paper;
        ctx.globalAlpha = flash;
        ctx.fillRect(0, 0, 1920, 1080);
        ctx.globalAlpha = 1;
      }
    } else {
      // Beat C matches Board 01 S04: FINISH / WHAT YOU / START + FULL-BLEED Signal whip slash!
      drawKineticWord(ctx, 'FINISH', CX, 368, seg(t, beat3At, beat3At + 0.32), { size: 154, color: P.paper, fromY: -50, maxW: 500 });
      drawKineticWord(ctx, 'WHAT YOU', CX, 514, seg(t, beat3At + 0.12, beat3At + 0.42), { size: 122, color: P.paper, fromX: -100, fromY: 0, maxW: 520 });
      drawKineticWord(ctx, 'START', CX, 668, seg(t, beat3At + 0.22, beat3At + 0.56), { size: 150, color: P.paper, fromY: 84, maxW: 500 });
    }

    // Full-bleed edge-to-edge Signal chisel whip slash (x: 0..1920, 3 velocity smear ghosts!)
    const slashP = seg(t, wFinish - 0.04, wFinish + 0.22, (u) => u);
    if (slashP > 0.01) {
      drawWhipSlash(ctx, 0, 622, 1920, 444, slashP, { color: P.signal, lw: 16, fullBleed: true });
    }
    ctx.restore();
  }

  function paintKeycap01(ctx, t) {
    drawAtmosphere(ctx, t, { light: true, shotId: 'S05_Keycap01', dur: DUR, vignette: 0.12 });
    const lt = t - tS05;
    // Keycap depresses 3f down, 5f spring rebound synced -2f to switch click — holds crisp >2.0s!
    const press = lt < 0.09 ? seg(lt, 0.0, 0.09, easeOutExpo) * 0.15
      : lt < 0.20 ? seg(lt, 0.09, 0.20, easeOutExpo)
        : 1 - seg(lt, 0.20, 0.38, springOver);
    // Subtle alive breath pulse so the 2.06s readable hold feels intentional & sharp, never frozen
    const breath = 1 + 0.012 * Math.sin(Math.max(0, lt - 0.38) * 3.8);
    ctx.save();
    ctx.translate(CX, 424);
    ctx.scale(breath, breath);
    drawKeycap01(ctx, 0, 0, 272, press);
    ctx.restore();
    // Match Board 01 S05 crisp editorial hierarchy: sculpted 01 cap -> THE BLANK-PAGE -> THREAT
    drawKineticWord(ctx, 'THE BLANK-PAGE', CX, 668, seg(lt, 0.02, 0.20), {
      size: 76, color: P.burnt, fromY: 22, maxW: 520,
    });
    drawKineticWord(ctx, 'THREAT', CX, 750, seg(lt, 0.05, 0.23), {
      size: 96, color: P.ink, fromY: 22, maxW: 460,
    });
    drawSignalBarRule(ctx, 814, 240, seg(lt, 0.08, 0.36), P.signal, 5);
    corridorLabel(ctx, 'TOLL ONE  ·  OF 05', CX, 850, '700 20px "Spline Sans Mono", monospace', P.mutedLight, { alpha: seg(lt, 0.08, 0.28) });
  }

  function paintBlankDoc(ctx, t) {
    drawAtmosphere(ctx, t, { light: true, shotId: 'S06_BlankDoc', dur: DUR, vignette: 0.12 });

    // Crisp framed Paper window matching Board 01 S06 (500px wide — safe at 1.07x zoom!)
    const wx = CX - 250;
    const wy = 190;
    const ww = 500;
    const wh = 490;
    ctx.fillStyle = P.paper;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, wy, ww, wh);
    // Dark window chrome bar
    ctx.fillStyle = P.ink;
    ctx.fillRect(wx, wy, ww, 56);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? P.signal : P.paper;
      ctx.beginPath(); ctx.arc(wx + 28 + i * 24, wy + 28, 7, 0, Math.PI * 2); ctx.fill();
    }
    corridorLabel(ctx, 'UNTITLED_DRAFT.DOC', CX + 14, wy + 30, '600 18px "Spline Sans Mono", monospace', P.paper, { maxW: 340 });

    // Dominant 84px Spline Sans Mono odometer rolling 00:20:00 -> 00:00:03 right on "twenty" -> "three seconds"!
    const rushP = seg(t, tS06 + 0.08, wThreeSec + 0.10, easeInOutCubic);
    const secs = Math.max(3, Math.round(lerp(1200, 3, rushP)));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const ff = String(Math.floor((t * 30) % 30)).padStart(2, '0');
    const timerTxt = secs <= 3 ? '00:00:03' : `00:${mm}:${secs < 60 ? ss : ff}`;
    corridorLabel(ctx, timerTxt, CX, 396, '700 84px "Spline Sans Mono", monospace', secs <= 300 ? P.burnt : P.ink, { maxW: 460 });
    corridorLabel(ctx, 'WORDS WRITTEN: 0', CX, 474, '600 22px "Spline Sans Mono", monospace', P.mutedLight, { maxW: 420 });

    // Subtle blinking cursor bar beneath readout
    if (Math.floor(t * 2.5) % 2 === 0) {
      ctx.fillStyle = secs <= 300 ? P.signal : P.ink;
      ctx.fillRect(CX - 208, 520, 6, 48);
    }

    // Posterized 12fps ("on twos"!) evenly spaced flat folders with crisp dashed connectors (Board 01 S06!)
    const qT = t12(t);
    const specs = [
      { label: 'SORT_OLD', at: wFolders - 0.85, tx: CX - 172, ty: 718, rot: 0 },
      { label: 'RENAME_2', at: wFolders - 0.72, tx: CX, ty: 718, rot: 0 },
      { label: 'ARCHIVE', at: wFolders - 0.59, tx: CX + 172, ty: 718, rot: 0 },
    ];
    const connP = seg(qT, wFolders - 0.55, wFolders - 0.18, snapOut);
    if (connP > 0.04) {
      ctx.save();
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.globalAlpha = connP;
      ctx.beginPath();
      ctx.moveTo(CX - 172, 718);
      ctx.lineTo(CX + 172, 718);
      ctx.moveTo(CX - 172, 680); ctx.lineTo(CX - 172, 706);
      ctx.moveTo(CX, 680); ctx.lineTo(CX, 706);
      ctx.moveTo(CX + 172, 680); ctx.lineTo(CX + 172, 706);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    specs.forEach((f, idx) => {
      const fp = seg(qT, f.at, f.at + 0.36, snapOut);
      if (fp <= 0.01) return;
      const fx = lerp(CX, f.tx, fp);
      const fy = lerp(590, f.ty, fp) - Math.sin(fp * Math.PI) * 52;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(lerp((idx - 1) * 0.16, f.rot, fp));
      drawFolder(ctx, 0, 0, 126, 76, f.label, { fill: P.ink, tab: P.ink, border: P.ink, fg: P.ink });
      ctx.restore();
    });
  }

  function paintNotDistraction(ctx, t) {
    const [sx, sy] = shakeOffset(t, wDistraction + 0.06, 8, 0.2);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S07_NotDistraction', dur: DUR, vignette: 0.28 });

    drawKineticWord(ctx, 'THAT', CX, 315, seg(t, tS07 + 0.04, tS07 + 0.30), { size: 120, color: P.mutedDark, fromX: -120, fromY: 0 });
    drawKineticWord(ctx, "ISN'T", CX, 464, seg(t, tS07 + 0.32, tS07 + 0.64), { size: 148, color: P.signal, fromX: 130, fromY: 0 });
    drawKineticWord(ctx, 'DISTRACTION.', CX, 636, seg(t, wDistraction - 0.08, wDistraction + 0.24), { size: 112, color: P.paper, fromY: 70, maxW: 520 });

    // Full-bleed Signal whip slash slicing cleanly across DISTRACTION. (keeping THAT / ISN'T crisp!)
    const sp = seg(t, wDistraction + 0.04, wDistraction + 0.28, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 0, 790, 1920, 492, sp, { color: P.signal, lw: 16, fullBleed: true });
    }
    ctx.restore();
  }

  function paintStudyCredit(ctx, t) {
    drawAtmosphere(ctx, t, { light: true, shotId: 'S08_StudyCredit', dur: DUR, vignette: 0.14 });

    const lx = CX - 134;
    const rx = CX + 134;

    // Parallel-to-script timing:
    //   Line 6 (26.52..30.40): "The study is Fuschia Sirois and Timothy Pychyl's, from 2013."
    //   Pause  (30.40..31.26): Sliding curved arrow bridges researchers -> LAZINESS/MOOD REPAIR widget!
    //   Line 7 (31.26..33.48): "They flipped the laziness myth upside down."
    const compactP = seg(t, 32.79, 33.55, easeInOutCubic);

    // Header citation shifts cleanly higher when portraits compact into archival reference strip
    const hdrY = lerp(214, 136, compactP);
    corridorLabel(ctx, 'SIROIS & PYCHYL  ·  2013', CX, hdrY, '600 28px "Spline Sans Mono", monospace', P.ink, { maxW: 500, alpha: seg(t, tS08 + 0.04, tS08 + 0.32) });
    if (compactP < 0.85) {
      corridorLabel(ctx, 'Soc. & Pers. Psych. Compass', CX, hdrY + 38, '500 20px "Commissioner", sans-serif', P.mutedLight, {
        maxW: 480,
        alpha: seg(t, tS08 + 0.10, tS08 + 0.38) * (1 - compactP * 1.15),
      });
    }

    // Dual placeholder brackets before each headshot snaps in (zero blank frame at 26.24!)
    const pSize = lerp(212, 108, compactP);
    const pY = lerp(478, 250, compactP);
    const pLX = lerp(lx, CX - 96, compactP);
    const pRX = lerp(rx, CX + 96, compactP);

    if (compactP < 0.15) {
      ctx.save();
      ctx.strokeStyle = P.ruleLight;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 7]);
      if (t < wFuschia - 0.12) ctx.strokeRect(pLX - 106, pY - 137, 212, 274);
      if (t < wTimothy - 0.18) ctx.strokeRect(pRX - 106, pY - 137, 212, 274);
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Active border highlights synced directly to each researcher's spoken name!
    const siroisHi = (t >= wFuschia - 0.06 && t <= wSirois + 0.32) ? 1.0 : 0.0;
    const pychylHi = (t >= wTimothy - 0.06 && t <= wPychyl + 0.50) ? 1.0 : 0.0;

    // Official University Portraits (Fuschia Sirois — Durham Univ., Timothy Pychyl — Carleton Univ.)
    const siroisEnter = seg(t, tS08 + 0.28, wFuschia + 0.12, snapOut);
    const pychylEnter = seg(t, wTimothy - 0.56, wTimothy + 0.04, snapOut);
    if (siroisEnter > 0.01) {
      drawPortraitCard(ctx, imgSirois, pLX, pY, pSize, 'FUSCHIA SIROIS', 'DURHAM UNIV.', {
        enterP: siroisEnter, highlight: siroisHi, compact: compactP > 0.55,
      });
    }
    if (pychylEnter > 0.01) {
      drawPortraitCard(ctx, imgPychyl, pRX, pY, pSize, 'TIMOTHY PYCHYL', 'CARLETON UNIV.', {
        enterP: pychylEnter, highlight: pychylHi, compact: compactP > 0.55,
      });
    }

    // Crisp "2013" stamp popping between both researchers on "from 2013" (fades as portraits compact)
    const yrP = seg(t, w2013 - 0.08, w2013 + 0.18, snapOut);
    if (yrP > 0.01 && compactP < 0.72) {
      const yrA = yrP * (1 - seg(compactP, 0.2, 0.72, (u) => u));
      ctx.save();
      ctx.globalAlpha = yrA;
      ctx.translate(CX, 718);
      ctx.scale(lerp(1.25, 1.0, yrP), lerp(1.25, 1.0, yrP));
      ctx.fillStyle = P.signal;
      ctx.fillRect(-76, -26, 152, 52);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-76, -26, 152, 52);
      corridorLabel(ctx, 'STUDY · 2013', 0, 2, '700 22px "Spline Sans Mono", monospace', P.ink, { maxW: 138 });
      ctx.restore();
    }

    // Phase B: Sliding curved cubic-Bezier arrow sweeping FROM the researchers down INTO the Laziness -> Mood Repair widget!
    const arrowP = seg(t, 32.87, 33.65, snapOut);
    if (arrowP > 0.01) {
      drawCurvedSlideArrow(
        ctx,
        [CX, 336],
        [CX, 384],
        [lx - 26, 366],
        [lx, 424],
        arrowP,
        { color: P.signal, lw: 7, dashed: false, t },
      );
      // Curved top bridge arrow sweeping right across from LAZINESS -> MOOD REPAIR right on "flipped"!
      const flipArcP = seg(t, wFlipped - 0.06, wLaziness + 0.18, snapOut);
      if (flipArcP > 0.01) {
        drawCurvedSlideArrow(
          ctx,
          [lx + 22, 424],
          [CX - 34, 360],
          [CX + 34, 360],
          [rx - 22, 424],
          flipArcP,
          { color: P.burnt, lw: 6, dashed: false, t },
        );
      }
    }

    // Phase C (Line 7: "They flipped the laziness myth upside down."): Board 01 S08 horizontal flip-card swap!
    const cardRiseP = seg(t, 33.21, 33.75, snapOut);
    if (cardRiseP > 0.01) {
      const cy = lerp(700, 562, cardRiseP);
      const cw = 216;
      const ch = 228;
      const flipP = seg(t, wFlipped + 0.14, wUpside + 0.24, snapOut);

      // Left: Ink LAZINESS card
      ctx.save();
      ctx.globalAlpha = cardRiseP * lerp(1.0, 0.94, flipP);
      ctx.fillStyle = P.ink;
      ctx.fillRect(lx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(lx - cw * 0.5, cy - ch * 0.5, cw, ch);
      corridorLabel(ctx, 'LAZINESS', lx, cy, '900 54px "Barlow Condensed", sans-serif', P.paper, { maxW: cw - 20 });
      ctx.restore();

      // Persistent crisp 3-leaf fanning book-page flip blades bridging LAZINESS -> MOOD REPAIR (Board 01 S08!)
      if (flipP > 0.02) {
        for (let g = 3; g >= 1; g--) {
          const gp = clamp(flipP * (1.0 - (g - 1) * 0.10));
          const gx = lerp(lx + 10, CX + (g - 2) * 18, gp);
          const leafH = ch + (3 - g) * 16;
          const leafW = 34 + (3 - g) * 8;
          ctx.save();
          ctx.globalAlpha = lerp(0.55, 0.92, (4 - g) / 3);
          ctx.fillStyle = g === 1 ? '#5E5B54' : (g === 2 ? '#9C9890' : '#D4CFC4');
          ctx.beginPath();
          // Slight trapezoid tilt conveying sideways page flip without arcs/3D!
          const lean = (g - 1) * 8;
          ctx.moveTo(gx - leafW * 0.5, cy - leafH * 0.5 + lean);
          ctx.lineTo(gx + leafW * 0.5, cy - leafH * 0.5 - lean);
          ctx.lineTo(gx + leafW * 0.5, cy + leafH * 0.5 + lean);
          ctx.lineTo(gx - leafW * 0.5, cy + leafH * 0.5 - lean);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = P.ink;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
        // Right: vivid Signal MOOD REPAIR card
        ctx.save();
        const sX = Math.max(0.10, snapOut(flipP));
        ctx.translate(rx, cy);
        ctx.scale(sX, 1);
        ctx.fillStyle = P.signal;
        ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 4;
        ctx.strokeRect(-cw * 0.5, -ch * 0.5, cw, ch);
        corridorLabel(ctx, 'MOOD', 0, -32, '900 68px "Barlow Condensed", sans-serif', P.paper, { maxW: cw - 16 });
        corridorLabel(ctx, 'REPAIR', 0, 34, '900 68px "Barlow Condensed", sans-serif', P.paper, { maxW: cw - 16 });
        ctx.restore();
      }

      // Solid Ink EMOTION MGMT pill tucked cleanly beneath MOOD REPAIR (Board 01 S08!)
      const calP = seg(t, wUpside - 0.18, wUpside + 0.30, snapOut);
      if (calP > 0.02) {
        ctx.save();
        ctx.globalAlpha = calP;
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, 690); ctx.lineTo(lx, 718); ctx.lineTo(rx, 718); ctx.lineTo(rx, 690);
        ctx.stroke();
        ctx.fillStyle = P.ink;
        ctx.fillRect(rx - cw * 0.5, 730, cw, 52);
        corridorLabel(ctx, 'EMOTION MGMT', rx, 757, '700 22px "Spline Sans Mono", monospace', P.paper, { maxW: cw - 16 });
        corridorLabel(ctx, 'NOT TIME MGMT', lx, 757, '600 18px "Spline Sans Mono", monospace', P.mutedLight, { maxW: cw - 12 });
        drawWhipSlash(ctx, lx - 84, 757, lx + 84, 757, seg(t, wUpside + 0.02, wUpside + 0.32), { color: P.burnt, lw: 5 });
        ctx.restore();
      }
    }
  }

  function paintActuallyHappening(ctx, t) {
    drawAtmosphere(ctx, t, { light: false, shotId: 'S09_ActuallyHappening', dur: DUR, vignette: 0.28 });

    // Immediate opening anchor so frame 0 is NEVER blank!
    drawKineticWord(ctx, "HERE'S WHAT'S", CX, 384, seg(t, tS09 + 0.02, tS09 + 0.28), {
      size: 102, color: P.paper, fromY: -40, maxW: 510,
    });
    const actPop = t >= wActually - 0.04 ? 1 + 0.10 * Math.exp(-(t - wActually) * 7) : 1;
    ctx.save();
    ctx.translate(CX, 526);
    ctx.scale(actPop, actPop);
    drawKineticWord(ctx, 'ACTUALLY', 0, 0, seg(t, wActually - 0.1, wActually + 0.24), {
      size: 132, color: P.ink, highlight: true, highlightColor: P.signal, highlightFg: P.ink, fromY: 70, maxW: 480,
    });
    ctx.restore();
    drawKineticWord(ctx, 'HAPPENING.', CX, 672, seg(t, 37.49, 37.85), {
      size: 112, color: P.paper, fromY: 60, maxW: 500,
    });
  }

  function paintMoodRepair(ctx, t) {
    drawAtmosphere(ctx, t, { light: true, shotId: 'S10_MoodRepair', dur: DUR, vignette: 0.12 });

    // Left: Spinning flat clock dial slashed by Signal bar (matches Board 01 S10!)
    const clkX = CX - 140;
    const clkY = 530;
    const slashP = seg(t, wTimeMgmt + 0.04, wTimeMgmt + 0.34, (u) => u);
    const spinRate = t < wTimeMgmt + 0.08 ? (t - tS10) * 14 : (wTimeMgmt + 0.08 - tS10) * 14;
    drawFlatClock(ctx, clkX, clkY, 92, spinRate, { color: P.ink, accent: P.ink, crossed: slashP });

    // Bold dual orthogonal orange routing traces flowing directly into MOOD REPAIR block (Board 01 S10!)
    const routeP = seg(t, wMoodRepair - 0.65, wMoodRepair + 0.08, snapOut);
    const boxLeft = CX + 34;
    const topPts = [
      [clkX, clkY - 108],
      [clkX, 344],
      [CX - 12, 344],
      [CX - 12, 488],
      [boxLeft, 488],
    ];
    const botPts = [
      [clkX, clkY + 108],
      [clkX, 716],
      [CX - 12, 716],
      [CX - 12, 572],
      [boxLeft, 572],
    ];
    drawFlowTrace(ctx, topPts, routeP, t, { color: P.signal, guide: P.ruleLight, width: 10, arrow: true });
    drawFlowTrace(ctx, botPts, routeP, t, { color: P.signal, guide: P.ruleLight, width: 10, arrow: true });

    // Right: Signal MOOD REPAIR receiver block popping with springOver on arrival!
    const popP = t >= wMoodRepair - 0.08 ? springOver(seg(t, wMoodRepair - 0.08, wMoodRepair + 0.35, (u) => u)) : 0.92;
    ctx.save();
    ctx.translate(boxLeft + 106, 530);
    ctx.scale(lerp(0.92, 1.0, popP), lerp(0.92, 1.0, popP));
    ctx.fillStyle = P.signal;
    ctx.fillRect(-102, -98, 204, 196);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(-102, -98, 204, 196);
    corridorLabel(ctx, 'MOOD', 0, -28, '900 68px "Barlow Condensed", sans-serif', P.paper, { maxW: 184 });
    corridorLabel(ctx, 'REPAIR', 0, 34, '900 68px "Barlow Condensed", sans-serif', P.paper, { maxW: 184 });
    ctx.restore();
    corridorLabel(ctx, 'NOT TIME FAILURE  →  EMOTION BYPASS', CX, 825, '600 18px "Spline Sans Mono", monospace', P.burnt, { maxW: 520 });
  }

  function paintAlarmNeedle(ctx, t) {
    // Needle sweep ratio feeds live wing telemetry waveforms too!
    const sweep =
      t < wVague ? lerp(0.08, 0.14, seg(t, tS11, wVague))
        : t < wHard ? lerp(0.14, 0.44, seg(t, wVague, wHard, springOver))
          : t < wEgo ? lerp(0.44, 0.72, seg(t, wHard, wEgo, springOver))
            : lerp(0.72, 0.96, seg(t, wEgo, wThreat + 0.1, easeOutExpo));

    const [sx, sy] = shakeOffset(t, wThreat, 7, 0.24);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S11_AlarmNeedle', dur: DUR, intensity: sweep, vignette: 0.26 });

    // Roomier flat 180-deg gauge (thick 86px arc band -> generous VAGUE/HARD/EGO legibility! Board 02 S11)
    const gx = CX;
    const gy = 652;
    const rMid = 190;
    const bandW = 86;

    const zones = [
      { label: 'VAGUE', a0: Math.PI, a1: Math.PI * 1.33, fill: P.paper, fg: P.ink, active: t >= wVague },
      { label: 'HARD', a0: Math.PI * 1.33, a1: Math.PI * 1.67, fill: P.paper, fg: P.ink, active: t >= wHard },
      { label: 'EGO', a0: Math.PI * 1.67, a1: Math.PI * 2, fill: P.signal, fg: P.ink, active: t >= wEgo },
    ];
    zones.forEach((z, idx) => {
      const pop = z.active ? 1 + 0.05 * Math.exp(-Math.max(0, t - [wVague, wHard, wEgo][idx]) * 8) : 1;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(pop, pop);
      ctx.lineWidth = bandW;
      ctx.strokeStyle = z.fill;
      ctx.beginPath();
      ctx.arc(0, 0, rMid, z.a0 + 0.025, z.a1 - 0.025);
      ctx.stroke();
      // Zone divider notches
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(z.a0) * (rMid - bandW * 0.54), Math.sin(z.a0) * (rMid - bandW * 0.54));
      ctx.lineTo(Math.cos(z.a0) * (rMid + bandW * 0.54), Math.sin(z.a0) * (rMid + bandW * 0.54));
      ctx.stroke();
      // Rotated label centered cleanly inside thick arc segment
      const am = (z.a0 + z.a1) * 0.5;
      ctx.save();
      ctx.rotate(am + Math.PI * 0.5);
      ctx.font = '900 34px "Barlow Condensed", sans-serif';
      ctx.fillStyle = z.fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(z.label, 0, -rMid + 1);
      ctx.restore();
      ctx.restore();
    });

    // Redline tremor ±2.2° at EGO
    const tremor = t >= wEgo ? Math.sin(t * 58) * 0.038 : 0;
    const ang = Math.PI + (sweep + tremor) * Math.PI;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(ang);
    ctx.fillStyle = P.signalHot;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(rMid + 26, 0);
    ctx.lineTo(-18, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = P.signalHot;
    ctx.beginPath(); ctx.arc(gx, gy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(gx, gy, 9, 0, Math.PI * 2); ctx.fill();

    // Inner-monologue pill sliding up beneath gauge (matches Board 02 S11!)
    const mp = seg(t, wMediocre - 0.65, wMediocre - 0.35, snapOut);
    if (mp > 0.01) {
      const py = lerp(775, 728, mp);
      ctx.save();
      ctx.globalAlpha = mp;
      ctx.fillStyle = P.paper;
      ctx.fillRect(CX - 220, py - 30, 440, 60);
      corridorLabel(ctx, '“What if this is mediocre?”', CX, py + 2, '600 28px "Commissioner", sans-serif', P.ink, { maxW: 410 });
      ctx.restore();
    }
    corridorLabel(ctx, t >= wThreat - 0.08 ? 'EMOTIONAL THREAT DETECTED' : 'THREAT GAUGE',
      CX, 250, '800 54px "Barlow Condensed", sans-serif', t >= wThreat - 0.08 ? P.signal : P.paper, { maxW: 520 });
    ctx.restore();
  }

  function paintFastestPainkiller(ctx, t) {
    drawAtmosphere(ctx, t, { light: true, shotId: 'S12_FastestPainkiller', dur: DUR, vignette: 0.06 });
    const doorP = seg(t, tS12 + 0.02, wWalkAway + 0.28, snapOut);

    // Dramatic flat Signal #F0784A light wedge projecting ALL THE WAY across the right 16:9 wing (x:1265..1920)!
    const doorX = 815;
    const doorW = 152;
    const doorTop = 270;
    const doorBot = 760;
    if (doorP > 0.02) {
      ctx.save();
      ctx.fillStyle = P.signal;
      ctx.beginPath();
      ctx.moveTo(doorX + doorW * 0.45, doorTop);
      ctx.lineTo(1920, lerp(doorTop, 0, doorP));
      ctx.lineTo(1920, lerp(doorBot, 1080, doorP));
      ctx.lineTo(doorX + doorW * 0.45, doorBot);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Crisp Ink floor datum line
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(690, doorBot); ctx.lineTo(860, doorBot);
    ctx.moveTo(920, doorBot); ctx.lineTo(1240, doorBot);
    ctx.stroke();

    // Open dark Ink swinging door frame (matches Board 02 S12!)
    ctx.save();
    ctx.fillStyle = P.paper;
    ctx.fillRect(doorX - doorW * 0.5, doorTop, doorW, doorBot - doorTop);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 10;
    ctx.strokeRect(doorX - doorW * 0.5, doorTop, doorW, doorBot - doorTop);
    // Perspective swung door leaf
    const swing = lerp(1.0, 0.34, doorP);
    ctx.fillStyle = P.ink;
    ctx.beginPath();
    ctx.moveTo(doorX - doorW * 0.5, doorTop);
    ctx.lineTo(doorX - doorW * 0.5 + doorW * swing, doorTop + 34 * doorP);
    ctx.lineTo(doorX - doorW * 0.5 + doorW * swing, doorBot + 42 * doorP);
    ctx.lineTo(doorX - doorW * 0.5, doorBot);
    ctx.closePath();
    ctx.fill();
    // Door panels & knob
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX - doorW * 0.5 + 12, doorTop + 56 * doorP, Math.max(8, doorW * swing - 24), 170);
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.arc(doorX - doorW * 0.5 + doorW * swing - 18, 522, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right inside Signal wedge AND strictly inside Shorts corridor (x: 920..1235)!
    drawKineticWord(ctx, 'FASTEST PAINKILLER:', 1080, 392, seg(t, tS12 + 0.16, tS12 + 0.52), {
      size: 28, weight: 700, family: '"Spline Sans Mono", monospace', color: P.ink, fromX: 40, fromY: 0, maxW: 276,
    });
    drawKineticWord(ctx, 'WALK', 1080, 498, seg(t, wWalkAway - 0.12, wWalkAway + 0.20), {
      size: 132, color: P.ink, fromX: 70, fromY: 0, maxW: 276,
    });
    drawKineticWord(ctx, 'AWAY.', 1080, 622, seg(t, wWalkAway - 0.02, wWalkAway + 0.30), {
      size: 132, color: P.ink, fromX: 80, fromY: 0, maxW: 276,
    });
  }

  function paintSeesawReliefGuilt(ctx, t) {
    // 5f level hold -> RELIEF drops (-13°, 3f cushion) -> 4 chunky Signal GUILT blocks slam at 220ms stagger -> +16.6° torque!
    const reliefP = seg(t, wRelief - 0.14, wRelief + 0.22, (u) => u);
    const reliefTilt = (t >= wRelief - 0.14 ? impactBounce(reliefP) : 0) * -0.23;
    const guiltAt = [wGuilt - 0.26, wGuilt - 0.04, wGuilt + 0.18, wGuilt + 0.40];
    let guiltTilt = 0;
    guiltAt.forEach((gt) => {
      if (t >= gt) guiltTilt += impactBounce(seg(t, gt, gt + 0.18, (u) => u)) * 0.13;
    });
    const beamAng = Math.min(0.29, reliefTilt + guiltTilt); // caps cleanly inside 608px corridor!

    const [sx, sy] = shakeOffset(t, guiltAt[3], 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S13_SeesawReliefGuilt', dur: DUR, vignette: 0.22 });

    ctx.save();
    ctx.translate(CX, 646);
    // Crisp flat Paper fulcrum triangle
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(-58, 134); ctx.lineTo(58, 134); ctx.closePath();
    ctx.fill();
    ctx.fillRect(-156, 134, 312, 14);

    // Beam rotated cleanly around fulcrum
    ctx.save();
    ctx.rotate(beamAng);
    ctx.fillStyle = P.paper;
    ctx.fillRect(-248, -16, 496, 32);
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();

    // Left: PRESENT YOU + chunky RELIEF block (Board 02 S13!)
    corridorLabel(ctx, 'PRESENT YOU', -154, -148, '700 21px "Spline Sans Mono", monospace', P.paper, { maxW: 162 });
    if (t >= wRelief - 0.18) {
      const [rsx, rsy] = impactSquash(t, wRelief + 0.04, { ampX: 0.14, squashDur: 0.09, settleDur: 0.18 });
      const ry = lerp(-240, -16, clamp(reliefP));
      ctx.save();
      ctx.translate(-154, ry);
      ctx.scale(rsx, rsy);
      ctx.fillStyle = P.paper;
      ctx.fillRect(-81, -78, 162, 78);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(-81, -78, 162, 78);
      corridorLabel(ctx, 'RELIEF', 0, -37, '900 40px "Barlow Condensed", sans-serif', P.ink, { maxW: 144 });
      ctx.restore();
    }

    // Right: FUTURE YOU + 4 chunky slamming Signal GUILT blocks (+2, +3, +4 top-heavy stack, corridor-safe!)
    const labels = ['GUILT', '+2', '+3', '+4'];
    guiltAt.forEach((gt, i) => {
      if (t < gt - 0.04) return;
      const gp = seg(t, gt - 0.04, gt + 0.14, easeInQuad);
      const [gsx, gsy] = impactSquash(t, gt + 0.10, { ampX: 0.14, squashDur: 0.08, settleDur: 0.16 });
      const targetY = -16 - (i + 1) * 62;
      const gy = lerp(targetY - 260, targetY, gp);
      ctx.save();
      ctx.translate(136, gy + 58);
      ctx.scale(gsx, gsy);
      ctx.fillStyle = i % 2 === 0 ? P.signal : P.signalHot;
      ctx.fillRect(-74, -58, 148, 58);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(-74, -58, 148, 58);
      corridorLabel(ctx, labels[i], 0, -28, '900 38px "Barlow Condensed", sans-serif', P.ink, { maxW: 132 });
      ctx.restore();
    });
    corridorLabel(ctx, 'FUTURE YOU', 136, 62, '700 21px "Spline Sans Mono", monospace', P.paper, { maxW: 156 });
    ctx.restore();
    ctx.restore();
  }

  function paintSmartPeopleAlarm(ctx, t) {
    // Reverted to side-by-side comparison per user request:
    // SMALL TASK (Low Stakes -> Quiet Bell -> ✓ EASY START)
    //   vs. BIG PROJECT (Care Most -> Standards ↑ -> Ringing Alarm -> ■ STALLED)
    const stallP = seg(t, wStall - 0.10, wStall + 0.24, snapOut);
    const careP = seg(t, wCare - 0.14, wMost + 0.12, snapOut);
    const stdUp = seg(t, wStandards - 0.35, wStandards + 0.24, snapOut);
    const alarmRing = seg(t, wLouder - 0.14, wAlarm + 0.24, easeOutExpo);
    const eqP = seg(t, wStandards - 0.20, wAlarm + 0.18, snapOut);

    // Subtle impact shake on "stalled" / "louder alarm"
    const [sx, sy] = shakeOffset(t, wAlarm - 0.02, 5, 0.20);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: true, shotId: 'S14_SmartPeopleAlarm', dur: DUR, intensity: lerp(0.18, 1.0, alarmRing), vignette: 0.12 });

    // Top crystal-clear takeaway headline matching the spoken sentence literally!
    corridorLabel(ctx, 'SMART PEOPLE STALL', CX, 198, '900 62px "Barlow Condensed", sans-serif', P.ink, {
      maxW: 520, alpha: seg(t, tS14 + 0.02, tS14 + 0.26),
    });
    corridorLabel(ctx, 'ON PROJECTS THEY CARE ABOUT MOST', CX, 248, '600 17px "Spline Sans Mono", monospace', P.burnt, {
      maxW: 520, alpha: seg(t, tS14 + 0.16, tS14 + 0.44),
    });

    const cw = 246;
    const ch = 468;
    const gap = 28;
    const lx = CX - cw * 0.5 - gap * 0.5;
    const rx = CX + cw * 0.5 + gap * 0.5;
    const topY = 292;
    const cy = topY + ch * 0.5;

    // ---- LEFT CARD: SMALL TASK / DON'T CARE (Calm, easy start!) ----
    const leftIn = seg(t, tS14 + 0.08, tS14 + 0.40, snapOut);
    ctx.save();
    ctx.translate(lx, cy + lerp(28, 0, leftIn));
    ctx.globalAlpha = leftIn;
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(-cw * 0.5, -ch * 0.5, cw, ch);

    // Header tag
    ctx.fillStyle = P.ink;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, 44);
    corridorLabel(ctx, "DON'T CARE", 0, -ch * 0.5 + 23, '600 17px "Spline Sans Mono", monospace', P.mutedDark, { maxW: cw - 16 });
    corridorLabel(ctx, 'SMALL TASK', 0, -ch * 0.5 + 86, '800 36px "Barlow Condensed", sans-serif', P.ink, { maxW: cw - 20 });

    // Low Standards bar (clearly tiny 1/4 filled)
    corridorLabel(ctx, 'STANDARDS: LOW', 0, -ch * 0.5 + 138, '600 14px "Spline Sans Mono", monospace', P.mutedLight, { maxW: cw - 20 });
    ctx.fillStyle = P.paper;
    ctx.fillRect(-cw * 0.5 + 24, -ch * 0.5 + 158, cw - 48, 28);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-cw * 0.5 + 24, -ch * 0.5 + 158, cw - 48, 28);
    ctx.fillStyle = P.mutedLight;
    ctx.fillRect(-cw * 0.5 + 28, -ch * 0.5 + 162, (cw - 56) * 0.24, 20);

    // Quiet connector arrow down to calm bell
    ctx.strokeStyle = P.mutedLight;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -ch * 0.5 + 196); ctx.lineTo(0, -ch * 0.5 + 232); ctx.stroke();

    // Quiet geometric bell
    drawAlarmBell(ctx, 0, -ch * 0.5 + 272, 0.88, { ringing: 0, color: P.mutedLight, accent: P.mutedLight, t });
    corridorLabel(ctx, 'QUIET ALARM', 0, -ch * 0.5 + 338, '600 15px "Spline Sans Mono", monospace', P.mutedLight, { maxW: cw - 20 });

    // Bottom status badge: ✓ EASY START (ticks cleanly on "stall"!)
    const startBg = stallP > 0.2 ? P.paper : P.paperShade;
    ctx.fillStyle = startBg;
    ctx.fillRect(-cw * 0.5 + 18, ch * 0.5 - 78, cw - 36, 56);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(-cw * 0.5 + 18, ch * 0.5 - 78, cw - 36, 56);
    corridorLabel(ctx, '✓  EASY START', 0, ch * 0.5 - 49, '800 26px "Barlow Condensed", sans-serif', P.ink, { maxW: cw - 48 });
    ctx.restore();

    // ---- RIGHT CARD: BIG PROJECT / CARE MOST (High standards -> Loud alarm -> STALLED!) ----
    const rightIn = seg(t, tS14 + 0.16, tS14 + 0.48, snapOut);
    const carePop = 1 + 0.045 * Math.exp(-Math.max(0, t - wCare) * 7) * (t >= wCare ? 1 : 0);
    ctx.save();
    ctx.translate(rx, cy + lerp(28, 0, rightIn));
    ctx.scale(carePop, carePop);
    ctx.globalAlpha = rightIn;

    // Hard offset editorial shadow
    ctx.fillStyle = P.ink;
    ctx.fillRect(-cw * 0.5 + 7, -ch * 0.5 + 7, cw, ch);
    ctx.fillStyle = P.white;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(-cw * 0.5, -ch * 0.5, cw, ch);

    // Header tag flips vivid Signal on "care about most"!
    ctx.fillStyle = careP > 0.15 ? P.signal : P.ink;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, 44);
    corridorLabel(ctx, '★ CARE MOST', 0, -ch * 0.5 + 23, '700 18px "Spline Sans Mono", monospace', careP > 0.15 ? P.ink : P.paper, { maxW: cw - 16 });
    corridorLabel(ctx, 'BIG PROJECT', 0, -ch * 0.5 + 86, '900 38px "Barlow Condensed", sans-serif', P.ink, { maxW: cw - 20 });

    // High Standards stepped bar shooting up to 100% MAX on "higher standards"!
    const stdLevel = lerp(0.56, 1.0, stdUp);
    corridorLabel(ctx, stdUp > 0.35 ? 'STANDARDS: MAX ↑' : 'STANDARDS: HIGH', 0, -ch * 0.5 + 138, '700 14px "Spline Sans Mono", monospace', P.burnt, { maxW: cw - 18 });
    ctx.fillStyle = P.paperShade;
    ctx.fillRect(-cw * 0.5 + 24, -ch * 0.5 + 158, cw - 48, 28);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(-cw * 0.5 + 24, -ch * 0.5 + 158, cw - 48, 28);
    ctx.fillStyle = stdUp > 0.5 ? P.signalHot : P.ink;
    ctx.fillRect(-cw * 0.5 + 28, -ch * 0.5 + 162, (cw - 56) * stdLevel, 20);
    for (let s = 1; s < 5; s++) {
      ctx.fillStyle = P.white;
      ctx.fillRect(-cw * 0.5 + 24 + s * ((cw - 48) / 5), -ch * 0.5 + 158, 3, 28);
    }

    // Bold downward causal arrow linking STANDARDS directly into ringing ALARM BELL!
    ctx.strokeStyle = stdUp > 0.2 ? P.burnt : P.ink;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -ch * 0.5 + 194); ctx.lineTo(0, -ch * 0.5 + 230); ctx.stroke();
    ctx.fillStyle = stdUp > 0.2 ? P.burnt : P.ink;
    ctx.beginPath();
    ctx.moveTo(-9, -ch * 0.5 + 220); ctx.lineTo(9, -ch * 0.5 + 220); ctx.lineTo(0, -ch * 0.5 + 236);
    ctx.closePath();
    ctx.fill();

    // Shaking ringing flat geometric ALARM BELL on "louder alarm"!
    drawAlarmBell(ctx, 0, -ch * 0.5 + 272, lerp(0.92, 1.06, alarmRing), {
      ringing: Math.max(0.18, alarmRing),
      color: P.ink,
      accent: P.signal,
      t,
    });
    corridorLabel(ctx, alarmRing > 0.35 ? 'LOUDER ALARM!' : 'ALARM RISING', 0, -ch * 0.5 + 338, '700 16px "Spline Sans Mono", monospace', P.burnt, { maxW: cw - 18 });

    // Bottom status badge: solid Signal ■ STALLED with crisp padlock slamming shut on "stall"!
    const stampScale = t >= wStall - 0.10 ? lerp(1.30, 1.0, stallP) : 0.96;
    ctx.save();
    ctx.translate(0, ch * 0.5 - 50);
    ctx.scale(stampScale, stampScale);
    ctx.fillStyle = stallP > 0.15 ? P.signal : P.ink;
    ctx.fillRect(-cw * 0.5 + 18, -28, cw - 36, 56);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-cw * 0.5 + 18, -28, cw - 36, 56);
    drawPadlock(ctx, -56, 2, 0.85, stallP > 0.15 ? P.ink : P.paper);
    corridorLabel(ctx, 'STALLED', 14, 2, '900 32px "Barlow Condensed", sans-serif', stallP > 0.15 ? P.ink : P.paper, { maxW: 118 });
    ctx.restore();
    ctx.restore();

    // Small crisp VS badge centered between the two comparison cards (with Paper halo ring)
    ctx.save();
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(CX, cy - 18, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(CX, cy - 18, 18, 0, Math.PI * 2); ctx.fill();
    corridorLabel(ctx, 'VS', CX, cy - 16, '800 17px "Barlow Condensed", sans-serif', P.paper, { maxW: 32 });
    ctx.restore();

    // Bottom crystal-clear summary equation pill locking on "higher standards, louder alarm"!
    if (eqP > 0.02) {
      ctx.save();
      ctx.globalAlpha = eqP;
      ctx.translate(CX, 822 + lerp(16, 0, eqP));
      ctx.fillStyle = P.ink;
      ctx.fillRect(-256, -28, 512, 56);
      corridorLabel(ctx, 'HIGHER STANDARDS', -116, 2, '700 20px "Spline Sans Mono", monospace', P.paper, { maxW: 214 });
      corridorLabel(ctx, '→', 12, 2, '700 24px "Spline Sans Mono", monospace', P.signal, { maxW: 32 });
      corridorLabel(ctx, 'LOUDER ALARM', 136, 2, '700 20px "Spline Sans Mono", monospace', P.signal, { maxW: 210 });
      ctx.restore();
    }
    ctx.restore();
  }

  function paintStopAsking(ctx, t) {
    const [sx, sy] = shakeOffset(t, wStopLazy + 0.04, 6, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S15_StopAsking', dur: DUR, vignette: 0.26 });

    corridorLabel(ctx, 'STOP ASKING:', CX, 386, '600 32px "Spline Sans Mono", monospace', P.mutedDark, { alpha: seg(t, tS15 + 0.02, tS15 + 0.28) });
    drawKineticWord(ctx, 'HOW DO I STOP', CX, 504, seg(t, tS15 + 0.14, 65.08), { size: 106, color: P.paper, fromX: -90, fromY: 0, maxW: 510 });
    drawKineticWord(ctx, 'BEING LAZY?', CX, 622, seg(t, 64.98, wStopLazy + 0.14), { size: 112, color: P.paper, fromX: 90, fromY: 0, maxW: 500 });

    // Full-bleed -14° Signal whip slash across BOTH wings (x: 0..1920, 3 smear ghosts!)
    const sp = seg(t, wStopLazy + 0.02, wStopLazy + 0.24, (u) => u);
    if (sp > 0.01) {
      drawWhipSlash(ctx, 180, 680, 1740, 392, sp, { color: P.signal, lw: 16, fullBleed: true });
    }
    ctx.restore();
  }

  function paintStartAsking(ctx, t) {
    const feelP = seg(t, 67.18, 67.68, snapOut);
    drawAtmosphere(ctx, t, { light: true, shotId: 'S16_StartAsking', dur: DUR, extra: { snap: feelP }, vignette: 0.10 });

    corridorLabel(ctx, 'START ASKING:', CX, 376, '600 32px "Spline Sans Mono", monospace', P.burnt, { alpha: seg(t, tS16 + 0.02, tS16 + 0.26) });
    // Tighter half-height lower orange marker band behind "WHAT FEELING" (Board 02 S16!)
    drawKineticWord(ctx, 'WHAT FEELING', CX, 504, seg(t, tS16 + 0.18, 67.61), {
      size: 106, color: P.ink, highlight: true, highlightColor: P.signal, highlightHalf: true,
      fromY: 42, maxW: 520, padXOverride: 16,
    });
    drawKineticWord(ctx, 'AM I DODGING?', CX, 636, seg(t, wDodging - 0.28, wDodging + 0.14), {
      size: 106, color: P.ink, fromX: 90, fromY: 0, maxW: 520,
    });
  }

  function paintTrashDraftTool(ctx, t) {
    // CRITICAL POLARITY FIX: Dark Ink drafting surround + centered Paper scratchpad card (520x660)!
    // Breaks the 3-shot Paper streak (S16 -> S17 -> S18) in BOTH 16:9 and 9:16!
    const [sx, sy] = shakeOffset(t, wZeroPolish, 5, 0.16);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, { light: false, shotId: 'S17_TrashDraftTool', dur: DUR, vignette: 0.22 });

    // Reverse-framing match cut: S16 full Paper canvas shrinks inward (10f snapOut) into 520x660 card!
    const shrinkP = seg(t, tS17, tS17 + 0.34, snapOut);
    const cw = lerp(1920, 520, shrinkP);
    const ch = lerp(1080, 680, shrinkP);
    const cx0 = CX - cw * 0.5;
    const cy0 = 510 - ch * 0.5;

    ctx.fillStyle = P.paper;
    ctx.fillRect(cx0, cy0, cw, ch);
    ctx.strokeStyle = P.ruleLight;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx0, cy0, cw, ch);

    // Clip interior content to card boundary while shrinking
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx0, cy0, cw, ch);
    ctx.clip();

    // Smooth 30fps Signal countdown ring (01:30 -> 00:56)
    const rx = CX;
    const ry = 326;
    const rr = 104;
    const timerP = seg(t, tS17 + 0.2, 77.93, (u) => u);
    const secsLeft = Math.max(56, Math.round(lerp(90, 56, timerP)));
    const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0');
    const ss = String(secsLeft % 60).padStart(2, '0');
    ctx.strokeStyle = P.paperShade;
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = P.signal;
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(rx, ry, rr, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * (secsLeft / 90)); ctx.stroke();
    corridorLabel(ctx, `${mm}:${ss}`, rx, ry + 4, '700 50px "Spline Sans Mono", monospace', P.ink, { maxW: 165 });

    // Posterized 12 fps raw jagged charcoal Ink scribbles ("on twos" tactile contrast!)
    const scribP = seg(t, tS17 + 0.85, 75.93, (u) => u);
    drawScribbleBlock(ctx, CX - 216, 488, 432, 210, {
      t: t12(t), lines: 5, progress: Math.max(0.18, scribP), smoothAmt: 0, color: P.ink, lw: 6,
    });

    // Tilted -9° Signal ZERO POLISH rubber stamp slamming onto card!
    if (t >= wZeroPolish - 0.1) {
      const zp = seg(t, wZeroPolish - 0.1, wZeroPolish + 0.16, snapOut);
      drawRubberStamp(ctx, CX + 72, 685, 'ZERO POLISH', lerp(1.55, 1.0, zp), -0.15, { color: P.burnt, alpha: zp });
    }
    if (t >= wZeroJudge - 0.08) {
      const zp2 = seg(t, wZeroJudge - 0.08, wZeroJudge + 0.16, snapOut);
      drawRubberStamp(ctx, CX - 92, 772, 'ZERO JUDGMENT', lerp(1.45, 0.82, zp2), 0.08, { color: P.ink, alpha: zp2 });
    }
    ctx.restore();
    ctx.restore();
  }

  function paintMomentumTakeover(ctx, t) {
    // Breakout match-cut morph: S17's 520x680 Paper card expands outward (12f snapOut) to flood 1920x1080!
    const expP = seg(t, tS18, tS18 + 0.40, snapOut);
    if (expP < 0.99) {
      drawAtmosphere(ctx, t, { light: false, shotId: 'S17_TrashDraftTool', dur: DUR, vignette: 0.22 });
      const cw = lerp(520, 1920, expP);
      const ch = lerp(680, 1080, expP);
      ctx.fillStyle = P.paper;
      ctx.fillRect(CX - cw * 0.5, 510 - ch * 0.5, cw, ch);
    } else {
      drawAtmosphere(ctx, t, { light: true, shotId: 'S18_MomentumTakeover', dur: DUR, vignette: 0.08 });
    }

    // Scribbles morph cleanly (18f) into 5 sleek 30fps parallel Signal momentum ribbons surging x: 0->1920!
    const ribbonMorph = seg(t, tS18 + 0.06, tS18 + 0.72, easeInOutCubic);
    drawMomentumRibbons(ctx, ribbonMorph, t, { yCenter: 540 });

    // Chunky Ink toggle switch flicking ON -> ALARM OFF (6f springOver!)
    const offP = seg(t, wShutsOff - 0.12, wShutsOff + 0.20, springOver);
    drawAlarmOffPill(ctx, CX - 182, 520, offP);

    // Massive MOMENTUM / TAKES OVER visible right away on breakout, punching crisply on "momentum"!
    const momPunch = t >= wMomentum - 0.10 ? 1 + 0.09 * Math.exp(-Math.max(0, t - wMomentum) * 7) : 1;
    ctx.save();
    ctx.translate(CX + 86, 488);
    ctx.scale(momPunch, momPunch);
    drawKineticWord(ctx, 'MOMENTUM', 0, 0, seg(t, tS18 + 0.26, tS18 + 0.62), {
      size: 108, color: P.ink, fromX: 60, fromY: 0, maxW: 340,
    });
    ctx.restore();
    drawKineticWord(ctx, 'TAKES OVER', CX + 86, 592, seg(t, tS18 + 0.42, tS18 + 0.80), {
      size: 76, color: P.ink, fromX: 70, fromY: 0, maxW: 340,
    });
  }

  function paintHourglassRehook(ctx, t) {
    const unfoldP = seg(t, 86.73, 87.58, snapOut);
    const deadlineHit = t >= wDeadlines - 0.08;
    const [sx, sy] = shakeOffset(t, wDeadlines - 0.04, 6, 0.18);
    ctx.save();
    ctx.translate(sx, sy);
    drawAtmosphere(ctx, t, {
      light: false,
      shotId: 'S19_HourglassRehook',
      dur: DUR,
      vignette: 0.24,
      extra: { deadlineHit, railP: seg(t, 87.03, 90.03, easeInOutCubic) },
    });

    // Phase 1+2: Crisp flat Paper-outlined hourglass (left side during reveal, centered during morph!)
    const pinch = seg(t, tS19 + 0.04, 84.98, easeInOutCubic);
    // 3f -8° anticipation counter-twist -> weighted 180° flip!
    const flipRaw = seg(t, 85.08, 86.63, easeInOutCubic);
    const antic = t >= 84.95 && t < 85.08 ? -0.14 * seg(t, 84.95, 85.08, easeOutExpo) : 0;
    const flip = antic + flipRaw * Math.PI;
    const hgX = lerp(CX, CX - 156, unfoldP);
    const hgY = 490;
    const hgScale = lerp(1.0, 0.82, unfoldP);

    ctx.save();
    ctx.translate(hgX, hgY);
    ctx.scale(hgScale, hgScale);
    ctx.rotate(flip);
    const w = lerp(108, 92, pinch);
    const h = lerp(108, 152, pinch);
    const ctrlX = lerp(w * 1.72, 12, pinch);
    const capCurve = lerp(62, 0, pinch);
    const traceGlass = () => {
      ctx.beginPath();
      ctx.moveTo(-w, -h);
      ctx.quadraticCurveTo(0, -h - capCurve, w, -h);
      ctx.quadraticCurveTo(ctrlX, 0, w, h);
      ctx.quadraticCurveTo(0, h + capCurve, -w, h);
      ctx.quadraticCurveTo(-ctrlX, 0, -w, -h);
      ctx.closePath();
    };
    // Gravity-respecting Paper sand clipped STRICTLY inside rotating glass silhouette!
    if (pinch > 0.35) {
      const sandAmt = clamp((pinch - 0.35) / 0.65);
      const drain = seg(t, 84.43, 86.63, (u) => u);
      ctx.save();
      traceGlass();
      ctx.clip();
      ctx.rotate(-flip);
      ctx.fillStyle = P.paper;
      ctx.globalAlpha = sandAmt;
      const streamY = (t * 3.0) % 1;
      ctx.fillRect(-4, streamY * 110 - 6, 8, 22);
      const bH = lerp(18, 62, drain);
      ctx.fillRect(-130, 148 - bH, 260, bH + 120);
      ctx.restore();
    }
    ctx.strokeStyle = P.paper;
    ctx.lineWidth = 12;
    traceGlass();
    ctx.stroke();
    ctx.fillStyle = P.paper;
    if (pinch > 0.5) {
      ctx.fillRect(-w - 14, -h - 14, (w + 14) * 2, 16);
      ctx.fillRect(-w - 14, h - 2, (w + 14) * 2, 16);
    }
    ctx.restore();

    // Bolder angled directional flow arrow linking hourglass -> calendar (Board 02 S19!)
    if (unfoldP > 0.25) {
      ctx.save();
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 5.5;
      ctx.globalAlpha = unfoldP;
      ctx.beginPath();
      ctx.moveTo(CX - 58, 490);
      ctx.quadraticCurveTo(CX - 34, 466, CX - 6, 490);
      ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.beginPath();
      ctx.moveTo(CX + 2, 490);
      ctx.lineTo(CX - 22, 474);
      ctx.lineTo(CX - 18, 506);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Phase 3: Physical CGP Grey page-peel flip (07 -> 18) slamming onto Signal 19 DEADLINE MISSED!
    if (unfoldP > 0.05) {
      const flipRate = (t - 86.73) * 4.4;
      const pageNum = Math.min(19, Math.max(7, Math.floor(flipRate) + 7));
      const sheetScale = pageNum >= 19 ? 1.0 : Math.max(0.14, Math.cos((flipRate % 1) * Math.PI * 0.5));
      const calX = CX + 138;
      const calY = 490;
      const cw = 248;
      const ch = 286;

      ctx.save();
      ctx.translate(calX, calY);
      ctx.scale(lerp(0.6, 1.0, unfoldP), lerp(0.6, 1.0, unfoldP));
      ctx.globalAlpha = unfoldP;
      // Binder rings sitting cleanly above header
      ctx.fillStyle = P.signal;
      ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, 62);
      ctx.fillStyle = P.paper;
      ctx.fillRect(-cw * 0.5, -ch * 0.5 + 62, cw, ch - 62);
      ctx.fillStyle = P.ink;
      ctx.fillRect(-72, -ch * 0.5 - 24, 22, 36);
      ctx.fillRect(50, -ch * 0.5 - 24, 22, 36);
      ctx.strokeStyle = P.paper;
      ctx.lineWidth = 3;
      ctx.strokeRect(-72, -ch * 0.5 - 24, 22, 36);
      ctx.strokeRect(50, -ch * 0.5 - 24, 22, 36);

      // Flipping leaf (numeral positioned cleanly above lower rubber stamp!)
      ctx.save();
      ctx.translate(0, -ch * 0.5 + 62);
      ctx.scale(1, sheetScale);
      ctx.fillStyle = P.paperShade;
      ctx.fillRect(-cw * 0.5 + 10, 6, cw - 20, ch - 78);
      ctx.fillStyle = P.paper;
      ctx.fillRect(-cw * 0.5 + 10, 0, cw - 20, ch - 78);
      corridorLabel(ctx, String(pageNum).padStart(2, '0'), 0, 74,
        '900 120px "Barlow Condensed", sans-serif', pageNum >= 19 ? P.burnt : P.ink, { maxW: 196 });
      ctx.restore();

      // Rubber stamp slam tucked neatly BELOW day numeral so "19" stays readable!
      if (deadlineHit && pageNum >= 19) {
        const sp = seg(t, wDeadlines - 0.08, wDeadlines + 0.16, snapOut);
        drawRubberStamp(ctx, 0, 92, 'DEADLINE MISSED', lerp(1.35, 0.62, sp), -0.10, { color: P.burnt, alpha: Math.max(0.95, sp) });
      }
      ctx.restore();
    }

    // Crisp bottom teaser held cleanly >=1.8s through 89.02s
    corridorLabel(
      ctx,
      t >= wWantFinish - 0.6 ? 'NEXT: CH. 02  ·  THE PLANNING ILLUSION' : 'CH. 01 CLEARED  ·  STARTED',
      CX,
      784,
      '600 20px "Spline Sans Mono", monospace',
      t >= wWantFinish - 0.6 ? P.signal : P.paper,
      { maxW: 520, alpha: 1 },
    );
    ctx.restore();
  }

  // ---------------- 19-SHOT TIMELINE ----------------
  const shots = [
    {
      id: 'S01_HookSlam', at: 0, end: tS02, layout: 'close-up', bg: P.ink,
      note: 'Receding perspective hallway wings + cursor anticipation slam against Signal 0% barrier + NOT LAZY.',
      cam: { from: { zoom: 1.07, y: 8 }, to: { zoom: 1.0, y: 0 } },
      draw: ({ t }) => paintHookSlam(ctxOf(), t),
    },
    {
      id: 'S02_FiveTolls', at: tS02, end: tS03, layout: 'establishing', bg: P.ink,
      note: 'Horizontal 5-row toll bar rack 01–05 with 90ms stagger, ramming cursor & millimeter ruler wings.',
      cam: { from: { zoom: 1.07, x: 18 }, to: { zoom: 1.0, x: 0 } },
      draw: ({ t }) => paintFiveTolls(ctxOf(), t),
    },
    {
      id: 'S03_ChargeToll', at: tS03, end: tS04, layout: 'asymmetric', bg: P.paper,
      note: 'Barrier drop launches notched -1 TOLL ticket along parabolic arc; gravity cursor squashes couch.',
      cam: { from: { zoom: 1.0, y: 0 }, to: { zoom: 1.06, y: -10 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS03, tS03 + 0.34, (u) => u);
        if (wp < 1) paintFiveTolls(ctx, t);
        drawCircleMaskReveal(ctx, CX, 540, wp, () => paintChargeToll(ctx, t), { maxR: 1180, ringColor: P.signal, ringW: 16 });
      },
    },
    {
      id: 'S04_BreakFive', at: tS04, end: tS05, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: "In seven minutes, we're breaking all five so you finally finish what you start.",
      note: '3 sequential <=5-word kinetic beats + full-bleed edge-to-edge Signal whip slash across perspective wings.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintBreakFive(ctxOf(), t),
    },
    {
      id: 'S05_Keycap01', at: tS05, end: tS06, layout: 'centered-card', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Toll one: The Blank-Page Threat.',
      note: 'Spoken Toll One title card (3.30s) holding extruded Ink keycap 01 + THE BLANK-PAGE THREAT.',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS05, tS05 + 0.16, (u) => u);
        if (wp < 1) paintBreakFive(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintKeycap01(ctx, t), { barColor: P.signal });
      },
    },
    {
      id: 'S06_BlankDoc', at: tS06, end: tS07, layout: 'editorial', bg: P.paper,
      note: '84px odometer countdown, 1Hz wing stress rings, and posterized 12fps erupting file folders.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.07 } },
      draw: ({ t }) => paintBlankDoc(ctxOf(), t),
    },
    {
      id: 'S07_NotDistraction', at: tS07, end: tS08, layout: 'full-bleed', bg: P.ink,
      captionOwner: 'motion',
      motionText: "That isn't distraction.",
      note: 'Hard polarity slam with full-bleed -24deg Signal whip slash trailing into S08.',
      cam: { from: { zoom: 1.06 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintNotDistraction(ctxOf(), t),
    },
    {
      id: 'S08_StudyCredit', at: tS08, end: tS09, layout: 'timeline', bg: P.paper,
      note: 'Official university portraits of Fuschia Sirois & Timothy Pychyl + sliding curved arrow into LAZINESS->MOOD REPAIR flip parallel to script.',
      cam: { from: { zoom: 1.0, y: -4 }, to: { zoom: 1.04, y: 6 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS08, tS08 + 0.30, (u) => u);
        if (wp < 1) paintNotDistraction(ctx, t);
        drawDiagonalWipe(ctx, wp, () => paintStudyCredit(ctx, t), { accent: P.signal, angle: 420 });
      },
    },
    {
      id: 'S09_ActuallyHappening', at: tS09, end: tS10, layout: 'close-up', bg: P.ink,
      captionOwner: 'motion',
      motionText: "Here's what's actually happening.",
      note: 'Full-width concentric radar shockwaves + ACTUALLY punch box.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.07 } },
      draw: ({ t }) => paintActuallyHappening(ctxOf(), t),
    },
    {
      id: 'S10_MoodRepair', at: tS10, end: tS11, layout: 'network', bg: P.paper,
      note: 'Center iris zoom -> spinning slashed clock + dual lineDashOffset Signal relay arrows + PCB wings.',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.0 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS10, tS10 + 0.24, (u) => u);
        if (wp < 1) paintActuallyHappening(ctx, t);
        drawCircleMaskReveal(ctx, CX - 140, 530, wp, () => paintMoodRepair(ctx, t), { maxR: 1320, ringColor: P.signal, ringW: 14 });
      },
    },
    {
      id: 'S11_AlarmNeedle', at: tS11, end: tS12, layout: 'establishing', bg: P.ink,
      note: 'Enlarged R=192 inside-band VAGUE/HARD/EGO gauge + redline tremor + live wing telemetry waveforms.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintAlarmNeedle(ctxOf(), t),
    },
    {
      id: 'S12_FastestPainkiller', at: tS12, end: tS13, layout: 'split', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'So it grabs the fastest painkiller: walk away.',
      note: 'Color-match cut into dark swinging door projecting Signal light wedge edge-to-edge across right wing.',
      cam: { from: { zoom: 1.0, x: -6 }, to: { zoom: 1.045, x: 4 } },
      draw: ({ t }) => paintFastestPainkiller(ctxOf(), t),
    },
    {
      id: 'S13_SeesawReliefGuilt', at: tS13, end: tS14, layout: 'asymmetric', bg: P.ink,
      note: 'Seesaw dips -14deg on RELIEF then torques hard +19deg under 4 slamming squashed GUILT blocks + protractor wings.',
      cam: { from: { zoom: 1.06 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintSeesawReliefGuilt(ctxOf(), t),
    },
    {
      id: 'S14_SmartPeopleAlarm', at: tS14, end: tS15, layout: 'split', bg: P.paper,
      note: 'Literal side-by-side comparison: SMALL TASK (easy start) vs CARE MOST (standards MAX -> loud ringing alarm bell -> STALLED).',
      cam: { from: { zoom: 1.0, y: 6 }, to: { zoom: 1.045, y: -4 } },
      draw: ({ t }) => paintSmartPeopleAlarm(ctxOf(), t),
    },
    {
      id: 'S15_StopAsking', at: tS15, end: tS16, layout: 'editorial', bg: P.ink,
      captionOwner: 'motion',
      motionText: 'Stop asking, How do I stop being lazy?',
      note: 'Paper->Ink polarity shock + full-bleed -14deg Signal whip slash (x:0..1920).',
      cam: { from: { zoom: 1.05 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintStopAsking(ctxOf(), t),
    },
    {
      id: 'S16_StartAsking', at: tS16, end: tS17, layout: 'full-bleed', bg: P.paper,
      captionOwner: 'motion',
      motionText: 'Start asking, What feeling am I dodging?',
      note: 'Upward shutter wipe into WHAT FEELING chisel highlight + snapping Swiss crosshair wings.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => {
        const ctx = ctxOf();
        const wp = seg(t, tS16, tS16 + 0.22, (u) => u);
        if (wp < 1) paintStopAsking(ctx, t);
        drawPullDownReveal(ctx, wp, () => paintStartAsking(ctx, t), { barColor: P.signal, upward: true });
      },
    },
    {
      id: 'S17_TrashDraftTool', at: tS17, end: tS18, layout: 'centered-card', bg: P.ink,
      note: 'Polarity flip fix: Ink surround + shrinking Paper scratchpad card, 12fps scribbles, ZERO POLISH stamp & scrolling ruler wings.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.05 } },
      draw: ({ t }) => paintTrashDraftTool(ctxOf(), t),
    },
    {
      id: 'S18_MomentumTakeover', at: tS18, end: tS19, layout: 'timeline', bg: P.paper,
      note: 'Full-bleed breakout Paper flood + scribbles morphing into 5 surging Signal ribbons edge-to-edge + ALARM OFF switch.',
      cam: { from: { zoom: 1.04 }, to: { zoom: 1.0 } },
      draw: ({ t }) => paintMomentumTakeover(ctxOf(), t),
    },
    {
      id: 'S19_HourglassRehook', at: tS19, end: DUR, layout: 'mirror', bg: P.ink,
      note: 'Paper hourglass clipped sand -> 180deg flip -> page-peel calendar slamming Signal 19 DEADLINE MISSED + timeline rail wings.',
      cam: { from: { zoom: 1.0 }, to: { zoom: 1.06 } },
      draw: ({ t }) => paintHourglassRehook(ctxOf(), t),
    },
  ];

  // Lightweight ctx holder so scene functions share drawProgressRail without duplicating boilerplate
  let activeCtx = null;
  const ctxOf = () => activeCtx;
  for (const s of shots) {
    const fn = s.draw;
    s.draw = (env) => {
      activeCtx = env.stage.overlayCtx;
      fn(env);
    };
  }

  // Targeted J-cut Type-2 SFX via earshot 1.0.0 (`backend="auto"`) — leading cuts by -2 to -3 frames!
  const cues = [
    { t: 0.21, type: 'boom_soft', gain: 0.72 },
    { t: wNotLazy - 0.06, type: 'slam_stamp', gain: 0.64 },
    { t: tS02 - 0.07, type: 'metal_latch', gain: 0.62 },
    { t: tS02 + 0.12, type: 'tick_clock', gain: 0.50 },
    { t: tS02 + 0.30, type: 'tick_clock', gain: 0.48 },
    { t: tS03 - 0.07, type: 'whoosh_tight', gain: 0.64 },
    { t: wCharges - 0.04, type: 'slam_stamp', gain: 0.62 },
    { t: wCouch - 0.04, type: 'thump_editorial', gain: 0.60 },
    { t: tS04 - 0.04, type: 'sub_drop', gain: 0.70 },
    { t: wBreaking - 0.04, type: 'strike_slash', gain: 0.72 },
    { t: wBreaking + 0.02, type: 'slam_stamp', gain: 0.68 },
    { t: wFive - 0.05, type: 'sub_drop', gain: 0.76 },
    { t: wFive - 0.02, type: 'strike_slash', gain: 0.68 },
    { t: wFinish - 0.06, type: 'strike_slash', gain: 0.68 },
    { t: tS05 - 0.06, type: 'switch_toggle', gain: 0.72 },
    { t: tS05 + 0.10, type: 'type_mech', gain: 0.74 },
    { t: tS06 - 0.04, type: 'paper_slide', gain: 0.62 },
    { t: wFolders - 0.86, type: 'paper_slide', gain: 0.56 },
    { t: wThreeSec - 0.05, type: 'tick_clock', gain: 0.62 },
    { t: tS07 - 0.09, type: 'whoosh_tight', gain: 0.66 },
    { t: wDistraction + 0.02, type: 'strike_slash', gain: 0.70 },
    { t: tS08 - 0.07, type: 'paper_slide', gain: 0.62 },
    { t: wSirois - 0.42, type: 'shutter_snap', gain: 0.62 },
    { t: wTimothy - 0.14, type: 'shutter_snap', gain: 0.62 },
    { t: w2013 - 0.06, type: 'slam_stamp', gain: 0.56 },
    { t: 32.93, type: 'whoosh_tight', gain: 0.60 },
    { t: wFlipped - 0.04, type: 'switch_toggle', gain: 0.64 },
    { t: wUpside - 0.04, type: 'ink_mark', gain: 0.56 },
    { t: tS09 - 0.08, type: 'sub_drop', gain: 0.68 },
    { t: wActually - 0.05, type: 'thump_editorial', gain: 0.64 },
    { t: tS10 - 0.07, type: 'tick_clock', gain: 0.62 },
    { t: wTimeMgmt + 0.02, type: 'strike_slash', gain: 0.58 },
    { t: wMoodRepair - 0.05, type: 'data_ping', gain: 0.60 },
    { t: tS11 - 0.07, type: 'cursor_click', gain: 0.60 },
    { t: wVague - 0.04, type: 'tick_clock', gain: 0.46 },
    { t: wHard - 0.04, type: 'tick_clock', gain: 0.48 },
    { t: wEgo - 0.04, type: 'riser_tension', gain: 0.44 },
    { t: wThreat - 0.05, type: 'heartbeat_sub', gain: 0.66 },
    { t: tS12 - 0.09, type: 'metal_latch', gain: 0.68 },
    { t: wWalkAway - 0.05, type: 'whoosh_tight', gain: 0.62 },
    { t: tS13 - 0.07, type: 'thump_editorial', gain: 0.68 },
    { t: wRelief - 0.05, type: 'cursor_click', gain: 0.54 },
    { t: wGuilt - 0.24, type: 'slam_stamp', gain: 0.60 },
    { t: wGuilt - 0.02, type: 'slam_stamp', gain: 0.60 },
    { t: wGuilt + 0.20, type: 'slam_stamp', gain: 0.60 },
    { t: wGuilt + 0.42, type: 'sub_drop', gain: 0.62 },
    { t: tS14 - 0.07, type: 'switch_toggle', gain: 0.62 },
    { t: wStall - 0.06, type: 'slam_stamp', gain: 0.64 },
    { t: wCare - 0.04, type: 'cursor_click', gain: 0.58 },
    { t: wStandards - 0.04, type: 'riser_short', gain: 0.52 },
    { t: wAlarm - 0.04, type: 'hit_verdict', gain: 0.64 },
    { t: tS15 - 0.09, type: 'sub_drop', gain: 0.68 },
    { t: wStopLazy + 0.01, type: 'strike_slash', gain: 0.68 },
    { t: tS16 - 0.07, type: 'paper_slide', gain: 0.64 },
    { t: wDodging - 0.14, type: 'glass_chime', gain: 0.56 },
    { t: tS17 - 0.07, type: 'bell_soft', gain: 0.64 },
    { t: tS17 + 0.85, type: 'ink_mark', gain: 0.54 },
    { t: wZeroPolish - 0.06, type: 'slam_stamp', gain: 0.64 },
    { t: wZeroJudge - 0.06, type: 'slam_stamp', gain: 0.64 },
    { t: tS18 - 0.07, type: 'switch_toggle', gain: 0.68 },
    { t: wShutsOff - 0.05, type: 'switch_toggle', gain: 0.66 },
    { t: wMomentum - 0.06, type: 'resolve_tone', gain: 0.60 },
    { t: tS19 - 0.07, type: 'whoosh_tight', gain: 0.64 },
    { t: 85.09, type: 'whoosh_tight', gain: 0.56 },
    { t: 86.75, type: 'paper_slide', gain: 0.60 },
    { t: wDeadlines - 0.06, type: 'slam_stamp', gain: 0.72 },
  ];

  // Tightly placed qualityCues inside 1920x1080 active corridor verifying real pixel changes
  const qualityCues = [
    { id: 's01_not_lazy', at: wNotLazy - 0.12, by: wNotLazy + 0.45, bounds: [940, 460, 300, 300] },
    { id: 's02_gates', at: tS02 + 0.08, by: tS02 + 0.72, bounds: [760, 300, 420, 520] },
    { id: 's03_toll_drop', at: wCharges - 0.10, by: wCharges + 0.48, bounds: [760, 220, 440, 280] },
    { id: 's04_crack_break', at: wBreaking - 0.08, by: wFive + 0.25, bounds: [680, 440, 560, 280] },
    { id: 's04_all_five', at: wFinish - 0.10, by: wFinish + 0.42, bounds: [680, 360, 560, 340] },
    { id: 's07_slash', at: wDistraction - 0.08, by: wDistraction + 0.45, bounds: [660, 200, 600, 660] },
    { id: 's08_portraits', at: wFuschia - 0.15, by: wTimothy + 0.35, bounds: [700, 330, 520, 310] },
    { id: 's08_flip', at: 32.88, by: wUpside + 0.35, bounds: [700, 320, 520, 420] },
    { id: 's10_mood_shield', at: wMoodRepair - 0.15, by: wMoodRepair + 0.48, bounds: [940, 410, 280, 240] },
    { id: 's11_threat_peak', at: wThreat - 0.15, by: wThreat + 0.48, bounds: [700, 400, 520, 380] },
    { id: 's12_walk_away', at: wWalkAway - 0.15, by: wWalkAway + 0.48, bounds: [920, 380, 330, 320] },
    { id: 's13_guilt_stack', at: wGuilt - 0.28, by: wGuilt + 0.56, bounds: [960, 300, 290, 380] },
    { id: 's14_stall_alarm', at: wStall - 0.12, by: wAlarm + 0.35, bounds: [700, 290, 520, 490] },
    { id: 's17_zero_polish', at: wZeroPolish - 0.14, by: wZeroPolish + 0.42, bounds: [860, 610, 350, 140] },
    { id: 's18_alarm_off', at: wShutsOff - 0.15, by: wShutsOff + 0.45, bounds: [700, 440, 520, 220] },
    { id: 's19_calendar_flip', at: wDeadlines - 0.14, by: wDeadlines + 0.52, bounds: [940, 320, 320, 340] },
  ];

  return {
    shots,
    cues,
    qualityCues,
    drawCaption: drawCorridorCaption,
  };
});
