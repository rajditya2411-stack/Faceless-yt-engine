# Directing a Three.js location

Use this path only for an explicitly selected Three.js project. Keep the current production renderer until the user approves switching. Start with the [study configuration](../../world-study/script.json) and [three shots](../../world-study/scene.js).

## Set up a shot

Set `renderer` to `threejs`. Declare each interior in `rooms` using `home` or `school`. For `selwick`, copy the pinned `sculta` generation and variant from the study. Load once outside the frame loop. Aim first, then stage the set and perform inside its callback.

```js
import {world,activity} from '../three/world/index.js';
import {look,transition} from '../three/world/looks.js';
const school=await world('school',spec);
// Call after aim() with a shot-local frame, actor position and a callback.
function classroom(f,position,perform){
  const t=Math.max(0,Math.min(1,(f-9)/23));
  const settings={contacts:[position],focus:[0,1,-1],radius:5};
  const light=transition(look('school-day',settings),look('golden-hour',settings),.4*t);
  return school.stage(f,light,null,layout=>{
    activity('school',f);
    return perform(layout);
  },{drawer:t});
}
```

The Sculta survey uses metres and Z up. Stage coordinates use Y up. Use the imported camera route and sockets. Inspect `school.pose(f,state).blockers` for collision bounds before placing the camera or walking a character. The director handles avoidance. The drawer travels 0.32 m at full extension. Drapes move with the frame clock. Keep actors and props on that clock for repeatable seeks.

Use `activity(name,f)` for the study's dressing and motion or place individual pieces with `prop(name,position,finish,yaw,brightness)` from index.js. Choose from display, lamp, bench, bin, utility, drain, stripe, sign, poster, pot, leaves, wheel, car and mote. Check the silhouette against moving traffic, window edges and lamps.

## Choose light and finish

Start with golden-hour, rainy-night, cold-morning, warm-interior, neon-street, overcast, horror, school-day, sunset or moonlight. See the [preset sheet](../../world-study/stills/looks.jpg) and [same-camera lighting comparison](../../world-study/stills/comparison.jpg). The lower row uses the new lighting.

Set `sun` toward the key and place `source` at a visible practical light. Adjust `power`, `exposure`, `fog`, `wet`, `rain` and `shadows` independently. Keep the shadow region around the action with `focus` and `radius`. Pass up to two ground or tabletop points in `contacts`. Use `transition(a,b,t)` for fades between looks with matching contacts. Keep sun directions away from vertical when blending.

Choose skin, fabric, denim, hair, glass, metal, wood, concrete, brick, asphalt, wet-road, plastic, paint or water. Each controls roughness, metalness, grain and scale. Reflections use an approximate environment. Crease shading and contact shadows approximate occlusion.

Start with bloom and depth blur off. Use `effects` for RGB grade, contrast, vignette, grain and bloom. For selective focus set positive focusDistance, focusRange and blurRadius. Check hair edges and foreground props. Inspect the [effect measurements](../../world-study/stills/world-checks.json) before adding passes. Short capture samples include image transfer and decoding. Compare full cold renders at matching resolution and frame count before claiming speed parity.

## Rebuild and check

Edit build.py to change the interiors. The first command regenerates both Sculta sources, GLBs and manifests. Skip it when using the supplied assets. Run from the repository root with the [Three.js dependencies](../README.md) installed.

```powershell
python character-engine/roblox/three/world/build.py
python -B -m pipeline.roblox world-study --check --stills --strict-checks
python -B -m pipeline.roblox_visuals world-study
python -B -m pipeline.verify_roblox_world
python -B -m pipeline.produce roblox world-study --stage preview
```

Review the encoded preview for occlusion and continuity. Projected head centres only establish framing. A study preview carries no release approval.
