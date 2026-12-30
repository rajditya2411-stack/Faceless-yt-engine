// Minimalism Engine — Open Entity Registry & Crazy-Event Library
// Supports any dynamic story element: Meteor/Asteroid, Giant Hand, Monster/Kaiju, Portal, Debris, Props,
// PLUS Entities.register(name, fn) so future stories can invent anything in 15 lines and stay 100% style-locked.
import { clamp, lerp, rng, ez, TAU, DEG } from './math.js';
import { PAL, FONT, rr, circle, ell, poly, line, inkChain } from './draw.js';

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
  if (!fn) throw new Error(`Unknown Minimalism entity "${name}". Registered: ${listEntities().join(', ')}`);
  fn(ctx, opts, t);
}

// =========================================================================
// 1. METEOR / ASTEROID (flaming atmospheric entry, faceted rock, craters)
// =========================================================================
registerEntity('meteor', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 500;
  const r = o.r ?? 88;
  const angle = o.angle ?? 125; // degrees direction of travel (tail points opposite)
  const rad = angle * DEG;
  const seed = o.seed ?? 42;
  const heat = clamp(o.heat ?? 1, 0, 1.5);
  const trailLen = o.trailLen ?? r * 4.8;

  ctx.save();
  ctx.translate(x, y);

  // Flaming / plasma tail pointing opposite to velocity
  if (trailLen > 10 && heat > 0.05) {
    ctx.save();
    ctx.rotate(rad + Math.PI);
    // Outer soft smoke plumes (deterministic)
    const rSmk = rng(`smk_${seed}`);
    for (let i = 0; i < 9; i++) {
      const u = (i / 9 + (t * 1.8) % 1) % 1;
      const dx = u * trailLen * 1.05;
      const dy = (rSmk() - 0.5) * r * (0.5 + u * 0.9) + Math.sin(t * 7 + i) * 6;
      const sr = r * (0.28 + u * 0.45) * (1 - u * 0.35);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.45;
      circle(ctx, dx, dy, sr, PAL.slateMid, PAL.ink, 1.8);
      ctx.restore();
    }
    // Inner terracotta / amber plasma cone
    const fl = 1 + Math.sin(t * 28) * 0.07;
    poly(ctx, [
      [0, -r * 0.88],
      [trailLen * 0.72 * fl, -r * 0.15],
      [trailLen * fl, 0],
      [trailLen * 0.72 * fl, r * 0.15],
      [0, r * 0.88],
    ], PAL.terra, PAL.ink, 2.5);
    poly(ctx, [
      [0, -r * 0.52],
      [trailLen * 0.52 * fl, 0],
      [0, r * 0.52],
    ], '#E5A35D', null);
    ctx.restore();
  }

  // Faceted rocky asteroid body
  const rRock = rng(seed);
  const pts = [];
  const sides = 10;
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    const radJ = r * (0.82 + rRock() * 0.28);
    pts.push([Math.cos(a) * radJ, Math.sin(a) * radJ]);
  }
  ctx.save();
  ctx.rotate((o.spin ?? 0.6) * t);
  poly(ctx, pts, PAL.slateDark, PAL.ink, 2.8);
  // Flat cel-shade half
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = PAL.slate;
  ctx.fillRect(-r * 1.4, -r * 1.4, r * 1.35, r * 2.8);
  // Craters
  ell(ctx, -r * 0.25, -r * 0.2, r * 0.22, r * 0.16, '#383E44', 0.3, PAL.ink, 1.8);
  ell(ctx, r * 0.3, r * 0.24, r * 0.16, r * 0.12, '#383E44', -0.4, PAL.ink, 1.8);
  ell(ctx, -r * 0.1, r * 0.42, r * 0.14, r * 0.1, '#383E44', 0.1, PAL.ink, 1.8);
  ctx.restore();
  poly(ctx, pts, null, PAL.ink, 2.8);
  ctx.restore();

  ctx.restore();
});

// =========================================================================
// 2. GIANT HAND (articulated forearm + palm + 5 poseable fingers)
// =========================================================================
const HAND_POSES = {
  open: { thumb: 0.15, index: 0.08, middle: 0.06, ring: 0.1, pinky: 0.15 },
  grab: { thumb: 0.78, index: 0.85, middle: 0.88, ring: 0.9, pinky: 0.92 },
  point: { thumb: 0.72, index: 0.02, middle: 0.92, ring: 0.94, pinky: 0.95 },
  slam: { thumb: 0.45, index: 0.48, middle: 0.48, ring: 0.5, pinky: 0.52 },
  pinch: { thumb: 0.65, index: 0.68, middle: 0.18, ring: 0.22, pinky: 0.28 },
};

