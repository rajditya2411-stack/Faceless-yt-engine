// =============================================================================
// RE01/Selwick — The Dry Footprint: Part 2 (Rigid Straight-Limb Revision)
// Source of truth: robloxweek1.json (story_id: 1, part: 2)
// Baseline: trial vids/roblox--the-dry-footprint-p2-threejs--render-wgb5jc9w.mp4
// Clock: 1635 frames @ 30 fps (54.500 s), 23 tight cuts, straight single-block limbs!
// =============================================================================
import { aim, play, draw, ramp, blend, prod, ry, rx, I, project } from '../runtime.js';
import { world, activity } from '../three/world/index.js';
import { look } from '../three/world/looks.js';
import { rigidCharacter, rigidAct, rigidWalk } from './rigid-actor.js';
import { buildSets } from './sets-p2-rigid.js';
import { renderOverlay } from './overlay-p2-rigid.js';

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
const cutIndex = (f) => {
  let idx = 0;
  for (let i = 0; i < spec.cuts.length; i++) {
    if (f >= spec.cuts[i]) idx = i;
  }
  return idx;
};

function renderStage(f, presetName, options, paint, useStreet = false) {
  const cfg = { layer, ...options };
  if (layer < 6) cfg.shadows = 0;
  if (layer < 7) Object.assign(cfg, { rain: 0, wet: 0, fog: 0 });
  const preset = look(presetName, cfg);
  if (useStreet) return street.stage(f, preset, null, paint, null, 2);
  return street.render(emptyLayout, f, preset, paint);
}

// Wrap Kiran's rigid torso AND rigid straight arms in the frayed yellow oilskin coat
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

// Softened warm lantern light + subtle cool slate-blue bounce (Point 7: readable face!)
const SOFT_ATTIC_KEY = [0.62, 0.74, 0.88];
const SOFT_ATTIC_FILL = [0.30, 0.42, 0.56];
const SOFT_LAMP_RGB = [1.0, 0.76, 0.44];

