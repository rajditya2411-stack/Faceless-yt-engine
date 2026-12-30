# Production log • Selwick Stories — The Lantern Rule • 01 Green Lamp

15 December 2026. Source project character-engine/roblox/lantern-01. The user liked the first cut and saw room for improvement. Treat it as a baseline. [Twenty frames from the staged reel](green-lamp.jpg) run left to right, then down. The film is trial vids/roblox--lantern-01--render-xw7cqsd7.mp4.

## Adaptation decisions

Read the 30-page Three Serials PDF with the bundled pypdf runtime. Story One's premise, characters and backstory are on pages 1–3. Episode 1 starts on page 3, finishes on page 4 and shares that page with Episode 2. The audience sees the top lamp go dark, a vessel veer and the horn interrupt the night. The grounding belongs to Episode 2. The opening dark ring and the distant lit ring are evidence for later episodes. Both must be there before anyone explains them.

Tess Marlow is a new tenant, age 29. Renn Aldous is her landlord, 74. The catalog IDs are tess and renn. Only Tess narrates. The adaptation used a pounding headache and the light showing through closed eyes to explain her choice. The line about enjoying the relief gives the viewer a reason to relax just before the reversal. A later episode should remember that she acted without knowing what the light did.

## Source and workflow

- voiceover.py created nine numbered takes in data, using the existing local Kokoro model and af_heart. The voice was synthesized in connected passages. Timings below are from data/lines.json after trimming and FFmpeg tempo changes.
- mix.py used 24 kHz audio, seeded filtered noise, a sparse harmonic bed, gull-like calls, stair and impact cues, ticking and layered horns. The last spoken word of the switch passage ended at 34.60. The click at 34.61 and second transient at 34.68 lead into near silence. A faint horn starts at 40.88. The final horn uses 105, 139, 211 and 278 Hz components from 51.85 to 54.44. The end title starts at 54.45.
- prepare.py derived the WebGL loader, actor transforms and encoder from house-counted-three. film.js contains the custom set, camera paths, shader controls, projected glows, graphic titles and captions. prepare.py assembles scene.js, index.html and render.py. Its string extraction depends on the older project layout. Use the generated files directly when creating a new episode.
- The performer GLBs come from the original Sculta cast. Lamp Stair, the room and harbor were custom local WebGL geometry. The full Golden Hour city was not loaded for these shots. This enabled a clear sightline between the 14 windows, tank and boat. Future city extensions should register actual survey anchors.
- Tokenizer and production notes were generated alongside the episode. The local renderer ran --check --stills --stage preview, then --stills --stage build. It rendered 720 × 1280 camera frames and delivered a 1080 × 1920 upscale. The 55-second cut contains 20 shots and 1,650 frames. The synthetic voice and music mix was reviewed in sections. Continuous final playback approval remains pending.

## Performance map

| Seconds | Synthesis speed | Tempo | Intention and picture |
|---|---:|---:|---|
| 0.18–4.85 | .91 | .91 | Tell the strange rule plainly. Travel up the green staircase to the unlit tank. |
| 6–9.62 | .99 | .90 | Mild disbelief. Rent envelope changes hands. |
| 11.5–19.47 | .94 | .88 | Recall the warning. Follow the climb, then let “All night” land over the lamp. |
| 21–23.31 | .89 | .86 | Ask why. Let the shrug and departing creak answer. |
| 25–30.80 | .95 | .98 | Physical discomfort. Hands to temples, green wash, 11:40 on the clock. |
| 32.17–34.60 | .89 | .93 | Admit the decision. Synchronize blackout with the click. |
| 38–40.94 | .83 | .84 | Brief relief. Lie back in moonlight. Listen for the first horn. |
| 43–47.64 | .95 | .84 | Recognition turns to alarm. The ferry changes course. |
| 49.75–51.30 | .86 | .83 | Say the final line quietly, leaving three seconds for the approaching bow and horn. |

The actual camera cuts in seconds are 0, 3.6, 6, 9, 11.5, 15, 18.7, 21, 24.7, 28.5, 31.5, 33.1, 34.65, 37.8, 41.5, 44, 47, 49.6, 51.8, 54.45 and 55. These marks belong to this performance.

## What failed and how it was repaired

1. At preview size the handoff was clipped, Tess was out of the overhead bed shot, her mouth still smiled during danger and 11:40 was cropped. Widened the two-shot, corrected the root rotation, changed the mouth transform for worried expressions and reviewed the insert again. Hand-to-prop contact is still approximate. Improve it with a wrist attachment and frame-specific contact tests.
2. The first full master measured −12.2 LUFS. The clock still lost its final digit near the lens. The revised clock camera moves from [1.38,1.49,2.99] to [1.41,1.26,2.67] toward [1.4,1.19,.6] at 42 degrees. insert.py captured the corrected 90 frames and composited the three-second insert while applying −1.8 dB. The final MP4 clock was checked at 30 seconds.
3. A verification call lacked canvas_lint.warnings. Corrected the payload and reused the available encoded bytes. The final report matched the staged MP4 and showed −14.0 LUFS, −3.9 dBTP, 55 seconds of both streams. Frames 1634–1649 were flagged as dark. The sampled end card was deliberately navy with the title.
4. Gateway packet render-xw7cqsd7 recorded SHA-256 3b776ce9dd626934cacfaa82cdfc8ce02cd17c970d999e1c368e393004a0f87f. Review and learning notes live in the episode packet and production folder. The original render-ka2v871a first mix was retained separately. The matching final file is also available as renders/Green-Lamp.mp4.

For a new reel, take the level of care from this process and choose new camera positions, emotional beats, sound palette, story props and durations from its own source.