registerEntity('giantHand', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 540; // wrist/palm center
  const scale = o.scale ?? 1.0;
  const angle = o.angle ?? 180; // 180 = reaching DOWN from sky; 0 = reaching UP
  const grip = clamp(o.grip ?? 0, 0, 1);
  const poseSpec = typeof o.pose === 'string' ? (HAND_POSES[o.pose] || HAND_POSES.open) : (o.pose || {});
  const skin = o.skin || PAL.skin;
  const shade = o.shade || PAL.skinShade;
  const sleeve = o.sleeve || PAL.slateDark;

  const curl = (key) => clamp((poseSpec[key] ?? grip) + (o.fingers?.[key] ?? 0), 0, 1);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * DEG);
  ctx.scale(scale * (o.flip ? -1 : 1), scale);

  // Forearm + minimalist cuff reaching off-screen
  poly(ctx, [[-68, 40], [-95, 920], [95, 920], [68, 40]], sleeve, PAL.ink, 3);
  ctx.fillStyle = PAL.inkSoft;
  ctx.fillRect(28, 42, 42, 875);
  rr(ctx, -74, 24, 148, 28, 8);
  ctx.fillStyle = PAL.bgCard;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Wrist + Palm
  rr(ctx, -64, -120, 128, 152, 34);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cel shade on palm right
  ctx.save();
  rr(ctx, -64, -120, 128, 152, 34);
  ctx.clip();
  ctx.fillStyle = shade;
  ctx.fillRect(24, -120, 44, 152);
  ctx.restore();
  rr(ctx, -64, -120, 128, 152, 34);
  ctx.stroke();

  // Articulated fingers (drawn back to front)
  const drawFinger = (fx, fy, len, w, baseDeg, c) => {
    const a1 = baseDeg * DEG;
    const a2 = (baseDeg + c * 52) * DEG;
    const a3 = (baseDeg + c * 98) * DEG;
    const p0 = [fx, fy];
    const p1 = [p0[0] + Math.sin(a1) * len * 0.42, p0[1] - Math.cos(a1) * len * 0.42];
    const p2 = [p1[0] + Math.sin(a2) * len * 0.34, p1[1] - Math.cos(a2) * len * 0.34];
    const p3 = [p2[0] + Math.sin(a3) * len * 0.26, p2[1] - Math.cos(a3) * len * 0.26];
    inkChain(ctx, [p0, p1, p2, p3], w, skin, PAL.ink, 2.8);
    // Subtle knuckle tick
    line(ctx, [[p1[0] - w * 0.25, p1[1]], [p1[0] + w * 0.25, p1[1]]], PAL.ink, 1.8);
  };

  drawFinger(48, -110, 108, 22, 10, curl('pinky'));
  drawFinger(18, -118, 128, 24, 3, curl('ring'));
  drawFinger(-16, -122, 140, 26, -2, curl('middle'));
  drawFinger(-48, -114, 126, 25, -8, curl('index'));

  // Thumb on side
  const tc = curl('thumb');
  const t1 = [-56 - Math.cos(tc * 0.8) * 44, -46 - Math.sin(tc * 0.5) * 28];
  const t2 = [t1[0] + Math.sin(tc * 1.4) * 42 - 14, t1[1] - 32 + tc * 26];
  inkChain(ctx, [[-52, -16], t1, t2], 28, skin, PAL.ink, 2.8);

  ctx.restore();
});

