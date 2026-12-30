# Roblox Cinematic Engine 2.0 | Adoption audit

**Keep WebGL as the default.** The two [After Hours](../../../after-hours/scene.js) renders share the enhanced performance system, scenery, camera, sound and clock. Their similarity is useful evidence of compatibility. It gives no clear visual reason to switch. Existing projects keep their renderer. User approval of an engine change, media review and approval of feedback are separate decisions.

## Phase 11 | After Hours

[Side-by-side player](compare.html) · [Matched phone frames](matched.jpg) · [All cuts](cuts.jpg) · [WebGL](webgl.jpg) · [Three.js](threejs.jpg) · [Packet and audio hashes](comparison.json) · [Three alternating passes](benchmark.json)

[WebGL movie](../../../../../trial%20vids/roblox--after-hours-webgl--render-hmv7dol3.mp4) · [WebGL critique](../../../after-hours-webgl/renders/gateway/render-hmv7dol3/critique.md) · [Three.js movie](../../../../../trial%20vids/roblox--after-hours--render-5lgop94f.mp4) · [Three.js critique](../../../after-hours/renders/gateway/render-5lgop94f/critique.md)

Mara approaches Leon Print in the rain. A red heart on the shutter catches her attention. She presses the handle, revealing Leon with a key bearing the same heart. The six shots take 6.2 seconds. Original procedural sound combines rain, wet steps, latch, hinge, a repeated chime and a low reaction cue. No dialogue, outside assets or paid services.

| Category | Finding |
|---|---|
| Character quality | Same copper bob, green cardigan, coat, rounded hands and block silhouettes. The WebGL project uses sharedActing and the same local Three math modules for joints. Only Three.js uses its WebGLRenderer. |
| Facial acting | Leon’s sad mouth and Mara’s change from narrowed eyes to open-mouthed shock read at 270 × 480. Five explicit eye and mouth probes on Three.js passed. The automatic choice at f86 saw the shutter, so probes cover f117, 123, 156, 174 and 183. |
| Movement | Gait settles by f53. Handle contact f78–85 is within numerical roundoff in both traces. The cuff partially masks the grip. The door coasts after release. Leon raises the key and retains it. |
| Environment | Pinned full Selwick street and a custom hinged blind. Sign and shop establish location, although the interior is sparse. |
| Lighting | Cool rain, wet street and a warm practical separate Mara from the storefront. Wet highlights are subtle. The large red heart stays readable. |
| Camera | Wide approach, seal, latch, door reveal, matching key and reaction. The shutter briefly fills the fourth shot on purpose. The final push crops the hairline. |
| Performance | Normal forced builds had zero shot cache hits. WebGL took 33.79 s including 9.49 s preflight. Three.js took 37.23 s including 11.47 s preflight. A single production pair is sensitive to load. See the separate controlled medians below. |
| Reliability | Both packets passed media, edit, caption and canvas checks. All 186 frames decoded in order at 1080 × 1920 and 30 fps. The audio PCM hashes agree. Phone-size mean absolute RGB difference averaged 0.332 levels over all frames and peaked at 0.576 at f38. |
| Agent usability | The skill installer and example verifier exercise fresh projects. The custom door uses the lower-level scene API. No independent Antigravity operator test or user preference vote is on record. |

The first WebGL attempt failed Gateway at −14.6 LUFS and −0.7 dBTP. Both final builds use the revised signal with softer peaks. The original rejected attempt remains separate. Full uninterrupted playback with sound has not been attested. No release, publishing, SIE approval or renderer migration was performed.

## Measurement and interpretation

Each benchmark warms both paths and alternates WebGL then Three.js three times on Intel HD Graphics 520 through ANGLE D3D11. The unit is seconds. Normal builds include quality tracing and Three.js preflight. The benchmark uses matching inspection on the same WebGL project, switching the browser renderer only. Both use a 720 × 1280 internal capture, 30 fps clock, shared audio and libx264 scaling to 1080 × 1920. Neither time includes editorial approval.

| After Hours | WebGL capture | Three.js capture | WebGL total | Three.js total |
|---|---:|---:|---:|---:|
| 1 | 7.93 | 6.82 | 33.47 | 32.09 |
| 2 | 8.09 | 7.93 | 36.96 | 35.28 |
| 3 | 7.23 | 6.40 | 29.78 | 27.35 |
| Median | 7.93 | 6.82 | 33.47 | 32.09 |

Each renderer reproduced its own Normal candidate byte for byte in all three trials. The experimental path reuses 14 verified samples from inspection during each pass and measures 172 additional captures. WebGL recaptures all 186. This reflects the current production optimization. The timing difference includes that saving. Neither renderer reused previous shots. The maximum frame mean RGB error before encoding was 0.187 levels. One successful matched comparison does not establish visual improvement, sustained CPU-only throughput or consistent Normal build parity.

### Original baseline rerun

