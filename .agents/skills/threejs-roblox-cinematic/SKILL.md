---
name: threejs-roblox-cinematic
description: Author and test experimental Three.js block-character reels in this repository with Sculta sets, expressive acting, cinematic cameras, shot caching and CPU-conscious rendering. Use for explicit Three.js requests, matching existing projects, authoring API examples and benchmark review. Preserve the production WebGL default until the user approves adoption.
---

# Three.js Roblox cinematic

Start in the repository root. Read [AGENTS.md](../../../AGENTS.md) and the [Roblox route](../roblox-reels/SKILL.md). Work on original characters or supplied assets. Keep this route experimental. Preserve an existing project's renderer and approved delivery. A request for an experiment permits a separate preview. Only explicit adoption approval changes the default for new reels.

## Required straight limbs

Follow the [Roblox straight-limb rule](../roblox-reels/SKILL.md#required-straight-limbs). Each arm and leg stays rigid and straight, pivoting only at its shoulder or hip. New authoring templates use the shared [rigid performer](../../../character-engine/roblox/three/acting/rigid.js) by default. A custom scene can import rigidCharacter, rigidAct, rigidWalk and rigidStep directly. The object-handoff study explicitly uses the two-link rig to preserve its contact choreography. Use a bending rig in production only if the user explicitly requests that style.

## Plan from the story

1. Follow [storytelling](references/storytelling.md). Write the objective, obstacle, choice and visible reaction in production/brief.md. Record the channel, engine, source rights, cast, speech or silence and target duration. Check current Gateway lessons. Map dialogue to measured word timings before choosing cuts.
2. Select [character designs](references/character-design.md) and save continuity. Check scale and local axes with [rigging](references/rigging.md). Record wardrobe, voice, eye target and handedness for each performer. Preserve identities across cuts.
3. Sketch the [environment](references/environment-design.md). Mark walkways, obstacles and practical lights. Import an existing location with [Sculta integration](references/sculta-integration.md). Choose [lighting](references/lighting.md) and [materials](references/materials.md) for separation and story time. Read [Astra](../astra-roblox-craft/SKILL.md) for hero shot craft.
4. Write production/shot-plan.md with cut ranges, action, actor, prop owner, camera side, focus target, sound and visible end state. Use the [visual library](references/visual-library.md) to compare the hardest moment. Its frames await review. Keep production/tokenizer.json from the Normal route.

## Start a working project

Use the [local setup](../../../character-engine/roblox/three/README.md). Run these commands in PowerShell. Choose an unused slug. The installer refuses to overwrite a project.

```powershell
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
$skill=".agents/skills/threejs-roblox-cinematic"
python -B "$skill/scripts/new_project.py" my-rehearsal --example emotional-reaction
python -B -m gateway.quality sie brief character-engine/roblox/my-rehearsal
```

Omit --example for the working reaction template. Each example supplies scene.js and script.json. The installer adds the HTML stage, [author.js](templates/project/author.js), and editable production/brief.md and production/shot-plan.md. The runner hashes the local authoring code. Changes to the template do not silently alter an existing reel. These two-second rehearsals are silent. Supply audio and timings for voiced work.

| Example | What to inspect |
| --- | --- |
| [conversation](examples/conversation/scene.js) | Speaker and listener eyelines, timed mouth poses, cut to reply |
| [emotional-reaction](examples/emotional-reaction/scene.js) | Alias, gaze, dolly and changing expression |
| [rainy-street](examples/rainy-street/scene.js) | Pinned Selwick set, tracking and fog |
| [object-handoff](examples/object-handoff/scene.js) | Moving grips, shared ownership and detail insert |
| [chase-sequence](examples/chase-sequence/scene.js) | Different strides, matching screen direction and relative speed |

## Schedule the scene

Use the same 30 fps clock for every channel. Positions are XYZ metres, Y up. Actor yaw is radians. Camera angles are degrees. Intervals include the start and exclude the end. Declare all underlying models in script.json cast, rooms for interiors, and the pinned sculta entry for the street. The [character record](templates/character-profile.json), [environment record](templates/environment-profile.json) and [shot array](templates/shot-plan.json) are editable values. Inline them or copy to the project and declare imported JSON in script.json assets.

```js
import {createScene} from './author.js';
const scene=await createScene({
  world:'home',lighting:'warm-interior',models:{maya:'mara'},
  anchors:{mark:[.45,0,-1.08],glint:[.37,1.52,.12]}
});
const maya=await scene.actor('maya',{position:[.45,0,-1.7]});
maya.walkTo({target:'mark',frames:[0,24],mode:'stop'});
maya.lookAt({target:'glint',frames:[0,60]});
maya.express('suspicious',{intensity:.8,frames:[18,60],attack:6});
scene.camera.shot({type:'dolly-in',subject:maya,frames:[0,30]});
scene.camera.shot({type:'reaction',subject:maya,frames:[30,60]});
await scene.start();
```

Keep script cuts at [0,30] and frames at 60 for this example. Place each target in anchors as an XYZ point or a pure function of frame. The street provides shop-entrance and door-handle. The same actor handle can be a look target. Walk on level ground. Use reach({hand:'right',target:'handle',frames:[20,55],attack:6,release:5}) only after defining the handle. Change the blocking if unreachable.

- Use [animation](references/animation.md) for gait and cue ownership, [facial acting](references/facial-acting.md) for reactions and mouth timing, and [physical interaction](references/physical-interaction.md) for grip evidence. Each actor allows one concurrent cue per channel and one reach per hand.
- Use [cinematography](references/cinematography.md) for framing and [weather and effects](references/weather-and-vfx.md) for depth. Declare one shot per cut in order. Pass pure state(f), settings(f,cam) and paint({f,actors,layout,cam,resolve,layer}) callbacks to scene.start for moving set parts, light overrides and custom geometry. Return props evidence from paint.
- Limit geometry and post effects using [CPU optimisation](references/cpu-optimisation.md). Keep effects optional until measured. Check projected shapes and true hand positions separately.

## Carry a cast across episodes

Use the same role ID and model for each returning character. Set story facts with `scene.actor('maya',{continuity:{prop:'heart key'}})`. The profile carries a stable voice ID such as `selwick-mara`. Bind it to the selected recording or local voice in your audio project. Author new story facts explicitly. The profile represents the authored continuity state.

After directing the first episode, save the cast and install a follow-up with these commands. Substitute the two actual slugs.

```powershell
python -B "$skill/scripts/save_cast.py" my-rehearsal
python -B "$skill/scripts/new_project.py" my-followup --example emotional-reaction --continue-from my-rehearsal
```

The first command writes production/character-profiles.json. The second copies the data into script.json under profiles. Model, version and character ID must agree. The current cast catalog supplies appearance and scale. New continuity keys override earlier values.

New templates precompute travel, shot cameras and base lighting. Use `await scene.start()` before inspecting the timeline. A shot takes the nearest camera distance across its full duration. Close actors get detailed clothing and hair, medium actors omit small details and distant figures use simplified silhouettes. Street facades, the passing vehicle, rain and directional shadows follow shot distance. Set `autoDetail:false` in createScene to force full detail. Set `cacheCurves:false` for runtime-dependent paths. Existing authored copies can opt in by reviewing and merging the template changes.

## Verify and hand off

Fill production/action-checks.json before a full render. Each cut needs measured action or a reasoned hold. A climb needs vertical travel and planted soles. A push needs a measured hand-to-handle gap while the door moves. Draw props and emit their real sockets through drawActionProp. Check the two sides of an interaction independently. Run `python -B -m pipeline.produce roblox PROJECT --stage preflight` to exercise the build checks without encoding. Follow the [action gate guide](../../../character-engine/roblox/three/PRODUCTION.md#action-checks-before-encoding).

Follow [rendering](references/rendering.md) and [quality control](references/quality-control.md). Check strict stills, the layer sheet and one Normal preview of the difficult action. Inspect contact and release, phone-size expressions, muted comprehension, audio sync and cache status. Use [troubleshooting](references/troubleshooting.md) to correct the earliest failed frame. Recheck the adjacent cut.

For template changes run `python -B "$skill/scripts/verify.py"`. It uses temporary projects and writes the [review sheet](../../../character-engine/roblox/three/evidence/skill/library.jpg) plus frame settings and source hashes. Review evidence before updating instructions. For authorised builds check the exact encoded candidate through Gateway. Report the file, digest, checks, remaining limits and approval state. Never publish on a preview request.
