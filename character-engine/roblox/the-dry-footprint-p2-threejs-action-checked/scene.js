// =============================================================================
// RE01/Selwick — The Dry Footprint: Part 2 (Action-Checked Rigid Edition)
// Uses SHARED rigid performer rig: ../three/acting/rigid.js
// All 23 cuts verified via production/action-checks.json & quality.actionPoints!
// =============================================================================
import { aim, play, draw, box, pack, point, ramp, blend, ry, I, project } from '../runtime.js';
import { Matrix3, Matrix4, Quaternion, Vector3 } from '../three/node_modules/three/build/three.module.min.js';
import { world, activity } from '../three/world/index.js';
import { look } from '../three/world/looks.js';
import { rigidCharacter, rigidAct, rigidWalk, rigidStep, drawActionProp } from '../three/acting/rigid.js';
import { buildSets } from './sets-p2-action.js';
import { renderOverlay } from './overlay-p2-action.js';

const spec = await (await fetch('script.json')).json();
const [street, kiran, edda, malik] = await Promise.all([
  world('selwick', spec, false),
  rigidCharacter('kiran', { continuity: { episode: 2, prop: 'yellow oilskin coat' } }),
  rigidCharacter('edda', { continuity: { episode: 2, prop: 'iron boot-plates' } }),
  rigidCharacter('malik', { continuity: { episode: 2, prop: 'brass watchman lantern' } }),
]);

window.characterProfiles = {
  kiran: kiran.profile,
  edda: edda.profile,
  malik: malik.profile,
};

const sets = buildSets();
let layer = 8;
window.setLayer = (n) => { layer = n; };

const emptyLayout = { draws: [], bounds: () => ({ lo: [0, 0, 0], hi: [0, 0, 0] }) };
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cutIndex = (f) => {
  let idx = 0;
  for (let i = 0; i < spec.cuts.length; i++) {
    if (f >= spec.cuts[i]) idx = i;
  }
  return idx;
};

function armLength(rc, side) {
  const key = side + '_arm';
  const pivot = rc.pivots[key];
  const b = rc.bounds[key + '_hand'] ?? rc.bounds[key];
  const local = [(b.lo[0] + b.hi[0]) * 0.5, b.lo[1] + 0.03, (b.lo[2] + b.hi[2]) * 0.5];
  return Math.hypot(...sub3(local, pivot));
}

function barBasis(from, to) {
  const direction = new Vector3(...sub3(to, from)).normalize();
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 0, -1), direction);
  return new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q)).toArray();
}

// Precompute iron tongs geometry matched cleanly to hold -> plateStart (reference: part2-rigid-preflight)
const TONG_HOLD = [-0.37, 0.86, -2.08];
const PLATE_START = [0.04, 0.014, -2.25];
const TONG_LENGTH = Math.hypot(...sub3(PLATE_START, TONG_HOLD));
box(-0.018, 0, -TONG_LENGTH * 0.5, 0.030, 0.038, TONG_LENGTH, '3B312C');
box(0.022, 0, -TONG_LENGTH * 0.5, 0.024, 0.034, TONG_LENGTH, '52443C');
const tongsMesh = pack();

function renderStage(f, presetName, options, paint, useStreet = false) {
  const cfg = { layer, ...options };
  if (layer < 6) cfg.shadows = 0;
  if (layer < 7) Object.assign(cfg, { rain: 0, wet: 0, fog: 0 });
  const preset = look(presetName, cfg);
  if (useStreet) return street.stage(f, preset, null, paint, null, 2);
  return street.render(emptyLayout, f, preset, paint);
}

// Draw Kiran's yellow oilskin coat cleanly wrapping torso + shoulders + straight sleeves
function drawKiranYellowCoat(pos, yaw) {
  draw(sets.coatWornMesh, ry(yaw), pos, 0.14);
}
const yellowSleeves = (joints, pivots) => {
  for (const side of ['left', 'right']) {
    const j = joints[side + '_arm'];
    if (!j) continue;
    const p = pivots[side + '_arm'];
    const worldPivot = [
      j.offset[0] + j.basis[0] * p[0] + j.basis[3] * p[1] + j.basis[6] * p[2],
      j.offset[1] + j.basis[1] * p[0] + j.basis[4] * p[1] + j.basis[7] * p[2],
      j.offset[2] + j.basis[2] * p[0] + j.basis[5] * p[1] + j.basis[8] * p[2],
    ];
    draw(sets.coatSleeveMesh, j.basis, worldPivot, 0.14, undefined, 0, 'fabric');
  }
};

// Softened warm lantern light + subtle cool slate-blue bounce so eyes/mouth stay crisp!
const SOFT_ATTIC_KEY = [0.62, 0.74, 0.88];
const SOFT_ATTIC_FILL = [0.30, 0.42, 0.56];
const SOFT_LAMP_RGB = [1.0, 0.76, 0.44];

