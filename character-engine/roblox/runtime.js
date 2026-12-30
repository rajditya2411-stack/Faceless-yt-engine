const output = document.querySelector("#stage");
const params = new URLSearchParams(location.search);
const profile = params.get('profile') || 'production';
const useThree = params.get('renderer') === 'threejs';
const logicalWidth = output.width, logicalHeight = output.height;
if (useThree) {
  const w = {draft:360,preview:540,production:720,ultra:1080}[profile];
  if (!Number.isInteger(w)) throw Error('Unknown render profile');
  output.width=w; output.height=w*16/9;
}
const image = document.createElement("canvas");
image.width = output.width;
image.height = output.height;
const width = logicalWidth, height = logicalHeight;
const gl = image.getContext("webgl2", { antialias: true, preserveDrawingBuffer: !useThree });
if (!gl) throw new Error("WebGL 2 is required.");
const ctx = output.getContext("2d", { alpha: false });

if(useThree) ctx.scale(output.width/width,output.height/height);
export const engine = useThree ? (await import('./three/renderer.js')).create(gl) : null;
window.renderContext = gl;
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const zero = [0, 0, 0];
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const scale = (a, k) => a.map(x => x * k);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => {
  const h = Math.hypot(...a) || 1;
  return scale(a, 1 / h);
};
const mul = (m, a) => [0, 1, 2].map(i => m[i] * a[0] + m[i + 3] * a[1] + m[i + 6] * a[2]);
const prod = (a, b) => [0, 3, 6].flatMap(i => mul(a, b.slice(i, i + 3)));
const rx = a => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const ry = a => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const rz = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
const clamp = x => Math.min(1, Math.max(0, x));
const blend = (a, b, f) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * f) : a + (b - a) * f;
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

const attach = (parent, pivot, basis) => {
  const full = prod(parent.basis, basis);
  return { basis: full, offset: sub(add(parent.offset, mul(parent.basis, pivot)), mul(full, pivot)) };
};
function quat(v, q) {
  if (!q) return v;
  const u = q.slice(0, 3), h = scale(cross(u, v), 2);
  return add(v, add(scale(h, q[3]), cross(u, h)));
}

const vertex = `
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float glow;
uniform vec3 eye, right, up, forward, offset;
uniform mat3 basis;
uniform vec2 lens;
out vec3 p, n, c;
out float e;
void main(){
  p = basis * position + offset;
  n = basis * normal;
  c = color;
  e = glow;
  vec3 v = p - eye;
  float z = dot(v, forward);
  gl_Position = vec4(dot(v, right) * lens.x, dot(v, up) * lens.y, 1.0006 * z - .10, z);
}
`;
const fragment = `
precision highp float;
in vec3 p, n, c;
in float e;
uniform vec3 eye, tint, source, fogColor;
uniform float power, night, figure, gloss;
out vec4 pixel;
void main(){
  vec3 N = normalize(n);
  vec3 delta = source - p;
  float key = .58 + .32 * max(dot(N, normalize(vec3(-.55, .86, .52))), 0.);
  vec3 rgb = c * mix(vec3(1.02, .94, .92), vec3(.58, .70, .95), night) * key;
  rgb += c * figure * vec3(.34, .28, .24);
  rgb += c * vec3(1.0, .82, .45) * power * max(.25, dot(N, normalize(delta))) / (1. + 1.8 * dot(delta, delta));
  rgb += c * vec3(.45, .28, .18) * max(0., N.x) * figure;
  if (gloss > 0.) {
    vec3 H = normalize(normalize(eye - p) + normalize(vec3(-.4, .9, .5)));
    rgb += vec3(.32, .38, .46) * gloss * pow(max(0., dot(N, H)), 14.);
  }
  rgb = mix(rgb, c, e) * tint;
  float fog = smoothstep(14., 86., length(p - eye));
  pixel = vec4(mix(rgb, fogColor, fog * .62), 1.);
}
`;

