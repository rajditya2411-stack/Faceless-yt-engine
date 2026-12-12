---
name: echo-engine
description: ECHO Brutalist Canvas 2D and editorial typography storytelling engine with a centered 16:9 active picture in 1080x1920.
---

# ECHO Engine (`echo-engine/`)

Apply the [engine boundary](boundary.md) and [channel profile](../profiles/README.md) for the current brief.

Use the [ECHO director](DIRECTOR.md) to plan shots and the [motion guide](MOTION.md) to author and review the edit. ECHO accepts the common narration and authored timeline contracts. Choose the episode structure, speech, and visual beat order per brief. For a motion-owned shot, declare the spoken display text in `motionText` and draw it in the shot. Use the [shared handoff](../PRODUCTION_HANDOFF.md) and Normal runner for production.

Read the [ECHO quality boundary](boundary.md) and inspect the linked reference before directing. Work entirely in Canvas 2D. Use recognizable prop silhouettes, plates, cutouts, type, line work, and hard planar offsets for depth. Build a readable prior state at entry and inspect the exact transition, first readable frame and settle. Treat the reference's flagged 4 s, 8–9 s, 14 s and ending frames as required failure cases to check against your own shots.

- **Engine ID:** `echo`
- **Default Quality Format:** `echo-editorial`
- **Output Geometry:** `1080×1920` @ 30fps portrait frame with centered `16:9` active picture (`[0, 656.25, 1080, 607.5]`) and `#000000` black bars above and below.
- **Logical Stage:** `1920×1080` Canvas 2D picture with measured text and fixed caption composition.
- **Palette (Ink & Signal):** Ink `#111110`, Matte `#1D1D1A`, Paper `#F1EFE8`, Ivory `#F5F2E9`, Paper Text `#161614`, Signal `#F0784A`, Burnt `#A63E24`, Alt Blue `#5B8DB8`.
- **Typography (`assets/fonts/`):** `Barlow Condensed` (800/900), `Commissioner` (500/600), `Spline Sans Mono` (500).
- **Library:** Flat phone, brain diagram, clock, paper, stamp, magnifier and indicator props. Each prop factory returns a 2D draw function `(ctx, rect, state)`. Evidence and motion widgets live in `core/library.js`. Use `editorialField`, `evidencePlate`, `evidenceStack`, and `editorialPayoff` to build meaningful foreground, support, and payoff compositions. Opt-in full-picture typographic beats live in `core/stylised_captions.js` (`createStylisedCaptions`, exported from `core/library.js`) and use `captionOwner: 'motion'` with `motionText` derived from the authored lines. See [motion authoring](MOTION.md) and the [visual library](../shared/VISUAL_LIBRARY.md).

## Stylised captions (ECHO opt-in)

Use `createStylisedCaptions(ctx, spec)` at boot for occasional text-only beats on plain Ink or Paper fields while keeping existing widgets, props, and ordinary captions between beats. The spec validates word `occurrence`, emphasis spans, contrast (`>= 4.5:1`), and fit (`authored split -> readable floor >= 44px -> verified-cue phrase pages -> StylisedCaptionFitError`) once fonts load. Review two distinct episodes before locking cross-episode typography defaults; Min and Neu porting stays opt-in per engine in the next phase.

## Choose from the nine Stitch sheets

Use Sheets 01–04 for flat physical props and ephemera, physical staging, data comparisons, and sourced evidence. Use Sheets 05–07 for per-object motion, readable connector endpoints and handoffs, and deliberate cuts or transitions. Use Sheet 08 for typographic beats and Sheet 09 to study how evidence, motion and type can share an edit. The [visual catalog](../shared/VISUAL_LIBRARY.md) lists the callable functions and the [export index](core/library.js) groups them by sheet. The 99 browser fixtures include earlier ECHO components. Stories can author their own arrangements and 2D visuals.

In the shot plan, compare the hardest explanation and the adjacent major beat with a different recent ECHO story. When Gateway surfaces a cross-story lead, inspect the available clips and note the focal object, state change, staging and cut in the packet's critique. Label retained-trace evidence when exact playback is unavailable. Use the [ECHO boundary](boundary.md) for release observations.

Build from the director's action and handoff plan. Preview the main explanation at phone size and confirm the focal change reads independently of the captions. Check that transitions carry the viewer to the next action and leave a readable arrival. Verify any widget's actual rendered labels and values against the brief, especially when a library proof provides sample data.

## Commands
```powershell
$py = "C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe"
& $py echo-engine\scripts\render.py demo --audio
& $py echo-engine\scripts\render.py demo --check
& $py echo-engine\scripts\render.py demo --stills
& $py echo-engine\scripts\render.py demo
& $py echo-engine\scripts\test_engine.py
& $py echo-engine\scripts\test_stylised_captions.py
```
