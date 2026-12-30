import {Matrix3,Matrix4,Quaternion,Euler} from '../node_modules/three/build/three.module.min.js';
import {actor,mesh,draw,registerPerformance} from '../../runtime.js';
import {solve,clamp,v,phoneSocket} from './motion.js';
import {expressionAt} from './face.js';

import {featureHidden} from './features.js';
const profiles=fetch(new URL('cast.json',import.meta.url)).then(r=>r.json());
const rot=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'));
const up=v([0,1,0]);
const basis=q=>new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q)).toArray();
const pieces=new Map();

// Project each grid corner onto the rounded rim of a box. Emit the shared ten-float vertex format.
function block(size,colour,radius){
  const key=[...size,colour,radius].join('/');
  if(pieces.has(key)) return pieces.get(key);
  const rgb=colour.match(/../g).map(x=>parseInt(x,16)/255);
  const half=size.map(x=>x/2),r=Math.min(radius,...half.map(x=>x*.95)),data=[];
  for(let k=0;k<3;k++) for(const sign of [-1,1]){
    const a=(k+1)%3,b=(k+2)%3;
    const grid=i=>[-half[i],-half[i]+r,half[i]-r,half[i]];
    const X=grid(a),Y=grid(b);
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) for(const m of [0,1,2,2,3,0]){
      const pos=[];
      pos[k]=sign*half[k];pos[a]=sign*X[i+ +(m===1||m===2)];pos[b]=Y[j+ +(m>=2)];
      const inner=pos.map((x,h)=>clamp(x,r-half[h],half[h]-r));
      const normal=v(pos).sub(v(inner)).normalize();
      data.push(...v(inner).addScaledVector(normal,r).toArray(),...normal.toArray(),...rgb,0);
    }
  }
  const g=mesh(data);pieces.set(key,g);return g;
}

export async function character(id,{continuity={},legacy=false,profile:prior}={}){
  const profile=(await profiles)[id];
  if(!profile?.model) throw Error('Unknown cast ID '+id);
  const model=await actor(id,{separateFace:true});
  if(legacy) return model;
  if(prior && (prior.id!==id || prior.version!==profile.version || prior.model!==profile.model))
    throw Error('Mismatched recurring character '+id);
  return {model,profile:{...profile,voice:prior?.voice??profile.voice,
    continuity:{...profile.continuity,...prior?.continuity,...continuity}}};
}