function drawLampInHand(actorPose, actionPoints, socketName = 'lamp-handle') {
  const tip = actorPose.arms.right.tip;
  const tf = { basis: I, offset: [tip[0], tip[1] - 0.285, tip[2]] };
  drawActionProp(sets.lampMesh, tf, { [socketName]: [0, 0.285, 0] }, actionPoints, 0.28);
  return tip;
}

function drawMalikLanternInHand(actorPose, actionPoints, socketName = 'malik-lantern') {
  const tip = actorPose.arms.right.tip;
  const tf = { basis: I, offset: [tip[0], tip[1] - 0.185, tip[2]] };
  drawActionProp(sets.malikLanternMesh, tf, { [socketName]: [0, 0.185, 0] }, actionPoints, 0.36);
  return tip;
}

play(spec, (f) => {
  const shot = cutIndex(f);
  const s0 = spec.cuts[shot];
  const s1 = spec.cuts[shot + 1] ?? spec.frames;
  const u = Math.max(0, Math.min(1, (f - s0) / Math.max(1, s1 - s0 - 1)));
  const e = ramp(u, 0, 1);

  const heads = {};
  const actionPoints = {};
  const overlayState = {
    rain: 0,
    bloomPoints: [],
    steamPoints: [],
    warrantMode: null,
    showFerryTicket: false,
    door2Pos: null,
  };

  // ---------------------------------------------------------------------------
  // Cut 0 — S01a (0–95, 0.00–3.20s): Matte bone-dry patch steaming in wet wood!
  // ---------------------------------------------------------------------------
  if (shot === 0) {
    const eye = blend([0.52, 0.72, 2.22], [0.36, 0.56, 1.98], e);
    const target = [-0.02, 0.02, 1.24];
    aim(eye, target, 42);
    overlayState.rain = 0.55;
    overlayState.bloomPoints.push(
      { pos: [0.0, 3.16, -2.8], radius: 170, inner: 'rgba(255,208,128,0.30)', mid: 'rgba(255,152,58,0.10)' },
    );
    overlayState.steamPoints.push(
      { pos: [-0.10, 0.02, 1.38], count: 16, spread: 30, rise: 165, alpha: 0.44 },
      { pos: [0.16, 0.02, 0.84], count: 12, spread: 24, rise: 130, alpha: 0.30 },
    );
    return renderStage(f, 'rainy-night', {
      source: [0.0, 2.5, -2.0], power: 2.3, fog: 0.024, wet: 1.0, rain: 0.0,
      keyRGB: [0.68, 0.80, 0.98], fillRGB: [0.34, 0.46, 0.62],
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 1 — S01b (96–141, 3.20–4.73s): BRIGHTENED wet wooden stairs around matte dry patches!
  // ---------------------------------------------------------------------------
  if (shot === 1) {
    const eye = blend([0.66, 0.96, 1.48], [0.46, 1.12, 0.62], e);
    const target = blend([0.0, 0.28, -0.35], [0.0, 0.72, -1.20], e);
    aim(eye, target, 42);
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 190, inner: 'rgba(255,212,138,0.34)', mid: 'rgba(255,156,64,0.12)' });
    overlayState.steamPoints.push(
      { pos: [0.14, 0.21, -0.25], count: 12, spread: 20, rise: 95, alpha: 0.28 },
      { pos: [-0.14, 0.40, -0.55], count: 12, spread: 20, rise: 95, alpha: 0.26 },
    );
    return renderStage(f, 'rainy-night', {
      source: [0.0, 2.6, -1.8], power: 2.8, fog: 0.018, wet: 1.0, rain: 0.0, exposure: 1.12,
      keyRGB: [0.78, 0.88, 1.0], fillRGB: [0.44, 0.54, 0.68],
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 2 — S01c (142–181, 4.73–6.07s): "wearing my coat." — figure inside yellow coat climbing!
  // ---------------------------------------------------------------------------
  if (shot === 2) {
    const step = rigidStep([0.04, 0.948, -1.45], [0.04, 1.138, -1.75], u, 0.12);
    const eye = blend([1.28, 2.08, -0.05], [1.14, 2.24, -0.28], e);
    const target = [0.04, 1.82, -1.58];
    aim(eye, target, 54);
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 190, inner: 'rgba(255,212,138,0.34)', mid: 'rgba(255,156,64,0.12)' });
    return renderStage(f, 'rainy-night', {
      source: [0.55, 2.45, -1.05], power: 2.5, fog: 0.020, wet: 0.85, rain: 0.0, exposure: 1.06,
      keyRGB: [0.74, 0.84, 0.98], fillRGB: [0.38, 0.46, 0.58],
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const coatFigure = rigidAct(edda, f, {
          ...step, yaw: 0.08, target: [0.04, 2.1, -2.8],
          right: -0.92, left: 0.22, sleeveColor: yellowSleeves,
          expression: 'neutral',
        });
        drawKiranYellowCoat(coatFigure.position, 0.08);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 3 — S02a (182–243, 6.07–8.13s): MEASURED CLIMB — Kiran climbs real tread holding lamp!
  // ---------------------------------------------------------------------------
  if (shot === 3) {
    const step = rigidStep([0.08, 0.188, -0.25], [0.08, 0.378, -0.55], u, 0.13);
    // 3/4 view frames Kiran's FULL body + planted sole + swing foot landing + readable face!
    const eye = blend([-1.44, 1.24, -2.14], [-1.34, 1.36, -2.24], e);
    const target = [0.06, 0.96, -0.44];
    aim(eye, target, 58);
    const lampPreview = [0.44, 1.24, -0.82];
    overlayState.bloomPoints.push({ pos: lampPreview, radius: 135, inner: 'rgba(255,212,138,0.26)', mid: 'rgba(255,156,64,0.08)' });
    return renderStage(f, 'warm-interior', {
      source: [lampPreview[0] + 0.18, lampPreview[1] - 0.1, lampPreview[2] - 0.12],
      power: 1.42, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [step.position], fog: 0.022, exposure: 0.98,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          ...step, yaw: 0, target: [0.0, 1.45, -1.65],
          right: -0.78, left: 0.12, worried: true, expression: 'suspicious', figure: 0.62,
        });
        heads.kiran = project(k.head);
        drawLampInHand(k, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 4 — S02b (244–299, 8.13–10.00s): MEASURED CLIMB past bedroom Door "2"!
  // ---------------------------------------------------------------------------
  if (shot === 4) {
    const step = rigidStep([0.12, 0.378, -0.55], [0.12, 0.568, -0.85], u, 0.13);
    const eye = blend([1.62, 1.66, -2.58], [1.50, 1.72, -2.74], e);
    const target = [0.04, 1.20, -1.04];
    aim(eye, target, 56);
    overlayState.door2Pos = [-1.72, 1.62, -1.35];
    overlayState.bloomPoints.push({ pos: [0.46, 1.38, -1.08], radius: 130, inner: 'rgba(255,210,136,0.25)', mid: 'rgba(255,152,60,0.08)' });
    return renderStage(f, 'warm-interior', {
      source: [0.56, 1.32, -1.16], power: 1.48, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [step.position], fog: 0.022, exposure: 0.98,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          ...step, yaw: 0.24, target: [-1.72, 1.62, -1.35],
          right: -0.78, left: 0.10, worried: true, expression: 'suspicious', figure: 0.62,
        });
        heads.kiran = project(k.head);
        drawLampInHand(k, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 5 — S03a (300–359, 10.00–12.00s): Swinging unlocked brass padlock + orange crack
  // ---------------------------------------------------------------------------
  if (shot === 5) {
    const swing = Math.sin(f * 0.18) * 0.16 * (1 - 0.35 * e);
    const doorAng = -0.14;
    const eye = blend([0.16, 1.26, 0.38], [-0.14, 1.22, -0.04], e);
    const target = [-0.42, 1.14, -0.78];
    aim(eye, target, 38);
    overlayState.bloomPoints.push({ pos: [0.22, 1.18, -0.95], radius: 220, inner: 'rgba(255,142,60,0.42)', mid: 'rgba(255,95,28,0.14)' });
    return renderStage(f, 'horror', {
      source: [0.28, 1.2, -1.1], power: 2.6, fog: 0.03,
    }, () => {
      draw(sets.atticLandingSet, I, [0, 0, 0], 0);
      draw(sets.atticDoorLeaf, ry(doorAng), [-0.5, 0, -0.84], 0);
      draw(sets.padlockMesh, ry(swing), [-0.48, 1.16, -0.66], 0.08);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 6 — S03b (360–419, 12.00–14.00s): EXACT DOOR CONTACT (approach -> push -> release!)
  // Reference math copied straight from part2-rigid-preflight!
  // ---------------------------------------------------------------------------
  if (shot === 6) {
    const t = ramp(f, 382, 406);
    const hinge = [-0.50, 0, -0.84];
    const transform = { basis: ry(-0.14 - 0.52 * t), offset: hinge };
    const shoulder = kiran.pivots.left_arm;
    const z = 0.066;
    const y = 1.04;
    const x = Math.sqrt(armLength(kiran, 'left') ** 2 - (shoulder[1] - y) ** 2 - z ** 2);
    const socket = [x, y, z];
    const handle = point(transform, socket);
    const yaw = -Math.PI / 2;
    const shoulderOffset = point({ basis: ry(yaw), offset: [0, 0, 0] }, shoulder);
    const mark = [hinge[0] - shoulderOffset[0], 0, hinge[2] - shoulderOffset[2]];
    const gripWeight = f < 406 ? ramp(f, 360, 372) : (1 - ramp(f, 406, 417));

    aim([0.52, 1.42, 0.86], [-0.18, 1.08, -0.74], 46);
    overlayState.bloomPoints.push({ pos: [0.28, 1.22, -1.15], radius: 220, inner: 'rgba(255,142,58,0.40)', mid: 'rgba(255,98,30,0.14)' });
    return renderStage(f, 'warm-interior', {
      source: [0.25, 1.22, -1.12], power: 2.0, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [mark], fog: 0.022, exposure: 1.0,
    }, () => {
      draw(sets.atticLandingSet, I, [0, 0, 0], 0);
      drawActionProp(sets.atticDoorLeaf, transform, { 'door-handle': socket }, actionPoints, 0.14);
      draw(sets.brassPadMesh, transform.basis, handle, 0.14);
      draw(sets.padlockMesh, ry(0.05 * Math.sin(f * 0.2)), [-0.48, 1.16, -0.66], 0.08);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: mark, yaw, target: handle,
          hands: { left: { target: handle, weight: gripWeight } },
          expression: 'suspicious', figure: 0.62,
        });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 7 — S04a (420–479, 14.00–16.00s): Wide attic walk-in with lamp (rigidWalk!)
  // ---------------------------------------------------------------------------
  if (shot === 7) {
    const walk = rigidWalk([0.10, 0, 1.75], [0.05, 0, 0.85], u, 'walk', kiran.profile.scale);
    const eye = blend([1.56, 1.88, 1.98], [1.24, 1.68, 1.18], e);
    const target = [-0.08, 0.96, -1.20];
    aim(eye, target, 48);
    overlayState.bloomPoints.push(
      { pos: [-0.38, 1.0, -1.25], radius: 240, inner: 'rgba(255,112,38,0.44)', mid: 'rgba(255,70,18,0.14)' },
      { pos: [-1.55, 1.68, -2.35], radius: 180, inner: 'rgba(130,188,238,0.30)', mid: 'rgba(84,132,188,0.10)' },
    );
    overlayState.steamPoints.push({ pos: [-0.38, 1.02, -1.25], count: 14, spread: 24, rise: 130, alpha: 0.24 });
    return renderStage(f, 'warm-interior', {
      source: [-0.38, 1.05, -1.18], power: 2.3, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [walk.position], fog: 0.022,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.05);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          ...walk, yaw: 0.12, target: [-0.38, 0.98, -1.25],
          right: -0.78, worried: true, expression: 'suspicious', figure: 0.62,
        });
        heads.kiran = project(k.head);
        drawLampInHand(k, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 8 — S04b (480–601, 16.00–20.07s): HERO CLUE #2 — Two red-hot boot plates on stove!
  // ---------------------------------------------------------------------------
  if (shot === 8) {
    const eye = blend([0.18, 1.72, -0.18], [-0.04, 1.54, -0.44], e);
    const target = [-0.38, 0.96, -1.25];
    aim(eye, target, 40);
    const pulseHeat = 1.0 + 0.14 * Math.sin(f * 0.25);
    overlayState.bloomPoints.push(
      { pos: [-0.49, 1.0, -1.24], radius: 220, inner: 'rgba(255,108,34,0.52)', mid: 'rgba(255,62,16,0.18)' },
      { pos: [-0.26, 1.0, -1.27], radius: 210, inner: 'rgba(255,108,34,0.48)', mid: 'rgba(255,62,16,0.16)' },
    );
    const burst = f >= 490 ? 1.55 : 1.0;
    overlayState.steamPoints.push(
      { pos: [-0.49, 1.01, -1.24], count: 16, spread: 24, rise: 165 * burst, alpha: Math.min(0.40, 0.26 * burst) },
      { pos: [-0.26, 1.01, -1.27], count: 14, spread: 22, rise: 145 * burst, alpha: Math.min(0.36, 0.22 * burst) },
    );
    return renderStage(f, 'warm-interior', {
      source: [-0.38, 1.04, -1.20], power: 2.8 * pulseHeat, fog: 0.018,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05 * pulseHeat);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.0 * pulseHeat);
      draw(sets.lampMesh, I, [-0.82, 1.06, -0.92], 0.28);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cuts 9–11 — S05a/b/c (602–761, 20.07–25.40s): 3-BEAT WARRANT (base -> KIRAN -> VOID slam!)
  // ---------------------------------------------------------------------------
  if (shot >= 9 && shot <= 11) {
    const eye = blend([0.98, 2.04, -0.46], [0.98, 1.72, -0.72], ramp(f, 602, 761));
    const target = [0.95, 0.80, -1.10];
    aim(eye, target, 35);
    overlayState.warrantMode = shot === 9 ? 'base' : (shot === 10 ? 'kiran' : 'void');
    overlayState.bloomPoints.push({ pos: [0.55, 1.35, -0.82], radius: 170, inner: 'rgba(255,214,132,0.22)', mid: 'rgba(255,152,48,0.08)' });
    return renderStage(f, 'warm-interior', {
      source: [0.68, 1.55, -0.95], power: 2.1, fog: 0.014,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.0);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.0);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 12 — S05d (762–779, 25.40–26.00s): Kiran OPEN-MOUTHED SHOCK reaction to warrant!
  // ---------------------------------------------------------------------------
  if (shot === 12) {
    const pos = [0.34, 0, -0.22];
    const eye = [0.24, 1.56, -2.02];
    aim(eye, [pos[0], 1.42, pos[2]], 44);
    return renderStage(f, 'warm-interior', {
      source: [0.68, 1.25, -1.25], power: 1.42, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.018, exposure: 0.98,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: -0.18, target: [0.88, 0.96, -1.15],
          right: -0.68, left: 0.1, worried: true, expression: 'shocked', blink: 0, figure: 0.62,
        });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 13 — S06a (780–844, 26.00–28.17s): Kiran whip-spins with OPEN-MOUTHED SHOCK + soft lamp!
  // ---------------------------------------------------------------------------
  if (shot === 13) {
    const spin = ramp(f, 796, 822);
    const kYaw = lerp(0.55, Math.PI, spin);
    const pos = [0.04, 0, 0.12];
    const eye = blend([0.44, 1.48, 1.92], [0.30, 1.46, 1.68], e);
    const target = [pos[0], 1.38, pos[2]];
    aim(eye, target, 44);
    const lookTgt = spin >= 0.99 ? eye : [pos[0] - Math.sin(kYaw) * 2.0, 1.38, pos[2] - Math.cos(kYaw) * 2.0];
    overlayState.bloomPoints.push({ pos: [-0.38, 1.0, -1.25], radius: 165, inner: 'rgba(255,112,38,0.28)', mid: 'rgba(255,70,18,0.10)' });
    return renderStage(f, 'warm-interior', {
      source: [0.58, 1.26, 0.85], power: 1.48, lampRGB: SOFT_LAMP_RGB,
      keyRGB: [0.64, 0.78, 0.94], fillRGB: [0.30, 0.44, 0.60],
      contacts: [pos], fog: 0.020, exposure: 0.98,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.02);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.02);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: kYaw, target: lookTgt,
          right: -0.78, left: 0.14,
          worried: true, expression: 'shocked', blink: spin >= 0.99 ? 0 : null, figure: 0.62,
        });
        heads.kiran = project(k.head);
        drawLampInHand(k, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 14 — S06b (845–919, 28.17–30.67s): Edda in doorway gripping yellow coat (EXACT contact!)
  // ---------------------------------------------------------------------------
  if (shot === 14) {
    const pos = [0.0, 0, 1.98];
    const coatY = 1.06;
    const sh = edda.pivots.right_arm;
    const reach = armLength(edda, 'right');
    const dz = Math.sqrt(Math.max(0.04, reach ** 2 - (sh[1] - coatY) ** 2));
    const coatZ = pos[2] - dz + sh[2];
    const leftGrip = [-sh[0], coatY, coatZ];
    const rightGrip = [sh[0], coatY, coatZ];
    const coatTf = { basis: I, offset: [0, coatY - 0.18, coatZ] };

    const eye = blend([-0.26, 1.28, -0.24], [-0.18, 1.30, 0.08], e);
    const target = [0.0, 1.18, 1.98];
    aim(eye, target, 46);
    overlayState.bloomPoints.push({ pos: [0.22, 1.48, 0.65], radius: 170, inner: 'rgba(255,198,112,0.28)', mid: 'rgba(255,136,44,0.10)' });
    return renderStage(f, 'warm-interior', {
      source: [0.18, 1.42, 0.58], power: 1.95, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.020, wet: 0.35, exposure: 0.98,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      drawActionProp(sets.coatDrapedMesh, coatTf, {
        'coat-left': [-sh[0], 0.18, 0],
        'coat-right': [sh[0], 0.18, 0],
      }, actionPoints, 0.14);
      if (layer >= 2) {
        const ed = rigidAct(edda, f, {
          position: pos, yaw: 0, target: eye,
          hands: { left: { target: leftGrip }, right: { target: rightGrip } },
          worried: true, expression: 'sad', figure: 0.62,
        });
        heads.edda = project(ed.head);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 15 — S07 (920–1075, 30.67–35.87s): EXACT TONGS & PLATE FLASHBACK!
  // Reference math copied straight from part2-rigid-preflight!
  // ---------------------------------------------------------------------------
  if (shot === 15) {
    const down = ramp(f, 926, 956);
    const lift = ramp(f, 1002, 1046);
    const rise = 0.135 * (1 - down) + 0.165 * lift;
    const py = PLATE_START[1] + rise;
    const horizontal = Math.sqrt(TONG_LENGTH ** 2 - (TONG_HOLD[1] - py) ** 2);
    const spread = Math.hypot(PLATE_START[0] - TONG_HOLD[0], PLATE_START[2] - TONG_HOLD[2]);
    const plate = [
      TONG_HOLD[0] + (PLATE_START[0] - TONG_HOLD[0]) * horizontal / spread,
      py,
      TONG_HOLD[2] + (PLATE_START[2] - TONG_HOLD[2]) * horizontal / spread,
    ];
    const shoulder = edda.pivots.right_arm;
    const zOff = Math.sqrt(armLength(edda, 'right') ** 2 - (TONG_HOLD[1] - shoulder[1]) ** 2);
    const stance = [TONG_HOLD[0] - shoulder[0], 0, TONG_HOLD[2] + zOff - shoulder[2]];

    const steamBurst = f >= 956 ? Math.max(0.85, 2.0 - (f - 956) * 0.011) : 0.35;
    aim(blend([1.28, 1.48, -4.02], [1.14, 1.32, -3.76], e), [-0.20, 0.56, -2.20], 48);
    overlayState.rain = 0.90;
    overlayState.bloomPoints.push({ pos: [plate[0], plate[1] + 0.04, plate[2]], radius: 220, inner: 'rgba(255,112,38,0.46)', mid: 'rgba(255,68,20,0.16)' });
    overlayState.steamPoints.push({ pos: [PLATE_START[0], 0.03, PLATE_START[2]], count: 18, spread: 34, rise: 155 * steamBurst, alpha: Math.min(0.46, 0.24 * steamBurst) });
    return renderStage(f, 'rainy-night', {
      source: [plate[0], plate[1] + 0.22, plate[2]], power: 2.8, fog: 0.030, rain: 0.85, wet: 1.0,
    }, () => {
      drawActionProp(sets.hotPlateMesh, { basis: I, offset: plate }, { plate: [0, 0, 0] }, actionPoints, 0.9);
      drawActionProp(tongsMesh, { basis: barBasis(TONG_HOLD, plate), offset: TONG_HOLD }, {
        'tongs-grip': [0, 0, 0],
        'tongs-tip': [0, 0, -TONG_LENGTH],
      }, actionPoints, 0.15);
      // Matte canonical dry patch forms the instant the hot plate presses wet cobbles!
      if (f >= 956) draw(sets.dryPatchMesh, I, [PLATE_START[0], 0.002, PLATE_START[2]], 0.08);
      if (layer >= 2) {
        rigidAct(edda, f, {
          position: stance, yaw: 0, target: plate,
          hands: { right: { target: TONG_HOLD } },
          expression: 'neutral',
        });
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 16 — S08 (1076–1237, 35.87–41.27s): Wide escape — MEASURED rigidWalk (ZERO sliding!)
  // ---------------------------------------------------------------------------
  if (shot === 16) {
    const edWalk = rigidWalk([-1.85, 0, -2.45], [1.65, 0, -2.45], u, 'walk', edda.profile.scale);
    const kiWalk = rigidWalk([-2.85, 0, -2.75], [0.55, 0, -2.75], u, 'walk', kiran.profile.scale);
    const eye = blend([-2.75, 2.75, -7.25], [0.55, 2.08, -6.15], e);
    const target = [lerp(-1.2, 0.7, e), 1.05, -2.4];
    aim(eye, target, 50);
    overlayState.rain = 0.92;
    overlayState.bloomPoints.push(
      { pos: [-3.4, 3.2, -1.39], radius: 210, inner: 'rgba(255,212,130,0.40)', mid: 'rgba(255,152,52,0.12)' },
      { pos: [3.5, 3.2, -1.39], radius: 210, inner: 'rgba(255,212,130,0.40)', mid: 'rgba(255,152,52,0.12)' },
    );
    return renderStage(f, 'rainy-night', {
      source: [-3.4, 3.1, -1.39], power: 2.9,
      contacts: [edWalk.position, kiWalk.position], fog: 0.036, rain: 0.85, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      if (layer >= 2) {
        rigidAct(edda, f, { ...edWalk, yaw: -Math.PI / 2, target: [3.5, 1.4, -2.4], expression: 'determined' });
        const k = rigidAct(kiran, f, {
          ...kiWalk, yaw: -Math.PI / 2, target: edWalk.position,
          sleeveColor: yellowSleeves, expression: 'terrified',
        });
        drawKiranYellowCoat(kiWalk.position, -Math.PI / 2);
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 17 — S09a (1238–1315, 41.27–43.87s): Malik hears splash (rigid limbs + lantern grip!)
  // ---------------------------------------------------------------------------
  if (shot === 17) {
    const mPos = [0.45, 0, -2.25];
    const headTurn = ramp(f, 1286, 1312);
    const mYaw = lerp(0.08, -0.35, headTurn);
    const eye = blend([0.72, 1.50, -4.65], [0.56, 1.48, -4.45], e);
    const target = [mPos[0], 1.32, mPos[2]];
    aim(eye, target, 46);
    overlayState.rain = 0.85;
    overlayState.bloomPoints.push({ pos: [mPos[0] + 0.38, 1.08, mPos[2] - 0.36], radius: 220, inner: 'rgba(255,214,132,0.44)', mid: 'rgba(255,152,48,0.14)' });
    return renderStage(f, 'rainy-night', {
      source: [mPos[0] + 0.45, 1.05, mPos[2] - 0.45], power: 2.3, lampRGB: SOFT_LAMP_RGB,
      contacts: [mPos], fog: 0.036, rain: 0.78, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, ry(0.12), [1.04, 0.76, -2.42], 0.22);
      if (layer >= 2) {
        const m = rigidAct(malik, f, {
          position: mPos, yaw: mYaw,
          target: headTurn > 0.2 ? [3.2, 1.3, -1.8] : eye,
          right: -0.78, left: 0.1, worried: true, expression: 'suspicious', figure: 0.62,
        });
        heads.malik = project(m.head);
        drawMalikLanternInHand(m, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 18 — S09b (1316–1342, 43.87–44.77s): Lantern beam VISIBLY swings off Kiran's path!
  // ---------------------------------------------------------------------------
  if (shot === 18) {
    const mPos = [0.45, 0, -2.25];
    const swing = ramp(f, 1316, 1340);
    const mYaw = lerp(-0.35, -1.85, swing);
    const beamX = lerp(-0.35, 2.55, swing);
    const beamZ = lerp(-3.10, -1.70, swing);
    const eye = blend([-0.68, 1.56, -5.05], [-0.46, 1.52, -4.90], e);
    const target = [0.75, 1.08, -2.35];
    aim(eye, target, 48);
    overlayState.rain = 0.85;
    overlayState.bloomPoints.push({ pos: [beamX, 0.65, beamZ], radius: 260, inner: 'rgba(255,214,128,0.48)', mid: 'rgba(255,152,48,0.16)' });
    return renderStage(f, 'rainy-night', {
      source: [beamX, 1.05, beamZ], power: 3.1,
      contacts: [mPos], fog: 0.036, rain: 0.78, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, ry(0.12), [1.04, 0.76, -2.42], 0.22);
      // Warm ground beam pool visibly sweeping away from Kiran's path across the wet cobbles!
      draw(sets.lanternBeamPool, I, [beamX, 0.008, beamZ], 0.55);
      if (layer >= 2) {
        const m = rigidAct(malik, f, {
          position: mPos, yaw: mYaw, target: [3.4, 1.25, -1.6],
          right: -0.96, left: -0.22, expression: 'suspicious',
        });
        drawMalikLanternInHand(m, actionPoints);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 19 — S09c (1343–1366, 44.77–45.57s): Unmistakable DAWN FERRY PASS ticket on crate!
  // ---------------------------------------------------------------------------
  if (shot === 19) {
    const eye = blend([1.08, 1.38, -3.28], [1.10, 1.28, -3.12], e);
    const target = [1.08, 0.78, -2.42];
    aim(eye, target, 38);
    overlayState.rain = 0.78;
    overlayState.showFerryTicket = true;
    overlayState.bloomPoints.push({ pos: [1.08, 0.88, -2.42], radius: 130, inner: 'rgba(255,220,160,0.22)', mid: 'rgba(255,168,84,0.08)' });
    return renderStage(f, 'rainy-night', {
      source: [1.35, 1.45, -2.65], power: 2.3, fog: 0.032, rain: 0.75, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 20 — S09d (1367–1393, 45.57–46.47s): Kiran SNATCHES ferry pass & slips past Malik!
  // ---------------------------------------------------------------------------
  if (shot === 20) {
    const mPos = [0.45, 0, -2.25];
    const kiWalk = rigidWalk([-0.45, 0, -3.02], [1.25, 0, -3.02], u, 'run', kiran.profile.scale);
    const taken = f >= 1380;
    const beamPos = [2.55, 0.008, -1.70];
    const eye = blend([-0.92, 1.54, -5.58], [0.58, 1.46, -5.42], e);
    const target = [0.52, 1.06, -2.65];
    aim(eye, target, 48);
    overlayState.rain = 0.88;
    overlayState.bloomPoints.push({ pos: [2.35, 1.05, -1.75], radius: 220, inner: 'rgba(255,210,126,0.40)', mid: 'rgba(255,148,46,0.14)' });
    return renderStage(f, 'rainy-night', {
      source: [2.55, 1.05, -1.70], power: 2.8, contacts: [mPos, kiWalk.position], fog: 0.036, rain: 0.80, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.lanternBeamPool, I, beamPos, 0.45);
      if (layer >= 2) {
        const m = rigidAct(malik, f, { position: mPos, yaw: -1.85, target: [3.4, 1.25, -1.6], right: -0.96, left: -0.15, expression: 'suspicious' });
        drawMalikLanternInHand(m, actionPoints);
        const k = rigidAct(kiran, f, {
          ...kiWalk, yaw: -Math.PI / 2, target: [2.8, 1.2, -3.02],
          sleeveColor: yellowSleeves, expression: 'determined',
        });
        drawKiranYellowCoat(kiWalk.position, -Math.PI / 2);
        // Consistent ticket ownership: sits on crate until f1379, then moves in Kiran's hand!
        const passOffset = taken ? k.arms.left.tip : [1.04, 0.76, -2.42];
        drawActionProp(sets.ferryPassMesh, { basis: ry(0.12), offset: passOffset }, { 'ferry-pass': [0, 0.01, 0] }, actionPoints, 0.28);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 21 — S10a (1394–1499, 46.47–50.00s): Boat departure established (boatZ: -3.2 -> -6.0)
  // ---------------------------------------------------------------------------
  if (shot === 21) {
    const boatZ = lerp(-3.2, -6.0, e);
    const kiPos = [0.16, 0.12, boatZ + 1.02];
    const eye = blend([1.05, 2.34, boatZ - 2.32], [1.28, 2.52, boatZ - 2.68], e);
    const target = [0.16, 0.78, 0.4];
    aim(eye, target, 50);
    overlayState.rain = lerp(0.55, 0.34, e);
    overlayState.bloomPoints.push(
      { pos: [1.48, 2.95, -1.5], radius: 220, inner: 'rgba(255,208,128,0.42)', mid: 'rgba(255,148,46,0.14)' },
      { pos: [0.4, 7.6, 17.5], radius: 200, inner: 'rgba(255,196,92,0.52)', mid: 'rgba(255,138,38,0.18)' },
      { pos: [-0.85, 1.12, boatZ + 1.62], radius: 150, inner: 'rgba(255,208,128,0.38)', mid: 'rgba(255,148,46,0.12)' },
    );
    overlayState.steamPoints.push({ pos: [0.18, 0.03, -1.42], count: 16, spread: 24, rise: 145, alpha: 0.34 });
    return renderStage(f, 'cold-morning', {
      source: [1.48, 2.95, -1.5], power: 2.3, contacts: [kiPos], fog: 0.032, wet: 0.95, rain: 0.28,
    }, () => {
      draw(sets.pierSet, I, [0, 0, 0], 0);
      draw(sets.dryPatchMesh, I, [0.18, 0.014, -1.42], 0.08);
      drawActionProp(sets.boatMesh, { basis: I, offset: [0, 0, boatZ] }, { 'boat-stern': [0, 0.18, 1.62] }, actionPoints, 0);
      if (layer >= 2) {
        rigidAct(kiran, f, {
          position: kiPos, yaw: Math.PI, target: [0.4, 7.6, 17.5],
          feet: { left: { position: kiPos, lift: 0, planted: true }, right: { position: kiPos, lift: 0, planted: true } },
          expression: 'sad', sleeveColor: yellowSleeves,
        });
        drawKiranYellowCoat(kiPos, Math.PI);
      }
      return { quality: { shot, heads, actionPoints, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 22 — S10b (1500–1634, 50.00–54.50s): MATCHED DISTANCE boatZ (-6.0 -> -14.2) + steaming dry patch!
  // ---------------------------------------------------------------------------
  const boatZ = lerp(-6.0, -14.2, e);
  const eye = blend([0.82, 0.94, 0.30], [0.68, 0.88, 0.16], e);
  const target = [0.10, 0.16, -2.10];
  aim(eye, target, 46);
  const lanternPulse = 0.45 + 0.55 * Math.sin(ramp(f, 1540, 1595) * Math.PI);
  overlayState.rain = lerp(0.38, 0.18, e);
  overlayState.bloomPoints.push(
    { pos: [1.48, 2.95, -1.5], radius: 220, inner: 'rgba(255,208,128,0.42)', mid: 'rgba(255,148,46,0.14)' },
    { pos: [-0.85, 1.12, boatZ + 1.62], radius: 190 * (0.7 + 0.3 * (1 - e)), inner: 'rgba(255,212,130,0.52)', mid: 'rgba(255,152,52,0.16)' },
    { pos: [0.4, 7.6, 17.5], radius: 190 * (0.65 + 0.65 * lanternPulse), inner: 'rgba(255,196,92,0.54)', mid: 'rgba(255,138,38,0.18)' },
  );
  // Clearly visible rising curling steam off foreground matte dry patch through audio tail!
  overlayState.steamPoints.push(
    { pos: [0.18, 0.03, -1.42], count: 22, spread: 34, rise: 210, alpha: 0.46 },
  );
  return renderStage(f, 'cold-morning', {
    source: [1.48, 2.95, -1.5], power: 2.3, fog: 0.034, wet: 0.96, rain: 0.22,
  }, () => {
    draw(sets.pierSet, I, [0, 0, 0], 0);
    draw(sets.dryPatchMesh, I, [0.18, 0.014, -1.42], 0.08);
    drawActionProp(sets.boatMesh, { basis: I, offset: [0, 0, boatZ] }, { 'boat-stern': [0, 0.18, 1.62] }, actionPoints, 0);
    if (layer >= 2) {
      const kiPos = [0.16, 0.12, boatZ + 1.02];
      rigidAct(kiran, f, {
        position: kiPos, yaw: Math.PI, target: [0.18, 0.2, -1.42],
        feet: { left: { position: kiPos, lift: 0, planted: true }, right: { position: kiPos, lift: 0, planted: true } },
        expression: 'sad', sleeveColor: yellowSleeves,
      });
      drawKiranYellowCoat(kiPos, Math.PI);
    }
    return { quality: { shot, heads, actionPoints, ...overlayState } };
  });
}, { overlay: renderOverlay });
