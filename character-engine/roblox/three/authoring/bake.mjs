// Build a static, world-space background for the plain stage. The runtime's
// emission channel carries the baked colour. Fog and tint remain camera-live.
function blocks(p,d,box) {
  let near=0.001,far=Infinity;
  for(let k=0;k<3;k++){
    if(Math.abs(d[k])<1e-8){
      if(p[k]<box.lo[k] || p[k]>box.hi[k]) return false;
      continue;
    }
    const a=(box.lo[k]-p[k])/d[k], b=(box.hi[k]-p[k])/d[k];
    near=Math.max(near,Math.min(a,b));
    far=Math.min(far,Math.max(a,b));
  }
  return far>near;
}

export function bakeStatic(parts,{sun=[-.55,.86,.52],ambient=.58,key=.32,blockers=[]}={}) {
  const length=Math.hypot(...sun);
  if(!length) throw Error('Missing sun direction');
  const d=sun.map(x=>x/length);
  const out=new Float32Array(parts.reduce((n,p)=>n+p.length,0));
  let cursor=0;
  for(const part of parts){
    if(part.length%30) throw Error('Expected ten floats per vertex and complete triangles');
    out.set(part,cursor);
    for(let i=cursor;i<cursor+part.length;i+=10){
      const normal=out.subarray(i+3,i+6);
      const ndl=Math.max(0,d.reduce((s,v,k)=>s+v*normal[k],0)/(Math.hypot(...normal)||1));
      const p=out.subarray(i,i+3);
      const occluded=ndl>0 && blockers.some(box=>blocks(p,d,box));
      const lit=ambient+(occluded?0:key*ndl);
      for(let k=6;k<9;k++) out[i+k]*=lit*(1-out[i+9])+out[i+9];
      out[i+9]=1;
    }
    cursor+=part.length;
  }
  return out;
}
