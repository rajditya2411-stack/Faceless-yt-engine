import * as Shared from '../../shared/evidence.js';
import {trackedArtifactTransfer} from '../../shared/evidence-choreography.js';
import {box} from '../../shared/illustration.js';
import {text} from '../../shared/evidence-ui.js';

const rows=Array.from({length:9},(_,i)=>({label:i?'Transaction '+(i+1):'A long identifier intended to exercise text fitting',value:i%2?'Confirmed':'Pending'}));
const map={markers:[{x:.10,y:.28,name:'Desk A'},{x:.68,y:.70,name:'Desk B',active:true}],
  borders:[[[.50,.05],[.50,.60],[.40,.90]]],route:[[.10,.28],[.24,.28],[.24,.70],[.68,.70]]};

export function fixtureCards(MG,PAL,FONT,brutal) {
  const theme=()=>({surface:PAL.bgCard,subtle:PAL.surfaceSubtle??PAL.bgWarm,
    border:PAL.border??PAL.ink,ink:PAL.ink,accent:PAL.primary??PAL.bar1,font:FONT.display,weight:brutal?4.5:1});
  const props={
    documentStampKit:{title:'Change request',rows:['A17 · Gate change','Desk B'],stamp:'Approved'},
    ticketPassKit:{title:'Boarding pass',route:'Gate A → Gate B',detail:'A17 · Transfer',code:'A17'},
    paymentArtifact:{title:'Service refund',amount:'$18.00',reference:'Record A17',status:'Recorded'},
    crtControlKit:{display:'SIGNAL LOCKED',active:true},
    parcelCargoKit:{label:'A17 · Cargo'},
    mapMarkersKit:map,
    vehicleSilhouette:{kind:'van'},
    venueStageKit:{kind:'studio',title:'Broadcast floor'},
  };
  const common=Object.entries(props).map(([name,data])=>[name,(c,b)=>Shared[name](c,b,theme(),data)]);
  const themed=brutal?{
    statefulDeviceScreen:{title:'Check-in terminal',tabs:['Ticket','Transfer','Receipt'],tab:1,rows,active:0},
    arcadeLightGrid:{title:'Active cell',cells:Array.from({length:16},(_,i)=>String(i+1)),active:7},
    physicalControlPanel:{title:'Dispatch control',state:'Confirmed',pressed:true},
    incidentStatusBoard:{title:'Service log',rows,active:1},
    dispatchRouteConsole:{title:'Dispatch',from:'Gate A',to:'Desk B'},
    broadcastScoreboard:{title:'Results',items:rows,active:2},
  }:{
    annotatedMacroPlate:{title:'Original pass',notes:['Ticket A17','Desk B'],
      draw:(c,b)=>Shared.ticketPassKit(c,b,theme(),props.ticketPassKit)},
    evidenceComparison:{title:'Evidence comparison',columns:[{label:'Old gate',value:'Gate A',note:'Closed'},
      {label:'New gate',value:'Gate B',note:'Confirmed'}]},
    focusedEventTimeline:{title:'Order of events',items:rows,active:2},
    processHandoffDiagram:{title:'Handoff sequence',from:'Dispatch',to:'Desk B',sourceState:'Sent',targetState:'Received'},
    routeBoundaryComparison:{title:'Terminal route',...map},
    changingEvidenceLedger:{title:'Service log',rows,active:1},
  };
  const cards=Object.entries(themed).map(([name,data])=>[name,(c,b,p,empty=false)=>MG[name](c,b,empty?{title:data.title}:{...data,progress:p})]);
  if (!brutal) cards.push(['repeatCountMatrix',(c,b,p)=>MG.repeatCountMatrix(c,b,{
    title:'DAILY CHECK-INS',label:'VISITS',value:Math.round(p*300),progress:p,
    highlight:6,startLabel:'JAN',endLabel:'DEC',
  })]);
  const connector=brutal?'inkedSignalConnector':'swissHairlineConnector';
  const entrance=brutal?'controlledStickerEntrance':'maskedEditorialReveal';
  const handoff=brutal?'layeredPanelHandoff':'alignedEvidenceHandoff';
  const pass=(c,b)=>Shared.ticketPassKit(c,b,theme(),props.ticketPassKit);
  const motion=[
    [connector,(c,b,p)=>{
      const from={...b,w:b.w*.30,h:b.h*.35,y:b.y+12};
      const to={...from,x:b.x+b.w*.7,y:b.y+b.h*.6};
      MG[connector](c,from,to,p,{bounds:b,obstacles:[{x:b.x+b.w*.46,y:b.y+b.h*.26,w:70,h:85}]});
      pass(c,from);pass(c,to);
    }],
    [entrance,(c,b,p)=>MG[entrance](c,b,p,pass)],
    [handoff,(c,b,p)=>MG[handoff](c,{...b,w:b.w*.65},
      {...b,x:b.x+b.w*.25,y:b.y+b.h*.15,w:b.w*.75,h:b.h*.85},p,pass)],
  ];
  const additions=[
    ['newspaperFront',(c,b,p)=>MG.newspaperFront(c,b,{masthead:'Evening Bulletin',
      date:'17 SEPTEMBER 1859',headline:p>.6?'NORTON PROCLAIMS HIMSELF EMPEROR':'PROCLAMATION',
      columns:['The claim','City response'],published:p>.6})],
    ['banknotePlate',(c,b,p)=>MG.banknotePlate(c,b,{issuer:'Imperial Treasury',
      denomination:'50¢',signature:'Norton I, Emperor',serial:'A17',signProgress:p})],
    ['merchantTerminal',(c,b,p)=>MG.merchantTerminal(c,b,{title:'Merchant counter',amount:'50¢',
      accepted:p>.6, waitingLabel:'Offered',confirmedLabel:'Accepted'})],
    ['imprintPress',(c,b,p)=>MG.imprintPress(c,b,{title:'Printing press',stroke:p,stock:'Blank stock',
      mark:'ISSUED',imprinted:p>.8})],
    ['filmstripEvidence',(c,b,p)=>MG.filmstripEvidence(c,b,{title:'Moment of transfer',
      active:p>.6?1:0,frames:[{label:'Before',draw:pass},{label:'After',draw:pass}]})],
    ['shippingManifest',(c,b,p)=>MG.shippingManifest(c,b,{title:'Freight record',record:'Parcel A17',
      destination:'Desk B',description:'Original record',arrived:p>.6,
      arrivedLabel:'Arrived',inTransitLabel:'In transit'})],
    ['routedEvidenceChain',(c,b,p)=>{
      const nodes=[
        {id:'claim',title:'No official power',bounds:{x:b.x+38,y:b.y+8,w:b.w*.62,h:b.h*.25}},
        {id:'response',title:'City plays along',bounds:{x:b.x+b.w*.29,y:b.y+b.h*.38,w:b.w*.62,h:b.h*.25}},
        {id:'publication',title:'Decrees in print',bounds:{x:b.x+b.w*.13,y:b.y+b.h*.74,w:b.w*.62,h:b.h*.25}},
      ];
      const paths=MG.routedEvidenceChain(c,nodes,[
        {from:'claim',to:'response',progress:p*2},{from:'response',to:'publication',progress:p*2-1},
      ],{bounds:b});
      if(paths.some(path=>path.length<2))throw Error('Chain route blocked in healthy example');
      const q={...theme(),hard:brutal,mono:FONT.mono};
      nodes.forEach(({title,bounds:{x,y,w,h}},i)=>{
        if(brutal)box(c,x+5,y+5,w,h,'#080b10',3,null);
        box(c,x,y,w,h,q.surface,brutal?3:8,q.border,q.weight);
        if(p*2>=i)box(c,x+7,y+10,brutal?8:3,h-20,q.accent,0,null);
        text(c,title,x+31,y+h*.50,w-55,q,34);
      });
    }],
    ['trackedArtifactTransfer',(c,b,p)=>{
      const from={x:b.x+14,y:b.y+12,w:b.w*.28,h:b.h*.32};
      const to={...from,x:b.x+b.w*.69,y:b.y+b.h*.57};
      const obstacle={x:b.x+b.w*.47,y:b.y+b.h*.29,w:b.w*.07,h:b.h*.19};
      const q={...theme(),mono:FONT.mono};
      for(const [slot,title] of [[from,'Issuer'],[to,'Shop']]){
        box(c,slot.x,slot.y,slot.w,slot.h,q.subtle,4,q.border,q.weight);
        text(c,title,slot.x+12,slot.y+slot.h*.71,slot.w-20,q,22,true);
      }
      box(c,obstacle.x,obstacle.y,obstacle.w,obstacle.h,q.subtle,3,q.border,q.weight);
      const result=MG.trackedArtifactTransfer(c,from,to,p,
        (ctx,live)=>MG.banknotePlate(ctx,live,{issuer:'Treasury',denomination:'50¢'}),{bounds:b,obstacles:[obstacle]});
      if(result.blocked||result.arrived!==(p===1))throw Error('Transfer state mismatch');
    }],
    ...['sharedAxisCut','evidenceShutter'].map(name=>[name,(c,b,p)=>{
      const drawRoute = route => (ctx,rect)=>Shared.ticketPassKit(ctx,
        {...rect,x:rect.x+68,w:rect.w-136},theme(),{...props.ticketPassKit,route});
      MG[name](c,b,p,drawRoute('Gate A'),drawRoute('Desk B'));
    }]),
  ];
  return [...common,...cards,...motion,...additions];
}

