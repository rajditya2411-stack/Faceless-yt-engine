# Sculta Mara

Mara is an original low-poly adaptation of the Character Engine's copper-bob lead. Her 61 named meshes include bevelled clothes and boots, a copper bob, facial features, an earpiece, and a separate radio. The GLB contains the standing geometry. The film renderer reads [motion.js](motion.js) for the articulated performance, so playing the GLB by itself shows the bind pose.

The feet use alternating stance and swing targets with two-segment leg solves. The radio arm solves toward a target near her mouth, with a separate prop attachment for orientation. A small torso and head turn follows the voice from the far bank. The face has simple blinks and dialogue-timed mouth motion. No pose images are loaded in the Sculta cut.

## Shot and sound plan

| Time | Camera and performance |
| --- | --- |
| 0–8 s | The street-height quay shot establishes Vey Cut and Bell Bridge. |
| 8–13 s | A following track shows Mara walking toward the podium and slowing into her turn. Heel and splash sounds follow the footfall cadence. |
| 13–25 s | A push toward Mara at the podium. She raises the radio for the west return, lowers it, then turns toward the far bank and calls back to the girl. |
| 25–30 s | A look across the bridge toward the low bank on the girl's reply, then the title. |

## Build

From the repository root, use the existing Sculta checkout. Strict evaluation verifies the character geometry before export.

```powershell
node sculta-main/bin/sculta.mjs eval --strict --scene --out character-engine/other-end-opening/sculta-mara/mara.glb character-engine/other-end-opening/sculta-mara/mara.sculta
python character-engine/other-end-opening/render_opening.py --sculta-mara --audio character-engine/other-end-opening/opening-mix.wav
```

Use the production Python environment with Playwright, NumPy and SciPy. Chrome and FFmpeg render the 1280 × 720, 24 fps cut to `trial vids/other-end-of-the-bell--vey-cut--sculta-mara.mp4`. The earlier crop-based MP4 has its own filename.
