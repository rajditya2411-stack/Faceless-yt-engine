import {box, line, oval, polygon} from './illustration.js';
import {rgba} from './stage-details.js';

// Shared geometry uses logical 1080px scene coordinates; callers provide active palette tokens.
function surface(ctx, b, p, radius = 8) {
  box(ctx, b.x, b.y, b.w, b.h, p.surface, radius, p.border, p.weight);
}
function label(ctx, text, b, p, size = 30) {
  if (!text || b.w <= 0 || b.h <= 0) return;
  ctx.fillStyle = p.ink;
  ctx.font = `700 ${Math.min(size, b.h)}px ${p.font}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text), b.x, b.y + b.h/2, b.w);
}
function crop(ctx, b, fn) {
  if (!(b.w > 0 && b.h > 0)) return;
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(b.x,b.y,b.w,b.h); ctx.clip();
    fn();
  } finally {ctx.restore();}
}

export function documentStampKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    surface(ctx,b,p);
    const {x,y,w,h}=b;
    label(ctx,d.title,{x:x+w*.08,y:y+h*.08,w:w*.84,h:h*.17},p,42);
    box(ctx,x+w*.035,y+h*.086,Math.max(2,p.weight),h*.17,p.accent,0,null);
    line(ctx,[[x+w*.08,y+h*.272],[x+w*.92,y+h*.272]],p.border,p.weight);
    for (let i=0;i<Math.min(4,(d.rows||[]).length);i++){
      const yy=y+h*(.32+i*.11);
      label(ctx,d.rows[i],{x:x+w*.08,y:yy,w:w*.84,h:h*.09},p,25);
      line(ctx,[[x+w*.08,yy+h*.10],[x+w*.92,yy+h*.10]],p.border,1);
    }
    if (d.stamp) {
      const stamp={x:x+w*.56,y:y+h*.80,w:w*.36,h:h*.14};
      box(ctx,stamp.x,stamp.y,stamp.w,stamp.h,p.surface,2,p.accent,p.weight+1);
      label(ctx,d.stamp,{...stamp,x:stamp.x+w*.025,w:stamp.w-w*.05},p,26);
    }
  });
}
export function ticketPassKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    surface(ctx,b,p,12);
    const {x,y,w,h}=b;
    box(ctx,x,y,w*.70,h*.24,p.subtle,0,null);
    box(ctx,x+w*.03,y+h*.055,Math.max(2,p.weight),h*.12,p.accent,0,null);
    line(ctx,[[x+w*.055,y+h*.64],[x+w*.62,y+h*.64]],p.border,1);
    label(ctx,d.title,{x:x+w*.055,y:y+h*.025,w:w*.61,h:h*.19},p,35);
    label(ctx,d.route,{x:x+w*.055,y:y+h*.34,w:w*.60,h:h*.25},p,62);
    label(ctx,d.detail,{x:x+w*.055,y:y+h*.70,w:w*.60,h:h*.18},p,24);
    for(let i=.10;i<.96;i+=.08) line(ctx,[[x+w*.70,y+h*i],[x+w*.70,y+h*(i+.035)]],p.border,2);
    for(let i=0;i<14;i++) box(ctx,x+w*(.75+i*.015),y+h*.29,w*(i%3===0?.009:.005),h*.38,p.ink,0,null);
    label(ctx,d.code,{x:x+w*.75,y:y+h*.75,w:w*.20,h:h*.15},p,24);
  });
}
export function paymentArtifact(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    const {x,y,w,h}=b;
    surface(ctx,b,p);
    label(ctx,d.title,{x:x+w*.06,y:y+h*.07,w:w*.87,h:h*.16},p,34);
    box(ctx,x+w*.03,y+h*.08,Math.max(2,p.weight),h*.13,p.accent,0,null);
    box(ctx,x+w*.055,y+h*.29,w*.89,h*.34,p.subtle,4,null);
    label(ctx,d.amount??d.reference,{x:x+w*.06,y:y+h*.31,w:w*.87,h:h*.31},p,58);
    for(let i=0;i<20;i++)line(ctx,[[x+w*(.06+i*.044),y+h*.69],[x+w*(.085+i*.044),y+h*.69]],p.border,2);
    if(d.amount)label(ctx,d.reference,{x:x+w*.06,y:y+h*.76,w:w*.48,h:h*.17},p,24);
    if(d.status){
      box(ctx,x+w*.58,y+h*.75,w*.36,h*.18,p.subtle,4,p.accent,p.weight);
      label(ctx,d.status,{x:x+w*.605,y:y+h*.75,w:w*.30,h:h*.18},p,24);
    }
  });
}
export function crtControlKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    surface(ctx,b,p,18);
    const {x,y,w,h}=b;
    const screen={x:x+w*.06,y:y+h*.12,w:w*.72,h:h*.74};
    box(ctx,screen.x,screen.y,screen.w,screen.h,p.subtle,10,p.border,p.weight);
    crop(ctx,screen,()=>{
      for(let i=1;i<10;i++)line(ctx,[[screen.x,screen.y+screen.h*i/10],[screen.x+screen.w,screen.y+screen.h*i/10]],p.border,1);
      label(ctx,d.display,{x:screen.x+w*.035,y:screen.y+h*.14,w:screen.w-w*.07,h:h*.42},p,52);
    });
    for(let i=0;i<2;i++)oval(ctx,x+w*.88,y+h*(.31+i*.29),w*.045,h*.068,i===0&&d.active?p.accent:p.surface,p.border,p.weight);
    for(const u of [.72,.77,.82]) line(ctx,[[x+w*.83,y+h*u],[x+w*.93,y+h*u]],p.border,p.weight);
  });
}
export function parcelCargoKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    const {x,y,w,h}=b;
    polygon(ctx,[[x,y+h*.25],[x+w*.66,y+h*.25],[x+w*.98,y+h*.04],[x+w*.32,y+h*.04]],p.subtle,p.border,p.weight);
    polygon(ctx,[[x+w*.66,y+h*.25],[x+w*.98,y+h*.04],[x+w*.98,y+h*.74],[x+w*.66,y+h*.95]],p.subtle,p.border,p.weight);
    surface(ctx,{x,y:y+h*.25,w:w*.66,h:h*.70},p,0);
    line(ctx,[[x+w*.32,y+h*.25],[x+w*.64,y+h*.04]],p.accent,p.weight*2);
    line(ctx,[[x+w*.33,y+h*.27],[x+w*.33,y+h*.90]],p.border,Math.max(1,p.weight*.6));
    box(ctx,x+w*.04,y+h*.39,w*.57,h*.34,p.surface,3,p.border,Math.max(1,p.weight*.6));
    label(ctx,d.label,{x:x+w*.06,y:y+h*.42,w:w*.52,h:h*.28},p,40);
  });
}
export function mapMarkersKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    for (const border of d.borders||[]) {
      if(border.length>1)line(ctx,border.map(([x,y])=>[b.x+x*b.w,b.y+y*b.h]),p.border,p.weight+1);
    }
    for(const {x,y,name,active} of d.markers||[]) {
      const px=b.x+x*b.w,py=b.y+y*b.h;
      if(active)oval(ctx,px,py,15,15,rgba(p.accent,.18),p.accent,1);
      oval(ctx,px,py,active?9:6,active?9:6,active?p.accent:p.surface,p.border,p.weight);
      if(name){
        ctx.font=`700 25px ${p.font}`;
        const w=Math.min(Math.max(0,b.x+b.w-px-27),ctx.measureText(name).width+16);
        if(w>18){
          const y=Math.max(b.y+1,py-39);
          box(ctx,px+11,y,w,31,p.surface,4,null);
          label(ctx,name,{x:px+19,y,w:w-16,h:31},p,25);
        }
      }
    }
  });
}
export function vehicleSilhouette(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    const {x,y,w,h}=b;
    if(d.kind==='aircraft'){
      polygon(ctx,[[x+w*.04,y+h*.48],[x+w*.34,y+h*.48],[x+w*.18,y+h*.10],[x+w*.30,y+h*.10],[x+w*.59,y+h*.48],[x+w*.90,y+h*.48],[x+w*.97,y+h*.57],[x+w*.63,y+h*.61],[x+w*.37,y+h*.91],[x+w*.25,y+h*.91],[x+w*.39,y+h*.61],[x+w*.04,y+h*.61]],p.surface,p.accent,p.weight+1);
      line(ctx,[[x+w*.14,y+h*.54],[x+w*.87,y+h*.54]],p.border,Math.max(1,p.weight*.7));
      for(const u of [.57,.63,.69,.75,.81])oval(ctx,x+w*u,y+h*.52,Math.max(2,h*.014),Math.max(2,h*.014),p.ink);
    } else {
      const cabin=d.kind==='van'?.14:.31;
      polygon(ctx,[[x+w*.05,y+h*.72],[x+w*.05,y+h*.45],[x+w*cabin,y+h*.15],[x+w*.62,y+h*.15],[x+w*.78,y+h*.46],[x+w*.94,y+h*.49],[x+w*.94,y+h*.72]],p.surface,p.border,p.weight);
      line(ctx,[[x+w*(cabin+.09),y+h*.24],[x+w*.58,y+h*.24],[x+w*.70,y+h*.43]],p.accent,p.weight+2);
      line(ctx,[[x+w*.09,y+h*.53],[x+w*.91,y+h*.53]],p.border,Math.max(1,p.weight*.7));
      for(const u of [.24,.77])oval(ctx,x+w*u,y+h*.75,h*.13,h*.13,p.ink,p.surface,p.weight);
    }
  });
}
export function venueStageKit(ctx,b,p,data={}) {
  const d = data || {};
  crop(ctx,b,()=>{
    surface(ctx,b,p,0);
    const {x,y,w,h}=b;
    const airport=d.kind==='airport',arena=d.kind==='arena';
    const structure=rgba(p.ink,.20), glazing=rgba(p.ink,.075);
    for(let i=0;i<7;i++){
      const left=x+w*(.02+i*.145);
      box(ctx,left,y+h*.21,w*.12,h*(arena?.26:(i%2?.32:.45)),glazing,0,null);
      if(airport)line(ctx,[[left+w*.06,y+h*.21],[left+w*.06,y+h*.69]],structure,2);
    }
    if(airport)line(ctx,[[x,y+h*.63],[x+w,y+h*.63]],structure,p.weight+1);
    for(const u of [.20,.50,.80])oval(ctx,x+w*u,y+h*.65,Math.max(2,h*.012),Math.max(2,h*.012),p.accent);
    if(arena)for(let i=0;i<4;i++)line(ctx,[[x,y+h*(.40+i*.055)],[x+w,y+h*(.40+i*.055)]],structure,2);
    if(!arena&&!airport)for(const u of [.19,.81])polygon(ctx,[[x+w*u,y+h*.06],[x+w*(u+.10),y+h*.71],[x+w*(u-.10),y+h*.71]],glazing,null);
    polygon(ctx,[[x+w*.28,y+h*.67],[x+w*.72,y+h*.67],[x+w*.91,y+h*.94],[x+w*.09,y+h*.94]],glazing,structure,p.weight);
    if(airport)for(const u of [.73,.81,.89])line(ctx,[[x+w*.5,y+h*u],[x+w*.5,y+h*(u+.035)]],structure,p.weight+2);
    label(ctx,d.title,{x:x+w*.07,y:y+h*.06,w:w*.86,h:h*.13},p,37);
  });
}

const pt = v => Array.isArray(v) ? v : [v?.x ?? NaN, v?.y ?? NaN];

export function edgeAnchor(b, toward) {
  const [tx, ty] = pt(toward);
  const hw = Math.max(1e-6, (b?.w || 0) / 2), hh = Math.max(1e-6, (b?.h || 0) / 2);
  const cx = (b?.x || 0) + hw, cy = (b?.y || 0) + hh;
  const dx = tx - cx, dy = ty - cy;
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || (!dx && !dy)) return [cx + hw, cy];
  const scale = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
  return [cx + dx * scale, cy + dy * scale];
}

// Orthogonal visibility graph. Candidate rows/columns sit outside expanded obstacles.
export function routeConnector(start,end,obstacles=[],clearance=16,bounds={x:60,y:288,w:890,h:1208}) {
  const s = pt(start), e = pt(end);
  if (!Number.isFinite(s[0]) || !Number.isFinite(s[1]) || !Number.isFinite(e[0]) || !Number.isFinite(e[1])) return [];
  if (!(bounds && bounds.w > 0 && bounds.h > 0)) return [];
  const blocks=obstacles.map(b=>{
    const pad=b.clearance??clearance;
    return {l:b.x-pad,r:b.x+b.w+pad,t:b.y-pad,b:b.y+b.h+pad};
  });
  const inside=([x,y])=>x>=bounds.x&&x<=bounds.x+bounds.w&&y>=bounds.y&&y<=bounds.y+bounds.h
    && !blocks.some(b=>x>b.l&&x<b.r&&y>b.t&&y<b.b);
  if(!inside(s)||!inside(e))return [];
  const xs=[...new Set([s[0],e[0],...blocks.flatMap(b=>[b.l,b.r])])];
  const ys=[...new Set([s[1],e[1],...blocks.flatMap(b=>[b.t,b.b])])];
  const nodes=xs.flatMap(x=>ys.map(y=>[x,y])).filter(inside);
  const begin=nodes.findIndex(([x,y])=>x===s[0]&&y===s[1]);
  const finish=nodes.findIndex(([x,y])=>x===e[0]&&y===e[1]);
  const cost=Array(nodes.length).fill(Infinity),prev=Array(nodes.length).fill(-1),seen=new Set();
  cost[begin]=0;
  for(let pass=0;pass<nodes.length;pass++){
    let next=-1;
    for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&cost[i]<(cost[next]??Infinity))next=i;
    if(next<0||next===finish)break;
    seen.add(next);
    const [x,y]=nodes[next];
    nodes.forEach(([u,v],i)=>{
      if(i===next||(x!==u&&y!==v))return;
      const blocked=blocks.some(b=>x===u
        ? x>b.l&&x<b.r&&Math.max(y,v)>b.t&&Math.min(y,v)<b.b
        : y>b.t&&y<b.b&&Math.max(x,u)>b.l&&Math.min(x,u)<b.r);
      const distance=cost[next]+Math.abs(x-u)+Math.abs(y-v);
      if(!blocked&&distance<cost[i]){cost[i]=distance;prev[i]=next;}
    });
  }
  if(!Number.isFinite(cost[finish]))return [];
  const path=[];
  for(let i=finish;i!==-1;i=prev[i])path.unshift(nodes[i]);
  return path.filter(([x,y],i)=>!i||i===path.length-1||
    !(x===path[i-1][0]&&x===path[i+1][0]||y===path[i-1][1]&&y===path[i+1][1]));
}
export function cueReveal(t,at,duration=.35) {
  if(!Number.isFinite(t)||!Number.isFinite(at))return 0;
  if(!(duration>0))return t>=at?1:0;
  const u=Math.max(0,Math.min(1,(t-at)/duration));
  return u*u*(3-2*u);
}
export function anchoredMatchCut(from,to,p,anchor=[.5,.5]) {
  const u=Math.max(0,Math.min(1,p||0));
  const mix=(a,b)=>a+(b-a)*u;
  const w=mix(from.w,to.w),h=mix(from.h,to.h);
  const x=mix(from.x+from.w*anchor[0],to.x+to.w*anchor[0])-w*anchor[0];
  const y=mix(from.y+from.h*anchor[1],to.y+to.h*anchor[1])-h*anchor[1];
  return {x,y,w,h};
}
