# Selwick • Suri Wash reference

The 36 × 72 m slice [522,284,558,356] includes the market edge, raised crossing, washhouse, adjacent shop edges and coral lane. It is located in the original survey coordinate space at z6. Copy the construction pattern into the full B43 crop when commissioned.

- [Editable Sculta](B43-washhouse.sculta) and [named GLB](B43-washhouse.glb)
- [Overview](overview.png), [walking approach with Nell](walk-eye.png) and [aligned story view](door-eye.png)
- [Strict summary](strict-summary.txt) and [named node and camera inventory](validation.json)

The preview is a static scale and sightline proof. The running renderer uses diffuse key and fill, simplified opaque materials, and an open door. Transparent panes, the hung cloth, movement and production evening lighting belong in the full pilot. The avatar is composited as shared 3D geometry in the review render and has its own catalog GLB.

From the repository root, with Python 3 and Node 22.15 or newer:

```powershell
python './sculta-city-builder skill/sculta-city-builder/examples/selwick/build.py' dronecity/selwick/city-blueprint.json sculta-main/bin/sculta.mjs character-engine/roblox-characters/models/nell.glb
```

For a copied folder, substitute your paths for the script, survey, CLI and avatar. The command regenerates the example files in place. Use `build.py` for reproducible parametrized changes or modify the emitted Sculta source and invoke the CLI directly. To refresh the two proofs and GLB validation after a manual export, run `node render.mjs B43-washhouse.glb /path/to/nell.glb` from the example folder. The renderer writes alongside the GLB. The script expects the repository's static Sculta GLB layout and flat base colors.

