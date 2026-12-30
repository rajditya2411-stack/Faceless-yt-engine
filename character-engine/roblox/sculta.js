// Rigid Sculta cells, expressed in the same local metres as the character rig.
import {I, add, sub, scale, prod, quat, mul, ry, norm, cross, dot, point, gl, engine, mesh} from './runtime.js';
import {streetLighting} from './street-lighting.js';

const zero = [0,0,0];
const axis = ([x,y,z]) => [x,z,-y];
const srgb = x => x <= .0031308 ? x * 12.92 : 1.055 * x ** (1/2.4) - .055;
const cache = new Map();

export function loadSet({generation, variant}, {omit=[],tiers=false}={}) {
  if (!/^[a-f0-9]{32}$/.test(generation) || !['full','street'].includes(variant)) {
    throw Error('Choose a pinned B22 generation and detail level');
  }
  const base = new URL('../../sculta-upgrade/phase-two/' + generation + '/', import.meta.url);
  const key = base.href + variant + JSON.stringify([omit,tiers]);
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const start = performance.now();
      const manifest = await (await fetch(new URL('manifest.json',base))).json();
      const bytes = await (await fetch(new URL(variant+'.glb',base))).arrayBuffer();
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      const digest = Array.from(hash, b=>b.toString(16).padStart(2,'0')).join('');
      if (manifest.generation !== generation || digest !== manifest.variants[variant].sha256 ||
          manifest.units !== 'm' || manifest.up !== 'Z') throw Error('Invalid B22 export');
      const set = await importSet(bytes, manifest, new Set(omit),key,tiers);
      set.loadMs = performance.now()-start;
      return set;
    })().catch(err=>{ cache.delete(key); throw err; }));
  }
  return cache.get(key);
}

