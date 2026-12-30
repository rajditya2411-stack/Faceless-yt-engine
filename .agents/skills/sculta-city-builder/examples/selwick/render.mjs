// CPU perspective proofs for the bundled Sculta GLBs. No browser or npm dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {deflateSync, crc32} from 'node:zlib';

const add = (a,b) => a.map((n,i) => n+b[i]);
const sub = (a,b) => a.map((n,i) => n-b[i]);
const scale = (a,k) => a.map(n => n*k);
const dot = (a,b) => a.reduce((s,n,i) => s+n*b[i],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => scale(a,1/(Math.hypot(...a)||1));
const world = ([x,y,z]) => [x,-z,y];

function readGlb(file, transform) {
  const buf = fs.readFileSync(file);
  if (buf.toString('ascii',0,4)!=='glTF' || buf.readUInt32LE(4)!==2 ||
      buf.readUInt32LE(8)!==buf.length) throw Error('Invalid GLB '+file);
  const end = 20+buf.readUInt32LE(12);
  const doc = JSON.parse(buf.toString('utf8',20,end));
  function accessor(i) {
    const a = doc.accessors[i], v = doc.bufferViews[a.bufferView];
    const components = {VEC3:3,SCALAR:1}[a.type];
    const readers = {5126:['readFloatLE',4],5125:['readUInt32LE',4],5123:['readUInt16LE',2],5121:['readUInt8',1]};
    const [reader,size] = readers[a.componentType];
    const offset = end+8+(v.byteOffset||0)+(a.byteOffset||0);
    const stride = v.byteStride||size*components;
    return Array.from({length:a.count},(_,j) => a.type==='SCALAR'?
      buf[reader](offset+j*stride):Array.from({length:components},(_,k)=>buf[reader](offset+j*stride+k*size)));
  }
  const triangles=[], bounds={};
  function visit(i,parent) {
    const n=doc.nodes[i];
    if(n.matrix) throw Error('Matrix nodes are outside the proof renderer format');
    const translation=n.translation||[0,0,0], stretch=n.scale||[1,1,1];
    const q=n.rotation||[0,0,0,1], u=q.slice(0,3);
    function apply(vertex) {
      const p=vertex.map((x,i)=>x*stretch[i]), t=scale(cross(u,p),2);
      return parent(add(translation,add(p,add(scale(t,q[3]),cross(u,t)))));
    }
    if(n.mesh!==undefined) for(const p of doc.meshes[n.mesh].primitives) {
      const vertices=accessor(p.attributes.POSITION).map(v=>transform(world(apply(v))));
      bounds[n.name]=[Math.min,Math.max].map(extremum =>
        [0,1,2].map(axis=>extremum(...vertices.map(v=>v[axis]))));
      const indices=p.indices===undefined?vertices.map((_,i)=>i):accessor(p.indices);
      const color=doc.materials[p.material]?.pbrMetallicRoughness?.baseColorFactor?.slice(0,3)||[.65,.65,.65];
      for(let j=0;j<indices.length;j+=3) triangles.push({color,vertices:indices.slice(j,j+3).map(k=>vertices[k])});
    }
    for(const child of n.children||[]) visit(child,apply);
  }
  for(const i of doc.scenes[doc.scene||0].nodes) visit(i,p=>p);
  return {triangles,bounds,names:doc.nodes.filter(n=>n.mesh!==undefined).map(n=>n.name)};
}

function writePng(file,w,h,pixels) {
  function chunk(name,data) {
    const payload=Buffer.concat([Buffer.from(name),data]);
    const header=Buffer.alloc(4), checksum=Buffer.alloc(4);
    header.writeUInt32BE(data.length); checksum.writeUInt32BE(crc32(payload));
    return Buffer.concat([header,payload,checksum]);
  }
  const ihdr=Buffer.alloc(13);
  ihdr.writeUInt32BE(w); ihdr.writeUInt32BE(h,4); ihdr[8]=8; ihdr[9]=2;
  fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),
    chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));
}

