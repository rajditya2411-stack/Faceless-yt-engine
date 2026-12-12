const identity = [1,0,0,0,1,0,0,0,1];
const add = (a,b) => a.map((x,i)=>x+b[i]);
const sub = (a,b) => a.map((x,i)=>x-b[i]);
const mul = (v,k) => v.map(x=>x*k);
const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
const unit = (v) => mul(v,1/Math.hypot(...v));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x));
const ease = (x) => {const u=clamp(x); return u*u*(3-2*u);};
const range = (t,a,b) => ease((t-a)/(b-a));
const envelope = (t,a,b,c,d) => range(t,a,b)*(1-range(t,c,d));
const transform = (m,v) => [
  m[0]*v[0]+m[3]*v[1]+m[6]*v[2],
  m[1]*v[0]+m[4]*v[1]+m[7]*v[2],
  m[2]*v[0]+m[5]*v[1]+m[8]*v[2],
];
const product = (a,b) => [0,3,6].flatMap(i=>transform(a,b.slice(i,i+3)));
const rx = (a) => [1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)];
const ry = (a) => [Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)];
const rz = (a) => [Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1];

function mapJoint(basis, from, to) {
  return {basis, offset:sub(to,transform(basis,from))};
}

function attach(parent, pivot, localBasis=identity) {
  const basis=product(parent.basis,localBasis);
  const worldPivot=add(transform(parent.basis,pivot),parent.offset);
  return mapJoint(basis,pivot,worldPivot);
}

export function partGroup(name) {
  if(name.startsWith("right_forearm_radio")||name.startsWith("right_forearm_antenna")||
      name.startsWith("right_forearm_indicator")) return "radio";
  if(name.startsWith("head_eye_")||name.startsWith("head_iris_")) return "eyes";
  if(name==="head_mouth"||name==="head_lower_lip") return "mouth";
  return ["left_upper_arm","right_upper_arm","left_forearm","right_forearm",
    "left_thigh","right_thigh","left_shin","right_shin","left_foot","right_foot",
    "head","torso"].find(prefix=>name.startsWith(prefix+"_"));
}

function walkFoot(travel, side, moving) {
  const stride=1.16;
  const shift=side===1?stride/2:0;
  const k=Math.floor((travel+shift)/stride);
  const phase=(travel+shift)/stride-k;
  const swing=clamp((phase-.58)/.42);
  const plant=k*stride-shift+.32;
  const strideZ=travel-(plant+stride*ease(swing));
  return {
    z:strideZ*moving,
    y:.092+Math.sin(Math.PI*swing)*.115*moving,
    pitch:(Math.sin(Math.PI*swing)*.28-.17*Math.sin(Math.PI*phase/.58)*(phase<.58))*moving,
  };
}

function poseLeg(output, root, label, side, hipHeight, foot) {
  const x=side*.101;
  const hip=[x,hipHeight,0];
  const shinLength=.375;
  const thighLength=.408;
  const diff=[0,foot.y-hip[1],foot.z];
  const distance=Math.min(Math.hypot(diff[1],diff[2]),thighLength+shinLength-.0001);
  const direction=mul(diff,1/Math.hypot(diff[1],diff[2]));
  const parallel=(thighLength**2-shinLength**2+distance**2)/(2*distance);
  const kneeOffset=Math.sqrt(Math.max(0,thighLength**2-parallel**2));
  const knee=add(add(hip,mul(direction,parallel)),mul([0,-direction[2],direction[1]],kneeOffset));
  const ankle=add(hip,mul(direction,distance));
  for(const [part,start,end,pivot] of [
    ["thigh",hip,knee,[x,.875,0]], ["shin",knee,ankle,[x,.467,0]],
  ]){
    const v=sub(end,start);
    const basis=product(root.basis,rx(Math.atan2(-v[2],-v[1])));
    output[label+"_"+part]=mapJoint(basis,pivot,add(transform(root.basis,start),root.offset));
  }
  output[label+"_foot"]=mapJoint(product(root.basis,rx(foot.pitch)),[x,.092,0],
    add(transform(root.basis,ankle),root.offset));
}

function downwardBasis(toward) {
  const y=mul(unit(toward),-1);
  const x=unit(sub([1,0,0],mul(y,y[0])));
  return [...x,...y,...cross(x,y)];
}

