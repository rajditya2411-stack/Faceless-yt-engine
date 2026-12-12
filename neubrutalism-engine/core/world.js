// Neubrutalism Engine — Chunky Cel-Shaded World Builder
// Thick 4.5px black outlines, bold color blocks, comic streetlights, roads, cars, interiors & reactive damage.
import { clamp, rng, TAU } from './math.js';
import { PAL, INK_W, FONT, rr, circle, ell, poly, line, dotGrid } from './draw.js';
import { withCamera, W, H, STATIC_FRAME_MODE } from './camera.js';
import { drawReferenceCity } from '../../shared/city.js';
export { drawDistrictBuilding, drawStreetProp, cityTheme, DISTRICT } from '../../shared/city.js';

export const HORIZON_Y = 1260;
export const SIDEWALK_Y = 1350;
export const ROAD_TOP = 1435;
export const GROUND_Y = 1525;

const SKY_PRESETS = {
  day: {
    skyTop: '#FFFDF5',
    skyBot: '#F2EFE2',
    far: '#D8DAD8',
    midCyan: PAL.cyan,
    midYellow: PAL.yellow,
    midGrey: '#B8BDC2',
    road: '#3B3F46',
    roadLine: '#FFFDF5',
    curb: '#C6C9C8',
    sidewalk: '#EFECE0',
    tree: PAL.lime,
    treeShade: PAL.limeShade,
    night: false,
    tint: null,
  },
  dusk: {
    skyTop: '#FFAE97',
    skyBot: '#FFE29A',
    far: '#C7A9AD',
    midCyan: '#3AB6C0',
    midYellow: '#F4C93B',
    midGrey: '#9CA0A8',
    road: '#2B2D33',
    roadLine: '#FFFDF5',
    curb: '#AFA9A0',
    sidewalk: '#E5D5CA',
    tree: '#8FE046',
    treeShade: '#6DB82A',
    night: false,
    tint: 'rgba(255, 94, 108, 0.08)',
  },
  night: {
    skyTop: '#14161D',
    skyBot: '#212430',
    far: '#292D3B',
    midCyan: '#147A82',
    midYellow: '#9FB01B',
    midGrey: '#393E4B',
    road: '#16181F',
    roadLine: PAL.yellow,
    curb: '#4E5361',
    sidewalk: '#2E323D',
    tree: '#5DA630',
    treeShade: '#427820',
    night: true,
    tint: null,
  },
  alert: {
    skyTop: '#FF5E6C',
    skyBot: '#FFE066',
    far: '#B85A66',
    midCyan: PAL.cyan,
    midYellow: PAL.yellow,
    midGrey: '#777B82',
    road: '#22242A',
    roadLine: PAL.yellow,
    curb: '#D4B9B4',
    sidewalk: '#F7DCD8',
    tree: PAL.lime,
    treeShade: PAL.limeShade,
    night: false,
    tint: 'rgba(255, 94, 108, 0.14)',
  },
};

