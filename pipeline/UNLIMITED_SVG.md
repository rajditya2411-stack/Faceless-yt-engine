# Using Unlimited-SVG in a short

Minimalism, Neubrutalism, ECHO and Roblox use the same project-local asset location. Generate each illustration before previewing or encoding. The converted SVG lives under `assets/unlimited-svg/` inside the project and is covered by the normal render input fingerprint.

## Convert a graphic

Install the inference environment from the [Unlimited-SVG README](https://github.com/baidu/Unlimited-SVG#inference) on a compatible Linux and NVIDIA machine. The official scripts load Baidu's model and its custom Python code. The production environment only needs Python and Pillow. The converter supports the official Transformers script and the local vLLM server.

```powershell
# Official Transformers runner in its own model environment
python -m pipeline.unlimited_svg roblox selwick-photo lantern.png --name lantern-sign --infer-hf /path/to/Unlimited-SVG/infer_hf.py --python /path/to/svg-venv/bin/python

# Start the official vLLM server first. Use the documented served model name.
python -m pipeline.unlimited_svg echo my-story map.png --name harbor-map --server http://127.0.0.1:8000/v1

# Use this when inference runs on another machine or in the hosted demo.
python -m pipeline.unlimited_svg minimalism my-story --name harbor-map --import-svg output.svg
```

For Neubrutalism, select `neubrutalism` with the same options. Reuse frozen assets across renders. The converter validates the output before saving, refuses to overwrite existing assets without `--replace`, and accepts self-contained static SVG with local fragment references. Embedded images, scripts, animations, stylesheets and external references are unsupported. If a generated file fails validation, simplify the artwork or export static paths and presentation attributes from a vector editor.

## Draw the graphic

In the project entry module, preload and decode the asset before exposing the scene for capture. The import below applies to the default project depth for Minimalism, Neubrutalism and ECHO. Roblox projects sit one directory deeper and use `../../../shared/svg-assets.js`.

```js
import { loadSvgAsset } from '../../shared/svg-assets.js';

const harborMap = await loadSvgAsset(import.meta.url, 'harbor-map');

// Use inside a shot's drawing callback.
ctx.drawImage(harborMap, x, y, width, height);
```

In Roblox, `play(spec, scene, { overlay(ctx, frame, state) { … } })` draws on the composited 2D canvas after WebGL and before captions. For a physical print or sign, use the decoded image as a texture on the project's geometry. Check perspective, ownership and occlusion in the rendered shot.

Use the storyboard as direction for staging and lighting. Convert the signs, maps and inserts that benefit from editable paths. Check close-up crops after conversion, especially faces, text and clues. Render the Normal preview to check composition and motion at phone size.
