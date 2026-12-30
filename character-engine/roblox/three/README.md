# Experimental Three.js renderer

The shared Roblox starter accepts optional `"renderer": "threejs"` and `"renderProfile": "production"` in script.json. Existing projects stay on WebGL. Use only with the shared runtime. Custom projects that issue their own WebGL commands need a separate adapter. No approved reel or project has been migrated.

## Setup

From the repository root, install the locked local browser library and the Python runner dependencies. Chrome and FFmpeg with ffprobe must be on the machine. Rendering uses the existing local Playwright browser route. No remote scripts are loaded.

```powershell
Push-Location character-engine/roblox/three
npm.cmd ci --ignore-scripts --no-audit
node authoring/test.mjs
Pop-Location
python -m pip install --target character-engine/roblox/three/.deps -r character-engine/roblox/three/requirements.txt
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
python -m unittest pipeline.test_roblox pipeline.test_roblox_three
$env:ROBLOX_BROWSER_TESTS="1"
python -m unittest pipeline.test_roblox_three
python -m pipeline.roblox_benchmark
python -m pipeline.verify_roblox_benchmark
```

For a full software-only benchmark set `$env:ROBLOX_SOFTWARE="1"` before running the benchmark. The ordinary run measures Chrome's selected backend. Results go to runs/local or runs/software. The software integration tests force SwiftShader even when the ordinary run uses integrated graphics.

## Profiles and runtime

| Profile | Capture size | Use |
| --- | --- | --- |
| draft | 360 × 640 | Blocking |
| preview | 540 × 960 | Motion and layout |
| production | 720 × 1280 | Standard render |
| ultra | 1080 × 1920 | Optional high-cost capture |

All use the original logical 720 × 1280 stage and fixed 30 fps clock. FFmpeg produces 1080 × 1920. Draft and preview sizes are restricted to the preview stage. The default capture profile stays production even during a preview so an approved preview can share frames with the build. Use the existing Normal runner, tokenizer, quality and review steps. The CLI checker remains available through `python -m pipeline.roblox PROJECT --check --stills`.

Three.js owns the optional renderer, pooled meshes, shared buffers, materials and texture state. It reuses the authored lighting equations and camera projection. Sculta retains merging by articulated owner and surface. Repeated compatible props share a rigid instance draw. Transparent surfaces stay ordered. Frustum culling happens after the shadow pass to retain off-camera casters. Identical light and caster transforms reuse the depth map. Rain uses a single reusable line buffer. Native JPEG capture skips the second canvas when there is no overlay or caption.

For new scenes, `shotLibrary(dispose)` in resources.js accepts a shot's assets through `await library.enter([{id,distance,levels}])`. Supply levels ordered by increasing `until` with unique content keys and async load functions. Measure distance at the nearest camera position for that cut. Keep the selection constant across the shot. Call enter with an empty list to release it. This is an authoring helper. The baseline scenes retain their original geometry at all distances. The atlas helper returns a bitmap and UV rectangles for small clamped props. Repeating maps remain separate.

## Cache and safety

Each project's renders/three-cache holds verified derived data. Processed actor groups, Sculta batches and small opaque decoded maps are compressed before crossing the browser boundary. Large or transparent maps use native decoding. Each shot is planned from absolute frame numbers, recording camera, pose, light and material inputs. Geometry hashes are content-based so concurrent model loads can complete in any order. Captions affect only overlapping shots. Cached JPEGs are checked against the shot manifest. The browser renders up to five frames ahead while Playwright transfers the last group. A bounded writer packs one file per shot alongside its digest index. Audio mastering overlaps browser setup. Rebuilding skips the previous shot JPEGs. Overlays bypass shot caching because arbitrary canvas effects are outside the recorded data.

Keep geometry immutable and use the shared draw API. Custom shaders, mutable external state, dynamic geometry and untracked imports require explicit integration before enabling cache reuse. Keep derived files under renders. After a job finishes, its three-cache can be removed independently of release evidence.

## Measurement

The benchmark uses both existing scenes without changing their scripts. It warms each path, then alternates three full passes per scene. Each measured pass starts a fresh browser, verifies forward and reverse seeks, mixes audio, captures every frame, and encodes with libx264. The experimental path rebuilds its shots while retaining verified sample frames from that same pass. Timings include local browser startup, input hashing, asset loading, still checks, audio, capture and FFmpeg. They exclude the editorial approval workflow and post-run file comparison.

Render time includes planning, transfer and disk writes. Per-frame statistics refer to in-browser capture. Draw counts at frame 20 include multiple passes and submitted triangles. Peak RSS sums sampled process working sets and can count shared memory twice. Windows swap counters are advisory. A mean absolute RGB difference over 2 levels on any frame fails the automated fidelity check. Inspect the contact sheets as well. Speed requires both median capture and median total time to be at or below WebGL for each scene. Passing does not change the default. Adoption requires user approval.

For plain-stage static scenery the optional authoring tool `authoring/bake.mjs` merges world-space triangle buffers and bakes directional light with box shadow blockers into the vertex colours. Use `mesh(bakeStatic(parts,{blockers}))` for fixed backgrounds. Subdivide the receiver at shadow edges. Use live lighting for moving props and Sculta surfaces. List imported authoring tools in project dependencies or generate and list the baked mesh as an asset. The measured scenes keep their existing dynamic lights.

## Local results

See [timings, file hashes and frame checks](evidence/local/summary.json), [street comparison](evidence/local/selwick-street.jpg) and [handoff comparison](evidence/local/platform-transfer.jpg). The top row is the original renderer. The lower row is Three.js. The verification module decodes both complete videos, compares the decoded audio track hashes and retains benchmark copies under trial vids. The timing runs used Intel HD 520 integrated graphics. All profiles were also checked for deterministic seeking with SwiftShader. No CPU-only throughput claim is made.

## Articulated performers

Use the [character and movement guide](acting/README.md) for enhanced profiles, pose layers, expressions, two-joint IK, contact probes and the short acting study. Existing projects retain their current renderer and rig.

## Sculta sets and cinematography

Use the [world guide](world/README.md) for the street, living room and classroom, moving props, lighting transitions, material finishes and render cost checks.

## Camera and effects

Read the [cinematography guide](CINEMATOGRAPHY.md) for camera paths, tracking, focus pulls, impact timing, particle bursts and the five-shot test.

## Experimental Antigravity workflow

The [master skill](../../../.agents/skills/threejs-roblox-cinematic/SKILL.md) covers direction, the high-level authoring API, project creation and review. Use its [kickoff](../../../.agents/skills/threejs-roblox-cinematic/Antigravity-kickoff.md) for experiments. The [frame library](evidence/skill/library.jpg) is pending user review. The five silent examples are teaching projects.

Run the following from the repository root after setup.

```powershell
python -B .agents/skills/threejs-roblox-cinematic/scripts/verify.py
python -B -m pipeline.roblox_study_benchmark
```

The verifier renders five temporary projects, checks the acting audit and seeks and records paired stills. The separate study benchmark measures one production-profile rebuild for each enhanced study, decodes the MP4, then checks each JPEG recovered in a fresh browser against its source. Cache seconds include shot planning and file restoration. They exclude browser startup, audio and encoding. Compare WebGL only on the paired scenes above. Prepared assets may already be cached for either test.

## Normal production checks

Use the [production guide](PRODUCTION.md) for the optional performance budget, face probes, audio timing, interrupted shots, scratch retention and Gateway handoff.
