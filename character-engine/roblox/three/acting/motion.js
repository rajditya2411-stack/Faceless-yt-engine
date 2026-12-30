import {Vector3} from '../node_modules/three/build/three.module.min.js';
export const v=a=>new Vector3(...a);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x)}
export const lerp=(a,b,t)=>a+(b-a)*t;
const distance=(a,b)=>v(a).distanceTo(v(b));
export function solve(a,b,pole,l1,l2){
  const root=v(a),dir=v(b).sub(root),requested=dir.length();
  if(!(l1>0&&l2>0&&Number.isFinite(requested))) throw Error('Invalid limb');
  if(requested<1e-8) dir.set(0,-1,0);
  dir.normalize();
  const d=clamp(requested,Math.abs(l1-l2)+1e-7,l1+l2);
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  const bend=v(pole);
  bend.addScaledVector(dir,-bend.dot(dir));
  if(bend.lengthSq()<1e-8) bend.crossVectors(dir,Math.abs(dir.x)<.9?v([1,0,0]):v([0,0,1]));
  const mid=root.clone().addScaledVector(dir,along).addScaledVector(bend.normalize(),Math.sqrt(Math.max(0,l1*l1-along*along)));
  return {mid:mid.toArray(),tip:root.addScaledVector(dir,d).toArray(),error:Math.abs(requested-d),
    angle:Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1))};
}

export const actions={
  move:['walk','run','sprint','sneak','stop','turn'],
  idle:['breathe','shift','lookAround'],
  dialogue:['talk','nod','explain','interrupt'],
  emotion:['cry','laugh','recoil','hesitate'],
  interaction:['pickUp','drop','push','pull','open','close','carry','sit','phone'],
  story:['reveal','investigate','hide','point','react'],
  physical:['jump','stumble','fall','recover','crouch']
};
// One owner per channel at a time. Higher priority cues blend over the lower layer.
export function layers(cues,f){
  const out={};
  for(const cue of [...cues].sort((a,b)=>(a.priority||0)-(b.priority||0))){
    const {start,end,channel,value,fade=0}=cue;
    if(!(end>start)) throw Error('Invalid cue interval');
    if(f<start||f>=end) continue;
    const w=fade?ease(Math.min(f-start,end-f)/fade):1;
    const x=typeof value==='function'?value(f,(f-start)/(end-start)):value;
    const base=out[channel]??cue.from;
    if(w<1 && base==null) throw Error('A fade requires a base pose');
    out[channel]=w===1?x:Array.isArray(x)?x.map((a,i)=>lerp(base[i],a,w)):lerp(base,x,w);
  }
  return out;
}

export function gait(from,to,t,mode='walk',s=1){
  const [stride,lift,arm]=({walk:[.235,.09,.3],run:[.30,.155,.46],sprint:[.34,.19,.55],
    sneak:[.16,.045,.16],stop:[.22,.08,.24]})[mode]||[];
  if(!stride||from[1]!==to[1]) throw Error('Expected level locomotion');
  const count=Math.max(2,Math.ceil(distance(from,to)/(stride*s))+1);
  const u=mode==='stop'?1-(1-clamp(t))**2:clamp(t);
  const step=Math.min(count-1,Math.floor(u*count)),q=u*count-step;
  const at=x=>v(from).lerp(v(to),clamp(x/count)).toArray();
  const feet={};
  for(const [i,side] of ['left','right'].entries()){
    const swing=i===step%2;
    const a=step-(swing?.5:-.5);
    const p=at(swing?lerp(step<=1?0:a,step>=count-2?count:a+2,ease(q)):step===0?0:a);
    if(!swing && step===count-1) p.splice(0,3,...to);
    const height=swing?lift*s*Math.sin(Math.PI*q)**2:0;
    feet[side]={position:p,lift:height,planted:height<1e-6};
  }
  return {position:at(u*count),feet,swing:arm*Math.sin(Math.PI*(step+q)),stance:mode==='sneak'?.17:.04};
}

