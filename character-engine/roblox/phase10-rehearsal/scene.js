import {createScene} from './author.js';
const scene=await createScene({world:'home',lighting:'warm-interior',models:{maya:'mara'},
  anchors:{spark:[.22,1.5,.12]}});
const maya=await scene.actor('maya',{yaw:Math.PI-.16,pose:f=>window.control==='face'?{expression:'neutral',intensity:0}:{}});
maya.lookAt({target:'spark',frames:[0,60]})
  .express('suspicious',{frames:[0,24],intensity:.8})
  .express('shocked',{frames:[24,60],fade:5});
scene.camera.shot({type:'dolly-in',subject:maya,frames:[0,30]});
scene.camera.shot({type:'reaction',subject:maya,frames:[30,60]});
scene.start({settings:()=>window.control==='light'?{exposure:.26,power:0}:{power:1.8}});