function accessorReader(doc, bytes, binary) {
  const arrays = new Map();
  return id => {
    if (arrays.has(id)) return arrays.get(id);
    const a = doc.accessors[id], view = doc.bufferViews[a.bufferView];
    const Type = {5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    const channels = {SCALAR:1,VEC2:2,VEC3:3}[a.type];
    if (!Type || !channels || a.sparse || a.normalized) throw Error('Unsupported Sculta accessor '+id);
    const width = channels * Type.BYTES_PER_ELEMENT;
    const stride = view.byteStride || width;
    if ((a.byteOffset || 0) + stride*(a.count-1) + width > view.byteLength) throw Error('Invalid accessor '+id);
    const start = binary+(view.byteOffset || 0)+(a.byteOffset || 0);
    const array = stride === width ? new Type(bytes,start,a.count*channels) : new Type(a.count*channels);
    if (stride !== width) {
      for (let i=0;i<a.count;i++) array.set(new Type(bytes,start+i*stride,channels), i*channels);
    }
    arrays.set(id,array);
    return array;
  };
}

async function embeddedTextures(doc, bytes, binary) {
  return Promise.all((doc.textures || []).map(async (t,index)=>{
    const source = doc.images[t.source], view = doc.bufferViews[source.bufferView];
    const data = new Uint8Array(bytes,binary+(view.byteOffset || 0),view.byteLength);
    const decode = () => createImageBitmap(new Blob([data], {type:source.mimeType}),
      {colorSpaceConversion:'none',premultiplyAlpha:'none'});
    if(engine) return engine.texture(data,index,decode);
    const bitmap = await decode();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
    bitmap.close();
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }));
}

function localTransform(n) {
  if (n.matrix) return {basis:[0,4,8].flatMap(i=>n.matrix.slice(i,i+3)),offset:n.matrix.slice(12,15)};
  const basis = [0,1,2].flatMap(i=>scale(quat(I.slice(i*3,i*3+3),n.rotation),n.scale?.[i] ?? 1));
  return {basis,offset:n.translation || zero};
}

// Inverse transpose for the non-uniform scales used by shared Sculta meshes.
function normalMatrix(basis) {
  const x = basis.slice(0,3), y = basis.slice(3,6), z = basis.slice(6);
  const det = dot(x,cross(y,z));
  if (!det) throw Error('Singular GLB transform');
  return scale([...cross(y,z),...cross(z,x),...cross(x,y)],1/det);
}

export async function importSet(bytes, manifest, omit=new Set(),key,tiers=false) {
  const header = new DataView(bytes);
  if (header.getUint32(0,true)!==0x46546c67 || header.getUint32(4,true)!==2 ||
      header.getUint32(8,true)!==bytes.byteLength) throw Error('Expected a GLB 2.0 cell');
  const size = header.getUint32(12,true);
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
  const read = accessorReader(doc,bytes,28+size);
  const textures = await embeddedTextures(doc,bytes,28+size);
  const origin = axis(manifest.sockets.threshold);
  const world = p=>sub(axis(p),origin);
  const moving = Object.keys(manifest.moving);
  const build=()=>{
  const nodes = new Map(), groups = new Map();
  const walk = (id,parent,inherited) => {
    const node = doc.nodes[id], name = node.name || ('node_'+id);
    if (nodes.has(name)) throw Error('Duplicate set node '+name);
    const local = localTransform(node);
    const transform = {basis:prod(parent.basis,local.basis),offset:point(parent,local.offset)};
    const owner = moving.find(key=>name===key || name.startsWith(key+'_')) || inherited;
    const lo = [Infinity,Infinity,Infinity], hi = lo.map(x=>-x);
    nodes.set(name,{owner,lo,hi,origin:transform.offset});
    if (Number.isInteger(node.mesh)) {
      const normals = normalMatrix(transform.basis);
      for (const primitive of doc.meshes[node.mesh].primitives) {
        if ((primitive.mode ?? 4)!==4) throw Error('Expected triangles for '+name);
        const mat = doc.materials[primitive.material];
        const pbr = mat.pbrMetallicRoughness;
        const rgba = pbr.baseColorFactor || [1,1,1,1];
        const color = rgba.slice(0,3).map(srgb);
        const alpha = mat.alphaMode==='BLEND' ? rgba[3] : 1;
        const occlusion=engine?mat.occlusionTexture:undefined;
        if(occlusion?.texCoord)throw Error('Sculta occlusion requires TEXCOORD_0 on '+name);
        const maps = [pbr.baseColorTexture,pbr.metallicRoughnessTexture,mat.normalTexture,occlusion];
        const aoStrength=occlusion?.strength??1;
        const finish=manifest.materials?.[name];
        const facade=tiers && !owner && name.includes('_bay_');
        const detail=facade ? (/_(bar|transom|sill)$/.test(name)?2:1) : 0;
        const key = [owner,finish,alpha,detail,aoStrength,...maps.map(m=>m?.index ?? -1)].join('/');
        if (!groups.has(key)) groups.set(key,{owner,finish,alpha,detail,aoStrength,mapIndices:maps.map(m=>m?.index??null),data:[],surface:[]});
        const batch = groups.get(key);
        const a = primitive.attributes;
        const positions = read(a.POSITION), normal = read(a.NORMAL);
        const uv = a.TEXCOORD_0===undefined ? null : read(a.TEXCOORD_0);
        if (maps.some(Boolean) && !uv) throw Error('Missing texture coordinates on '+name);
        const glow = Math.min(1,Math.max(...(mat.emissiveFactor || [0])) *
          (mat.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1));
        for (const index of read(primitive.indices)) {
          const i = index*3;
          const v = point(transform,positions.subarray(i,i+3));
          const n = norm(mul(normals,normal.subarray(i,i+3)));
          for (let k=0;k<3;k++) {
            lo[k]=Math.min(lo[k],v[k]);
            hi[k]=Math.max(hi[k],v[k]);
          }
          if (omit.has(name)) continue;
          batch.data.push(...v,...n,...color,glow);
          // Bake a small floor/wall junction occlusion term only for the bounded interior kits.
          const ao=finish?.length?Math.max(0,1-Math.min(Math.abs(v[1]),Math.abs(v[2]+3.72),Math.abs(Math.abs(v[0])-3.95))/.24)*.12:0;
          batch.surface.push(uv?.[index*2] ?? ao,uv?.[index*2+1] ?? 0,pbr.roughnessFactor ?? 1,pbr.metallicFactor ?? 1);
        }
      }
    }
    for (const child of node.children || []) {
      const part = walk(child,transform,owner);
      for (let k=0;k<3;k++) {
        lo[k]=Math.min(lo[k],part.lo[k]);
        hi[k]=Math.max(hi[k],part.hi[k]);
      }
    }
    return {lo,hi};
  };
  for (const root of doc.scenes[doc.scene ?? 0].nodes) walk(root,{basis:I,offset:scale(origin,-1)},null);
  return {nodes:[...nodes],groups:[...groups.values()]};
  };
  const packed=engine && key ? await engine.prepared(key+JSON.stringify(manifest),build) : build();
  const nodes=new Map(packed.nodes);
  const batches = packed.groups.filter(group=>group.data.length).map(({data,surface,mapIndices,...options})=>{
    options.maps=mapIndices.map(i=>i===null?undefined:textures[i]);
    if(engine) return {geometry:engine.mesh(data,surface),...options};
    const geometry = mesh(data);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(surface),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0);
    return {geometry,...options};
  });
  const offsets = {};
  for (const name of moving) {
    if (!nodes.has(name)) throw Error('Missing prop '+name);
    const spec = manifest.moving[name];
    const pivot = spec.pivot && world(spec.pivot);
    if (spec.degrees && Math.hypot(...sub(nodes.get(name).origin,pivot))>.001) throw Error('Pivot drift '+name);
    offsets[name] = {pivot,translation:spec.translation && axis(spec.translation),degrees:spec.degrees};
  }
  function pose(state={}) {
    const joints = {};
    for (const [name,{pivot,translation,degrees}] of Object.entries(offsets)) {
      const value = state[name] ?? 0;
      if (translation) joints[name]={basis:I,offset:scale(translation,value)};
      else {
        const basis = ry(degrees ? (degrees[0]+value*(degrees[1]-degrees[0]))*Math.PI/180 : value);
        joints[name]={basis,offset:sub(pivot,mul(basis,pivot))};
      }
    }
    function bounds(name) {
      const {lo,hi,owner} = nodes.get(name);
      if (!owner) return {lo,hi};
      const joint = joints[owner];
      const center = point(joint,scale(add(lo,hi),.5));
      const extent = mul(joint.basis.map(Math.abs),scale(sub(hi,lo),.5));
      return {lo:sub(center,extent),hi:add(center,extent)};
    }
    return {
      bounds,
      center(name) {
        const {lo,hi} = bounds(name);
        return scale(add(lo,hi),.5);
      },
      draws:batches.map(b=>({...b,...(joints[b.owner] || {basis:I,offset:zero})}))
    };
  }
  const sockets = Object.fromEntries(Object.entries(manifest.sockets).map(([key,v])=>
    [key,Array.isArray(v) ? (Array.isArray(v[0]) ? v.map(world) : world(v)) : v]));
  const props = Object.fromEntries(Object.entries(manifest.props || {}).map(([k,p])=>[k,world(p)]));
  const cameraRoute = (manifest.camera_route || []).map(world);
  return {manifest,world,nodes,sockets,props,cameraRoute,pose,render:streetLighting(),textures:textures.length};
}
