# ECHO cuts transitions entrances and connectors

Use the [ECHO profile](../profiles/ECHO.md), [quality boundary](boundary.md) and [nine-sheet library index](core/library.js). Choose a new scene arrangement from the brief and inspect the closest different story before repeating an explanation layout.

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

## Stylised captions (`createStylisedCaptions`)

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