[Current baseline measurements and media hashes](../audit-local/summary.json) · [Street frames](../audit-local/selwick-street.jpg) · [Transfer frames](../audit-local/platform-transfer.jpg) · [Historical reference](../local/summary.json)

| Project and renderer | Capture median | Total run 1 | Total run 2 | Total run 3 | Total median |
|---|---:|---:|---:|---:|---:|
| Selwick Street WebGL | 4.55 | 25.07 | 21.66 | 27.73 | 25.07 |
| Selwick Street Three.js | 3.66 | 21.77 | 24.25 | 21.00 | 21.77 |
| Platform Transfer WebGL | 14.93 | 33.92 | 70.23 | 92.03 | 70.23 |
| Platform Transfer Three.js | 10.56 | 34.90 | 77.64 | 73.59 | 73.59 |

**Phase 1 speed gate failed on Platform Transfer.** Both pairs met frame count, audio and fidelity checks. Selwick passed both speed requirements. Transfer captured faster yet exceeded the total budget by 4.8%. Run times varied substantially, including WebGL encoding moving from 18.19 to 40.52 seconds between the first two passes. The evidence cannot isolate the cause. Keep the existing renderer, profile encoding and memory pressure under controlled machine load, then rerun. All four archived videos matched their stored hashes, but the earlier passing results predate changes to runner and cache inputs.

## Current regression evidence

All 24 Python tests passed with real browser tests enabled. Three Node suites passed. The [acting study](../../../acting-study/stills/acting-checks.json) tested 36 actions and recorded zero separation across 11 joint grip frames. The [world study](../../../world-study/stills/world-checks.json) verified 144 head positions, ten looks, fourteen materials and nine switchable controls. The [camera study](../../../camera-study/stills/camera-checks.json) checked focus, tracking, sparks, reactions and software seeks. All [five temporary projects](../skill/index.json) ran without warnings, including the object handoff. These tests verify the bundled examples. They do not independently validate unscripted Antigravity operation.

The next comparison should keep the same timing while using the experimental lighting and finishing tools to improve depth, wet surfaces and silhouettes. Require a visible preference and repeat the full Normal timing test. Complete the requested camera and effects coverage before declaring the entire roadmap delivered.

## Requirements by phase

“Partial” includes missing behavior and requirements for which the evidence only demonstrates a narrower case. A passing study does not certify all future stories.

