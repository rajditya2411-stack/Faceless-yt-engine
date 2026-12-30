# Roblox Characters

Sixteen original Sculta avatars for the Character Engine. Each model has separate named parts for the head, torso, arms and legs. GLBs contain geometry and materials in a standing bind pose. [The catalog](catalog.json) records meter-scale joint pivots and the shared renderer applies the stand, wave, walk and run motion.

[View the full cast sheet](cast-sheet.png)

| Group | Characters |
| --- | --- |
| Adult women | Mara, Tess, June, Nadia |
| Adult men | Leon, Ivo, Kiran, Malik |
| Older men | Renn, Venn |
| Older women | Edda, Suri |
| Boys | Max, Oli |
| Girls | Nell, Iris |

The [Emori Films compilation](https://www.youtube.com/watch?v=4ss4NG3e_BI) and [individual “In This Town” Short](https://www.youtube.com/watch?v=9fdatJUfNbY) are format references. The models use original outfits, materials, face geometry and silhouettes. Children are shorter with larger heads relative to their bodies. The older characters have distinct hairlines, glasses, and facial details.

Use the production Python environment with NumPy and Pillow. Node runs the bundled Sculta CLI. FFmpeg is required for the motion test. From the workspace root:

```powershell
python character-engine/roblox-characters/build_library.py
python character-engine/block-avatar-test/render_avatar.py --character mara
```

The first command rebuilds all models and the cast sheet. The second accepts any ID in the catalog and writes that character's white-background motion test to `trial vids/`.
