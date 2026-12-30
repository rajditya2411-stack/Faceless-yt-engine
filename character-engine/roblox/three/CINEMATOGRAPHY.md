# Camera direction and effects for Antigravity

Use this guide in an explicitly selected Three.js project. Preserve the existing production route. [A cup of sunlight](../camera-study/scene.js) is a five-shot test with a [shot plan](../camera-study/production/shot-plan.md), [framing sheet](../camera-study/stills/contact.jpg) and [effects comparison](../camera-study/stills/effects.jpg). The top row has the particle, flash, fog, bloom and focus effects disabled.

## Phase 7 — Direct the eye

Write what changes in each shot. Mark the first visible cause, its contact or reveal frame, and the first reaction frame. Choose one dominant camera motion per shot. Use the project cuts in ascending order starting at zero. Give each cut one camera entry. Keep the actor, prop and sound on the same absolute frame clock through the edit.

| Intent | Starting point | Check |
| --- | --- | --- |
| Establish geography | 42–55° vertical field of view, slow push | Show the obstacle and both endpoints of the action |
| Reveal a clue | Short arc around the prop with a fixed lens | Keep the whole silhouette and handle visible through the arc |
| Transfer attention | Frame both subjects and rack between their depths over 12–20 frames | Confirm the eyes become readable before the next cut |
| Follow motion | Use the same named anchor as follow and target | Let background parallax show speed, leave space for the extremities |
| Hold a reaction | Gentle push with focus on the face | Inspect both eyes, mouth and any crossing foreground prop |

These are starting points. Adjust from the actual 270 × 480 crop. Keep dialogue eyelines on consistent sides of the action axis. Use a neutral front view or a visible camera move to establish a side change. Near the vertical axis, offset the eye slightly so the camera retains a stable right vector.

```js
import {direct} from '../three/camera.js';
import {aim} from '../runtime.js';
import {look} from '../three/world/looks.js';
const path=direct([0,36],72,[
  {eye:[0,1.3,3],to:[.05,1.4,2.5],target:[0,1.25,0],fov:44,
   rack:{from:'clue',to:'eyes',start:8,end:24}},
  {eye:[.15,.05,1.7],follow:'eyes',target:'eyes',arc:8,fov:38}
]);
function frameCamera(f,clue,eyes){
  const c=path(f,{clue,eyes});
  aim(c.eye,c.target,c.fov,c.roll);
  return look('warm-interior',{effects:{focusDistance:c.focusDistance,
    focusRange:.65,blurRadius:c.index===0?2:0}});
}
```

Compute anchors before drawing. Use the same prop path for geometry and gaze. Eye, to, target and pan take XYZ metre positions or a named anchor. With follow, eye and to become offsets from the moving anchor. Arc rotates around the interpolated target. Set linear to true for constant interpolation speed. FOV, endFov, arc, roll and endRoll are authored in degrees. The returned roll goes directly into aim in radians. Drift is a small displacement in metres. A hit such as `{frame:14,strength:.009}` uses a shot-local frame and decays from that impulse. Use it once on a motivated contact.

Focus accepts a named point or XYZ. A rack overrides it with a shot-local start and end. Focus distance is measured along the optical axis, so it remains useful for off-centre subjects. Enable blurRadius only on shots that need it. Check that neither focal plane crosses behind the lens. Check camera paths against the set's moving blockers. The camera does not steer around walls.

## Phase 8 — Time the effects

Use [effects.js](effects.js) inside the stage callback. Keep the same absolute frame for animation, effects and audio. A one-frame emission gives a burst. A longer interval with a position function gives a trail. Each particle remembers its origin by evaluating the path at its birth frame. Keep that path pure.

```js
import {particles,flash} from '../three/effects.js';
const glow=f=>flash(f,46,12,.22);
function emit(f,flight){
  particles(f,{at:flight(46),start:46,count:48,life:19,speed:.48,lift:.86,gravity:2.8});
  particles(f,{at:flight,start:48,end:139,count:126,life:17,
    lift:.07,speed:.13,gravity:.84,size:.006,color:'FFE39C',seed:9});
}
```

Add glow(f) to exposure or practical power. Prefer one short pulse, then return to the base look. Protect skin highlights and check the strongest frame. Bloom and focus share the existing post pass. The particles are solid geometry with depth testing, so walls and actors can hide them. They follow ballistic paths without collision response. Speed, lift and wind use metres per second. Gravity uses metres per second squared. Life is in frames, end is exclusive, and count is the total emission budget per call (1–256). Reuse a small fixed palette of size and colour pairs to share geometry. Start with fewer particles on software rendering. Avoid changing the seed per frame.

## Prove the edit

From the repository root after [setup](README.md), run the following checks for this example.

```powershell
node character-engine/roblox/three/test-camera.mjs
python -B -m pipeline.roblox camera-study --check --stills --strict-checks
python -B -m pipeline.roblox_visuals camera-study
python -B -m pipeline.verify_roblox_camera
python -B -m pipeline.produce roblox camera-study --stage preview
```

For a new project, adapt the frame ranges and anchors in the verifier. Check the frame before and after every cut, the focal endpoints, peak effect density, and the full motion muted. Inspect phone-size faces and the full subject silhouette. Centre tests cannot detect every occlusion. Check contact sounds against the encoded action. Compare cold render timings at equal resolution before proposing adoption. Keep preview and release approval separate.
