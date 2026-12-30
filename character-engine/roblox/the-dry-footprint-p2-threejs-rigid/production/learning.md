# Learning Log — The Dry Footprint: Part 2 (Rigid Revision)

- **Project:** `character-engine/roblox/the-dry-footprint-p2-threejs-rigid`
- **Packet:** `render-szba5wih` (`6d242a4367eedcaa6ff5e0a62c00ee43830a0c4871341be2ea93cb013b1fd71d`)
- **Status:** Pending user review (do not approve or publish until user replies `uploaded`).

## What Worked

1. **Local `rz` helper inside `rigid-actor.js`:** Avoided modifying shared `runtime.js` so baseline `render-wgb5jc9w` and other Roblox projects stayed untouched while enabling brow tilt, mouth flip (`worried`), and straight arm roll.
2. **Pre-rasterized offscreen warrant & stamp sprites:** Bit-exact determinism across all 49 forward/reverse seeks in `--strict-checks` (zero Skia anti-aliasing jitter).
3. **Contact-sheet-first iteration caught 6 framing issues before encoding:** Lifting `coatEdgeMesh` above stair step #6 (`y = 1.12`), widening `S01a`/`S04b`, pulling `S05d` back into the clear gap between stove and table, swapping `S03b` camera to `-X` unobstructed profile, and softening `drawSteam` per-puff alpha (`alpha / sqrt(count) * 0.65`) eliminated the glowing white dot look.
4. **One focused preview + one full build:** Preview cleared `8/8` face probes (`141–573 px`), `0` QA warnings, and `270×480` phone-size check before running a single clean `5m 50s` full encode.

## Keep for Future Rigid Roblox Reels

- Reuse `rigid-actor.js` whenever classic straight single-block limb silhouettes are required.
- Always inspect `S03b`-style contact shots from the side of the **reaching arm** (unobstructed profile) so hand-to-prop contact reads cleanly before motion begins.
- Normalize steam puff alpha against `sqrt(count)` and curl puffs diagonally upward from `y + 10 px` above the surface so plumes read as translucent wisps instead of point flares.
