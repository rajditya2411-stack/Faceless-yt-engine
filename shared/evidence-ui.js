import {box, line, oval, polygon} from './illustration.js';

// Internal primitives. The public components and theme decisions live in each engine.
export function clipped(ctx,b,draw) {
  if(!(b.w>0&&b.h>0))return;
  ctx.save();
  try {ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();draw();}
  finally {ctx.restore();}
}
export function text(ctx,value,x,y,w,theme,size=28,mono=false,color=theme.ink) {
  if(value==null||w<=0)return;
  const s=String(value);
  const weight=theme.hard&&!mono?900:700;
  ctx.font=`${weight} ${size}px ${mono?theme.mono:theme.font}`;
  const fitted=Math.min(size,size*w/Math.max(1,ctx.measureText(s).width));
  ctx.font=`${weight} ${Math.max(14,fitted)}px ${mono?theme.mono:theme.font}`;
  const limit=Math.floor(s.length*w/Math.max(1,ctx.measureText(s).width));
  const content=limit<s.length?s.slice(0,Math.max(0,limit-1))+'…':s;
  ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillText(content,x,y,w);
}
export function panel(ctx,b,theme,title,draw) {
  clipped(ctx,b,()=>{
    const inset=theme.weight+2,pad=Math.min(27,b.w*.07),header=Math.min(68,b.h*.28);
    const w=b.w-2*inset-(theme.hard?8:2),h=b.h-2*inset-(theme.hard?8:2);
    if(w<=0||h<=0)return;
    const x=b.x+inset,y=b.y+inset;
    if(theme.hard)box(ctx,x+8,y+8,w,h,theme.shadow,4,null);
    else {ctx.shadowColor=theme.shadow;ctx.shadowBlur=20;ctx.shadowOffsetY=7;}
    box(ctx,x,y,w,h,theme.surface,theme.hard?4:16,theme.border,theme.weight);
    ctx.shadowColor='transparent';
    if(title){
      if(theme.hard)box(ctx,x+theme.weight/2,y+theme.weight/2,w-theme.weight,header-theme.weight/2,theme.accent,2,null);
      else box(ctx,x+pad*.40,y+header*.29,2,header*.42,theme.accent,0,null);
      line(ctx,[[x,y+header],[x+w,y+header]],theme.border,theme.weight);
      text(ctx,title,x+pad,y+header*.52,w-pad*2,theme,27,true,theme.hard?theme.onAccent:theme.ink);
    }
    const body={x:x+pad,y:y+(title?header:0)+14,w:w-2*pad,h:h-(title?header:0)-28};
    clipped(ctx,body,()=>draw(body));
  });
}
export function rows(ctx,b,theme,data=[],active=-1) {
  const visible=data.slice(0,Math.max(0,Math.min(7,Math.floor(b.h/42))));
  if(!visible.length){text(ctx,'No entries',b.x,b.y+Math.min(28,b.h/2),b.w,theme,23);return;}
  const height=b.h/visible.length;
  visible.forEach((row,i)=>{
    const y=b.y+height*i,focus=i===active;
    if(focus)box(ctx,b.x,y+3,b.w,height-6,theme.focus,5,null);
    if(i)line(ctx,[[b.x,y],[b.x+b.w,y]],theme.rule,1);
    text(ctx,row.label,b.x+12,y+height/2,b.w*.56-16,theme,25);
    text(ctx,row.value,b.x+b.w*.60,y+height/2,b.w*.40-12,theme,24,true);
    if(focus)box(ctx,b.x,y+4,4,height-8,theme.accent,0,null);
  });
}
export function strokeProgress(ctx,points,p,theme) {
  if(points.length<2||!(p>0))return;
  const distances=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
  let left=distances.reduce((a,b)=>a+b,0)*Math.min(1,p);
  const visible=[points[0]];
  for(let i=0;i<distances.length&&left>0;i++){
    const [x,y]=points[i],[u,v]=points[i+1];
    if(!distances[i])continue;
    const ratio=Math.min(1,left/distances[i]);
    visible.push([x+(u-x)*ratio,y+(v-y)*ratio]);left-=distances[i];
  }
  if(visible.length<2)return;
  ctx.save();
  if(theme.hard)line(ctx,visible,theme.shadow,theme.weight+6);
  line(ctx,visible,theme.accent,theme.hard?theme.weight:2);
  const [x,y]=visible.at(-1),[u,v]=visible.at(-2),a=Math.atan2(y-v,x-u);
  const n=Math.min(theme.hard?16:11,Math.hypot(x-u,y-v));
  const wings=[-.50,.50].map(offset=>[x-Math.cos(a+offset)*n,y-Math.sin(a+offset)*n]);
  if(theme.hard)polygon(ctx,[...wings,[x,y]],theme.accent,theme.shadow,2);
  else line(ctx,[wings[0],[x,y],wings[1]],theme.accent,2);
  ctx.restore();
}
export function timelineDots(ctx,b,theme,items,active) {
  const shown=items.slice(0,6);
  if(!shown.length){text(ctx,'No events',b.x,b.y+b.h/2,b.w,theme);return;}
  const height=b.h/shown.length;
  line(ctx,[[b.x+18,b.y+height/2],[b.x+18,b.y+b.h-height/2]],theme.rule,2);
  shown.forEach((item,i)=>{
    const y=b.y+(i+.5)*height;
    oval(ctx,b.x+18,y,i===active?8:5,i===active?8:5,i<=active?theme.accent:theme.surface,theme.border,theme.weight);
    text(ctx,item.label,b.x+42,y,b.w*.62-45,theme,25);
    text(ctx,item.value,b.x+b.w*.64,y,b.w*.36,theme,22,true);
  });
}