function radioArm(torso, lift) {
  const shoulder=[.228,1.322,0], bindElbow=[.228,1.043,0], bindGrip=[.228,.753,-.008];
  const relaxed=[.250,.760,-.058], raised=[.111,1.419,-.178];
  const wanted=add(relaxed,mul(sub(raised,relaxed),lift));
  const axis=unit(sub(wanted,shoulder));
  const length=clamp(Math.hypot(...sub(wanted,shoulder)),.1,.568);
  const grip=add(shoulder,mul(axis,length));
  const bend=[.38,-.91,.10];
  const plane=unit(sub(bend,mul(axis,dot(axis,bend))));
  const lead=(.279**2-.29**2+length**2)/(2*length);
  const elbow=add(add(shoulder,mul(axis,lead)),mul(plane,Math.sqrt(.279**2-lead**2)));
  function aim(from, to, bind) {
    return mapJoint(product(torso.basis,downwardBasis(sub(to,from))),bind,
      add(transform(torso.basis,from),torso.offset));
  }
  return {
    right_upper_arm:aim(shoulder,elbow,shoulder),
    right_forearm:aim(elbow,grip,bindElbow),
    radio:mapJoint(product(torso.basis,rx(.17*lift)),bindGrip,add(transform(torso.basis,grip),torso.offset)),
  };
}

export function maraPose(t) {
  const walkStart=8.0;
  const walkEnd=12.78;
  const u=clamp((t-walkStart)/(walkEnd-walkStart));
  // Near-linear distance with a soft departure and braking step.
  const travel=7.06*(u-.075*Math.sin(2*Math.PI*u));
  const walking=envelope(t,7.98,8.47,12.12,12.78);
  const transitYaw=-Math.PI/2;
  const stoppedYaw=2.20;
  const facing=transitYaw+(stoppedYaw-2*Math.PI-transitYaw)*range(t,12.28,13.08);
  const reply=envelope(t,12.42,13.11,14.01,14.56);
  const urgent=envelope(t,22.69,23.25,24.43,24.87);
  const call=Math.max(reply,urgent);
  const listens=envelope(t,20.32,21.12,23.00,23.34);
  const stridePhase=travel*2*Math.PI/1.16;
  const hip=.852-.058*walking+.018*Math.cos(stridePhase*2)*walking;
  const breath=.007*Math.sin(t*2.37);
  const root={basis:ry(facing),offset:[-7.31+travel,7.056,-2.60]};
  const torsoBasis=product(root.basis,product(ry(.84*listens),
    product(rz(walking*.047*Math.sin(stridePhase)-.032*listens),rx(walking*.059+.021*listens))));
  const torso=mapJoint(torsoBasis,[0,.875,0],add(transform(root.basis,[0,hip+breath,0]),root.offset));
  const turn=.94*listens+.12*range(t,24.4,25.1)+.077*Math.sin(t*1.88)*walking;
  const head=attach(torso,[0,1.416,.008],product(ry(turn),rx(.085*listens-.054*call)));
  const rig={torso,head};
  const blink=[11.56,14.23,17.27,20.63,23.10].reduce((a,b)=>Math.max(a,1-clamp(Math.abs(t-b)/.087)),0);
  rig.eyes=attach(head,[0,1.601,-.113],[1,0,0,0,1-.96*blink,0,0,0,1]);
  const talking=envelope(t,13.04,13.17,13.88,14.01)+envelope(t,23.13,23.27,24.32,24.47);
  rig.mouth=attach(head,[0,1.514,-.113],[1,0,0,0,1+talking*(.45+.40*Math.sin(t*36)),0,0,0,1]);
  for(const [label,side] of [["left",-1],["right",1]]){
    poseLeg(rig,root,label,side,hip,walkFoot(travel,side,walking));
    const x=side*.228;
    const armSwing=.41*side*Math.sin(stridePhase)*walking;
    const radio=side===1?call:0;
    const shoulder=attach(torso,[x,1.322,0],product(rz(side*.07-.28*radio),rx(armSwing+.52*radio)));
    rig[label+"_upper_arm"]=shoulder;
    rig[label+"_forearm"]=attach(shoulder,[x,1.043,0],rx(.15+.12*walking+1.99*radio));
  }
  const grip=[.228,.753,-.008];
  const hand=rig.right_forearm;
  rig.radio=mapJoint(product(torso.basis,rx(.25*call)),grip,add(transform(hand.basis,grip),hand.offset));
  if(t>=12.33) Object.assign(rig,radioArm(torso,call));
  return rig;
}
