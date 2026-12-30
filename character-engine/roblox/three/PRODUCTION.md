# Normal production and automated checks

Use the existing project directory under character-engine/roblox. From the repository root after [setup](README.md), run these commands with the real slug.

```powershell
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
python -m pipeline.produce roblox PROJECT --stage preview
python -m pipeline.produce roblox PROJECT --stage build
```

Omit renderer for the existing WebGL runtime. Choose threejs only in an experimental project. Build stages require production or ultra for Three.js. Keep production/brief.md and production/shot-plan.md with the authoring project. Normal writes tokenizer.json and preview advice, mixes frame-based cues with project audio, captures the quality trace and hands a checked build to Gateway. A successful build stages a candidate. Review, approval, exact hashes and release receipts still follow the [Gateway process](../../../gateway/review/README.md).

## Project configuration

The following fragment extends an existing script.json with cuts, samples and the shared quality format already set. Use model IDs from the catalog. A role named Maya can use the Mara model through the authoring API. Keep the actual model in cast. The sample budget values illustrate the syntax. Measure limits for the intended scene and hardware before setting them.

```json
{
  "renderer": "threejs",
  "renderProfile": "production",
  "frames": 900,
  "cast": ["mara", "leon"],
  "quality": {
    "format": "character-roblox-3d-v1",
    "autoFaces": true,
    "shotCache": true,
    "cleanup": true
  },
  "budget": {"maxCaptureMs": 85, "maxTotalSeconds": 180},
  "music": {"path": "audio/bed.wav", "start": 0, "end": 900, "gain": 0.12}
}
```

All intervals use 30 fps and an exclusive end frame. Omit music for a premixed track. The optional Three.js music bed starts at source time zero, covers the requested interval and mixes at linear gain before mastering. A shorter bed fails. Retain audio for dialogue or a complete mix. Provide sound cues as [frame, frequencyHz, seconds, gain]. Builds require audible material. Silent rehearsals can use preview. Captions stay on the project frame clock.

## What the runner measures

- Before encoding, validate the catalog models, binary geometry and embedded texture references, pinned sets, active model loads, timeline, master length, profile dimensions and repeatable forward/reverse sampled JPEGs. A missing local dependency or browser error stops the run.
- Inspect the full frame trace for finite camera axes, subjects explicitly marked out of view, declared occlusions, invalid joints and pose jumps over 65 cm per frame within a cut. Use visibilityChecks with point and blockers containing lo and hi bounds for obstructions. Report moving targets in quality.targets. The acting audit checks gaze, joint limits, planted feet, body separation, prop handoffs and hand contact. Report props and grips for owned objects. Build blocks on warnings. Review the sampled stills for undeclared obstructions, silhouette and framing.
- The enhanced rig reports lid height and face direction. By default the runner selects a close, front-facing, open-eyed sample per actor and shot when available. It also reads production/visual-checks.json, for example `{"times":[3],"faces":{"mara":[3]}}` in seconds. For each face it independently hides each eye and the mouth and measures the changed pixels at 270 × 480. Require at least five pixels per feature with a channel change over 22 levels. These probes measure visibility and contrast. They cannot evaluate the intended emotion. For intentional silhouettes disable autoFaces and provide explicit moments for the remaining faces.
- For brief intentional occlusions keep automatic sampling active and add `"faceExclusions":[{"actor":"leon","frames":[78,92],"reason":"Hidden by the closed shutter"}]` to visual-checks.json. The interval uses absolute frames and excludes its end. Automatic selection can choose another frame within the same shot. Explicit probes under faces still run. Review the recorded exceptions in preflight.json.
- Declared contact distances in quality.contacts use metres. The full trace rejects negative, non-finite or over-30 mm values. The rig's separate hand ownership audit keeps its 12 mm grip tolerance. Declare the actual contact interval and let the hand release outside it.
- The optional maxCaptureMs limit uses the median measured reverse-seek capture including transfer. maxTotalSeconds is checked against elapsed time before encoding and again after probing the output. Total time starts after tokenizer analysis and excludes Gateway review. Missing limits leave measurements informational. Define limits from comparable runs. No new default speed limit is assumed.
- Before handing off output verify a single H.264 video stream, 1080 × 1920, 30 fps, yuv420p, exact frame count and one AAC stream. Both tracks must start and finish within one frame of the planned clock.