const program = engine ? null : gl.createProgram();
if (!engine) {
for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, "#version 300 es\n" + source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program, shader);
}
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.CULL_FACE);
gl.clearColor(0, 0, 0, 0);

}
const uniforms = engine ? {} : Object.fromEntries(
  ["eye", "right", "up", "forward", "offset", "basis", "lens", "tint", "figure", "source", "power", "night", "fogColor", "gloss"]
    .map(key => [key, gl.getUniformLocation(program, key)])
);

function mesh(data) {
  if(engine) return engine.mesh(data);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  for (const [i, n, offset] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, offset);
  }
  return { vao, count: data.length / 10 };
}

async function importGlb(url, group, key) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Missing GLB " + url);
  const bytes = await response.arrayBuffer(), header = new DataView(bytes);
  if(engine && key) key += ':'+new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)).join('.');
  const build=async()=>{
  const bounds = {};
  if (header.getUint32(0, true) !== 0x46546c67) throw new Error("Invalid GLB " + url);
  const n = header.getUint32(12, true), data = new Map();
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, n)));
  const read = id => {
    const a = doc.accessors[id], v = doc.bufferViews[a.bufferView];
    const type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
    return new type(bytes, 28 + n + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * (a.type === "VEC3" ? 3 : 1));
  };
  const srgb = x => x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055;
  for (const node of doc.nodes) {
    if (!Number.isInteger(node.mesh)) continue;
    const name = group(node.name);
    if (!name) throw new Error("Unbound mesh " + node.name);
    if (!data.has(name)) data.set(name, []);
    const joined = data.get(name);
    for (const part of doc.meshes[node.mesh].primitives) {
      const xyz = read(part.attributes.POSITION), normal = read(part.attributes.NORMAL);
      const material = doc.materials[part.material];
      const color = material.pbrMetallicRoughness.baseColorFactor.slice(0, 3).map(srgb);
      const emit = material.name === "light" ? .80 : 0;
      for (const index of read(part.indices)) {
        const i = index * 3;
        const p = [xyz[i], xyz[i + 1], xyz[i + 2]].map((x, k) => x * (node.scale?.[k] ?? 1));
        const q = quat(p, node.rotation);
        const v = add(q, node.translation || zero);
        if (/_(hand|sole|eye_[01])$/.test(node.name)) {
          const b = bounds[node.name] ??= {lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};
          v.forEach((x,k)=>{ b.lo[k]=Math.min(b.lo[k],x); b.hi[k]=Math.max(b.hi[k],x); });
        }
        joined.push(...v, ...quat([normal[i], normal[i + 1], normal[i + 2]], node.rotation), ...color, emit);
      }
    }
  }
  return {bounds, groups:[...data]};
  };
  const packed=engine && key ? await engine.prepared(key,build) : await build();
  return {bounds:packed.bounds,geometry:Object.fromEntries(packed.groups.map(([id,g])=>[id,mesh(g)]))};
}

const roots = ["head", "torso", "left_arm", "right_arm", "left_leg", "right_leg"];
const parts = name => name === "head_mouth" ? "mouth" : roots.find(prefix => name.startsWith(prefix + "_"));
// Let a scene replay the same rigid poses in its shadow and color passes.
let submissions;
export function collectDraws(stage) {
  if (submissions) throw Error("Nested render passes");
  submissions = [];
  try {
    const state = stage();
    return {state, draws:submissions};
  } finally {
    submissions = undefined;
  }
}

export function camera() {
  return {eye, right:R, up:U, forward:F, lens:[lens * height / width, lens]};
}

export {gl, program, mesh, prod, quat, norm, cross, scale, dot};

