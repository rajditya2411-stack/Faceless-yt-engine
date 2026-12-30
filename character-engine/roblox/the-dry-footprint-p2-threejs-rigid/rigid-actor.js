// =============================================================================
// Classic Rigid Roblox Performer Adapter (Three.js PBR + Straight Single-Block Limbs)
// Every arm and leg is ONE rigid GLB block rotating ONLY at shoulder or hip.
// Zero elbows, zero knees, zero joints, zero seams, zero pads.
// Preserves head turns, gaze tracking, blinks, worried frown, costumes & face probes.
// =============================================================================
import { actor, draw, point, prod, mul, add, sub, norm, dot, blend, I, ry, rx, registerPerformance } from '../runtime.js';

const rz = (a) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

let hiddenFeature = null;
window.hideFeature = (val) => { hiddenFeature = val; };

const zero = [0, 0, 0];
const attach = (parent, pivot, basis) => {
  const full = prod(parent.basis, basis);
  return { basis: full, offset: sub(add(parent.offset, mul(parent.basis, pivot)), mul(full, pivot)) };
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Profiles loaded from cast.json solely for blinkPhase / tempo / scale continuity
const castProfiles = fetch(new URL('../three/acting/cast.json', import.meta.url)).then((r) => r.json());

export async function rigidCharacter(id, { continuity = {} } = {}) {
  const profile = (await castProfiles)[id];
  if (!profile?.model) throw Error('Unknown cast ID ' + id);
  const rig = await actor(id, { separateFace: true });
  return {
    rig,
    id,
    profile: { ...profile, continuity: { ...profile.continuity, ...continuity } },
    pivots: rig.pivots,
    bounds: rig.bounds,
    geometry: rig.geometry,
  };
}

// Compute world-space hand tip for a rigid straight arm rotated at shoulder by (pitch, roll)
export function rigidHandWorld(rc, position, yaw, side, pitch = 0, roll = 0, lean = zero) {
  const root = { basis: ry(yaw), offset: add(position, lean) };
  const arm = side + '_arm';
  const b = rc.bounds[arm + '_hand'] || rc.bounds[arm];
  const tipLocal = [
    (b.lo[0] + b.hi[0]) * 0.5,
    b.lo[1] + 0.04,
    (b.lo[2] + b.hi[2]) * 0.5,
  ];
  const rot = roll ? prod(rx(pitch), rz(roll)) : rx(pitch);
  const j = attach(root, rc.pivots[arm], rot);
  return point(j, tipLocal);
}

// Multi-step rigid walk cycle along straight line (uses only straight hip rotation!)
export function rigidWalk(start, end, steps, progress, maxStride = 0.22, liftHeight = 0.07) {
  const u = clamp(progress);
  const phase = u * Math.PI * 2 * steps;
  const damp = Math.min(1, Math.min(u, 1 - u) * 8);
  return {
    position: blend(start, end, u),
    legs: {
      left: { advance: Math.sin(phase) * maxStride * damp, lift: Math.max(0, Math.cos(phase)) * liftHeight * damp },
      right: { advance: -Math.sin(phase) * maxStride * damp, lift: Math.max(0, -Math.cos(phase)) * liftHeight * damp },
    },
  };
}

// Draw a classic straight-limb Roblox actor into the active Three.js scene
export function rigidAct(rc, f, o = {}) {
  const { rig, id, profile: prof, pivots: p, bounds: b } = rc;
  const {
    position = [0, 0, 0],
    yaw = 0,
    target = null,
    left = 0,
    right = 0,
    leftRoll = 0,
    rightRoll = 0,
    legs = null,
    worried = false,
    browTilt = 0,      // radians tilt on eyebrows (+ = worried/sad, - = fierce)
    browRaise = 0,     // metres vertical brow offset
    lean = zero,
    torsoPitch = 0,    // slight forward lean at waist (rigid torso only)
    blink = null,
    sleeveColor = null, // optional yellow oilskin cuff/sleeve wrap on straight arms (no joints!)
    figure = 0.68,
    idOverride = null,
  } = o;

  const actorId = idOverride || id;
  const baseBasis = torsoPitch ? prod(ry(yaw), rx(torsoPitch)) : ry(yaw);
  const root = { basis: baseBasis, offset: add(position, lean) };
  const joints = { torso: root };

  const armsTrace = {};
  const feetTrace = {};

  for (const side of ['left', 'right']) {
    const sign = side === 'left' ? -1 : 1;
    // --- RIGID SINGLE-BLOCK LEG (hip rotation ONLY, zero knee bend!) ---
    const legKey = side + '_leg';
    const legB = b[legKey + '_sole'] || b[legKey];
    const { advance = 0, lift = 0 } = legs?.[side] ?? {};
    const legLen = p[legKey][1] - legB.lo[1];
    const clampedAdv = Math.max(-legLen * 0.85, Math.min(legLen * 0.85, advance));
    const hipAng = Math.asin(clampedAdv / legLen);
    const jLeg = attach({ basis: ry(yaw), offset: position }, p[legKey], rx(hipAng));
    const bottom = () => Math.min(...[legB.lo[2], legB.hi[2]].map((z) => point(jLeg, [p[legKey][0], legB.lo[1], z])[1]));
    jLeg.offset[1] += position[1] - bottom() + lift;
    joints[legKey] = jLeg;

    const soleWorld = point(jLeg, [p[legKey][0], legB.lo[1], (legB.lo[2] + legB.hi[2]) * 0.5]);
    const hipWorld = point(jLeg, p[legKey]);
    feetTrace[side] = {
      tip: soleWorld,
      mid: blend(hipWorld, soleWorld, 0.5),
      sole: soleWorld,
      floor: position[1],
      planted: lift < 0.002,
      angle: Math.abs(hipAng),
    };

    // --- RIGID SINGLE-BLOCK ARM (shoulder rotation ONLY, zero elbow bend!) ---
    const armKey = side + '_arm';
    const pitch = side === 'left' ? left : right;
    const roll = side === 'left' ? leftRoll : rightRoll;
    const armRot = roll ? prod(rx(pitch), rz(roll * sign)) : rx(pitch);
    const jArm = attach(root, p[armKey], armRot);
    joints[armKey] = jArm;

    const handB = b[armKey + '_hand'] || b[armKey];
    const handTip = point(jArm, [
      (handB.lo[0] + handB.hi[0]) * 0.5,
      handB.lo[1] + 0.03,
      (handB.lo[2] + handB.hi[2]) * 0.5,
    ]);
    const shoulderWorld = point(jArm, p[armKey]);
    armsTrace[side] = {
      tip: handTip,
      mid: blend(shoulderWorld, handTip, 0.5),
      shoulder: shoulderWorld,
      angle: Math.abs(pitch),
      contactError: 0,
    };
  }

  // --- HEAD TRACKING TOWARD WORLD TARGET (eye midpoint!) ---
  const e0 = b['head_eye_0'];
  const e1 = b['head_eye_1'];
  const eyesLocal = e0 && e1
    ? blend(blend(e0.lo, e0.hi, 0.5), blend(e1.lo, e1.hi, 0.5), 0.5)
    : [0, p.head[1] + 0.25, -0.20];

  let head = root;
  let eyeDir = mul(root.basis, [0, 0, -1]);
  if (target) {
    for (let i = 0; i < 5; i++) {
      const d = norm(sub(target, point(head, eyesLocal)));
      let ay = Math.atan2(-d[0], -d[2]);
      let ax = Math.asin(Math.max(-0.92, Math.min(0.72, d[1])));
      // Clamp neck yaw smoothly relative to body yaw so neck never twists past shoulders
      let relYaw = ay - yaw;
      while (relYaw > Math.PI) relYaw -= Math.PI * 2;
      while (relYaw < -Math.PI) relYaw += Math.PI * 2;
      relYaw = Math.max(-1.25, Math.min(1.25, relYaw));
      const facing = prod(ry(yaw + relYaw), rx(ax));
      head = { basis: facing, offset: sub(point(root, p.head), mul(facing, p.head)) };
      eyeDir = d;
    }
  }
  joints.head = head;

  // Natural blink curve (never blinks inside tight reaction frames if blink === 0)
  const phase = (f * (prof.tempo || 1) + (prof.blinkPhase || 0)) % 113;
  const closed = blink ?? (phase < 4 ? Math.sin((Math.PI * phase) / 4) ** 2 : 0);

  // Mouth flips cleanly upside down for worried/dread/guilt!
  const mouthPivot = [0, 1.825 * (p.head[1] / 1.65), -0.23 * (p.head[1] / 1.65)];
  joints.mouth = worried ? attach(head, mouthPivot, rz(Math.PI)) : head;

  // Draw EVERY rigid GLB part cleanly with Three.js surface finish & hideFeature support!
  for (const [key, geom] of Object.entries(rig.geometry)) {
    if (hiddenFeature === `${actorId}.${key}`) continue;
    let joint = joints[key] || head;
    if (key.startsWith('head_brow_')) {
      const isRight = key.endsWith('_1');
      const browB = b[key];
      const pivot = browB ? blend(browB.lo, browB.hi, 0.5) : p.head;
      const tilt = (browTilt || (worried ? 0.20 : 0)) * (isRight ? -1 : 1);
      const liftY = browRaise || (worried ? 0.012 : 0);
      const shifted = { basis: head.basis, offset: add(head.offset, mul(head.basis, [0, liftY, 0])) };
      joint = tilt ? attach(shifted, pivot, rz(tilt)) : shifted;
    } else if (key.startsWith('head_eye_')) {
      if (closed > 0.72) continue; // brief natural blink
      joint = head;
    }
    const finish = /head_eye|mouth/.test(key)
      ? 'plastic'
      : /leg/.test(key)
        ? 'denim'
        : /arm|torso/.test(key)
          ? 'fabric'
          : 'skin';
    draw(geom, joint.basis, joint.offset, figure, undefined, 0, finish);
  }

  // Optional straight yellow oilskin arm sleeve geometry callback (single block per arm!)
  if (sleeveColor) sleeveColor(joints, p);

  const headWorld = point(head, eyesLocal);
  const faceNormal = mul(head.basis, [0, 0, -1]);
  const gaze = target ? dot(eyeDir, faceNormal) : 1;

  const poseRecord = {
    id: actorId,
    scale: prof.scale,
    position: [position[0], position[1], position[2]],
    torso: point(root, p.torso),
    head: headWorld,
    arms: armsTrace,
    feet: feetTrace,
    joints,
    gaze,
    faceNormal,
    lid: 1 - closed,
    worried: Boolean(worried),
    expression: worried ? 'sad' : 'neutral',
  };
  registerPerformance(poseRecord);
  return poseRecord;
}
