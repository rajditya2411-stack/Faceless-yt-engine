---
name: roblox-reels
description: Create original block-actor performances in a shared 3D world, direct silent action or voiced stories, and preview WebGL shots through Normal. Includes a Selwick continuity preset and legacy episode recovery.
---

# Roblox reels

Work in the faceless-shorts-skill repository. Read AGENTS.md and choose the Roblox route. Record the requested format, source rights, scope and cast. For original work use the [performance guide](references/performance.md). For discovery or handoff use [kickoffs](Antigravity-kickoff.md).

1. Write the objective, obstacle, choice and visible reaction before choosing assets. Run `python -m gateway.quality sie brief character-engine/roblox/<slug>` once script.json exists. Check reviewed examples before the shot plan. Block the hardest action in metres and frames. Pick a new room, exterior or approved Sculta location. Respect the brief's narration, dialogue or silence.
2. Start new work from `character-engine/roblox/starter`. Keep only the local scene, cast, script, audio and props in the project. For hero reels and Selwick serials, follow the [Astra Roblox Craft standard](../astra-roblox-craft/SKILL.md) (procedural micro-grain, wet puddle roughness, PCF shadows, smooth hardware, pleated curtains, dedicated clue inserts, multi-pass weather, and `15–20+` tight cuts). Use the shared runtime and `python -m pipeline.produce roblox <slug> --stage preview`. Review a short wide and close proof before a full build.
3. Read production/sie-preview.json and verify risky states at the new shot times. Check gaze, planted soles, visible contact and release around the cut. Test captions and the action muted. Listen for clipped words and dead air. Explain long quiet beats that carry story information. Record corrections and verify the staged digest. Stop at the requested stage. Never publish without explicit authorization.

## Required straight limbs

Use the classic block silhouette for all Roblox reels on both renderer routes. Build each arm and leg as one rigid straight block. Rotate arms at the shoulders and legs at the hips. Keep the limb straight throughout walking, running, climbing, reaching and carrying. Hands, shoes and cuffs may travel with the block. Omit visible elbow and knee joints, seams and pads.

Choose the rigid performer before blocking. Verify the silhouette from the actual camera at the widest swing, strongest contact and most exposed angle. If a grip or step misses, move the root, change the shoulder or hip angle, or reposition the prop. Inspect the frames around contact and release before encoding. Ask for an explicit style exception before using a bending rig in a reel.

## Direct a two-part story

Use the requested story ID and part from the named batch. Its cast, text and ending take precedence over an older serial preset. Keep the other part private. Map every source shot to a spoken cue, visible action, sound cue and final frame range. Allow more than one cut per source shot. Read the recorded durations before deciding cuts. Check the spoken text against the selected part. If the shot sheet skips a panel, design the missing angle from the written action. For comparison cuts, give the new build its own slug and preserve the other artist's project, renders and delivery.

1. **Establish a visual target.** For the opening, hardest action and ending, place the reference and actual phone-size frame side by side. Check silhouette, subject size, camera side, foreground, background depth, practical light and palette. Record a concrete discrepancy, revise the pose, camera or material, then look at the same frame again. Record any remaining difference. A similarity score cannot approve a shot.
2. **Make cause and effect visible.** For each important verb inspect the approach, contact frame and consequence. Keep the grip anchored through the cut. Compare a fixed point on the prop with the hand in world space. Check silhouette and intersections separately. At full speed with sound off, verify the viewer can identify who moved, what changed and who noticed. Replace holds that rely on narration alone.
3. **Test the clues.** Give each planted clue a clean read with captions on. At 270 × 480 check the whole word or shape, the distinguishing color and the matching detail when it returns. Check the widest part of a swinging prop's arc. Keep an intentional silhouette confined to the story beat that calls for it. Stop the first part on the unresolved action.
4. **Review the actual release.** Listen for the sound of the action on its contact frame. Inspect the encoded phone crop at each cut and on both sides of the reveal. Record one before/after frame pair and the remaining limits in production/learning.md. Keep preferred examples tied to explicit feedback.

## Faces and eight-stage proofs

The cast looks down local negative Z. For a face aimed at a world target use `ry(Math.atan2(-dx,-dz))` where the delta runs from the eyes toward the target. At a table along X, the left actor turns toward +X at −π/2 and the right actor toward −X at +π/2. Check the eye line from the actual camera. Use a three-quarter reverse angle for each reaction. Keep a back view when it tells us what the actor sees. Check eyes, brows, mouth, expression and skin highlights on a 270 × 480 crop at entry, midpoint and exit.

