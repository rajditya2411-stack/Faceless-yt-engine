# Construction and verification

## Survey to set

For Selwick, `blocks` own bounds and district IDs, `massing` and `public_spaces` own footprints, `nodes` hold absolute XYZ and `roads` and `walks` connect their endpoint IDs. `sites` supply building footprints, door locations, layout, props and camera eye/target pairs. `routes` give ordered nodes. Preserve those IDs in source and a cell manifest. On another survey, identify the equivalent fields before building.

- Sample the terrain at nodes, seams and thresholds. Connect ramps to local grades and keep surface offsets consistent. Use actual road width and walking clear width. Align crossings end to end, curb cuts with stripes and both sides of a cell seam. Verify the independent networks and run the intended walk after assembling exports.
- Reserve the whole film view corridor, including foreground and reverse. Use lower detail outside that view. Separate shop fronts into wall panels around real holes. Model frames, rebates, lintels, sill projections, corner returns and opaque stair partitions. Props with independent states or pivots get independent named solids. Use separate render/collision surfaces if your consumer requires them.
- Variations should follow use. Shop widths follow trades, yard walls follow service access, roof changes follow stairs and spans. Distinguish districts through ground textures, form, roof and light. Keep the camera eye around character scale, with lens and target from the active shot plan.
- For evening, balance cool sky fill with warmer visible lamps and soft interior bounce. Check face readability at final framing. Seek gentle contrast at the door between interior and street. Verify casts and thresholds in the same model used for evidence.

## Local Sculta 0.4.6

Run through Node with the bundled checkout. Preserve the CLI's relative imports into `lib` and `wasm`.

```text
node sculta-main/bin/sculta.mjs --version
node sculta-main/bin/sculta.mjs spec --dialect pipe
node sculta-main/bin/sculta.mjs eval --strict --scene --out block.glb --render overview.png --view iso --size 950 block.sculta
```

Put `units("m")` in the source. Use `--scene` to include every named part. The overview is a preset view. For arbitrary cameras and avatar lighting, load the exported GLB in a scene-aware renderer. The reference includes a Node software renderer for simple Sculta materials. Prefer your established renderer when the proof requires transparency, animated props or physically motivated lighting.

Validate GLB magic, scene, mesh names, bounds and axis conversion after import. Compare at least two separated anchor points and check adjacency between world-positioned exports. Test the feet against the sidewalk and count the prop states after roundtrip. A strict mesh pass verifies per-solid topology. Check assembled clearance, gaps, intersection and visual quality separately.

