// Neubrutalism Engine — Open Entity Registry & Crazy-Event Library
// Thick 4.5px black ink outlines, cel-shading, comic bursts, plus Entities.register(name, fn) extensibility.
import { clamp, lerp, rng, ez, TAU, DEG } from './math.js';
import { PAL, INK_W, FONT, rr, circle, ell, poly, line, brutalChain, comicStarburst } from './draw.js';

const REGISTRY = new Map();

export function registerEntity(name, drawFn) {
  REGISTRY.set(name, drawFn);
}

export function hasEntity(name) {
  return REGISTRY.has(name);
}

export function listEntities() {
  return Array.from(REGISTRY.keys());
}

export function drawEntity(ctx, name, opts = {}, t = 0) {
  const fn = REGISTRY.get(name);
  if (!fn) throw new Error(`Unknown Neubrutalism entity "${name}". Registered: ${listEntities().join(', ')}`);
  fn(ctx, opts, t);
}

// =========================================================================
// 1. METEOR / ASTEROID (electric-yellow & coral comic fire trail, chunky inked rock)
// =========================================================================
registerEntity('meteor', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 500;
  const r = o.r ?? 92;
  const angle = o.angle ?? 122;
  const rad = angle * DEG;
  const seed = o.seed ?? 77;
  const heat = clamp(o.heat ?? 1, 0, 1.5);
  const trailLen = o.trailLen ?? r * 4.8;

  ctx.save();
  ctx.translate(x, y);

  if (trailLen > 10 && heat > 0.05) {
    ctx.save();
    ctx.rotate(rad + Math.PI);
    const rSmk = rng(`nb_smk_${seed}`);
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + (t * 2.0) % 1) % 1;
      const dx = u * trailLen * 1.02;
      const dy = (rSmk() - 0.5) * r * (0.55 + u * 0.85) + Math.sin(t * 9 + i) * 7;
      const sr = r * (0.28 + u * 0.42) * (1 - u * 0.3);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.85;
      circle(ctx, dx, dy, sr, PAL.white, PAL.ink, 3.5);
      ctx.restore();
    }
    const fl = 1 + Math.sin(t * 32) * 0.08;
    poly(ctx, [
      [0, -r * 0.94],
      [trailLen * 0.72 * fl, -r * 0.16],
      [trailLen * fl, 0],
      [trailLen * 0.72 * fl, r * 0.16],
      [0, r * 0.94],
    ], PAL.coral, PAL.ink, INK_W);
    poly(ctx, [
      [0, -r * 0.58],
      [trailLen * 0.55 * fl, 0],
      [0, r * 0.58],
    ], PAL.yellow, PAL.ink, 3);
    ctx.restore();
  }

  const rRock = rng(seed);
  const pts = [];
  const sides = 10;
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    const radJ = r * (0.82 + rRock() * 0.3);
    pts.push([Math.cos(a) * radJ, Math.sin(a) * radJ]);
  }
  ctx.save();
  ctx.rotate((o.spin ?? 0.75) * t);
  poly(ctx, pts, PAL.greyDark, PAL.ink, INK_W);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = PAL.greyMid;
  ctx.fillRect(-r * 1.4, -r * 1.4, r * 1.32, r * 2.8);
  ell(ctx, -r * 0.24, -r * 0.2, r * 0.24, r * 0.17, '#34383D', 0.25, PAL.ink, 3.2);
  ell(ctx, r * 0.3, r * 0.24, r * 0.18, r * 0.13, '#34383D', -0.4, PAL.ink, 3.2);
  ctx.restore();
  poly(ctx, pts, null, PAL.ink, INK_W);
  ctx.restore();

  ctx.restore();
});

