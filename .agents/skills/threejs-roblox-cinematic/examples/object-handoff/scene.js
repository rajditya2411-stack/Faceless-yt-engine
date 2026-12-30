import {createScene} from './author.js';
import {box,pack,draw,I,blend,ramp} from '../runtime.js';
const key=f=>blend([-.14,1.13,-.81],[.14,1.13,-.81],ramp(f,6,51));
// This archived study demonstrates two-link contact choreography. A release
// with straight limbs must reblock the handoff around fixed shoulder reach.
const scene=await createScene({world:'home',lighting:'warm-interior',anchors:{key},rig:'articulated'});
const a=await scene.actor('mara',{position:[-.62,0,-1],yaw:Math.PI+.5});
const b=await scene.actor('ivo',{position:[.62,0,-1],yaw:Math.PI-.52});
const left=[-.15,0,0],right=[.15,0,0];
a.reach({target:'key',hand:'left',offset:left,frames:[0,44],release:7});
b.reach({target:'key',hand:'right',offset:right,frames:[15,60],attack:7});
a.lookAt({target:b,frames:[0,21]}).lookAt({target:'key',frames:[21,60]});
b.lookAt({target:'key',frames:[0,34]}).lookAt({target:a,frames:[34,60]});
box(0,0,0,.3,.11,.06,'AE1721');
box(0,0,.032,.06,.06,.008,'FFCB48',.7);
const token=pack();
scene.camera.shot({type:'fixed',eye:[0,1.42,2.8],target:[0,1.2,-1],fov:51,frames:[0,30]});
scene.camera.shot({type:'fixed',eye:[0,1.36,.59],target:[0,1.13,-.81],fov:42,frames:[30,60]});
scene.start({paint:({f})=>{
  const position=key(f),grips={};
  if(f<=36)grips.mara={side:'left',offset:left};
  if(f>=22)grips.ivo={side:'right',offset:right};
  draw(token,I,position);
  return {props:[{id:'token',position,grips}]};
}});
