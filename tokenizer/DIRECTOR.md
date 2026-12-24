# Directing a faceless short

Use [profiles](../profiles/README.md) to set engine scope. Only mapped, callable suggestions become reusable leads; direct original scenes and `registerEntity` hero visuals wherever the story benefits.

## Start here

Read [lessons](../gateway/lessons.md). Capture the idea, script, engine, format, and factual constraints in `production/brief.md`, then run the tokenizer:

```powershell
python -B tokenizer/tokenize.py <project>/script.json --engine neubrutalism --json
```

Save UTF-8 JSON to `production/tokenizer.json`. Choose `minimalism`, `neubrutalism`, or `echo`. Treat matches as leads, never as a quota: prioritize bespoke motion choreography, custom `registerEntity` props, `drawCityWorld` / `drawIllustratedMap` worlds, and kinetic typography over generic card wrappers. Verify dates, units, and that matched actions actually happen. See [ENGINE_HANDOFF.md](ENGINE_HANDOFF.md) and [echo-engine/DIRECTOR.md](../echo-engine/DIRECTOR.md) for ECHO.

## Visual direction

Read the script aloud. Define the opening promise, causal turn, and payoff, plus a visual question each beat answers on screen. Sketch two treatments for the hook and hardest beat and pick the clearest with the least scanning.

- **Hook:** Put the contradiction or physical prop in frame 1; avoid decorative build-ups that delay recognition.
- **Framing & POV:** Alternate wide world/geography views, tight close-ups, and macro object inserts. Give the main subject clear silhouette and depth separation at phone size.
- **Continuity & Pacing:** Carry a prop, label, or motion across cuts (`trackedArtifactTransfer`, `anchoredMatchCut`, `sharedAxisCut`). Leave a clean reading hold on state changes; loop the closing line cleanly into the hook.
- **Craft:** See [CRAFT_REFERENCES.md](../shared/CRAFT_REFERENCES.md) and [Video 17](../gateway/lessons.md) (never repeat identically framed panels across beats).

## Handoff (`production/shot-plan.md`)

Bind approximate cues to word timings during production:

| Field | What to write |
| --- | --- |
| Premise and throughline | Opening promise, payoff, recurring visual, engine, format, factual caveats. |
| Per-shot rows | Narration range, viewer question, **visual source class (`real_ss` / `kinetic_type` / `generated_broll` — keyword-check for real SS first; `generated_broll` only when no real SS exists and kinetic type cannot carry it)**, focal object/composition, camera purpose, start -> end state, spoken cue, transition/SFX, library or custom `registerEntity` art, review check. |
| Alternatives | Two openings + two treatments for the hardest beat, and why the winner reads best. |
| Lessons | Relevant prior failure and the concrete preventive choice in this plan. |

Open the [production playbook](../shared/PRODUCTION_PLAYBOOK.md) and the chosen engine skill once every consequential line has a visual job.

## ECHO worked example (`echo` engine)

1. **Premise:** *Anchoring Bias* — Promise: *"They texted back. You still read it as rejection."* Payoff: *"You didn't compare them. You compared a random anchor."*
2. **Timed tokenizer:** `python -B tokenizer/tokenize.py echo-engine/<project>/script.json --engine echo --timed --json`.
3. **Shot mapping:** `S01` (`motion` captions): `brutalTypographicHook` + `createPhoneProp` (`unread`, `"Hey, free later?"`); `S02` (`ordinary`): `oneLineBridge` -> `shutterWipe` -> `phenomenonReveal` + `impressionTiles` / `routedConnector` / `assumptionSwap` holding `MSG-01` fixed; `S03` (`motion`): `motionCaptionBeat` into `mirrorCard` with `1.5–2.0s` hold.
4. **Caption ownership (mandatory rule):** Explicitly decide per line which beats need a visual (silhouette, widget, B-roll, or screenshot) and which do not. Show **stylised** captions only over those visual beats; when nothing else is on screen, do **not** add filler covers — mark the beat `captionOwner: 'motion'` and carry all spoken words with kinetic typography (no duplicate caption bar).
