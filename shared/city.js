import { polygon as poly, line, box, oval, shade } from './illustration.js';

// Stable blocks and street furniture: their identity never changes with animation time.
export const DISTRICT = [
  {x:-160,w:265,h:420,kind:'shop',color:'#D8CCB8'},
  {x:126,w:230,h:510,kind:'office',color:'#D8D9D4'},
  {x:378,w:160,h:365,kind:'clock',color:'#D0C6B5'},
  {x:567,w:247,h:450,kind:'shop',color:'#C0CBD0'},
  {x:839,w:250,h:520,kind:'office',color:'#D9CDBD'},
  {x:1110,w:210,h:335,kind:'warehouse',color:'#DAD5CB'},
];
export function cityTheme(style,time='day') {
  const night=time==='night',dusk=time==='dusk'||time==='alert';
  return {night,sky:night?'#192B42':dusk?'#DDA69A':'#91BCE2',haze:night?'#65778B':dusk?'#F6D4AC':'#E8EFF0',
    road:night?'#303844':'#636971',sidewalk:night?'#72747A':'#E3D7C5',curb:night?'#9B9690':'#F6EDDE',
    glass:night?'#E3BD77':'#94B2C6',far:night?'#3C5066':'#BFCCD4',tree:night?'#465845':'#99A858',
    accent:style==='neubrutalism'?'#5A88B8':'#7F98A9',ink:style==='neubrutalism'?'#49464A':'#6C6B67',lw:style==='neubrutalism'?2.5:1.6};
}
export function drawDistrictBuilding(c,b,a) {
  const {w=200,h=400,x=0,y=1300}=b,{lw,ink}=a;
  c.save();c.translate(x,y);c.rotate((b.tilt||0)*Math.PI/180);
  const material=b.color||({glass:'#BACBD3',cyan:'#BACBD3',sage:'#AFB8A2',terra:'#C5AB99',coral:'#C5AB99',yellow:'#D5C7A0',concrete:'#D5CDBC',grey:'#C4C7C5'}[b.style])||'#D5CDBC';
  const color=a.night?shade(material,-80):material,side=Math.min(40,w*.16);
  poly(c,[[0,-h],[w,-h],[w+side,-h-22],[side,-h-22]],shade(color,16),ink,lw);
  poly(c,[[w,-h],[w+side,-h-22],[w+side,-18],[w,0]],shade(color,-27),ink,lw);
  box(c,0,-h,w,h,color,0,ink,lw);box(c,-5,-h+4,w+10,10,shade(color,22),0,ink,lw);
  if(b.rooftops) drawRooftopProps(c,w*.5,-h-12,b.rooftops,a);
  const rows=Math.max(1,Math.floor((h-120)/95)),cols=b.kind==='clock'?1:Math.max(2,Math.floor(w/65)),pad=19,ww=(w-pad*2)/cols;
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++) {
    const xx=pad+k*ww,yy=-h+38+r*88;
    box(c,xx,yy,ww-10,48,a.glass,0,ink,lw);
    poly(c,[[xx+2,yy+2],[xx+ww-12,yy+2],[xx+2,yy+37]],a.night?'#F2D39A':'#DCE6E7',null);
    line(c,[[xx+ww*.46,yy],[xx+ww*.46,yy+48]],ink,lw);box(c,xx-3,yy+48,ww-4,5,shade(color,-15),0,null);
  }
  box(c,15,-95,w-30,91,a.glass,0,ink,lw);
  for(let k=1;k<4;k++)line(c,[[15+(w-30)*k/4,-94],[15+(w-30)*k/4,-4]],ink,3);
  box(c,8,-105,w-16,13,shade(color,-37),0,ink,lw);
  if(b.kind==='shop'){box(c,11,-128,w-22,25,a.accent,0,ink,lw);line(c,[[w*.3,-116],[w*.7,-116]],'#EDE8DD',3);}
  if(b.kind==='clock') {
    poly(c,[[-12,-h],[w/2,-h-57],[w+12,-h]],'#71777C',ink,lw);
    oval(c,w/2,-h+62,27,27,'#EFE9D9',ink,lw);line(c,[[w/2,-h+43],[w/2,-h+62],[w/2+13,-h+69]],ink,3);
  }
  if(b.kind==='warehouse'){box(c,25,-150,w-50,145,'#6E757B',0,ink,lw);for(let yy=-135;yy<0;yy+=15)line(c,[[27,yy],[w-27,yy]],'#A5A7A5',1);}
  if(b.sign){box(c,8,-h+13,w-16,27,a.accent,0,ink,lw);c.fillStyle='#F8F2E7';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText(String(b.sign),w/2,-h+32,w-26);}
  if(b.damage>0){const d=Math.min(1,b.damage);poly(c,[[w*.3,-h],[w*.38,-h+h*d*.5],[w*.5,-h+h*d*.35],[w*.6,-h+h*d*.7]],'#4C4A49',null);}
  c.restore();
}
export function drawStreetProp(c,kind,x,y,s,a) {
  c.save();c.translate(x,y);c.scale(s,s);const {ink,lw}=a;
  if(kind==='manhole') {
    oval(c,0,0,38,15,'#555B60',ink,lw);
    for(let i=-2;i<=2;i++)line(c,[[i*10-8,-7],[i*10+8,7]],'#929696',1);
  } else if(kind==='tactile') {
    box(c,-62,-12,124,24,'#C5AD70',0,null);
    for(let xx=-56;xx<60;xx+=10)for(let yy=-7;yy<10;yy+=8)oval(c,xx,yy,1.5,1.5,'#8E7C4B');
  } else if(kind==='arrow') {
    poly(c,[[-7,35],[7,35],[7,-10],[22,-10],[0,-36],[-22,-10],[-7,-10]],'#DDDCD1',null);
  } else if(kind==='tree') {
    oval(c,8,2,53,9,'#00000016');box(c,-7,-142,14,142,'#8F7D62',0,ink,lw);
    box(c,-44,-226,80,73,a.tree,5,null);box(c,-61,-192,111,65,shade(a.tree,-8),4,null);
    box(c,-37,-232,57,57,shade(a.tree,12),3,null);box(c,15,-202,35,66,shade(a.tree,-17),2,null);
    box(c,-34,-12,69,17,shade(a.sidewalk,-30),1,ink,lw);
  } else if(kind==='lamp') {
    line(c,[[0,0],[0,-245],[13,-265],[63,-265]],ink,10);box(c,47,-270,34,12,'#D8BC71',3,ink,lw);box(c,-10,-18,20,18,ink,2,null);
  } else if(kind==='bench') {
    for(const yy of [-56,-42,-28])box(c,-56,yy,112,9,'#AE8961',1,ink,lw);
    box(c,-60,-21,120,10,'#BE9C70',1,ink,lw);for(const xx of [-44,44])line(c,[[xx,-30],[xx,0]],ink,6);
  } else if(kind==='planter') {
    for(let i=0;i<5;i++)box(c,-43+i*19,-42-(i%2)*9,27,31,shade(a.tree,i*3),6,null);
    box(c,-52,-22,104,22,'#B9AC92',2,ink,lw);box(c,-48,-4,96,6,'#918777',1,null);
  } else if(kind==='bin') {
    box(c,-19,-61,38,61,'#666D6C',4,ink,lw);box(c,-23,-66,46,11,'#444D50',3,ink,lw);for(let xx=-12;xx<=12;xx+=8)line(c,[[xx,-49],[xx,-9]],'#A2A4A0',1);
  } else if(kind==='bollard'){box(c,-6,-52,12,52,'#575D60',4,ink,lw);box(c,-6,-40,12,10,'#E4C76F',0,null);}
  else if(kind==='cone'){poly(c,[[-18,-2],[0,-56],[18,-2]],'#C68B56',ink,lw);poly(c,[[-10,-26],[10,-26],[13,-17],[-13,-17]],'#EEE5D5',null);box(c,-24,-4,48,6,'#4C5357',1,null);}
  c.restore();
}

