# Roblox Character Engine

Use the [performance guide](../../.agents/skills/roblox-reels/references/performance.md) and [starter](starter/scene.js) for new stories with the block cast. The [shared runtime](runtime.js) draws the [rigged catalog](../roblox-characters/README.md), set and separate props on one WebGL stage. Build the location locally or use an anchored Sculta scene. Keep performance decisions in the project. [Platform transfer](platform-transfer/scene.js) demonstrates a two-person handoff. Run `python -B -m pipeline.produce roblox platform-transfer --stage preview` from the repository root.

## Sculta street sets

[Leon Print in the rain](selwick-street/scene.js) uses the Phase 2 Selwick export with the normal character renderer. To opt in, copy the `sculta` object in [script.json](selwick-street/script.json) and select `full` or `street`. The browser and Python runner both verify the GLB digest. The render key covers the selected generation's manifest, GLB and shared modules. Existing projects retain the original lighting path.

Load once with `const set = await loadSet(spec.sculta)` from [sculta.js](sculta.js). Positions are Y-up metres relative to the entrance. Use `set.sockets`, `set.props` and `set.cameraRoute` directly. For raw survey positions use `set.world([x,y,z])`. The adapter accepts the named, indexed triangle meshes exported by the B22 builder with embedded textures, normals and optional UVs. It batches repeated meshes by moving part, texture combination and opacity, baking static transforms into vertex buffers.

Call `aim` and build an absolute pose on every frame. Door and drawer values run from 0 to 1. Photo halves rotate in radians. Use `pose.bounds(name)` and `pose.center(name)` for collision and reach. Put actor performances inside the render callback so both shadow and color passes receive the same pose.

```js
const pose = set.pose({P_door: ramp(f, 46, 77)});
const handle = pose.center('P_door_handle');
return set.render(pose, f, {shadows: .8, rain: .6, wet: .85, fog: .02}, () => {
  const actor = perform(nell, {position, yaw: Math.PI, target: handle});
  return {feet: actor.feet};
});
```

Pass shot-specific options for shadow strength (`shadows`), shadow coverage (`focus`, `radius` in metres), `sky` RGB, `night`, `exposure`, lamp position and intensity (`source`, `power`), `fog`, `rain` and `wet`. Zero shadow strength skips the shadow pass. Rain is seeded by frame and the wet surface mask assumes the street lies on the negative Z side of the entrance. The dry comparison disables shadows, practical light and weather on the same cameras.

## Working motion test

```powershell
python character-engine/block-avatar-test/render_avatar.py --character nell
```

Use the production Python environment with NumPy, Pillow and FFmpeg. This command makes a white-background motion test. The first episode has a separate Sculta and WebGL route for multiple actors, set props, camera cuts, and voice-timed captions.

## First short

[The House Counted Three](house-counted-three/README.md) is a 50-second episode with a boy as Nell. See [format research](house-counted-three/production/research.md) for the reference sample.
