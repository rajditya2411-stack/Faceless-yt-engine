# Selwick B22 shop builder

Run from the workspace root with Python 3.11, Pillow, Arial Bold and the pinned Windows Sculta CLI.

    python -B dronecity/selwick/builder/build.py
    python -B dronecity/selwick/builder/test_builder.py -v
    node sculta-upgrade/render_orbit.mjs full
    node sculta-upgrade/render_orbit.mjs street
    node sculta-upgrade/render_orbit.mjs open
    python -B dronecity/selwick/builder/compare.py

The last four commands use the existing Chrome WebGL proof viewer and its default output location. The Python builder accepts --config and --out. Start with shops.json. Center, width, height and shop IDs correspond to the authored B22 shells. Keep them aligned with the survey. The seed controls window and display variation. Edit trim independently using palette names from build_film_sets.py. The café and bindery support an alternate stepped parapet and a configurable bay count.

## Reading a build

Read sculta-upgrade/phase-two/current once. Its text names the verified directory with full.glb, street.glb and manifest.json. The manifest maps each variant and cell to cells/<digest>/cell.sculta and cell.glb relative to the output root. Identical source reuses strict exports. Both variants use the same print shop. Street omits neighboring mullions and transoms. The assembly step assigns trim colors, adds the textured sign, groups the entrance parts and verifies the reloaded file. Only a successful generation replaces current.

The B22 cluster replaces the corresponding print shop, neighboring frontage and pavement in a shot. Overlaying the complete cluster on the existing city would duplicate those surfaces. The shop interior derives from the existing Phase 4 print shop source. The neighboring façades provide exterior context. The city survey and approved assembly remain the references for the wider district.

Manifest positions are survey metres, Z up. GLB coordinates are [x,z,-y]. P_door is a parent at the hinge. Apply a local Y rotation from zero to −90 degrees in glTF. The manifest includes static and open collision bounds, sockets and the prop movements. Move the decorative pieces prefixed with each photo half alongside that half. Nell's standing and reach checks use the existing mesh bounds, sole height and arm length. The actor animation and final hand contact test belong to the production runtime.

## Validation scope

The builder checks the individual solids, assembled part IDs, normals, textured board UVs and image references, the registered floor and pavement seam, windows and lamp supports, doorway clearance and the camera approaches. The camera tests cover three static sightlines up to the subject approach. The assembly round trip uses the named GLB hierarchy directly. The single-solid Sculta load path flattens transforms. The old previewer displays base colors and applies the hinge pose for inspection. Texture sampling and continuous actor and camera motion belong to Phase 3.

The matched views measure five WebGL captures per camera on SwiftShader including PNG conversion. The full and street variants both issue four draw calls per capture. Their shared entrance image matches pixel for pixel. The lower-detail export saves 1,080 triangles and 30,192 bytes. The timing samples show mixed results. Use full detail at the shop and reserve the lighter variant for background shots.
