# Direct a performance in a new location

## Start from the choice

Write four short sentences. What does each actor want? What gets in the way? Which movement makes the choice irreversible? Who reacts? For the station study a courier must send a parcel before departure. The receiver hesitates. Both hold it, the courier withdraws, and the receiver absorbs the weight and looks up. The viewer can track one red box through the cut.

Use the repository root and production Python 3.11 with Pillow, NumPy, Playwright and Chromium or Chrome. Set CHARACTER_BROWSER_EXECUTABLE for a specific browser. FFmpeg and ffprobe need H.264, AAC and loudnorm. The portable skill supplies directions for a checkout containing pipeline/roblox.py, character-engine/roblox/runtime.js and the roblox-characters catalog and models. Keep this project depth.

```powershell
$py = "$env:USERPROFILE/.faceless-shorts/venv/Scripts/python.exe"
$ep = "character-engine/roblox/new-scene"
if (Test-Path $ep) { throw "Choose an unused slug" }
New-Item -ItemType Directory -Path "$ep/production" -Force
foreach ($f in 'index.html','scene.js','script.json') {
  Copy-Item -LiteralPath "character-engine/roblox/starter/$f" -Destination $ep
}
```

Write production/brief.md. Keep character-roblox-3d-v1. Run `python -m gateway.quality sie brief <project-directory>` before shot-plan.md. Use tokenizer/tokenize.py with --engine roblox --quality-format character-roblox-3d-v1 --json and the script, or --text with the actions for silent work. Save production/tokenizer.json. Define a local cast by exact catalog IDs or unique descriptions. For revisions use the original project. Never import an old soundtrack by copying its data folder.

## Blocking and contact

The character-engine/roblox/platform-transfer/scene.js example uses these functions from ../runtime.js. Coordinates are metres, +Y up, default facing −Z. Rotations use radians. aim takes vertical FOV in degrees. Frames start at zero. Use absolute time on both sides of a cut.

```js
import {actor, walkToStop, perform, ramp, grip, point, handoff, aim, wordFrame} from '../runtime.js';
// Inside the frame callback, after loading the actor once with await actor(selector)
const {position, legs} = walkToStop(end, yaw, .94, Math.min(f/64, 1));
const pose = perform(rig, {position, yaw, legs, target:caseCenter, right:angle});
const tip = point(root, grip(rig, 'right', angle));
const sharedCenter = handoff(send, receive, f, 110, 130);
```

Here end is the floor mark, root holds the same basis and offset as the body, and send and receive are centers computed from opposite grip faces. The example starts from two different cast meshes with equal shoulder heights. For another pair recompute arm pitch and standing marks before blending. A blend cannot repair separated hands.

| Frames | Evidence to require |
| --- | --- |
| 0–64 | Four steps along local −Z. The support sole stays at floor height with fixed horizontal coordinates. A swing clears by up to .075 m. Put the eyes on the partner, then the parcel. |
| 55–88 | Pull the offering arm back .19 radians, hesitate with the other arm and reach again. Keep the near hands in front of the torsos. |
| 89–109 | Cut on extension. Keep the axis, wrist direction and one case. For a wide witness use index.html?wide in this study. |
| 110–130 | Both palms contact the .44 m case at x ±.22 m, y 1.3311 m, z .36 m. Check both world-space gaps below .001 m. The aperture between wrists must be readable at phone size. |
| 131–194 | Release the sender. Show the receiving arm dip by frame 155, recover and settle. One owner remains. |
| 195–239 | Gaze returns to the sender. Check the silhouette, mouth and parcel while the train moves. |

Run `python -B -m phase3.verify` to test these frames, check gaze direction against the target (cosine above .995), stationary feet, caption timing helper and reverse seeking, and reopen the original Green Lamp. The grip is a measured hand-end anchor. Check mesh intersections visually even when the anchors agree.

## Set and light