/** rooftops: true for a standard mix, or an array of waterTower/ac/antenna/stairs. */
export function drawRooftopProps(c,x,y,props,a) {
  const kinds=Array.isArray(props)?props:['waterTower','ac','antenna','stairs'];
  c.save();c.translate(x,y);
  kinds.forEach((kind,i)=>{
    c.save();c.translate((i-(kinds.length-1)/2)*46,0);const {ink,lw}=a;
    if(kind==='waterTower') {
      line(c,[[-15,0],[-11,-31],[11,-31],[15,0]],ink,lw);
      box(c,-18,-65,36,35,'#9A8C77',3,ink,lw);poly(c,[[-21,-65],[0,-77],[21,-65]],'#766D60',ink,lw);
      line(c,[[-17,-50],[17,-50]],ink,1);
    } else if(kind==='ac') {
      box(c,-19,-26,38,26,'#AEB5B4',2,ink,lw);for(let xx=-12;xx<15;xx+=6)line(c,[[xx,-21],[xx,-6]],ink,1);
    } else if(kind==='antenna') {
      line(c,[[0,0],[0,-78]],ink,lw);for(let yy=-60;yy<-20;yy+=16)line(c,[[-16,yy],[16,yy]],ink,1.5);
    } else if(kind==='stairs') {
      poly(c,[[-20,0],[-20,-37],[5,-37],[20,-22],[20,0]],'#B8B4A9',ink,lw);
      for(let k=0;k<4;k++)line(c,[[-16+k*8,-k*5],[-8+k*8,-k*5]],ink,2);
    }c.restore();
  });c.restore();
}

