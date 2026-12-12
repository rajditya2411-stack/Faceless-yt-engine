import {PAL,FONT} from './draw.js';
import {box,line,oval} from '../../shared/illustration.js';
import {edgeAnchor,routeConnector,anchoredMatchCut,mapMarkersKit} from '../../shared/evidence.js';
import {clipped,panel,rows,text,strokeProgress,timelineDots} from '../../shared/evidence-ui.js';
import * as Props from '../../shared/evidence-props.js';
import * as Motion from '../../shared/evidence-choreography.js';

const theme=()=>({
  surface:PAL.bgCard,subtle:PAL.surfaceSubtle,focus:PAL.tint,border:PAL.border,rule:PAL.gridLine,
  ink:PAL.ink,accent:PAL.bar1,shadow:'rgba(0,0,0,.23)',font:FONT.display,mono:FONT.mono,weight:1,
});

const propTheme=()=>({...theme(),subtle:PAL.surfaceSubtle || PAL.bgWarm});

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

export function swissHairlineConnector(ctx,from,to,p=1,options={}) {
  const points=routeConnector(edgeAnchor(from,[to.x+to.w/2,to.y+to.h/2]),
    edgeAnchor(to,[from.x+from.w/2,from.y+from.h/2]),
    [{...from,clearance:0},{...to,clearance:0},...(options.obstacles||[])],options.clearance,options.bounds);
  strokeProgress(ctx,points,p,theme());
  return points;
}
export function maskedEditorialReveal(ctx,b,p,draw) {
  const u=Math.min(1,Math.max(0,p||0));
  if(u<=0)return;
  clipped(ctx,{...b,h:b.h*u},()=>draw(ctx,b,u));
}
export function alignedEvidenceHandoff(ctx,from,to,p,draw,anchor=[.5,.5]) {
  const b=anchoredMatchCut(from,to,p,anchor);
  draw(ctx,b,p);
  return b;
}
export function annotatedMacroPlate(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const prop={...body,w:body.w*.63};
    if(d.draw)clipped(ctx,prop,()=>d.draw(ctx,prop));
    const notes=(d.notes||[]).slice(0,3);
    notes.forEach((note,i)=>{
      const y=body.y+body.h*(i+1)/(notes.length+1);
      const x=body.x+body.w*.67;
      line(ctx,[[prop.x+prop.w*.72,y],[x-11,y]],q.accent,2);
      oval(ctx,prop.x+prop.w*.72,y,4,4,q.accent);
      text(ctx,note,x,y,body.w*.33,q,24,true);
    });
  });
}
export function evidenceComparison(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    const columns=(d.columns||[]).slice(0,2);
    line(ctx,[[body.x+body.w/2,body.y],[body.x+body.w/2,body.y+body.h]],q.border,1);
    columns.forEach((col,i)=>{
      const x=body.x+body.w*i/2+12,w=body.w/2-24;
      text(ctx,col.label,x,body.y+25,w,q,22,true);
      text(ctx,col.value,x,body.y+body.h*.45,w,q,52);
      text(ctx,col.note,x,body.y+body.h*.81,w,q,22);
    });
  });
}
export function focusedEventTimeline(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>timelineDots(ctx,body,q,d.items||[],d.active??-1));
}
export function processHandoffDiagram(ctx,b,d={}) {
  const q=theme();
  clipped(ctx,b,()=>{
    const w=b.w*.32,h=b.h*.47,y=b.y+b.h*.29;
    const left={x:b.x+8,y,w,h},right={x:b.x+b.w-w-8,y,w,h};
    text(ctx,d.title,b.x+12,b.y+b.h*.14,b.w-24,q,32);
    swissHairlineConnector(ctx,left,right,d.progress??1,{bounds:b});
    for(const [rect,label,value] of [[left,d.from,d.sourceState],[right,d.to,d.targetState]]){
      panel(ctx,rect,q,label,body=>text(ctx,value,body.x,body.y+body.h/2,body.w,q,27));
    }
  });
}
export function routeBoundaryComparison(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>{
    box(ctx,body.x,body.y,body.w,body.h,q.subtle,6,null);
    for(let i=1;i<6;i++)line(ctx,[[body.x,body.y+body.h*i/6],[body.x+body.w,body.y+body.h*i/6]],q.rule,1);
    if(d.route?.length>1)strokeProgress(ctx,d.route.map(([x,y])=>[body.x+x*body.w,body.y+y*body.h]),d.progress??1,q);
    mapMarkersKit(ctx,body,q,d);
  });
}
export function changingEvidenceLedger(ctx,b,d={}) {
  const q=theme();
  panel(ctx,b,q,d.title,body=>rows(ctx,body,q,d.rows||[],d.active??-1));
}
