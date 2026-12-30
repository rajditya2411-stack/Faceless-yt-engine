import { actor, box, pack, draw, point, prod, mul, add, sub, norm, dot, blend, ry, rx, registerPerformance } from '../../runtime.js';
import { Matrix3, Matrix4, Quaternion, Vector3 } from '../node_modules/three/build/three.module.min.js';
import { expressionAt } from './face.js';
import { phoneSocket } from './motion.js';
import { featureHidden } from './features.js';

const rz = (a) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

const zero = [0, 0, 0];
const attach = (parent, pivot, basis) => {
  const full = prod(parent.basis, basis);
  return { basis: full, offset: sub(add(parent.offset, mul(parent.basis, pivot)), mul(full, pivot)) };
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Profiles loaded from cast.json solely for blinkPhase / tempo / scale continuity
const castProfiles = fetch(new URL('./cast.json', import.meta.url)).then(r=>r.json());

export async function rigidCharacter(id, { continuity = {}, profile: prior } = {}) {
  const profile = (await castProfiles)[id];
  if (!profile?.model) throw Error('Unknown cast ID ' + id);
  if(prior && (prior.id!==id || prior.version!==profile.version || prior.model!==profile.model))
    throw Error('Mismatched recurring character '+id);
  const rig = await actor(id, { separateFace: true });
  return {
    rig,
    id,
    profile: { ...profile, voice:prior?.voice??profile.voice,
      continuity: { ...profile.continuity, ...prior?.continuity, ...continuity } },
    pivots: rig.pivots,
    bounds: rig.bounds,
    geometry: rig.geometry,
  };
}

function aimLimb(pose,pivot,tip,goal){
  const origin=point(pose,pivot), base=point(pose,tip);
  const a=new Vector3(...sub(base,origin)).normalize();
  const b=new Vector3(...sub(goal,origin)).normalize();
  const rot=new Quaternion().setFromUnitVectors(a,b);
  const basis=new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(rot)).toArray();
  const result=prod(basis,pose.basis);
  return {basis:result,offset:sub(origin,mul(result,pivot))};
}

export function rigidWalk(from,to,progress,mode='walk',scale=1){
  const travel={
    walk:[.23,.075,.25],run:[.30,.13,.4],sprint:[.34,.17,.47],
    sneak:[.15,.045,.14],stop:[.22,.075,.24]
  }[mode];
  if(!travel||from[1]!==to[1]||!(scale>0))throw Error('Use rigidStep for uneven ground');
  const [stride,height,amplitude]=travel;
  const count=Math.max(1,Math.ceil(Math.hypot(...sub(to,from))/(stride*scale)));
  const u=clamp(progress), time=(mode==='stop'?1-(1-u)**2:u)*(count+1);
  const step=Math.min(count,Math.floor(time)), t=time-step;
  const at=index=>blend(from,to,clamp(index/count));
  const right=step%2===0?'right':'left', swing=right==='right'?'left':'right';
  const feet={};
  feet[right]={position:at(step),lift:0,planted:true};
  feet[swing]={position:blend(at(step-1),at(step+1),t*t*(3-2*t)),
    lift:height*scale*Math.sin(Math.PI*t)**2,planted:u===0||u===1,clearance:true};
  return {position:blend(at(Math.max(0,step-.5)),at(Math.min(count,step+.5)),t),
    feet,support:right,swing:amplitude*Math.sin(time*Math.PI)};
}

// At a stair cut, place both sole targets on actual tread surfaces. The
// supporting sole stays fixed for the first half, then the lead sole takes over.
export function rigidStep(from,to,progress,clearance=.09){
  const u=clamp(progress), a=clamp(u*2), b=clamp(u*2-1);
  const ease=t=>t*t*(3-2*t);
  const foot=t=>({position:blend(from,to,ease(t)),lift:clearance*Math.sin(Math.PI*t)**2,
    planted:t===0||t===1});
  return {position:blend(from,to,u),feet:{left:foot(a),right:foot(b)},support:u<.5?'right':'left'};
}

export function drawActionProp(geometry, transform, sockets, actionPoints, ...surface){
  draw(geometry,transform.basis,transform.offset,...surface);
  for(const [name,local] of Object.entries(sockets))actionPoints[name]=point(transform,local);
}

