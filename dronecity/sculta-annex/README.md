# Sculta annex block

This 34 × 27 m exterior blockout is the first DroneCity asset trial. It includes the records annex facade, utility building, service court, sidewalk and street. The editable Sculta-Pipe source uses meters and Z-up. The GLB uses glTF's Y-up convention and retains 22 named mesh nodes.

## Rebuild locally

Run from the workspace root with the existing Node.js installation and the bundled Sculta 0.4.6 WebAssembly engine.

```powershell
node sculta-main/bin/sculta.mjs --version
node sculta-main/bin/sculta.mjs eval --strict --scene --out dronecity/sculta-annex/annex-block.glb --render dronecity/sculta-annex/annex-iso.png --view iso --size 1000 --draw dronecity/sculta-annex/annex-blueprint.svg dronecity/sculta-annex/annex-block.sculta
```

## Trial result

The measured Windows run took 0.78 s through Node startup, strict modeling, GLB export, a 1000 px CPU preview and SVG blueprint. Node reported 73.5 MiB peak process RSS. These figures include the Node runtime. The full supplied checkout occupies 15.3 MiB and the bundled WASM is 1.58 MiB within it. The model is 54.4 KiB and the four trial assets total 249 KiB before this README. The local setup needed no additional dependency downloads.

All 22 parts passed the watertightness check. The GLB header and scene were verified, including separate named nodes for the annex, street, court and utility building. The visible test is an exterior massing model. Interior navigation, camera recording and larger scene performance remain to be tested.

Sculta can author and export the geometry for a location. The DroneCity editor can load the GLB and own navigation, collisions and camera recording. The SVG is a technical drawing for review. DroneCity would still use its own blueprint data for locations and editor behavior.
