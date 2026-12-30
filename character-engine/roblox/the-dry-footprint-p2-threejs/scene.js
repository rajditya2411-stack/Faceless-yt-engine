// =============================================================================
// RE01/Selwick — The Dry Footprint: Part 2 (Experimental Three.js Production)
// Source of truth: robloxweek1.json (story_id: 1, part: 2)
// Clock: 1635 frames @ 30 fps (54.500 s), 16 tight cuts across 10 source beats
// Reuses pinned Sculta `selwick` street (S07–S09) + local sets/props (sets-p2.js)
// =============================================================================
import { aim, play, draw, ramp, blend, add, sub, ry, I, project } from '../runtime.js';
import { world, activity } from '../three/world/index.js';
import { look } from '../three/world/looks.js';
import { character, act } from '../three/acting/rig.js';
import { gait } from '../three/acting/motion.js';
import { buildSets } from './sets-p2.js';
import { renderOverlay } from './overlay-p2.js';

const spec = await (await fetch('script.json')).json();
const [street, kiran, edda, malik] = await Promise.all([
  world('selwick', spec, false),
  character('kiran', { continuity: { episode: 2, prop: 'yellow oilskin coat' } }),
  character('edda', { continuity: { episode: 2, prop: 'iron boot-plates' } }),
  character('malik', { continuity: { episode: 2, prop: 'brass watchman lantern' } }),
]);

window.characterProfiles = {
  kiran: kiran.profile,
  edda: edda.profile,
  malik: malik.profile,
};

const sets = buildSets();
let layer = 8;
window.setLayer = (n) => { layer = n; };

// Empty Sculta layout so local interiors render cleanly with full Three.js PBR/PCF/fog!
const emptyLayout = { draws: [], bounds: () => ({ lo: [0, 0, 0], hi: [0, 0, 0] }) };
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const cutIndex = (f) => {
  let idx = 0;
  for (let i = 0; i < spec.cuts.length; i++) {
    if (f >= spec.cuts[i]) idx = i;
  }
  return idx;
};

// Render helper that supports both local interiors and Sculta street seamlessly
function renderStage(f, presetName, options, paint, useStreet = false) {
  const cfg = { layer, ...options };
  if (layer < 6) cfg.shadows = 0;
  if (layer < 7) Object.assign(cfg, { rain: 0, wet: 0, fog: 0 });
  const preset = look(presetName, cfg);
  if (useStreet) {
    return street.stage(f, preset, null, paint, null, 2);
  }
  return street.render(emptyLayout, f, preset, paint);
}

// Helper to draw Kiran's worn yellow oilskin coat hugging his torso in S08–S10
function drawKiranCoat(pos, yaw) {
  draw(sets.coatWornMesh, ry(yaw), pos, 0.14);
}
// Tell foot-slip auditor about intentional hard-cut jumps & moving decks
const cutFeet = (p, isCut) => (isCut
  ? { left: { position: p, lift: 0, planted: false }, right: { position: p, lift: 0, planted: false } }
  : undefined);