// =========================================================================
// 2. GIANT HAND (thick-inked cel-shaded articulated 5-finger giant hand)
// =========================================================================
const HAND_POSES = {
  open: { thumb: 0.12, index: 0.08, middle: 0.06, ring: 0.1, pinky: 0.14 },
  grab: { thumb: 0.8, index: 0.88, middle: 0.9, ring: 0.92, pinky: 0.94 },
  point: { thumb: 0.74, index: 0.02, middle: 0.92, ring: 0.94, pinky: 0.95 },
  slam: { thumb: 0.45, index: 0.48, middle: 0.5, ring: 0.52, pinky: 0.55 },
};

registerEntity('giantHand', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 540;
  const scale = o.scale ?? 1.0;
  const angle = o.angle ?? 180;
  const grip = clamp(o.grip ?? 0, 0, 1);
  const poseSpec = typeof o.pose === 'string' ? (HAND_POSES[o.pose] || HAND_POSES.open) : (o.pose || {});
  const skin = o.skin || PAL.skin;
  const shade = o.shade || PAL.skinShade;
  const sleeve = o.sleeve || PAL.coral;

  const curl = (key) => clamp((poseSpec[key] ?? grip) + (o.fingers?.[key] ?? 0), 0, 1);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * DEG);
  ctx.scale(scale * (o.flip ? -1 : 1), scale);

  // Chunky sleeve
  poly(ctx, [[-72, 42], [-100, 920], [100, 920], [72, 42]], sleeve, PAL.ink, INK_W);
  ctx.fillStyle = PAL.coralShade;
  ctx.fillRect(30, 44, 44, 872);
  rr(ctx, -78, 22, 156, 32, 10);
  ctx.fillStyle = PAL.yellow;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  // Palm
  rr(ctx, -66, -122, 132, 154, 34);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.save();
  rr(ctx, -66, -122, 132, 154, 34);
  ctx.clip();
  ctx.fillStyle = shade;
  ctx.fillRect(24, -122, 46, 154);
  ctx.restore();
  rr(ctx, -66, -122, 132, 154, 34);
  ctx.stroke();

  const drawFinger = (fx, fy, len, w, baseDeg, c) => {
    const a1 = baseDeg * DEG;
    const a2 = (baseDeg + c * 54) * DEG;
    const a3 = (baseDeg + c * 98) * DEG;
    const p0 = [fx, fy];
    const p1 = [p0[0] + Math.sin(a1) * len * 0.42, p0[1] - Math.cos(a1) * len * 0.42];
    const p2 = [p1[0] + Math.sin(a2) * len * 0.34, p1[1] - Math.cos(a2) * len * 0.34];
    const p3 = [p2[0] + Math.sin(a3) * len * 0.26, p2[1] - Math.cos(a3) * len * 0.26];
    brutalChain(ctx, [p0, p1, p2, p3], w, skin, PAL.ink, INK_W);
    line(ctx, [[p1[0] - w * 0.25, p1[1]], [p1[0] + w * 0.25, p1[1]]], PAL.ink, 3);
  };

  drawFinger(48, -110, 108, 24, 10, curl('pinky'));
  drawFinger(18, -118, 128, 26, 3, curl('ring'));
  drawFinger(-16, -122, 140, 28, -2, curl('middle'));
  drawFinger(-48, -114, 126, 27, -8, curl('index'));

  const tc = curl('thumb');
  const t1 = [-56 - Math.cos(tc * 0.8) * 44, -46 - Math.sin(tc * 0.5) * 28];
  const t2 = [t1[0] + Math.sin(tc * 1.4) * 42 - 14, t1[1] - 32 + tc * 26];
  brutalChain(ctx, [[-52, -16], t1, t2], 30, skin, PAL.ink, INK_W);

  ctx.restore();
});

