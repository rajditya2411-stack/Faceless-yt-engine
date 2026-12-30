import { INK, finite, polygon as poly, line, box, oval, shade } from './illustration.js';

// One skeleton, two art directions. Coordinates are foot anchored; nominal height 480.
// Garments, pockets and cuffs are drawn in bone-local coordinates, never screen coordinates.
export const STATIC_FRAME_MODE = true;
const DEG = Math.PI / 180;
export const VIEWS = ['front','threeQuarter','side','back'];
export const POSES = ['idle','walk','run','point','wave','thinking','sit','jump','panic','crossed'];
export const MOODS = ['neutral','happy','laugh','surprised','annoyed','sad','thinking'];
export function createCast(style) {
  const brutal = style === 'neubrutalism';
  const base = { gender:'male', hairStyle:'spiky', hair:'#393330', skin:'#F2D2B0', skinShade:'#D8B495',
    shirt:'#E8DCCD', shirtShade:'#C7B9A9', pants:'#484341', pantsShade:'#363232',
    shoes:'#F6EFE3', shoeAccent:'#C8BAAA', bag:'#45413E', hat:'none', outfit:'tee', accent:'#6487AD' };
  const male = {...base, ...(brutal ? {outfit:'jacket',shirt:'#507DB7',shirtShade:'#365A87',accent:'#4F83C0',shoeAccent:'#507DB7'} : {})};
  const female = {...base,gender:'female',hairStyle:brutal?'ponytail':'bob',outfit:brutal?'jacket':'sweater',
    shirt:'#F0E5D6',shirtShade:'#D1C1B0',accent:brutal?'#DF8796':'#AA9987',
    bottoms:brutal?'shorts':'culottes',shoeAccent:brutal?'#DB8A99':'#C8BAAA',headphones:brutal};
  const cast = { male, female, kai:male, mira:female };
  cast.rohan={...male,outfit:'jacket',shirt:'#BBB2A8',shirtShade:'#968D84',glasses:true,headphones:true,hairStyle:'curly'};
  cast.ira={...female,outfit:'hoodie',hat:'cap',hatCol:'#DBCEBA',bottoms:'shorts',headphones:false};
  cast.dev={...male,hair:'#AB9275',outfit:'jacket',shirt:'#3C3936',shirtShade:'#292725',accent:'#D8AD53'};
  cast.nia={...female,hairStyle:'long',outfit:'jacket',bottoms:'cargo',shirt:'#C3B4A2',headphones:false};
  cast.arjun={...male,hat:'beanie',hatCol:'#4C5969',outfit:'vest',shirt:'#E1D6C7',shirtShade:'#B6AB9D'};
  cast.rhea={...female,hair:'#B6A38C',hairStyle:'bun',glasses:true,outfit:'trenchcoat',shirt:'#A3978A',bottoms:'cargo',headphones:false};
  cast.vik={...male,headphones:true}; cast.sia={...female,hat:'cap',hatCol:'#D5C9B7',hairStyle:'long',outfit:'hoodie',headphones:false};
  cast.npc_slate={...male,shirt:'#68717B',shirtShade:'#4D555E',bag:null};
  cast.npc_lime={...male,shirt:'#929A69',shirtShade:'#727B4E',bag:null};
  for(const name of ['kai','mira','rohan','ira','dev','nia','arjun','rhea']) {
    const original=cast[name];
    cast[name+'_serious']={...original,shirt:shade(original.shirt,-35),shirtShade:shade(original.shirt,-55),
      hair:shade(original.hair,-8),accent:shade(original.accent,-24),
      outfit:['rohan','rhea'].includes(name)?'trenchcoat':original.outfit};
  }
  // Keep the historical story fields working. Only the owning engine's aliases are set:
  // minimalism stories override shirt/pants; neubrutalism stories override topCol/pantsCol.
  if(brutal) for(const p of Object.values(cast)) Object.assign(p,{top:p.outfit,topCol:p.shirt,topShade:p.shirtShade,pantsCol:p.pants,shoeCol:p.shoes});
  return cast;
}

