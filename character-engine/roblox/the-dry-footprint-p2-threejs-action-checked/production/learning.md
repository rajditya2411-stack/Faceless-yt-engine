# Learning Log — The Dry Footprint: Part 2 (Action-Checked Rigid Edition)

- **Project:** `character-engine/roblox/the-dry-footprint-p2-threejs-action-checked`
- **Packet:** `render-wt4lvrp6` (`16ca4145228b922760cd4cac97adfbbb7e916b6960b1cfdd39bdfea384d09e4b`)
- **Status:** Pending user review (do not approve or publish until user replies `uploaded`).

## Key Bugs Caught & Resolved

1. **Shared `rigid.js` open-mouthed `'shocked'` bug (`head_mouth` bounds missing):** `runtime.js` only records GLB bounds for `head_eye_*`, `*_arm_hand`, and `*_leg_sole`, leaving `b.mouth` and `b.head_mouth` both `undefined`. Falling back to `mouthPivot` when `face.gap > 0.02` immediately activated the open-mouthed shocked box (`mouth` face probe jumped `549 → 1,995 px`).
2. **Expression torso lean vs. rigid arm reach:** In `S07`, `expression: 'determined'` adds `0.045 rad` forward torso lean (`face.js`), pushing Edda's rigid shoulder slightly past the `0.03 m` tongs grip limit. Using `expression: 'neutral'` (matching `part2-rigid-preflight`) brought the grip error down to **`1.32 mm`**.
3. **Matte dry patch vs. pale tile:** Dropping print height to `0.0018 m` with low-emissive warm desiccated-stone tones (`#887F72`/`#665E54`/`#3E444A`) makes prints read genuinely as dried patches *in* the wet surface rather than white tiles sitting on top.
4. **Preflight + preview discipline:** Passing `--stage preflight` caught both `tenseCuts` `worried: true` and Edda's `determined` lean in under 30 seconds before spending any encode time.