// =========================================================================
// 3. MONSTER / KAIJU (bold comic titan with glowing yellow/cyan eyes & jagged spikes)
// =========================================================================
registerEntity('monster', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 1280;
  const scale = o.scale ?? 1.0;
  const roar = clamp(o.roar ?? 0, 0, 1);
  const bodyCol = o.color || '#2C2F3A';
  const accentCol = o.accent || PAL.coral;
  const eyeCol = o.eyeColor || PAL.yellow;

  const breath = Math.sin(t * 2.6) * 9;
  ctx.save();
  ctx.translate(x, y + breath);
  ctx.scale(scale, scale);

  // Dorsal comic spikes on both sides
  for (let i = 0; i < 4; i++) {
    const sy = -430 + i * 86;
    poly(ctx, [[55, sy], [164 - i * 10, sy - 42], [92, sy + 52]], accentCol, PAL.ink, INK_W);
    poly(ctx, [[-55, sy + 16], [-156 + i * 10, sy - 26], [-88, sy + 56]], accentCol, PAL.ink, INK_W);
  }

  ctx.beginPath();
  ctx.moveTo(-228, 45);
  ctx.bezierCurveTo(-244, -185, -225, -355, -104, -430);
  ctx.lineTo(104, -430);
  ctx.bezierCurveTo(225, -355, 244, -185, 228, 45);
  ctx.closePath();
  ctx.fillStyle = bodyCol;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#1E2028';
  ctx.fillRect(32, -445, 220, 505);
  for (let i = 0; i < 3; i++) {
    const py = -290 + i * 74;
    poly(ctx, [[-110, py], [0, py + 20], [110, py]], null, PAL.ink, 4, false);
  }
  ctx.restore();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  const armWave = Math.sin(t * 3.6) * 16 - roar * 40;
  for (const s of [-1, 1]) {
    const sx = s * 176;
    const sy = -290;
    const ex = s * 288;
    const ey = -195 + armWave * s * 0.35;
    const hx = s * 255;
    const hy = -95 + armWave * 0.8;
    brutalChain(ctx, [[sx, sy], [ex, ey], [hx, hy]], 54, bodyCol, PAL.ink, INK_W);
    circle(ctx, hx, hy, 30, bodyCol, PAL.ink, INK_W);
    for (let c = -1; c <= 1; c++) {
      poly(ctx, [
        [hx + c * 15 - 6, hy + 16],
        [hx + c * 18 - s * 14, hy + 68],
        [hx + c * 15 + 8, hy + 16],
      ], PAL.yellow, PAL.ink, 3.2);
    }
  }

  const hy = -478 - roar * 20;
  poly(ctx, [[-86, hy - 48], [-136, hy - 165], [-34, hy - 74]], accentCol, PAL.ink, INK_W);
  poly(ctx, [[86, hy - 48], [136, hy - 165], [34, hy - 74]], accentCol, PAL.ink, INK_W);

  const jawDrop = roar * 58;
  if (roar > 0.08) {
    poly(ctx, [[-78, hy + 4], [78, hy + 4], [58, hy + 28 + jawDrop], [-58, hy + 28 + jawDrop]], '#111111', PAL.ink, 3.5);
  }
  poly(ctx, [[-86, hy + 12 + jawDrop], [86, hy + 12 + jawDrop], [62, hy + 72 + jawDrop], [-62, hy + 72 + jawDrop]], '#1D1F27', PAL.ink, INK_W);
  if (roar > 0.1) {
    for (let k = -2; k <= 2; k++) {
      const tx = k * 24;
      poly(ctx, [[tx - 8, hy + 14 + jawDrop], [tx, hy - 6 + jawDrop], [tx + 8, hy + 14 + jawDrop]], PAL.white, PAL.ink, 2.5);
    }
  }

  poly(ctx, [[-114, hy + 12], [-96, hy - 88], [0, hy - 110], [96, hy - 88], [114, hy + 12]], bodyCol, PAL.ink, INK_W);
  for (const s of [-1, 1]) {
    poly(ctx, [[s * 24, hy - 22], [s * 78, hy - 40], [s * 72, hy - 8]], eyeCol, PAL.ink, 3.5);
    circle(ctx, s * 50, hy - 24, 5.5, PAL.ink, null);
  }
  if (roar > 0.1) {
    for (let k = -3; k <= 3; k++) {
      const tx = k * 21;
      poly(ctx, [[tx - 8, hy + 10], [tx, hy + 32], [tx + 8, hy + 10]], PAL.white, PAL.ink, 2.5);
    }
  }

  if (roar > 0.22) {
    for (let i = 0; i < 3; i++) {
      const p = ((roar * 2 + i * 0.33) % 1);
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.85;
      circle(ctx, 0, hy + 28, 80 + p * 260, null, PAL.yellow, 6);
      ctx.restore();
    }
  }

  ctx.restore();
});

