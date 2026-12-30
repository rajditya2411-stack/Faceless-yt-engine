# Vey Cut

Vey Cut spans 656 × 560 m. It contains ten districts around the original story sets for *The Other End of the Bell*. The canal runs north to south. The west-bank street level is 4.4 m above the east bank. Bell Bridge is the central pedestrian crossing, with the North Viaduct and South Lift Bridge connecting the outer street grid. The Dry Stair catwalk crosses at the tail lock. The two outer bridges have detachable transfer-perimeter arms so they can be staged closed during the film's evacuation.

## District palette and architecture

| District | Architecture, color and landmark |
| --- | --- |
| Upper Crown | Limestone and warm concrete towers, projecting fins, stepped penthouses and the civic colonnade. |
| Lantern Row | Terracotta, amber and patina shop houses with doors, shop canopies, warm windows and rear courts. |
| Terrace Gardens | Olive planting, a dark teal pool, pale paved axes and copper-green pavilions. |
| North Station | A brick train hall with a clock tower and a ribbed green roof. Three platforms sit behind the concourse. |
| South Cistern | Ochre and tile rowhouses, low garages and a green tank over the square. |
| Low Ward | Short, dense blue and green shop houses around the striped market stalls and lower quay. |
| Brick Courts | Red, clay and sand perimeter blocks with projecting balconies, paved entries and planted interior courts. |
| North Foundry | Brick and slate sheds, sawtooth roofs with clerestories, chimney bands and freight containers. |
| South Docks | Painted warehouse fronts, amber cranes, pale jetties and three workboats. |
| East Exchange | Slate and limestone offices, rooftop plant, a green transit canopy and a paved plaza. |

## Districts and shot geography

| Set | Built geometry | Screen geography |
| --- | --- | --- |
| Crown Terrace | Civic hall, colonnade, plaza, high-bank housing, portable command post | Looking east from the command post puts the bell between authority and the Low Ward. |
| Records Annex | Canopied exterior, service court, and separate below-grade shelving and playback set | In the 16:9 archive frame, use the shelves to hide the door until somebody enters the aisle. Cut closer on the two reels. |
| Bell Bridge | Bridge, high-bank steps, tall open-frame tower, bell, rope, count board, and steps down to the market | A wide from the south can see both banks. During the evacuation the bridge stays empty while footsteps travel along the low quay. |
| Low Steps Market | Six striped stalls, a hatch, homes, and streets connected to the low quay | Shoot west through the stalls for a view of the bridge and its shutters. Follow the wall south toward Listening Court. |
| Listening Court | Recessed quay, retaining wall, water marks, speaking tube, and bench | Hold the far wall in frame after a call. The callback comes from below, off the angle of the first voice. |
| North Pump House | Headworks, sluice, console, hold lever, manifold, and three pump units | The gate indicators and the cast fit together along the long console axis. The roofless cutaway isolates the interior for staging. |
| Dry Stair and Tail Lock | Lower landing, 17 risers, threshold grille and handle, westbound catwalk and tail lock | From below, the grate cuts the top of the frame. From above, the stair stays out of sight until characters reach the landing. |

## Deliverables

- [Master exterior GLB](vey-cut.glb), [widescreen overview](vey-cut-wide.png), [labeled district map](vey-cut-map.png), and [three-view blueprint](vey-cut-blueprint.svg).
- [Bell Quarter close-up](bell-quarter.png) and [South Docks close-up](south-docks.png).
- [Records Archive GLB](records-archive.glb) and [preview](records-archive.png).
- [Pump House cutaway GLB](pump-interior.glb) and [preview](pump-interior.png).
- [City plan JSON](city-plan.json) with named sets, meter-scale anchors, and scene numbers.

The exterior and cutaways share a world origin. Authoring is Z-up with north along positive Y. GLB is Y-up with north along negative Z. Use the archive on its own for interior views. The master model's terrain covers it at its below-grade position. Use the pump cutaway in place of the corresponding exterior mesh group for shots inside the pump house.

The master exterior contains 3,789 named mesh nodes and 235 modeled building structures before standalone landmarks. The GLB is about 3.8 MiB. The complete folder is about 23 MiB, most of it the vector blueprint. The GLBs contain static geometry and materials. Water and gate motion are left to shot animation.

## Rebuild

From the workspace root, run this with the existing Python, Node.js and local Sculta checkout.

```powershell
python dronecity/vey-cut/build_city.py
```

The build writes the source, GLBs, native preview images, technical blueprint, and JSON plan here and uses strict Sculta validation for each export. The widescreen crop and labeled map are presentation views of the native isometric and top renders. Edit [the generator](build_city.py) for changes that need to survive a rebuild.
