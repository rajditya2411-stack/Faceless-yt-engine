import {engine,box,cylinder,pack,draw,I,ry,rx,add,prod} from '../../runtime.js';
import {loadSet,importSet} from '../../sculta.js';
import {look} from './looks.js';

const catalog=new Map();
async function interior(name){
  if(!['home','school'].includes(name)) throw Error('Unknown interior '+name);
  const url=ext=>new URL(name+'.'+ext,import.meta.url);
  const manifest=await (await fetch(url('json'))).json();
  const bytes=await (await fetch(url('glb'))).arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(manifest.units!=='m'||manifest.up!=='Z'||manifest.sha256!==digest) throw Error('Unverified Sculta room '+name);
  const set=await importSet(bytes,manifest,new Set(),name+digest);
  for(const id of [...manifest.collision,...Object.keys(manifest.materials)]) if(!set.nodes.has(id))throw Error('Missing '+id);
  return set;
}

export async function world(name,spec,tiers=false){
  if(!engine)throw Error('World kits require Three.js');
  if(name!=='selwick'&&!spec.rooms?.includes(name))throw Error('Declare room in script.json first');
  const key=name==='selwick'?JSON.stringify([spec.sculta,tiers]):name;
  if(!catalog.has(key))catalog.set(key,(name==='selwick'?loadSet(spec.sculta,{tiers}):interior(name)).catch(e=>{catalog.delete(key);throw e}));
  const set=await catalog.get(key);
  const collision=set.manifest.collision;
  const ids=Array.isArray(collision)?collision:Object.keys(collision);
  function pose(frame,state={}){
    const moving={...state};
    if(name==='home'||name==='school')for(let j=0;j<8;j++)moving['drape_'+j]=.5+.5*Math.sin(.046*frame+j*.4);
    const layout=set.pose(moving);
    return {...layout,blockers:ids.map(id=>({id,...layout.bounds(id)}))};
  }
  return {...set,pose,stage(frame,preset,options,paint,state,detail=2){
    const layout=pose(frame,state);
    if(detail<2)layout.draws=layout.draws.filter(draw=>!draw.detail||draw.detail<=detail);
    return set.render(layout,frame,typeof preset==='string'?look(preset,options):preset,()=>paint(layout));
  }};
}

