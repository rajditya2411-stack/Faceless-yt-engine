// Optional shot resources. Load only the chosen stable LOD for the entire cut.
export function shotLibrary(dispose) {
  const cache=new Map();
  return {
    async enter(assets) {
      const wanted=new Map();
      for(const {id,distance,levels} of assets){
        const level=levels.find(l=>distance<=l.until) || levels.at(-1);
        if(!level || wanted.has(id)) throw Error('Missing LOD or duplicate shot asset: '+id);
        wanted.set(id,level);
      }
      for(const [id,entry] of cache){
        if(wanted.get(id)?.key!==entry.key){
          dispose(entry.asset);
          cache.delete(id);
        }
      }
      for(const [id,level] of wanted){
        if(!cache.has(id)) cache.set(id,{key:level.key,asset:await level.load()});
      }
      return Object.fromEntries([...cache].map(([id,e])=>[id,e.asset]));
    }
  };
}

// A single immutable atlas for clamp-to-edge props. Repeating Sculta maps stay separate.
export function atlas(images,size=256) {
  const columns=Math.ceil(Math.sqrt(images.length));
  const canvas=new OffscreenCanvas(columns*size,columns*size);
  const ctx=canvas.getContext('2d');
  const uv=images.map((image,i)=>{
    const x=(i%columns)*size,y=Math.floor(i/columns)*size;
    ctx.drawImage(image,x,y,size,size);
    return [(x+1)/canvas.width,(y+1)/canvas.height,(size-2)/canvas.width,(size-2)/canvas.height];
  });
  return {bitmap:canvas.transferToImageBitmap(),uv};
}

// Persist only plain derived data. Failed reads/writes never replace authoritative assets.
export async function prepared(key, build) {
  if(!window.readPrepared) return build();
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  const id=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
  const saved=await window.readPrepared(id);
  if(saved!==null){
    window.assetHits=(window.assetHits||0)+1;
    const binary=Uint8Array.from(atob(saved),c=>c.charCodeAt(0));
    const stream=new Blob([binary]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).json();
  }
  const result=await build();
  const stream=new Blob([JSON.stringify(result)]).stream().pipeThrough(new CompressionStream('gzip'));
  const compressed=new Uint8Array(await new Response(stream).arrayBuffer());
  let binary='';
  for(let i=0;i<compressed.length;i+=8192) binary+=String.fromCharCode(...compressed.subarray(i,i+8192));
  await window.savePrepared(id,btoa(binary));
  return result;
}