export function act(rig,f,o={}){
  const {model,profile:p}=rig,s=p.scale;
  const {position=[0,0,0],yaw=0,target,gesture={},hands={},air=0,stance=0,swing=0,shift=0,lean=0}=o;
  const face=expressionAt(p,f,o);
  const Y=rot(0,yaw,0),world=(local,origin=position,q=Y)=>v(local).multiplyScalar(s).applyQuaternion(q).add(v(origin)).toArray();
  const breathing=o.breath??.006*Math.sin(.103*f*p.tempo);
  const pelvis=world([shift,.93-stance+air+breathing,.39*(o.seated||0)]);
  const body=Y.clone().multiply(rot(-lean-face.lean,0,-shift*.5));
  const local=a=>world([a[0],a[1]-.93,a[2]],pelvis,body);
  const render=(id,g,q,pos,figure=.66)=>{
    if(o.detail==='background' && /^(head_|catchlight|fringe|mouth|tongue|clasp|belt)|_(knee|elbow|lace|sole|cuff)$/.test(id))return;
    if(o.detail==='medium' && /^(catchlight|clasp)|_lace$/.test(id))return;
    const feature=id==='tongue'?'mouth':id.replace('catchlight_', 'head_eye_');
    if(featureHidden(o.id||p.id,feature)) return;
    if(o.drawPart) o.drawPart(id,g,{basis:basis(q),offset:pos});
    else draw(g,basis(q),pos,figure,undefined,0,
      /hand|head$/.test(id)?'skin':/fringe|brow/.test(id)?'hair':/thigh|shin|knee/.test(id)?'denim':
      /upper|lower|torso|cuff/.test(id)?'fabric':id==='clasp'?'metal':'plastic');
  };
  const part=(id,geo,q,pivot,anchor)=>render(id,geo,q,v(anchor).sub(v(pivot).applyQuaternion(q)).toArray());
  const piece=(id,pos,q,size,color,r=.014)=>render(id,block(size.map(x=>Math.round(x*s*1000)/1000),color,r*s),q,pos);
  part('torso',model.geometry.torso,body,[0,.93*s,0],pelvis);
  piece('belt',local([0,.976,0]),body,[.625,.044,.33],p.pants);
  piece('clasp',local([0,.977,-.173]),body,[.075,.034,.018],p.accent,.005);
  if(o.detail==='close'){
    piece('hem',local([0,1.02,0]),body,[.635,.048,.35],p.shirt,.022);
    for(const sign of [-1,1]){
      piece('collar'+sign,local([sign*.106,1.535,-.164]),
        body.clone().multiply(rot(0,0,sign*.45)),[.19,.06,.042],p.accent,.017);
    }
  }
  const neck=local([0,1.65+face.posture,0]),child=['girl','boy'].includes(p.group);
  const facePoint=(x,y,z)=>[x*(child?1.15:1),y*(child?1.12:1),z*(child?1.10:1)];
  const eyeCentre=facePoint(0,.278,-.224);
  let head=body,eyes,ay=0,ax=0;
  for(let i=0;i<4;i++){
    eyes=world(eyeCentre,neck,head);
    const d=target?v(target).sub(v(eyes)).normalize().applyQuaternion(Y.clone().invert()):v([0,0,-1]);
    ay=Math.atan2(-d.x,-d.z)+(o.look||0);
    ax=Math.asin(clamp(d.y,-1,1));
    head=Y.clone().multiply(rot(clamp(ax,-.92,.72)+face.pitch+(o.nod||0),clamp(ay,-1.24,1.24),face.roll));
  }
  part('head',model.geometry.head,head,model.pivots.head,neck);
  if(['crop','quiff','bob'].includes(p.hair)){
    for(let j=0;j<4;j++){
      const q=head.clone().multiply(rot(-.1,0,.08-j*.04));
      piece('fringe'+j,world(facePoint(-.15+j*.09,.467+.014*j,-.202),neck,head),q,
        [.097,.074,.077],p.hairColor,.018);
    }
  }
  const at=(x,y,z)=>world(facePoint(x,y,z),neck,head);
  if(o.detail==='close'){
    const long=['braid','long','pigtails','bob'].includes(p.hair);
    for(const sign of [-1,1]){
      const length=long?.29:.106;
      piece('temple'+sign,at(sign*.215,.39-length*.36,-.097),head,
        [.073,length,.145],p.hairColor,.033);
      if(['puff','coils','curly','pigtails'].includes(p.hair)){
        for(let j=0;j<3;j++)piece('curl'+sign+j,at(sign*(.187+.021*j),.48-.045*j,.024*j),
          head,[.13,.13,.145],p.hairColor,.061);
      }
    }
  }
  const ink='201925';
  const pupil=clamp(ay-clamp(ay,-1.24,1.24),-.22,.22);
  for(let i=0;i<2;i++){
    const sign=i?1:-1,x=.091*sign;
    const ex=x+face.side-pupil*.07,ey=.278+clamp(ax,-.4,.4)*.014;
    piece('head_eye_'+i,at(ex,ey,-.228),head,[.044,.062*face.lid,.018],ink,.009);
    if(face.lid>.38) piece('catchlight_'+i,at(ex-.007,ey+.009,-.24),head,[.011,.012,.006],'FFF4E2',.002);
    piece('head_brow_'+i,at(x,.338+face.brows[i],-.228),
      head.clone().multiply(rot(0,0,-sign*face.slope)),[.074,.016,.018],p.hairColor,.005);
    if(face.expression==='happy') piece('cheek_'+i,at(.139*sign,.239,-.222),head,[.047,.01,.009],'CF7868',.003);
  }
  const width=face.width;
  if(face.gap>.019){
    piece('mouth',at(0,.175,-.238),head,[width,face.gap,.024],'411F28',.012);
    if(face.gap>.025) piece('tongue',at(0,.174-face.gap*.28,-.251),head,[width*.62,.012,.008],'DB7B79',.003);
  }
  if(face.gap<=.019) for(const sign of [-1,1]){
    const angle=Math.atan2(face.curve,width*.5)*sign;
    piece('mouth',at(sign*width*.25,.175+face.curve*.16,-.24),head.clone().multiply(rot(0,0,angle)),
      [Math.hypot(width*.5,face.curve)+.006,.015,.021],ink,.006);
  }
  const arms={},feet={};
  const faceNormal=v([0,0,-1]).applyQuaternion(head).toArray();
  function segment(key,a,b,w,d,color,r=.018){
    const delta=v(b).sub(v(a));
    const q=new Quaternion().setFromUnitVectors(up,delta.clone().normalize());
    piece(key,v(a).lerp(v(b),.5).toArray(),q,[w,delta.length()/s+.033,d],color,r);
    return q;
  }
  for(const side of ['left','right']){
    const sign=side==='left'?-1:1;
    const leg=o.feet?.[side]||{position,lift:0,planted:!air};
    const hip=world([sign*.153,0,0],pelvis);
    const footYaw=leg.yaw===undefined?Y:rot(0,leg.yaw,0);
    const goal=world([sign*.153,.102+leg.lift+air,0],leg.position,footYaw);
    const foot=solve(hip,goal,v([sign*.035,0,-1]).applyQuaternion(Y).toArray(),.46*s,.46*s);
    const sole=v(foot.tip).addScaledVector(up,-.102*s).toArray();
    feet[side]={...foot,sole,floor:leg.position[1],planted:leg.planted};
    segment(side+'_thigh',hip,foot.mid,.267,.283,p.pants);
    segment(side+'_shin',foot.mid,foot.tip,.254,.269,p.pants);
    piece(side+'_knee',foot.mid,Y,[.252,.147,.252],p.pants,.046);
    piece(side+'_shoe',world([0,.01,-.03],foot.tip,footYaw),footYaw,[.283,.15,.36],ink,.024);
    piece(side+'_sole',world([0,-.078,-.03],foot.tip,footYaw),footYaw,[.288,.048,.37],'ECE6D9',.01);
    piece(side+'_lace',world([0,.046,-.169],foot.tip,footYaw),footYaw,[.18,.027,.049],p.accent,.007);
    const shoulder=local([sign*.438,1.53-face.shoulderDrop,0]);
    const rest=local(gesture[side]||[sign*.474,.876+.085*Math.abs(swing),-.066+sign*swing*.48]);
    const grip=hands[side],weight=grip?.weight??1;
    const target=grip?.phone?phoneSocket(world(eyeCentre,neck,head),faceNormal,side,s):grip?.target;
    const desired=grip?v(rest).lerp(v(target),clamp(weight)).toArray():rest;
    const arm=solve(shoulder,desired,v([sign*.52,-.8,.52]).applyQuaternion(Y).toArray(),.342*s,.358*s);
    arms[side]={...arm,contactError:grip&&weight>=1?arm.error:0};
    const sleeve=['jacket','hoodie','cardigan','coat','scarf'].includes(p.outfit);
    segment(side+'_upper',shoulder,arm.mid,.233,.276,p.shirt);
    const wrist=v(arm.mid).lerp(v(arm.tip),.66).toArray();
    const q=segment(side+'_lower',arm.mid,wrist,.207,.237,sleeve?p.shirt:p.skin);
    piece(side+'_elbow',arm.mid,Y,[.211,.187,.229],sleeve?p.shirt:p.skin,.046);
    piece(side+'_cuff',wrist,q,[.216,.045,.247],p.accent,.009);
    segment(side+'_hand',wrist,arm.tip,.207,.219,p.skin,.025);
  }
  eyes=world(eyeCentre,neck,head);
  const gaze=target?v(target).sub(v(eyes)).normalize().dot(v([-pupil,0,-1]).normalize().applyQuaternion(head)):1;
  const result={id:o.id||p.id,scale:s,position,torso:local([0,1.26,0]),head:eyes,arms,feet,gaze,
    faceNormal,lid:face.lid,
    worried:['sad','terrified','guilty'].includes(face.expression),expression:face.expression};
  registerPerformance(result);
  return result;
}

import {audit} from './motion.js';
window.auditActing=count=>{
  const samples=[];
  for(let frame=0;frame<count;frame++){
    const {actors,evidence}=window.qualityFrame(frame);
    samples.push({frame,actors:actors.filter(a=>a.arms),props:evidence?.props||[]});
  }
  return audit(samples);
};
