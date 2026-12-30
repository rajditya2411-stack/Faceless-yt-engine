const city = document.querySelector("#city");
const picture = document.querySelector("#picture");
const gl = city.getContext("webgl2", {preserveDrawingBuffer: true, antialias: false});
if (!gl) throw new Error("WebGL 2 is required for the Vey Cut preview.");
const ctx = picture.getContext("2d");
const width = city.width;
const height = city.height;
const p = (x, y, z) => [x, z, -y];
const mul = (a, b) => a.map((x, i) => x * b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const add = (a, b) => a.map((x, i) => x + b[i]);
const dot = (a, b) => a.reduce((s, value, i) => s + value * b[i], 0);
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = (v) => v.map(x => x / Math.hypot(...v));
function rotate(v, quaternion) {
  if (!quaternion) return v;
  const axis=quaternion.slice(0,3);
  const t=cross(axis,v).map(x=>2*x);
  return add(add(v,t.map(x=>x*quaternion[3])),cross(axis,t));
}
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => clamp(x)**2 * (3 - 2*clamp(x));
const modelMara = new URLSearchParams(location.search).get("mara") === "3d";
const rig = modelMara ? await import("./sculta-mara/motion.js") : null;
const identityBasis = new Float32Array([1,0,0,0,1,0,0,0,1]);

function program(vertex, fragment) {
  const pr = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, "#version 300 es\n" + text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(pr, shader);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  return pr;
}

const cameraCode = `
uniform vec3 eye, right, up, forward;
uniform vec2 lens;
vec4 project(vec3 world) {
  vec3 v = world - eye;
  float z = dot(v, forward);
  return vec4(dot(v, right)*lens.x, dot(v, up)*lens.y, z*1.0003-.12, z);
}
`;
const scene = program(`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 material;
${cameraCode}
uniform mat3 objectBasis;
uniform vec3 objectOffset;
out vec3 P, N;
out vec4 M;
void main() {
  P=objectBasis*position+objectOffset;
  N=objectBasis*normal;
  M=material;
  gl_Position=project(P);
}
`, `
precision highp float;
in vec3 P, N;
in vec4 M;
uniform vec3 eye;
uniform float time;
uniform float characterLight;
uniform vec3 leftShoe, rightShoe;
uniform float shoeShadow;
out vec4 pixel;
void main() {
  vec3 n=normalize(N);
  float lit=.56+.37*max(dot(n,normalize(vec3(-.43,.88,.28))),0.);
  vec3 room=vec3(.53,.64,.79)*lit + characterLight*vec3(.25,.17,.13);
  vec3 delta=vec3(-3.,10.3,-4.1)-P;
  float warm=13./(13.+dot(delta,delta))*max(.15,dot(n,normalize(delta)));
  room+=vec3(1.12,.55,.23)*warm;
  float grain=fract(dot(floor(P*22.),vec3(.735,.187,.341)));
  vec3 rgb=pow(max(M.rgb,vec3(.015)),vec3(.76))*room*(.92+.13*grain);
  if(M.a>.8) rgb+=vec3(.54,.25,.065);
  if(M.a>.2 && M.a<.8){
    float ripple=sin(P.z*6.7+sin(P.x*.55+time*.8)*2.+time*2.7)*.5+.5;
    float strip=exp(-abs(P.x+3.)*.29);
    rgb=vec3(.072,.16,.21)+ripple*vec3(.027,.052,.052)
         +pow(ripple,8.)*strip*vec3(.15,.085,.027);
  }
  if(shoeShadow>.5 && n.y>.65 && P.y<7.10 && P.y>7.02) {
    vec2 dl=(P-leftShoe).xz, dr=(P-rightShoe).xz;
    float left=exp(-10.*dot(dl,dl))*clamp(1.-(leftShoe.y-7.056)*5.5,0.,1.);
    float right=exp(-10.*dot(dr,dr))*clamp(1.-(rightShoe.y-7.056)*5.5,0.,1.);
    rgb*=1.-.27*max(left,right);
  }
  float fog=1.-exp(-length(P-eye)*.009);
  pixel=vec4(mix(rgb,vec3(.114,.168,.218),min(.92,fog)),1.);
}
`);

const person = program(`
layout(location=0) in vec2 corner;
${cameraCode}
uniform vec3 anchor;
uniform vec2 size;
out vec2 uv;
void main() {
  uv=vec2(corner.x+.5,1.-corner.y);
  gl_Position=project(anchor+corner.x*size.x*right+vec3(0.,corner.y*size.y,0.));
}
`, `
precision mediump float;
in vec2 uv;
uniform sampler2D pose;
out vec4 pixel;
void main(){
  vec4 c=texture(pose,uv);
  if(c.a<.40) discard;
  pixel=vec4(c.rgb*vec3(.70,.76,.77)+vec3(.037,.029,.018),1.);
}
`);

async function loadMeshes(url, classify, nearOnly=false) {
  const response=await fetch(url);
  if(!response.ok) throw new Error("Cannot load "+url);
  const buffer=await response.arrayBuffer();
  const header=new DataView(buffer);
  if(header.getUint32(0,true)!==0x46546c67) throw new Error("Invalid GLB: "+url);
  const length=header.getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
  const base=28+length;
  const accessor=(id)=>{
    const a=g.accessors[id], v=g.bufferViews[a.bufferView];
    const type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    return new type(buffer,base+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==="VEC3"?3:1));
  };
  const groups=new Map();
  for(const n of g.nodes.filter(n=>{
    if(!Number.isInteger(n.mesh)) return false;
    if(!nearOnly) return true;
    const mesh=g.meshes[n.mesh].primitives[0];
    const bounds=g.accessors[mesh.attributes.POSITION], at=n.translation||[0,0,0];
    if(n.rotation||n.scale) return true;
    // All four cameras stay at Bell Bridge. Distant blocks beyond the local
    // skylines contribute little through the night fog.
    return [0,2].every(i=>bounds.min[i]+at[i]<125 && bounds.max[i]+at[i]>-125);
  })){
    const name=classify(n.name);
    if(!name) throw new Error("Unbound mesh "+n.name+" in "+url);
    if(!groups.has(name)) groups.set(name,[]);
    groups.get(name).push(n);
  }
  return new Map([...groups].map(([group,nodes])=>{
  const data=new Float32Array(nodes.reduce((sum,n)=>sum+g.meshes[n.mesh].primitives.reduce(
    (s,m)=>s+g.accessors[m.indices].count*10,0),0));
  let offset=0;
  for(const n of nodes){
    if(n.matrix) throw new Error("Unexpected matrix in Vey Cut GLB node "+n.name);
    for(const def of g.meshes[n.mesh].primitives){
      const pos=accessor(def.attributes.POSITION), normals=accessor(def.attributes.NORMAL);
      const mat=g.materials[def.material], rgb=mat.pbrMetallicRoughness.baseColorFactor;
      const flag=["water","quay_water","basin_water"].includes(mat.name)?.5:
        ["amber","lit_glass"].includes(mat.name)?1:0;
      for(const j of accessor(def.indices)){
        const a=pos.subarray(j*3,j*3+3), b=normals.subarray(j*3,j*3+3);
        data.set(add(rotate(mul([...a],n.scale||[1,1,1]),n.rotation),n.translation||[0,0,0]),offset);
        data.set(rotate([...b],n.rotation),offset+3);
        data.set([...rgb.slice(0,3),flag],offset+6);
        offset+=10;
      }
    }
  }
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [i,n,start] of [[0,3,0],[1,3,12],[2,4,24]]){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,start);
  }
  return [group,{vao,count:offset/10}];
  }));
}