function draw(geometry, basis = I, offset = zero, figure = 0, tint = [1, 1, 1], gloss = 0, finish) {
  if (submissions) {
    submissions.push({geometry, basis, offset, figure, tint, gloss,finish});
    return;
  }
  if(engine) return engine.enqueue({geometry,basis,offset,figure,tint,gloss});
  gl.uniformMatrix3fv(uniforms.basis, false, basis);
  gl.uniform3fv(uniforms.offset, offset);
  gl.uniform1f(uniforms.figure, figure);
  gl.uniform3fv(uniforms.tint, tint);
  gl.uniform1f(uniforms.gloss, gloss);
  gl.bindVertexArray(geometry.vao);
  gl.drawArrays(gl.TRIANGLES, 0, geometry.count);
}
let verts = [];
function box(x, y, z, w, h, d, color, lit = 0) {
  const m = (color).match(/../g).map(v => parseInt(v, 16) / 255);
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const n = [0, 0, 0]; n[a] = s;
    for (const k of [0, 1, 2, 2, 3, 0]) {
      const v = [0, 0, 0]; v[a] = s;
      v[(a + 1) % 3] = [1, -1, -1, 1][k] * s;
      v[(a + 2) % 3] = [1, 1, -1, -1][k];
      verts.push(x + v[0] * w / 2, y + v[1] * h / 2, z + v[2] * d / 2, ...n, ...m, lit);
    }
  }
}
function cyl(x, y, z, r, h, segs, color, lit = 0) {
  for (let i = 0; i < segs; i++) {
    const a0 = i * Math.PI * 2 / segs, a1 = (i + 1) * Math.PI * 2 / segs;
    const x0 = x + r * Math.cos(a0), z0 = z + r * Math.sin(a0);
    const x1 = x + r * Math.cos(a1), z1 = z + r * Math.sin(a1);
    box((x0 + x1) / 2, y, (z0 + z1) / 2, Math.max(0.05, r * 6.3 / segs), h, Math.max(0.05, r * 6.3 / segs), color, lit);
  }
}
function hexRgb(color) {
  return color.replace('#', '').match(/../g).map(v => parseInt(v, 16) / 255);
}
// Smooth-normal vertical cylinder (capped top & bottom) into shared verts buffer
function cylinder(x, y, z, r, h, segs = 24, color = 'b88b3a', lit = 0) {
  const m = hexRgb(color);
  const y0 = y - h / 2, y1 = y + h / 2;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    verts.push(x + r * c0, y0, z + r * s0, c0, 0, s0, ...m, lit);
    verts.push(x + r * c1, y0, z + r * s1, c1, 0, s1, ...m, lit);
    verts.push(x + r * c1, y1, z + r * s1, c1, 0, s1, ...m, lit);
    verts.push(x + r * c1, y1, z + r * s1, c1, 0, s1, ...m, lit);
    verts.push(x + r * c0, y1, z + r * s0, c0, 0, s0, ...m, lit);
    verts.push(x + r * c0, y0, z + r * s0, c0, 0, s0, ...m, lit);
    verts.push(x, y1, z, 0, 1, 0, ...m, lit);
    verts.push(x + r * c1, y1, z + r * s1, 0, 1, 0, ...m, lit);
    verts.push(x + r * c0, y1, z + r * s0, 0, 1, 0, ...m, lit);
    verts.push(x, y0, z, 0, -1, 0, ...m, lit);
    verts.push(x + r * c0, y0, z + r * s0, 0, -1, 0, ...m, lit);
    verts.push(x + r * c1, y0, z + r * s1, 0, -1, 0, ...m, lit);
  }
}
// Smooth-normal torus ring (axis: 'z' faces camera like a door knocker; 'y' lays flat like a collar/halo)
function torus(x, y, z, majorR, tubeR, segs = 28, sides = 14, color = 'c49d4b', lit = 0, axis = 'z') {
  const m = hexRgb(color);
  const pt = (u, v) => {
    const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
    const rr = majorR + tubeR * cv;
    const nx = cv * cu, ny = cv * su, nz = sv;
    if (axis === 'y') return [[x + rr * cu, y + tubeR * sv, z + rr * su], [nx, nz, ny]];
    if (axis === 'x') return [[x + tubeR * sv, y + rr * su, z + rr * cu], [nz, ny, nx]];
    return [[x + rr * cu, y + rr * su, z + tubeR * sv], [nx, ny, nz]];
  };
  for (let i = 0; i < segs; i++) {
    const u0 = (i / segs) * Math.PI * 2, u1 = ((i + 1) / segs) * Math.PI * 2;
    for (let j = 0; j < sides; j++) {
      const v0 = (j / sides) * Math.PI * 2, v1 = ((j + 1) / sides) * Math.PI * 2;
      const [p00, n00] = pt(u0, v0), [p10, n10] = pt(u1, v0);
      const [p11, n11] = pt(u1, v1), [p01, n01] = pt(u0, v1);
      verts.push(...p00, ...n00, ...m, lit, ...p10, ...n10, ...m, lit, ...p11, ...n11, ...m, lit);
      verts.push(...p11, ...n11, ...m, lit, ...p01, ...n01, ...m, lit, ...p00, ...n00, ...m, lit);
    }
  }
}
function pack() { const m = mesh(verts); verts = []; return m; }
// Camera & projection helpers
let eye = [0, 2, 5], F = [0, 0, -1], R = [1, 0, 0], U = [0, 1, 0], lens = 1.5;
function aim(a, b, v, roll = 0) {
  eye = a;
  F = norm(sub(b, a));
  const rawR = norm(cross(F, [0, 1, 0]));
  const rawU = cross(R = rawR, F);
  if (roll) {
    const c = Math.cos(roll), s = Math.sin(roll);
    R = add(scale(rawR, c), scale(rawU, s));
    U = add(scale(rawU, c), scale(rawR, -s));
  } else {
    U = rawU;
  }
  lens = 1 / Math.tan(v * Math.PI / 360);
  if(engine) return;
  for (const [id, val] of Object.entries({ eye, right: R, up: U, forward: F })) gl.uniform3fv(uniforms[id], val);
  gl.uniform2f(uniforms.lens, lens * height / width, lens);
}

