# Phases 5–8 follow-up

## Sculta sets and lighting

Selwick, home and school reuse the pinned Sculta assets. Enable `background:true` for walking background figures and an inexpensive moving ground shadow in Selwick. The figures use reusable block geometry. Their legs are staged for background distance. Keep important actors on the articulated rig. New locations can be authored as stories require them.

Three.js cinematic materials read a GLB occlusion texture's red channel and blend it using the glTF strength. Sculta's current bridge supports occlusion textures using TEXCOORD_0. The existing procedural corner shading remains available for compatible untextured materials.

## Camera and direction

The authoring API adds `establishing-wide`, `medium`, `close-up`, `extreme-close-up`, `over-the-shoulder`, `dolly-out`, `low-angle`, `high-angle`, `pov`, `dutch-angle` and `macro-insert`. Existing tracking, dolly-in and reaction presets remain available. Treat these as starting positions. For POV, author the eye at the observer and use the clue as the target. For a macro insert, pass `anchor:'clue'` to frame a named world point. Supply `path` as XYZ points or named anchors for a spline. Where authored bounds permit, set `avoidWalls:true` to stop the camera just before the nearest blocker.

Each scene should record the character's objective, obstacle, focal evidence, decision, reaction and reason for the next cut. Use the shot's `composition` object to identify meaningful checks. List cast roles in `faces`, important anchor IDs in `props`, and named endpoints with a sign in `direction`. An `eyeline` pair names an actor and their intended target. Use `safe` to override the default portrait content rectangle and `ignore` for intentionally traversed or transparent bounds. The production checker reports framing, headroom, face orientation, screen direction, eyeline and declared set occlusion. These checks use authored anchors and bounding boxes. Shot sheets still establish whether a face or prop reads clearly in the final image.

## Weather and effects

Author `effectsCues` on createScene. Each cue selects a name, a start and exclusive end frame, a quality tier and an optional world point or anchor. Available effects cover rain, snow, fog, dust, smoke, sparks, wind, lightning, puddles, splash, breath, impact, shake, motion streaks, flicker, silhouette, focus, dream and memory. The puddle and lightning treatments use wet shading and exposure. Wind moves particles independently of the authored moving foliage. Use the optional `speedRamp` value on walkTo or sample the exported speedRamp curve for props and custom paths.

The low tier reduces particle counts and uses cheaper lighting approximations where applicable. Off is the zero-cost fallback for controls that already change a shader uniform or camera value. The world study measures capture and transfer for each tier on a fixed test set and checks output after an out-of-order seek. Individual medians are sensitive to machine load. The measurements do not replace full production timing.

The [world study results](../../../world-study/stills/world-checks.json) cover all three locations, ten looks, fourteen surfaces, nine finishing controls and twenty effect presets. The camera study passed its focus, reaction and SwiftShader seek checks. The five skill examples rendered without warnings. A separate two-frame baked-map shader probe measured a decrease of 90.86 across the summed mean RGB channels. That probe verified shader sampling and strength with a synthetic map. The GLB importer expects an embedded TEXCOORD_0 map. These checks reused the studies and did not trigger a new comparison encode.
