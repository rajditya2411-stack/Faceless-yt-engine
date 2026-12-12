// Minimalism Engine — Composable Parallax World Builder
// Buildings, roads, crosswalks, trees, streetlamps, traffic, interiors, and reactive damage states.
import { clamp, lerp, rng, TAU } from './math.js';
import { PAL, FONT, rr, circle, ell, poly, line, swissGrid } from './draw.js';
import { withCamera, W, H } from './camera.js';
import { drawReferenceCity } from '../../shared/city.js';
export { drawDistrictBuilding, drawStreetProp, cityTheme, DISTRICT } from '../../shared/city.js';

export const HORIZON_Y = 1260;
export const SIDEWALK_Y = 1350;
export const ROAD_TOP = 1435;
export const GROUND_Y = 1525; // natural character standing line on sidewalk/road edge

const SKY_PRESETS = {
  day: {
    skyTop: '#F4F1EA',
    skyBot: '#E8E3D7',
    far: '#D8D4CA',
    farLine: '#C4BFB4',
    mid: '#B6BCC2',
    midShade: '#9AA2A9',
    glass: '#DCE2E6',
    road: '#535A61',
    roadLine: '#FAF8F2',
    curb: '#C9C4B8',
    sidewalk: '#E5E0D5',
    tree: PAL.sage,
    treeShade: PAL.sageDark,
    night: false,
    tint: null,
  },
  dusk: {
    skyTop: '#E5CFC2',
    skyBot: '#F2DFCC',
    far: '#C7B8B0',
    farLine: '#B0A098',
    mid: '#8E888C',
    midShade: '#767074',
    glass: '#D6B9AE',
    road: '#45484F',
    roadLine: '#F2E7D8',
    curb: '#BDB2A6',
    sidewalk: '#D6CBC0',
    tree: '#7B8F7C',
    treeShade: '#596A5A',
    night: false,
    tint: 'rgba(184, 107, 82, 0.08)',
  },
  night: {
    skyTop: '#1A1F26',
    skyBot: '#252C35',
    far: '#2B323C',
    farLine: '#3B4350',
    mid: '#343C46',
    midShade: '#282F38',
    glass: '#3E4854',
    road: '#22262C',
    roadLine: '#C8C3B8',
    curb: '#4E555E',
    sidewalk: '#3A414A',
    tree: '#4C5F51',
    treeShade: '#38473C',
    night: true,
    tint: null,
  },
  alert: {
    skyTop: '#EDE0DA',
    skyBot: '#E3C3B8',
    far: '#C4AEAA',
    farLine: '#A88E89',
    mid: '#877B7D',
    midShade: '#6E6365',
    glass: '#D5B2A9',
    road: '#43454A',
    roadLine: '#FAF8F2',
    curb: '#BFB3AE',
    sidewalk: '#D9CCC6',
    tree: '#7C8678',
    treeShade: '#5C6558',
    night: false,
    tint: 'rgba(201, 82, 68, 0.12)',
  },
};

function drawCloud(ctx, x, y, s, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-62, 18);
  ctx.arc(-40, 2, 24, Math.PI * 0.7, Math.PI * 1.9);
  ctx.arc(-6, -10, 32, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(34, 0, 24, Math.PI * 1.15, Math.PI * 0.2);
  ctx.lineTo(54, 18);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree(ctx, x, y, s, atm, sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(sway * 0.03);
  // Tree planter curb ring on sidewalk
  ell(ctx, 0, 2, 24, 7, atm.curb, 0, PAL.ink, 2);
  // Trunk + secondary bark branch
  line(ctx, [[0, 0], [0, -140]], PAL.ink, 5.5);
  line(ctx, [[0, -68], [-22, -96]], PAL.ink, 3.5);
  line(ctx, [[0, -82], [20, -108]], PAL.ink, 3.5);
  // Layered foliage canopy
  ell(ctx, -18, -135, 36, 42, atm.tree, 0, PAL.ink, 2.2);
  ell(ctx, 20, -138, 34, 40, atm.tree, 0, PAL.ink, 2.2);
  ell(ctx, 0, -152, 54, 64, atm.tree, 0, PAL.ink, 2.5);
  // Subtle right cel shade inside canopy
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -148, 56, 68, 0, 0, TAU);
  ctx.clip();
  ell(ctx, 32, -142, 42, 64, atm.treeShade);
  ctx.restore();
  ell(ctx, 0, -148, 56, 68, null, 0, PAL.ink, 2.5);
  ctx.restore();
}