function normalize(cast, who) {
  const raw=typeof who==='object' && who ? who : cast[who] || cast.male;
  const p={...cast.male,...raw};
  p.shirt=raw.topCol ?? p.shirt;p.shirtShade=raw.topShade ?? shade(p.shirt);
  p.pants=raw.pantsCol ?? p.pants;p.shoes=raw.shoeCol ?? p.shoes;
  p.outfit=raw.top ?? p.outfit;
  if(raw.shorts!==undefined) p.bottoms=raw.shorts?'shorts':'cargo';
  return p;
}

function chain(root,a,b,l1,l2,d=1) {
  const knee=[root[0]+Math.sin(a*DEG)*l1*d,root[1]+Math.cos(a*DEG)*l1];
  return [root,knee,[knee[0]+Math.sin((a+b)*DEG)*l2*d,knee[1]+Math.cos((a+b)*DEG)*l2]];
}
export function skeleton(o={}) {
  /* [ISOLATED MOTION CODE - SET STATIC_FRAME_MODE = false TO RE-ENABLE TIME-BASED MOTION]
  const t=finite(o.t),side=o.view==='side',dir=o.dir===-1?-1:1;
  const pose=o.pose || 'idle',phase=finite(o.phase,t*(pose==='run'?10:6));
  */
  const t=STATIC_FRAME_MODE?0:finite(o.t),side=o.view==='side',dir=o.dir===-1?-1:1;
  const pose=o.pose || 'idle',moving=pose==='walk'||pose==='run';
  const phase=o.phase!==undefined?finite(o.phase):(STATIC_FRAME_MODE?(moving?0.65:0):t*(pose==='run'?10:6));
  const sw=Math.sin(phase), spread=pose==='run'?34:22;
  let aL=side?[-7,12]:[10,-7],aR=side?[7,12]:[10,-7],lL=[-4,4],lR=[4,-4];
  if(moving) {
    lL=[sw*spread,-Math.max(0,sw)*spread*1.3];lR=[-sw*spread,-Math.max(0,-sw)*spread*1.3];
    aL=side?[-sw*spread,pose==='run'?65:18]:[14+sw*16,-10];
    aR=side?[sw*spread,pose==='run'?65:18]:[14-sw*16,-10];
    if(!side){const stride=pose==='run'?11:6;lL=[-6-sw*stride,Math.max(0,sw)*14];lR=[6+sw*stride,-Math.max(0,-sw)*14];}
  }
  if(pose==='point') aR=[85,4];
  /* [ISOLATED MOTION CODE] if(pose==='wave') aR=[110,32+Math.sin(t*5)*10]; */
  if(pose==='wave') aR=[110,STATIC_FRAME_MODE?32:(32+Math.sin(t*5)*10)];
  if(pose==='panic') {aL=[108,32];aR=[108,32];}
  if(pose==='thinking') aR=side?[85,140]:[60,-218];
  if(pose==='crossed') {aL=side?[28,115]:[18,-118];aR=side?[28,115]:[18,-118];}
  if(pose==='sit') { lL=side?[86,-86]:[-18,18];lR=side?[86,-86]:[18,-18];aL=[22,-12];aR=[22,-12]; }
  if(pose==='jump') {lL=[26,-48];lR=[-24,-30];aL=[130,-12];aR=[130,-12];}
  aL=o.arms?.L || aL;aR=o.arms?.R || aR;
  // Legacy legs use positive knee flexion; internally the knee bends backward.
  if(o.legs?.L) lL=[o.legs.L[0],-o.legs.L[1]];
  if(o.legs?.R) lR=[o.legs.R[0],-o.legs.R[1]];
  const shoulder=side?13:43,hip=side?10:25;
  const armL=chain([-shoulder,-350],...aL,67,63,side?dir:-1);
  const armR=chain([shoulder,-350],...aR,67,63,side?dir:1);
  const legL=chain([-hip,-220],...lL,101,101,side?dir:1);
  const legR=chain([hip,-220],...lR,101,101,side?dir:1);
  if(pose==='sit' && !side && !o.legs) {
    // Foreshortened thighs in front/back view, with shins hanging vertically.
    for(const [leg,sign] of [[legL,-1],[legR,1]]){leg[1]=[sign*33,-182];leg[2]=[sign*33,-81];}
  }
  // Solve vertical contact from feet, so walking never levitates above its shadow.
  const contact=-18-Math.max(legL[2][1],legR[2][1]);
  /* [ISOLATED MOTION CODE] const jump=pose==='jump'?-Math.abs(Math.sin(phase||t*4))*48:0; */
  const jump=pose==='jump'?(STATIC_FRAME_MODE?-36:-Math.abs(Math.sin(phase||t*4))*48):0;
  const lift=contact+jump;
  return {armL,armR,legL,legR,lift,jump,side,dir};
}

