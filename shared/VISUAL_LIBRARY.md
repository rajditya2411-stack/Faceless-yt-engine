# Visual evidence library

Choose a component only after deciding what the audience needs to see—**there is no widget-count or `50/30/10/10` quota**. When a bespoke `registerEntity`, `drawCityWorld`, `drawIllustratedMap`, or kinetic-type sequence communicates the beat better, author that instead of forcing a boxed panel.

**Minimalism · `repeatCountMatrix(ctx, bounds, options)`.** Adapted from Video 10’s year grid. Pass `{ columns, rows, total, progress, value, highlight }` (`columns` or `cols`). Verify counter and progression readability at phone size.

## Connectors and transfers

Import from either engine's `core/motion_graphics.js`. Min uses restrained strokes and Neu uses inked, accented routing. Draw the links before the nodes.

| Component | When to use it |
| --- | --- |
| `routedEvidenceChain(ctx, nodes, links, options)` | Connect several visible states, such as claim → city response → printed decree. A node has `id` and `bounds`. A link has `from`, `to`, and independent `progress` from 0 to 1. Pass live node bounds and optional `bounds`, `clearance` and `obstacles`. The result contains a path per link. An empty path means that link could not be drawn. |
| `trackedArtifactTransfer(ctx, from, to, p, draw, options)` | Move the **same** note, pass, or parcel between two slot rectangles. Pass stage bounds and intervening obstacles. The draw callback gets live bounds and progress. The result contains `arrived`, `blocked`, and the route. Update the destination only when `arrived` is true. If blocked, change the staging or provide a deliberate alternate shot. |
| Existing single-link and handoff tools | Use `swissHairlineConnector` or `inkedSignalConnector` for a single link and `alignedEvidenceHandoff` or `layeredPanelHandoff` when only the anchor matters. |

The shared geometry helpers in `shared/evidence.js` include `edgeAnchor(bounds, toward)`, `routeConnector(from, to, obstacles, clearance, bounds)`, and `anchoredMatchCut(from, to, p, anchor)`. Routed geometry returns an empty path when blocked. The normalized match-cut anchor defaults to center.

## Motion, cuts, and transitions

Both new treatments take `(ctx, bounds, progress, drawFrom, drawTo, {axis})`, with `axis` set to `'x'` or `'y'`. The callbacks receive the Canvas context and stage bounds. Apply the treatment to story graphics. Leave captions to the engine after the transition.

| Component | When to use it |
| --- | --- |
| `sharedAxisCut` | Carry direction across related states. Min shifts and softens each layer around the cut. Neu keeps the ink solid during the shift. Optional `direction: -1` reverses the travel. |
| `evidenceShutter` | Reveal a new layer or comparison behind a moving boundary. Min uses a fine edge and Neu uses an inked blade. |
| Existing entrances and shot transitions | Use `maskedEditorialReveal` or `controlledStickerEntrance` for a component entrance. Use the engine's existing shot transitions for standard cuts, slides, and wipes. |

Use `cueReveal(t, at, duration)` from `shared/evidence.js` for clamped eased progress from absolute narration time.

## Widgets and props

The six additions ship in **both** engines with the same data contracts and distinct styling. They take `(ctx, bounds, data)`.

| Component | Data and visible behavior |
| --- | --- |
| `newspaperFront` | `masthead`, `date`, `headline`, optional two `columns`, and `published` for the emphasized headline state. |
| `banknotePlate` | `issuer`, `denomination`, `serial`, `signature`, and `signProgress`. This is an illustrative banknote. Supply story-specific artwork when the historical appearance is evidence. |
| `merchantTerminal` | `title`, `amount`, `waitingLabel`, `confirmedLabel`, and `accepted` for destination feedback. |
| `imprintPress` | `title`, `stroke` from 0 to 1, `stock`, `mark`, and `imprinted`. Trigger the imprint when the head reaches the paper. |
| `filmstripEvidence` | `title`, up to four frame objects with `label` and optional `draw(ctx, bounds)`, and an `active` frame index. |
| `shippingManifest` | `title`, `record`, `destination`, `description`, `inTransitLabel`, `arrivedLabel`, and `arrived`. |