| Section | Evidence and remaining work |
|---|---|
| 1.1–1.3 Foundation and comparison | Three 0.170.0 is pinned locally. Chrome blocks external requests. Absolute frame seeks, production clock, texture, transparency and articulation run on both projects. The benchmark records startup, load, mean/p95, capture, encoding, total, sampled working sets, CPU, backend and frame 20 draws. Windows swap counters cannot rule out paging. SwiftShader checks establish functionality only. |
| 2.1 Profiles | Draft 360 × 640, preview 540 × 960, production 720 × 1280 and ultra 1080 × 1920 passed real browser seeks on both scenes. Production upscales with Lanczos. Ultra remains optional. |
| 2.2–2.3 Optimisation and detail • partial | [Renderer](../../renderer.js) pools and instances compatible draws, culls, compiles shaders and reuses resources. Sculta batches static parts. [Resources](../../resources.js) includes atlas and per-shot level selection with disposal. Baking is available offline. The requested automatic character, building, vehicle, rain and shadow tiers are not integrated across sets. Simulated particles reuse geometry. |
| 2.4 Caching • partial | Derived models, geometry, eligible maps, camera/pose/light records and verified shots are reused. Tests exercise partial edits, corruption, interrupted capture and forced rebuilds. Global asset hashes can invalidate unrelated work. Overlays bypass caching. No general persistent cache of arbitrary animation curves and lighting resources was demonstrated. |
| 3.1–3.2 Cast and rigs | [Rig](../../acting/rig.js) uses original GLBs with rounded additions, fringe, cuffs, shoes, material changes, pelvis, neck, hands, elbows, knees and feet. Rigid compatibility remains. Detailed contour and hairstyle upgrades vary by model. |
| 3.3–3.4 Faces and continuity • partial | Sixteen [profiles](../../acting/cast.json), ten requested emotions plus neutral, gaze, blink, independent brows, visemes and transitions. Voice fields are all null. Continuity is supplied by the author. Disappointment slows blinking but has no dedicated shoulder slump. Determination needs authored posture. |
| 4.1–4.5 Motion and contact | [Motion](../../acting/motion.js) covers the seven action groups, numeric and vector layers, two-link IK, transfer, gravity, stops, hinge, drawer and pendulum. Eight injected failure classes are tested. The study checks a shared grip and the demo checks a moving door. Floor contact assumes level paths. Phone, chair and complex prop placement still need authored targets. Collision checks approximate bodies and point trajectories. |
| 5.1–5.3 Sculta | [Adapter](../../../sculta.js) preserves named geometry, maps, moving owners, bounds, anchors, sockets and routes in Y-up metres. Hash checks protect the pinned exports. Selwick, home and school satisfy the initial three locations. The wider location list remains story-driven. |
| 5.4 Activity • partial | [World](../../world/index.js) includes vehicle, lamps, plants, moving curtains, sign, motes, displays, utility boxes, benches and road details. No general walking crowd or dedicated passing-shadow system in the location kit. |
| 6.1–6.4 Lighting and surfaces | Ten [looks and fourteen surfaces](../../world/looks.js), practical light, directional and contact shadows, cached shadow depth, environment map and wet shading. Grade, bloom, vignette, grain, fog, focus and exposure are measurable controls. Surface shading uses custom approximations. Baked AO consumption for arbitrary exports remains unverified. |
| 7.1–7.2 Camera • partial | [Direct](../../camera.js) supplies eased moves, arcs, follow, shake, drift, lens changes, roll and focus. The authoring template names wide, tracking, dolly-in, arc and reaction plus fixed custom shots. Other requested angles need manual settings. No general spline or automatic collision avoidance. |
| 7.3–7.4 Composition and direction • partial | Camera axes, projection, declared blockers and close faces have checks. Full occlusion, headroom, caption safety, screen direction, eyeline continuity and prop silhouettes still require inspection. The skill prompts for decisions, notices, reactions and cuts without enforcing all six answers per scene. |
| 8 Effects • partial | Rain, fog, wet highlights, dust, sparks, wind, flashes, shake, flicker and rack focus are demonstrated or configurable. Overlay helpers add spray and steam. Snow, smoke, lightning, breath, speed ramps, streaks, silhouettes and dream treatments lack a complete tested preset and performance matrix. No per-effect low-cost fallback proof for the entire list. |
| 9.1–9.4 Skill • partial | Master, kickoff, all sixteen requested guides, extra visual guide, templates, five examples and routing from Roblox Reels, Astra and Sculta exist. The API supports walk, gaze, expression, reach and shots. The [sixteen reference images](../skill/library.jpg) await approval. Model aliases must be mapped to catalog IDs. |
| 10.1–10.2 Production | Both Normal preview and build routes exercised. Production records, tokenizer, shot plans, sound, master, traces and Gateway packets exist. WebGL stays implicit. Caption, music, receipt and historical workflows are preserved, although this silent story exercises no spoken captions or music bed. |
| 10.3–10.4 QC and recovery • partial | Tests cover models, joints, contact, timing, invalid cameras, missing frames, sampled seeks, audio, output, performance limits and recovery. Budgets require explicit thresholds. Face probes are sampled and cannot infer every hidden subject. Cleanup targets inactive scratch files on another run after seven days. |
| 11 Adoption | Comparison evidence is staged. The visual improvement criterion remains unmet and the user retains the decision. |

## Candidate and feedback approval records

These are pending review. Neither feedback file contains an adjudicated finding. The hashes identify the staged bytes only. If feedback changes, recompute its hash and obtain explicit approval before running sie approve. The renderer decision does not authorize training, release or publication.

| Item | SHA-256 |
|---|---|
| WebGL candidate | `c71c2327aba206aae99edb047c86bb2c4cddd5f225604c05e47fa4aa84984d8c` |
| [WebGL feedback](../../../after-hours-webgl/renders/gateway/render-hmv7dol3/sie-feedback.json) | `ffb03778232389bc28bd2d14c6c6f52719d72fcb8faddb09a3debc78955335b9` |
| Three.js candidate | `465770b09ce17f657419a4cf01f448a8cd6be0a0afa0bcd0c694cb819be7904a` |
| [Three.js feedback](../../../after-hours/renders/gateway/render-5lgop94f/sie-feedback.json) | `fce1311d4e88b6deae1a2b4955389cee335a3f77d9c7df2b393c43f707b0d4f4` |

## Reproduction

Run in the repository root with the [local dependencies](../../README.md). Keep other browser and encoder jobs idle during measurements. The first two commands below select the project packages and enable real browser tests.

```powershell
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
$env:ROBLOX_BROWSER_TESTS="1"
python -B -m unittest pipeline.test_roblox pipeline.test_roblox_three pipeline.test_roblox_preflight
node character-engine/roblox/three/acting/test.mjs
node character-engine/roblox/three/authoring/test.mjs
node character-engine/roblox/three/test-camera.mjs
python -B -m pipeline.verify_roblox_acting
python -B -m pipeline.verify_roblox_world
python -B -m pipeline.verify_roblox_camera
python -B .agents/skills/threejs-roblox-cinematic/scripts/verify.py
python -B -m pipeline.verify_after_hours character-engine/roblox/after-hours-webgl/renders/gateway/render-hmv7dol3 character-engine/roblox/after-hours/renders/gateway/render-5lgop94f
python -B -m pipeline.benchmark_after_hours
$env:ROBLOX_AUDIT="1"
python -B -m pipeline.roblox_benchmark
python -B -m pipeline.verify_roblox_benchmark
```

