import {aim, play, draw, pack, box, point, ry, I, ramp, add, sub} from '../runtime.js';
import {Matrix3, Matrix4, Quaternion, Vector3} from '../three/node_modules/three/build/three.module.min.js';
import {world} from '../three/world/index.js';
import {look} from '../three/world/looks.js';
import {rigidCharacter, rigidAct, rigidStep, drawActionProp} from '../three/acting/rigid.js';
import {buildSets} from './sets.js';

const spec=await (await fetch('./script.json')).json();
const [street,kiran,edda]=await Promise.all([world('selwick',spec),rigidCharacter('kiran'),rigidCharacter('edda')]);
const sets=buildSets();
const hold=[-.37,.86,-2.08], plateStart=[.04,.016,-2.25];
const tongLength=Math.hypot(...sub(plateStart,hold));
box(0,0,-tongLength*.5,.048,.05,tongLength,'45352E');
box(.04,0,-tongLength*.5,.018,.035,tongLength,'56443A');
const tongs=pack();
const flat={draws:[]};

function barBasis(from,to){
  const direction=new Vector3(...sub(to,from)).normalize();
  const q=new Quaternion().setFromUnitVectors(new Vector3(0,0,-1),direction);
  return new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q)).toArray();
}

function drawWithLight(frame,paint,stage=flat){
  return street.render(stage,frame,look('warm-interior',{shadows:0,power:1.1,exposure:1.02,grain:0}),paint);
}

// Set the standing mark from actual authored shoulder and hand dimensions.
// The rendered door socket and hand are then evaluated independently.
function armLength(rig,side){
  const key=side+'_arm', pivot=rig.pivots[key], bounds=rig.bounds[key+'_hand']??rig.bounds[key];
  const local=[(bounds.lo[0]+bounds.hi[0])*.5,bounds.lo[1]+.03,(bounds.lo[2]+bounds.hi[2])*.5];
  return Math.hypot(...sub(local,pivot));
}

play(spec,f=>{
  const actionPoints={};
  if(f<48){
    aim([-1.21,1.28,-1.32],[.05,.9,-.43],51);
    return drawWithLight(f,()=>{
      draw(sets.hallwaySet);
      const step=rigidStep([.08,.18,-.24],[.08,.37,-.54],f/47,.13);
      rigidAct(kiran,f,{...step,target:[0,1.32,-1.45],expression:'suspicious'});
      return {quality:{actionPoints}};
    });
  }
  if(f<96){
    const t=ramp(f,63,95), hinge=[-.50,0,-.84];
    const transform={basis:ry(-.14-.52*t),offset:hinge};
    const shoulder=kiran.pivots.left_arm;
    const z=.066,y=1.04;
    const x=Math.sqrt(armLength(kiran,'left')**2-(shoulder[1]-y)**2-z**2);
    const socket=[x,y,z];
    const handle=point(transform,socket);
    const yaw=-Math.PI/2;
    const shoulderOffset=point({basis:ry(yaw),offset:[0,0,0]},shoulder);
    const mark=[hinge[0]-shoulderOffset[0],0,hinge[2]-shoulderOffset[2]];
    aim([.48,1.4,.78],[-.19,1.08,-.73],46);
    return drawWithLight(f,()=>{
      draw(sets.atticLandingSet);
      drawActionProp(sets.atticDoorLeaf,transform,{'door-handle':socket},actionPoints,.14);
      const pad=drawPad();
      draw(pad,transform.basis,handle,.14);
      rigidAct(kiran,f,{position:mark,yaw,target:handle,hands:{left:{target:handle,weight:ramp(f,48,55)}},
        expression:'neutral'});
      return {quality:{actionPoints}};
    });
  }

  const rise=.145*ramp(f,119,142);
  const y=plateStart[1]+rise;
  const horizontal=Math.sqrt(tongLength**2-(hold[1]-y)**2);
  const spread=Math.hypot(plateStart[0]-hold[0],plateStart[2]-hold[2]);
  const plate=[hold[0]+(plateStart[0]-hold[0])*horizontal/spread,y,
    hold[2]+(plateStart[2]-hold[2])*horizontal/spread];
  const shoulder=edda.pivots.right_arm;
  const z=Math.sqrt(armLength(edda,'right')**2-(hold[1]-shoulder[1])**2);
  const stance=[hold[0]-shoulder[0],0,hold[2]+z-shoulder[2]];
  aim([1.30,1.52,-3.98],[-.24,.67,-2.19],50);
  return drawWithLight(f,()=>{
    drawActionProp(sets.hotPlateMesh,{basis:I,offset:plate},{plate:[0,0,0]},actionPoints,.9);
    drawActionProp(tongs,{basis:barBasis(hold,plate),offset:hold},
      {'tongs-grip':[0,0,0],'tongs-tip':[0,0,-tongLength]},actionPoints,.15);
    if(f>=119)draw(sets.dryPrintMesh,I,[plate[0],.001,plate[2]],.12);
    rigidAct(edda,f,{position:stance,yaw:0,target:plate,hands:{right:{target:hold}},expression:'neutral'});
    return {quality:{actionPoints}};
  },street.pose(f));
});

let brassPad;
function drawPad(){
  if(!brassPad){
    box(0,0,0,.115,.078,.052,'BD904C',.13);
    brassPad=pack();
  }
  return brassPad;
}