function bone(c,a,b,w0,w1,color,lw,details) {
  c.save();c.translate(...a);c.rotate(-Math.atan2(b[0]-a[0],b[1]-a[1]));
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  c.beginPath();c.moveTo(-w0/2,7);c.quadraticCurveTo(-w0/2,-5,0,-5);c.quadraticCurveTo(w0/2,-5,w0/2,7);
  c.lineTo(w1/2,len-3);c.quadraticCurveTo(w1/2,len+4,0,len+4);c.quadraticCurveTo(-w1/2,len+4,-w1/2,len-3);c.closePath();
  c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=lw;c.stroke();
  if(details) details(len);c.restore();
}
function shoe(c,p,skin,side,dir,lw) {
  c.save();c.translate(...p);c.scale(side?dir*1.08:1.12,1);
  poly(c,[[-20,-10],[13,-12],[19,-1],[side?35:23,7],[side?38:25,17],[-24,17],[-25,7]],skin.shoes,INK,lw);
  poly(c,[[-18,-8],[9,-9],[15,1],[-20,3]],skin.shoeAccent,INK,lw*.65);
  box(c,-25,12,side?63:50,7,skin.shoes,2,INK,lw);
  line(c,[[-12,1],[10,1]],'#FFF9EF',2);line(c,[[-11,5],[12,5]],'#FFF9EF',2);
  c.restore();
}
function leg(c,pts,p,side,dir,lw,far=false) {
  const color=far?p.pantsShade:p.pants;
  if(p.bottoms==='shorts') {
    bone(c,pts[0],pts[1],24,23,p.skin,lw);
    bone(c,pts[1],pts[2],22,21,p.skin,lw, len=>{
      box(c,-12,len-33,24,30,'#414043',1,INK,lw);
      box(c,-13,4,26,13,'#3A3637',1,INK,lw);
    });
    const hem=[pts[0][0]+(pts[1][0]-pts[0][0])*.62,pts[0][1]+(pts[1][1]-pts[0][1])*.62];
    bone(c,pts[0],hem,40,36,color,lw);
  } else {
    // A continuous trouser silhouette avoids the old segmented robot-knee seam.
    const normal=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/d,-(b[0]-a[0])/d];};
    const n0=normal(pts[0],pts[1]),n1=normal(pts[1],pts[2]);
    const ns=[n0,[(n0[0]+n1[0])/2,(n0[1]+n1[1])/2],n1],widths=[23,27,p.bottoms==='culottes'?29:22];
    const edge=(i,sign)=>[pts[i][0]+ns[i][0]*widths[i]*sign,pts[i][1]+ns[i][1]*widths[i]*sign];
    const l=pts.map((_,i)=>edge(i,-1)),r=pts.map((_,i)=>edge(i,1));
    c.beginPath();c.moveTo(...l[0]);c.lineTo(...r[0]);c.lineTo(...r[1]);c.lineTo(...r[2]);c.lineTo(...l[2]);c.lineTo(...l[1]);c.closePath();c.fillStyle=color;c.fill();c.lineWidth=lw;c.strokeStyle=INK;c.stroke();
    c.save();c.translate(...pts[0]);c.rotate(-Math.atan2(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]));
    box(c,-19,30,36,44,shade(color,7),2,INK,lw*.65);line(c,[[-19,41],[17,41]],INK,lw*.7);c.restore();
    poly(c,[r[1],r[2],[pts[2][0]-8,pts[2][1]-6],[pts[2][0]+9,pts[2][1]-25]],shade(color,-14),null);
    line(c,[[l[2][0]+6,l[2][1]-7],[r[2][0]-5,r[2][1]-7]],shade(color,15),1.5);
  }
  shoe(c,pts[2],p,side,dir,lw);
}
function arm(c,pts,p,lw,far=false) {
  const long=p.outfit!=='tee'; const col=far?p.shirtShade:p.shirt;
  bone(c,pts[0],pts[1],long?43:39,long?38:37,col,lw,len=>{
    if(p.outfit==='jacket' && p.gender==='female')poly(c,[[-18,5],[18,5],[18,len-25],[-18,len-25]],p.accent,null);
    if(p.outfit==='jacket') box(c,-20,len-23,40,18,'#EEE6DA',0,INK,lw*.6);
  });
  bone(c,pts[1],pts[2],long?36:20,long?30:18,long?col:p.skin,lw,len=>{
    if(long) box(c,-16,len-10,32,12,p.outfit==='jacket'?'#373338':shade(col,-15),2,INK,lw);
    else box(c,-11,len-15,22,10,'#393638',1,INK,lw*.8);
  });
  box(c,pts[2][0]-11,pts[2][1]-2,22,22,p.skin,6,INK,lw);
  line(c,[[pts[2][0]+6,pts[2][1]+2],[pts[2][0]+6,pts[2][1]+10]],p.skinShade,1.5);
}
function head(c,p,o,lw) {
  const side=o.view==='side',back=o.view==='back',quarter=o.view==='threeQuarter';
  const dir=o.dir===-1?-1:1,t=finite(o.t),mood=o.mood||'neutral';
  c.save();c.translate(0,-426);if(side||quarter)c.scale(dir,1);
  // Filled organic paths rather than a circular head with hair painted as a cap.
  const path=(d,color,stroke=INK)=>{const a=new Path2D(d);c.fillStyle=color;c.fill(a);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(a);}};
  if(p.hairStyle==='ponytail') {
    path('M -21 -25 Q -70 -63 -64 8 C -61 40 -102 64 -87 104 Q -43 95 -34 45 L -10 4 Z',p.hair);
    line(c,[[-58,2],[-53,36],[-74,77]],shade(p.hair,13),2);
  }
  if(['bob','long','bun'].includes(p.hairStyle)) {
    const end=36;
    path(`M -36 -28 Q -12 -57 28 -33 Q 49 -16 44 ${end} Q 20 ${end+12} -43 ${end} Q -55 6 -36 -28 Z`,p.hair);
    if(p.hairStyle==='bun') oval(c,-35,-30,23,22,p.hair,INK,lw);
  }
  if(back) {
    path('M -32 -30 Q 4 -54 34 -29 L 40 17 L 24 34 L -28 30 L -41 9 Z',p.hair);
    line(c,[[-27,-19],[-31,13],[-22,24]],shade(p.hair,12),2);
  } else {
    path(side?'M -26 -26 Q 26 -40 30 -11 L 32 3 L 40 9 L 32 15 L 29 30 Q 13 42 -17 29 L -30 11 Z':'M -34 -27 Q 0 -43 34 -27 L 35 17 Q 33 36 12 38 L -15 37 Q -35 31 -36 13 Z',p.skin);
    oval(c,side?-23:-36,8,7,11,p.skin,INK,lw);if(!side)oval(c,36,8,7,11,p.skin,INK,lw);
    const tFace=STATIC_FRAME_MODE?0:finite(o.t);
    /* [ISOLATED MOTION CODE] const blink=o.blink!==undefined?o.blink:((t%3.9)>3.72?1:0); */
    const blink=o.blink!==undefined?o.blink:(STATIC_FRAME_MODE?0:((tFace%3.9)>3.72?1:0));
    const happy=mood==='happy'||mood==='laugh',shock=mood==='surprised'||mood==='shock';
    const ex=side?[19]:quarter?[-7,22]:[-13,14];
    const gaze=Math.max(-3,Math.min(3,finite(o.look?.[0])*3));
    for(const x of ex) {
      if(blink>.5 || happy) line(c,[[x-3,6],[x,3],[x+3,6]],INK,2.8);
      else box(c,x-2.3+gaze,0,4.6,shock?14:11,INK,2,null);
      if(['annoyed','sad','thinking'].includes(mood)) line(c,[[x-5,-6],[x+5,mood==='annoyed'?-2:-8]],INK,2);
    }
    /* [ISOLATED MOTION CODE] talk=typeof o.talk==='number'?o.talk:o.talk?(.5+.5*Math.sin(t*19)):0; */
    const mx=side?23:quarter?9:0, talk=typeof o.talk==='number'?o.talk:(STATIC_FRAME_MODE?0:(o.talk?(.5+.5*Math.sin(tFace*19)):0));
    if(happy || shock || talk>.35) {
      path(`M ${mx-7} 22 L ${mx+7} 22 Q ${mx+6} ${happy?38:34} ${mx} 34 Q ${mx-7} 33 ${mx-7} 22 Z`,'#653C38');
      if(happy)box(c,mx-5,23,10,3,'#FFF6E7',1,null);
    } else if(mood!=='neutral') line(c,[[mx-4,26],[mx+4,mood==='sad'?25:27]],INK,1.5);
    if(p.glasses) {
      for(const x of ex){c.strokeStyle=INK;c.lineWidth=1.8;c.strokeRect(x-9,-3,18,18);}
      if(ex.length===2)line(c,[[ex[0]+9,3],[ex[1]-9,3]],INK,1.5);
    }
    if(p.mustache)poly(c,[[mx-12,24],[mx-4,20],[mx,23],[mx+4,20],[mx+12,24],[mx+4,28],[mx,26],[mx-4,28]],p.hair,null);
  }
  if(p.hairStyle==='spiky'||p.hairStyle==='crop'||p.hairStyle==='curly') {
    path('M -37 8 L -43 -8 L -35 -13 L -47 -21 L -28 -29 L -35 -37 L -8 -39 L -11 -50 L 5 -41 L 16 -45 L 25 -34 L 39 -32 L 32 -24 L 46 -14 L 35 -12 L 39 5 L 26 -3 L 17 -20 L 8 -5 L -1 -12 L -12 -2 L -17 -14 L -28 0 L -29 13 Z',p.hair);
    line(c,[[-32,-25],[-10,-32],[0,-30]],shade(p.hair,17),1.5);
  } else if(!back) {
    path('M -40 9 Q -47 -33 -13 -40 Q 24 -49 39 -17 L 42 8 L 29 4 L 23 -16 L 16 -4 L 5 -6 L 3 -22 L -8 -6 L -21 -2 L -27 -14 L -29 23 L -38 25 Z',p.hair);
    if(p.gender==='female') {line(c,[[-37,-13],[-25,-15]],p.accent,3);line(c,[[-37,-8],[-25,-10]],'#E9CABF',2);}
  }
  if(p.hat==='cap') {path('M -40 -16 Q -42 -51 0 -49 Q 36 -47 39 -16 Z',p.hatCol||'#C7BBA6');poly(c,[[-5,-18],[41,-19],[56,-10],[8,-9]],p.hatCol||'#C7BBA6',INK,lw);}
  if(p.hat==='beanie') {path('M -40 -15 Q -46 -55 0 -54 Q 44 -55 41 -15 Z',p.hatCol||'#4D596A');box(c,-41,-22,83,13,p.hatCol||'#4D596A',4,INK,lw);}
  if(p.hat==='fedora') {poly(c,[[-32,-20],[-27,-48],[-8,-44],[16,-48],[31,-20]],p.hatCol||'#34363E',INK,lw);box(c,-45,-24,90,9,p.hatCol||'#34363E',3,INK,lw);}
  c.restore();
}

