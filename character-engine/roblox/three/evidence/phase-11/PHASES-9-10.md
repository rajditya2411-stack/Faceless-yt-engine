# Phases 9–10 follow-up

## Authoring package

The [master skill](../../../../../.agents/skills/threejs-roblox-cinematic/SKILL.md) and [Antigravity kickoff](../../../../../.agents/skills/threejs-roblox-cinematic/Antigravity-kickoff.md) lead to the same installer used by the verifier. It creates a fresh, local project with script, stage, authoring code, production brief and a shot-plan scaffold from the authored cut ranges. The updated verifier installed and ran all five shipped examples with no warnings, including the object handoff. Its [reference frames and source hashes](../skill/index.json) still await creative approval. The reinstall was exercised in this checkout through the local toolchain. Antigravity itself was not run as a separate operator.

## Normal production

The full Three.js trace now retrieves ordered frames in bounded browser batches. The preflight rejects declared contact gaps beyond 30 mm, validates known Sculta GLBs and permits a reasoned, actor-specific interval for intentional face occlusion. Explicit phone-size face probes bypass those exclusions. The stricter rig grip tolerance stays separate. [Production documentation](../../PRODUCTION.md) records the usage and recovery behavior.

The existing unit and recovery suite ran 25 cases with four browser cases skipped in that command. The dedicated five-example browser run and the Normal preview exercised the changed paths. The focused preflight suite subsequently passed all ten cases, including damaged frame recovery, invalid contact, intentional face exclusion, explicit face failure, music boundaries and output timing.

The installed [reaction rehearsal preflight](../../../phase10-rehearsal/renders/7be2c377a040ec4f17a0/preflight.json) recorded 60 frames, three passing phone-size face checks, no preflight warnings and a verified H.264/AAC output. The [phone-size stills](../../../phase10-rehearsal/stills/contact.jpg) show the caption inside its window and the reaction close-up. The [preview advisory](../../../phase10-rehearsal/production/sie-preview.json) caught the deliberately simple synthetic mix at −19.6 LUFS. This preview is timing evidence. Its current mix would require a mastering review for delivery.

The original After Hours WebGL and Three.js Gateway MP4 and feedback files were checked again against their [recorded hashes](comparison.json). This reuses the paired build evidence and the saved benchmark. No repeat full encode was needed for this follow-up. The new preview checks establish the current preview path, while the archived packets establish the prior full-build handoff. Creative review of a release candidate remains a separate step.
