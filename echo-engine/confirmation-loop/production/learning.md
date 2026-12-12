# Production Learning — ECHO 02: Confirmation Loop

- **Project:** `echo-engine/confirmation-loop`
- **Candidate:** `echo-engine/confirmation-loop/renders/gateway/render-jq_7dz3c/candidate.mp4`
- **SHA-256:** `edfdc5a1212e38e4f3c9237d456c3cc75dc43f023b8b0a6d0ff88c7f99b579ea`
- **Target:** `YT-videos/echo-02-confirmation-loop.mp4`

## Key Lessons

1. **Ordinary-Caption Boundary Rule for Shot Transitions:** `validateTimeline` enforces that shot-level `transition` (`shutter` / `push`) only sits on boundaries where both outgoing and incoming shots use `captionOwner: 'ordinary'`. Placing a `push` transition into `S02_Bridge` after a `motion`-owned `S01_Hook` failed boot validation, whereas placing `transition: { type: 'push', axis: 'x', direction: 1, duration: 0.18 }` on `S05_ToneAndVerdict` (following `ordinary`-owned `S04_FilterAndWeight`) passed cleanly.
2. **Quality Cue Timing vs. `widgetEntrance`:** When declaring `qualityCues` (`stageRectToOutput`) for `widgetEntrance`-driven panels like `evidenceLog` (`bridge-log` at `4.07s–4.52s`), `sie-guidance.json` may flag `cue_without_visible_change` if the cue `at` timestamp precedes the bulk of the opacity/slide delta. Always cross-check `shot-XX.jpg` before/after frames (`3.43s` vs `4.77s`) and start the cue `at` when the widget begins visibly entering.
3. **Preview Preflight + Production Workflow:** Running `pipeline.produce echo confirmation-loop --stage preview --times ...` caught timeline/contract errors immediately and validated `motionText` on `S01_Hook`, `S03_Reveal`, and `S06_MirrorPayoff` prior to the 662-frame render.

## Canvas 2D revision

The original encode is pinned in the [ECHO quality boundary](../../boundary.md). The revised candidate is [render-u1qoo2qr](../renders/gateway/render-u1qoo2qr/candidate.mp4), SHA-256 `1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b`. Technical refining, cue sampling and Normal reuse passed. Playback with sound remains pending.

On the next explanation shot, inspect the first frame and the spoken cue together. Put a meaningful prior state in view immediately. Use a routed move to connect it to the changed evidence, and make the destination visually acknowledge arrival. The high-contrast timestamp at 4.65 s registered in the final encode where a pale-on-Paper entrance had been too subtle in the earlier revision. Keep the original right-side filter and weight hierarchy as a useful arrangement when the story needs it.