function drawBrutalCloud(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Hard shadow offset
  ctx.save();
  ctx.translate(7, 7);
  ctx.beginPath();
  ctx.moveTo(-66, 20);
  ctx.arc(-40, 2, 26, Math.PI * 0.7, Math.PI * 1.9);
  ctx.arc(-4, -12, 34, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(38, 0, 26, Math.PI * 1.15, Math.PI * 0.2);
  ctx.lineTo(58, 20);
  ctx.closePath();
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(-66, 20);
  ctx.arc(-40, 2, 26, Math.PI * 0.7, Math.PI * 1.9);
  ctx.arc(-4, -12, 34, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(38, 0, 26, Math.PI * 1.15, Math.PI * 0.2);
  ctx.lineTo(58, 20);
  ctx.closePath();
  ctx.fillStyle = PAL.white;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawBrutalTree(ctx, x, y, s, atm, sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(sway * 0.035);
  // Planter box curb + Trunk
  rr(ctx, -32, -8, 64, 14, 4);
  ctx.fillStyle = PAL.greyMid; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, -10, -130, 20, 124, 6);
  ctx.fillStyle = '#8F5B3E';
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  // Chunky comic canopy
  circle(ctx, 4, -158 + 5, 58, PAL.ink, null);
  circle(ctx, 0, -158, 58, atm.tree, PAL.ink, INK_W);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -158, 56, 0, TAU);
  ctx.clip();
  circle(ctx, 26, -146, 46, atm.treeShade, null);
  ctx.restore();
  circle(ctx, 0, -158, 58, null, PAL.ink, INK_W);
  ctx.restore();
}

function drawBrutalLamp(ctx, x, y, dir = 1, atm) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Pole with thick black outline
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -350);
  ctx.quadraticCurveTo(0, -396, 52, -396);
  ctx.lineTo(90, -396);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = PAL.greyMid;
  ctx.lineWidth = 9;
  ctx.stroke();

  // Base
  rr(ctx, -14, -30, 28, 30, 6);
  ctx.fillStyle = PAL.greyDark;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  // Lamp head (yellow highlight matching sheet)
  rr(ctx, 56, -412, 54, 26, 10);
  ctx.fillStyle = PAL.greyDark;
  ctx.fill();
  ctx.stroke();
  rr(ctx, 64, -392, 38, 12, 6);
  ctx.fillStyle = PAL.yellow;
  ctx.fill();
  ctx.stroke();

  // Cyan avatar street sign badge (straight from design sheet!)
  rr(ctx, -38, -260, 44, 54, 8);
  ctx.fillStyle = PAL.ink;
  ctx.fill();
  rr(ctx, -43, -265, 44, 54, 8);
  ctx.fillStyle = PAL.cyan;
  ctx.fill();
  ctx.stroke();
  circle(ctx, -21, -244, 8, PAL.white, PAL.ink, 3);
  rr(ctx, -33, -230, 24, 12, 5);
  ctx.fillStyle = PAL.white;
  ctx.fill();
  ctx.stroke();

  if (atm.night) {
    const g = ctx.createRadialGradient(84, -382, 8, 84, -210, 230);
    g.addColorStop(0, 'rgba(232, 255, 42, 0.34)');
    g.addColorStop(1, 'rgba(232, 255, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(64, -380);
    ctx.lineTo(104, -380);
    ctx.lineTo(205, 0);
    ctx.lineTo(-35, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawBrutalBuilding(ctx, b, atm) {
  const { x, y, w, h, style = 'cyan', seed = 1, damage = 0, tilt = 0, sign = null } = b;
  const r = rng(seed);
  ctx.save();
  ctx.translate(x + w * 0.5, y);
  if (tilt) ctx.rotate(tilt);
  ctx.translate(-w * 0.5, -h);

  const fillCol = style === 'yellow' ? atm.midYellow
    : style === 'coral' ? PAL.coral
      : style === 'grey' ? atm.midGrey
        : atm.midCyan;
  const shadeCol = style === 'yellow' ? PAL.yellowShade
    : style === 'coral' ? PAL.coralShade
      : style === 'grey' ? PAL.greyDark
        : PAL.cyanShade;

  // Hard offset shadow block behind building
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(10, 10, w, h);

  // Main tower
  ctx.fillStyle = fillCol;
  ctx.fillRect(0, 0, w, h);

  // Cel shade strip
  ctx.fillStyle = shadeCol;
  ctx.fillRect(w * 0.78, 0, w * 0.22, h);

  // Rooftop stepped turret
  if (r() > 0.3) {
    const pw = w * 0.48;
    const ph = 30 + r() * 26;
    ctx.fillStyle = PAL.greyLight;
    ctx.fillRect(w * 0.16, -ph, pw, ph);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.strokeRect(w * 0.16, -ph, pw, ph);
    if (r() > 0.45) line(ctx, [[w * 0.4, -ph], [w * 0.4, -ph - 44]], PAL.ink, INK_W);
  }

  // Bold comic windows with sills
  const cols = Math.max(2, Math.floor(w / 54));
  const rows = Math.max(3, Math.floor(h / 68));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const wx = 18 + col * ((w * 0.74 - 22) / cols);
      const wy = 24 + row * ((h - 90) / rows);
      const lit = atm.night && r() > 0.45;
      rr(ctx, wx, wy, 26, 36, 4);
      ctx.fillStyle = lit ? PAL.yellow : PAL.white;
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
      line(ctx, [[wx - 3, wy + 38], [wx + 29, wy + 38]], PAL.ink, 3.2);
    }
  }

  // Optional custom signage (comic billboard!)
  if (sign) {
    rr(ctx, 18, 26, w * 0.72, 42, 8);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    rr(ctx, 14, 22, w * 0.72, 42, 8);
    ctx.fillStyle = PAL.yellow;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.font = `900 19px ${FONT.display}`;
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sign, 14 + w * 0.36, 44);
  }

  // Structural crack lines when damaged
  if (damage > 0.05) {
    const cr = rng(`nb_crack_${seed}`);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 4 + damage * 3;
    const count = Math.ceil(damage * 5);
    for (let i = 0; i < count; i++) {
      let cx = w * (0.2 + cr() * 0.6);
      let cy = h * (0.12 + cr() * 0.68);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (cr() - 0.5) * 52;
        cy += 24 + cr() * 32;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }

  // Outer thick black outline + roof cornice ledge
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.strokeRect(0, 0, w, h);
  rr(ctx, -6, -8, w + 12, 12, 4);
  ctx.fillStyle = shadeCol; ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawBrutalCar(ctx, x, y, dir = 1, color = PAL.coral, scale = 1.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);

  ell(ctx, 4, 8, 102, 14, PAL.ink, 0, null);
  poly(ctx, [
    [-96, 0], [-96, -42], [-58, -48], [-38, -86], [42, -86], [68, -48], [100, -40], [100, 0],
  ], color, PAL.ink, INK_W);
  poly(ctx, [[-32, -78], [36, -78], [56, -48], [-50, -48]], PAL.cyan, PAL.ink, 3.5);
  line(ctx, [[0, -78], [0, -48]], PAL.ink, 3.5);
  rr(ctx, 84, -36, 16, 16, 4);
  ctx.fillStyle = PAL.yellow;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (const wx of [-54, 54]) {
    circle(ctx, wx, 2, 24, PAL.ink, PAL.ink, 3);
    circle(ctx, wx, 2, 11, PAL.yellow, PAL.ink, 3);
  }
  ctx.restore();
}

function isWorldStatic(opts) {
  return STATIC_FRAME_MODE || opts?.static === true || globalThis.__STATIC_FRAME_MODE__ === true;
}

function evalCarX(car, t, opts) {
  if (car.x != null) return car.x;
  if (isWorldStatic(opts)) return car.startX ?? 240;
  const spanW = 1780;
  const time = Number.isFinite(+t) ? +t : 0;
  return (((car.startX ?? 0) + time * (car.speed ?? 210) * (car.dir ?? 1)) % spanW + spanW) % spanW - 350;
}

export function drawCityWorld(ctx, cam, t, opts = {}) {
  const atm = SKY_PRESETS[opts.timeOfDay || 'day'] || SKY_PRESETS.day;
  if (opts.artDirection !== 'legacy') {
    return drawReferenceCity(ctx, cam, t, { ...opts, drawCars: c => {
      for (const car of opts.cars || []) drawBrutalCar(c, evalCarX(car, t, opts), car.y ?? 1710, car.dir ?? 1, car.color || PAL.coral, car.scale ?? 1.45);
    } }, 'neubrutalism', withCamera, atm);
  }

  const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGrad.addColorStop(0, atm.skyTop);
  skyGrad.addColorStop(1, atm.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  if (!atm.night && opts.showDots !== false) {
    dotGrid(ctx, 0, 0, W, HORIZON_Y, 56, 'rgba(17,17,17,0.08)', 2.2);
  }

  withCamera(ctx, cam, 0.06, () => {
    if (atm.night) {
      circle(ctx, 845, 295, 52, PAL.yellow, PAL.ink, INK_W);
    } else {
      circle(ctx, 835, 275, 58, PAL.yellow, PAL.ink, INK_W);
    }
    drawBrutalCloud(ctx, ((220 + t * 18) % 1360) - 140, 275, 1.12);
    drawBrutalCloud(ctx, ((780 + t * 11) % 1360) - 140, 395, 0.85);
    if (opts.onSky) opts.onSky(ctx, atm);
  });

  // Far skyline
  withCamera(ctx, cam, 0.22, () => {
    const rFar = rng('nb_far_sky');
    for (let x = -220; x < W + 260; x += 118) {
      const bw = 96 + rFar() * 54;
      const bh = 250 + rFar() * 390;
      ctx.fillStyle = atm.far;
      ctx.fillRect(x, HORIZON_Y - bh + 20, bw, bh);
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, HORIZON_Y - bh + 20, bw, bh);
    }
    if (opts.onFar) opts.onFar(ctx, atm);
  });

  // Midground cel-shaded buildings
  const defaultBuildings = [
    { x: -100, w: 220, h: 680, style: 'grey', seed: 11 },
    { x: 135, w: 230, h: 860, style: 'cyan', seed: 22 },
    { x: 385, w: 205, h: 630, style: 'yellow', seed: 33 },
    { x: 615, w: 240, h: 910, style: 'grey', seed: 44 },
    { x: 875, w: 225, h: 740, style: 'coral', seed: 55 },
  ];
  const buildings = opts.buildings || defaultBuildings;

  withCamera(ctx, cam, 0.52, () => {
    for (const b of buildings) {
      drawBrutalBuilding(ctx, { ...b, y: HORIZON_Y + 40 }, atm);
    }
    if (opts.onMid) opts.onMid(ctx, atm);
  });

  // Street & Action Plane
  withCamera(ctx, cam, 1.0, () => {
    ctx.fillStyle = atm.sidewalk;
    ctx.fillRect(-500, SIDEWALK_Y - 70, W + 1000, ROAD_TOP - SIDEWALK_Y + 70);
    line(ctx, [[-500, SIDEWALK_Y - 70], [W + 500, SIDEWALK_Y - 70]], PAL.ink, INK_W);

    // Sidewalk slab expansion joints
    for (let sx = -320; sx < W + 400; sx += 180) {
      line(ctx, [[sx, SIDEWALK_Y - 70], [sx - 24, ROAD_TOP - 20]], 'rgba(17,17,17,0.18)', 2.5);
    }
    ctx.fillStyle = atm.curb;
    ctx.fillRect(-500, ROAD_TOP - 20, W + 1000, 20);
    line(ctx, [[-500, ROAD_TOP - 20], [W + 500, ROAD_TOP - 20]], PAL.ink, INK_W);
    line(ctx, [[-500, ROAD_TOP], [W + 500, ROAD_TOP]], PAL.ink, INK_W);

    ctx.fillStyle = atm.road;
    ctx.fillRect(-500, ROAD_TOP, W + 1000, H - ROAD_TOP + 500);
    for (const gx of [120, 920]) {
      rr(ctx, gx, ROAD_TOP + 8, 66, 18, 4);
      ctx.fillStyle = '#181A1F'; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5; ctx.stroke();
    }

    // Bold dashed lane stripes
    ctx.save();
    ctx.strokeStyle = atm.roadLine;
    ctx.lineWidth = 10;
    ctx.setLineDash([56, 36]);
    ctx.beginPath();
    ctx.moveTo(-500, ROAD_TOP + 225);
    ctx.lineTo(W + 500, ROAD_TOP + 225);
    ctx.stroke();
    ctx.restore();

    if (opts.crosswalk !== false) {
      const cwX = opts.crosswalkX ?? 540;
      for (let i = -3; i <= 3; i++) {
        const cx = cwX + i * 78;
        poly(ctx, [
          [cx - 24, ROAD_TOP + 18],
          [cx + 24, ROAD_TOP + 18],
          [cx + 34 + i * 10, ROAD_TOP + 335],
          [cx - 34 + i * 10, ROAD_TOP + 335],
        ], atm.roadLine, PAL.ink, 3);
      }
    }

    if (Array.isArray(opts.cracks)) {
      for (const c of opts.cracks) {
        const p = clamp(c.progress ?? 1);
        if (p <= 0) continue;
        const rCr = (c.r || 130) * p;
        ell(ctx, c.x, c.y, rCr, rCr * 0.38, '#262830', 0, PAL.ink, INK_W);
        ell(ctx, c.x, c.y + 5, rCr * 0.68, rCr * 0.24, '#111111', 0, null);
        const rrCrack = rng(`nb_cr_${c.x}_${c.y}`);
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * TAU + rrCrack() * 0.5;
          const len = rCr * (1.25 + rrCrack() * 0.55);
          line(ctx, [
            [c.x + Math.cos(ang) * rCr * 0.6, c.y + Math.sin(ang) * rCr * 0.2],
            [c.x + Math.cos(ang + 0.12) * len * 0.85, c.y + Math.sin(ang + 0.12) * len * 0.3],
            [c.x + Math.cos(ang) * len, c.y + Math.sin(ang) * len * 0.35],
          ], PAL.ink, INK_W);
        }
      }
    }

    const time = Number.isFinite(+t) ? +t : 0;
    const sway = isWorldStatic(opts) ? 0 : Math.sin(time * 1.6);
    const treeXs = Array.isArray(opts.trees) ? opts.trees : (opts.trees === false ? [] : [75, 975]);
    for (const tx of treeXs) drawBrutalTree(ctx, tx, SIDEWALK_Y + 12, 1.0, atm, sway);
    const lampXs = Array.isArray(opts.lamps) ? opts.lamps : (opts.lamps === false ? [] : [{ x: 135, dir: 1 }, { x: 945, dir: -1 }]);
    for (const lp of lampXs) drawBrutalLamp(ctx, lp.x, SIDEWALK_Y + 20, lp.dir, atm);

    if (Array.isArray(opts.cars)) {
      for (const car of opts.cars) {
        const cx = evalCarX(car, time, opts);
        drawBrutalCar(ctx, cx, car.y ?? (ROAD_TOP + 275), car.dir ?? 1, car.color || PAL.coral, car.scale ?? 1.45);
      }
    }

    if (opts.onStreet) opts.onStreet(ctx, atm);
  });

  if (opts.onForeground) {
    withCamera(ctx, cam, 1.25, () => opts.onForeground(ctx, atm));
  }

  if (atm.tint) {
    ctx.fillStyle = atm.tint;
    ctx.fillRect(0, 0, W, H);
  }
}

