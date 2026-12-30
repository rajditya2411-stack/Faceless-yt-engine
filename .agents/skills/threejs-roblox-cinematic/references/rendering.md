# Rehearse and render

Run from the repository root after the [one-time setup](../../../../character-engine/roblox/three/README.md). Use the actual project slug and keep its renderer explicit.

```powershell
$env:PYTHONPATH="character-engine/roblox/three/.deps;."
$slug="token-rehearsal"
python -B -m gateway.quality sie brief "character-engine/roblox/$slug"
python -B -m pipeline.roblox $slug --check --stills --strict-checks
python -B -m pipeline.roblox_visuals $slug
python -B -m pipeline.produce roblox $slug --stage preview
```

Before visuals write production/visual-checks.json with times in seconds and faces keyed by stable performer ID. Pick visible close-ups and one hard action per cut. Inspect stills/contact.jpg and layers.jpg. Read production/sie-preview.json. Optional draft and preview profiles suit blocking. Return to production for a reusable preview. Do not promote the silent examples to delivery.

For an authorised final use the same Normal command with --stage build and the production or ultra profile. Supply original sound cues or a verified local mastered audio source. Check total audio length, captions, H.264 frame count and AAC duration. Keep the exact candidate in trial vids, run Gateway and record the matching review packet. See [production handoff](../../../../PRODUCTION_HANDOFF.md). User approval to adopt Three.js and approval of a particular reel are separate decisions.

## Normal preflight and resuming

Use the [production checks and recovery guide](../../../../character-engine/roblox/three/PRODUCTION.md) before a full render. Declare intended face moments, moving blockers and grips. Keep the production profile for reusable captures. Set budget.maxCaptureMs and budget.maxTotalSeconds from measurements on the intended hardware when enforcing a time budget. Omitted limits only record timings. Read the fingerprinted preflight.json and inspect any zero or missing face counts. Resolve warnings before build. After an interruption repeat the same command so verified frames can resume. Keep the Gateway packet and its hashed master together with the project.
