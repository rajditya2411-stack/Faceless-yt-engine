// Direction toward the key, key colour, fill, rim, practical, sky, exposure, fog, shadow strength, wetness.
const recipes={
 'golden-hour':[[.78,.38,-.53],'ffc171','69778f','ffb058','ffe4a0','e5b783',1.06,.021,.75,0],
 'rainy-night':[[.4,.8,-.52],'79aaff','344262','63b9ed','ffad50','233653',1.07,.044,.88,1],
 'cold-morning':[[-.62,.57,-.58],'b5daff','667e97','dbf4ff','fff3d4','9fbbd3',1.01,.038,.58,.16],
 'warm-interior':[[.65,.51,.56],'ffca88','78665e','ffcd83','ffb34f','c4a38a',1.04,.009,.63,0],
 'neon-street':[[.73,.46,-.48],'44dbff','343666','ff459d','ff2c89','242453',.97,.045,.88,.79],
 overcast:[[-.28,.91,-.32],'d7deeb','85919b','d6e8fa','fff1d4','aab9c7',.94,.034,.34,.08],
 horror:[[-.81,.15,-.51],'a3dac8','242b3a','d8eaaf','ff4b20','162626',.85,.071,.96,.24],
 'school-day':[[-.5,.76,.48],'ffeac4','8c97a0','fff2ba','fff6dc','bddcf4',1.04,.008,.51,0],
 sunset:[[-.74,.22,-.64],'ff8752','746389','ffa074','ffd19e','ef937e',1.08,.034,.79,.12],
 moonlight:[[-.44,.77,-.43],'74a8f7','253252','89d4ff','ffbd76','16264b',1.02,.048,.86,.1]
};
export const colours=hex=>hex.match(/../g).map(n=>parseInt(n,16)/255);
export const presets=Object.keys(recipes);
export function look(name,settings={}){
  if(!Object.hasOwn(recipes,name)) throw Error('Unknown lighting preset '+name);
  const [sun,key,fill,rim,lamp,sky,exposure,fog,shadows,wet]=recipes[name];
  const {effects={},contacts=[],...extra}=settings;
  const options={cinema:true,sun,keyRGB:colours(key),fillRGB:colours(fill),rimRGB:colours(rim),
    lampRGB:colours(lamp),sky:colours(sky),exposure,fog,shadows,wet,rain:name==='rainy-night'?.46:0,
    source:[1.55,1.91,-2.11],power:1.5,grade:[1,1,1],contrast:1.08,vignette:.22,grain:.013,
    bloom:0,focusDistance:0,focusRange:1,blurRadius:0,contactRadius:.32,contact0:[0,-100,0],contact1:[0,-100,0],
    ...extra,...effects};
  if(!options.sun.every(Number.isFinite)||Math.hypot(options.sun[0],options.sun[2])<.001) throw Error('Invalid sun direction');
  for(const [i,p] of contacts.slice(0,2).entries()) options['contact'+i]=p;
  return options;
}

// roughness, metalness, grain, spatial scale
export const materials={
  skin:[.61,0,.022,82],fabric:[.92,0,.1,115],denim:[.87,0,.15,96],hair:[.46,0,.068,55],
  glass:[.08,.16,.009,26],metal:[.24,.92,.043,123],wood:[.62,0,.14,21],concrete:[.9,0,.105,56],
  brick:[.88,0,.105,11],asphalt:[.95,0,.16,76],'wet-road':[.13,.08,.065,38],
  plastic:[.38,0,.02,81],paint:[.78,0,.057,55],water:[.07,.22,.021,8]
};
export function surface(name){
  if(!Object.hasOwn(materials,name)) throw Error('Unknown surface '+name);
  return materials[name];
}
export function transition(a,b,t){
  const result={...a};
  for(const k in a){
    const mix=(x,y)=>x+(y-x)*Math.max(0,Math.min(1,t));
    if(typeof a[k]==='number'&&typeof b[k]==='number')result[k]=mix(a[k],b[k]);
    else if(Array.isArray(a[k])&&Array.isArray(b[k])) result[k]=a[k].map((x,i)=>mix(x,b[k][i]));
  }
  return result;
}
