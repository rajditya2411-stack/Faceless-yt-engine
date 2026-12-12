# The Other End of the Bell

A 30-second, 1280 × 720, 24 fps camera test for the opening at Bell Bridge. The scene reads the current [Vey Cut GLB](../../dronecity/vey-cut/vey-cut.glb), uses the established female lead PNG poses for Mara, and composites them at their 3D position with depth testing. The pose crops are held and swapped on dialogue and reaction cues.

| Time | Picture and sound |
| --- | --- |
| 0–8 s | Street-height tracking shot up the west quay. The bell tower and the far bank emerge through rain. |
| 8–16.1 s | Move across the bridge toward Mara. The west return answers normally. The east return times out. |
| 16.1–24.9 s | Push in on Mara as five knocks and a girl's voice come through. Mara asks which side she's on. |
| 24.9–30 s | Look across to the low bank on the girl's reply, then cut to the title. |

The test uses a local WebGL renderer for camera motion, since the existing Character Engine episode compositor is built around stills. Temporary Kokoro voices and procedural rain, static, knocks, and bell sounds accompany the abridged script scene. The camera moves, rain and canal animation are time-driven. The city geometry and original Character Engine assets are loaded from their existing paths.

To rebuild from the repository root, run this with the existing production Python environment, Chrome, local Kokoro models, and FFmpeg.

```powershell
python character-engine/other-end-opening/render_opening.py
```

The test MP4 lands in `trial vids/other-end-of-the-bell--vey-cut--opening-preview.mp4`.
