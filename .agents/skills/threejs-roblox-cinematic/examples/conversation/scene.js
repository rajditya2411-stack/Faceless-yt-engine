import {createScene} from './author.js';
const scene=await createScene({world:'home',lighting:'warm-interior',light:{power:1.8}});
const a=await scene.actor('mara',{position:[-.42,0,-1.05],yaw:Math.PI+1,
  pose:f=>({visemes:[{start:5,end:11,shape:'O'},{start:12,end:18,shape:'A'}]})});
const b=await scene.actor('ivo',{position:[.54,0,-1.05],yaw:Math.PI-1,
  pose:f=>({visemes:[{start:39,end:47,shape:'E'}]})});
a.lookAt({target:b,frames:[0,60]}).express('confused',{frames:[0,60],fade:6});
b.lookAt({target:a,frames:[0,60]}).express('happy',{frames:[30,60],fade:8});
scene.camera.shot({type:'fixed',eye:[.06,1.53,2.63],target:[.06,1.41,-1.05],fov:46,frames:[0,30]});
scene.camera.shot({type:'reaction',subject:b,eye:[-1.47,.04,1.1],frames:[30,60]});
scene.start();