// =========================================================================
// 3. MONSTER / KAIJU (towering minimalist geometric titan behind skyline)
// =========================================================================
registerEntity('monster', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 1280; // base/waist line
  const scale = o.scale ?? 1.0;
  const roar = clamp(o.roar ?? 0, 0, 1);
  const bodyCol = o.color || PAL.slateDark;
  const accentCol = o.accent || PAL.terra;
  const eyeCol = o.eyeColor || '#E5A35D';

  const breath = Math.sin(t * 2.2) * 8;
  ctx.save();
  ctx.translate(x, y + breath);
  ctx.scale(scale, scale);

  // Dorsal geometric spines (left + right ridge silhouette)
  for (let i = 0; i < 4; i++) {
    const sy = -435 + i * 86;
    poly(ctx, [[55, sy], [162 - i * 10, sy - 42], [92, sy + 50]], accentCol, PAL.ink, 2.8);
    poly(ctx, [[-55, sy + 18], [-152 + i * 10, sy - 24], [-88, sy + 56]], accentCol, PAL.ink, 2.8);
  }

  // Organic-geometric muscular Kaiju torso & armored shoulders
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
  ctx.fillStyle = '#2D3238';
  ctx.fillRect(28, -445, 225, 505);
  // Chest armor plates
  for (let i = 0; i < 3; i++) {
    const py = -290 + i * 74;
    poly(ctx, [[-110, py], [0, py + 18], [110, py]], null, PAL.ink, 2.6, false);
  }
  ctx.restore();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Articulated arms raised higher so claws frame the skyline clearly above pedestrians
  const armWave = Math.sin(t * 3.1) * 14 - roar * 38;
  for (const s of [-1, 1]) {
    const sx = s * 176;
    const sy = -290;
    const ex = s * 288;
    const ey = -195 + armWave * s * 0.35;
    const hx = s * 255;
    const hy = -95 + armWave * 0.8;
    inkChain(ctx, [[sx, sy], [ex, ey], [hx, hy]], 52, bodyCol, PAL.ink, 3);
    circle(ctx, hx, hy, 28, bodyCol, PAL.ink, 2.8);
    for (let c = -1; c <= 1; c++) {
      poly(ctx, [
        [hx + c * 14 - 6, hy + 16],
        [hx + c * 18 - s * 14, hy + 68],
        [hx + c * 14 + 8, hy + 16],
      ], PAL.bgCard, PAL.ink, 2.4);
    }
  }

  // Head & snapping jaw with dark maw & upper/lower fangs
  const hy = -478 - roar * 18;
  poly(ctx, [[-86, hy - 48], [-134, hy - 162], [-34, hy - 74]], accentCol, PAL.ink, 2.8);
  poly(ctx, [[86, hy - 48], [134, hy - 162], [34, hy - 74]], accentCol, PAL.ink, 2.8);

  // Dark inner mouth cavity when jaw opens
  const jawDrop = roar * 56;
  if (roar > 0.08) {
    poly(ctx, [[-76, hy + 4], [76, hy + 4], [58, hy + 26 + jawDrop], [-58, hy + 26 + jawDrop]], '#181B20', PAL.ink, 2.5);
  }

  // Lower jaw
  poly(ctx, [[-84, hy + 12 + jawDrop], [84, hy + 12 + jawDrop], [60, hy + 70 + jawDrop], [-60, hy + 70 + jawDrop]], '#353A40', PAL.ink, 2.8);
  if (roar > 0.1) {
    for (let k = -2; k <= 2; k++) {
      const tx = k * 24;
      poly(ctx, [[tx - 7, hy + 14 + jawDrop], [tx, hy - 4 + jawDrop], [tx + 7, hy + 14 + jawDrop]], PAL.bgCard, PAL.ink, 1.8);
    }
  }

  // Upper skull + brow ridge
  poly(ctx, [[-114, hy + 10], [-96, hy - 88], [0, hy - 112], [96, hy - 88], [114, hy + 10]], bodyCol, PAL.ink, 3);
  for (const s of [-1, 1]) {
    poly(ctx, [[s * 22, hy - 22], [s * 76, hy - 42], [s * 70, hy - 10]], eyeCol, PAL.ink, 2.4);
    circle(ctx, s * 48, hy - 24, 5, PAL.ink);
  }
  if (roar > 0.1) {
    for (let k = -3; k <= 3; k++) {
      const tx = k * 20;
      poly(ctx, [[tx - 7, hy + 10], [tx, hy + 30], [tx + 7, hy + 10]], PAL.bgCard, PAL.ink, 1.8);
    }
  }

  // Roar shockwave rings
  if (roar > 0.25) {
    for (let i = 0; i < 3; i++) {
      const p = ((roar * 2 + i * 0.33) % 1);
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.6;
      circle(ctx, 0, hy + 28, 70 + p * 240, null, PAL.terra, 3);
      ctx.restore();
    }
  }

  ctx.restore();
});