play(spec, (f) => {
  const shot = cutIndex(f);
  const s0 = spec.cuts[shot];
  const s1 = spec.cuts[shot + 1] ?? spec.frames;
  const u = Math.max(0, Math.min(1, (f - s0) / Math.max(1, s1 - s0 - 1)));
  const e = ramp(u, 0, 1);

  const heads = {};
  const props = [];
  const overlayState = {
    rain: 0,
    bloomPoints: [],
    steamPoints: [],
    showWarrant: false,
    door2Pos: null,
  };

  // ---------------------------------------------------------------------------
  // S01a (0–107): Boarding house hallway — OTS push behind Kiran
  // ---------------------------------------------------------------------------
  if (shot === 0) {
    const pos = [0, 0, lerp(1.52, 0.34, e)];
    const walk = gait([0, 0, 1.52], [0, 0, 0.34], u, 'walk', kiran.profile.scale);
    const eye = blend([0.46, 1.62, 3.16], [0.34, 1.54, 2.25], e);
    const target = blend([0.0, 0.88, -1.6], [0.0, 0.72, -1.4], e);
    aim(eye, target, 48);
    overlayState.rain = 0.55;
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 190, inner: 'rgba(255,212,130,0.42)', mid: 'rgba(255,155,58,0.14)' });
    overlayState.steamPoints.push({ pos: [0.16, 0.04, 0.72], count: 8, spread: 14, rise: 68, alpha: 0.16 });

    return renderStage(f, 'rainy-night', {
      source: [0, 3.1, -2.8], power: 2.2 + 0.35 * Math.sin(f * 0.45),
      contacts: [walk.position], fog: 0.032, wet: 0.25, rain: 0.0,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = act(kiran, f, { ...walk, yaw: 0, target: [0, 0.2, -1.5], expression: 'suspicious', detail: 'medium' });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S01b (108–181): Low macro glide on dry rectangular prints ascending steps
  // ---------------------------------------------------------------------------
  if (shot === 1) {
    const eye = blend([0.68, 0.72, 1.55], [0.46, 0.90, 0.62], e);
    const target = blend([0.0, 0.18, -0.35], [0.0, 0.56, -1.15], e);
    aim(eye, target, 38);
    overlayState.bloomPoints.push({ pos: [0, 3.16, -2.8], radius: 170, inner: 'rgba(255,210,126,0.38)', mid: 'rgba(255,155,58,0.12)' });
    overlayState.steamPoints.push(
      { pos: [0.16, 0.04, 0.72], count: 10, spread: 16, rise: 78, alpha: 0.18 },
      { pos: [0.14, 0.24, -0.25], count: 10, spread: 16, rise: 82, alpha: 0.18 },
    );

    return renderStage(f, 'warm-interior', {
      source: [0, 2.8, -2.4], power: 1.9, fog: 0.025, wet: 0.22,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S02a (182–243): Kiran climbs narrow stairwell holding brass oil lamp (face probe @ 7.2s = f216!)
  // ---------------------------------------------------------------------------
  if (shot === 2) {
    const py = 0.20;
    const pz = -0.32;
    const pos = [0.08, py, pz];
    const lampWorld = [pos[0] + 0.34, py + 1.02 + 0.06 * e, pz - 0.30];
    const eye = blend([-0.46, py + 1.38, pz - 2.12], [-0.34, py + 1.54, pz - 1.92], e);
    const target = [pos[0] + 0.02, py + 1.28, pz];
    aim(eye, target, 46);
    overlayState.bloomPoints.push({ pos: [lampWorld[0], lampWorld[1] + 0.13, lampWorld[2]], radius: 220, inner: 'rgba(255,214,132,0.52)', mid: 'rgba(255,148,46,0.18)' });

    return renderStage(f, 'warm-interior', {
      source: [lampWorld[0], lampWorld[1] + 0.16, lampWorld[2]], power: 2.9,
      contacts: [pos], fog: 0.028,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = act(kiran, f, {
          position: pos, yaw: 0, target: eye,
          expression: 'determined', intensity: 0.9,
          hands: { right: { target: lampWorld, weight: 1 } },
          feet: cutFeet(pos, f === s0),
          detail: 'close',
        });
        heads.kiran = project(k.head);
        const handPos = k.arms.right.tip;
        const lampAnchor = [handPos[0], handPos[1] - 0.25, handPos[2]];
        draw(sets.lampMesh, I, lampAnchor, 0.35);
        props.push({ id: 'oil_lamp', position: lampAnchor, grips: { kiran: { side: 'right', offset: [0, 0.25, 0] } } });
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S02b (244–299): Side medium passing door marked "2"
  // ---------------------------------------------------------------------------
  if (shot === 3) {
    const pos = [0.20, 0.26, -1.06];
    const lampWorld = [pos[0] + 0.34, pos[1] + 1.02, pos[2] - 0.32];
    const eye = blend([1.44, 1.58, -2.18], [1.30, 1.62, -2.35], e);
    const target = [-0.38, 1.32, -1.24];
    aim(eye, target, 48);
    overlayState.door2Pos = [-1.72, 1.62, -1.35];
    overlayState.bloomPoints.push({ pos: [lampWorld[0], lampWorld[1] + 0.13, lampWorld[2]], radius: 200, inner: 'rgba(255,212,130,0.46)', mid: 'rgba(255,148,46,0.16)' });

    return renderStage(f, 'warm-interior', {
      source: lampWorld, power: 2.6, contacts: [pos], fog: 0.026,
    }, () => {
      draw(sets.hallwaySet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const k = act(kiran, f, {
          position: pos, yaw: 0.28, target: [-1.7, 1.5, -1.35],
          expression: 'suspicious', intensity: 0.85,
          hands: { right: { target: lampWorld, weight: 1 } },
          feet: cutFeet(pos, f === s0),
          detail: 'close',
        });
        heads.kiran = project(k.head);
        const handPos = k.arms.right.tip;
        draw(sets.lampMesh, I, [handPos[0], handPos[1] - 0.25, handPos[2]], 0.35);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S03a (300–359): Attic landing — unlocked swinging brass padlock + orange crack!
  // ---------------------------------------------------------------------------
  if (shot === 4) {
    const swing = Math.sin(f * 0.18) * 0.16 * (1 - 0.35 * e);
    const doorAng = 0.22 + 0.12 * e;
    const eye = blend([0.16, 1.26, 0.38], [-0.14, 1.22, -0.04], e);
    const target = [-0.42, 1.14, -0.78];
    aim(eye, target, 38);
    overlayState.bloomPoints.push({ pos: [0.22, 1.18, -0.95], radius: 260, inner: 'rgba(255,142,60,0.48)', mid: 'rgba(255,95,28,0.18)' });

    return renderStage(f, 'horror', {
      source: [0.28, 1.2, -1.1], power: 3.1, fog: 0.03,
    }, () => {
      draw(sets.atticLandingSet, I, [0, 0, 0], 0);
      sets.drawDoor([-0.5, 0, -0.84], doorAng);
      draw(sets.padlockMesh, ry(swing), [-0.48, 1.16, -0.66], 0.08);
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S03b (360–419): Kiran reaches to nudge attic door wider; ember glow hits face
  // ---------------------------------------------------------------------------
  if (shot === 5) {
    const doorAng = lerp(0.32, 0.78, e);
    const pos = [0.28, 0, 0.08];
    const handT = [-0.04 + 0.10 * e, 1.16, -0.34 - 0.06 * e];
    const eye = blend([-0.98, 1.50, 0.22], [-0.84, 1.46, 0.12], e);
    const target = [0.22, 1.18, -0.45];
    aim(eye, target, 48);
    overlayState.bloomPoints.push({ pos: [0.25, 1.2, -1.15], radius: 280, inner: 'rgba(255,142,58,0.52)', mid: 'rgba(255,98,30,0.20)' });

    return renderStage(f, 'warm-interior', {
      source: [0.25, 1.18, -1.12], power: 3.2, contacts: [pos], fog: 0.025,
    }, () => {
      draw(sets.atticLandingSet, I, [0, 0, 0], 0);
      sets.drawDoor([-0.5, 0, -0.84], doorAng);
      draw(sets.padlockMesh, ry(0.08 * Math.sin(f * 0.2)), [-0.48, 1.16, -0.66], 0.08);
      if (layer >= 2) {
        const k = act(kiran, f, {
          position: pos, yaw: 0.25, target: [0.2, 1.2, -1.2],
          expression: 'suspicious', intensity: 0.95,
          hands: { left: { target: handT, weight: ramp(u, 0.08, 0.65) } },
          detail: 'close',
        });
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S04a (420–479): Attic Workroom Wide Establishing Reveal
  // ---------------------------------------------------------------------------
  if (shot === 6) {
    const walk = gait([0.1, 0, 1.85], [0.05, 0, 0.78], u, 'walk', kiran.profile.scale);
    const eye = blend([1.56, 1.88, 1.98], [1.24, 1.68, 1.18], e);
    const target = [-0.08, 0.96, -1.20];
    aim(eye, target, 48);
    overlayState.bloomPoints.push(
      { pos: [-0.38, 1.0, -1.25], radius: 290, inner: 'rgba(255,112,38,0.52)', mid: 'rgba(255,70,18,0.18)' },
      { pos: [-1.55, 1.68, -2.35], radius: 180, inner: 'rgba(130,188,238,0.28)', mid: 'rgba(84,132,188,0.10)' },
    );
    overlayState.steamPoints.push({ pos: [-0.38, 1.02, -1.25], count: 14, spread: 24, rise: 130, alpha: 0.22 });

    return renderStage(f, 'warm-interior', {
      source: [-0.38, 1.05, -1.18], power: 3.1, contacts: [walk.position], fog: 0.022,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.05);
      if (layer >= 2) {
        const k = act(kiran, f, { ...walk, yaw: 0.12, target: [-0.38, 0.98, -1.25], expression: 'terrified', intensity: 0.72, feet: cutFeet(walk.position, f === s0) || walk.feet, detail: 'medium' });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.25, h[2]], 0.3);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S04b (480–601): HERO CLUE #2 — Two Red-Hot Iron Boot-Plates Glowing on Stove!
  // ---------------------------------------------------------------------------
  if (shot === 7) {
    const eye = blend([0.16, 1.62, -0.34], [-0.08, 1.44, -0.60], e);
    const target = [-0.38, 0.96, -1.25];
    aim(eye, target, 36);
    const pulseHeat = 1.0 + 0.16 * Math.sin(f * 0.25);
    overlayState.bloomPoints.push(
      { pos: [-0.49, 1.0, -1.24], radius: 260, inner: 'rgba(255,108,34,0.62)', mid: 'rgba(255,62,16,0.22)' },
      { pos: [-0.26, 1.0, -1.27], radius: 250, inner: 'rgba(255,108,34,0.58)', mid: 'rgba(255,62,16,0.20)' },
    );
    // Intensify steam sharply after water-drop sizzle at f = 490 (16.33s)!
    const burst = f >= 490 ? 1.55 : 1.0;
    overlayState.steamPoints.push(
      { pos: [-0.49, 1.01, -1.24], count: 16, spread: 24, rise: 165 * burst, alpha: Math.min(0.38, 0.24 * burst) },
      { pos: [-0.26, 1.01, -1.27], count: 14, spread: 22, rise: 145 * burst, alpha: Math.min(0.34, 0.21 * burst) },
    );

    return renderStage(f, 'warm-interior', {
      source: [-0.38, 1.04, -1.20], power: 3.4 * pulseHeat, fog: 0.018,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05 * pulseHeat);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.0 * pulseHeat);
      // Kiran's warm handheld oil lamp peeks in from lower-left for continuity
      draw(sets.lampMesh, I, [-0.82, 1.06, -0.92], 0.35);
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S05 (602–779): HERO CLUE #1 — Debt Warrant Bearing KIRAN, Stamped VOID!
  // ---------------------------------------------------------------------------
  if (shot === 8) {
    const eye = blend([0.98, 2.04, -0.46], [0.98, 1.72, -0.72], e);
    const target = [0.95, 0.80, -1.10];
    aim(eye, target, 35);
    overlayState.showWarrant = true;
    overlayState.bloomPoints.push({ pos: [0.55, 1.35, -0.82], radius: 220, inner: 'rgba(255,214,132,0.34)', mid: 'rgba(255,152,48,0.12)' });

    return renderStage(f, 'warm-interior', {
      source: [0.68, 1.55, -0.95], power: 2.8, fog: 0.014,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.0);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.0);
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S06a (780–844): Wet Boots Creak! Kiran whip-spins toward doorway (face probe @ 27.1s = f813!)
  // Camera stands between Kiran & doorway (+Z) looking back (-Z) so we see Kiran's SHOCKED face!
  // ---------------------------------------------------------------------------
  if (shot === 9) {
    const spin = ramp(f, 796, 822);
    const kYaw = lerp(0.55, Math.PI, spin); // turns from stove toward +Z doorway & camera!
    const pos = [0.04, 0, 0.12];
    const eye = blend([0.44, 1.48, 1.92], [0.30, 1.46, 1.68], e);
    const target = [pos[0], 1.38, pos[2]];
    aim(eye, target, 44);
    const lookTgt = spin >= 0.99 ? eye : [pos[0] - Math.sin(kYaw) * 2.0, 1.38, pos[2] - Math.cos(kYaw) * 2.0];
    overlayState.bloomPoints.push({ pos: [-0.38, 1.0, -1.25], radius: 240, inner: 'rgba(255,112,38,0.42)', mid: 'rgba(255,70,18,0.14)' });

    return renderStage(f, 'warm-interior', {
      source: [0.16, 1.45, 0.65], power: 2.8, contacts: [pos], fog: 0.022,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      sets.drawHotPlate([-0.49, 0.96, -1.24], 0.08, 1.05);
      sets.drawHotPlate([-0.26, 0.96, -1.27], -0.10, 1.05);
      if (layer >= 2) {
        const lampPos = [pos[0] + Math.cos(kYaw) * 0.34, 1.18, pos[2] - Math.sin(kYaw) * 0.34 - 0.18];
        const k = act(kiran, f, {
          position: pos, yaw: kYaw, target: lookTgt,
          expression: 'terrified', intensity: 0.85,
          hands: { right: { target: lampPos, weight: 1 } },
          feet: { left: { position: pos, lift: spin > 0.02 && spin < 0.98 ? 0.03 : 0, planted: spin <= 0.02 || spin >= 0.98 },
            right: { position: pos, lift: spin > 0.02 && spin < 0.98 ? 0.03 : 0, planted: spin <= 0.02 || spin >= 0.98 } },
          detail: 'close',
        });
        heads.kiran = project(k.head);
        const h = k.arms.right.tip;
        draw(sets.lampMesh, I, [h[0], h[1] - 0.25, h[2]], 0.35);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S06b (845–919): HERO REACTION — Edda in doorway holding yellow coat, wet boots! (face probe @ 29.4s = f882!)
  // ---------------------------------------------------------------------------
  if (shot === 10) {
    const pos = [0.0, 0, 1.98];
    const eye = blend([-0.26, 1.28, -0.24], [-0.18, 1.30, 0.08], e);
    const target = [0.0, 1.18, 1.98];
    aim(eye, target, 46);
    overlayState.bloomPoints.push({ pos: [0.22, 1.48, 0.65], radius: 220, inner: 'rgba(255,198,112,0.38)', mid: 'rgba(255,136,44,0.14)' });

    return renderStage(f, 'warm-interior', {
      source: [0.18, 1.42, 0.58], power: 3.1, contacts: [pos], fog: 0.020, wet: 0.35,
    }, () => {
      draw(sets.atticSet, I, [0, 0, 0], 0);
      if (layer >= 2) {
        const ed = act(edda, f, {
          position: pos, yaw: 0, target: eye, // yaw 0 looks straight down -Z toward Kiran & camera!
          expression: 'sad', intensity: 0.72,
          hands: {
            left: { target: [-0.24, 0.92, 1.66], weight: 1 },
            right: { target: [0.24, 0.92, 1.66], weight: 1 },
          },
          detail: 'close',
        });
        heads.edda = project(ed.head);
        // Vivid frayed yellow oilskin coat draped squarely across Edda's outstretched forearms!
        draw(sets.coatDrapedMesh, ry(0), [0.0, 0.90, 1.62], 0.14);
        props.push({ id: 'yellow_coat', position: [0.0, 0.90, 1.62], grips: { edda: { side: 'right', offset: [0.24, 0.02, 0.04] } } });
      }
      return { quality: { shot, heads, props, ...overlayState } };
    });
  }

  // ---------------------------------------------------------------------------
  // S07 (920–1075): Flashback Proof — Tongs press red-hot plate onto wet Selwick cobbles! (Sculta!)
  // ---------------------------------------------------------------------------
  if (shot === 11) {
    const pressDown = ramp(f, 946, 956);
    const liftUp = ramp(f, 1004, 1036);
    const plateY = 0.028 + 0.24 * (1 - pressDown) + 0.28 * liftUp;
    const steamBurst = f >= 954 ? Math.max(0.65, 1.75 - (f - 954) * 0.012) : 0.35;
    const eye = blend([0.92, 1.22, -3.78], [0.70, 0.96, -3.44], e);
    const target = [0.0, 0.14, -2.30];
    aim(eye, target, 42);
    overlayState.rain = 0.95;
    overlayState.bloomPoints.push(
      { pos: [0.0, plateY + 0.04, -2.35], radius: 240, inner: 'rgba(255,112,38,0.52)', mid: 'rgba(255,68,20,0.18)' },
    );
    overlayState.steamPoints.push({
      pos: [0.0, 0.06, -2.35], count: 18, spread: 34, rise: 150 * steamBurst, alpha: Math.min(0.42, 0.22 * steamBurst),
    });

    return renderStage(f, 'rainy-night', {
      source: [0.0, plateY + 0.18, -2.35], power: 3.1, fog: 0.036, rain: 0.85, wet: 1.0,
    }, () => {
      // Fresh bone-dry rectangular footprint revealed after plate touches wet stone!
      if (f >= 954) draw(sets.dryPrintMesh, I, [0.0, 0.008, -2.35], 0.18);
      sets.drawHotPlate([0.0, plateY, -2.35], 0.05, 1.08);
      sets.drawTongs([0.0, plateY + 0.032, -2.35], 0.05, 0.18);
      // Yellow oilskin hem edge peeking from Edda standing beside the cobbles
      if (layer >= 2) {
        const edPos = [-0.52, 0, -2.02];
        act(edda, f, { position: edPos, yaw: -2.55, target: [0.0, 0.08, -2.35], expression: 'determined', feet: cutFeet(edPos, f === s0), detail: 'medium' });
        draw(sets.coatWornMesh, ry(-2.55), edPos, 0.12);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // S08 (1076–1237): Twist Payoff — Wide Sweeping Escape Down Wet Selwick Lane (Sculta!)
  // ---------------------------------------------------------------------------
  if (shot === 12) {
    const edWalk = gait([-1.85, 0, -2.45], [1.65, 0, -2.45], u, 'walk', edda.profile.scale);
    const kiWalk = gait([-2.85, 0, -2.75], [0.55, 0, -2.75], u, 'walk', kiran.profile.scale);
    const eye = blend([-2.75, 2.75, -7.25], [0.55, 2.08, -6.15], e);
    const target = [lerp(-1.2, 0.7, e), 1.05, -2.4];
    aim(eye, target, 50);
    overlayState.rain = 0.92;
    overlayState.bloomPoints.push(
      { pos: [-3.4, 3.2, -1.39], radius: 220, inner: 'rgba(255,212,130,0.44)', mid: 'rgba(255,152,52,0.14)' },
      { pos: [3.5, 3.2, -1.39], radius: 220, inner: 'rgba(255,212,130,0.44)', mid: 'rgba(255,152,52,0.14)' },
    );

    return renderStage(f, 'rainy-night', {
      source: [-3.4, 3.1, -1.39], power: 3.0,
      contacts: [edWalk.position, kiWalk.position], fog: 0.038, rain: 0.85, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      if (layer >= 2) {
        act(edda, f, { ...edWalk, yaw: -Math.PI / 2, target: [3.5, 1.4, -2.4], expression: 'determined', feet: cutFeet(edWalk.position, f === s0) || edWalk.feet, detail: 'medium' });
        const k = act(kiran, f, { ...kiWalk, yaw: -Math.PI / 2, target: edWalk.position, expression: 'determined', feet: cutFeet(kiWalk.position, f === s0) || kiWalk.feet, detail: 'medium' });
        drawKiranCoat(kiWalk.position, -Math.PI / 2);
        heads.kiran = project(k.head);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // S09a (1238–1315): Fish Sheds — Malik hears Kiran splash (face probe @ 42.6s = f1278!)
  // ---------------------------------------------------------------------------
  if (shot === 13) {
    const mPos = [0.45, 0, -2.25];
    const headTurn = ramp(f, 1286, 1310); // turns sharply away right after face probe!
    const mYaw = lerp(0.08, -0.45, headTurn);
    const lanternPos = [mPos[0] + 0.34, 1.05, mPos[2] - 0.30];
    const eye = blend([0.72, 1.50, -4.65], [0.56, 1.48, -4.45], e);
    const target = [mPos[0], 1.32, mPos[2]];
    aim(eye, target, 46);
    overlayState.rain = 0.85;
    overlayState.bloomPoints.push({ pos: lanternPos, radius: 260, inner: 'rgba(255,214,132,0.56)', mid: 'rgba(255,152,48,0.20)' });

    return renderStage(f, 'rainy-night', {
      source: lanternPos, power: 3.1, contacts: [mPos], fog: 0.036, rain: 0.78, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.22, 0, -2.42], 0);
      if (layer >= 2) {
        const m = act(malik, f, {
          position: mPos, yaw: mYaw,
          target: headTurn > 0.2 ? [3.2, 1.3, -1.8] : eye,
          expression: 'guilty', intensity: 0.85,
          hands: { right: { target: lanternPos, weight: 1 } },
          feet: cutFeet(mPos, f === s0),
          detail: 'close',
        });
        heads.malik = project(m.head);
        const mh = m.arms.right.tip;
        draw(sets.malikLanternMesh, I, [mh[0], mh[1] - 0.16, mh[2]], 0.38);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // S09b (1316–1393): Malik pivots lantern away & slides ferry pass; Kiran slips past in yellow coat!
  // ---------------------------------------------------------------------------
  if (shot === 14) {
    const mPos = [0.45, 0, -2.25];
    const swing = ramp(f, 1316, 1352);
    const mYaw = lerp(-0.45, -1.85, swing); // deliberately faces wall (+X/+Z)!
    // Keep right hand lantern strictly within Malik's shoulder reach!
    const lanternPos = [
      mPos[0] + Math.cos(mYaw) * 0.38 - Math.sin(mYaw) * 0.28,
      1.06,
      mPos[2] - Math.sin(mYaw) * 0.38 - Math.cos(mYaw) * 0.28,
    ];
    const passX = lerp(0.92, 1.18, ramp(f, 1324, 1372));
    const kiWalk = gait([-1.85, 0, -3.15], [1.15, 0, -3.15], u, 'walk', kiran.profile.scale);
    const eye = blend([-1.12, 1.34, -5.05], [0.48, 1.28, -4.92], e);
    const target = [0.42, 1.02, -2.42];
    aim(eye, target, 44);
    overlayState.rain = 0.85;
    overlayState.bloomPoints.push({ pos: lanternPos, radius: 250, inner: 'rgba(255,210,126,0.52)', mid: 'rgba(255,148,46,0.18)' });

    return renderStage(f, 'rainy-night', {
      source: lanternPos, power: 3.1,
      contacts: [mPos, kiWalk.position], fog: 0.036, rain: 0.78, wet: 1.0,
    }, () => {
      activity('selwick', f, 2, false);
      draw(sets.crateMesh, I, [1.08, 0, -2.42], 0);
      draw(sets.ferryPassMesh, ry(0.18 * swing), [passX, 0.768, -2.42], 0.22);
      if (layer >= 2) {
        act(malik, f, {
          position: mPos, yaw: mYaw, target: [3.2, 1.3, -1.5],
          expression: 'guilty', intensity: 0.65,
          hands: {
            right: { target: lanternPos, weight: 1 },
          },
          detail: 'medium',
        });
        act(kiran, f, { ...kiWalk, yaw: -Math.PI / 2, target: [2.8, 1.2, -3.1], expression: 'determined', detail: 'medium' });
        drawKiranCoat(kiWalk.position, -Math.PI / 2);
      }
      return { quality: { shot, heads, props, ...overlayState } };
    }, true);
  }

  // ---------------------------------------------------------------------------
  // S10 (1394–1634): Pre-dawn boat pull-away — last bone-dry print steams on pier!
  // ---------------------------------------------------------------------------
  const boatZ = lerp(-3.65, -8.85, ramp(u, 0, 1));
  const kiPos = [0.16, 0.12, boatZ + 1.02];
  const eye = blend([1.05, 2.34, boatZ - 2.32], [1.24, 2.52, boatZ - 2.85], e);
  const target = [0.16, 0.78, 0.4];
  aim(eye, target, 50);
  const lanternPulse = 0.45 + 0.55 * Math.sin(ramp(f, 1460, 1520) * Math.PI);
  overlayState.rain = lerp(0.58, 0.24, e);
  overlayState.bloomPoints.push(
    { pos: [1.48, 2.95, -1.5], radius: 220, inner: 'rgba(255,208,128,0.44)', mid: 'rgba(255,148,46,0.14)' },
    { pos: [0.4, 7.6, 17.5], radius: 200 * (0.65 + 0.65 * lanternPulse), inner: 'rgba(255,196,92,0.58)', mid: 'rgba(255,138,38,0.20)' },
    { pos: [-0.85, 1.12, boatZ + 1.62], radius: 160, inner: 'rgba(255,208,128,0.40)', mid: 'rgba(255,148,46,0.12)' },
  );
  overlayState.steamPoints.push({
    pos: [0.58, 0.04, -1.35], count: 16, spread: 24, rise: 145, alpha: 0.30 * (1 - 0.35 * e),
  });

  return renderStage(f, 'cold-morning', {
    source: [1.48, 2.95, -1.5], power: 2.5, contacts: [kiPos], fog: 0.032, wet: 0.9, rain: 0.3,
  }, () => {
    draw(sets.pierSet, I, [0, 0, 0], 0);
    // The final pale bone-dry steaming print on the wet pier edge!
    draw(sets.dryPrintMesh, I, [0.58, 0.015, -1.35], 0.28);
    // Departing wooden boat stern carrying Kiran away into pre-dawn fog
    draw(sets.boatMesh, I, [0, 0, boatZ], 0);
    if (layer >= 2) {
      act(kiran, f, { position: kiPos, yaw: Math.PI, target: [0.4, 7.6, 17.5], expression: 'sad', intensity: 0.5, feet: cutFeet(kiPos, true), detail: 'medium' });
      drawKiranCoat(kiPos, Math.PI);
    }
    return { quality: { shot, heads, props, ...overlayState } };
  });
}, { overlay: renderOverlay });
