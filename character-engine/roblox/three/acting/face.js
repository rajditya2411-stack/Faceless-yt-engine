// lid height, brow slope, brow rise, mouth curve, mouth opening, roll, asymmetry, head pitch
export const expressions={
  neutral:[1,0,0,0,0,0,0,0],
  happy:[.78,.08,.009,.04,.014,.035,0,.035],
  suspicious:[.69,-.22,.002,-.006,0,-.09,.022,-.04],
  sad:[.77,.38,.007,-.03,0,.075,0,-.15],
  angry:[.66,-.55,-.012,-.014,.004,0,0,-.08],
  shocked:[1.37,.06,.037,0,.077,0,0,.09],
  terrified:[1.33,.29,.025,-.02,.055,.06,.006,.06],
  confused:[1,-.15,.007,-.009,.009,.18,.022,-.03],
  guilty:[.79,.31,.002,-.016,0,-.055,.01,-.16],
  determined:[.86,-.33,-.009,0,0,0,0,-.05],
  disappointed:[.58,.16,-.006,-.025,0,-.04,0,-.19]
};
export function expressionAt(profile,frame,settings){
  const {expression=profile.expression,from='neutral',intensity=1,blink,speech=0,brows=[0,0],visemes=[]}=settings;
  if(!Object.hasOwn(expressions,expression)||!Object.hasOwn(expressions,from)) throw Error('Unknown expression');
  const weight=Math.max(0,Math.min(1,intensity));
  const [lid,slope,rise,curve,gap,roll,asym,pitch]=expressions[from].map((x,i)=>x+(expressions[expression][i]-x)*weight);
  const t=frame*profile.tempo, phase=(t+profile.blinkPhase)%113;
  const duration=expression==='disappointed'?9:5;
  const closed=blink??(phase<duration?Math.sin(Math.PI*phase/duration)**2:0);
  const cue=visemes.find(c=>frame>=c.start&&frame<c.end);
  const shape=cue?.shape;
  const opening={closed:0,A:.068,O:.058,E:.034,F:.015}[shape];
  const jitter=expression==='terrified'?.018*Math.sin(t*1.37):0;
  const side=expression==='guilty'?-.013:expression==='suspicious'?.01:0;
  const amount=name=>(from===name?1-weight:0)+(expression===name?weight:0);
  return {lid:Math.max(.09,lid*(1-closed)),curve,roll,pitch,
    shoulderDrop:.085*amount('disappointed'),
    lean:.085*amount('disappointed')+.045*amount('determined')-.11*amount('terrified'),
    posture:.035*amount('determined')-.04*amount('disappointed'),
    gap:opening??Math.max(gap,.055*Math.min(1,Math.abs(speech))),width:shape==='O'?.075:shape==='E'?.17:.139,
    side:side+jitter+.002*Math.sin(.16*t),slope,
    brows:[rise-asym+brows[0],rise+asym+brows[1]],expression};
}