function drawStreetLamp(ctx, x, y, dir = 1, atm, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  // Pole
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -345);
  ctx.quadraticCurveTo(0, -390, 48, -390);
  ctx.lineTo(82, -390);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Inner metallic highlight
  ctx.strokeStyle = PAL.slateMid;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Base collar
  rr(ctx, -10, -24, 20, 24, 4);
  ctx.fillStyle = PAL.slateDark;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Lamp head
  rr(ctx, 56, -398, 42, 16, 6);
  ctx.fillStyle = PAL.slateDark;
  ctx.fill();
  ctx.stroke();
  // Warm glow cone at night/dusk
  if (atm.night) {
    const g = ctx.createRadialGradient(78, -382, 4, 78, -230, 220);
    g.addColorStop(0, 'rgba(230, 194, 128, 0.36)');
    g.addColorStop(1, 'rgba(230, 194, 128, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(60, -382);
    ctx.lineTo(96, -382);
    ctx.lineTo(190, 0);
    ctx.lineTo(-30, 0);
    ctx.closePath();
    ctx.fill();
    ell(ctx, 78, -382, 12, 5, '#F2DC9B');
  }
  ctx.restore();
}

/**
 * Draw an architectural minimalist building with mullions, reflections, rooftop detail,
 * optional night windows, and optional damage/crack state!
 */