function draw(file,scene,eye,target,fov) {
  const w=720,h=1000;
  const rgb=Buffer.alloc((w*3+1)*h);
  const depth=new Float32Array(w*h);
  const forward=unit(sub(target,eye)), right=unit(cross(forward,[0,0,1])), up=cross(right,forward);
  const focal=h/2/Math.tan(fov*Math.PI/360);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const at=y*(w*3+1)+1+3*x;
    rgb[at]=180+y/24;rgb[at+1]=199+y/38;rgb[at+2]=214+y/60;
  }
  function project([x,y,z]) {return [w/2+x*focal/z,h/2-y*focal/z,1/z];}
  function clip(points) {
    const out=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length], ai=a[2]>=.09,bi=b[2]>=.09;
      if(ai) out.push(a);
      if(ai!==bi) out.push(add(a,scale(sub(b,a),(.09-a[2])/(b[2]-a[2]))));
    }
    return out;
  }
  function raster(a,b,c,tint) {
    const loX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));
    const hiX=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
    const loY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));
    const hiY=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
    if(Math.abs(det)<1e-7) return;
    for(let y=loY;y<=hiY;y++) for(let x=loX;x<=hiX;x++) {
      const ax=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/det;
      const bx=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/det;
      const cx=1-ax-bx;
      if(ax<0 || bx<0 || cx<0) continue;
      const z=ax*a[2]+bx*b[2]+cx*c[2], pixel=y*w+x;
      if(z<=depth[pixel]) continue;
      depth[pixel]=z;
      const at=y*(w*3+1)+1+3*x;
      const haze=Math.min(.24,.0025/z);
      tint.forEach((n,k)=>rgb[at+k]=n*(1-haze)+[190,203,216][k]*haze);
    }
  }
  const sun=unit([-1,-1.1,1.5]);
  for(const {vertices,color} of scene) {
    const [a,b,c]=vertices;
    const normal=unit(cross(sub(b,a),sub(c,a)));
    if(dot(normal,sub(eye,a))<=0) continue;
    const poly=clip(vertices.map(v=>{const p=sub(v,eye);return [dot(p,right),dot(p,up),dot(p,forward)];})).map(project);
    const shade=.56+.44*Math.max(0,dot(normal,sun));
    const tint=color.map((v,i)=>Math.round(255*Math.min(1,(v*shade*[1.08,1.02,.97][i])**(1/1.8))));
    for(let i=1;i+1<poly.length;i++) raster(poly[0],poly[i],poly[i+1],tint);
  }
  writePng(file,w,h,rgb);
}

const [, , glb, avatar]=process.argv;
const out=path.dirname(glb);
const {triangles,names,bounds}=readGlb(glb,p=>p);
for(const expected of ['Sheet_crossing','W_front_open_leaf','W_rear_open_leaf','W_sheet_folded','Coral_bus_body']) {
  if(!names.includes(expected)) throw Error('Missing named part '+expected);
}
if(new Set(names).size!==names.length) throw Error('Duplicate mesh names');
const expectedBounds={W_floor:[[531,312,5.78],[549,332,6]],Coral_pad:[[535,341,6],[545,346,6.05]]};
for(const [name,expected] of Object.entries(expectedBounds)) {
  if(!bounds[name] || expected.some((corner,i)=>corner.some((v,j)=>Math.abs(v-bounds[name][i][j])>.002))) {
    throw Error('Survey bounds changed after GLB roundtrip for '+name);
  }
}
const nell=readGlb(avatar,([x,y,z])=>[539.15-x,307.7-y,6+z]);
const points=nell.triangles.flatMap(t=>t.vertices);
const foot=Math.min(...points.map(p=>p[2]));
const head=Math.max(...points.map(p=>p[2]));
if(Math.abs(foot-6)>.03 || head-foot<1 || head-foot>1.8) throw Error('Unexpected avatar scale');
const subject=[...triangles,...nell.triangles];
const walkEye={eye:[534.2,295.7,7.48],target:[540,313.0,9.0],verticalFov:62};
const doorEye={eye:[540,310,7.58],target:[540,350,7.7],verticalFov:80};
draw(path.join(out,'walk-eye.png'),subject,walkEye.eye,walkEye.target,walkEye.verticalFov);
draw(path.join(out,'door-eye.png'),subject,doorEye.eye,doorEye.target,doorEye.verticalFov);
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({
  namedMeshCount:names.length,names,surveyBounds:{W_floor:bounds.W_floor,Coral_pad:bounds.Coral_pad},
  avatarFoot:foot,avatarHeight:head-foot,
  walkEye,doorEye,
  axis:'GLB Y up; survey Z up'
},null,2)+'\n');

