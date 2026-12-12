import {PAL,FONT,INK_W} from './draw.js';
import {box,oval} from '../../shared/illustration.js';
import {edgeAnchor,routeConnector,anchoredMatchCut} from '../../shared/evidence.js';
import {clipped,panel,rows,text,strokeProgress,timelineDots} from '../../shared/evidence-ui.js';
import * as Props from '../../shared/evidence-props.js';
import * as Motion from '../../shared/evidence-choreography.js';

const theme=()=>({
  surface:PAL.bgCard,focus:PAL.mode==='dark'?PAL.bgWarm:PAL.bg,
  border:PAL.ink,rule:PAL.ink,ink:PAL.ink,accent:PAL.primary,onAccent:PAL.cardText,
  shadow:'#090b10',font:FONT.display,mono:FONT.mono,weight:INK_W,hard:true,
});
const propTheme=()=>({...theme(),subtle:PAL.bgWarm});

export function routedEvidenceChain(ctx,nodes,links,options) {
  return Motion.routedEvidenceChain(ctx,nodes,links,theme(),options);
}
export function trackedArtifactTransfer(ctx,from,to,p,draw,options) {
  return Motion.trackedArtifactTransfer(ctx,from,to,p,draw,options);
}
export function sharedAxisCut(ctx,b,p,drawFrom,drawTo,options) {
  Motion.sharedAxisCut(ctx,b,p,drawFrom,drawTo,theme(),options);
}
export function evidenceShutter(ctx,b,p,drawFrom,drawTo,options) {
  Motion.evidenceShutter(ctx,b,p,drawFrom,drawTo,theme(),options);
}
export function newspaperFront(ctx,b,data) { Props.newspaperFront(ctx,b,propTheme(),data); }
export function banknotePlate(ctx,b,data) { Props.banknotePlate(ctx,b,propTheme(),data); }
export function merchantTerminal(ctx,b,data) { Props.merchantTerminal(ctx,b,propTheme(),data); }
export function imprintPress(ctx,b,data) { Props.imprintPress(ctx,b,propTheme(),data); }
export function filmstripEvidence(ctx,b,data) { Props.filmstripEvidence(ctx,b,propTheme(),data); }
export function shippingManifest(ctx,b,data) { Props.shippingManifest(ctx,b,propTheme(),data); }

export function inkedSignalConnector(ctx,from,to,p=1,options={}) {
  const points=routeConnector(edgeAnchor(from,[to.x+to.w/2,to.y+to.h/2]),
    edgeAnchor(to,[from.x+from.w/2,from.y+from.h/2]),
    [{...from,clearance:0},{...to,clearance:0},...(options.obstacles||[])],options.clearance,options.bounds);
  strokeProgress(ctx,points,p,theme());
  return points;
}
export function controlledStickerEntrance(ctx,b,p,draw) {
  const u=Math.min(1,Math.max(0,p||0));
  if(u<=0)return;
  clipped(ctx,b,()=>{
    const s=.88+.12*u+.035*Math.sin(Math.PI*u)*u;
    const moving={x:b.x+b.w*(1-s)/2,y:b.y+b.h*(1-s)/2+(1-u)*16,w:b.w*s,h:b.h*s};
    ctx.globalAlpha*=Math.min(1,u*2);
    draw(ctx,moving,u);
  });
}
export function layeredPanelHandoff(ctx,from,to,p,draw,anchor=[.5,.5]) {
  const b=anchoredMatchCut(from,to,p,anchor);
  draw(ctx,b,p);
  return b;
}
export function statefulDeviceScreen(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const side=body.w*.27;
    box(ctx,body.x,body.y,side,body.h,PAL.tagBg===q.surface?q.shadow:PAL.tagBg,4,null);
    for(const [i,tab] of (d.tabs||[]).slice(0,5).entries()){
      const h=Math.min(53,body.h/5),y=body.y+i*h;
      if(i===d.tab)box(ctx,body.x+4,y+4,side-8,h-8,q.accent,2,null);
      text(ctx,tab,body.x+12,y+h/2,side-24,q,22,true,i===d.tab?q.onAccent:PAL.tagInk);
    }
    rows(ctx,{...body,x:body.x+side+14,w:body.w-side-14},q,d.rows||[],d.active??-1);
  });
}
export function arcadeLightGrid(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const columns=4,items=(d.cells||[]).slice(0,16),height=body.h/Math.max(1,Math.ceil(items.length/columns));
    if(!items.length)text(ctx,'No cells',body.x,body.y+body.h/2,body.w,q);
    items.forEach((cell,i)=>{
      const w=body.w/columns,x=body.x+w*(i%columns),y=body.y+height*Math.floor(i/columns);
      const selected=d.active===i;
      box(ctx,x+3,y+3,w-10,height-10,selected?q.accent:q.surface,3,q.border,q.weight);
      text(ctx,selected?`▸ ${cell}`:cell,x+13,y+height/2,w-32,q,28,true,selected?q.onAccent:q.ink);
    });
  });
}
export function physicalControlPanel(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const r=Math.min(body.h*.34,body.w*.12),x=body.x+body.w*.24,y=body.y+body.h*.50;
    oval(ctx,x,y+8,r,r,q.shadow);
    oval(ctx,x,y+(d.pressed?5:0),r,r,d.pressed?PAL.secondary:q.accent,q.border,q.weight);
    text(ctx,d.state,body.x+body.w*.43,y,body.w*.55,q,38,true);
  });
}
export function incidentStatusBoard(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>rows(ctx,body,q,d.rows||[],d.active??-1));
}
export function dispatchRouteConsole(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const size={...body,w:body.w*.33,h:body.h*.42};
    const from={...size,x:body.x+4,y:body.y+5},to={...size,x:body.x+body.w-size.w-4,y:body.y+body.h-size.h-5};
    inkedSignalConnector(ctx,from,to,d.progress??1,{bounds:body,clearance:10});
    for(const [rect,value] of [[from,d.from],[to,d.to]]){
      box(ctx,rect.x,rect.y,rect.w,rect.h,q.surface,3,q.border,q.weight);
      text(ctx,value,rect.x+12,rect.y+rect.h/2,rect.w-24,q,23,true);
    }
  });
}
export function broadcastScoreboard(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>timelineDots(ctx,body,q,d.items||[],d.active??-1));
}