## Action checks before encoding

The Three.js Normal full build requires production/action-checks.json. The installer provides a scaffold. List every cut in script order, keyed by its start frame. A cut can contain checks or a reasoned `hold` when there is no action to test. Keep an explicit note in the shot plan for each promised action. The engine cannot infer an omitted action from narration.

| Check type | Fields beyond type and frames | Build condition |
| --- | --- | --- |
| walk | actor, minMetres, optional axis | Root travel reaches the minimum. Supporting soles remain within 12 mm of the declared floor and slide no more than 12 mm between frames. A swing foot must lift. Include axis y for climbing. |
| motion | anchor, minMetres, optional axis | The socket travels the minimum distance. Measure the actual moving prop. |
| contact | actor, hand, anchor | Every frame has a hand tip and a drawn prop socket within 30 mm. |
| alignment | anchor, target | Two independently transformed prop sockets stay within 30 mm. Use it for a tool and the object that it moves. |

Use named points in quality.actionPoints. The shared `drawActionProp` helper emits world coordinates from the same transform used to draw the geometry. Use an actual handle, tool end or plate socket. Provide contact and motion checks for the same working interval when an actor moves a prop. Keep the reach and release outside the required contact interval. Frame ranges are absolute and the end is exclusive.

```json
{
  "limbs": "rigid",
  "shots": [
    {"start": 0, "checks": [
      {"type": "walk", "actor": "kiran", "frames": [0, 32], "axis": "y", "minMetres": 0.17}
    ]},
    {"start": 32, "checks": [
      {"type": "contact", "actor": "kiran", "hand": "left", "anchor": "handle", "frames": [41, 68]},
      {"type": "motion", "anchor": "handle", "frames": [46, 68], "minMetres": 0.15}
    ]}
  ]
}
```

`limbs: "rigid"` requires rigid pose traces. For an explicitly approved bending style, record the user's request in styleApproval and use `limbs: "articulated"`. Both styles need action evidence. Normal previews remain available for diagnosing unfinished projects. Run `python -B -m pipeline.produce roblox PROJECT --stage preflight` for the build checks and stills without encoding. The original WebGL path retains its existing checks.

## Recover and inspect

Find the current run under renders/&lt;fingerprint&gt;. The preflight.json file records stage, timings, cache hits, face probes and checks for the latest attempt. Checked builds also retain roblox-preflight.json in their Gateway packet with the media digest. Keep the hashed master used by that packet. Each normal run holds the existing workspace lock.

Retry the same command after an interruption. The renderer checks each completed shot against its cache and each journalled frame from an interrupted shot against its digest. It renders missing or damaged frames again. A full rebuild bypasses prior frame reuse. Disabling shotCache forces fresh Three.js captures. Canvas overlays bypass shot caching. Keep reusable assets and shot packs in renders/three-cache.

On Normal runs, cleanup scans only that project's fingerprint directories and expires scratch/mix.wav, scratch/master.wav and scratch/capture.mp4 after seven days. It skips linked paths, scratch directories marked active, unknown files, completed frames, journals, caches, retained masters, Gateway packets and deliveries. Set quality.cleanup to false to suspend this sweep. An inactive project is swept next time it runs.

## Regression commands

```powershell
$env:ROBLOX_BROWSER_TESTS="1"
python -B -m unittest pipeline.test_roblox pipeline.test_roblox_three pipeline.test_roblox_preflight
```

The [camera study](../camera-study/scene.js) exercises explicit and automatic face probes. The [handoff](../token-rehearsal/scene.js) tests declared grip ownership. Use a silent preview for the latter. The [platform project](../platform-transfer/script.json) exercises the default route without renderer selection.
