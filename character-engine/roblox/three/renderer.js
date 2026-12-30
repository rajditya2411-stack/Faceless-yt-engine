import {createFinish} from './world/finish.js';
import {surface} from './world/looks.js';
import {prepared} from './resources.js';
import * as T from './node_modules/three/build/three.module.min.js';

// Keep the authored GLSL and projection. Three owns geometry, sorting, state and render targets.
export function create(gl) {
  const renderer=new T.WebGLRenderer({context:gl,canvas:gl.canvas});
  renderer.info.autoReset=false;
  renderer.sortObjects=false;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera();
  const pool=[], resources=new Set(), materials=new Map();
  const own=x=>{resources.add(x);return x};
  const white=own(new T.DataTexture(new Uint8Array([255,255,255,255]),1,1));
  white.needsUpdate=true;
  let post,environment;
  function skyMap(){
    if(environment)return environment;
    const pixels=new Uint8Array(64*64*4);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      const pane=y>25&&y<46&&x%13<8;
      const k= Math.min(255,Math.round(42+y*2.9+(pane?90:0)));
      pixels.set([k*.93,k*.98,k,255],(64*y+x)*4);
    }
    environment=own(new T.DataTexture(pixels,64,64));
    environment.magFilter=T.LinearFilter;environment.needsUpdate=true;
    return environment;
  }
  let target, rain, frame, queue, shaders, light, compiled=false;
  const frustum=new T.Frustum(), matrix=new T.Matrix4();
  function mesh(data,surface) {
    const g=own(new T.BufferGeometry());
    const buf=new T.InterleavedBuffer(new Float32Array(data),10);
    for(const [key,n,index] of [['position',3,0],['normal',3,3],['color',3,6],['glow',1,9]])
      g.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,index));
    if(surface) g.setAttribute('surface',new T.Float32BufferAttribute(surface,4));
    g.userData.cacheKey=Promise.all([buf.array,g.attributes.surface?.array].filter(Boolean).map(async a=>{
      const hash=await crypto.subtle.digest('SHA-256',a.map(v=>v||0));
      return Array.from(new Uint8Array(hash)).join('.');
    })).then(parts=>parts.join('/'));
    g.computeBoundingSphere();
    return g;
  }
  async function texture(data,index,decode) {
    const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).join('.');
    // Keep large maps on the browser's native decode path and preserve alpha exactly.
    const pixels=await prepared('texture:'+key,async()=>{
      const image=await decode();
      const {width,height}=image;
      try {
        if(width*height>65536) return false;
        const ctx=new OffscreenCanvas(width,height).getContext('2d');
        ctx.drawImage(image,0,0);
        const rgba=ctx.getImageData(0,0,width,height).data;
        if(rgba.some((x,i)=>i%4===3 && x!==255)) return false;
        return {width,height,rgba:[...rgba]};
      } finally {image.close()}
    });
    const t=own(pixels?new T.DataTexture(new Uint8Array(pixels.rgba),pixels.width,pixels.height):
      new T.Texture(await decode()));
    t.userData.index=key+':'+index;
    t.generateMipmaps=true;
    t.magFilter=T.LinearFilter;
    t.minFilter=T.NearestMipmapLinearFilter;
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.flipY=false;
    t.needsUpdate=true;
    return t;
  }
  function material(key,vs,fs,values,transparent=false) {
    if(!materials.has(key)){
      const m=own(new T.RawShaderMaterial({vertexShader:vs,fragmentShader:fs,glslVersion:T.GLSL3,
        transparent,depthWrite:!transparent,polygonOffset:key==='depth',polygonOffsetFactor:1.6,
        polygonOffsetUnits:2,uniforms:{}}));
      m.defaultAttributeValues.surface=[0,0,.68,0];
      materials.set(key,m);
    }
    const m=materials.get(key);
    for(const [name,value] of Object.entries(values)){
      (m.uniforms[name]??={}).value=value;
    }
    return m;
  }
  // Rigid instances share all surface attributes. Keep transparent submissions ordered.
  function batches(draws){
    const byGeometry=new Map(), result=[];
    for(const d of draws){
      if(d.alpha<1 || d.maps){result.push(d);continue}
      const key=[d.geometry.id,d.finish,d.figure,d.gloss,...(d.tint||[])].join('/');
      const first=byGeometry.get(key);
      if(first) (first.instances??=[first.original]).push(d);
      else {
        const entry={...d,original:d};
        byGeometry.set(key,entry);
        result.push(entry);
      }
    }
    return result;
  }
  const instanced=vs=>vs.replace('uniform mat3 basis','in mat4 instanceMatrix;\n#define basis mat3(instanceMatrix)\n#define offset instanceMatrix[3].xyz\nuniform mat3 unusedBasis')
    .replace('uniform vec3 offset, focus;', 'uniform vec3 focus;')
    .replace('forward, offset;', 'forward;');
  let shadowKey;
  function finish(view,vertex,fragment){
    renderer.info.reset();
    camera.fov=360*Math.atan(1/view.lens[1])/Math.PI;
    camera.aspect=9/16; camera.near=.04998; camera.far=167;
    camera.position.fromArray(view.eye);
    camera.up.fromArray(view.up);
    camera.lookAt(camera.position.clone().add(new T.Vector3(...view.forward)));
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const street=!!shaders;
    if(street && !target){
      const depthTexture=new T.DepthTexture(1024,1024);
      depthTexture.compareFunction=T.LessEqualCompare;
      depthTexture.minFilter=depthTexture.magFilter=T.LinearFilter;
      target=own(new T.WebGLRenderTarget(1024,1024,{depthTexture}));
      // Initialise the depth comparison texture even when the opening shot
      // disables shadow draws. The lit program still binds a shadow sampler.
      renderer.initRenderTarget(target);
    }
    const common={...view,...light,fogColor:light.sky,depthMap:target?.depthTexture};
    if(light.cinema){
      common.environmentMap=skyMap();
      common.canvasSize=[gl.canvas.width,gl.canvas.height];
    }
    if(rain) rain.visible=false;
    for(const obj of pool) obj.visible=false;
    let count=0;
    for(const d of batches(queue)){
      const maps=d.maps||[], alpha=d.alpha??1;
      const values={...common,basis:d.basis,offset:d.offset,figure:d.figure??0,alpha,
        gloss:d.gloss??0,tint:d.tint||[1,1,1],maps:[0,1,2].map(i=>+!!maps[i]),
        albedo:maps[0]||white,metalRough:maps[1]||white,normalMap:maps[2]||white,
        occlusionMap:maps[3]||white,occlusionStrength:maps[3]?(d.aoStrength??1):0};
      if(light.cinema) values.finishData=d.finish?surface(d.finish):[0,0,0,0];
      const n=d.instances?.length||0;
      const vs=shaders?.vertex||vertex;
      const key=[count,!!n,street,alpha<1,!!light.cinema].join('/');
      const mat=material('lit'+key,n?instanced(vs):vs,shaders?.fragment||fragment,values,alpha<1);
      let obj=pool[count];
      if(!obj || (obj.instanceMatrix?.count||0)!==n){
        if(obj){scene.remove(obj);obj.dispose?.()}
        obj=pool[count]=n?new T.InstancedMesh(d.geometry,mat,n):new T.Mesh(d.geometry,mat);
        obj.matrixAutoUpdate=false; obj.frustumCulled=false;
        scene.add(obj);
      }
      obj.geometry=d.geometry; obj.material=mat; obj.visible=true;
      if(n){
        d.instances.forEach((v,i)=>obj.setMatrixAt(i,matrix.setFromMatrix3(new T.Matrix3().fromArray(v.basis)).setPosition(...v.offset)));
        obj.instanceMatrix.needsUpdate=true;
        obj.computeBoundingSphere();
      }else obj.matrix.setFromMatrix3(new T.Matrix3().fromArray(d.basis)).setPosition(...d.offset);
      obj.matrixWorldNeedsUpdate=true;
      obj.userData.lit=mat;
      if(street && alpha===1){
        obj.material=material('depth'+key,(n?instanced(shaders.transform):shaders.transform)+
          'void main(){gl_Position=vec4(sunView*(basis*position+offset-focus),1.);}',
          'precision highp float; out vec4 pixel; void main(){pixel=vec4(1.);}',values);
      }else if(street) obj.visible=false;
      count++;
    }
    // Replacing an instance buffer appends the mesh. Restore authored ordering
    // so equal-depth seams are independent of which frame was visited last.
    if(pool.some((o,i)=>scene.children[i]!==o)){
      scene.children.splice(0,scene.children.length,...pool,...(rain?[rain]:[]));
    }
    const nextShadow=street && light.shadows>0 && JSON.stringify([light.sunView,light.focus,
      queue.filter(d=>!(d.alpha<1)).map(d=>[d.geometry.id,d.basis,d.offset])]);
    if(nextShadow && nextShadow!==shadowKey){
      renderer.setRenderTarget(target);
      if(!compiled) renderer.compile(scene,camera);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      shadowKey=nextShadow;
    }
    for(let i=0;i<count;i++){
      const o=pool[i];
      o.material=o.userData.lit;
      o.updateMatrixWorld(true);
      o.visible=frustum.intersectsObject(o);
    }
    if(light.rain>0){
      const mat=material('rain',shaders.rainVertex,
        'precision highp float;out vec4 pixel;void main(){pixel=vec4(.78,.9,1.,.36);}',
        {...view,time:frame/30},true);
      if(!rain){
        const g=own(new T.BufferGeometry());
        g.setAttribute('position',new T.BufferAttribute(new Float32Array(7200*3),3));
        rain=new T.LineSegments(g,mat); rain.frustumCulled=false; scene.add(rain);
      }
      rain.geometry.setDrawRange(0,2*Math.round(3600*light.rain)); rain.visible=true;
    }
    renderer.setClearColor(new T.Color().setRGB(...light.sky,T.SRGBColorSpace),1);
    if(!compiled) renderer.compile(scene,camera);
    compiled=true;
    const effects=light.cinema && light.stageLevel>=8 && (light.bloom>0||light.blurRadius>0);
    if(effects){
      post??=createFinish(renderer,own);
      renderer.setRenderTarget(post.target);
    }
    renderer.render(scene,camera);
    if(effects)post.resolve(light);
    window.renderStats={...renderer.info.render,...renderer.info.memory};
  }
  window.addEventListener('pagehide',()=>{
    for(const item of resources){item.image?.close?.();item.dispose()}
    renderer.dispose();
  },{once:true});
  function snapshot(view){
    const draws=queue.map(d=>({...d,basis:[...d.basis],offset:[...d.offset],tint:d.tint&&[...d.tint]}));
    const values=structuredClone(light), programs=shaders, n=frame;
    return {
      key:Promise.all(draws.map(async d=>[await d.geometry.userData.cacheKey,d.basis,d.offset,d.figure,d.tint,d.gloss,d.alpha,d.finish,
        d.aoStrength,d.maps?.map(m=>m?.userData.index)])).then(keys=>[view,values,keys]),
      restore(){queue=draws;light=values;shaders=programs;frame=n}
    };
  }
  return {prepared,snapshot,mesh,texture,finish,begin(n){frame=n;queue=[];shaders=null},
    light(values){light=values},enqueue(d){queue.push(d)},
    street(draws,values,programs){queue=draws;light=values;shaders=programs}};
}