export function action(name,t,{side='right',target,angle=Math.PI/2,startYaw=0,position=[0,0,0],scale=1}={}){
  const u=clamp(t),p=ease(u),wave=Math.sin(Math.PI*u),beat=Math.sin(4*Math.PI*u)*wave;
  const hand=(x,y,z)=>({[side]:[side==='left'?-x:x,y,z]});
  if(actions.interaction.includes(name)&&name!=='sit'&&name!=='phone'){
    if(!target) throw Error('Supply world-space grip target');
    return {hands:{[side]:{target,weight:name==='drop'?1-p:name==='carry'?1:p}},lean:name==='push'?.15*wave:name==='pull'?-.12*wave:0};
  }
  switch(name){
    case 'turn':{
      const feet={};
      for(const [i,foot] of ['left','right'].entries()){
        const q=clamp(u*2-i);
        const lift=.08*Math.sin(Math.PI*q)**2;
        feet[foot]={position,lift,yaw:startYaw+angle*ease(q),planted:lift<1e-6};
      }
      return {position,yaw:startYaw+angle*p,feet};
    }
    case 'breathe':return {breath:.012*beat};
    case 'shift':return {shift:.055*beat};
    case 'lookAround':return {look:.65*beat};
    case 'talk':return {speech:Math.abs(beat),nod:.06*beat};
    case 'nod':return {nod:-.23*wave};
    case 'explain':return {gesture:hand(.55,1.18+.1*beat,-.46),nod:.08*beat};
    case 'interrupt':return {gesture:hand(.55,1.65,-.36),lean:.16*wave};
    case 'cry':return {expression:'sad',nod:-.23+.04*beat,gesture:hand(.22,1.87,-.28)};
    case 'laugh':return {expression:'happy',nod:.12*wave,breath:.03*beat,speech:Math.abs(beat)};
    case 'recoil':return {expression:'terrified',lean:-.28*wave,stance:.1*wave};
    case 'hesitate':return {expression:'suspicious',look:.21*beat,lean:-.08*wave};
    case 'sit':return target?seatPose(position,target,startYaw,p,scale):{stance:.38*p,seated:p,lean:.16*wave};
    case 'phone':return target?{hands:{[side]:{target,weight:p}}}:{gesture:hand(.33,1.83,-.13)};
    case 'reveal':return {gesture:hand(.83,1.35,-.31),look:.24*wave};
    case 'investigate':return {lean:.28*wave,expression:'suspicious',stance:.14*wave};
    case 'hide':return {stance:.38*wave,look:.3*beat,expression:'terrified'};
    case 'point':return {gesture:hand(.44,1.52,-.72)};
    case 'react':return {expression:'shocked',lean:-.17*wave};
    case 'jump':return {air:1.6*u*(1-u),stance:.15*wave};
    case 'stumble':return {lean:.46*wave,shift:.09*beat,gesture:hand(.9,1.27,-.2)};
    case 'fall':case 'recover':{
      const k=name==='fall'?p:1-p;
      return {stance:.62*k,lean:1.53*k,fall:k};
    }
    case 'crouch':return {stance:.34*wave,lean:.22*wave};
    default:throw Error('Use gait for travel, unknown action '+name);
  }
}

// The socket is the desired world-space pelvis centre. Keep the feet planted
// at the standing mark before and throughout the transition.
export function seatPose(position,socket,yaw,weight,scale=1){
  const u=clamp(weight);
  const difference=v(socket).sub(v(position));
  const travel=difference.clone();
  travel.y=0;
  const mark=v(position).addScaledVector(travel,u).toArray();
  return {position:mark,yaw,stance:(.93-difference.y/scale)*u,seated:0,breath:0,
    feet:{left:{position,lift:0,yaw,planted:true},right:{position,lift:0,yaw,planted:true}}};
}

// A local offset follows the head when the performer turns. Either hand can
// track the resulting socket even when the head and torso move independently.
export function phoneSocket(eyes,forward,side,scale=1){
  if(side!=='left'&&side!=='right')throw Error('Expected phone hand');
  const front=v(forward).normalize();
  const right=front.clone().cross(v([0,1,0])).normalize();
  return v(eyes).addScaledVector(right,(side==='right'?1:-1)*.285*scale)
    .addScaledVector(front,-.16*scale).addScaledVector(v([0,1,0]),-.08*scale).toArray();
}