// =========================================================================
// 4. PORTAL / RIFT & SHOCKWAVE & DETERMINISTIC PARTICLES
// =========================================================================
registerEntity('portal', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 650;
  const rx = o.rx ?? 110;
  const ry = o.ry ?? 185;
  const open = clamp(o.open ?? 1, 0, 1.3);
  if (open <= 0.01) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(open, open);
  ell(ctx, 0, 0, rx * 1.18, ry * 1.18, PAL.terraTint, 0, PAL.ink, 2.2);
  ell(ctx, 0, 0, rx, ry, PAL.ink, 0, PAL.terra, 3.5);
  // Rotating Swiss rings inside portal
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(t * (1.2 + i * 0.6) * (i % 2 ? 1 : -1));
    ctx.strokeStyle = i === 0 ? PAL.sage : PAL.bgCard;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([28, 18]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * (0.76 - i * 0.18), ry * (0.76 - i * 0.18), 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
});

registerEntity('shockwave', (ctx, o = {}, t = 0) => {
  const p = clamp(o.progress ?? 0, 0, 1);
  if (p <= 0 || p >= 1) return;
  const x = o.x ?? 540;
  const y = o.y ?? 1500;
  const maxR = o.maxR ?? 420;
  const r = lerp(24, maxR, ez.out3(p));
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.85;
  ell(ctx, x, y, r, r * (o.flatY ?? 0.34), null, 0, o.color || PAL.terra, lerp(9, 1.5, p));
  ell(ctx, x, y, r * 0.68, r * 0.68 * (o.flatY ?? 0.34), null, 0, PAL.ink, lerp(4, 1, p));
  ctx.restore();
});

registerEntity('debrisBurst', (ctx, o = {}, t = 0) => {
  const dt = o.dt ?? 0;
  const dur = o.dur ?? 1.2;
  if (dt <= 0 || dt >= dur) return;
  const x = o.x ?? 540;
  const y = o.y ?? 1500;
  const count = o.count ?? 18;
  const r = rng(o.seed ?? 99);
  const g = o.gravity ?? 920;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const ang = lerp(-Math.PI * 0.92, -Math.PI * 0.08, r());
    const spd = 240 + r() * 480;
    const vx = Math.cos(ang) * spd;
    const vy = Math.sin(ang) * spd;
    const px = x + vx * dt;
    const py = y + vy * dt + 0.5 * g * dt * dt;
    const sz = 10 + r() * 18;
    const alpha = clamp(1 - dt / dur);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, py);
    ctx.rotate(dt * (r() - 0.5) * 10);
    if (i % 3 === 0) {
      circle(ctx, 0, 0, sz * 0.75, PAL.bgWarm, PAL.ink, 2);
    } else {
      rr(ctx, -sz * 0.5, -sz * 0.4, sz, sz * 0.8, 2);
      ctx.fillStyle = i % 2 ? PAL.slateDark : PAL.terra;
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
});

// =========================================================================
// 5. DESIGN-SHEET PROPS (phone, coffee, backpack, headphones, laptop, crate)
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
    rr(ctx, -16, -28, 32, 56, 6);
    ctx.fillStyle = PAL.slateDark;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    rr(ctx, -12, -22, 24, 42, 3);
    ctx.fillStyle = o.lit ? PAL.sageLight : PAL.slateGlass;
    ctx.fill();
  } else if (kind === 'coffee') {
    poly(ctx, [[-14, -22], [14, -22], [10, 14], [-10, 14]], PAL.bgCard, PAL.ink, 2.2);
    ctx.fillStyle = PAL.terraLight;
    ctx.fillRect(-12, -10, 24, 12);
    rr(ctx, -16, -28, 32, 7, 3);
    ctx.fillStyle = PAL.slateDark;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (kind === 'headphones') {
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI, TAU);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 6;
    ctx.stroke();
    rr(ctx, -34, -4, 14, 26, 6);
    ctx.fillStyle = PAL.slateDark;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    rr(ctx, 20, -4, 14, 26, 6);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'backpack') {
    rr(ctx, -28, -36, 56, 66, 14);
    ctx.fillStyle = PAL.slate;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    rr(ctx, -20, -4, 40, 26, 8);
    ctx.fillStyle = PAL.slateDark;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
});
