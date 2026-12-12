import {box, line, oval} from './illustration.js';
import {clipped, panel, text} from './evidence-ui.js';

const portion = n => Number.isFinite(n) ? Math.max(0,Math.min(1,n)) : 0;

export function newspaperFront(ctx, b, q, data = {}) {
  const d = data || {};
  panel(ctx,b,q,d.masthead,body=>{
    const {x,y,w,h}=body;
    if (d.published) box(ctx,x,y+h*.18,w,h*.46,q.focus,4,q.border,q.weight);
    text(ctx,d.date,x+12,y+h*.10,w-24,q,21,true);
    text(ctx,d.headline,x+12,y+h*.40,w-24,q,50);
    const rowY = y+h*.73;
    line(ctx,[[x+w*.5,rowY],[x+w*.5,y+h]],q.rule,1);
    (d.columns || []).slice(0,2).forEach((item,i)=>
      text(ctx,item,x+w*i*.5+12,rowY+h*.13,w*.5-24,q,24));
  });
}

export function banknotePlate(ctx, b, q, data = {}) {
  if (!(b && b.w > 0 && b.h > 0)) return;
  const d = data || {};
  const {x,y,w,h}=b, inset=Math.min(w,h)*.07, compact=h<130;
  panel(ctx,b,q,undefined,()=>{
    box(ctx,x+inset,y+inset,w-2*inset,h-2*inset,q.subtle,4,q.border,q.weight);
    for (const u of [.16,.84]) {
      const r=Math.min(w,h)*.13;
      oval(ctx,x+w*u,y+h*.49,r,r,q.surface,q.border,q.weight);
      oval(ctx,x+w*u,y+h*.49,r*.72,r*.72,q.accent,q.border,q.weight);
    }
    if (compact) {
      text(ctx,d.denomination,x+w*.30,y+h*.52,w*.4,q,Math.min(48,h*.40));
      return;
    }
    text(ctx,d.issuer,x+w*.30,y+h*.22,w*.4,q,Math.min(26,h*.12),true);
    text(ctx,d.denomination,x+w*.30,y+h*.48,w*.4,q,Math.min(64,h*.24));
    line(ctx,[[x+w*.30,y+h*.66],[x+w*.73,y+h*.66]],q.border,q.weight);
    clipped(ctx,{x:x+w*.30,y:y+h*.69,w:w*.46*portion(d.signProgress ?? 1),h:h*.22},()=>
      text(ctx,d.signature,x+w*.30,y+h*.78,w*.44,q,30));
    text(ctx,d.serial,x+w*.10,y+h*.83,w*.17,q,20,true);
  });
}

export function merchantTerminal(ctx, b, q, data = {}) {
  const d = data || {};
  panel(ctx,b,q,d.title,body=>{
    const {x,y,w,h}=body, split=w*.61;
    box(ctx,x,y,split,h,d.accepted?q.focus:q.subtle,4,q.border,q.weight);
    text(ctx,d.amount,x+14,y+h*.34,split-28,q,56);
    text(ctx,d.accepted?d.confirmedLabel:d.waitingLabel,x+14,y+h*.74,split-28,q,26,true);
    for (let column=0;column<3;column++) {
      for (let row=0;row<3;row++) {
        const key=(w-split-36)/3, high=h/4;
        box(ctx,x+split+14+key*column,y+9+row*high,key-6,high-6,q.subtle,3,q.border,q.weight);
      }
    }
    box(ctx,x+split+14,y+h*.80,w-split-26,h*.16,
      d.accepted?q.accent:q.subtle,3,q.border,q.weight);
  });
}

export function imprintPress(ctx, b, q, data = {}) {
  const d = data || {};
  panel(ctx,b,q,d.title,body=>{
    const {x,y,w,h}=body, p=portion(d.stroke);
    const headY=y+h*(.08+.32*p);
    box(ctx,x,y+h*.72,w,h*.22,q.subtle,4,q.border,q.weight);
    box(ctx,x+w*.17,y+h*.58,w*.61,h*.20,q.surface,2,q.border,q.weight);
    for (const u of [.12,.88]) line(ctx,[[x+w*u,y],[x+w*u,y+h*.72]],q.border,q.hard?8:3);
    box(ctx,x+w*.22,headY,w*.56,h*.17,q.accent,3,q.border,q.weight);
    text(ctx,d.imprinted?d.mark:d.stock,x+w*.23,y+h*.68,w*.5,q,22,true);
  });
}

export function filmstripEvidence(ctx, b, q, data = {}) {
  const d = data || {};
  panel(ctx,b,q,d.title,body=>{
    const {x,y,w,h}=body, frames=(d.frames||[]).slice(0,4);
    if (!frames.length) return;
    const cell=w/frames.length;
    box(ctx,x,y,w,h,q.shadow,3,null);
    frames.forEach((frame,i)=>{
      const left=x+i*cell;
      for (const v of [.075,.90]) {
        box(ctx,left+cell*.10,y+h*v,cell*.16,h*.05,q.surface,1,null);
        box(ctx,left+cell*.73,y+h*v,cell*.16,h*.05,q.surface,1,null);
      }
      const bounds={x:left+7,y:y+h*.17,w:cell-14,h:h*.65};
      box(ctx,bounds.x,bounds.y,bounds.w,bounds.h,
        i===d.active?q.focus:q.surface,3,i===d.active?q.accent:q.border,Math.max(2,q.weight));
      const content={...bounds,h:bounds.h*.65};
      if (frame.draw) clipped(ctx,content,()=>frame.draw(ctx,content));
      text(ctx,frame.label,bounds.x+8,bounds.y+bounds.h*.81,bounds.w-16,q,24,true);
    });
  });
}

export function shippingManifest(ctx, b, q, data = {}) {
  const d = data || {};
  panel(ctx,b,q,d.title,body=>{
    const {x,y,w,h}=body, split=w*.58;
    text(ctx,d.record,x,y+h*.18,split-14,q,28,true);
    text(ctx,d.destination,x,y+h*.48,split-14,q,44);
    line(ctx,[[x,y+h*.66],[x+split-18,y+h*.66]],q.rule,Math.max(1,q.weight));
    text(ctx,d.description,x,y+h*.84,split-16,q,22);
    box(ctx,x+split,y+h*.13,w-split,h*.73,d.arrived?q.focus:q.subtle,4,q.border,q.weight);
    text(ctx,d.arrived?d.arrivedLabel:d.inTransitLabel,x+split+12,y+h*.49,w-split-24,q,30,true);
  });
}