Each engine gained two connectors and transfers, two motion treatments, and six widgets and props. The existing shared evidence props also received detail and hierarchy refinements. Existing engine widgets gain a clearer header treatment and stronger Neu display typography through their shared drawing primitives.

### Existing shared props

Import these eight props from `shared/evidence.js`. Drawables use `(ctx, bounds, palette, data)`. Bounds are `{x,y,w,h}` in logical scene pixels. The palette is `{surface,subtle,border,ink,accent,font,weight}`. Use the current engine palette on every draw so shot-level palette changes take effect.

| Family | Story data |
| --- | --- |
| `documentStampKit` | Title, rows, and optional stamp. |
| `ticketPassKit` | Title, route, detail, and record code. The striped stub is illustrative. |
| `paymentArtifact` | Title, amount, reference, and status. |
| `crtControlKit` | Display label and active control state. |
| `parcelCargoKit` | Cargo or tracking label. |
| `mapMarkersKit` | Normalized marker positions and border paths. |
| `vehicleSilhouette` | Car, van, or aircraft. |
| `venueStageKit` | Airport, studio, or arena. Optional title. |
### Existing style-specific widgets

Import from the selected engine's `core/motion_graphics.js`. These exports take `(ctx, bounds, data)`.

| Minimalism | Neubrutalism |
| --- | --- |
| `annotatedMacroPlate` takes a prop drawing callback, title and notes. | `statefulDeviceScreen` takes tabs, active tab, rows and active row. |
| `evidenceComparison` takes two columns with label, value and note. | `arcadeLightGrid` takes labeled cells and the active cell index. |
| `focusedEventTimeline` takes label/value items and a focus index. | `physicalControlPanel` takes a state label and pressed state. |
| `processHandoffDiagram` takes from/to labels, source/target state and progress. | `incidentStatusBoard` takes rows and an active row. |
| `routeBoundaryComparison` takes normalized borders, markers, route and progress. | `dispatchRouteConsole` takes from/to labels and route progress. |
| `changingEvidenceLedger` takes rows and an active row. | `broadcastScoreboard` takes label/value items and the active index. |

## Design references