Sketch a plan with floor height, action marks, sight lines and lens. Build one floor, a far wall or horizon, one depth cue and one practical. Use box with six-digit hex colors, pack once, then draw the mesh each frame. Keep moving props in separate local meshes. Use a city only when the action needs one. For Sculta preserve survey origin, metre scale, IDs and named anchors. Check a known separation in metres and keep the source-to-world transform with the shot plan. The catalog importer assumes baked rigid meshes. Flatten unsupported hierarchies before loading.

| Situation | Check at both ends of the move |
| --- | --- |
| Daylight | Start light({night:0}). Keep the eyes distinct from hair and the pale side of the face off the brightest sky. |
| Interior | Use a motivated local source, e.g. light({source:[0,2.9,1.1],power:1.4,night:.21}). Separate hands from similarly colored walls. |
| Night | Raise night toward 1 and place a practical near the action. Check both eyes and the jaw when the practical switches off. Keep the background darker. |

Depth-tested geometry handles opaque occlusion. A projected label or glow needs a separate visibility test. project returns screen x, y and forward depth on a 720×1280 canvas. Reject depth ≤.05 and offscreen points. Test the eye-to-anchor segment against nearer opaque blockers, or put the mark into the geometry. Compare clear, partially hidden and fully blocked frames. Suppress hidden overlays. Inspect every foreground crossing. The station's first opening post covered the courier and was removed.

For an authored blocking box, import `visibleAnchor` from `../visibility.js` and include that file in the project's dependency list by copying it locally and updating its runtime import, or use the shared module and run --rebuild after changing it. Pass the exact camera eye used by aim, world target and an array of {lo,hi} world-space boxes. Draw the label and glow only when the returned pixel pair exists. The helper tests one anchor. For wide signs check all corners and clip partial coverage or render the sign in 3D. Run `python -B -m phase3.lighting` for the clear, blocked and restored control.

## Voice and clock

Choose silence, dialogue, narration or a supplied local performance. Set script.json audio to a project-relative track. Mix voices and ambience first. sounds rows are [frame, Hz, durationSeconds, gain]. Preview can be silent. Gateway builds need audible material. Match a verified alignment using wordFrame(words, line, lowercaseWord, occurrence) with zero-based lines and one-based occurrences. Each word needs w, line, s and e in seconds. Mark uncertain words estimated. Use a verified phrase boundary instead when precision is unavailable. Store caption pages as {start,end,text} in frames, end exclusive. Split if text exceeds 620 px. Mark every extra project-relative dependency in assets. Treat a long quiet interval as a review cue. Keep it if an action or sound earns it.

## Run and recover

```powershell
& $py -B -m pipeline.roblox new-scene --check --stills
& $py -B -m pipeline.produce roblox new-scene --stage preview
# Only for a commissioned build after checking the preview
& $py -B -m pipeline.produce roblox new-scene --stage build --out "YT-videos/new-scene.mp4"
```

- After interruption rerun the identical command. Completed JPEGs in renders/<input hash>/frames are reused. A partial frame is replaced atomically. Use --rebuild for a suspect cache or after a browser change.
- Audio edit: replace the local track, realign changed speech and update captions, cuts, samples and total frames. An overlong track fails. Check again and rerun preview. Changed inputs create a separate cache.
- Isolated fix: sample the failing frame and neighbors, change only the local pose, asset or camera, rerun checks and compare the same frames. Review the complete edit after the fix.
- The build stages a new candidate in trial vids and writes a default Gateway packet with normal-review.json. Review the exact file and shot sheets, record critique and learning, and leave playback pending until verified. Follow gateway/review/README.md. Read production/sie-preview.json and the packet quality trace. The scene callback can return quality.contacts (active grip gaps in metres), quality.bounds (left, top, right, bottom), quality.centerInView and an optional measured quality.visible flag. Inspect occlusion by eye when only projection is available. Keep the SHA in critique.md. Resolve sie-feedback.json only from playback. Show candidate and feedback hashes for explicit approval before sie approve. No publishing by default.