export function drawInteriorRoom(ctx, cam, t, opts = {}) {
  const night = opts.timeOfDay === 'night';
  ctx.fillStyle = night ? '#222631' : '#FFFDF5';
  ctx.fillRect(-200, -200, W + 400, H + 400);
  if (!night) dotGrid(ctx, 0, 0, W, 1360, 56, 'rgba(17,17,17,0.08)', 2.2);

  withCamera(ctx, cam, 1.0, () => {
    ctx.fillStyle = night ? '#191C24' : '#E8E3D5';
    ctx.fillRect(-300, 1360, W + 600, 700);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(-300, 1330, W + 600, 30);
    line(ctx, [[-300, 1330], [W + 300, 1330]], PAL.ink, INK_W);
    line(ctx, [[-300, 1360], [W + 300, 1360]], PAL.ink, INK_W);

    // Big bold comic window
    const wx = 120, wy = 260, ww = 480, wh = 520;
    rr(ctx, wx - 6, wy - 6, ww + 24, wh + 24, 14);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    rr(ctx, wx - 14, wy - 14, ww + 28, wh + 28, 14);
    ctx.fillStyle = PAL.cyan;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.stroke();

    ctx.save();
    rr(ctx, wx, wy, ww, wh, 8);
    ctx.clip();
    ctx.fillStyle = night ? PAL.nightSky : '#D5F6F8';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = PAL.greyMid;
    ctx.fillRect(wx + 30, wy + 250, 110, 300);
    ctx.fillRect(wx + 165, wy + 180, 140, 370);
    ctx.fillRect(wx + 325, wy + 270, 130, 280);
    if (opts.onWindow) opts.onWindow(ctx, { x: wx, y: wy, w: ww, h: wh });
    ctx.restore();

    line(ctx, [[wx + ww * 0.5, wy], [wx + ww * 0.5, wy + wh]], PAL.ink, 5);
    line(ctx, [[wx, wy + wh * 0.5], [wx + ww, wy + wh * 0.5]], PAL.ink, 5);
    rr(ctx, wx, wy, ww, wh, 8);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.stroke();

    if (opts.onRoom) opts.onRoom(ctx);
  });
}
