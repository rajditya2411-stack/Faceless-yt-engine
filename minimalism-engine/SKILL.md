---
name: minimalism-engine
description: Code-drawn 2D Minimalist Editorial & Storytelling Video Engine (9:16 Shorts/Reels). Combines Western-indie vector characters (Male & Female leads, front/side/back views, 6 expressions), multi-plane parallax worlds (skyline, glass towers, roads, crosswalks, interiors, reactive damage), an open extensible crazy-event entity registry (meteors, giant hands, kaiju monsters, portals, custom entities), and Swiss-grid Motion Graphics & UI widgets—with audio-first Kokoro/Whisper word-locked sync and -14 LUFS mastering.
---

# Minimalism Engine (`minimalism-engine/`)

Apply the [engine boundary](boundary.md) and [channel profile](../profiles/README.md) for the current brief.

## Start from the shot plan

Read the [director's handoff](../tokenizer/DIRECTOR.md) and [production playbook](../shared/PRODUCTION_PLAYBOOK.md). Build the hook, hardest explanation, and payoff as readable stills before animating. Use scale and whitespace to put the physical evidence first. A thin connector should follow a meaningful relationship, and a restrained accent should identify the current state. Use a macro insert when the detail matters and an aligned comparison when the viewer needs both states. A quiet hold works when the viewer is still learning something from the frame.

For Ticket A17, anchor the ticket during the aligned handoff and let the destination react on arrival. Test that the same ticket remains recognizable at phone scale. If the catalog cannot show the desired change, draw the specific prop or state in the story using the engine's palette and typography. Adjust framing, timing, and emphasis based on the rendered evidence.

> **Mandatory delivery rule.** Read [lessons.md](../gateway/lessons.md) before designing. Every video must pass [refining tests](../gateway/refining-tests/SKILL.md), then [encoded video review](../gateway/review/README.md), then the current lessons audit. The renderer stages a candidate. Only gateway release produces the approved output and receipt. Fix failures, rerender, and complete all three stages before copying to YT-videos, submitting to the queue, or delivering the video.

**Quality evidence.** Set a stable `quality.format` in `script.json` so the quality history can find comparable releases. Expose meaningful spoken visual changes through `story.qualityCues` (`[{ id, at, by, bounds: [x, y, w, h] }]`), using the actual `Wd` time and the focal bounds of the change. After a full render, inspect the timestamped findings and missing measurements in the candidate’s `quality-report.json` during refinement. See [the quality loop](../gateway/quality/README.md).

Use the tokenizer’s quality watchlist during storyboarding. Run `python -m gateway.quality learn` to inspect the evidence and regression ideas behind recurring findings.

## Native Motion Graphics & Anti-Template Rules

Minimalism renders **complete native motion graphics** (dynamic camera `drift`/`punches`/`shakes`, animated widget entrances, continuous within-shot motion, transitions, and `-14 LUFS / <= -1.0 dBTP` mastered audio) directly through Normal + Gateway — do **not** wrap or re-render Minimalism outputs through Remotion.

- **Ban the post-20 boxy copy-paste recipe:** Never repeat a uniform `page()` + static `editorialCard(..., p = 1)` + flat `zoom: 1.00 -> 1.04` stack across shots.
- **Animate every layer and vary worlds:** Use `drawCityWorld`, `drawInteriorRoom`, `registerEntity`, `drawIllustratedMap`, `kineticHeadline` (including `highlighter: true` + `underline: true`), animated `editorialCard(..., p)` entrances (`p` driven by `seg`/`cueReveal`, never hardcoded `1` on focal enters), `nodeGraph`, `checklistGrid`, `miniTelemetry`, `trackedArtifactTransfer`, `routedEvidenceChain`, and `camera.js` `drift`, `punches`, and `shakes`.
- **Exact core API contracts:**
  - `buildStory()` returns `{ shots, cues, qualityCues }` (`cues` holds SFX events `{ t, type, gain }`; `qualityCues` holds `{ id, at, by, bounds: [x, y, w, h] }`).
  - `bezierConnector(ctx, from, to, p, opts)`: pass `[x, y]` points (or `{ x, y }`), `p` in `0..1`, `{ color, lw, arrow, pulseT, stateProgress }`.
  - `progressBar(ctx, x, y, w, pct, opts)`: pass normalized `pct` in `0..1` and `{ h, color }` (or 6-arg `(ctx, x, y, w, h, pct, opts)`).
  - `repeatCountMatrix(ctx, bounds, { columns, rows, total, progress, value, highlight })`: use `columns` (or `cols`) + `rows` + optional `total`.
  - `swissCanvas(ctx, t, opts)` already calls `drawTechnicalDepth(ctx, opts)` with palette awareness; never call `drawTechnicalDepth(ctx, t, opts)` manually inside `page()`.

## 1. Visual Identity (Locked to Approved Minimalist 2D Sheet)
- **2026-11-26 reference revision:** Character art now comes from `../shared/characters.js`: cream tops, charcoal cargo/culotte bottoms, angular hair, crossbody bags and detailed off-white sneakers. World art comes from `../shared/city.js`: neutral architecture, blue glass and blocky foliage. The `PAL` below remains the UI/effects palette, not the cast wardrobe. Read `../review/README.md` for the current API, named cast, serious variants, review workflow and shared-folder deployment requirement.
- **Palette (`PAL` in `core/draw.js`):** Warm Off-White `#F4F1EA` / `#FAF8F2`, Charcoal Ink `#232528` (`2.5px` crisp outlines, `1px` hairline Swiss grid `#D6D0C4`), Slate Grey `#4A525A` / `#6E7780`, Muted Sage `#8AA08B`, Muted Terracotta `#B86B52`.
- **Typography (`assets/fonts/`):** `Inter` (700/800/900) & `DM Sans` (700) for clean editorial display/body, `FreeMono` (700) for `// 01 // TELEMETRY` technical headers.
- **9:16 Safe Zone:** Top `15%` (`0..288`), Bottom `22%` (`1498..1920`), Right `12%` (`950..1080`). Captions live safely at `(495, 1435)`.

## 2. Engine Modules (`core/`)

**Storyboarding requirement.** Run the tokenizer for this engine before coding. For each beat, record the literal focal evidence, the library component or bespoke visual, the spoken `Wd` anchor, and why the entrance, connector, or handoff helps. Use the new library when it fits the beat. Vary dominant composition across adjacent shots and keep cue-driven graphic motion independent of the static character and automatic camera settings. See [the component catalog](../shared/VISUAL_LIBRARY.md) and the runnable `library-showcase/` project.
| File | What It Gives You |
|---|---|
| `math.js` | `clamp`, `lerp`, `seg`, `ez` (`out3`, `outExpo`, `back`, `spring`, `impulse`), `SWISS_EASE`, `rng(seed)`, `fbm1`, `blinkAt`, `talkAt`, `solveIK` |
| `camera.js` | `evalCamera(spec, lt, dur, t)` (keyframed pan/zoom/rot, handheld drift, crash-zoom `punches`, trauma `shakes`), `withCamera(ctx, cam, depth, fn)` |
| `cinematography.js` | Still-first "Photos in Motion" presets: `kenBurns`, `drawAtmosphere` (fog, radial spotlight, vignette, motes, foreground silhouettes), `drawCloseUpStage`, `drawObjectInsertStage`, `drawIllustratedMap` |
| `draw.js` | `PAL`, `FONT`, `rr`, `circle`, `ell`, `poly`, `line`, `celBox`, `inkChain` (2-pass seamless limb outlines), `swissGrid`, `groundShadow`, `fitText` |
| `world.js` | `drawCityWorld(ctx, cam, t, opts)` (parallax sky/far/mid/street, `day|dusk|night|alert`, damageable/tilting buildings, crosswalks, craters, cars, trees, streetlamps, layer callbacks `onSky`, `onFar`, `onMid`, `onStreet`, `onForeground`), `drawInteriorRoom(...)` |
| `characters.js` | Shared reference-sheet rig; `male` / `female`, named cast and custom `CHAR_PRESETS`; front, side, back, threeQuarter; ten poses including crossed; expressions, talk, blink, squash and anchored hold callback. |
| `entities.js` | Open Entity Registry: `registerEntity(name, fn)`, `drawEntity(ctx, name, opts, t)`. Built-ins: `meteor`, `giantHand`, `monster`, `portal`, `shockwave`, `debrisBurst`, `prop` (`phone`, `coffee`, `headphones`, `backpack`) |
| `motion_graphics.js` | Style-locked Swiss UI & Motion Graphics: `swissCanvas`, `kineticHeadline`, `editorialCard`, `statCard`, `notificationToast`, `speechBubble`, `mapRouteWidget`, `progressBar`, `barChart`, `cursor`, `transition` (`curtain`, `slide`, `iris`, `gridWipe`) |
| `sfx.js` | Synthesized Web Audio SFX (`whoosh`, `click`, `tap`, `pop`, `slide`, `thud`, `boom`, `riser`, `roar`) + minimal ambient music bed with auto-ducking |
| `timing.js` / `captions.js` / `engine.js` | Word-locked timing (`L(i)`, `Le(i)`, `Wd(word, line)`), safe-zone captions, deterministic runner & `--safe-zone` overlay |

## 3. Adding Any New "Crazy Event" Entity (15-Line Pattern)
To invent any new element (UFO, tsunami, giant chess piece, dragon, portal) while staying 100% locked to the Minimalism style:
```js
import { registerEntity } from '../core/entities.js';
import { PAL, poly, circle } from '../core/draw.js';

registerEntity('myCustomEvent', (ctx, o = {}, t = 0) => {
  ctx.save();
  ctx.translate(o.x ?? 540, o.y ?? 700);
  // Draw using PAL.* and 2.5px PAL.ink outlines
  poly(ctx, [[-40, 20], [0, -40], [40, 20]], PAL.terra, PAL.ink, 2.5);
  ctx.restore();
});
```

## 4. Render & QA Commands
```powershell
$py = "C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe"
& $py minimalism-engine\scripts\render.py demo --audio
& $py minimalism-engine\scripts\render.py demo --check
& $py minimalism-engine\scripts\render.py demo --stills
& $py minimalism-engine\scripts\render.py demo
& $py minimalism-engine\scripts\test_engine.py
```