const mouths=new Map();

// Draw a classic straight-limb Roblox actor into the active Three.js scene
export function rigidAct(rc, f, o = {}) {
  const { rig, id, profile: prof, pivots: p, bounds: b } = rc;
  const {
    position = [0, 0, 0],
    yaw = 0,
    target = null,
    left = o.swing??0,
    right = -(o.swing??0),
    leftRoll = 0,
    rightRoll = 0,
    feet = {},
    hands = {},
    worried = false,
    browTilt = 0,      // radians tilt on eyebrows (+ = worried/sad, - = fierce)
    browRaise = 0,     // metres vertical brow offset
    lean = zero,
    torsoPitch = 0,    // slight forward lean at waist (rigid torso only)
    blink = null,
    sleeveColor = null, // optional yellow oilskin cuff/sleeve wrap on straight arms (no joints!)
    figure = 0.68,
    idOverride = o.id,
  } = o;

  const actorId = idOverride || id;
  const heading=ry(yaw);
  const face=expressionAt(prof,f,o);
  const pitch=torsoPitch+(typeof o.lean==='number'?o.lean:0)+face.lean;
  const translation=add(position,Array.isArray(lean)?lean:zero);
  const footData={};
  for(const side of ['left','right']){
    const key=side+'_leg', bounds=b[key+'_sole']||b[key];
    const tip=[p[key][0],bounds.lo[1],(bounds.lo[2]+bounds.hi[2])*.5];
    const local=feet[side]??{position,lift:0,planted:true};
    const target=add(local.position,mul(heading,[tip[0],local.lift??0,tip[2]]));
    footData[side]={key,tip,target,local};
  }
  const support=footData[o.support??Object.keys(footData).find(side=>footData[side].local.planted)??'left'];
  const hip=add(translation,mul(heading,p[support.key]));
  const reach=Math.hypot(...sub(support.tip,p[support.key]));
  const dx=hip[0]-support.target[0], dz=hip[2]-support.target[2];
  if(support.local.planted)
    translation[1]+=support.target[1]+Math.sqrt(Math.max(0,reach**2-dx**2-dz**2))-hip[1];
  const hipRoot={basis:heading,offset:translation};
  const root = { basis: pitch ? prod(heading, rx(pitch)) : heading, offset: translation };
  const joints = { torso: root };

  const armsTrace = {};
  const feetTrace = {};

  for (const side of ['left', 'right']) {
    const sign = side === 'left' ? -1 : 1;
    // --- RIGID SINGLE-BLOCK LEG (hip rotation ONLY, zero knee bend!) ---
    const {key:legKey,tip,target:soleTarget,local}=footData[side];
    let goal=soleTarget;
    if(local.clearance&&!local.planted&&local.lift>0){
      const hip=point(hipRoot,p[legKey]), delta=sub(goal,hip);
      const length=Math.hypot(...sub(tip,p[legKey]));
      // A straight limb removes the knee's vertical clearance. Swing it
      // slightly outward to meet the sole-height target from the fixed hip.
      if(length*delta[1]/Math.hypot(...delta)<delta[1]){
        const forward=mul(heading,[0,0,-1]), across=mul(heading,[1,0,0]);
        const along=dot(delta,forward);
        const outward=Math.sqrt(Math.max(0,length**2-delta[1]**2-along**2));
        goal=add(hip,add([0,delta[1],0],add(forward.map(x=>x*along),across.map(x=>x*sign*outward))));
      }
    }
    const jLeg=aimLimb(hipRoot,p[legKey],tip,goal);
    joints[legKey] = jLeg;

    const soleWorld = point(jLeg,tip);
    const hipWorld = point(jLeg, p[legKey]);
    feetTrace[side] = {
      tip: soleWorld,
      mid: blend(hipWorld, soleWorld, 0.5),
      sole: soleWorld,
      floor: local.position[1],
      planted: local.planted,
      angle: 0,
    };

    // --- RIGID SINGLE-BLOCK ARM (shoulder rotation ONLY, zero elbow bend!) ---
    const armKey = side + '_arm';
    const pitch = side === 'left' ? left : right;
    const roll = side === 'left' ? leftRoll : rightRoll;
    const armRot = roll ? prod(rx(pitch), rz(roll * sign)) : rx(pitch);
    const handB = b[armKey + '_hand'] || b[armKey];
    const handLocal = [
      (handB.lo[0] + handB.hi[0]) * 0.5,
      handB.lo[1] + 0.03,
      (handB.lo[2] + handB.hi[2]) * 0.5,
    ];
    const hand=hands[side];
    const rest=attach(root,p[armKey],armRot);
    const handTarget=hand?.phone?phoneSocket(point(root,p.head),mul(root.basis,[0,0,-1]),side,prof.scale):hand?.target;
    const weight=clamp(hand?.weight??1);
    const jArm=handTarget?aimLimb(root,p[armKey],handLocal,blend(point(rest,handLocal),handTarget,weight)):rest;
    joints[armKey] = jArm;
    const handTip=point(jArm,handLocal);
    const shoulderWorld = point(jArm, p[armKey]);
    armsTrace[side] = {
      tip: handTip,
      mid: blend(shoulderWorld, handTip, 0.5),
      shoulder: shoulderWorld,
      angle: Math.abs(pitch),
      contactError: handTarget&&weight===1?Math.hypot(...sub(handTip,handTarget)):0,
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
      const facing = prod(ry(yaw + relYaw + face.side),prod(rx(ax+face.pitch+(o.nod??0)),rz(face.roll)));
      head = { basis: facing, offset: sub(point(root, p.head), mul(facing, p.head)) };
      eyeDir = d;
    }
  }
  joints.head = head;

  // Natural blink curve (never blinks inside tight reaction frames if blink === 0)
  const closed = blink ?? 1-Math.min(1,face.lid);

  // Mouth flips cleanly upside down for worried/dread/guilt!
  const mouthPivot = [0, 1.825 * (p.head[1] / 1.65), -0.23 * (p.head[1] / 1.65)];
  const mouthJoint = worried ? attach(head, mouthPivot, rz(Math.PI)) : head;
  joints.mouth = mouthJoint;
  joints.head_mouth = mouthJoint;

  // Draw EVERY rigid GLB part cleanly with Three.js surface finish & hideFeature support!
  for (const [key, geom] of Object.entries(rig.geometry)) {
    if (featureHidden(actorId,key)) continue;
    let joint = joints[key] || head;
    if (key.startsWith('head_brow_')) {
      const isRight = key.endsWith('_1');
      const browB = b[key];
      const pivot = browB ? blend(browB.lo, browB.hi, 0.5) : p.head;
      const tilt = (browTilt || face.slope || (worried ? 0.20 : 0)) * (isRight ? -1 : 1);
      const liftY = browRaise || (worried ? 0.012 : 0);
      const shifted = { basis: head.basis, offset: add(head.offset, mul(head.basis, [0, liftY, 0])) };
      joint = tilt ? attach(shifted, pivot, rz(tilt)) : shifted;
    } else if (key.startsWith('head_eye_')) {
      if (closed > 0.72) continue; // brief natural blink
      joint = head;
    } else if ((key==='mouth' || key==='head_mouth') && face.gap>.02) {
      const gap=Math.round(face.gap*100)/100;
      const width=Math.round(face.width*prof.scale*100)/100;
      const mkey=width+':'+gap;
      if(!mouths.has(mkey)){
        box(0,0,0,width,gap,.016,'2A1116');
        mouths.set(mkey,pack());
      }
      const mb=b.mouth||b.head_mouth;
      const centre=mb?blend(mb.lo,mb.hi,.5):add(mouthPivot,[0,-0.010,0]);
      draw(mouths.get(mkey),head.basis,point(head,add(centre,[0,0,-.012])),figure,undefined,0,'plastic');
      continue;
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
    limbStyle: 'rigid',
    scale: prof.scale,
    position: translation,
    torso: point(root, p.torso),
    head: headWorld,
    arms: armsTrace,
    feet: feetTrace,
    joints,
    gaze,
    faceNormal,
    lid: 1 - closed,
    worried: Boolean(worried),
    expression: worried ? 'sad' : face.expression,
  };
  registerPerformance(poseRecord);
  return poseRecord;
}
