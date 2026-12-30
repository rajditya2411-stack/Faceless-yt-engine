# Normal Character Engine

Start here for original animated fiction with the established Character Engine cast. Use [the art direction and poses](../design/README.md) and bind speaking, listening and reaction poses to the script. Use authored motion for framing, occlusion, pose changes and any articulated parts a shot requires.

| Route | Working starting point |
| --- | --- |
| Painted or Stitch-designed 2D sets | [Dry Footprint](../dry-footprint/production/brief.md), [Stitch scene and props](../dry-footprint/stills/stitch-scene/index.html), and the [Remotion workflow](../README.md#produce-through-normal). |
| 3D sets with a moving camera | [Vey Cut and the Bell Bridge opening](../other-end-opening/README.md). The WebGL scene can use pose crops placed in the 3D set or [articulated 3D Mara](../other-end-opening/sculta-mara/README.md). |

For a narrated Remotion preview, run this from the workspace root with the production Python environment.

```powershell
python -m pipeline.produce character dry-footprint --stage preview
```

Code drives pose changes, framing and camera movement. The existing Remotion still workflow uses held poses. The 3D opening has its own per-frame camera and articulated model renderer.