const poseQuad=gl.createVertexArray();
gl.bindVertexArray(poseQuad);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);

async function loadPose(name) {
  const image=new Image();
  image.src="../../REMOTION/public/character-engine/poses/femaleLead."+name+".png";
  await image.decode();
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.generateMipmap(gl.TEXTURE_2D);
  return {tex, aspect:image.width/image.height};
}

function uniform(pr,name) { return gl.getUniformLocation(pr,name); }
function camera(pr, eye, target, fov) {
  const forward=unit(sub(target,eye));
  const right=unit(cross(forward,[0,1,0]));
  const up=cross(right,forward);
  const f=1/Math.tan(fov*Math.PI/360);
  for(const [key,value] of Object.entries({eye,right,up,forward})) gl.uniform3fv(uniform(pr,key),value);
  gl.uniform2f(uniform(pr,"lens"),f*height/width,f);
}

const shots=[
  {start:0,end:8,eye:[-17.1,-26,7.82],to:[-16.8,-11.5,7.80],aim:[-.5,7,10.6],aimTo:[-.2,6.3,10.4],fov:58},
  {start:8,end:16.1,eye:[-18.4,2.50,8.81],to:[-5.9,2.37,8.79],aim:[1.0,4.77,10.2],aimTo:[-.3,3.95,8.95],fov:54},
  {start:16.1,end:24.9,eye:[-4.1,1.55,8.48],to:[-3.36,2.08,8.49],aim:[-.60,3.46,8.03],aimTo:[-.34,3.35,8.22],fov:46},
  {start:24.9,end:30,eye:[5.1,-.83,8.75],to:[8.1,-1.22,8.67],aim:[36,-11,3.3],aimTo:[38,-13,3.3],fov:49},
];
const modelShots=[
  shots[0],
  {start:8,end:12.95,eye:[-13.4,-.70,8.50],to:[-4.7,-.65,8.47],aim:[-7.4,2.12,8.00],aimTo:[-.32,2.60,8.03],fov:48},
  {start:12.95,end:24.9,eye:[-2.65,.47,8.51],to:[-2.06,.79,8.51],aim:[-.30,2.65,8.25],aimTo:[-.24,2.60,8.32],fov:40},
  shots[3],
];
const cityMesh=(await loadMeshes("../../dronecity/vey-cut/vey-cut.glb",()=>"city",true)).get("city");
const characterMeshes=rig?await loadMeshes("./sculta-mara/mara.glb",rig.partGroup):null;
const poses=rig?null:Object.fromEntries(await Promise.all(["listening","speaking","concerned"].map(async k=>[k,await loadPose(k)])));
gl.enable(gl.DEPTH_TEST);
gl.clearColor(.109,.159,.212,1);

