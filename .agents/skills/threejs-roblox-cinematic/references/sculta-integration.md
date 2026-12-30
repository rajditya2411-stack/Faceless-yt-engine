# Load Sculta sets

The [world loader](../../../../character-engine/roblox/three/world/index.js) accepts selwick, home and school. The authoring module also accepts selwick-street. For street work copy the pinned sculta generation and variant from the [street configuration](../examples/rainy-street/script.json). Declare interiors in rooms. A generation or GLB digest mismatch indicates the source and manifest disagree. Restore the pair or rebuild from source using the [world guide](../../../../character-engine/roblox/three/world/README.md).

Sculta survey data is Z up. The importer converts it to stage coordinates relative to threshold. Inspect scene.set.sockets, props and cameraRoute after loading. Avoid a second axis swap. For Selwick the authoring aliases shop-entrance and door-handle resolve to stand and grip. Check actual shoulder distance for the selected actor and facing.

The frame state callback can return {drawer:ramp(f,12,35)} in school. Inspect the resulting layout.blockers. Place the camera outside walls and keep a moving door's arc clear. The API supplies bounds, not automatic pathfinding. Use Sculta for architecture and shared scenery. Direct actors, light and cameras in Three.js.