export function drawBuilding(ctx, b, atm, t = 0) {
  const { x, y, w, h, style = 'glass', seed = 1, damage = 0, tilt = 0, sign = null } = b;
  const r = rng(seed);
  ctx.save();
  ctx.translate(x + w * 0.5, y);
  if (tilt) ctx.rotate(tilt);
  ctx.translate(-w * 0.5, -h);

  const bodyCol = style === 'sage' ? PAL.sageLight
    : style === 'terra' ? PAL.terraLight
      : style === 'concrete' ? PAL.slateLight
        : atm.mid;
  const shadeCol = style === 'sage' ? PAL.sage
    : style === 'terra' ? PAL.terra
      : style === 'concrete' ? PAL.slateMid
        : atm.midShade;

  // Main tower
  rr(ctx, 0, 0, w, h, [6, 6, 0, 0]);
  ctx.fillStyle = bodyCol;
  ctx.fill();

  // Right depth face
  ctx.fillStyle = shadeCol;
  ctx.fillRect(w * 0.78, 0, w * 0.22, h);

  // Rooftop penthouse / AC unit
  if (r() > 0.35) {
    const pw = w * 0.42;
    const ph = 24 + r() * 22;
    const px = w * 0.14;
    ctx.fillStyle = shadeCol;
    ctx.fillRect(px, -ph, pw, ph);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(px, -ph, pw, ph);
    if (r() > 0.5) line(ctx, [[px + pw * 0.5, -ph], [px + pw * 0.5, -ph - 36]], PAL.ink, 2);
  }

  // Facade windows / mullions
  ctx.save();
  rr(ctx, 0, 0, w, h, [6, 6, 0, 0]);
  ctx.clip();

  if (style === 'glass') {
    const cols = Math.max(3, Math.floor(w / 44));
    const rows = Math.max(4, Math.floor(h / 54));
    const padX = 14, padY = 18;
    const cw = (w * 0.78 - padX * 2) / cols;
    const ch = (h - 60 - padY) / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const wx = padX + col * cw + 3;
        const wy = padY + row * ch + 4;
        const lit = atm.night && r() > 0.48;
        ctx.fillStyle = lit ? PAL.nightWindow : atm.glass;
        ctx.fillRect(wx, wy, cw - 6, ch - 8);
      }
    }
    // Crisp diagonal glass sheen
    ctx.fillStyle = atm.night ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(w * 0.1, 0);
    ctx.lineTo(w * 0.34, 0);
    ctx.lineTo(w * 0.05, h * 0.65);
    ctx.lineTo(0, h * 0.65);
    ctx.closePath();
    ctx.fill();
  } else {
    const cols = Math.max(2, Math.floor(w / 52));
    const rows = Math.max(3, Math.floor(h / 68));
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const wx = 18 + col * ((w * 0.76 - 24) / cols);
        const wy = 24 + row * ((h - 90) / rows);
        const lit = atm.night && r() > 0.4;
        rr(ctx, wx, wy, 20, 32, 3);
        ctx.fillStyle = lit ? PAL.nightWindow : PAL.inkSoft;
        ctx.fill();
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }

  // Street-level storefront entrance + glass reflection + door handle
  if (h > 220) {
    ctx.fillStyle = PAL.inkSoft;
    ctx.fillRect(16, h - 78, w * 0.56, 78);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    poly(ctx, [[22, h - 76], [42, h - 76], [22, h - 18]], 'rgba(255,255,255,0.12)');
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(16, h - 78, w * 0.56, 78);
    line(ctx, [[16 + w * 0.28, h - 78], [16 + w * 0.28, h]], PAL.ink, 2);
    circle(ctx, 16 + w * 0.28 - 8, h - 36, 2.8, PAL.paper);
    // Minimalist awning
    ctx.fillStyle = style === 'terra' ? PAL.sage : PAL.terra;
    ctx.fillRect(10, h - 92, w * 0.62, 16);
    ctx.strokeRect(10, h - 92, w * 0.62, 16);
  }

  // Optional custom signage (for stories!)
  if (sign) {
    rr(ctx, 18, 26, w * 0.68, 34, 4);
    ctx.fillStyle = PAL.bgCard;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `700 16px ${FONT.mono}`;
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sign, 18 + w * 0.34, 43);
  }

  // Reactive structural cracks when damaged (e.g., meteor impact / monster stomp)
  if (damage > 0.05) {
    const cr = rng(`crack_${seed}`);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.5 + damage * 2;
    const count = Math.ceil(damage * 5);
    for (let i = 0; i < count; i++) {
      let cx = w * (0.2 + cr() * 0.6);
      let cy = h * (0.15 + cr() * 0.65);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (cr() - 0.5) * 44;
        cy += 22 + cr() * 30;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();

  // Outer crisp architectural ink line + roof cornice ledge
  rr(ctx, 0, 0, w, h, [6, 6, 0, 0]);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  rr(ctx, -5, -7, w + 10, 10, 3);
  ctx.fillStyle = shadeCol;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawMinimalCar(ctx, x, y, dir = 1, color = PAL.slate, t = 0, scale = 1.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  // Soft shadow
  ell(ctx, 0, 6, 98, 12, 'rgba(35,37,40,0.18)');
  // Car body
  ctx.beginPath();
  ctx.moveTo(-95, 0);
  ctx.lineTo(-95, -36);
  ctx.quadraticCurveTo(-92, -46, -68, -48);
  ctx.lineTo(-42, -80);
  ctx.lineTo(36, -80);
  ctx.lineTo(66, -48);
  ctx.quadraticCurveTo(95, -45, 98, -28);
  ctx.lineTo(98, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Door seam, handle & side mirror
  line(ctx, [[-4, -46], [-4, -4]], PAL.ink, 1.8);
  line(ctx, [[4, -36], [16, -36]], PAL.ink, 2.2);
  rr(ctx, 30, -52, 11, 8, 3);
  ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  // Cabin window
  poly(ctx, [[-34, -72], [30, -72], [54, -48], [-54, -48]], PAL.slateGlass, PAL.ink, 2);
  line(ctx, [[-4, -72], [-4, -48]], PAL.ink, 2);
  // Headlight & tail-light
  rr(ctx, 84, -36, 12, 12, 3);
  ctx.fillStyle = '#F5DF98';
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  rr(ctx, -95, -34, 9, 12, 2);
  ctx.fillStyle = PAL.terra;
  ctx.fill();
  ctx.stroke();
  // Wheel arches & tires
  for (const wx of [-54, 54]) {
    circle(ctx, wx, 0, 26, '#232528');
    circle(ctx, wx, 0, 21, PAL.ink);
    circle(ctx, wx, 0, 10, PAL.slateLight);
    circle(ctx, wx, 0, 3.5, PAL.ink);
  }
  ctx.restore();
}

/**
 * Complete multi-plane city street world.
 * opts: {
 *   timeOfDay: 'day' | 'dusk' | 'night' | 'alert',
 *   showGrid: true,
 *   buildings: [{ x, w, h, style, damage, tilt, sign }],
 *   cracks: [{ x, y, r, progress }],
 *   cars: [{ x, speed, dir, color }],
 *   onSky, onFar, onMid, onStreet, onForeground (render callbacks for entities at each depth!)
 * }
 */
export function drawCityWorld(ctx, cam, t, opts = {}) {
  const atm = SKY_PRESETS[opts.timeOfDay || 'day'] || SKY_PRESETS.day;
  if (opts.artDirection !== 'legacy') {
    return drawReferenceCity(ctx, cam, t, { ...opts, drawCars: c => {
      for (const car of opts.cars || []) drawMinimalCar(c, car.x ?? car.startX ?? 240, car.y ?? 1710, car.dir ?? 1, car.color || PAL.slate, t, car.scale ?? 1.45);
    } }, 'minimalism', withCamera, atm);
  }

  // 1. Sky & Swiss subtle background grid (depth 0.05)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGrad.addColorStop(0, atm.skyTop);
  skyGrad.addColorStop(1, atm.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  if (opts.showGrid !== false && !atm.night) {
    swissGrid(ctx, -120, -120, W + 240, HORIZON_Y + 120, 135, PAL.gridLine, 0.55);
  }

  withCamera(ctx, cam, 0.06, () => {
    // Sun / Moon
    if (atm.night) {
      circle(ctx, 840, 290, 48, '#EFE6C8');
      const rStars = rng('stars');
      for (let i = 0; i < 24; i++) {
        const sx = rStars() * 1160 - 40;
        const sy = rStars() * 780 + 40;
        const tw = 0.4 + 0.6 * Math.sin(t * 2 + i);
        ctx.save();
        ctx.globalAlpha = tw * 0.7;
        circle(ctx, sx, sy, 1.5 + rStars() * 1.5, '#FAF8F2');
        ctx.restore();
      }
    } else {
      circle(ctx, 820, 260, 62, '#FAF8F2', PAL.gridDark, 1.5);
    }
    // Clouds
    const cFill = atm.night ? 'rgba(65, 74, 86, 0.55)' : PAL.bgCard;
    const cStroke = atm.night ? null : PAL.gridDark;
    drawCloud(ctx, ((220 + t * 14) % 1360) - 140, 270, 1.15, cFill, cStroke);
    drawCloud(ctx, ((780 + t * 9) % 1360) - 140, 390, 0.85, cFill, cStroke);
    if (opts.onSky) opts.onSky(ctx, atm);
  });

  // 2. Far skyline (depth 0.22)
  withCamera(ctx, cam, 0.22, () => {
    const rFar = rng('far_skyline');
    for (let x = -220; x < W + 260; x += 110) {
      const bw = 95 + rFar() * 55;
      const bh = 260 + rFar() * 380;
      ctx.fillStyle = atm.far;
      ctx.fillRect(x, HORIZON_Y - bh + 20, bw, bh);
      ctx.strokeStyle = atm.farLine;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, HORIZON_Y - bh + 20, bw, bh);
    }
    if (opts.onFar) opts.onFar(ctx, atm);
  });

  // 3. Midground detailed buildings (depth 0.52)
  const defaultBuildings = [
    { x: -120, w: 220, h: 690, style: 'concrete', seed: 11 },
    { x: 115, w: 230, h: 860, style: 'glass', seed: 22 },
    { x: 365, w: 205, h: 620, style: 'sage', seed: 33 },
    { x: 590, w: 245, h: 920, style: 'glass', seed: 44 },
    { x: 855, w: 220, h: 740, style: 'terra', seed: 55 },
    { x: 1090, w: 210, h: 660, style: 'concrete', seed: 66 },
  ];
  const buildings = opts.buildings || defaultBuildings;

  withCamera(ctx, cam, 0.52, () => {
    for (const b of buildings) {
      drawBuilding(ctx, { ...b, y: HORIZON_Y + 40 }, atm, t);
    }
    if (opts.onMid) opts.onMid(ctx, atm);
  });

  // 4. Street, Sidewalk, Crosswalk, Trees, Lamps & Action Plane (depth 1.0)
  withCamera(ctx, cam, 1.0, () => {
    // Sidewalk
    ctx.fillStyle = atm.sidewalk;
    ctx.fillRect(-500, SIDEWALK_Y - 70, W + 1000, ROAD_TOP - SIDEWALK_Y + 70);
    // Sidewalk paving seams
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.8;
    line(ctx, [[-500, SIDEWALK_Y - 70], [W + 500, SIDEWALK_Y - 70]], PAL.ink, 2.5);
    // Curb lip + sidewalk expansion joint slabs
    for (let sx = -320; sx < W + 400; sx += 180) {
      line(ctx, [[sx, SIDEWALK_Y - 70], [sx - 24, ROAD_TOP - 18]], 'rgba(35,37,40,0.16)', 1.8);
    }
    ctx.fillStyle = atm.curb;
    ctx.fillRect(-500, ROAD_TOP - 18, W + 1000, 18);
    line(ctx, [[-500, ROAD_TOP - 18], [W + 500, ROAD_TOP - 18]], PAL.ink, 2);
    line(ctx, [[-500, ROAD_TOP], [W + 500, ROAD_TOP]], PAL.ink, 2.5);

    // Asphalt road + storm-drain grates
    ctx.fillStyle = atm.road;
    ctx.fillRect(-500, ROAD_TOP, W + 1000, H - ROAD_TOP + 500);
    for (const gx of [120, 920]) {
      rr(ctx, gx, ROAD_TOP + 8, 62, 16, 3);
      ctx.fillStyle = '#24272C'; ctx.fill();
      for (let rx = gx + 10; rx < gx + 56; rx += 10) line(ctx, [[rx, ROAD_TOP + 10], [rx, ROAD_TOP + 22]], PAL.slateMid, 2);
    }

    // Dashed lane line
    ctx.save();
    ctx.strokeStyle = atm.roadLine;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 6;
    ctx.setLineDash([48, 38]);
    ctx.beginPath();
    ctx.moveTo(-500, ROAD_TOP + 220);
    ctx.lineTo(W + 500, ROAD_TOP + 220);
    ctx.stroke();
    ctx.restore();

    // Crosswalk stripes (centered or configurable)
    const cwX = opts.crosswalkX ?? 540;
    if (opts.crosswalk !== false) {
      ctx.fillStyle = atm.roadLine;
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.beginPath();
        const topW = 46, botW = 68;
        const cx = cwX + i * 76;
        ctx.moveTo(cx - topW * 0.5, ROAD_TOP + 18);
        ctx.lineTo(cx + topW * 0.5, ROAD_TOP + 18);
        ctx.lineTo(cx + botW * 0.5 + i * 10, ROAD_TOP + 340);
        ctx.lineTo(cx - botW * 0.5 + i * 10, ROAD_TOP + 340);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Impact craters / road cracks (if spawned by meteor/monster!)
    if (Array.isArray(opts.cracks)) {
      for (const c of opts.cracks) {
        const p = clamp(c.progress ?? 1);
        if (p <= 0) continue;
        const rCr = (c.r || 120) * p;
        ell(ctx, c.x, c.y, rCr, rCr * 0.36, '#2A2D32', 0, PAL.ink, 3);
        ell(ctx, c.x, c.y + 4, rCr * 0.72, rCr * 0.24, '#181A1D');
        const rrCrack = rng(`cr_${c.x}_${c.y}`);
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * TAU + rrCrack() * 0.5;
          const len = rCr * (1.2 + rrCrack() * 0.6);
          line(ctx, [
            [c.x + Math.cos(ang) * rCr * 0.6, c.y + Math.sin(ang) * rCr * 0.2],
            [c.x + Math.cos(ang + 0.1) * len * 0.85, c.y + Math.sin(ang + 0.1) * len * 0.3],
            [c.x + Math.cos(ang) * len, c.y + Math.sin(ang) * len * 0.35],
          ], PAL.ink, 2.5);
        }
      }
    }

    // Trees & Streetlamps along sidewalk (static in still-first mode)
    /* [ISOLATED MOTION CODE] const sway = Math.sin(t * 1.4); */
    const sway = 0;
    const treeXs = Array.isArray(opts.trees) ? opts.trees : (opts.trees === false ? [] : [75, 420, 965]);
    for (const tx of treeXs) drawTree(ctx, tx, SIDEWALK_Y + 12, 1.05, atm, sway);
    const lampXs = Array.isArray(opts.lamps) ? opts.lamps : (opts.lamps === false ? [] : [{ x: 225, dir: 1 }, { x: 855, dir: -1 }]);
    for (const lp of lampXs) drawStreetLamp(ctx, lp.x, SIDEWALK_Y + 20, lp.dir, atm);

    // Optional parked/static cars
    if (Array.isArray(opts.cars)) {
      for (const car of opts.cars) {
        /* [ISOLATED MOTION CODE] const cx = car.x != null ? car.x : (((car.startX ?? 0) + t * (car.speed ?? 180) * (car.dir ?? 1)) % spanW + spanW) % spanW - 350; */
        const cx = car.x != null ? car.x : (car.startX ?? 240);
        drawMinimalCar(ctx, cx, car.y ?? (ROAD_TOP + 275), car.dir ?? 1, car.color || PAL.slate, t, car.scale ?? 1.45);
      }
    }

    // Main action plane callback (characters, props, craters, entities!)
    if (opts.onStreet) opts.onStreet(ctx, atm);
  });

  // 5. Foreground depth layer (depth 1.25)
  if (opts.onForeground) {
    withCamera(ctx, cam, 1.25, () => opts.onForeground(ctx, atm));
  }

  // Subtle atmosphere tint if dusk/alert
  if (atm.tint) {
    ctx.fillStyle = atm.tint;
    ctx.fillRect(0, 0, W, H);
  }
}

/**
 * Minimalist Interior Room (with live window view so world events can appear outside!).
 */
export function drawInteriorRoom(ctx, cam, t, opts = {}) {
  const night = opts.timeOfDay === 'night';
  const wall = night ? '#272C33' : '#EFEBE2';
  const floor = night ? '#1E2228' : '#DCD5C7';
  const trim = night ? '#3A414B' : '#C8C1B3';

  ctx.fillStyle = wall;
  ctx.fillRect(-200, -200, W + 400, H + 400);
  if (!night && opts.showGrid !== false) {
    swissGrid(ctx, 0, 0, W, 1380, 135, PAL.gridLine, 0.4);
  }

  withCamera(ctx, cam, 1.0, () => {
    // Floor + baseboard
    ctx.fillStyle = floor;
    ctx.fillRect(-300, 1360, W + 600, 700);
    ctx.fillStyle = trim;
    ctx.fillRect(-300, 1335, W + 600, 25);
    line(ctx, [[-300, 1335], [W + 300, 1335]], PAL.ink, 2.5);
    line(ctx, [[-300, 1360], [W + 300, 1360]], PAL.ink, 2.5);

    // Big architectural window
    const wx = 120, wy = 260, ww = 480, wh = 540;
    rr(ctx, wx - 12, wy - 12, ww + 24, wh + 24, 10);
    ctx.fillStyle = trim;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.save();
    rr(ctx, wx, wy, ww, wh, 6);
    ctx.clip();
    ctx.fillStyle = night ? PAL.nightSky : '#DDE4E8';
    ctx.fillRect(wx, wy, ww, wh);
    // Distant city silhouette inside window
    ctx.fillStyle = night ? '#2F3640' : '#B6BCC2';
    ctx.fillRect(wx + 30, wy + 250, 110, 300);
    ctx.fillRect(wx + 160, wy + 180, 140, 370);
    ctx.fillRect(wx + 320, wy + 280, 130, 270);
    if (opts.onWindow) opts.onWindow(ctx, { x: wx, y: wy, w: ww, h: wh });
    ctx.restore();

    // Window mullions
    line(ctx, [[wx + ww * 0.5, wy], [wx + ww * 0.5, wy + wh]], PAL.ink, 4);
    line(ctx, [[wx, wy + wh * 0.52], [wx + ww, wy + wh * 0.52]], PAL.ink, 4);
    rr(ctx, wx, wy, ww, wh, 6);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Minimalist desk & monitor on right
    if (opts.desk !== false) {
      // Desk
      rr(ctx, 640, 1050, 370, 24, 4);
      ctx.fillStyle = night ? '#48505A' : '#C9BFA9';
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      line(ctx, [[675, 1074], [675, 1360]], PAL.ink, 7);
      line(ctx, [[975, 1074], [975, 1360]], PAL.ink, 7);
      // Monitor
      rr(ctx, 730, 860, 210, 135, 8);
      ctx.fillStyle = PAL.ink;
      ctx.fill();
      rr(ctx, 740, 870, 190, 115, 4);
      ctx.fillStyle = night ? '#3E5C63' : '#FAF8F2';
      ctx.fill();
      line(ctx, [[835, 995], [835, 1050]], PAL.ink, 8);
      line(ctx, [[795, 1050], [875, 1050]], PAL.ink, 6);
    }

    // Minimalist potted plant
    const px = 170, py = 1360;
    poly(ctx, [[px - 36, py - 95], [px + 36, py - 95], [px + 26, py], [px - 26, py]], PAL.terra, PAL.ink, 2.5);
    for (const [dx, dy, rot] of [[-18, -140, -0.35], [0, -165, 0], [20, -142, 0.35]]) {
      ell(ctx, px + dx, py + dy, 16, 48, PAL.sage, rot, PAL.ink, 2.2);
    }

    if (opts.onRoom) opts.onRoom(ctx);
  });
}
