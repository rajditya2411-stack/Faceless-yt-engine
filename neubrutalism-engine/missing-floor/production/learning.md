# The Missing Floor • Learning Notes

- **Packet:** `renders/gateway/render-b07v6daz` (`trial vids/neubrutalism--missing-floor--render-b07v6daz--candidate.mp4`, `sha256: b06c125ba2b2448cfdf23c5967aeee3121e04c4c5544b0f7a34fd8fc08c37679`, `25.13s`, `-14.1 LUFS`, `-1.5 dBTP`).
- **`draw(ctx, lt, dur, t, cam)` Signature:** In `neubrutalism-engine/core/engine.js`, `sh.draw` passes local shot time `lt` as argument 2 and global time `t` as argument 4 (`withCamera` also requires explicit `withCamera(ctx, cam, 1, ...)` inside `draw`). Catching this in `--check --stills` before encoding prevented broken `S04` door slides and `S06` poster animations.
- **Word Count Parity for `caps`:** Gateway's `caption_coverage` check requires `text` and `caps` to have identical whitespace-delimited word counts (`"two thirteen"` = 2 words vs `"2:13"` = 1 word). Using `"2:13"` directly in `script.json` kept exact word parity (`67` words) while Kokoro spoke `"two thirteen"` naturally.
- **Staged Delivery Only:** Per user request, candidate remains staged in `trial vids/` after passing `gateway/review/check.py review` without releasing to `YT-videos/`.
