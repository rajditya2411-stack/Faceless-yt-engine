import {engine,gl,program,camera,collectDraws,norm,cross} from './runtime.js';

function pipeline(vertex,fragment) {
  const result = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\n'+source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(result,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(result);
  if (!gl.getProgramParameter(result,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
  const locations = {};
  for (let i=0;i<gl.getProgramParameter(result,gl.ACTIVE_UNIFORMS);i++) {
    const name = gl.getActiveUniform(result,i).name;
    locations[name] = gl.getUniformLocation(result,name);
  }
  return {use:()=>gl.useProgram(result), u:locations};
}

const transform = `
layout(location=0) in vec3 position;
uniform mat3 basis, sunView;
uniform vec3 offset, focus;
`;
const cameraUniforms = `
uniform vec3 eye, right, up, forward;
uniform vec2 lens;
vec4 projectPoint(vec3 p) {
  vec3 v = p-eye;
  float z = dot(v, forward);
  return vec4(dot(v,right)*lens.x,dot(v,up)*lens.y,1.0006*z-.10,z);
}
`;
const vertex = transform + cameraUniforms + `
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float glow;
layout(location=4) in vec4 surface;
out vec3 p,n,c;
out vec4 material;
out float emit;
void main() {
  p = basis*position + offset;
  n = basis*normal;
  c = color;
  emit = glow;
  material = surface;
  gl_Position = projectPoint(p);
}
`;
const fragment = `
precision highp float;
precision highp sampler2DShadow;
in vec3 p,n,c;
in vec4 material;
in float emit;
uniform vec3 eye, sun, focus, sky, tint, source, maps;
uniform mat3 sunView;
uniform float figure, alpha, night, power, fog, shadows, wet, exposure, gloss;
uniform float stageLevel;
uniform sampler2DShadow depthMap;
uniform sampler2D albedo, metalRough, normalMap;
#ifdef CINEMA
uniform sampler2D occlusionMap;
uniform float occlusionStrength;
#endif
out vec4 pixel;
#ifdef CINEMA
uniform vec3 keyRGB,fillRGB,lampRGB,rimRGB,grade,contact0,contact1;
uniform float vignette,grain,contrast,contactRadius;
uniform vec2 canvasSize;
uniform vec4 finishData;
uniform sampler2D environmentMap;
float noise(vec3 v){
  vec3 q=fract(v*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float contact(vec3 root){
  vec3 d=(p-root)/contactRadius;
  return (1.-smoothstep(0.,1.,dot(d.xz,d.xz)))*(1.-smoothstep(.0,.36,abs(d.y)));
}
#endif

float visibility(vec3 N) {
  vec3 uv = .5 + .5*(sunView*(p-focus+N*.012));
  float edge = max(abs(uv.x-.5),abs(uv.y-.5));
  if (edge>.49 || shadows<=0.) return 1.;
  float lit = 0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++)
    lit += texture(depthMap,vec3(uv.xy+vec2(i,j)/1024.,uv.z-.00042));
  return 1.-shadows*(1.-lit/9.)*(1.-smoothstep(.41,.49,edge));
}

vec3 mappedNormal(vec3 N, vec2 uv) {
  vec3 dx=dFdx(p), dy=dFdy(p);
  vec2 u=dFdx(uv), v=dFdy(uv);
  vec3 a=cross(dy,N), b=cross(N,dx);
  vec3 T=a*u.x+b*v.x, B=a*u.y+b*v.y;
  float len=max(dot(T,T),dot(B,B));
  if(len<1e-16) return N;
  vec3 tex=texture(normalMap,uv).rgb*2.-1.;
  return normalize(N*tex.z + (T*tex.x+B*tex.y)*inversesqrt(len));
}

void main() {
  vec3 N=normalize(n), V=normalize(eye-p);
  vec3 color=c*tint;
  vec2 uv=material.xy;
  if(stageLevel<3.) color=vec3(.75,.73,.7);
  if(stageLevel>=4. && maps.x>.5) color*=texture(albedo,uv).rgb;
#ifdef CINEMA
  if(stageLevel>=4. && finishData.w>0.){
    vec3 cell=p*finishData.w;
    float pattern=noise(floor(cell))-.5;
    if(finishData.w==21.)pattern+=.34*sin(cell.x*.32+cell.z*3.+sin(cell.y));
    if(finishData.w==11.){
      vec2 tile=vec2(abs(N.x)>.7?p.z:p.x,p.y)*vec2(2.4,5.);
      tile.x+=.5*mod(floor(tile.y),2.);
      if(min(fract(tile.x),fract(tile.y))<.045)color=mix(color,vec3(.7),.42);
    }
    if(finishData.w==96.||finishData.w==115.)pattern+=.36*sin(cell.x+cell.y*2.);
    color*=1.+pattern*finishData.z;
  }
#endif
  if(stageLevel<5.) {
    pixel=vec4(color*(.68+.32*max(dot(N,sun),0.)),alpha);
    return;
  }
  if(maps.z>.5) N=mappedNormal(N,uv);
  vec2 rm=material.zw;
  if(maps.y>.5) rm*=texture(metalRough,uv).gb;
  float street = smoothstep(.8,.96,N.y)*step(p.z,-.025)*(1.-smoothstep(.02,.08,p.y));
  float pools=.5+.25*sin(p.x*3.+sin(p.z*7.))+.25*sin(p.z*4.8+p.x*.8);
  float rain=street*wet*(.45+.55*smoothstep(.2,.8,pools));
  float rough=mix(max(.08,rm.x),.09,rain);
  float metal=rm.y;
#ifdef CINEMA
  if(finishData.w>0.){rough=finishData.x;metal=finishData.y;}
  if(finishData.w==38.||finishData.w==8.) rain=max(rain,.75);
  if(stageLevel<7.)rain=0.;
  float lit=visibility(N);
  float ndl=max(0.,dot(N,sun));
  vec3 H=normalize(V+sun);
  float spec=pow(max(0.,dot(N,H)),mix(108.,6.,rough));
  vec3 delta=source-p;
  vec3 bounce=fillRGB*(.82+.22*N.y);
  float ao=maps.x+maps.y+maps.z==0.?1.-clamp(material.x,0.,.42):1.;
  if(stageLevel>=4. && occlusionStrength>0.)ao=mix(1.,texture(occlusionMap,uv).r,occlusionStrength);
  float occ=max(contact(contact0),contact(contact1))*smoothstep(.65,.95,N.y);
  vec3 rgb=color*ao*(bounce+keyRGB*lit*ndl*.87+vec3(.29,.25,.22)*figure);
  rgb+=lampRGB*color*power*max(.14,dot(N,normalize(delta)))/(1.+dot(delta,delta));
  float fresnel=pow(1.-clamp(dot(V,N),0.,1.),3.);
  rgb+=rimRGB*fresnel*max(0.,dot(-sun,N))*(.19+.23*figure);
  rgb+=mix(vec3(.05),color,metal)*keyRGB*spec*lit*(1.-rough);
  if(rough<.5||rain>.01){
    vec3 R=reflect(-V,N);
    vec3 env=texture(environmentMap,R.xy*.5+.5).rgb*sky;
    rgb=mix(rgb,env+lampRGB*pow(max(0.,dot(normalize(delta),R)),18.)*.6,
      clamp((.11+.54*fresnel)*(1.-rough)+.44*rain,0.,.85));
  }
  rgb*=1.-.54*occ;
  rgb=mix(rgb,color*vec3(1.25,1.12,.93),emit);
  if(stageLevel<6.)rgb=color*(.66+.34*ndl)*ao;
  else rgb=mix(rgb,sky,stageLevel>=7.?1.-exp(-fog*max(length(eye-p)-2.,0.)):0.)*exposure;
  if(stageLevel>=8.){
    vec2 q=gl_FragCoord.xy/canvasSize-.5;
    rgb=((rgb-.4)*contrast+.4)*grade*(1.-vignette*dot(q,q)*1.65);
    rgb+=grain*(noise(vec3(gl_FragCoord.xy,1.))-.5);
  }
  pixel=vec4(clamp(rgb,0.,1.),alpha);
#else
  vec3 H=normalize(V+sun);
  float shine=pow(max(dot(N,H),0.),mix(110.,5.,rough));
  float diffuse=max(dot(N,sun),0.);
  float light=visibility(N)*(1.-night*.87);
  vec3 fill=mix(vec3(.56,.62,.72),vec3(.24,.34,.54),night)*(.92+.21*N.y);
  fill*=mix(vec3(1.),sky/vec3(.65,.78,.88),.5);
  vec3 rgb=color*(fill+vec3(.64,.49,.31)*diffuse*light+vec3(.28,.24,.19)*figure);
  vec3 delta=source-p;
  rgb+=color*vec3(1.,.73,.39)*power*max(.22,dot(N,normalize(delta)))/(1.+dot(delta,delta));
  float fresnel=pow(1.-clamp(dot(N,V),0.,1.),4.);
  rgb+=mix(vec3(.055+gloss*.18),color,metal)*shine*light;
  rgb=mix(rgb,rgb*.64+sky*(.12+.33*fresnel)+vec3(.35,.25,.14)*shine,rain);
  rgb=mix(rgb,color*vec3(1.12,1.07,.99),emit);
  float haze=1.-exp(-fog*max(length(eye-p)-3.,0.));
  rgb=mix(rgb,sky,haze)*exposure;
  rgb=min(rgb,vec3(.85))+.15*(1.-exp(-max(rgb-.85,vec3(0.))/.15));
  pixel=vec4(rgb,alpha);
#endif
}
`;

const rainVertex = cameraUniforms + `
uniform float time;
float hash(float x) { return fract(sin(x*17.21+1.7)*43758.545); }
void main() {
  float i=float(gl_VertexID/2);
  float t=fract(hash(i)+time*(.81+.23*hash(i+31.)));
  float tail=float(gl_VertexID%2);
  vec3 p=vec3(hash(i+75.)*18.-9.+t*1.1,10.-t*10.+tail*.13,-1.9-hash(i+83.)*13.);
  p.x-=tail*.013;
  gl_Position=projectPoint(p);
}
`;

function setCamera(u) {
  const view = camera();
  for (const name of ['eye','right','up','forward']) gl.uniform3fv(u[name],view[name]);
  gl.uniform2fv(u.lens,view.lens);
}

function submit(u,draw) {
  gl.uniformMatrix3fv(u.basis,false,draw.basis);
  gl.uniform3fv(u.offset,draw.offset);
  gl.bindVertexArray(draw.geometry.vao);
  gl.drawArrays(gl.TRIANGLES,0,draw.geometry.count);
}

const white = [1,1,1];
export function streetLighting() {
  if(engine) return (pose,frame,options,stage)=>{
    const {draws,state}=collectDraws(stage);
    const sun=norm(options.sun??[-.65,.76,-.62]), across=norm(cross([0,1,0],sun)), above=cross(sun,across);
    const radius=options.radius??12;
    const sunView=[0,1,2].flatMap(i=>[across[i]/radius,above[i]/radius,-sun[i]/60]);
    const uniforms={source:[-1.6,2.38,-.48],power:1.2,sky:[.65,.78,.88],night:0,fog:.016,
      rain:0,wet:0,exposure:1,shadows:.82,focus:[0,1,0],...options,sun,sunView,stageLevel:options.layer??8};
    engine.street([...pose.draws,...draws],uniforms,{vertex,fragment:options.cinema?'#define CINEMA\n'+fragment:fragment,rainVertex,transform});
    return {...state,drawCalls:pose.draws.length+draws.length};
  };
  const shadow = pipeline(transform+`
    void main() { gl_Position=vec4(sunView*(basis*position+offset-focus),1.); }
  `, 'precision highp float;void main(){}');
  const main = pipeline(vertex,fragment);
  const streaks = pipeline(rainVertex,`
    precision highp float;
    out vec4 pixel;
    void main(){pixel=vec4(.78,.9,1.,.36);}
  `);
  const depth = gl.createTexture(), fb = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,depth);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);
  for (const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Shadow target incomplete');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const fallback = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,fallback);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  const sun = norm([-.65,.76,-.62]);
  const across = norm(cross([0,1,0],sun)), above = cross(sun,across);
  const noMaps = [];
  return function render(setPose,frame,options,stage) {
    const {source=[-1.6,2.38,-.48], power=1.2, sky=[.65,.78,.88], night=0, fog=.016,
           rain=0, wet=0, exposure=1, shadows=.82, radius=12, focus=[0,1,0]} = options;
    const {draws,state} = collectDraws(stage);
    const all = [...setPose.draws,...draws];
    const opaque = all.filter(d=>!(d.alpha<1));
    const glass = all.filter(d=>d.alpha<1);
    const matrix = [0,1,2].flatMap(i=>[across[i]/radius,above[i]/radius,-sun[i]/60]);
    let calls=0;
    function use(pass) {
      pass.use();
      gl.uniformMatrix3fv(pass.u.sunView,false,matrix);
      gl.uniform3fv(pass.u.focus,focus);
    }
    if (shadows>0) {
      use(shadow);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(0,0,1024,1024);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6,2);
      for (const d of opaque) submit(shadow.u,d);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      calls+=opaque.length;
    }
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    gl.clearColor(...sky,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    use(main);
    const u = main.u;
    setCamera(u);
    gl.uniform1f(u.stageLevel,options.layer ?? 8);
    for (const [k,v] of Object.entries({source,sky,sun})) gl.uniform3fv(u[k],v);
    for (const [k,v] of Object.entries({power,night,wet,fog,exposure,shadows})) gl.uniform1f(u[k],v);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.uniform1i(u.depthMap,0);
    for (const [i,key] of ['albedo','metalRough','normalMap'].entries()) gl.uniform1i(u[key],i+1);
    let lastMaps;
    function paint(d) {
      const maps=d.maps || noMaps;
      if (maps!==lastMaps) {
        for (let i=0;i<3;i++) {
          gl.activeTexture(gl.TEXTURE1+i);
          gl.bindTexture(gl.TEXTURE_2D,maps[i] || fallback);
        }
        gl.uniform3f(u.maps,+!!maps[0],+!!maps[1],+!!maps[2]);
        lastMaps=maps;
      }
      gl.uniform1f(u.figure,d.figure ?? 0);
      gl.uniform1f(u.alpha,d.alpha ?? 1);
      gl.uniform1f(u.gloss,d.gloss ?? 0);
      gl.uniform3fv(u.tint,d.tint || white);
      submit(u,d);
      calls++;
    }
    gl.vertexAttrib4f(4,0,0,.68,0);
    for (const d of opaque) paint(d);
    gl.enable(gl.BLEND);
    // Keep the resolved canvas opaque when copying it into the caption pass.
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (const d of glass) paint(d);
    if (rain>0) {
      streaks.use();
      setCamera(streaks.u);
      gl.uniform1f(streaks.u.time,frame/30);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.LINES,0,2*Math.round(3600*rain));
      calls++;
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(program);
    return {...state,drawCalls:calls};
  };
}