const rain=Array.from({length:115},(_,i)=>[(i*127.37)%width,(i*37.29)%height,3+(i*3.3)%13]);
function render(t) {
  const edit=rig?modelShots:shots;
  const shot=edit.find(s=>t<s.end)||edit.at(-1);
  const progress=clamp((t-shot.start)/(shot.end-shot.start));
  const eye=p(...mix(shot.eye,shot.to,progress));
  const target=p(...mix(shot.aim,shot.aimTo,ease(progress)));
  gl.viewport(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(scene);
  camera(scene,eye,target,shot.fov);
  gl.uniform1f(uniform(scene,"time"),t);
  gl.uniform1f(uniform(scene,"characterLight"),0);
  const actor=rig && t>=8 && t<24.9 ? rig.maraPose(t) : null;
  gl.uniform1f(uniform(scene,"shoeShadow"),actor?1:0);
  if(actor){
    for(const [side,x] of [["left",-.101],["right",.101]]){
      const {basis,offset}=actor[side+"_foot"];
      const nearSole=[x,.017,-.05];
      const center=offset.map((v,i)=>v+basis[i]*nearSole[0]+basis[i+3]*nearSole[1]+basis[i+6]*nearSole[2]);
      gl.uniform3fv(uniform(scene,side+"Shoe"),center);
    }
  }
  gl.uniformMatrix3fv(uniform(scene,"objectBasis"),false,identityBasis);
  gl.uniform3f(uniform(scene,"objectOffset"),0,0,0);
  gl.bindVertexArray(cityMesh.vao);
  gl.enable(gl.CULL_FACE);
  gl.drawArrays(gl.TRIANGLES,0,cityMesh.count);
  if(actor){
    gl.uniform1f(uniform(scene,"characterLight"),1);
    for(const [name,mesh] of characterMeshes){
      const {basis,offset}=actor[name];
      gl.uniformMatrix3fv(uniform(scene,"objectBasis"),false,basis);
      gl.uniform3fv(uniform(scene,"objectOffset"),offset);
      gl.bindVertexArray(mesh.vao);
      gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    }
  }
  gl.disable(gl.CULL_FACE);
  if(!rig && t>=8){
    const key=(t>13.05&&t<14.08)||(t>23.15&&t<24.9)?"speaking":t>20.55?"concerned":"listening";
    const pose=poses[key];
    gl.useProgram(person);
    camera(person,eye,target,shot.fov);
    gl.bindVertexArray(poseQuad);
    gl.bindTexture(gl.TEXTURE_2D,pose.tex);
    gl.uniform3fv(uniform(person,"anchor"),p(-.46,3.01,7.06));
    gl.uniform2f(uniform(person,"size"),1.68*pose.aspect,1.68);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  ctx.clearRect(0,0,width,height);
  ctx.drawImage(city,0,0);
  ctx.strokeStyle="rgba(177,210,230,.19)";
  ctx.lineWidth=0.8;
  ctx.beginPath();
  for(const [bx,by,len] of rain){
    const x=(bx+t*(55+len*3))%width;
    const y=(by+t*(590+len*39))%height;
    ctx.moveTo(x,y); ctx.lineTo(x-5,y-len);
  }
  ctx.stroke();
  const vignette=ctx.createRadialGradient(width/2,height*.44,225,width/2,height*.48,755);
  vignette.addColorStop(0,"rgba(0,0,0,0)");
  vignette.addColorStop(1,"rgba(4,8,13,.72)");
  ctx.fillStyle=vignette;
  ctx.fillRect(0,0,width,height);
  if(t<1.1||t>27.6){
    const opacity=t<1.1?1-ease(t/1.1):ease((t-27.6)/.9);
    ctx.fillStyle=`rgba(6,11,16,${opacity})`;
    ctx.fillRect(0,0,width,height);
  }
  if(t>28.18){
    ctx.globalAlpha=ease((t-28.18)/.55);
    ctx.fillStyle="#edd7b0";
    ctx.font="44px Georgia";
    ctx.textAlign="center";
    ctx.fillText("THE OTHER END OF THE BELL",width/2,height*.52);
    ctx.globalAlpha=1;
  }
}
window.capture=(t)=>{render(t);return picture.toDataURL("image/jpeg",.91).split(",")[1];};
render(100/30);