function boulevardBlock(c,side,index,a,rooftops) {
  // Project a facade along the street. Horizontal window bands share its perspective.
  const scale=1-index*.21,nearY=1390-index*67,farY=nearY-160*scale;
  const nearX=540+side*(375-index*85),farX=540+side*(165-index*33);
  const height=(670-index*95)*scale;
  const q=[[nearX,nearY-height],[farX,farY-height*.67],[farX,farY],[nearX,nearY]];
  const sample=(u,v)=>{const top=[q[0][0]*(1-u)+q[1][0]*u,q[0][1]*(1-u)+q[1][1]*u],bot=[q[3][0]*(1-u)+q[2][0]*u,q[3][1]*(1-u)+q[2][1]*u];return [top[0]*(1-v)+bot[0]*v,top[1]*(1-v)+bot[1]*v];};
  const face=(u,v,w,h,color,outline=true)=>poly(c,[sample(u,v),sample(u+w,v),sample(u+w,v+h),sample(u,v+h)],color,outline?a.ink:null,a.lw*scale);
  const col=a.night?'#666D77':index%2?'#C4CCD0':'#DDD4C6';
  poly(c,q,col,a.ink,a.lw);
  if(rooftops){c.save();c.translate((nearX+farX)/2,(q[0][1]+q[1][1])/2);c.scale(scale,scale);drawRooftopProps(c,0,0,rooftops,a);c.restore();}
  // Broad street-facing end wall anchors the block beyond the image edge.
  const xOuter=nearX+side*250*scale;
  poly(c,[[xOuter,nearY-height],[nearX,nearY-height],[nearX,nearY],[xOuter,nearY]],shade(col,8),a.ink,a.lw);
  for(let row=0;row<4;row++) {
    face(0,.12+row*.16,1,.105,a.glass);
    for(let k=0;k<5;k++)line(c,[sample(k/5,.12+row*.16),sample(k/5,.225+row*.16)],a.ink,a.lw);
    face(0,.23+row*.16,1,.013,shade(col,-25),false);
    for(let k=0;k<3;k++){const xx=Math.min(xOuter,nearX)+20*scale+k*72*scale;box(c,xx,nearY-height+height*(.12+row*.16),52*scale,height*.105,a.glass,0,a.ink,a.lw*scale);}
  }
  face(0,.86,1,.14,a.glass);face(0,.81,1,.045,a.accent);
  face(0,.02,1,.018,shade(col,20));
  for(let k=1;k<5;k++)line(c,[sample(k/5,.86),sample(k/5,1)],a.ink,3*scale);
  // Banner, awning and entrance canopy provide identity beyond window repetition.
  const banner=sample(.25,.39);
  box(c,banner[0]-12*scale,banner[1],24*scale,86*scale,side<0?'#C48984':a.accent,0,null);
  line(c,[[banner[0]-5*scale,banner[1]+20*scale],[banner[0]+5*scale,banner[1]+30*scale],[banner[0]-5*scale,banner[1]+40*scale]],'#F6ECDE',3*scale);
}
export function drawReferenceCity(c,cam,t,o,style,withCamera,legacy) {
  const a=cityTheme(style,o.timeOfDay),atm={...legacy,...a},layer=(d,fn)=>withCamera(c,cam,d,fn);
  const g=c.createLinearGradient(0,0,0,1300);g.addColorStop(0,a.sky);g.addColorStop(1,a.haze);c.fillStyle=g;c.fillRect(-600,-600,2300,3100);
  layer(.06,()=>{oval(c,820,345,42,42,a.night?'#F4E7C0':'#F7EDCD');
    for(const [x,y,s] of [[140,430,1],[670,535,.7],[920,610,.45]]){box(c,x,y,150*s,22*s,a.night?'#738191':'#F1F4EF',8,null);box(c,x+40*s,y-17*s,72*s,25*s,a.night?'#738191':'#F1F4EF',8,null);}o.onSky?.(c,atm);
  });
  layer(.22,()=>{for(let i=-2;i<13;i++){const h=120+((i+9)*71%230);box(c,i*108,1160-h,96,h,a.far,0,null);for(let j=0;j<3;j++)box(c,i*108+15+j*24,1190-h,13,h-45,shade(a.far,10),0,null);}o.onFar?.(c,atm);});
  const boulevard=o.layout==='boulevard';
  layer(.52,()=>{
    if(boulevard) {
      for(let i=3;i>=0;i--)for(const sign of [-1,1])boulevardBlock(c,sign,i,a,o.rooftops);
      box(c,340,1020,400,52,'#BBB9AE',0,a.ink,a.lw);box(c,355,1025,370,26,a.glass,0,a.ink,1);for(let xx=380;xx<720;xx+=40)line(c,[[xx,1025],[xx,1050]],a.ink,1);
    } else for(const b of o.buildings||DISTRICT) drawDistrictBuilding(c,{...b,rooftops:b.rooftops??o.rooftops,y:1300},a);
    o.onMid?.(c,atm);
  });
  layer(1,()=>{
    // In perspective the pavement recedes to the vanishing point, not a horizontal cutoff.
    if(boulevard) {
      poly(c,[[-500,1300],[450,1120],[-520,2200],[-500,2200]],a.sidewalk,null);
      poly(c,[[630,1120],[1600,1300],[1600,2200]],a.sidewalk,null);
    } else box(c,-500,1300,2100,1200,a.sidewalk,0,null);
    if(boulevard) {
      poly(c,[[450,1120],[630,1120],[1600,2200],[-520,2200]],a.road,null);
      line(c,[[440,1120],[-560,2200]],a.curb,12);line(c,[[640,1120],[1640,2200]],a.curb,12);
      for(let i=0;i<8;i++){const yy=1175+i*i*14,ww=2+i*1.5;poly(c,[[540-ww,yy],[540+ww,yy],[540+ww+2,yy+12+i*6],[540-ww-2,yy+12+i*6]],'#E5E3D8',null);}
      if(o.crosswalk!==false)for(let i=-3;i<=3;i++){const xx=(o.crosswalkX??540)+i*70;poly(c,[[xx-19,1510],[xx+19,1510],[xx+28+i*8,1610],[xx-28+i*8,1610]],'#ECE7DC',null);}
    } else {
      for(let x=-400;x<1600;x+=150)line(c,[[x,1300],[x-20,1435]],'#BFB6A7',1);
      box(c,-500,1419,2100,16,a.curb,0,a.ink,1);box(c,-500,1435,2100,1000,a.road,0,null);
      for(let x=-400;x<1600;x+=110)box(c,x,1700,64,7,'#E8E5DB',0,null);
      if(o.crosswalk!==false)for(let i=-3;i<=3;i++){const xx=(o.crosswalkX??540)+i*73;poly(c,[[xx-23,1455],[xx+23,1455],[xx+30+i*5,1640],[xx-30+i*5,1640]],'#E9E5DA',null);}
    }
    const trees=Array.isArray(o.trees)?o.trees:o.trees===false?[]:boulevard?[100,980]:[65,995];for(const x of trees)drawStreetProp(c,'tree',x,1360,1.05,a);
    if(o.streetDetails!==false){
      drawStreetProp(c,'manhole',boulevard?690:850,1760,1,a);
      drawStreetProp(c,'arrow',boulevard?380:240,1810,1,a);
      if(o.crosswalk!==false)drawStreetProp(c,'tactile',o.crosswalkX??540,boulevard?1480:1400,1,a);
    }
    if(boulevard && o.trees!==false && !Array.isArray(o.trees))for(const sign of [-1,1])for(let i=1;i<=3;i++)drawStreetProp(c,'tree',540+sign*(420-i*95),1350-i*65,1-i*.22,a);
    const lamps=Array.isArray(o.lamps)?o.lamps:o.lamps===false?[]:[{x:180},{x:900}];for(const p of lamps)drawStreetProp(c,'lamp',p.x,1370,.92,a);
    if(o.furniture!==false){drawStreetProp(c,'bench',75,1405,.7,a);drawStreetProp(c,'planter',995,1410,.8,a);drawStreetProp(c,'bin',930,1410,.7,a);}
    for(const cr of o.cracks||[]){const r=(cr.r||100)*Math.max(0,Math.min(1,cr.progress??1));if(r>0){oval(c,cr.x,cr.y,r,r*.3,'#33383E');for(let i=0;i<7;i++){const ang=i*6.28/7;line(c,[[cr.x,cr.y],[cr.x+Math.cos(ang)*r*1.3,cr.y+Math.sin(ang)*r*.5]],'#30343A',3);}}}
    o.drawCars?.(c);o.onStreet?.(c,atm);
  });
  if(o.onForeground)layer(1.25,()=>o.onForeground(c,atm));
}