export function createCharacterRenderer(style,cast) {
  return function drawCharacter(c,o={}) {
    const p=normalize(cast,o.who),s=Math.max(.01,finite(o.h,480))/480,lw=style==='neubrutalism'?2.7:2.0;
    const rig=skeleton(o),{side,dir,lift}=rig,back=o.view==='back';
    const x=finite(o.x),y=finite(o.y),sq=Math.max(-.3,Math.min(.3,finite(o.squash)));
    c.save();
    try {
      if(o.shadow!==false)oval(c,x,y+3,51*s*(1+rig.jump/150),8*s,'#00000020');
      c.translate(x,y);c.scale(s*(1+sq),s*(1-sq));c.rotate(finite(o.lean)*DEG*dir);c.translate(0,lift);
      if(o.view==='threeQuarter')c.scale(.88,1);
      if(p.hairStyle==='long') {
        const hair=new Path2D('M -36 -451 Q -55 -424 -51 -370 L -66 -326 Q -24 -310 0 -331 Q 22 -312 60 -328 L 46 -400 Q 43 -450 20 -464 Z');
        c.fillStyle=p.hair;c.fill(hair);c.strokeStyle=INK;c.lineWidth=lw;c.stroke(hair);
      }
      // Far sleeve, legs, garment, head and near sleeve establish reliable depth order.
      if(side)arm(c,rig.armL,p,lw,true);
      leg(c,rig.legL,p,side,dir,lw,side);leg(c,rig.legR,p,side,dir,lw);
      box(c,-32,-239,64,29,p.pants,5,INK,lw);
      box(c,-11,-393,22,31,p.skin,5,INK,lw);
      const width=side?32:44,hem=p.outfit==='trenchcoat'?-153:-222;
      const jacket=['jacket','suit','trenchcoat','vest'].includes(p.outfit);
      poly(c,[[-width,-364],[-width-6,-287],[-width-9,hem],[width+9,hem],[width+6,-287],[width,-364],[16,-374],[-16,-374]],jacket?'#363336':p.shirt,INK,lw);
      if(jacket && back) {
        poly(c,[[-width,-364],[-16,-374],[16,-374],[width,-364],[width+9,hem],[-width-9,hem]],p.shirt,INK,lw);
        line(c,[[0,-337],[0,hem-12]],p.shirtShade,1.5);
        if(p.outfit==='jacket')poly(c,[[-27,-367],[0,-349],[27,-367],[19,-333],[0,-320],[-19,-333]],p.shirtShade,INK,lw);
        line(c,[[-width-5,hem-10],[width+5,hem-10]],'#E8DDCF',5);
      } else if(jacket) {
        const panel=p.outfit==='jacket'&&p.gender==='female'?'#F0E6D9':p.shirt;
        poly(c,[[-width,-364],[-17,-374],[-9,-337],[-17,hem],[-width-9,hem]],panel,INK,lw);
        poly(c,[[width,-364],[17,-374],[9,-337],[17,hem],[width+9,hem]],panel,INK,lw);
        if(!back) {
          line(c,[[-15,-370],[-5,-342],[-16,-315]],'#E8DDCF',5);
          line(c,[[15,-370],[5,-342],[16,-315]],p.accent,5);
          if(p.outfit==='suit')poly(c,[[-7,-366],[7,-366],[4,-345],[8,-301],[0,-289],[-8,-301],[-4,-345]],p.tieCol||p.accent,INK,lw*.6);
          if(p.outfit==='jacket' && p.gender==='female') {
            box(c,-width-3,hem-38,26,26,p.accent,2,INK,lw);
            line(c,[[18,-337],[21,hem-19]],p.accent,7);
          }
        } else {line(c,[[-24,-356],[0,-336],[24,-356]],p.shirtShade,2);}
        line(c,[[-width-3,hem-12],[-18,hem-12]],'#E8DDCF',7);line(c,[[18,hem-12],[width+3,hem-12]],'#E8DDCF',7);
      } else {
        poly(c,[[width-10,-350],[width+7,hem-5],[8,hem-5],[25,hem-22]],p.shirtShade,null);
        line(c,[[-16,-372],[-9,-363],[9,-363],[16,-372]],INK,lw);
        line(c,[[-36,hem-8],[-9,hem-13],[8,hem-9]],p.shirtShade,2);
        if(p.outfit==='hoodie'){line(c,[[-12,-357],[-13,-320]],'#F8F0E4',2);line(c,[[12,-357],[13,-320]],'#F8F0E4',2);}
      }
      if(p.bag) {
        const bx=side?-29:-45;
        line(c,[[back?-30:30,-365],[bx,-235]],INK,11);line(c,[[back?-30:30,-365],[bx,-235]],p.bag,7);
        box(c,bx-16,-250,41,52,p.bag,5,INK,lw);box(c,bx-13,-246,35,20,shade(p.bag,9),3,INK,lw);
        box(c,bx+1,-232,7,9,'#A19688',1,INK,1);
        box(c,4,-332,10,16,'#A19688',2,INK,1.5);
      }
      if(!side)arm(c,rig.armL,p,lw);
      head(c,p,o,lw);
      if(p.headphones && !back){line(c,[[-25,-374],[-26,-354],[24,-354],[25,-374]],'#454145',7);for(const xx of [-25,25]){oval(c,xx,-365,10,16,'#F2E8DD',INK,lw);oval(c,xx,-365,5,10,p.accent);}}
      arm(c,rig.armR,p,lw);
      if(o.hold)o.hold(rig.armR[2][0],rig.armR[2][1]+10,c);
      return rig;
    } finally {c.restore();}
  };
}