export function assertSharedGeometry() {
  const slot={x:10,y:10,w:30,h:20}, other={...slot,x:150};
  const blocked=trackedArtifactTransfer(null,slot,other,.5,()=>{throw Error('Blocked transfer drew');},
    {bounds:{x:0,y:0,w:200,h:100},obstacles:[{x:90,y:0,w:20,h:100}]});
  if(!blocked.blocked||blocked.arrived)throw Error('Blocked transfer signaled arrival');
  const transferObstacle={x:90,y:8,w:20,h:25};
  const options={bounds:{x:0,y:0,w:200,h:100},obstacles:[transferObstacle]};
  for(const p of [0,.25,.5,.75,1]) {
    const result=trackedArtifactTransfer({save(){},restore(){}},slot,other,p,()=>{},options);
    if(result.blocked||result.arrived!==(p===1))throw Error('Routed transfer lost endpoints');
    const b=result.bounds;
    if(b.x<110&&b.x+b.w>90&&b.y<33&&b.y+b.h>8)throw Error('Artifact crosses obstacle');
  }
  const b={x:10,y:20,w:100,h:100};
  if(Shared.edgeAnchor(b,[200,70]).join()!=='110,70')throw Error('Incorrect panel edge');
  const bounds={x:0,y:0,w:500,h:350},obstacle={x:220,y:40,w:60,h:150};
  const path=Shared.routeConnector([100,100],[400,100],[obstacle],12,bounds);
  if(path.length<4||!path.some(([,y])=>y<=28||y>=202))throw Error('Connector crossed label');
  if(Shared.routeConnector([100,100],[400,100],[{x:220,y:-20,w:60,h:400}],12,bounds).length)throw Error('Impossible route');
  if(Shared.cueReveal(8,9)!==0||Shared.cueReveal(10,9)!==1||Shared.cueReveal(9.5,9,1)!==.5)throw Error('Incorrect cue timing');
  const anchored=Shared.anchoredMatchCut(b,{x:20,y:40,w:50,h:60},.5,[1,1]);
  if(anchored.x+anchored.w!==90||anchored.y+anchored.h!==110)throw Error('Object anchor drifted');
}
