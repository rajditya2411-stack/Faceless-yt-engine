# ECHO cuts transitions entrances and connectors

## Working recipes

Read the [director](DIRECTOR.md#choose-the-action) before selecting artwork. Run the [study](SETUP.md) to see these techniques in [story.js](fluid-link/story.js) and [preview.py](fluid-link/preview.py). Each recipe names its working entry. Stage coordinates use logical pixels, the clock uses seconds and frame n starts at n/30.

| Technique | Implementation and recovery |
| --- | --- |
| Cutaway | In `machine`, construct a closed `Path2D`, save, clip, fill each half from its moving surface to y=910, then restore before drawing rams. A fixed fill height left a gap at full lift. Set each height to bottom minus surface. Extend the opening beyond the highest surface. |
| Physical comparison | `draw` gives the two equal bores +travel and −travel around y=430. Leave the first camera fixed. Read the orange boundary at x=520 and 1400. A change in their summed heights means a mask, camera or timing error. Compare frames 0, 26 and 72 before adding labels. |
| Negative space | `machine` leaves the upper travel corridor free and the center empty except for a dashed datum. Keep cap, arrow and scale clear at peak extension. If the lower caption cuts into the tube, shorten the apparatus or raise the bend. |
| Kinetic verb | `typeShots` measures through the browser proof after fonts load. A 476 px mask admits the display word over .24 s. DOWN descends and LIFT rises. Hold the prefix in reading order. Check the actual glyph sequence at settle, then reduce size or change the line split if the final letters clip. Never rely solely on motionText. |
| Handoff | Both shots call the same absolute-time draw function. At L(2) the piston stays put and the input arrow swaps sides. The next camera follows the return. A jump means the new shot reset local time or changed framing at the cut. Match outgoing and incoming transforms first. |
| Sound | `music` in preview.py reads stereo OP.renderSfx at 48 kHz. Each verb landing triggers a thump or bell plus an alternating 220/330 Hz pluck with a short attack and decay. In `encode`, split the voice and use it to duck the bed (15 ms attack, 240 ms release). Lower the bed if consonants disappear. Check each impact against the settled frame and decoded voice. The added pluck belongs to this preview mixer. Normal consumes the native cues only. |

### Native contract

From a project one level below the engine, use the following imports. The [full project](fluid-link/story.js) includes the draw function, cue checks and both cuts.

```js
import { bootEngine } from '../core/engine.js';
import { PAL, FONT } from '../core/theme.js';
// Inside bootEngine(({ timing: { wordCue }, helpers: { stageRectToOutput } }) => ...)
// wordCue('the', 1, { occurrence: 2 }) returns 2.32 on this clock.
// stageRectToOutput(1220, 62, 360, 460) converts a stationary stage box.
```

Use zero-based lines, one-based occurrences and exact phrases. Inspect estimated_word_indices and avoid estimated anchors. Refresh alignment if a required cue is ambiguous. Put sound events in `cues` as `{type,t,gain}`. Put visible changes in `qualityCues` as `{id,shot,at,by,bounds}`. Use stable IDs, positive windows and output pixels. For moving cameras enclose both transformed endpoints. Keep ordinary captions for evidence shots. For motion ownership supply the full spoken text, draw it once and hard-cut at the boundary.

Hold the view for a measurement. The current camera check samples 10%, 50% and 90% and counts a zoom delta of .025 or 18 logical pixels of translation in at least half the shots, rounded up. One isolated locked comparison and a frozen image both fail. Check actual subject travel separately. Use motivated reframing elsewhere when appropriate. Never fake camera samples or add jitter to clear a check.

Author a cut at an actual story turn. Keep the active stage at 1920×1080 logical pixels, and preserve the outside bars in the portrait export. Time draws from the current frame. Reset every prop's visibility, position and state in each shot that uses it. Use the word-clock to anchor consequential changes.

Artwork is Canvas 2D. Use `cam: { from: { x: 0, y: 0, zoom: 1 }, to: { x: 24, y: 0, zoom: 1.045 } }` for a visible planar reframe. The artwork moves inside the clip. Captions stay in screen space. Create depth with the relation between an inset working field, an offset evidence plate, and a foreground change. Review the edge positions at both camera extremes. The [boundary](boundary.md) explains which sparse and flat compositions need revision.

## Shot boundaries

Block the handoff as two readable frames and the action between them. Carry a recognizable anchor through the move, then settle on the next focal subject. Use the strongest change in direction, scale, position, or occlusion where the story turns. Across an explanation sequence, vary what changes: an artifact travels, a mark changes the status of a document, or a mask reveals evidence in context. Use the word clock to establish when the viewer can first see the consequence.

- Omit `transition` for a hard cut. Use that for a decisive reveal or a rapid change in point of view. To match-cut, frame and position the same evidence, label or silhouette at a shared anchor before and after the cut. A hard match cut can preserve legibility that a sliding transition would interrupt.
- Put `transition: { type: 'shutter', axis: 'x', direction: 1, duration: 0.18 }` on the incoming shot to reveal the new composition behind a moving edge. The renderer uses the previous shot's final picture without its ordinary subtitle and the incoming shot at the current time. It composites ordinary captions once, in the same active-picture location. Use `type: 'push'` when direction carries an object or viewpoint between adjacent setups. Choose an ordinary-caption boundary for both. Duration must be at least two frames and shorter than the incoming shot. The first shot starts directly.
- For a transition inside one shot, `shutterWipe` and `sharedAxisShift` take draw callbacks. Use opaque panels for full-stage coverage. Let each callback own its graphics state. Keep ordinary subtitles out of both transition callbacks. Test before, during, and after the boundary, then seek backward to check determinism.

## Widget entrances

**Direct the mechanism before selecting a widget.** `widgetEntrance(ctx, rect, progress, draw, options)` clips a panel at its settled rectangle while its content moves in. Pass linear progress `(t - cue) / duration`; the helper eases it. Set `axis` to `'x'` or `'y'`, `direction` to `1` or `-1`, and `travel` in logical pixels. Keep already-readable evidence outside the entrance. Introduce a second widget only if it answers the next question. Use a hard hold through the reading time rather than running the entrance through the rest of the shot.

Do not default to `evidenceStack` + `evidencePlate` + `binarySplitVerdict` or `recallFilter` + `attentionWeighting` — those arrangements are specific to Confirmation Loop. For assembly, folding, or completion beats, prefer `assemblyWorkbench`, `origamiFoldSpecimen`, `pairedValuationCompare`, `missingJointCutaway`, or a story-local Canvas 2D mechanism. Use `evidenceStack` only when an ordered list of text changes genuinely explains the beat, and `editorialPayoff` when sharing a frame across distinct spoken entries.

## Connectors

`routedConnector` provides an inset source, orthogonal guide and destination with idle, drawing and arrived states. Set `bend` in logical pixels if the default route conflicts with the composition. For a route between existing widgets use `drawSignalRoute(ctx, points, progress, options)`, with ordered `[x,y]` waypoints outside text and the ordinary subtitle strip. Include a visible source edge and actual destination edge. The signal travels at a uniform rate per path length when fed linear progress and returns true at arrival. Use that return value to light a port, change a status, or acknowledge the route in the receiving widget.

## Review evidence

Watch the active picture muted at phone size. Locate the frame where each major explanation changes, then watch again with sound to check its timing. When the change only registers as a new caption, add a readable object or state change to the shot. For a run of static cards, choose a connected pair and stage a visible handoff between them. Record the affected interval, what moves, where it lands, and the next readable frame.

Set a stable quality cue ID, start and settle window, and a focal `[x,y,w,h]` converted by `stageRectToOutput`. Box the visible change, such as the receiving plate, rather than a nearby prop. When comparing two versions, keep the script, WAV, word clock, cue IDs and intended region consistent. Inspect an actual transition frame and the first readable frame in the encoded candidate. Confirm a hard boundary stays crisp, endpoints acknowledge arrival, the plate has time to read and the bars remain black.

The shared SIE tool can try a story-authored `stagger-panel` variant if adjacent measured widget placements repeat. Declare it only on shots where both placements explain the same beat. Keep fixed evidence, shot timing and cue semantics intact. See the [SIE handoff](../gateway/quality/ENGINE_HANDOFF.md).

## Sheet quick picker

The [component catalog](core/library_catalog.js) indexes all 77 exports by sheet, role, use, signature, and data fields. Most draw functions take `(ctx, rect, data, progress)` with logical stage pixels and progress from 0 to 1. Static props may omit progress. Inspect the source and replace demonstration labels or figures with the story's own evidence. Use `bootEngine` to place the call inside a shot callback.

| Sheet | Try when the beat needs | Starting point |
| --- | --- | --- |
| 01 | A tangible artifact | `receiptSlipProp`, `priceTagProp` |
| 02 | A mechanism exposed in stages | `internalCutawayXray`, `missingStepComparative` |
| 03 | Comparable observations, values, or timings | `matchedSpecimensCard`, `pairedValuationLedger`, `dualTrackChronoRuler` |
| 04 | A source or detail that can be inspected | `researchSourceCrop`, `annotatedMacroSeam` |
| 05 | A sequence with visible states | `staggeredParsingStudy`, `incompleteStopGapStudy` |
| 06 | A meaningful relationship or handoff | `endpointContactAcknowledge`, `minimalDirectHairlineLink` |
| 07 | A cut that carries a change | `cognitiveHardCut`, `shapeMatchCut`, `macroInsertCut` |
| 08 | A spoken phrase that carries the shot | `signalMarkerCaptionBeat`, `twoThoughtRevealCaption` |
| 09 | A walkthrough to study before staging a new mechanism | `origamiFoldVideoProof`, `unfinishedJointVideoProof` |
| Kinetic 01 | An animated contrast, replacement, or word entrance | `kineticSplitCompare`, `kineticStrikeReplace`, `kineticVelocityPop` |

## Kinetic caption direction

**Mandatory rule:** Show **stylised** captions only when a visual element (silhouette, widgets, B-roll, or screenshots) is on screen. When nothing else is on screen, do **not** add filler visuals or B-roll just to cover empty space — use kinetic typography (`captionOwner: 'motion'`) to carry the spoken line directly without a duplicate caption bar. Decide per line in `production/shot-plan.md` which lines need a visual/B-roll and which stay open with kinetic type.

Let formatted narration carry a beat when the words supply the image, such as an awkward confession, a reversal, or a short payoff. For each selected beat, write the exact spoken phrases, emphasis word and cue, retained artwork, and settled read in the shot plan. Use the line clock for a complete phrase when the alignment is approximate. Anchor a word effect to a verified occurrence. Give the strongest word one action and hold the rest of the phrase in place.

For the human_algorithmm channel, start the hook on a story-specific specimen with enough space for a bold caption. On a type-led turn, cut to a clean Ink or Paper field. Replace the centered phrase at each spoken cue. Two to four words and about one second are a starting rhythm. Adjust for actual speech and reading time. Accent one word when it changes the meaning. Use Signal orange, including Ink on a Signal strip for contrast. A payoff can briefly return to the visual motif or land on a plain field. Plan a match to the opening specimen when it makes sense for the loop.

| Spoken beat | Brutalist ECHO treatment |
| --- | --- |
| Set up a thought with no useful cutaway | Bring in short phrase groups at their spoken entries. Use left-aligned Barlow Condensed, Ink on Paper or Paper on Ink, and one large line for the thought that matters. |
| Change or contradict an idea | Hard cut, mask in the replacement, or sweep a flat Signal strip through the key word using the clipped `word-strike` effect. Keep both sides of the moving edge readable. |

## Micro-editing craft additions (from Reel 2 analysis, `@HARSHIT_NAGVANVATS`)

Keep ECHO's flat `0px` corners and `Ink #111110 / Paper #F1EFE8 / Signal #F0784A` discipline — adapt these **motion, pacing, and perceptual-detail techniques**:
1. **Accent-Flash Kinetic Word Pop:** Bring hero emphasis words in over `4–6f` with a tight Signal flash/horizontal wipe settling crisp — distinguish connecting words (small, calm) from anchor words (oversized, Signal).
2. **Search-Bar Typing Opener → 3-Card Teaser:** When opening with an everyday question (*"Why do smart people…"*), type the query with `apple_keyboard` SFX and fan 3 minimal teaser cards below.
3. **Curved-Path Host Labels (sparingly):** Arc short phrases above circular brain/self nodes to vary horizontal typography rhythm.
4. **Radial Icon Orbit Wheel:** Circle a central habit/mind diagram with a thin progress arc and orbiting trigger icons synced to `gear_click` SFX.
5. **Absorbing Node Metaphor:** Connect a subject node to a flat 2D brain/mechanism and fly trigger icons *inside* the diagram on the exact syllable explaining subconscious absorption.
6. **Self-Demonstrating Callouts & Intentional Micro-Pause:** Match audio & visual literally to the spoken word (waveform + playhead on audio/tension beats, dashed Signal crop-marquee on focus beats, dual `| |` pause bars + **one intentional `0.20–0.35 s` silence/BGM dip** before a verdict or reframe).
7. **Waveform Beat-Stack Triad:** Use dot strips → equalizer bars (*rhythm/habit*) → ECG spike (*arousal/emotion*) flanking a central silhouette on a subtle architectural grid.
8. **Monochrome → Signal-Color Climax Flip:** Stage *stuck / ordinary / old-habit* plates in flat muted monochrome, then expand full-bleed with **Signal `#F0784A` pop** on the breakthrough frame.
9. **Live Split Equation (`X = Y` → `X ≠ Y`):** Animate a mini timeline/effort block on the left vs. actual outcome on the right, flipping `=` → `≠` on the counterposition cue.
10. **Ultra-Faint Technical Grid:** Give Paper/Ink analytical beats a whisper-light (`4–6%` opacity) blueprint grid so flat negative space reads architectural rather than empty.
| Land a final word or number | Use one short scale snap or a hard underline, then let it settle. Reuse a visual edge or baseline on the next cut if it connects the ideas. |
| Show a measured comparison or physical proof | Leave the active evidence clear and retain ordinary captions. |

For a split scene, set `fieldRect` over the reserved caption area and set inset `bounds` inside it. Without `fieldRect` the component paints the whole stage. To take over a shot, set `captionOwner: 'motion'` and `motionText: beat.motionText`, then call `beat.draw(ctx, t)` in its draw callback. Match the complete narration for that shot. Check the cut in both directions for duplicate or missing words. Inspect the first phrase, the moving accent edge and the settled line in the portrait at 270×480. Keep the fixed 16:9 area, flat fills, hard edges and one meaningful Signal accent.

## Stylised captions (`createStylisedCaptions`)

For the optional examples below, import `* as LIB` from `../core/library.js` and destructure `stage`, `theme: { PAL }` and `timing: { L }` in the boot callback. Their sample words and times require their own matching narration. Use the runnable study above for the bundled clock.

Import `createStylisedCaptions` (and `getStylisedTargetBox`) from `core/library.js`. Prepare specs once inside `bootEngine` so font metrics (`actualBoundingBox*` + accent padding), peak scale/nudge bounds, `wordCue` occurrences, and contrast (`>= 4.5:1`) are validated before rendering. Never rewrap or remeasure as time advances.

- **Layouts:** `'asymmetric-stack'`, `'single-hero'`, `'staggered-two-thought'`.
- **Effects:** `'word-strike'` (clipped dual-draw over 3–5 frames), `'scale-snap'` (`1.00 -> 1.07 -> 1.00` over 4–6 frames), `'strike-and-snap'`, `'paper-inversion'` (single frame-indexed switch per shot; `'ink-ivory'` or `'light-dark'`), `'baseline-nudge'`, `'hard-underline'`, and `'color-only'`.
- **Phrase entries:** `'cut'` or baseline-aligned `'mask'` (`axis: 'y' | 'x'`).
- **Match cut:** Read `beat.targetBox(targetId)` for `{ box, peakBox, baselineY }` on the `1920×1080` stage to align an incoming widget edge or baseline.

### Example 1 — Word strike (`asymmetric-stack`)

```js
const hookBeat = LIB.createStylisedCaptions(stage.overlayCtx, {
  id: 'S01_Hook',
  field: 'ink',
  layout: 'asymmetric-stack',
  shotStart: 0,
  shotEnd: L(1),
  lines: [
    { id: 'l0', line: 0, text: 'You already wrote', fontSize: 78, fontWeight: 800, cue: { at: 0 } },
    {
      id: 'l1', line: 0, text: 'the ending.', fontSize: 96, fontWeight: 900, cue: { at: 0 },
      emphasis: [{
        id: 'hook-ending', target: 'ending.', scale: 1.52, color: 'signal',
        effect: { id: 'fx-strike', type: 'word-strike', cue: { line: 0, phrase: 'ending', occurrence: 1, edge: 's' }, frames: 4, variant: 'signal-dark' },
      }],
    },
  ],
});
```

### Example 2 — Single-frame Paper inversion (`staggered-two-thought`)

```js
const mirrorBeat = LIB.createStylisedCaptions(stage.overlayCtx, {
  id: 'S06_MirrorPayoff',
  field: 'ink',
  layout: 'staggered-two-thought',
  shotStart: L(5),
  shotEnd: 22.076,
  lines: [
    { id: 't1', line: 5, text: "You weren't reading their silence.", fontSize: 78, cue: { line: 5, phrase: 'You', occurrence: 1, edge: 's' } },
    {
      id: 't2', line: 5, text: 'You were rehearsing your own exit.', fontSize: 88, indentX: 64,
      cue: { line: 5, phrase: 'You', occurrence: 2, edge: 's' },
      emphasis: [{
        id: 'mir-exit', target: 'exit.', scale: 1.28, color: 'signal',
        effect: { id: 'fx-flip', type: 'paper-inversion', cue: { line: 5, phrase: 'exit', occurrence: 1, edge: 's' }, variant: 'ink-ivory' },
      }],
    },
  ],
});
```

### Example 3 — Clean cut back into an ordinary-caption widget shot

```js
const shots = [
  {
    id: 'S01_Hook', at: 0, bg: PAL.ink, layout: 'editorial', cam: { to: { zoom: 1.045 } },
    captionOwner: 'motion', motionText: hookBeat.motionText,
    draw({ stage: { overlayCtx: c }, t }) { hookBeat.draw(c, t); },
  },
  {
    id: 'S02_Bridge', at: L(1), bg: PAL.paper, layout: 'split', cam: { to: { x: -28 } },
    // Omit `transition` for a hard cut across the motion -> ordinary caption boundary.
    draw({ stage: { overlayCtx: c }, t }) {
      LIB.drawEditorialChrome(c, { leftTag: 'DELIVERY RECORD', rightTag: 'LOG-02', light: true });
      LIB.evidencePlate(c, { x: 155, y: 286, w: 940, h: 370 }, { label: 'MESSAGE STATUS', text: 'No reply yet' });
    },
  },
];
```
