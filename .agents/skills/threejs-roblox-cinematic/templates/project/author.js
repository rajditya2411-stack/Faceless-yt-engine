// Project-local module so the runner hashes the exact authoring code used.
import {aim,play,add,project,ramp} from '../runtime.js';
import {world,activity} from '../three/world/index.js';
import {look} from '../three/world/looks.js';
import {character,act} from '../three/acting/rig.js';
import {rigidCharacter,rigidAct,rigidWalk} from '../three/acting/rigid.js';
import {gait,seatPose} from '../three/acting/motion.js';
import {composition,direct,shotPresets} from '../three/camera.js';
import {prepared} from '../three/resources.js';
import {effect,speedRamp} from '../three/effects.js';

const point=p=>{
  if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Expected finite XYZ target');
  return p;
};
export async function createScene(options){
  const spec=await (await fetch('script.json')).json();
  if(spec.renderer!=='threejs')throw Error('Select the experimental threejs renderer in script.json');
  const name=options.world==='selwick-street'?'selwick':options.world;
  const rigid=options.rig!=='articulated';
  const tiers=options.autoDetail??true;
  const set=await world(name,spec,tiers),cast=new Map(),shots=[];
  const profiles={};
  window.characterProfiles=profiles;
  const anchors={...set.sockets,...set.props,...(name==='selwick'?{'shop-entrance':set.sockets.stand,
    'door-handle':set.sockets.grip}:{}),...options.anchors};
  const target=(key,f)=>{
    const p=typeof key==='string'?anchors[key]:key;
    if(!p)throw Error('Unknown anchor '+key);
    return point(typeof p==='function'?p(f):p);
  };
  const interval=frames=>{
    const [a,b]=frames;
    if(frames.length!==2||![a,b].every(Number.isInteger)||a<0||a>=b||b>spec.frames)
      throw Error('Invalid frame interval '+frames);
    return [a,b];
  };
  async function actor(id,{model=options.models?.[id]??id,position=set.sockets.lead??set.sockets.stand??[0,0,0],
    yaw=Math.PI,continuity={},pose=()=>({})}={}){
    if(cast.has(id)||!spec.cast.includes(model))throw Error('Duplicate actor or undeclared model '+id);
    const rig=await (rigid?rigidCharacter:character)(model,{continuity,profile:spec.profiles?.[id]}),cues=[];
    profiles[id]=rig.profile;
    function push(channel,o){
      const [a,b]=interval(o.frames);
      if(cues.some(c=>c.channel===channel&&c.a<b&&a<c.b))throw Error('Overlapping '+channel+' for '+id);
      cues.push({...o,channel,a,b});cues.sort((x,y)=>x.a-y.a);
      return handle;
    }
    const handle={id,walkTo:o=>push('move',o),lookAt:o=>push('look',o),
      sit:o=>push('seat',o),
      holdPhone:o=>{
        if(!['left','right'].includes(o.hand))throw Error('Expected phone hand');
        return push(o.hand,{...o,phone:true});
      },
      express:(expression,o)=>push('face',{...o,expression}),
      reach:o=>{
        if(!['left','right'].includes(o.hand))throw Error('Expected left or right hand');
        return push(o.hand,o);
      }};
    function travel(f){
      let state={position:target(position,0),yaw};
      for(const c of cues){
        if(c.channel!=='move'||f<c.a)continue;
        const end=target(c.target,c.b-1),start=state.position;
        const heading=c.yaw??Math.atan2(start[0]-end[0],start[2]-end[2]);
        if(f>=c.b){state={position:end,yaw:heading};continue}
        const progress=(f-c.a+1)/(c.b-c.a);
        return {...(rigid?rigidWalk:gait)(start,end,c.speedRamp===undefined?progress:speedRamp(progress,c.speedRamp),
          c.mode??'walk',rig.profile.scale),yaw:heading};
      }
      return state;
    }
    function perform(f,state,resolve,detail){
      const o={...state,id,hands:{},detail};
      for(const c of cues){
        if(f<c.a||f>=c.b||c.channel==='move')continue;
        const attack=c.attack??c.fade,release=c.release??c.fade;
        const weight=Math.min(1,attack?(f-c.a)/attack:1,release?(c.b-f-1)/release:1);
        if(c.channel==='look')o.target=resolve(c.target);
        else if(c.channel==='face')Object.assign(o,{from:c.from??'neutral',expression:c.expression,
          intensity:weight*(c.intensity??1)});
        else if(c.channel==='seat')Object.assign(o,seatPose(state.position,resolve(c.target),
          state.yaw,weight,rig.profile.scale));
        else o.hands[c.hand]=c.phone?{phone:true,weight}:{target:add(resolve(c.target),c.offset??[0,0,0]),weight};
      }
      return (rigid?rigidAct:act)(rig,f,{...o,...pose(f,state)});
    }
    cast.set(id,{handle,travel,perform,height:rig.profile.scale*1.93});
    return handle;
  }
  function shot({type='fixed',subject,frames,anchor,composition:checks,...custom}){
    const [a,b]=interval(frames);
    if(type!=='fixed'&&!Object.hasOwn(shotPresets,type))throw Error('Unknown camera type '+type);
    const id=subject?.id??subject;
    if(a!==spec.cuts[shots.length]||b!==(spec.cuts[shots.length+1]??spec.frames))
      throw Error('Shots must cover script cuts in order');
    if(type!=='fixed'&&!cast.has(id)&&!anchor)throw Error('Expected a registered actor or camera anchor');
    shots.push({...shotPresets[type],...(type==='fixed'?{}:{target:anchor??id,follow:anchor??id}),...custom,checks});
  }
  async function start({paint=()=>({}),state=()=>({}),settings=()=>({})}={}){
    const path=direct(spec.cuts,spec.frames,shots);
    let layer=8;
    window.setLayer=n=>layer=n;
    function plan(f){
      const poses={},points={};
      for(const [id,a] of cast){
        poses[id]=a.travel(f);
        points[id]=add(poses[id].position,[0,a.height,0]);
      }
      const shot=shots[spec.cuts.findLastIndex(start=>start<=f)];
      for(const [key,value] of Object.entries(anchors))
        if(!(key in points)&&(Array.isArray(value)||typeof value==='function')){
          const candidate=typeof value==='function'?value(f):value;
          if(Array.isArray(candidate)&&candidate.length===3&&candidate.every(Number.isFinite))points[key]=candidate;
        }
      const setState=state(f);
      const cam=path(f,points,shot.avoidWalls?set.pose(f,setState).blockers:[]);
      const light=look(options.lighting,{...options.weather,...options.light,
        contacts:Object.values(poses).map(p=>p.position),
        effects:{focusDistance:cam.focusDistance,...options.effects}});
      return {poses,points,cam,light,setState};
    }
    const timeline=[];
    for(const [i,start] of spec.cuts.entries()){
      const end=spec.cuts[i+1]??spec.frames;
      const compute=()=>Array.from({length:end-start},(_,j)=>plan(start+j));
      const rows=window.curveSource && options.cacheCurves!==false
        ? await prepared('curves:'+JSON.stringify([window.curveSource,start,end,shots[i],profiles,options]),compute)
        : compute();
      // Choose once from the nearest approach, including the entire dolly.
      function level(position,near,far){
        if(!tiers)return 2;
        let nearest=Infinity;
        for(const [j,row] of rows.entries()){
          const point=position(row,start+j);
          nearest=Math.min(nearest,Math.hypot(...row.cam.eye.map((x,k)=>x-point[k])));
        }
        return nearest<near?2:nearest<far?1:0;
      }
      const actors={};
      for(const id of cast.keys()){
        actors[id]=['background','medium','close'][level(row=>row.points[id],3,10)];
      }
      const detail={actors,facade:level(()=>[0,2,0],5,14),
        vehicle:level((row,f)=>[-7.4+f*.32,.7,-4.42],5,12),
        scene:level(row=>row.cam.target,3,9)};
      for(const row of rows)timeline.push({...row,detail});
    }
    play(spec,f=>{
      const {poses,points,cam:plannedCamera,detail,light:base,setState}=timeline[f];
      const resolve=k=>points[k?.id??k]??target(k,f);
      const cues=layer>=7?(options.effectsCues??[]).map(({name,at,...cue})=>effect(name,f,{
        ...cue,at:typeof at==='string'?birth=>timeline[birth]?.points[at]??target(at,birth):at})): [];
      const cam={...plannedCamera,eye:cues.reduce((eye,cue)=>add(eye,cue.offset),plannedCamera.eye)};
      aim(cam.eye,cam.target,cam.fov,cam.roll);
      const custom=settings(f,cam);
      const light=Object.keys(custom).length?look(options.lighting,{...options.weather,...options.light,
        contacts:Object.values(poses).map(p=>p.position),...custom,layer,
        effects:{focusDistance:cam.focusDistance,...options.effects,...custom.effects}}):{...base,layer};
      if(tiers){
        light.rain*=[.18,.55,1][detail.scene];
        light.shadows*=[0,.58,1][detail.scene];
        if(!detail.scene)light.fog+=.007;
      }
      if(layer<6)light.shadows=0;
      if(layer<7)light.rain=light.wet=light.fog=0;
      for(const cue of cues)Object.assign(light,cue.light);
      return set.stage(f,light,null,layout=>{
        const actors={};
        if(layer>=2){
          if(options.dressing!==false)activity(name,f,detail.vehicle,options.background===true);
          for(const [id,a] of cast)actors[id]=a.perform(f,poses[id],resolve,detail.actors[id]);
        }
        const extra=paint({f,actors,layout,cam,resolve,layer});
        for(const cue of cues)cue.paint();
        const heads=Object.fromEntries(Object.entries(actors).map(([k,a])=>[k,project(a.head)]));
        const check=shots[cam.index].checks;
        const box=layout.blockers.filter(b=>!check?.ignore?.includes(b.id));
        const findings=check&&layer>=2?composition(cam,project,[
          ...(check.faces??[]).map(id=>({id,point:actors[id].head,normal:actors[id].faceNormal,
            crown:add(actors[id].head,[0,.17*actors[id].scale,0])})),
          ...(check.props??[]).map(id=>({id,point:resolve(id)}))
        ],box,{safe:check.safe,
          direction:check.direction&&[resolve(check.direction[0]),resolve(check.direction[1]),check.direction[2]],
          eyeline:check.eyeline&&{origin:actors[check.eyeline[0]].head,
            normal:actors[check.eyeline[0]].faceNormal,target:resolve(check.eyeline[1])}}):[];
        return {quality:{heads,shot:cam.index,detail,...extra,...(check?{composition:findings}:{})}};
      },setState,detail.facade);
    });
  }
  return {actor,camera:{shot},start,set,spec,profiles};
}
