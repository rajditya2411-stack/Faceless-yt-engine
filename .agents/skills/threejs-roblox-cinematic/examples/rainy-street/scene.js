import {createScene} from './author.js';
const scene=await createScene({world:'selwick-street',lighting:'rainy-night',weather:{rain:.6,fog:.035},
  light:{radius:10,power:3,source:[-1.15,2.21,-.89]},anchors:{awning:[.35,0,-1.73]}});
const ivo=await scene.actor('ivo',{position:[-1.51,0,-1.73]});
ivo.walkTo({target:'awning',frames:[0,60]}).lookAt({target:[3,1.6,-2],frames:[0,60]})
  .express('suspicious',{intensity:.8,frames:[24,60]});
scene.camera.shot({type:'fixed',eye:[2,1.47,-9.7],to:[1.1,1.6,-8],target:[0,1.6,0],fov:51,frames:[0,30]});
scene.camera.shot({type:'tracking',subject:ivo,eye:[1.85,.03,-3.5],target:[.03,1,-1.73],frames:[30,60]});
scene.start({settings:()=>window.control==='fog'?{fog:.75,rain:1}:{}});
