import {createScene} from './author.js';
const scene=await createScene({world:'selwick-street',lighting:'golden-hour',dressing:false,
  light:{radius:12,exposure:.79,power:.32},anchors:{exit:[2.6,0,-1.73],corner:[1.49,0,-1.73]}});
const lead=await scene.actor('ivo',{position:[-1.6,0,-1.73]});
const tail=await scene.actor('mara',{position:[-2.9,0,-1.73]});
lead.walkTo({mode:'run',target:'exit',frames:[0,60]});
tail.walkTo({mode:'sprint',target:'corner',frames:[0,60]}).lookAt({target:lead,frames:[0,60]});
scene.camera.shot({type:'fixed',eye:[.3,1.27,-10],target:[-1.8,1,-1.73],pan:[.25,1,-1.73],fov:39,frames:[0,30]});
scene.camera.shot({type:'fixed',eye:[2.4,1.24,-7.1],to:[3.7,1.24,-7.1],target:[-.14,1,-1.73],pan:[2,1,-1.73],fov:48,linear:true,frames:[30,60]});
scene.start();