// =========================================================================
// 4. SHOCKWAVE, COMIC IMPACT STARBURST, PORTAL & DEBRIS
// =========================================================================
registerEntity('shockwave', (ctx, o = {}) => {
  const p = clamp(o.progress ?? 0, 0, 1);
  if (p <= 0 || p >= 1) return;
  const x = o.x ?? 540;
  const y = o.y ?? 1500;
  const maxR = o.maxR ?? 440;
  const r = lerp(28, maxR, ez.out3(p));

  ctx.save();
  ctx.globalAlpha = 1 - p;
  if (p < 0.45) {
    comicStarburst(ctx, x, y - 20, lerp(70, 260, p / 0.45), lerp(30, 110, p / 0.45), 12, PAL.yellow, p * 0.8);
  }
  ell(ctx, x, y, r, r * (o.flatY ?? 0.36), null, 0, o.color || PAL.coral, lerp(14, 3, p));
  ell(ctx, x, y, r * 0.72, r * 0.72 * (o.flatY ?? 0.36), null, 0, PAL.ink, lerp(6, 2, p));
  ctx.restore();
});

registerEntity('debrisBurst', (ctx, o = {}) => {
  const dt = o.dt ?? 0;
  const dur = o.dur ?? 1.2;
  if (dt <= 0 || dt >= dur) return;
  const x = o.x ?? 540;
  const y = o.y ?? 1500;
  const count = o.count ?? 18;
  const r = rng(o.seed ?? 109);
  const g = o.gravity ?? 950;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const ang = lerp(-Math.PI * 0.92, -Math.PI * 0.08, r());
    const spd = 260 + r() * 520;
    const px = x + Math.cos(ang) * spd * dt;
    const py = y + Math.sin(ang) * spd * dt + 0.5 * g * dt * dt;
    const sz = 14 + r() * 20;
    ctx.save();
    ctx.globalAlpha = clamp(1 - dt / dur);
    ctx.translate(px, py);
    ctx.rotate(dt * (r() - 0.5) * 12);
    if (i % 3 === 0) {
      circle(ctx, 0, 0, sz * 0.72, PAL.yellow, PAL.ink, 3.2);
    } else {
      rr(ctx, -sz * 0.5, -sz * 0.4, sz, sz * 0.8, 3);
      ctx.fillStyle = i % 2 ? PAL.cyan : PAL.coral;
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
});

// =========================================================================
// 5. DESIGN-SHEET PROPS (laptop, coffee, headphones, phone)
// =========================================================================
registerEntity('prop', (ctx, o = {}) => {
  const kind = o.kind || 'phone';
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  const s = o.scale ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (kind === 'phone') {
    rr(ctx, -18, -32, 36, 64, 8);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    rr(ctx, -13, -25, 26, 46, 4);
    ctx.fillStyle = o.lit ? PAL.coral : PAL.cyan;
    ctx.fill();
  } else if (kind === 'coffee') {
    poly(ctx, [[-16, -24], [16, -24], [12, 18], [-12, 18]], PAL.white, PAL.ink, 3.5);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(-13, -10, 26, 14);
    rr(ctx, -18, -31, 36, 8, 4);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
  } else if (kind === 'headphones') {
    ctx.beginPath();
    ctx.arc(0, 0, 30, Math.PI, TAU);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 9;
    ctx.stroke();
    rr(ctx, -36, -6, 16, 28, 7);
    ctx.fillStyle = PAL.coral;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    rr(ctx, 20, -6, 16, 28, 7);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
});
