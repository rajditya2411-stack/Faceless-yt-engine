// Deterministic, depth-tested geometry. No overlays or simulation history.
import {box,pack,draw,ry,rx,prod} from '../runtime.js';
const stamps=new Map();
const hash=i=>{const n=Math.sin(i*131.73+91.31)*43758.545;return n-Math.floor(n)};
function stamp(color,size){
  const key=color+':'+size;
  if(!stamps.has(key)){
    box(0,0,0,size,size*.65,size*.65,color,1);
    stamps.set(key,pack());
  }
  return stamps.get(key);
}
export function particles(frame,{at,start,end=start+1,life=20,count=32,seed=1,
  size=.009,color='FFE39C',speed=.25,lift=.3,gravity=1,wind=[0,0,0],stretch=1}){
  if(!Number.isInteger(count)||count<1||count>256||!(life>0&&size>0&&end>start))throw Error('Invalid particle budget or interval');
  if(frame<start||frame>=end+life)return 0;
  const geometry=stamp(color,size);
  let visible=0;
  for(let i=0;i<count;i++){
    const k=i*8+seed,birth=start+Math.floor((end-start)*i/count),age=frame-birth;
    if(age<0||age>=life)continue;
    const origin=typeof at==='function'?at(birth):at;
    const t=age/30,a=hash(k)*Math.PI*2,v=speed*(.25+.75*hash(k+1));
    const velocity=[Math.cos(a)*v,lift*(.4+hash(k+2))-.5*gravity*t,Math.sin(a)*v];
    const pos=origin.map((x,j)=>x+t*(velocity[j]+wind[j]));
    const scale=(.5+hash(k+3)*.6)*(1-age/life);
    draw(geometry,prod(ry(a+3*t),rx(a+6*t)).map((x,i)=>x*scale*(i<3?stretch:1)),pos);
    visible++;
  }
  return visible;
}
export function flash(frame,start,duration,peak){
  if(!(duration>0&&peak>=0))throw Error('Invalid flash');
  const t=(frame-start)/duration;
  return t>=0&&t<1?peak*(1-t)**3:0;
}

const weatherParticles={
  snow:{color:'E5F0FF',life:100,count:72,size:.029,speed:.58,lift:-.4,gravity:.18,wind:[.37,0,0]},
  dust:{color:'B9A085',life:48,count:40,size:.018,speed:.39,lift:.17,gravity:.12,wind:[.7,0,0]},
  smoke:{color:'6A7680',life:65,count:35,size:.079,speed:.17,lift:.66,gravity:-.12},
  sparks:{color:'FFD783',life:20,count:42,size:.012,speed:.86,lift:.7,gravity:3.1},
  splash:{color:'A6D7EA',life:17,count:40,size:.016,speed:1.1,lift:1.3,gravity:6.1},
  breath:{color:'C7DFE7',life:26,count:24,size:.027,speed:.18,lift:.12,gravity:0,wind:[0,0,.53]},
  'motion-streaks':{color:'CCDAF2',life:14,count:30,size:.023,speed:.18,lift:0,gravity:0,wind:[1.6,0,0],stretch:5}
};

export const effectNames=[
  'rain','snow','fog','dust','smoke','sparks','wind','lightning','puddles','splash','breath',
  'impact','shake','speed-ramp','motion-streaks','flicker','silhouette','focus','dream','memory'
];

export function speedRamp(progress,strength=.7){
  const t=Math.max(0,Math.min(1,progress));
  return t-Math.max(0,Math.min(1,strength))*Math.sin(2*Math.PI*t)/(2*Math.PI);
}

// A low tier uses fewer instances or a cheaper lighting approximation. All
// cues accept absolute frame numbers and can be evaluated in reverse order.
export function effect(name,frame,{at=[0,1,0],start=0,end=start+30,quality='full',seed=1}={}){
  if(!effectNames.includes(name)||!['off','low','full'].includes(quality)||!(end>start))
    throw Error('Invalid effect cue '+name);
  const low=quality==='low',age=frame-start,active=age>=0&&frame<end&&quality!=='off';
  const result={light:{},offset:[0,0,0],progress:null,paint:()=>0};
  if(!active)return result;
  const scale=low?.38:1, pulse=Math.sin(Math.PI*age/(end-start));
  if(Object.hasOwn(weatherParticles,name)){
    const preset=weatherParticles[name];
    result.paint=()=>particles(frame,{...preset,at,start,end,seed,count:Math.max(1,Math.round(preset.count*scale))});
  }else switch(name){
    case 'rain':result.light.rain=.76*scale;break;
    case 'fog':result.light.fog=.071*scale;break;
    case 'wind':
      result.paint=()=>particles(frame,{...weatherParticles.dust,at,start,end,seed,count:low?10:36,wind:[1.9,0,0]});
      break;
    case 'lightning':result.light.exposure=1+.95*scale*Math.max(flash(frame,start,7,1),flash(frame,start+10,9,.72));break;
    case 'puddles':result.light.wet=scale;break;
    case 'impact':result.light.exposure=1+.48*scale*flash(frame,start,9,1);break;
    case 'shake':result.offset=[.065*Math.sin(age*2.4),.045*Math.cos(age*1.9),0].map(v=>v*pulse*scale);break;
    case 'speed-ramp':result.progress=speedRamp(age/Math.max(1,end-start-1),scale);break;
    case 'flicker':result.light.power=1.3+scale*(hash(seed+Math.floor(age/2))-.5);break;
    case 'silhouette':Object.assign(result.light,{exposure:.55,fillRGB:[.015,.025,.045],rimRGB:[.58,.64,.9],power:0});break;
    case 'focus':Object.assign(result.light,low?{vignette:pulse*.28}:{focusDistance:2+2*pulse,focusRange:.65,blurRadius:3.2*pulse});break;
    case 'dream':Object.assign(result.light,{grade:[1,.83,1.14],bloom:low?0:.43,fog:.03});break;
    case 'memory':Object.assign(result.light,{grade:[1.15,.95,.68],vignette:low?.12:.26,grain:low?0:.035});break;
  }
  return result;
}
