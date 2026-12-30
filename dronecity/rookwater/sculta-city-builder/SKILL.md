---
name: sculta-city-builder
description: Build a planned film city from a metric blueprint using Sculta. Use for district geometry, connected streets, movable hero props, street-level framing proofs, and named GLB exports for Character Engine.
---

# Build cities for Character Engine

Read the supplied city blueprint. It owns the city boundary, district IDs, heights, street and rail connections, and story anchors. Work in metres and Sculta Z-up. Sculta exports glTF Y-up, which maps the authored point (x,y,z) to (x,z,-y). Keep the common world origin across district exports. Entrances and actor ground marks use the local bank elevation.

1. Run [the blueprint validator](scripts/validate_blueprint.py) on the supplied JSON.
2. Build the requested pilot at its survey coordinates. For Rookwater use the Lantern Steps pilot. Leave a continuous walking route from the tram shelter to Nell's porch, a clear view of the lit window, and separate nodes for anything the film moves or dims. Read [the build contract](references/build-contract.md) for named exports and evidence.
3. Show the editable Sculta-Pipe, strict GLB export, isometric view, and two eye-level views. Include an existing block avatar at the correct scale. Stop after the pilot when the brief calls for review before expansion.
4. When the approved scope includes the complete city, build streets and crossings first, then district parcels and landmarks, then film sets. Keep stable district IDs. Use repeatable modules for background lots and distinct rooflines, setbacks, materials and entrances for film locations.
5. Deliver locally as source plus a city GLB or a district manifest whose assets share world coordinates. Keep camera markers and prop-state notes beside the source. Author light, animation and camera motion in the video renderer.

Run the bundled Sculta CLI from the repository root.

```powershell
node sculta-main/bin/sculta.mjs eval --strict --scene --out <scene.glb> --render <proof.png> --view iso <scene.sculta>
```

Use the existing WebGL viewer or the supplied [camera script](scripts/street_still.py) for eye-level perspective. The city build does not require publishing or video encoding.
