// All poses are functions of the absolute frame. Angles are in degrees.
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const rad=Math.PI/180;
function point(p){
  if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Expected a finite XYZ point');
  return p;
}
const offset=(a,b)=>a.map((x,i)=>x+b[i]);
const delta=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
export const shotPresets={
  'establishing-wide':{eye:[0,1,7],fov:55},
  wide:{eye:[0,.4,4.6],fov:50},
  medium:{eye:[0,.01,2.65],panOffset:[0,-.33,0],fov:43},
  'close-up':{eye:[0,.025,1.4],fov:37},
  'extreme-close-up':{eye:[0,0,.73],fov:32},
  'over-the-shoulder':{eye:[.55,.11,2.9],fov:39},
  tracking:{eye:[0,.12,3.45],fov:48},
  'dolly-in':{eye:[0,.08,2.8],to:[0,0,1.86],fov:42},
  'dolly-out':{eye:[0,.02,1.6],to:[0,.42,4.7],fov:43},
  'low-angle':{eye:[.3,-.85,2.5],fov:43},
  'high-angle':{eye:[.28,1.4,2.6],fov:45},
  pov:{eye:[0,0,2.2],drift:.018,fov:54},
  'dutch-angle':{eye:[0,.15,2.4],roll:14,fov:42},
  'macro-insert':{eye:[.04,.06,.38],fov:34},
  reaction:{eye:[0,.02,1.46],fov:38},
  arc:{eye:[-.65,.18,2.5],arc:25,fov:43}
};

// Earliest intersection on a fixed line segment. Inflate the box for camera clearance.
export function segmentEntry(start,end,{lo,hi},padding=0){
  let near=0,far=1;
  for(let axis=0;axis<3;axis++){
    const d=end[axis]-start[axis], a=lo[axis]-padding,b=hi[axis]+padding;
    if(Math.abs(d)<1e-9){
      if(start[axis]<a||start[axis]>b)return null;
      continue;
    }
    const x=(a-start[axis])/d,y=(b-start[axis])/d;
    near=Math.max(near,Math.min(x,y));
    far=Math.min(far,Math.max(x,y));
    if(near>far)return null;
  }
  return near;
}

export function composition(cam,project,subjects,blockers,{safe=[40,48,650,1030],direction,eyeline}={}){
  const findings=[];
  if(blockers.some(box=>segmentEntry(cam.eye,cam.eye,box,.03)!==null))findings.push('camera intersects set');
  for(const {id,point:at,normal,crown,safeArea=true} of subjects){
    const [x,y,d]=project(at);
    const bounds=safeArea?safe:[0,0,720,1280];
    if(d<=.05||x<bounds[0]||y<bounds[1]||x>bounds[2]||y>bounds[3])findings.push(id+' outside framing');
    if(crown&&project(crown)[1]<24)findings.push(id+' lacks headroom');
    if(normal&&dot(normal,delta(cam.eye,at))<=0)findings.push(id+' face turned away');
    if(blockers.some(box=>(segmentEntry(cam.eye,at,box)??1)<.99))findings.push(id+' obscured');
  }
  if(direction){
    const [from,to,sign]=direction;
    if(Math.sign(project(to)[0]-project(from)[0])!==sign)findings.push('screen direction');
  }
  if(eyeline){
    const {origin,normal,target}=eyeline, v=delta(target,origin);
    if(dot(normal,v)<.75*Math.hypot(...v)*Math.hypot(...normal))findings.push('eyeline');
  }
  return findings;
}

function spline(points,u){
  const x=u*(points.length-1), i=Math.min(Math.floor(x),points.length-2), t=x-i;
  const [a,b,c,d]=[-1,0,1,2].map(k=>points[Math.max(0,Math.min(i+k,points.length-1))]);
  return b.map((y,j)=>.5*(2*y+(c[j]-a[j])*t+
    (2*a[j]-5*y+4*c[j]-d[j])*t*t+(3*y-a[j]-3*c[j]+d[j])*t*t*t));
}

export function direct(cuts,frames,shots){
  if(!Number.isInteger(frames)||!frames||cuts[0]!==0||cuts.length!==shots.length||
    cuts.some((c,i)=>!Number.isInteger(c)||c>=frames||(i>0&&c<=cuts[i-1])))throw Error('Invalid shot boundaries');
  return (f,anchors={},blockers=[])=>{
    if(!Number.isInteger(f)||f<0||f>=frames)throw RangeError('Frame outside edit');
    const index=cuts.findLastIndex(c=>c<=f),s=shots[index],local=f-cuts[index];
    const t=local/Math.max(1,(cuts[index+1]??frames)-cuts[index]-1),u=s.linear?t:ease(t);
    const resolve=p=>typeof p==='string'?point(anchors[p]):point(p);
    const move=(a,b=a)=>resolve(a).map((x,i)=>mix(x,resolve(b)[i],u));
    const target=offset(move(s.target,s.pan),s.panOffset??[0,0,0]);
    if(s.path && s.path.length<2)throw Error('A spline needs two or more points');
    let eye=s.path?spline(s.path.map(resolve),u):move(s.eye,s.to);
    if(s.follow)eye=offset(eye,resolve(s.follow));
    if(s.arc){
      const [x,y,z]=delta(eye,target),a=s.arc*rad*u;
      eye=offset(target,[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]);
    }
    const age=local-(s.hit?.frame??0);
    const kick=s.hit&&age>=0?s.hit.strength*Math.exp(-age/3):0;
    const drift=s.drift??0;
    eye=offset(eye,[drift*Math.sin(f*.108)+kick*Math.cos(age*1.9),
      drift*.6*Math.sin(f*.17)-kick*Math.cos(age*2.3),0]);
    if(s.avoidWalls){
      const hit=blockers.reduce((first,box)=>Math.min(first,segmentEntry(target,eye,box,.08)??1),1);
      if(hit<1)eye=target.map((x,i)=>mix(x,eye[i],Math.max(0,hit-.002)));
    }
    const fov=mix(s.fov,s.endFov??s.fov,u),roll=rad*mix(s.roll??0,s.endRoll??s.roll??0,u);
    const d=delta(target,eye),length=Math.hypot(...d);
    if(!(length>.05&&Math.hypot(d[0],d[2])>1e-6&&fov>=5&&fov<=120&&Number.isFinite(roll)))
      throw Error('Degenerate camera at '+f);
    const depth=p=>dot(delta(resolve(p),eye),d)/length;
    let focusDistance=length;
    if(s.rack){
      const {from,to,start,end}=s.rack;
      if(!(start>=0&&end>start&&end<(cuts[index+1]??frames)-cuts[index]))throw Error('Invalid focus interval');
      focusDistance=mix(depth(from),depth(to),ease(clamp((local-start)/(end-start))));
    }else if(s.focus)focusDistance=depth(s.focus);
    if(!(focusDistance>.05))throw Error('Focus behind near plane at '+f);
    return {index,local,eye,target,fov,roll,focusDistance};
  };
}
