# Selwick • the printer’s island

[Open the map](city-map.png) · [Survey JSON](city-blueprint.json) · [Read Half a Photo](../../character-engine/roblox/half-a-photo/screenplay.md)

Selwick makes its money unloading food, printing packaging and selling the view from the baths. The ferry brings in workers from the mainland. The first thing they see is a copper ring of water on six legs, high above a gap between two red chimneys. In the late afternoon the ring casts a long broken oval over the school grounds. Down on Butter Street, a child can cross from the place that sells sheets to the place that washes them.

## Read the ground

The island is the union of 40 rectangular survey blocks plus a 12 m apron around their outside edges. Use square corners at the offsets. Overall extents −12 to 972 east and −12 to 612 north. Salt water at zero on all sides. Slip End occupies the southwest notch. Boats tie alongside the stepped quay on the west face of B11. Cargo uses the southeast notch at B61. Neither requires a road off the island. Retain the northern edge in dark stone, with a rail and a continuous sea walk on the outer pavement. No through road across the water.

A block ID gives the column then row, counting east and north from zero. Survey intersections are 120 m apart east–west and 100 m north–south. Grade is constant across each contour. From Foam at +2 climb through Salt at +4 to Basin at +6. The trading shelf stays level through Butter to Crown. College is +10 and Rim +14. The steepest street is 4%. Step long foundations every 8 m on slopes, setting each shop threshold flush with the adjacent path. Heights are above local ground. Keep the aisle through W on the +6 plane.

North is up on the map. The black rectangles are the named skyline anchors. Each green court shares its block with the adjacent landmark. The numbered pale envelopes each represent a row or compound. Break the long faces into 5–8 m bays with real returns and party walls. Put service doors into the cross passages and public doors toward the named streets. The white space between envelopes within each district includes private yards. Only the mapped foot network promises public passage.

## Where people spend the day

| ID and district | Everyday use and street detail | Silhouette and light |
|---|---|---|
| D00 Slip End | Fish auction, ferry ticket apron, rubber fenders, tarred boarding and rope bollards | The comb’s three fins rake over paired sheds. Blue tubes under deep eaves |
| D01 Kilns | Packaging works and potters yard. Red clinker gutters and black railings stained with clay | Unequal twin stacks above sawtooth bays. Orange light through low slots |
| D02 Salt Pans | Reed wind fences, shell concrete and a shallow public salt garden | White drying barns under a spoked brine wheel. Milky round lamps |
| D03 East Mole | Freight exchange, galvanized rails, blue cobble and broad loading aprons | Barrel sheds end at a giant vertical cable reel. White mast pools |
| D04 Net Town | Boarding rooms above sail repair shops. Brass studs in teal shingles and a public mending green | Two sharp gables per plot, sail hall like a folded napkin. Green lanterns |
| D05 Type Hill | Print trades, post office and library reading steps. Butter brick, enamel fascia and inset shop doors | Stepped flat roofs and a tower of offset type drawers. Honey fanlights |
| D06 Butter Ward | Wholesale hall, upstairs rentals, tiled washhouse and an open auction court. Plum canvas over cream stall tiles | Ribbed butter dome behind narrow dormers. Peach bounce and warm opal lamps |
| D07 Theatre Reach | Wine terrazzo, pavement dance floor, ticket alcoves and late cafés | Brass canopies under the Lyric fly tower. Pink light grazing arcade columns |
| D08 Orchard | Low garden walls, cider lawn, benches of split timber and a clinic at B04 | Limewashed cottages rise in pairs to the pear house lantern. Low amber posts |
| D09 High School | Chalk lines lead across blue brick to the public ball court. Classroom cloisters enclose windbreak gardens | White observatory slit above flat gyms. Cool strips under the eaves |
| D10 Cistern | Housing over basalt plinths. Shallow water stair and level side paths beneath the reservoir | The open copper Halo tank rises 54 m above grade. Turquoise reflected light under its rim |
| D11 Cliff Baths | Towel kiosks, violet slate terraces and glass windbreaks | Bow windows face the sea below a fan of diving platforms. Pearl skylights |

## Getting around

The JSON keys identify objects. Bounds are closed rectangles in metres, points are absolute XYZ, cameras give eye and target. Street and walk edges reference node keys and carry full widths. R and F denote independent road and foot graphs. All edges permit travel in either direction except during directed bus playback. A route is an ordered list of nodes. The graph splits at road junctions, while foot crossings pass over vehicle links without letting walkers transfer to the road network. Convert a Sculta world point to glTF as (X,Z,−Y) once. Catalog models already face glTF −Z, which is survey north.

