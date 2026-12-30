import {actor, aim, box, draw, light, pack, perform, play, ramp} from '../runtime.js';

const config = await (await fetch('script.json')).json();
const lead = await actor(config.cast[0]);
box(0,-.05,0,12,.10,10,'af9a80');
box(0,2,-2,12,4,.12,'264759');
const set = pack();

play(config, f => {
  const reach = ramp(f,15,45);
  light();
  aim([0,1.4,3.7],[0,1.05,0],45);
  draw(set);
  return perform(lead,{position:[0,0,0],yaw:Math.PI,target:[0,1.4,3.7],right:reach*1.9});
});
