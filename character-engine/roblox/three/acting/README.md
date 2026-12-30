# Articulated cast and performance

For opt-in Three.js projects only. Keep renderer set to threejs in script.json. Use the existing 30 fps frame clock, metre coordinates, Y up and local forward along negative Z. The working five-shot example is [The spare key](../../acting-study/scene.js).

## Set up a performer

```js
import {character,act} from '../three/acting/rig.js';
import {gait,action,layers} from '../three/acting/motion.js';
const lead=await character('mara',{continuity:{episode:2,prop:'brass key'}});
function performFrame(f,handle){
  const walk=gait([0,0,0],[0,0,-1.2],f/54,'stop',lead.profile.scale);
  const acting=layers([
    {channel:'intensity',value:0,start:0,end:120},
    {channel:'intensity',value:1,start:25,end:96,fade:9,priority:1}
  ],f);
  return act(lead,f,{
    ...walk,...acting,yaw:0,target:handle,expression:'suspicious',
    hands:{right:{target:handle,weight:Math.max(0,Math.min(1,(f-42)/12))}}
  });
}
```

Call performFrame inside play after aiming the camera and establishing lighting. In Sculta scenes call inside the set render callback. Put the handle within 0.70 times profile scale of the shoulder. World-space hand targets take priority over local gestures and arm swing. Travel owns feet and position. Body cues own lean, shift, stance and head pose. Independent eye controls accept blink from 0 to 1 and brows as two vertical offsets. When a cue fades, supply a numeric base or a vector of matching length. End frames are exclusive.

The cast file stores the 16 model identities, measured bind heights, wardrobe palettes, personality, tempo and blink offsets. Voice stays null until a voice is assigned. Save continuity facts and voice associations in project data for subsequent episodes. Use character(id,{legacy:true}) with the original perform function for rigid scenes. Keep a unique instance ID in act options when a model appears twice.

## Expressions and speech

Choose neutral, happy, suspicious, sad, angry, shocked, terrified, confused, guilty, determined or disappointed. Blend from another expression using from and intensity. Direct gaze with target. For speech use verified timed visemes such as `[{start:30,end:34,shape:'O'}]` or pass speech as a 0–1 jaw envelope. Supported shapes are closed, A, E, O and F. The engine does not infer phonemes from a recording. The silent study uses no speech.

## Actions and contact

Use gait for walk, run, sprint, sneak and stop on level ground. Supply a route aligned with yaw. Use action(name, progress, options) for the remaining entries in actions. Turn accepts startYaw, angle and position. Gesture coordinates are local and automatically scaled. For simultaneous cues keep one owner per channel, or use layers to interpolate numeric/vector overrides. Drive both the animated prop and the grip from the same hinge or drawer transform. Attach a carried prop to the returned arm tip using attachProp. For releases evaluate drop from the release pose with seconds since release. Physics covers point trajectories, a ground plane, simple axis-aligned stops and pendulums. Complex interactions require authored paths.

For handoffs use transfer to schedule giver, both, receiver. Return evidence through `quality.props` as in the study, with unique prop IDs, world positions and a grips map keyed by actor ID. Each grip declares side and world-space offset. Report contacts only while ownership applies. The automatic pass checks gaze, joint limits, torso proximity, sole height, foot slip, grip gaps, teleportation and abrupt handoffs. These are geometric warnings. Confirm camera visibility and intention visually. Hold a stable actor ID across consecutive frames.

## Verification

From the repository root with the Three.js Python dependencies configured, run the following commands.

```powershell
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
node character-engine/roblox/three/acting/test.mjs
python -B -m pipeline.roblox acting-study --check --stills --strict-checks
python -m pipeline.verify_roblox_acting
python -B -m pipeline.produce roblox acting-study --stage preview
```

Inspect the contact sheet, facial pixel probes and the video with sound. Keep production review and approval separate. The study is an internal preview.