- Butter is the 10 m market spine. Two 3.25 m moving lanes leave shallow loading margins. Keep carts out of the two raised crossings. Other ordinary streets are 8 m. Give the 3 m walks centered 7 m off the street axis continuous pale paving, flush zebra ramps and dark curb returns. Keep the final 6 m to a corner clear. The 37 ordinary blocks each have a north–south cut and east–west cut through the court. The three film blocks route people around working premises.
- The green pier service runs west on Butter then south along Capstan to the B11 ferry apron. Place its westbound sign at (488,306,8.4). The coral loop descends Lime, enters the bus lane eastbound behind W, climbs Whey and turns west at College. Use a short single-deck bus. Stop its south-facing passenger door at x540, with a flush boarding extension to the kerb. No standing vehicle in the through view until part four.
- At 1.4 m/s the two long walks take about three minutes each. Cut on matching awnings. Ivo has 264 m to travel after the call. His arrival follows the marked time cut. Hold the bus for about 25 seconds of story time once the cloth lands. The bluff sends him west along Butter, away from the departing bus.

## The four sets

**P • Leon Print, B22.** Start here. The door faces north at (300,288). The street is five metres beyond the threshold at the foot node. The framing glass sits at the child’s eye line, with the till a metre west. A 0.9 m high counter separates the customer bay from the cutter. Access the staff side around the east end. Put the key hook there. The private stair leads to Nell’s home above, unseen. Keep the space above the ledger clear to z9.2 for the overhead. Hide the photo seam under the left brass rebate of the frame. The opening and reverse share exactly one frame transform.

**M • Butter market, B42.** Follow post 250 m east along the south walk over Galley and Lime. The board is two metres west of the west gate, out of the 4 m opening. A low crate supports the stall phone. Leave the central sightline from the fruit stall through the west arch to the apron of W completely clear, including hanging prices. The east gate leads to the same rear produce aisle. Stage the crossing from behind Nell, never flipping north and south during the tear.

**W • Suri Wash, B43.** Iris comes south 24 m via iris and returns with Nell along girls. The 18 × 20 m building has one opaque east stair bay, a western bank of round doors and a central folding aisle. The stair rises to the unseen flat above. Give both doors flush sills and a recessed waiting ledge beside the front jamb. At x540 the front glass and open rear door line up with the bus. Put cloth hooks at x538.5 and 541.5, z8.35. The 3.2 × 2.3 m damp sheet hangs from z8.35 to 6.05, covering the only transparent rectangle. Keep the glass surround and both flanking shops opaque at this angle. Suri hangs the high edge, Nell spreads the bottom and the door swings inward behind the slack cloth. Nell returns west on home via the Press crossing, 264 m.

**B • Coral stop, B43.** Follow escape 31 m from the front threshold through the rear opening to the pad. The last 11 m run outdoors through an uninterrupted yard. A painted flag sits to the right of frame when looking north. No shelter, bins or opaque ad panels. Give the bus cream folding doors and a coral belt legible through both openings. Match the wheel hiss across the cut back to the front step.

## First build after approval • B43

Build the Butter frontage on B43 between Lime and Whey, through the bus lane, with just a shallow opposing market gate and board for the reverse. The review crop is [480,280,600,360]. Keep the survey origin intact. Use the annex’s named parts, Vey Cut’s separate interior treatment and the Rookwater sample’s strict Sculta export as precedents. Separate the sheet in its folded, hung and dropped states, door leaves, sign, poster corners, bus and actors. The stock walk cycle covers the approach. The two-person lift, turn, seated knees and prop attachments need authored poses.

Review at eye height, with the actual catalog cast, in portrait. Supply matching clear and covered frames plus one continuous walk. No aerial view can establish this trick.

1. Start at M.spot, eye z7.30. The lilac silhouette and red cap must separate from the tile. Read the bike notice and MISSING at insert distance. Show that a cart can clear the crossing before Iris steps out.
2. Walk north across the raised stripes. Reveal the co-op shutters, drain, stall hem, bakery steam and displaced reflections in order. Keep the faces lifted by warm sky bounce inside the door. Check for floating soles and clipped awnings.
3. Lock W.threat at z7.58. Before the lift see the coral belt through both openings. After the lift repeat the identical lens and move 0.5 m either side. No departing silhouette or bus colour should leak through. Show the loose edge lets Nell out without exposing the yard.
4. Reverse to W.inside. A blue sleeve must cross clear glass before the cover. Finish at B.board to prove the rear exit and boarding pad share the same ground. Show the view back to the dormer from W.step.
5. Return the strict export log, named-node inventory, eye-level stills and walk for user review. Pause expansion here. Particular risks are cloth opacity, real door clearance and the bus turn at Whey.

## Reproduce the checks

Run `python plan.py` followed by `python map.py` in this folder with Pillow and Arial available. The first writes the JSON after checking graph connectivity, routes, grades, site containment, non-overlap, corridor clearance and central sightlines. The second draws the map from that file. These checks cover plan geometry. Actual lens framing, silhouettes, reflections, turning clearance and cloth motion await the pilot.
