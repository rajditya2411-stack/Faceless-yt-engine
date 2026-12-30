---
name: neubrutalism-engine
description: Code-drawn 2D Neubrutalism Storytelling & Motion Graphics Engine (9:16 Shorts/Reels). Features Roblox-reels-inspired indie-cartoon characters (Male yellow hoodie & teal cap, Female coral puffer & teal beanie, front/side/back views, 6+ bold expressions), chunky cel-shaded worlds with 4.5px black ink outlines and zero-blur hard shadows, an open extensible crazy-event entity registry (flaming asteroids, giant hands, kaiju monsters, UFOs), and Neubrutalist OS/browser UI widgets—with audio-first Kokoro/Whisper sync and -14 LUFS mastering.
---

# Neubrutalism Engine (`neubrutalism-engine/`)

Apply the [engine boundary](boundary.md) and [channel profile](../profiles/README.md) for the current brief.

## Start from the shot plan

Read the [director's handoff](../tokenizer/DIRECTOR.md) and [production playbook](../shared/PRODUCTION_PLAYBOOK.md). Block the opening, hardest explanation, and payoff with strong silhouettes and clear foreground priority. Reserve hard shadows, a vivid accent, or a sharp impact for the thing that just changed.

- **Anti-box-slop & anti-recycling rule:** Never collapse a short into consecutive `hudHeader` + `860px brutalBox` text cards, and never drop unrelated `drawCityWorld` skyscrapers, `bentoStat`, `nodeGraph`, or `checklistGrid` widgets from prior videos into a scene whose story demands a specific setting (`registerEntity` hero scenes + custom backdrops win). Combine story-specific `registerEntity()` sets, dynamic camera `drift`, `punches`, and `shakes` (`STATIC_FRAME_MODE = false` by default).
- **Complete native pipeline:** `neubrutalism-engine` renders complete native motion graphics, dynamic camera energy, Web Audio/Earshot SFX, and `-14 LUFS` mastering directly through Normal + Gateway—do **not** wrap finished Neu cuts in a separate Remotion post-pass unless explicitly building a hybrid/character-engine project.
- **Connectors & handoffs:** Keep the same hero artifact visible as it crosses an inked connector (`bezierConnector`, `routedEvidenceChain`, `trackedArtifactTransfer`) into the destination panel and let that panel react on arrival. Build a story-local mechanism (`registerEntity`) when a widget cannot show the physical action. Check readability at phone scale and against exact `Wd` / `wordCue` narration anchors.

> **Mandatory delivery rule.** Read [lessons.md](../gateway/lessons.md) before designing. Every video must pass [refining tests](../gateway/refining-tests/SKILL.md), then [encoded video review](../gateway/review/README.md), then the current lessons audit. The renderer stages a candidate. Only gateway release produces the approved output and receipt. Fix failures, rerender, and complete all three stages before copying to YT-videos, submitting to the queue, or delivering the video.

**Quality evidence.** Set a stable `quality.format` in `script.json` so the quality history can find comparable releases. Expose meaningful spoken visual changes through `story.qualityCues`, using the actual `Wd` time and the focal bounds of the change. After a full render, inspect the timestamped findings and missing measurements in the candidate’s `quality-report.json` during refinement. See [the quality loop](../gateway/quality/README.md).

Use the tokenizer’s quality watchlist during storyboarding. Run `python -m gateway.quality learn` to inspect the evidence and regression ideas behind recurring findings.

## 1. Visual Identity (Locked to Approved Neubrutalism 2D Sheet)
- **2026-11-26 reference revision:** The previous yellow hoodie/teal cap and coral puffer defaults are superseded. Character art now comes from `../shared/characters.js`: blue layered streetwear for Kai, cream/pink jacket and ponytail for Mira, cargo details, bags, headphones and chunky sneakers. World art comes from `../shared/city.js`: neutral architecture, blue glass and blocky foliage. The electric palette below remains for UI/effects. Read `../review/README.md` for named cast, serious variants, four views, ten poses, review workflow and the shared-folder deployment requirement.
- **Palette (`PAL` in `core/draw.js`):** Cream Canvas `#FFFDF5`, Deep Black Ink `#111111` (`4.5px` thick outlines + zero-blur hard offset shadows), Electric Yellow `#E8FF2A`, Hot Coral Pink `#FF5E6C`, Cyan `#19D3DA`, Lime Green `#A6F750`.
- **Typography (`assets/fonts/`):** `Archivo` (800/900) & `Anton` (400) for punchy sticker slams, `Inter` (800/900) for UI/captions, `FreeMono` (700) for system tags.
- **9:16 Safe Zone:** Top `15%` (`0..288`), Bottom `22%` (`1498..1920`), Right `12%` (`950..1080`). Sticker captions live safely at `(495, 1435)`.

## 2. Engine Modules (`core/`) & Exact Signatures

**Storyboarding requirement.** Run the tokenizer for this engine before coding. For each beat, record the literal focal evidence, the library component or bespoke visual, the spoken `Wd` / `wordCue` anchor, and why the entrance, connector, or handoff helps. Vary dominant composition across adjacent shots and keep cue-driven graphic motion independent of automatic camera moves. See [the component catalog](../shared/VISUAL_LIBRARY.md) and `library-showcase/`.
| File | What It Gives You & Key Signatures |
|---|---|
| `math.js` | `clamp`, `lerp`, `seg`, `ez` (`back`, `spring`, `impulse`), `BRUTAL_POP`, `rng(seed)`, `fbm1`, `blinkAt`, `talkAt` |
| `camera.js` | `evalCamera` (`STATIC_FRAME_MODE = false`: deterministic `drift` default `0.5`, crash-zoom `punches: [{ at, zoom, dur }]`, comic trauma `shakes: [{ at, trauma, dur, freq }]`, opt-out `static: true`), `withCamera(ctx, cam, depth, fn)` |
| `cinematography.js` | `kenBurns`, `drawAtmosphere`, `drawCloseUpStage`, `drawObjectInsertStage`, `drawIllustratedMap({ mode: 'cityGrid', route })` |
| `draw.js` | `PAL`, `INK_W` (`4.5`), `FONT`, `brutalBox`, `brutalChain`, `dotGrid`, `comicStarburst(ctx, x, y, outerR, innerR, spikes, fill, rot)`, `groundShadow`, `fitText` |
| `world.js` | `drawCityWorld(ctx, cam, t, opts)` (`day\|dusk\|night\|alert`, animated `cars` & `sway`, buildings, cracks, streetlamps), `drawInteriorRoom(...)` |
| `characters.js` | `drawCharacter(ctx, opts)` (`male`/`female`/`kai`/`mira`, `front`/`side`/`back`, 10 poses, 7 moods) |
| `entities.js` | Open Entity Registry: `registerEntity(name, fn)`, `drawEntity(ctx, name, opts, t)`. Built-ins: `meteor`, `giantHand`, `monster`, `shockwave`, `debrisBurst`, `prop`, `ufo` |
| `motion_graphics.js` | `brutalCanvas(ctx, t, { gridLines, grid, step, hudBar, tag })`, `hudHeader(ctx, tag, code, p, { tagBg, accent })`, `kineticSlam(ctx, items, x, y, p, { mode: 'highlight' })`, `brutalWindow`, `statBadge`, `bentoStat`, `splitCompare`, `alertBubble`, `progressBar(ctx, x, y, w, h, pct, { color, fill, label })`, `tickerStrip(ctx, x, y, w, h, t, items, opts)`, `bezierConnector(ctx, from, to, p, { color, lw, width, arrow, state })`, `checklistGrid`, `miniTelemetry`, `nodeGraph`, `cursor`, `transition(ctx, type, p, drawFrom, drawTo)` |
| `evidence_widgets.js` | Bounds-first Part C widgets `(ctx, boundsObj, dataObj)`: `statefulDeviceScreen`, `arcadeLightGrid`, `physicalControlPanel`, `incidentStatusBoard`, `dispatchRouteConsole`, `broadcastScoreboard`, `routedEvidenceChain`, `trackedArtifactTransfer`, `sharedAxisCut`, `evidenceShutter`, `newspaperFront`, `banknotePlate`, `merchantTerminal`, `imprintPress`, `filmstripEvidence`, `shippingManifest` |
| `sfx.js` | `story.cues` (also accepts `story.sfx` fallback): `{ t, type, gain }` (`slam`, `pop`, `boing`, `click`, `whoosh`, `boom`, `riser`, `roar`) + auto-ducking groove bed |
| `timing.js` / `captions.js` / `engine.js` | `L`, `Wd`, `wordCue`, `story.qualityCues` (`{ id, at, by, bounds: [x,y,w,h] }`), sticker/frosted karaoke captions, `--safe-zone` QA |

## 3. Adding Any New "Crazy Event" Entity (15-Line Pattern)
```js
import { registerEntity } from '../core/entities.js';
import { PAL, INK_W, brutalBox, comicStarburst } from '../core/draw.js';

registerEntity('giantRobotFoot', (ctx, o = {}, t = 0) => {
  ctx.save();
  ctx.translate(o.x ?? 540, o.y ?? 900);
  brutalBox(ctx, -110, -140, 220, 140, 18, PAL.coral, { shadowX: 10, shadowY: 10, lw: INK_W });
  ctx.restore();
});
```

## 4. Render & QA Commands
```powershell
$py = "C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe"
& $py neubrutalism-engine\scripts\render.py demo --audio
& $py neubrutalism-engine\scripts\render.py demo --check
& $py neubrutalism-engine\scripts\render.py demo --stills
& $py neubrutalism-engine\scripts\render.py demo
& $py neubrutalism-engine\scripts\test_engine.py
```