play(spec, (f) => {
  const shot = cutIndex(f);
  const s0 = spec.cuts[shot];
  const s1 = spec.cuts[shot + 1] ?? spec.frames;
  const u = Math.max(0, Math.min(1, (f - s0) / Math.max(1, s1 - s0 - 1)));
  const e = ramp(u, 0, 1);

  const heads = {};
  const overlayState = {
    rain: 0,
    bloomPoints: [],
    steamPoints: [],
    warrantMode: null,
    door2Pos: null,
  };

  // ---------------------------------------------------------------------------
  // Cut 0 — S01a (0–95, 0.00–3.20s): NEW HOOK — Steaming flush dry print on wet dark wood!
  // ---------------------------------------------------------------------------
  if (shot === 0) {
    const eye = blend([0.54, 0.74, 2.24], [0.36, 0.56, 1.98], e);
    const target = [-0.02, 0.02, 1.24];
    aim(eye, target, 42);
    overlayState.rain = 0.55;
    overlayState.bloomPoints.push(
      { pos: [0.0, 3.16, -2.8], radius: 170, inner: 'rgba(255,208,128,0.32)', mid: 'rgba(255,152,58,0.10)' },
    );
    overlayState.steamPoints.push(
      { pos: [-0.10, 0.02, 1.38], count: 16, spread: 28, rise: 155, alpha: 0.42 },
      { pos: [0.16, 0.02, 0.84], count: 12, spread: 24, rise: 125, alpha: 0.30 },
    );

    return renderStage(f, 'rainy-night', {
      source: [0.0, 2.6, -2.2], power: 1.9, fog: 0.028, wet: 0.95, rain: 0.0,
      keyRGB: [0.58, 0.72, 0.96], fillRGB: [0.26, 0.36, 0.52],
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 1 — S01b (96–141, 3.20–4.73s): Wet wood stairs — flush bone-dry prints climbing
  // ---------------------------------------------------------------------------
  if (shot === 1) {
    const eye = blend([0.62, 0.88, 1.48], [0.42, 1.06, 0.62], e);
    const target = blend([0.0, 0.24, -0.35], [0.0, 0.68, -1.20], e);
    aim(eye, target, 40);
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 180, inner: 'rgba(255,206,126,0.34)', mid: 'rgba(255,150,52,0.10)' });
    overlayState.steamPoints.push(
      { pos: [0.14, 0.23, -0.25], count: 10, spread: 16, rise: 82, alpha: 0.22 },
      { pos: [-0.14, 0.42, -0.55], count: 10, spread: 16, rise: 82, alpha: 0.20 },
    );

    return renderStage(f, 'rainy-night', {
      source: [0, 2.8, -2.6], power: 1.8, fog: 0.028, wet: 0.9, rain: 0.0,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 2 — S01c (142–181, 4.73–6.07s): "wearing my coat." — yellow cuff clue vanishing past door!
  // ---------------------------------------------------------------------------
  if (shot === 2) {
    const glideX = lerp(0.08, -0.44, e);
    const eye = blend([0.72, 1.66, 0.12], [0.56, 1.60, -0.14], e);
    const target = [-0.18, 1.40, -1.68];
    aim(eye, target, 42);
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 185, inner: 'rgba(255,206,126,0.34)', mid: 'rgba(255,150,52,0.10)' });

    return renderStage(f, 'rainy-night', {
      source: [0.24, 2.05, -1.55], power: 2.3, fog: 0.022, wet: 0.72, rain: 0.0,
      keyRGB: [0.68, 0.78, 0.92], fillRGB: [0.30, 0.38, 0.48],
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      // Frayed yellow oilskin coat hem + straight sleeve cuff lifted cleanly above stairs corner!
      draw(sets.coatEdgeMesh, ry(-0.35), [glideX, 1.12, -1.68], 0.26);
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 3 — S02a (182–243, 6.07–8.13s): Rigid Kiran climbs with brass lamp (softened amber + cool bounce!)
  // ---------------------------------------------------------------------------
  if (shot === 3) {
    const py = 0.20;
    const pz = -0.32;
    const pos = [0.08, py, pz];
    const armPitch = -0.78 - 0.08 * Math.sin(u * Math.PI); // forward straight arm!
    const eye = blend([-0.44, py + 1.44, pz - 2.12], [-0.34, py + 1.54, pz - 1.94], e);
    const target = [pos[0], py + 1.30, pz];
    aim(eye, target, 46);
    const lampPreview = [pos[0] + 0.38, py + 0.92, pz - 0.46];
    overlayState.bloomPoints.push({ pos: lampPreview, radius: 145, inner: 'rgba(255,212,138,0.28)', mid: 'rgba(255,156,64,0.08)' });

    return renderStage(f, 'warm-interior', {
      // Point 7: dramatically toned down amber glare + cool slate-blue bounce!
      source: [lampPreview[0] + 0.24, lampPreview[1] - 0.14, lampPreview[2] - 0.18],
      power: 1.42, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.024, exposure: 0.96,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: 0, target: eye,
          right: armPitch, left: 0.12,
          worried: true, browTilt: -0.10, figure: 0.62,
        });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.27, h[2]], 0.28);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 4 — S02b (244–299, 8.13–10.00s): Passing bedroom Door "2" (rigid limbs!)
  // ---------------------------------------------------------------------------
  if (shot === 4) {
    const pos = [0.22, 0.26, -1.04];
    const eye = blend([1.62, 1.58, -2.52], [1.50, 1.60, -2.68], e);
    const target = [0.02, 1.24, -1.16];
    aim(eye, target, 54);
    overlayState.door2Pos = [-1.72, 1.62, -1.35];
    overlayState.bloomPoints.push({ pos: [pos[0] + 0.36, pos[1] + 0.94, pos[2] - 0.42], radius: 135, inner: 'rgba(255,210,136,0.26)', mid: 'rgba(255,152,60,0.08)' });

    return renderStage(f, 'warm-interior', {
      source: [pos[0] + 0.45, pos[1] + 0.90, pos[2] - 0.50],
      power: 1.5, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.024, exposure: 0.96,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: 0.28, target: [-1.7, 1.55, -1.35],
          right: -0.78, left: 0.08, worried: true, figure: 0.62,
        });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.27, h[2]], 0.28);
      }
      return { quality: { shot, heads, ...overlayState } };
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
      sets.drawDoor([-0.5, 0, -0.84], doorAng);
      draw(sets.padlockMesh, ry(swing), [-0.48, 1.16, -0.66], 0.08);
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 6 — S03b (360–419, 12.00–14.00s): CONTACT PROOF — hand meets door BEFORE leaf moves!
  // ---------------------------------------------------------------------------
  if (shot === 6) {
    // Phase 1 (f360–384): Door stays STILL (-0.14 rad) while rigid straight left arm reaches to touch it!
    // Phase 2 (f384–419): Hand holds flush on wood as door pushes smoothly inward (-0.14 -> -0.64 rad)!
    const reachU = ramp(f, 360, 384);
    const pushU = ramp(f, 384, 419);
    const doorAng = lerp(-0.14, -0.64, pushU);
    const armPitch = lerp(-0.42, -1.18, reachU) - 0.32 * pushU; // swings strictly forward (-Z)!
    const pos = [0.34, 0, lerp(-0.26, -0.44, pushU)];
    const eye = blend([-1.34, 1.48, 0.72], [-1.18, 1.44, 0.56], e);
    const target = [0.22, 1.12, -0.70];
    aim(eye, target, 54);
    overlayState.bloomPoints.push({ pos: [0.28, 1.22, -1.15], radius: 220, inner: 'rgba(255,142,58,0.40)', mid: 'rgba(255,98,30,0.14)' });

    return renderStage(f, 'warm-interior', {
      source: [0.25, 1.22, -1.12], power: 2.1, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.022, exposure: 0.98,
    }, () => {
      draw(sets.atticLandingSet, I, [0, 0, 0], 0);
      sets.drawDoor([-0.5, 0, -0.84], doorAng);
      draw(sets.padlockMesh, ry(0.06 * Math.sin(f * 0.2)), [-0.48, 1.16, -0.66], 0.08);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: 0.08, target: [0.0, 1.25, -1.4],
          left: armPitch, right: 0.08, worried: true, figure: 0.62,
        });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 7 — S04a (420–479, 14.00–16.00s): Wide attic workroom establishing reveal
  // ---------------------------------------------------------------------------
  if (shot === 7) {
    const walk = rigidWalk([0.1, 0, 1.85], [0.05, 0, 0.78], 2, u);
    const eye = blend([1.56, 1.88, 1.98], [1.24, 1.68, 1.18], e);
    const target = [-0.08, 0.96, -1.20];
    aim(eye, target, 48);
    overlayState.bloomPoints.push(
      { pos: [-0.38, 1.0, -1.25], radius: 240, inner: 'rgba(255,112,38,0.44)', mid: 'rgba(255,70,18,0.14)' },
      { pos: [-1.55, 1.68, -2.35], radius: 180, inner: 'rgba(130,188,238,0.30)', mid: 'rgba(84,132,188,0.10)' },
    );
    overlayState.steamPoints.push({ pos: [-0.38, 1.02, -1.25], count: 14, spread: 24, rise: 130, alpha: 0.22 });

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
          right: -0.78, left: 0.1, worried: true, figure: 0.62,
        });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.27, h[2]], 0.28);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 8 — S04b (480–601, 16.00–20.07s): HERO CLUE #2 — Red-hot iron boot-plates on stove!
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
      { pos: [-0.49, 1.01, -1.24], count: 16, spread: 24, rise: 165 * burst, alpha: Math.min(0.38, 0.24 * burst) },
      { pos: [-0.26, 1.01, -1.27], count: 14, spread: 22, rise: 145 * burst, alpha: Math.min(0.34, 0.21 * burst) },
    );

    return renderStage(f, 'warm-interior', {
      source: [-0.38, 1.04, -1.20], power: 2.8 * pulseHeat, fog: 0.018,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05 * pulseHeat);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.0 * pulseHeat);
      draw(sets.lampMesh, I, [-0.82, 1.06, -0.92], 0.28);
      return { quality: { shot, heads, ...overlayState } };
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
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 12 — S05d (762–779, 25.40–26.00s): Kiran reaction looking down from warrant!
  // ---------------------------------------------------------------------------
  if (shot === 12) {
    const pos = [0.34, 0, -0.22];
    const eye = [0.24, 1.56, -2.02];
    aim(eye, [pos[0], 1.42, pos[2]], 44);
    return renderStage(f, 'warm-interior', {
      source: [0.68, 1.25, -1.25], power: 1.42, lampRGB: SOFT_LAMP_RGB,
      keyRGB: SOFT_ATTIC_KEY, fillRGB: SOFT_ATTIC_FILL,
      contacts: [pos], fog: 0.018, exposure: 0.96,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: -0.18, target: [0.88, 0.96, -1.15],
          right: -0.68, left: 0.1, worried: true, browRaise: 0.025, figure: 0.62,
        });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 13 — S06a (780–844, 26.00–28.17s): Kiran whip-spins with lamp (SOFT amber + cool bounce!)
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
      // Point 7: softened warm lantern + cool slate-blue bounce so eyes & mouth read sharply!
      source: [0.58, 1.26, 0.85], power: 1.48, lampRGB: SOFT_LAMP_RGB,
      keyRGB: [0.64, 0.78, 0.94], fillRGB: [0.30, 0.44, 0.60],
      contacts: [pos], fog: 0.020, exposure: 0.96,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.02);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.02);
      if (layer >= 2) {
        const k = rigidAct(kiran, f, {
          position: pos, yaw: kYaw, target: lookTgt,
          right: -0.78, left: 0.14,
          worried: true, browRaise: 0.022, figure: 0.62,
        });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.27, h[2]], 0.28);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 14 — S06b (845–919, 28.17–30.67s): Edda in doorway (RIGID limbs!) holding yellow coat
  // ---------------------------------------------------------------------------
  if (shot === 14) {
    const pos = [0.0, 0, 1.98];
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
      if (layer >= 2) {
        const ed = rigidAct(edda, f, {
          position: pos, yaw: 0, target: eye,
          left: -1.10, right: -1.10, // rigid straight arms extended forward!
          worried: true, figure: 0.62,
        });
        heads.edda = project(ed.head);
        draw(sets.coatDrapedMesh, ry(0), [0.0, 0.90, 1.62], 0.14);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 15 — S07 (920–1075, 30.67–35.87s): RIGID FLASHBACK — straight legs! Plate press -> lift -> dry print!
  // ---------------------------------------------------------------------------
  if (shot === 15) {
    // Clear 3-beat physical mechanism:
    //  f920–958: glowing plate lowers onto wet glossy cobbles
    //  f958–1002: holds FLUSH touching wet cobbles while steam burst erupts!
    //  f1002–1040: lifts cleanly away revealing canonical flush matte bone-dry patch!
    const pressDown = ramp(f, 928, 958);
    const liftUp = ramp(f, 1002, 1038);
    const plateY = 0.016 + 0.24 * (1 - pressDown) + 0.32 * liftUp;
    const steamBurst = f >= 956 ? Math.max(0.75, 1.9 - (f - 956) * 0.012) : 0.35;
    const eye = blend([1.08, 1.28, -4.18], [0.86, 1.06, -3.78], e);
    const target = [-0.08, 0.42, -2.26];
    aim(eye, target, 46);
    overlayState.rain = 0.95;
    overlayState.bloomPoints.push(
      { pos: [0.0, plateY + 0.04, -2.35], radius: 220, inner: 'rgba(255,112,38,0.48)', mid: 'rgba(255,68,20,0.16)' },
    );
    overlayState.steamPoints.push({
      pos: [0.0, 0.04, -2.35], count: 18, spread: 34, rise: 155 * steamBurst, alpha: Math.min(0.42, 0.22 * steamBurst),
    });

    return renderStage(f, 'rainy-night', {
      source: [0.0, plateY + 0.18, -2.35], power: 2.9, fog: 0.036, rain: 0.85, wet: 1.0,
    }, () => {
      // Reveal canonical flush bone-dry patch the instant plate touches wet cobble!
      if (f >= 956) draw(sets.dryPrintMesh, I, [0.0, 0.004, -2.35], 0.26);
      sets.drawHotPlate([0.0, plateY, -2.35], 0.05, 1.06);
      sets.drawTongs([0.0, plateY + 0.032, -2.35], 0.05, 0.18);
      if (layer >= 2) {
        // Straight RIGID legs planted firmly beside cobbles — ZERO knee bend, ZERO pads!
        const edPos = [-0.56, 0, -2.02];
        rigidAct(edda, f, {
          position: edPos, yaw: -2.55, target: [0.0, 0.08, -2.35],
          left: -0.55, right: -0.62, worried: true,
        });
      }
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 16 — S08 (1076–1237, 35.87–41.27s): Wide escape down wet Selwick lane (rigid limbs + yellow coat!)
  // ---------------------------------------------------------------------------
  if (shot === 16) {
    const edWalk = rigidWalk([-1.85, 0, -2.45], [1.65, 0, -2.45], 6, u);
    const kiWalk = rigidWalk([-2.85, 0, -2.75], [0.55, 0, -2.75], 6, u);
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
      contacts: [edWalk.position, kiWalk.position], fog: 0.038, rain: 0.85, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      if (layer >= 2) {
        const sw = Math.sin(u * Math.PI * 12) * 0.35;
        rigidAct(edda, f, { ...edWalk, yaw: -Math.PI / 2, target: [3.5, 1.4, -2.4], left: sw, right: -sw });
        const k = rigidAct(kiran, f, {
          ...kiWalk, yaw: -Math.PI / 2, target: edWalk.position,
          left: -sw, right: sw, sleeveColor: yellowSleeves,
        });
        drawKiranYellowCoat(kiWalk.position, -Math.PI / 2);
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 17 — S09a (1238–1315, 41.27–43.87s): Malik hears splash (RIGID limbs, worried face!)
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
      draw(sets.ferryPassMesh, I, [0.96, 0.768, -2.42], 0.22);
      if (layer >= 2) {
        const m = rigidAct(malik, f, {
          position: mPos, yaw: mYaw,
          target: headTurn > 0.2 ? [3.2, 1.3, -1.8] : eye,
          right: -0.78, left: 0.1, worried: true, figure: 0.62,
        });
        heads.malik = project(m.head);
        const mh = m.arms.right.tip;
        draw(sets.malikLanternMesh, I, [mh[0], mh[1] - 0.16, mh[2]], 0.36);
      }
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 18 — S09b (1316–1342, 43.87–44.77s): Malik turns lantern beam OFF Kiran toward right wall!
  // ---------------------------------------------------------------------------
  if (shot === 18) {
    const mPos = [0.45, 0, -2.25];
    const swing = ramp(f, 1316, 1340);
    const mYaw = lerp(-0.35, -1.78, swing); // pivots cleanly toward brick wall (+X/+Z)!
    const lanternWorld = [
      mPos[0] + Math.cos(mYaw) * 0.40 - Math.sin(mYaw) * 0.42,
      1.05,
      mPos[2] - Math.sin(mYaw) * 0.40 - Math.cos(mYaw) * 0.42,
    ];
    const eye = blend([-0.65, 1.46, -4.85], [-0.45, 1.44, -4.75], e);
    const target = [0.65, 1.15, -2.35];
    aim(eye, target, 46);
    overlayState.rain = 0.85;
    overlayState.bloomPoints.push({ pos: lanternWorld, radius: 240, inner: 'rgba(255,214,132,0.50)', mid: 'rgba(255,152,48,0.16)' });

    return renderStage(f, 'rainy-night', {
      source: lanternWorld, power: 2.9,
      contacts: [mPos], fog: 0.036, rain: 0.78, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, I, [0.96, 0.768, -2.42], 0.22);
      if (layer >= 2) {
        const m = rigidAct(malik, f, {
          position: mPos, yaw: mYaw, target: [3.4, 1.25, -1.6],
          right: -0.92, left: -0.25, worried: true,
        });
        const mh = m.arms.right.tip;
        draw(sets.malikLanternMesh, I, [mh[0], mh[1] - 0.16, mh[2]], 0.36);
      }
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 19 — S09c (1343–1366, 44.77–45.57s): ISOLATED FERRY PASS insert on wet crate!
  // ---------------------------------------------------------------------------
  if (shot === 19) {
    const passX = lerp(0.96, 1.16, e);
    const eye = blend([1.08, 1.24, -3.12], [1.14, 1.16, -2.98], e);
    const target = [passX, 0.78, -2.42];
    aim(eye, target, 36);
    overlayState.rain = 0.80;
    overlayState.bloomPoints.push({ pos: [passX, 0.82, -2.42], radius: 115, inner: 'rgba(255,220,160,0.24)', mid: 'rgba(255,168,84,0.08)' });

    return renderStage(f, 'rainy-night', {
      source: [1.35, 1.45, -2.65], power: 2.5, fog: 0.032, rain: 0.75, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, ry(0.14), [passX, 0.768, -2.42], 0.28);
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 20 — S09d (1367–1393, 45.57–46.47s): Kiran in yellow coat slips past behind Malik!
  // ---------------------------------------------------------------------------
  if (shot === 20) {
    const mPos = [0.45, 0, -2.25];
    const kiWalk = rigidWalk([-1.15, 0, -3.28], [1.25, 0, -3.28], 2, u);
    const eye = blend([-0.95, 1.48, -5.55], [0.55, 1.42, -5.45], e);
    const target = [0.35, 1.08, -2.75];
    aim(eye, target, 46);
    overlayState.rain = 0.88;
    const lw = [1.02, 1.05, -2.05];
    overlayState.bloomPoints.push({ pos: lw, radius: 220, inner: 'rgba(255,210,126,0.42)', mid: 'rgba(255,148,46,0.14)' });

    return renderStage(f, 'rainy-night', {
      source: lw, power: 2.6, contacts: [mPos, kiWalk.position], fog: 0.036, rain: 0.80, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, ry(0.14), [1.16, 0.768, -2.42], 0.22);
      if (layer >= 2) {
        const m = rigidAct(malik, f, { position: mPos, yaw: -1.78, target: [3.4, 1.25, -1.6], right: -0.92, left: -0.15, worried: true });
        const mh = m.arms.right.tip;
        draw(sets.malikLanternMesh, I, [mh[0], mh[1] - 0.16, mh[2]], 0.36);
        const sw = Math.sin(u * Math.PI * 4) * 0.28;
        rigidAct(kiran, f, {
          ...kiWalk, yaw: -Math.PI / 2, target: [2.8, 1.2, -3.28],
          left: -sw, right: sw, sleeveColor: yellowSleeves,
        });
        drawKiranYellowCoat(kiWalk.position, -Math.PI / 2);
      }
      return { quality: { shot, heads, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // Cut 21 — S10a (1394–1499, 46.47–50.00s): Establish boat leaving pier!
  // ---------------------------------------------------------------------------
  if (shot === 21) {
    const boatZ = lerp(-3.65, -6.45, e);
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
    overlayState.steamPoints.push({ pos: [0.18, 0.03, -1.42], count: 14, spread: 22, rise: 135, alpha: 0.28 });

    return renderStage(f, 'cold-morning', {
      source: [1.48, 2.95, -1.5], power: 2.3, contacts: [kiPos], fog: 0.032, wet: 0.95, rain: 0.28,
    }, () => {
      draw(sets.pierSet, I, [0, 0, 0], 0);
      draw(sets.dryPrintMesh, I, [0.18, 0.014, -1.42], 0.28);
      draw(sets.boatMesh, I, [0, 0, boatZ], 0);
      if (layer >= 2) {
        rigidAct(kiran, f, { position: kiPos, yaw: Math.PI, target: [0.4, 7.6, 17.5], worried: true, sleeveColor: yellowSleeves });
        drawKiranYellowCoat(kiPos, Math.PI);
      }
      return { quality: { shot, heads, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // Cut 22 — S10b (1500–1634, 50.00–54.50s): FINAL SHOT — back on pier, steaming dry print + boat drifting away!
  // ---------------------------------------------------------------------------
  const boatZ = lerp(-6.45, -14.8, e);
  const eye = blend([0.82, 0.92, 0.28], [0.68, 0.86, 0.14], e);
  const target = [0.10, 0.16, -2.10];
  aim(eye, target, 46);
  const lanternPulse = 0.45 + 0.55 * Math.sin(ramp(f, 1540, 1595) * Math.PI);
  overlayState.rain = lerp(0.38, 0.18, e);
  overlayState.bloomPoints.push(
    { pos: [1.48, 2.95, -1.5], radius: 220, inner: 'rgba(255,208,128,0.42)', mid: 'rgba(255,148,46,0.14)' },
    { pos: [-0.85, 1.12, boatZ + 1.62], radius: 190 * (0.7 + 0.3 * (1 - e)), inner: 'rgba(255,212,130,0.52)', mid: 'rgba(255,152,52,0.16)' },
    { pos: [0.4, 7.6, 17.5], radius: 190 * (0.65 + 0.65 * lanternPulse), inner: 'rgba(255,196,92,0.54)', mid: 'rgba(255,138,38,0.18)' },
  );
  // Rich continuous curling steam over the last bone-dry footprint all the way to frame 1634!
  overlayState.steamPoints.push(
    { pos: [0.18, 0.03, -1.42], count: 22, spread: 28, rise: 195, alpha: 0.34 },
  );

  return renderStage(f, 'cold-morning', {
    source: [1.48, 2.95, -1.5], power: 2.3, fog: 0.034, wet: 0.96, rain: 0.22,
  }, () => {
    draw(sets.pierSet, I, [0, 0, 0], 0);
    // Hero final canonical flush bone-dry footprint steaming on wet dark pier planks!
    draw(sets.dryPrintMesh, I, [0.18, 0.014, -1.42], 0.28);
    // Boat visibly drifting away into pre-dawn harbor fog in background!
    draw(sets.boatMesh, I, [0, 0, boatZ], 0);
    if (layer >= 2) {
      const kiPos = [0.16, 0.12, boatZ + 1.02];
      rigidAct(kiran, f, { position: kiPos, yaw: Math.PI, target: [0.18, 0.2, -1.42], worried: true, sleeveColor: yellowSleeves });
      drawKiranYellowCoat(kiPos, Math.PI);
    }
    return { quality: { shot, heads, ...overlayState } };
  });
}, { overlay: renderOverlay });
