# Golden Hour street review

Open [the matched camera comparison](golden-hour.jpg) and [the location views](locations.jpg) before designing a street. The right column of the comparison is the Selwick target. The earlier sample demonstrates Sculta syntax and scale. Judge visual finish against these images. In this repository inspect out/selwick/golden-hour/build.py for geometry and preview.py for the WebGL shadow pass. The recipes below also work in a separate workspace.

## Extend a recurring city

Start from the latest accepted assembly and its survey. For Selwick Stories use the Golden Hour assembly as the visual baseline. Check existing cells and interior coverage before creating a new place. Match the story list to REUSE, EXTEND, NEW or VERIFY. Keep returning landmarks, building names, window positions, transit colors and sightlines recognizable. For each addition record its parent district, block, unique site ID, footprint, threshold XYZ, adjacent walk node, entrance direction, hero prop anchors and cameras. Give proposed parcels an available footprint and connect both ends of new links. Check route lengths, grade, collisions and visibility again. Preserve independent source layers so multiple stories can share a street without duplicating it.

The Selwick Golden Hour GLB already contains Phase 5 and the enhancement layers. Load it once. For moving film sets, replace conflicting static parts by stable name and attach new details to the correct state. For example hide poster lettering and the portrait with the torn paper while keeping the pins. Check both states in the actual film renderer.

## Build the finish into geometry

- Start with three frames from the intended route. Use a wide establishing shot, an oblique walking approach and a close story view. Lock eye, target, lens and aspect for the comparison. Include portrait 9:16 with the native cast for reels.
- Give the road a readable edge, correctly spaced paint, crossings, drainage and pavement joints. Put street furniture in the strip outside the mapped walk. Keep curb ramps, corners, doors and the camera corridor free. Ground every base at its local elevation.
- Vary groups of trees, lamps and benches with deliberate gaps for reveals. In Selwick, use a narrow trunk and overlapping stepped low-poly crowns in three greens, a planter rim, slim dark posts with warm lanterns and timber seat slats. A 4.3 m streetlamp and a 0.48 m bench seat are useful scale references. Change species, rhythm and furniture finish by neighborhood.
- Sample actual wall planes after setbacks. Carry detail around corners and onto visible side and rear faces. Break long luminous strips into narrow framed bays, transoms, piers and doors. Add projecting sills, varied window lighting, roof returns and a few occupied upper windows. Check oblique views for floating frames and depth flicker.
- Show the trade at a glance. Suri Wash uses striped teal canopies, folded colored towels behind glazing, flower boxes and tile courses. Leon Print has a legible plum fascia. The market uses produce crates, contrasting canvas and pinned notices. Use the district palette and vary neighboring shops. Keep each interactive entrance openable.
- Give close evidence an actual readable design. At phone size verify the missing person's face, name, pins and tear. Check that joining the two photo pieces visibly identifies the mother. Treat these as separate acceptance tests from building appearance.

## Light, export and inspect

Use warm directional sunlight, cooler sky fill and a graded horizon. Render a sun-space depth map and filter the comparison over neighboring texels, or use the host renderer's equivalent shadow system. Keep the shadow region close to the walking camera and widen it for aerials. Check contact under awnings, window boxes, shoes and trees. Apply restrained distance haze. At dusk keep a soft interior bounce and warm practicals on faces. Preserve dark shapes and avoid broad glowing window slabs. Match the time of day to the story.

For Sculta 0.4.6, split large generators into named layers before the 4,096 statement ceiling. Golden Hour used batches of 2,800 solids. Run strict scene export per layer, then assemble at identity in survey coordinates. Verify unique names and compare the original anchors after reimport. Deliver lighting code or a viewer alongside the GLB so the lighting can be reproduced.

Before delivery, inspect the actual rendered frames. Fix blank stretches, identical repeated bays, geometry floating off stepped walls, blocked sightlines, lost silhouettes, unreadable clue props and dim faces. Repeat the same camera after repairs. Return a matched comparison, a short walk or ordered frames, and the story angle with the action before and after. Report any remaining defects and which views were tested. For a limited pilot stop at the commissioned crop.