const builders={
  display(){
    for(const x of [-.51,.51]) box(x,.58,0,.056,1.16,.4,'5C3930');
    for(const h of [.1,.59,1.08]){
      box(0,h,0,1.04,.055,.44,'BC8A55');
      for(let j=0;j<4;j++){
        const x=-.362+j*.24;
        box(x,h+.16,0,.201,.27,.22,j%2?'CA7545':'236368');
        box(x,h+.16,-.115,.16,.09,.01,'FCE0A9');
      }
    }
  },
  lamp(){
    cylinder(0,1.5,0,.055,3,16,'263844');cylinder(0,.23,0,.114,.46,20,'394957');
    cylinder(0,3,0,.24,.07,16,'BD875C');cylinder(0,3.23,0,.184,.42,12,'FFD094',.95);
    cylinder(0,3.47,0,.26,.11,16,'293644');
  },
  bench(){
    for(const x of [-.73,.73]){
      for(const z of [-.17,.17])box(x,.21,z,.064,.42,.07,'28353B');
      box(x,.68,.18,.06,.63,.08,'28353B');
    }
    for(let j=0;j<4;j++)box(0,.445,.1*j-.19,1.86,.063,.086,'B57540');
    for(const y of [.68,.85])box(0,y,.17,1.86,.14,.06,'B27141');
  },
  bin(){cylinder(0,.36,0,.21,.72,20,'2D5154');cylinder(0,.73,0,.23,.07,20,'253A3A');cylinder(0,.68,0,.22,.037,20,'D7AB6A')},
  utility(){box(0,.51,0,.66,1.02,.32,'63716E');for(let j=0;j<7;j++)box(0,.19+.05*j,-.17,.42,.015,.028,'333B3D')},
  drain(){cylinder(0,0,0,.32,.02,24,'3F4243');for(let j=-3;j<=3;j++)box(0,.013,j*.062,.39,.009,.031,'171E25')},
  stripe(){box(0,0,0,1.5,.008,.089,'EAD5A4')},
  sign(){box(0,0,0,1.07,.46,.12,'214047');for(let j=-2;j<=2;j++)box(j*.158,0,-.069,.086,.19-.04*(j%2),.019,'FFE298',.9)},
  poster(){box(0,0,0,.59,.82,.018,'E5CF95');box(0,.105,.014,.47,.43,.015,'B54634');for(let i=0;i<3;i++)box(0,-.17-i*.064,.016,.41-i*.063,.021,.018,'303C4C')},
  pot(){cylinder(0,.15,0,.175,.3,16,'C27250');cylinder(0,.29,0,.19,.054,16,'DD8B5D')},
  leaves(){for(let i=0;i<9;i++)box(.127*Math.sin(i*2.4),.34+i*.04,.138*Math.cos(i*2.4),.14,.22,.15,i%2?'427350':'78A154')},
  wheel(){
    cylinder(0,0,0,.315,.16,24,'15181D');
    for(const sign of [-1,1]){
      cylinder(0,.087*sign,0,.194,.026,24,'98A2A8');
      cylinder(0,.103*sign,0,.087,.027,20,'35404B');
    }
  },
  silhouette(){
    box(0,.5,0,3.2,.74,1.37,'98332C');
    box(0,1,0,1.93,.58,1.26,'293F54');
  },
  commuter(){
    builders.silhouette();
    for(const x of [-1.02,1.02])box(x,.29,0,.58,.58,1.48,'15181D');
  },
  walkerTorso(){
    box(0,.97,0,.43,.51,.26,'324957');
    box(0,1.39,0,.31,.32,.29,'9A705B');
    box(0,1.56,.02,.33,.08,.31,'29323B');
  },
  walkerArm(){box(0,-.19,0,.13,.38,.15,'394653')},
  walkerLeg(){
    box(0,-.31,0,.16,.62,.17,'343C4D');
    box(0,-.64,-.04,.17,.12,.24,'242B37');
  },
  shade(){
    for(let i=0;i<3;i++)box(0,.002*i,0,.9-i*.19,.002,.62-i*.12,'344856');
  },
  car(){
    box(0,.52,0,3.2,.56,1.37,'A53E32');box(0,.99,0,1.89,.58,1.26,'293F54');box(0,1.3,0,1.97,.065,1.31,'A83D31');
    for(const z of [-.69,.69]){
      box(0,.99,z*.91,.075,.6,.04,'C45045');
      box(0,.67,z,.023+2.92,.024,.031,'D09668');
      for(const x of [-.45,.56])box(x,.806,z,.17,.022,.039,'DDD7C6');
      box(-1.61,.5,z*.68,.03,.145,.25,'FF4223',1);
      box(1.61,.55,z*.68,.03,.145,.24,'FFF0BB',1);
    }
  },
  mote(){box(0,0,0,.009,.009,.009,'FFE1A4',.85)}
};
const props=new Map();
export function prop(name,position,finish='metal',yaw=0,brightness=1){
  if(!Object.hasOwn(builders,name))throw Error('Unknown prop '+name);
  if(!props.has(name)){builders[name]();props.set(name,pack())}
  draw(props.get(name),name==='wheel'?rx(Math.PI/2):yaw?ry(yaw):I,position,0,[brightness,brightness,brightness],0,finish);
}
export function pedestrian(f,{start=0,from=[-5,0,-3.35],speed=.96,phase=0}={}){
  const time=(f-start)/30, at=add(from,[speed*time,0,0]);
  const yaw=Math.sign(speed)*-Math.PI/2;
  prop('walkerTorso',at,'fabric',yaw);
  for(const part of ['walkerArm','walkerLeg'])
    if(!props.has(part)){builders[part]();props.set(part,pack())}
  for(const sign of [-1,1]){
    const swing=Math.sin(time*9+phase)*.56*sign;
    for(const arm of [false,true]){
      const pivot=add(at,[0,arm?1.18:.73,sign*(arm?.27:.12)]);
      draw(props.get(arm?'walkerArm':'walkerLeg'),prod(ry(yaw),rx(arm?-swing:swing)),pivot);
    }
  }
  return at;
}

export function activity(name,f,detail=2,background=false){
  if(name==='selwick'){
    for(const x of [-3.4,3.5])prop('lamp',[x,0,-1.39],'metal',0,.94+.06*Math.sin(.4*f+x));
    prop('bench',[-2.34,0,-.56],'wood');prop('bin',[3,0,-.49]);
    prop('display',[2.35,0,-.37],'wood');
    prop('utility',[-4.08,0,-.26]);prop('drain',[1.82,.011,-2.59]);
    for(let j=-4;j<=4;j++)prop('stripe',[j*2.6,.013,-5.8],'paint');
    const car=[-7.4+f*.32,.02,-4.42];
    prop(['silhouette','commuter','car'][detail],car,'paint');
    if(detail===2)for(const x of [-1.02,1.02])for(const z of [-.69,.69])prop('wheel',add(car,[x,.31,z]),'metal');
    prop('sign',[2.04,2.81,-.24],'glass',0,.78+.22*Math.sin(f*.16));
    if(background){
      const walker=pedestrian(f);
      prop('shade',[walker[0]+.2,.014,walker[2]+.16],'asphalt');
      pedestrian(f,{from:[5.2,0,-6.15],speed:-.74,phase:1.7});
    }
  }else{
    prop('poster',[name==='home'?.86:1.02,2.2,-3.52],'paint');
    if(name==='school')prop('poster',[-3.41,1.89,-3.56],'paint');
    for(let i=0;i<18;i++)prop('mote',[1.1+Math.sin(i*38+.017*f),.8+1.22*(.5+.5*Math.sin(i*51+f*.013)),Math.cos(i*15)-1.3],'plastic');
  }
  const plant=name==='selwick'?[1.61,0,-.55]:[2.72,.54,-3.33];
  prop('pot',plant,'concrete');prop('leaves',add(plant,[.046*Math.sin(f*.067),0,0]),'fabric');
}
