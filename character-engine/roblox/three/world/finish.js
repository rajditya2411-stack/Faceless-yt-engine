// One optional full-screen pass shared by highlight bloom and depth-selective blur.
import * as T from '../node_modules/three/build/three.module.min.js';
export function createFinish(renderer,own){
  const {width,height}=renderer.domElement;
  const target=own(new T.WebGLRenderTarget(width,height,{depthTexture:new T.DepthTexture(width,height)}));
  const scene=new T.Scene(), camera=new T.Camera();
  const uniforms={};
  for(const [k,value] of Object.entries({picture:target.texture,depth:target.depthTexture,stepSize:[1/width,1/height],
    bloom:0,focusDistance:0,focusRange:1,blurRadius:0})) uniforms[k]={value};
  const material=own(new T.RawShaderMaterial({uniforms,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,
    vertexShader:'in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
    fragmentShader:`
    precision highp float;
    uniform sampler2D picture,depth;
    uniform vec2 stepSize;
    uniform float bloom,focusDistance,focusRange,blurRadius;
    in vec2 uv;out vec4 pixel;
    void main(){
      float z=.05/(1.0003-texture(depth,uv).r);
      float blur=smoothstep(0.,max(.01,focusRange),abs(z-focusDistance))*blurRadius;
      vec3 base=texture(picture,uv).rgb,soft=base,glow=vec3(0.);
      for(int i=0;i<8;i++){
        float a=float(i)*.785398;
        vec2 d=stepSize*vec2(cos(a),sin(a));
        if(blur>.05)soft+=texture(picture,uv+d*blur).rgb;
        if(bloom>0.)glow+=max(texture(picture,uv+d*5.).rgb-.72,0.);
      }
      pixel=vec4((blur>.05?soft/9.:base)+glow*(bloom/8.),1.);
    }`}));
  scene.add(new T.Mesh(own(new T.PlaneGeometry(2,2)),material));
  return {target,resolve(light){
    for(const k of ['bloom','focusDistance','focusRange','blurRadius']) uniforms[k].value=light[k];
    renderer.setRenderTarget(null);renderer.render(scene,camera);
  }};
}
