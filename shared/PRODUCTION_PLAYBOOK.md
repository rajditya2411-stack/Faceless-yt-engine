# Building a code-drawn Short

## Start here

Open the [director's plan](../tokenizer/DIRECTOR.md) and your engine skill ([Min](../minimalism-engine/SKILL.md), [Neu](../neubrutalism-engine/SKILL.md), or [ECHO](../echo-engine/SKILL.md)), with [library catalog](VISUAL_LIBRARY.md) and [craft references](CRAFT_REFERENCES.md) handy. Min and Neu render **complete native motion graphics** directly through Normal + Gateway — do **not** double-render them in `REMOTION/` unless explicitly requested.

## 1-Pass Build Sequence (1 Preview + 1 Encode Target)

1. **Generate voice and align words (`--audio`).** Inspect `data/words.json` for repeated words, proper names, currencies, and written numbers. Anchor every cue with `Wd(word, line, occ)`. Fix pronunciation in `script.json` first if needed.
2. **Author bespoke story worlds, not recycled widgets.** Match the real physical setting (never drop `drawCityWorld` downtown skyscrapers under a backyard shed, or paste `nodeGraph` / `bentoStat` / `checklistGrid` when a custom `registerEntity` scene can show the actual action). Drive every animation `p` with `seg(lt, ...)` or `cueReveal()` and dynamic camera `drift`/`punches`/`shakes`.
3. **Catch errors in 1 `--check --stills` + 1 `--stage preview` pass.** `--check` runs `gateway.preflight` + cooldown/generic-widget warnings in seconds (`--times` accepts comma lists, `a-b` ranges, or `shots`). Verify every shot starts cleanly at `at: 0` through `duration` and stays inside safe zones (`x: 60..950`, `y: 288..1498`).
4. **Spot sound cues after picture reads.** Return `cues: [{ t, type, gain }]` from `story.js`, keeping music subordinate to narration.
5. **Single full encode and critique.** Run `pipeline.produce` once, inspect `normal-review.json` + `shot-*.jpg` + exact MP4 with sound, fill `review.json` (`"decision": "pass"`, `focal_span_px: [minX, maxX]`), and write [critique](../gateway/review/CRITIQUE.md).

## Canonical API & Cue Signatures (Avoid Silent No-Ops)

| API | Canonical signature & gotchas |
| --- | --- |
| Story return (`Min`/`Neu`) | Return `{ palette, shots, cues, qualityCues }` (`shots[0].at === 0`; supports `sh.trans`/`sh.transDur` and `sh.transition: { type, dur }`). |
| `qualityCues` | `[{ id, at, by, bounds: [x, y, w, h] }]` with `[x, y, w, h]` array and `0.25 <= by - at <= 1.25`. |
| `camera` | `{ x, y, zoom, rot, drift, punches: [{ at, zoom, dur }], shakes: [{ at, trauma, dur, freq }] }`. |
| `bentoStat` / `statBadge` / `statCard` | Accepts `{ valueText }` / `{ value }` / `{ text }` (or `{ from, to }`); `nodeGraph` accepts `{ centerLabel }` or `{ hubLabel }`; `kineticSlam` accepts `fg` or `color`. |
| `progressBar` | `progressBar(ctx, x, y, w, pct, opts)` where `pct` is `0..1` (or 6-arg `(ctx, x, y, w, h, pct, opts)`). |
| `bezierConnector` | `bezierConnector(ctx, [x1, y1], [x2, y2], p, opts)` (`[x, y]` tuples). |
| `repeatCountMatrix` | `repeatCountMatrix(ctx, { x, y, w, h }, { columns, rows, total, progress, value, highlight })`. |
| `motion_graphics` vs `evidence_widgets` | Classic `motion_graphics.js` cards take `(ctx, x, y, w, h, p, opts)`; `evidence_widgets.js` / `shared/evidence-props.js` take `(ctx, { x, y, w, h }, data)`. |

## Make the visible decisions

| Need | Try | Verify |
| --- | --- | --- |
| A small detail carries the story | Cut to a macro or motivated push-in (`punches` / `zoom`). | Detail reads cleanly with identifying context. |
| Two facts must be compared | Spatial split with aligned states, or sequential shots if dense. | Difference reads without scanning unrelated stats. |
| A mechanism crosses a cut | Match shape/direction, cut on action, or carry sound across. | Object identity and audio timing survive the cut. |
| A shot feels static | Animate `p` on cue, add `registerEntity` action, or tighten hold. | Change conveys story information with reading hold. |
| A shot feels frantic | Keep one focal change and let the result settle. | Eye lands cleanly muted with captions on. |

### Establish the engine's UI identity

Match an approved same-engine reference (`YT-videos/12-the-million-dollar-homepage.mp4` for Minimalism; `YT-videos/08-faking-a-traffic-jam-with-99-phones.mp4` or `YT-videos/20-the-fake-emperor-who-printed-money.mp4` for Neubrutalism) on background depth, surface shadow, typography, accent, and captions across the hook, explanation, and payoff before animating.

- **Minimalism UI.** `swissCanvas` + `coolAlabaster` / `obsidianEmerald`, faint grid/depth, `editorialCard` (`1px` border, soft shadow), compact mono labels, semantic highlights, dark pill captions.
- **Neubrutalism UI.** `brutalCanvas` + subdued dot grid, `brutalBox` (`4.5px` ink outlines, zero-blur hard offset shadows, flat color bands), `kineticSlam`, sticker captions, vivid active accent.
- **Brutalist ECHO.** Use the [ECHO boundary](../echo-engine/boundary.md) and Canvas 2D active picture inside the 16:9 letterbox (`[0, 656.25, 1080, 607.5]`), keeping flat context/evidence separated and marking exact takeover frames.

## Handoff

Record candidate path, refining manifest, shot anchors, intentional plan deviations, and suspected defects. A candidate is ready for critique once technical refining passes.