function project(p) {
  const v = sub(p, eye), d = dot(v, F);
  if (d <= .05) return [360, 640, d];
  return [360 + 640 * lens * dot(v, R) / d, 640 - 640 * lens * dot(v, U) / d, d];
}

// Scene API. All positions in metres, Y up. Rotations are radians, FOV degrees.
export {I, add, sub, mul, ry, rx, ramp, pulse, blend, box, cyl, cylinder, torus, pack, draw, aim, project, importGlb};
export const point = (joint, local) => add(joint.offset, mul(joint.basis, local));
export function handoff(a, b, f, start, end) {
  return blend(a, b, ramp(f, start, end));
}
export function wordFrame(words, line, word, occurrence = 1) {
  const hits = words.filter(w => w.line === line && w.w.toLowerCase().replace(/[^a-z0-9']/g,'') === word);
  const hit = hits[occurrence - 1];
  if (!hit || hit.estimated || !(hit.e > hit.s)) throw Error('Verify cue: ' + word);
  return Math.round(hit.s * 30);
}
const library = new URL('../roblox-characters/', import.meta.url).href;
const loadedActors = new Set();
let frameActors = [];
export function registerPerformance(pose){frameActors.push(pose)}
export async function actor(selector, {separateFace=false} = {}) {
  const catalog = await (await fetch(library + 'catalog.json')).json();
  const matches = catalog.characters.filter(a => a.id === selector || a.description === selector);
  if (matches.length !== 1) throw Error('Unknown or ambiguous actor ' + selector);
  const record = matches[0];
  const rig = await importGlb(library + record.model, name =>
    separateFace && /^head_(eye|brow)_[01]$/.test(name) ? name : parts(name),record.model+":"+separateFace);
  loadedActors.add(record.model);
  return {...rig, id:record.id, pivots:record.pivots};
}
export function grip(rig, side, angle) {
  const key = side + '_arm', b = rig.bounds[key + '_hand'];
  const tip = blend(b.lo,b.hi,.5);
  tip[1] = b.lo[1];
  return point(attach({basis:I,offset:zero},rig.pivots[key],rx(angle)),tip);
}
// Four alternating steps along local -Z. A planted sole keeps its world position.
export function walkToStop(end, yaw, metres, progress) {
  const u=clamp(progress);
  const legs={};
  for (const [side,first,last] of [['left',0,.5],['right',.25,.75]]) {
    const mid=side==='left'?.375:.625;
    const cycle=u<last?first:last;
    const swing=clamp((u-cycle)*4);
    const location=mid*ramp(u,first,first+.25)+(1-mid)*ramp(u,last,last+.25);
    legs[side]={advance:(location-u)*metres,lift:.075*Math.sin(Math.PI*swing)};
  }
  return {position:add(end,mul(ry(yaw),[0,0,metres*(1-u)])),legs};
}
// Safe multi-step periodic walk cycle for any distance (never throws "Stride exceeds leg length")
export function walkCycle(start, end, steps, progress, stride = 0.22, liftHeight = 0.075) {
  const u = clamp(progress);
  const phase = u * Math.PI * 2 * steps;
  const damp = Math.min(1, Math.min(u, 1 - u) * 8);
  return {
    position: blend(start, end, u),
    legs: {
      left: { advance: Math.sin(phase) * stride * damp, lift: Math.max(0, Math.cos(phase)) * liftHeight * damp },
      right: { advance: -Math.sin(phase) * stride * damp, lift: Math.max(0, -Math.cos(phase)) * liftHeight * damp },
    },
  };
}

export function perform(rig, {position, yaw, target, left=0, right=0, legs, worried=false, lean=zero, drawPart}) {
  const root = {basis:ry(yaw), offset:add(position,lean)};
  const {pivots:p,bounds:b} = rig;
  const joints = {torso:root};
  const feet = [], soles = [];
  for (const side of ['left','right']) {
    const leg = side+'_leg';
    const sole = b[leg+'_sole'];
    const {advance,lift}=legs?.[side] ?? {advance:0,lift:0};
    const length=p[leg][1]-sole.lo[1];
    if(Math.abs(advance)>length) throw Error('Stride exceeds leg length');
    const j = attach({basis:root.basis,offset:position},p[leg],rx(Math.asin(advance/length)));
    const bottom = () => Math.min(...[sole.lo[2],sole.hi[2]].map(z=>point(j,[0,sole.lo[1],z])[1]));
    j.offset[1] += position[1] - bottom() + lift;
    feet.push(bottom());
    soles.push(point(j,[p[leg][0],sole.lo[1],0]));
    joints[leg] = j;
    const arm = side+'_arm';
    joints[arm] = attach(root,p[arm],rx(side==='left'?left:right));
  }
  // Solve from the eye midpoint instead of the neck. Re-evaluate after pivot rotation.
  const eyes = blend(...[0,1].map(i=>{const e=b['head_eye_'+i];return blend(e.lo,e.hi,.5)}),.5);
  let head = root;
  for(let i=0;i<6;i++){
    const [x,y,z] = norm(sub(target,point(head,eyes)));
    const facing = prod(ry(Math.atan2(-x,-z)),rx(Math.asin(y)));
    head = {basis:facing,offset:sub(point(root,p.head),mul(facing,p.head))};
  }
  joints.head = head;
  joints.mouth = worried ? attach(head,[0,1.825*p.head[1]/1.65,-.23*p.head[1]/1.65],rz(Math.PI)) : head;
  for(const [key,part] of Object.entries(rig.geometry)) {
    const joint = key.startsWith('head_') ? head : joints[key];
    if (drawPart) drawPart(key, part, joint);
    else draw(part,joint.basis,joint.offset,.8);
  }
  const res = {feet, soles, gaze:dot(norm(sub(target,point(head,eyes))),mul(head.basis,[0,0,-1])),
          left:point(root,grip(rig,'left',left)), right:point(root,grip(rig,'right',right))};
  const headWorld = point(head, eyes);
  frameActors.push({
    id: rig.id ?? null,
    position: [position[0], position[1], position[2]],
    torso: [position[0], position[1] + 1.0, position[2]],
    head: headWorld,
    worried: Boolean(worried),
    gaze: res.gaze,
  });
  return res;
}

export function light({night=0, source=[0,3,1], power=1, sky=[.46,.75,.88]}={}) {
  if(engine) return engine.light({night,source,power,sky});
  gl.viewport(0,0,width,height);
  gl.clearColor(...sky,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(uniforms.source,source);
  gl.uniform3fv(uniforms.fogColor,sky);
  gl.uniform1f(uniforms.night,night);
  gl.uniform1f(uniforms.power,power);
}
export function play(config, scene, {overlay} = {}) {
  const planned=new Map();
  if(engine && !overlay) window.planShot=async(start,end)=>{
    planned.clear();
    const signatures=[];
    for(let n=start;n<end;n++){
      frame(n,true);
      const view=camera(), packet=engine.snapshot(view);
      planned.set(n,{view,packet});
      signatures.push(packet.key);
    }
    const captions=config.captions?.filter(c=>(c.start??c[0])<end && (c.end??c[1])>start);
    const bytes=new TextEncoder().encode(JSON.stringify([start,end,await Promise.all(signatures),captions,config.captionTop]));
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
  };
  function frame(f,poseOnly=false,direct=false){
    frameActors = [];
    const n=Math.max(0,Math.min(config.frames-1,Math.round(f)));
    const plan=!poseOnly && planned.get(n);
    let state;
    if(plan){
      plan.packet.restore();
      engine.finish(plan.view,vertex,fragment);
    }else{
      engine?.begin(n,config.cuts);
      state=scene(n,n/30);
      if(engine && poseOnly) return state;
      engine?.finish(camera(),vertex,fragment);
    }
    if(direct) return state;
    ctx.drawImage(image,0,0,width,height);
    if (overlay) {
      ctx.save();
      try {
        overlay(ctx,n,state);
      } finally {
        ctx.restore();
      }
    }
    const rawLine = config.captions?.find(c => {
      const s = Array.isArray(c) ? c[0] : c.start;
      const e = Array.isArray(c) ? c[1] : c.end;
      return s <= n && n < e;
    });
    const line = rawLine ? (Array.isArray(rawLine) ? { start: rawLine[0], end: rawLine[1], text: rawLine[2] } : rawLine) : null;
    if(line){
      ctx.font='bold 36px Arial';
      ctx.textAlign='center';
      const w=ctx.measureText(line.text).width;
      if(w>620) throw Error('Split caption at frame '+n);
      const top=config.captionTop ?? 1040;
      ctx.fillStyle='#101825';ctx.fillRect(340-w/2,top,w+40,65);
      ctx.fillStyle='white';ctx.fillText(line.text,360,top+45);
    }
    return state;
  }
  window.pose=frame;
  window.qualityFrame=f=>{
    const state=frame(f,true) || {};
    const camera=eye && F && lens ? {eye,forward:F,up:U,fov:360*Math.atan(1/lens)/Math.PI} : null;
    return {camera, models:[...loadedActors].sort(), actors:[...frameActors], evidence:state.quality || null};
  };
  const direct=engine && !overlay && !config.captions?.length;
  window.capture=t=>{
    const fast=direct && !window.probeStage;
    frame(t*30,false,fast);
    return (fast?image:output).toDataURL('image/jpeg',.94).split(',')[1];
  };
  frame(0);
}