- Use visible ports and right-angle routes to keep links readable around labels and panels. [yWorks edge routing](https://docs.yworks.com/yfiles-html/dguide/polyline_router/)
- Use shared direction when the next state continues the same action. [Material shared-axis reference](https://developer.android.com/reference/com/google/android/material/transition/platform/MaterialSharedAxis)
- Use alignment, restrained color, and asymmetric grouping in Min. [Swiss visual design history](https://www.aboutswitzerland.eda.admin.ch/en/swiss-style-forever-the-story-of-a-graphic-design-tradition)
- Use dark ink, flat accent bands, and offset shadows to establish hierarchy in Neu. [inpsStudio Neubrutalism system](https://labs.inpsstudio.com/DLS/neobrutalism)

## Production sequence

1. Run the tokenizer with the intended engine. Read literal evidence and library suggestions separately. Connector, reveal, and match-cut guidance appears under choreography.
2. Write the focal object, state change, spoken cue, and reason for every entrance or handoff into the shot plan. Keep a stable object ID across changes of surface.
3. Reveal using `cueReveal(t, Wd(word, line), seconds)`. Give the viewer time to read the source and let the destination react only after the flow reaches it. Hold the result steady.
4. Keep the existing gateway order. Use the exact encoded candidate for review and record any remaining visual failures before release.

Run `python gateway/review/check_library.py` with the project Python environment for browser proofs. Proofs are written to `gateway/review/library-proofs/`. Each engine's `library-showcase/` project uses the normal audio generation and render commands.

## Showcase storyboard

| Shot | Focal evidence | Narration cue and visible change |
| --- | --- | --- |
| S01 | Departure stage, aircraft and Gate A pass | Establish the airport and show the pass at the hook. |
| S02 | A17 on an annotated pass or check-in screen | Reveal the original record on “recognize” so the viewer has an identifier to track. |
| S03 | Terminal map or dispatch console | Draw the new route on “routed” to show where the closed gate sends A17. |
| S04 | Desk-to-desk connector and moving A17 pass | Start the handoff on “receives.” Update the waiting destination when the connector arrives. |
| S05 | State log and refund artifact | Highlight the refund row on “refund” while the trip row remains active. |
| S06 | Cross-check and updated pass | Highlight the confirming result on “agree.” Keep the updated gate and matching ID visible at the payoff. |


## ECHO engine library (`echo-engine/core/library.js`)

ECHO renders a 1920×1080 Canvas 2D stage inside a centered 16:9 active picture (`[0, 656.25, 1080, 607.5]`). Import from `echo-engine/core/library.js`. Use flat prop factories as `const phone = createPhoneProp(defaults); phone(ctx, rect, state)`. `editorialField` establishes a secondary surface, `evidencePlate` and `evidenceStack` place readable source and response states, and `editorialPayoff` stages the final thoughts on distinct cues.

Use [ECHO motion authoring](../echo-engine/MOTION.md) for incoming shot transitions, `widgetEntrance`, and `drawSignalRoute`. A routed connector can join existing widget edges and acknowledge arrival without moving the evidence.

| Batch | Components | Contract & States |
| --- | --- | --- |
| Flat flagship props | `createPhoneProp`, `createBrainProp` | The phone accepts message, timestamp, status and evidence ID. The flat brain diagram accepts `cueState` and `activeMarker` for a conceptual illustration. |
| Anchoring & continuity (Sheet 1) | `fixedEvidence`, `impressionTiles`, `interpretationSplit`, `assumptionSwap`, `routedConnector` | `(ctx, rect, data, progress)`. Preserves fixed evidence text while impressions/interpretations swap; `routedConnector` animates `idle` → `draw` → `arrival`. |
| Attention & elapsed time (Sheet 2) | `evidenceLog`, `attentionWeighting`, `recallFilter`, `elapsedTimeline`, `toneTagSwap`, `binarySplitVerdict` | `(ctx, rect, data, progress)`. Fixed delivery timestamp across elapsed beats; qualitative or quantified weighting (`0/140/280ms`); before/after inline tag swaps. |
| Time, investment & decisions (Sheet 4) | `fractureNumber`, `redactionSweep`, `loopExit`, `auditTicket`, `wordTower`, `decisionQuadrant`, `splitFlapCounter`, `annotationRail`, `stampOverlay`, `mirrorStaircase` | `(ctx, rect, data, progress)`. Dual Ink/Paper treatments, independent fixed/advancing split-flap counters, redaction sweep, orbital cycle + exit vector, and 3-beat Mirror staircase. |
| Flat practical props | `createClockProp`, `createPaperKitProp`, `createStampProp`, `createMagnifierProp`, `createNotificationLightProp` | Apply each factory's draw function in a 2D rectangle. Pass `minutes`, `progress`, or `active` per frame for the clock, stamp, or indicator. |
| Typography & cuts | `brutalTypographicHook`, `oneLineBridge`, `phenomenonReveal`, `motionCaptionBeat`, `mirrorCard`, `shutterWipe`, `sharedAxisShift`, `drawMaskReveal` | `0/120/240ms` clipped mask reveals and `80ms` hard editorial cuts on the 12-col Swiss grid (`swissGrid`). |
| Physical mechanisms & comparative (Batch 7) | `assemblyWorkbench`, `origamiFoldSpecimen`, `pairedValuationCompare`, `missingJointCutaway` | `(ctx, rect, data, progress)`. Flat-pack assembly (`loose -> aligned -> joined`), advancing crease mask + Builder/Outsider viewpoint split, common-baseline paired valuation, and completed-vs-interrupted joint cutaway. |
| Stitch Sheet 01 — Flat props & ephemera (Batch 8) | `flatPackChassisProp`, `storageBoxKinematicsProp`, `paperDeformationProp`, `hingeMechanismProp`, `dovetailInterlockProp`, `receiptSlipProp`, `priceTagProp`, `documentDossierProp`, `evidenceTapeProp` | `(ctx, rect, data, progress)`. Exploded chassis & fasteners, 3-state box kinematics, 4-stage paper substrate deformation, `0°->115°` hinge, 3-state dovetail interlock, and flat administrative ephemera. |
| Stitch Sheet 02 — Physical staging (Batch 9) | `flatpackWorkbenchStage`, `creaseMacroStage`, `missingStepComparative`, `explodedAssemblyView`, `orthographicDetailInsert`, `materialTransformationStrip`, `internalCutawayXray`, `matchedSpecimenDelta` | `(ctx, rect, data, progress)`. Overhead peripheral workbench, `135°` macro crease flap, 6mm stalled tenon cutaway, 45° exploded axis, 1X/4X detail insert, 3-step filmstrip, X-ray channel, and matched delta split. |
| Stitch Sheet 03 — Comparison & data (Batch 10) | `matchedSpecimensCard`, `pairedValuationLedger`, `baselineDeltaStrip`, `threeConditionMatrix`, `rankedMarkerRail`, `dualTrackChronoRuler`, `purePlacementStudy` | `(ctx, rect, data, progress)`. Identical-shell labored vs factory specimens, paired baseline chart + ledger, proportional base+delta strip, 3-condition matrix, sliding rank rail, fixed-anchor ruler, and Z-datum placement comparison. |
| Stitch Sheet 04 — Source evidence & context (Batch 11) | `annotatedMacroSeam`, `researchSourceCrop`, `artifactIdTag`, `stampedBomLedger`, `layeredMechanismSchematic`, `dualVariantComparison` | `(ctx, rect, data, progress)`. Macro seam reticle + leader card, source crop + offset delta + attribution, stencil ID tag + jagged edge, rotated stamp on BOM ledger, Z-index layer rail, and dual variant `Δ` shift compare. |
| Stitch Sheet 05 — Object motion studies (Batch 12) | `slideRegistrationStudy`, `camLockDowelSnapStudy`, `hingeDisplacementStudy`, `scoreCreaseFoldStudy`, `staggeredParsingStudy`, `physicalStepCounterStudy`, `incompleteStopGapStudy`, `silhouetteSurplusStudy`, `holdDetailIsolationStudy` | `(ctx, rect, data, progress)`. 3-frame `ENTRY → ACTION → SETTLED` physical motion studies: slide rail lock, cam-lock dowel, `0°→90°` hinge, score-crease split, 1→2→3 reading cadence, discrete step counter, `4.0mm` abort stop gap, silhouette surplus, and `4.8X` reticle isolation. |
| Stitch Sheet 06 — Connectors & handoffs (Batch 13) | `orthogonalClearanceBypass`, `branchMergeBifurcation`, `parallelAlignmentRails`, `persistentSilhouetteTransfer`, `endpointContactAcknowledge`, `minimalDirectHairlineLink`, `crossDomainHandoff` | `(ctx, rect, data, progress)`. 90° obstacle bypass, active/latent branch merge, dual parallel rails, invariant silhouette 3-state transfer, latch + SHA-256 seal, 1px hairline link, and cross-domain waybill migration. |
| Stitch Sheet 07 — Cut & transition archetypes (Batch 14) | `cognitiveHardCut`, `shapeMatchCut`, `cutOnAction`, `macroInsertCut`, `directionCarryCut`, `mechanicalEvidenceShutter`, `planarCoaxialPush`, `shortMaskedOverlap` | `(ctx, rect, data, progress)` with optional `drawA`/`drawB`/`stageOnly`/`phase`. 0ms semantic inversion, isomorphic contour match, continuous lever momentum, 1X→40X macro insert, X-axis momentum carry, rectilinear shutter wipe, shared-horizon push, and persistent reticle cut. |
| Stitch Sheet 08 — Stylised captions (Batch 15) | `asymmetricTwoLineCaptionBeat`, `microSpacingHeroCaption`, `cutVsBaselineMaskCompare`, `scaleSnapCaptionBeat`, `signalMarkerCaptionBeat`, `paperInversionCaptionBeat`, `twoThoughtRevealCaption`, `baselineNudgeRuleCaption`, `typeToObjectMatchCut` | `(ctx, rect, data, progress)`. Asymmetric monolithic root + mono subline, micro-tracking lock, hard-cut vs baseline-mask compare, `1.0→1.14→1.0` scale snap, signal marker wipe, paper-field inversion, clipped two-thought reply, `-3px` baseline nudge + rule, and type-to-schematic match cut. |
| Stitch Sheet 09 — Assembled video proofs (Batch 16) | `boxStudyVideoProof`, `origamiFoldVideoProof`, `unfinishedJointVideoProof`, `heidelbergPressVideoProof` | `(ctx, rect, data, progress)`. Responsive dark-Ink video-proof chambers + Paper valuation/deficit ledgers for box study, `135°` origami flap, `4.0mm` joint obstruction, and Heidelberg press impact/flash. |

Run `echo-engine/library-showcase/` with `render.py library-showcase --check --stills` and verify all 99 ECHO fixtures via `python gateway/review/check_library.py` and `python echo-engine/scripts/test_engine.py`.

## Three-Library Capability Parity Census (Unique Proved Capabilities)

Counts below count shared implementations, palette variants (`light`/`dark`), and aliases once, distinguishing proved callable widgets from helpers.

| Capability Family | Minimalism (Proved) | Neubrutalism (Proved) | ECHO (Proved) | Parity Status |
| --- | --- | --- | --- | --- |
| Physical article props | 8 shared props (`shared/evidence.js`) + `grantCheck`, `pixelGridBrowser` | 8 shared props (`shared/evidence.js`) + `phoneUnit` | `createPhoneProp`, `createBrainProp`, `createClockProp`, `createPaperKitProp`, `createStampProp`, `createMagnifierProp`, `createNotificationLightProp` | Covered (`7+` flat 2D props) |
| Physical explanation widgets | `annotatedMacroPlate`, `processHandoffDiagram`, `imprintPress` | `physicalControlPanel`, `dispatchRouteConsole`, `imprintPress` | `assemblyWorkbench`, `origamiFoldSpecimen`, `missingJointCutaway`, `evidencePlate`, `evidenceStack` | Parity achieved (Batch 7) |
| Comparative widgets | `evidenceComparison`, `routeBoundaryComparison`, `repeatCountMatrix` | `statefulDeviceScreen`, `arcadeLightGrid`, `broadcastScoreboard` | `pairedValuationCompare`, `interpretationSplit`, `attentionWeighting`, `recallFilter`, `binarySplitVerdict`, `decisionQuadrant` | Parity achieved |
| Context & evidence | `changingEvidenceLedger`, `newspaperFront`, `banknotePlate`, `merchantTerminal`, `filmstripEvidence`, `shippingManifest` | `incidentStatusBoard`, `newspaperFront`, `banknotePlate`, `merchantTerminal`, `filmstripEvidence`, `shippingManifest` | `fixedEvidence`, `evidenceLog`, `auditTicket`, `annotationRail`, `stampOverlay`, `annotatedScreenshotPlate` | Covered (`6` proved) |
| Motion & transitions | `routedEvidenceChain`, `trackedArtifactTransfer`, `sharedAxisCut`, `evidenceShutter`, `maskedEditorialReveal`, `cueReveal` | `routedEvidenceChain`, `trackedArtifactTransfer`, `sharedAxisCut`, `evidenceShutter`, `controlledStickerEntrance`, `cueReveal` | `routedConnector`, `drawSignalRoute`, `widgetEntrance`, `shutterWipe`, `sharedAxisShift`, `drawMaskReveal`, `redactionSweep`, `loopExit` | Covered (`8` proved) |
| Typography beats | `motion_captions` (opt-in) | `motion_captions` (opt-in) | `createStylisedCaptions` (`word-strike`, `scale-snap`, `paper-inversion`, `hard-underline`, `baseline-nudge`), `brutalTypographicHook`, `phenomenonReveal`, `mirrorCard` | ECHO leads |


## Proof and tokenizer coverage

The browser proof covers 28 Min, 27 Neu and 99 ECHO fixtures, including code for all nine ECHO Stitch sheets. See the [ECHO export index](../echo-engine/core/library.js). Callable library coverage and active tokenizer phrase mappings are separate. Promote mappings using production evidence and the existing registry workflow.