For a new Sculta scene use the shared set adapter in `character-engine/roblox/sculta.js` and lighting in `street-lighting.js`. Inspect the actual scene imports and render calls for inherited projects. Record which set came from Sculta, which geometry was built locally and which renderer ran. Compare blockout, model, color, texture, material, lighting, weather and grade at identical times and camera poses. Inspect changes in the intended surfaces, especially wet ground, glass, skin and clue edges. A file name or shader comment alone gives no evidence that a pass ran.

Run `python -B -m pipeline.roblox_visuals <project>` for scenes with a cumulative `window.setLayer(1..8)` selector and `production/visual-checks.json`. Supply `times` in seconds spanning the locations. For facial checks supply `faces` mapping each actor ID to reaction times. Follow Lantern 03's `window.hideFeature` hook for individual eyes and mouth. Inspect `stills/layers.jpg` and `stills/visual-checks.json`. The checker flags invisible features by measuring their pixel contribution at phone size. Judge acting, occlusion, light and intentional blinks visually. Verify the final encoded frames again with captions and overlays.

For shared runtime projects load speaking or reacting roles with `actor(id,{separateFace:true})`. Pass a `drawPart(key,geometry,joint)` callback to `perform` for feature probes. Skip only the feature named by `window.hideFeature`, then draw all other parts using the supplied joint basis and offset. Reset the hidden feature to null between probes. Never report visibility as a constant. If the face fails, fix the viewing angle, gaze or occlusion and rerun the same timestamp. Keep the report beside the contact sheet.

## Optional Selwick preset

Use one expressive narrator and silent acting when requested for this serial. Read the source privately, protect later reveals, preserve cast and city continuity. Consult the [direction sheet](references/direction.md), [pacing pass](references/pacing.md), [worked log](references/green-lamp.md) and [frame sheet](references/green-lamp.jpg) only when relevant.

For a pre-existing episode with its own render.py, use the [legacy production walkthrough](references/production.md), [checker](scripts/check_episode.py) with --tight for narrated episodes and [legacy recovery](references/review.md). Keep its recorded target and route. New frame-clock projects use the performance guide. Preserve any approved file until a replacement clears Gateway.

## Optional Three.js acting

When the project selects threejs, use the shared [rigid performer](../../../character-engine/roblox/three/acting/rigid.js) and the shared cast profiles. The articulated `act()` function and key-exchange study use bending limbs and remain timing references. For a handoff, give both actors the same world-space prop path with separate grip offsets. Declare the climb, carry, push and transfer evidence in production/action-checks.json. A Three.js full build requires the [action gate](../../../character-engine/roblox/three/PRODUCTION.md#action-checks-before-encoding).

## Optional Three.js locations and lighting

For projects that explicitly select threejs, follow the [Sculta world guide](../../../character-engine/roblox/three/world/README.md) and [three-shot example](../../../character-engine/roblox/world-study/scene.js). Declare rooms, check paths against moving blockers and place contact shadows at the feet or prop base. Choose a lighting preset for the story beat. Inspect occlusion in motion and measure optional bloom and depth blur before keeping them. Run the world checks after changing shared sets or lighting. Keep the current renderer as default pending user approval.

## Optional Three.js camera and effects

For explicitly selected Three.js projects read the [camera and effects guide](../../../character-engine/roblox/three/CINEMATOGRAPHY.md). Map each cut to a change in attention. Plan one main camera motion per shot. Keep gaze, tracking and particles on the same world path. Check the first and last frames of every cut, the focus endpoints and the reaction with effects enabled. Use the camera study checks when editing shared camera or particle code. Keep production defaults unchanged pending benchmark review and user approval.

## Experimental cinematic route

Keep the shared WebGL route for ordinary new work and preserve the renderer of existing projects. For an explicit Three.js experiment or an existing threejs project, follow the [cinematic master skill](../threejs-roblox-cinematic/SKILL.md) and its five runnable examples. A passing benchmark alone does not authorise adoption.

For Normal builds using the optional Three.js route, follow the [automated checks and recovery instructions](../../../character-engine/roblox/three/PRODUCTION.md). Preserve existing renderer selections and all pending review evidence.