export function hinge(pivot,closed,angle){
  return v(closed).sub(v(pivot)).applyAxisAngle(v([0,1,0]),angle).add(v(pivot)).toArray();
}
export const drawer=(origin,travel,u)=>v(origin).addScaledVector(v(travel),clamp(u)).toArray();
export const pendulum=(pivot,length,a,seconds)=>hingeSwing(pivot,length,a*Math.cos(seconds*Math.sqrt(9.81/length)));
function hingeSwing([x,y,z],l,a){return [x+l*Math.sin(a),y-l*Math.cos(a),z]}
export function drop(origin,velocity,seconds,floor=0,walls=[]){
  const t=clamp(seconds,0,(velocity[1]+Math.sqrt(velocity[1]**2+19.62*Math.max(0,origin[1]-floor)))/9.81);
  const p=v(origin).addScaledVector(v(velocity),t).toArray();
  p[1]=Math.max(floor,p[1]-4.905*t*t);
  for(const axis of [0,2]){
    const across=2-axis;
    for(const {lo,hi} of walls){
      const speed=velocity[axis];
      if(!speed)continue;
      const plane=speed>0?lo[axis]:hi[axis];
      const impact=(plane-origin[axis])/speed;
      if(impact<0||impact>t)continue;
      const other=origin[across]+velocity[across]*impact;
      const height=origin[1]+velocity[1]*impact-4.905*impact*impact;
      if(other<lo[across]||other>hi[across]||height<lo[1]||height>hi[1])continue;
      p[axis]=speed>0?Math.min(p[axis],plane):Math.max(p[axis],plane);
    }
  }
  return p;
}
export function attachProp(hand,offset=[0,0,0],yaw=0){
  return v(offset).applyAxisAngle(v([0,1,0]),yaw).add(v(hand)).toArray();
}
export function transfer(a,b,f,start,end){
  if(end<=start) throw Error('Invalid handoff');
  return {position:v(a).lerp(v(b),ease((f-start)/(end-start))).toArray(),
    owner:f<start?'giver':f>end?'receiver':'both'};
}

export function audit(samples){
  const faults=[];
  const issue=(f,id,kind)=>faults.push({frame:f,id,kind});
  let prev=new Map(),objects=new Map();
  for(const {frame,actors,props=[]} of samples){
    const current=new Map(actors.map(a=>[a.id,a])),next=new Map();
    for(const [i,a] of actors.entries()){
      if(a.gaze<.91) issue(frame,a.id,'gaze');
      if(actors.slice(i+1).some(b=>distance(a.torso,b.torso)<.38*(a.scale+b.scale))) issue(frame,a.id,'intersection');
      for(const side of ['left','right']){
        const foot=a.feet[side],old=prev.get(a.id)?.feet[side];
        if(foot.planted&&Math.abs(foot.sole[1]-foot.floor)>.006) issue(frame,a.id,'floating foot');
        if(foot.planted&&old?.planted&&distance(foot.sole,old.sole)>.012) issue(frame,a.id,'sliding foot');
        if(a.arms[side].angle>2.95||foot.angle>2.95) issue(frame,a.id,'joint limit');
        if(a.arms[side].contactError>.012) issue(frame,a.id,'detached hand');
      }
    }
    for(const obj of props){
      const old=objects.get(obj.id);
      if(old&&distance(obj.position,old.position)>(obj.maxStep??.28)) issue(frame,obj.id,'teleport');
      const owners=Object.keys(obj.grips);
      if(old&&owners.length&&Object.keys(old.grips).length&&!owners.some(id=>id in old.grips)) issue(frame,obj.id,'broken handoff');
      for(const [id,{side,offset}] of Object.entries(obj.grips)){
        const tip=current.get(id)?.arms[side]?.tip;
        if(!tip||distance(tip,v(obj.position).add(v(offset)).toArray())>.012) issue(frame,obj.id,'detached hand');
      }
      next.set(obj.id,obj);
    }
    prev=current;objects=next;
  }
  return faults;
}

