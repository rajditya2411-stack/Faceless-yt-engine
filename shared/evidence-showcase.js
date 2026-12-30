import {ticketPassKit, venueStageKit, vehicleSilhouette, paymentArtifact, cueReveal} from './evidence.js';
import {box} from './illustration.js';
import {text} from './evidence-ui.js';

// Story-only fixture. Both stories import their own production APIs and timing.
export function buildEvidenceShowcase({MG,PAL,FONT,L,Wd,withCamera,brutal}) {
  const area={x:75,y:475,w:860,h:750};
  let staggerRoute=false;
  const ticket={x:104,y:720,w:800,h:285};
  const markers=[{x:.16,y:.28,name:'Desk A'},{x:.73,y:.75,name:'Desk B',active:true}];
  const route=[[.16,.28],[.45,.28],[.45,.75],[.73,.75]];
  const props=()=>({
    surface:PAL.bgCard,subtle:PAL.surfaceSubtle??PAL.bgWarm,border:PAL.border??PAL.ink,
    ink:PAL.ink,accent:PAL.primary??PAL.bar1,font:FONT.display,mono:FONT.mono,weight:brutal?4.5:1,
    hard:brutal,shadow:'#090b10',
  });
  const heading=(ctx,title,kicker)=>{
    const p=props();
    text(ctx,kicker,75,332,860,p,26,true);
    text(ctx,title,75,398,860,p,62);
  };
  const ticketData={title:'BOARDING PASS',route:'Gate A → Gate B',detail:'One trip · one record',code:'A17'};
  const entries=[
    ['One pass. Two gates.', 'AIRPORT TRANSFER', 'fictional', (ctx,t,at)=>{
      venueStageKit(ctx,{...area,h:510},props(),{kind:'airport',title:'Departures'});
      const plane={x:270,y:728,w:430,h:180};
      vehicleSilhouette(ctx,plane,props(),{kind:'aircraft'});
      ticketPassKit(ctx,{...ticket,y:990,h:255},props(),{...ticketData,route:'Gate A'});
    }],
    ['The ticket is the key', 'RECORD A17', 'recognize', (ctx,t,at)=>{
      const reveal=cueReveal(t,at,.32);
      if(brutal)MG.controlledStickerEntrance(ctx,{...area,y:610,h:460},reveal,(c,b)=>
        MG.statefulDeviceScreen(c,b,{title:'CHECK-IN TERMINAL',tabs:['Ticket','Transfer','Receipt'],tab:0,
          rows:[{label:'Ticket record',value:'A17'},{label:'Assigned gate',value:'Gate A'}],active:0}));
      else MG.maskedEditorialReveal(ctx,{...area,y:610,h:460},reveal,(c,b)=>
        MG.annotatedMacroPlate(c,b,{title:'ORIGINAL BOARDING PASS',notes:['Record A17','Initial gate A'],
          draw:(c,p)=>ticketPassKit(c,p,props(),{...ticketData,route:'Gate A'})}));
    }],
    ['Dispatch changes the route', 'GATE A CLOSED', 'routed', (ctx,t,at)=>{
      const progress=cueReveal(t,at,.6),b={...area,y:staggerRoute?680:575,h:575};
      if(brutal)MG.dispatchRouteConsole(ctx,b,{title:'DISPATCH CONSOLE',from:'Gate A',to:'Desk B',progress});
      else MG.routeBoundaryComparison(ctx,b,{title:'TERMINAL ROUTE',markers,route,progress,
        borders:[[[.48,0],[.48,.23]],[[.48,.38],[.48,.64]],[[.48,.85],[.48,1]]]});
    }],
    ['Dispatch → Desk B', 'TRANSFER A17', 'receives', (ctx,t,at)=>{
      const progress=cueReveal(t,at,.52),done=progress>=1;
      const left={x:83,y:675,w:310,h:300}, right={x:612,y:725,w:307,h:300};
      const dst={x:685,y:1050,w:210,h:125}, src={x:105,y:1020,w:210,h:125};
      const connector=brutal?MG.inkedSignalConnector:MG.swissHairlineConnector;
      const handoff=brutal?MG.layeredPanelHandoff:MG.alignedEvidenceHandoff;
      const q=props();
      const closed={x:454,y:760,w:102,h:56};
      connector(ctx,left,right,progress,{obstacles:[closed]});
      box(ctx,closed.x,closed.y,closed.w,closed.h,q.subtle,4,q.border,q.weight);
      text(ctx,'Closed',closed.x+12,closed.y+28,closed.w-24,q,20,true);
      for(const [b,name,state] of [[left,'Dispatch','Sent: A17'],[right,'Desk B',done?'Received: A17':'Waiting']]){
        box(ctx,b.x,b.y,b.w,b.h,q.surface,brutal?4:12,q.border,q.weight);
        text(ctx,name,b.x+26,b.y+65,b.w-52,q,41);
        text(ctx,state,b.x+26,b.y+160,b.w-52,q,28,true);
      }
      handoff(ctx,src,dst,progress,(c,b)=>ticketPassKit(c,b,q,{title:'Ticket A17',route:'A17'}));
    }],
    ['Refund the service', 'KEEP THE TRIP ACTIVE', 'refund', (ctx,t,at)=>{
      const progress=cueReveal(t,at,.32), active=progress>.4?1:0;
      const rows=[{label:'Trip',value:'Active'}, {label:'Missed service',value:active?'Refund recorded':'Pending'}];
      const b={...area,y:530,h:410};
      const draw=brutal?MG.incidentStatusBoard:MG.changingEvidenceLedger;
      draw(ctx,b,{title:'TRANSACTION LOG',rows,active});
      if(active)paymentArtifact(ctx,{x:180,y:982,w:625,h:275},props(),{title:'SERVICE REFUND',reference:'Record A17',status:'Recorded'});
    }],
    ['One record across all surfaces', 'GATE CHANGE COMPLETE', 'agree', (ctx,t,at)=>{
      const active=cueReveal(t,at,.45)>=1?2:1;
      const b={...area,y:545,h:470};
      const items=[{label:'Boarding pass',value:'A17'}, {label:'Dispatch desk',value:'Gate B'}, {label:'Receipt',value:'Recorded'}];
      const draw=brutal?MG.broadcastScoreboard:MG.focusedEventTimeline;
      draw(ctx,b,{title:'FINAL CROSS-CHECK',items,active});
      ticketPassKit(ctx,{...ticket,y:1050,h:220},props(),ticketData);
    }],
  ];
  return {
    palette:brutal?'classicArcade':'coolAlabaster',
    qualityTuning:{S03:['stagger-panel']},
    applyQualityTuning(shot,action){
      if(shot!=='S03'||action!=='stagger-panel')return false;
      staggerRoute=true;
      return true;
    },
    shots:entries.map(([title,kicker,word,draw],i)=>({
      id:`S0${i+1}`,at:i===0?0:L(i),note:title,
      palette:i===2||i===3?(brutal?'midnightArcade':'obsidianEmerald'):undefined,
      cam:{x:510,y:914,zoom:i%2?1.04:1.045},
      draw(ctx,lt,dur,t,cam){
        (brutal?MG.brutalCanvas:MG.swissCanvas)(ctx,0,{});
        heading(ctx,title,kicker);
        withCamera(ctx,cam,.30,()=>draw(ctx,t,Wd(word,i)));
      },
    })),
    cues:[],
    qualityCues: [
      {id:'record-entrance', at:Wd('recognize',1), by:Wd('recognize',1)+.45, bounds:[120,640,760,390]},
      {id:'ticket-arrival', at:Wd('receives',3), by:Wd('receives',3)+.65, bounds:[695,1060,210,120]},
      {id:'refund-receipt', at:Wd('refund',4), by:Wd('refund',4)+.55, bounds:[210,1000,610,240]},
      {id:'result-confirmed', at:Wd('agree',5), by:Wd('agree',5)+.55, bounds:[105,645,775,330]},
    ],
  };
}
