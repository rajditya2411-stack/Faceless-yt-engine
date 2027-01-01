---
name: echo-engine
description: Direct and preview original characterless motion graphics in ECHO. Use Canvas 2D for physical mechanisms, comparisons, evidence, kinetic type and narrated shorts across subjects.
---

# ECHO • Start with the action

Write the viewer’s question and a sentence describing what changes on screen with sound off. Do this before opening a catalog or older episode. Honor an existing channel and its approved words. If a performance carries the story, return to the workspace route table.

## First five minutes

1. **Direct.** For each hard beat write question → visible start → action → changed state → exact cue → next cut. Pitch a second way to prove it. Use the [decision tree](DIRECTOR.md#choose-the-action) if the answer is unclear.
2. **Choose tools.** Reuse a component when it performs that action, adapt when its behavior is close, draw locally when the mechanism is missing. Zero tokenizer hits are fine. Inspect a prior story for repetition after pitching. Never copy an episode layout as the starting point.
   Before writing custom comparison, connector, cut, or caption code, check `production/tokenizer.json` for `library_matches` and `choreography`, then look up promising candidates in the [Sheet quick picker](MOTION.md#sheet-quick-picker).
   In the shot plan, explicitly decide which lines need a visual (silhouette, widget, B-roll, or screenshot) and which do not, and mark who owns captions at each beat. **Caption rule:** show **stylised** captions only when a visual is on screen; when nothing else is on screen, do **not** add filler covers — give the full spoken line a [kinetic caption treatment](MOTION.md#kinetic-caption-direction) (`captionOwner: 'motion'`) with no duplicate caption bar.
3. **Prove.** Build the hardest 5–8 seconds first. Check entry, moving edge, arrival and hold muted at phone size. Then check type, words and sound. Record a failed frame, correction and retest if anything misses. Deliver editable source with the preview. Stop there for a preview request.

## What stays fixed

Use `echo` and `echo-editorial`. Keep Canvas 2D at 1920×1080 logical pixels inside the centered 1080×607.5 picture starting at y=656.25 on a black 1080×1920 portrait at 30 fps. Use Ink and Paper (alternating high contrast — never monotonous all-dark slabs or 9+ color clutter), Signal for a meaningful change, Barlow Condensed for display, Commissioner for reading and Spline Sans Mono for details. See [tokens](core/theme.js) and [boundary](boundary.md). Use planar camera moves for a reason. Hold the reference still during measurement.

**Channel lane & learned targets (mandatory):** ECHO is **applied everyday psychology (Spot + Build)** — focus, building, decisions, habits, learning, and communication. **Never write dating/relationship/crush/ex/texting-anxiety episodes.** Target the proven **6-beat Spot-to-Build arc** (**6 lines · 70–98 words · 33–40 s · 120–145 WPM**), **40–50% open kinetic typography** (`captionOwner: 'motion'`), and active within-shot motion (`lumaΔ >= 1.2`, `endHold <= 1.0 s`). **2027-01-01 Brand/Color/Script Upgrades:** lock **Signal Orange `#F0784A`** (`#A63E24` text on Paper!) + Paper `#F1EFE8` + Ink `#111110` as ECHO's 80%+ DBA (sub-accents incl. `cortisolOnDark #EB5E57` are small secondary data marks only), zero blank Frame 0s, regular-width `Commissioner` mixed-case captions (`Barlow Condensed` ALL-CAPS strictly on 1–3 word hero stamps), `1–2` deliberate `200–350 ms` dramatic micro-pauses, new `bgm-engine` SFX (`low_rise`, `inertia_ramp`, `apple_keyboard`, `glass_shine`, `gear_click`), and test the **`TRAP`** formula (`scriptwriter-skill/SKILL.md`). See [DIRECTOR.md](DIRECTOR.md#applied-psychology-lane-spot--build-mandatory) and [profiles/ECHO.md](../profiles/ECHO.md).

**Voiceover rule:** ECHO videos must use the user's **ElevenLabs voicenote** from `echo vns/` — never silently generate Kokoro TTS. Check `echo vns/` first; if the matching voicenote is missing, give the user the exact script and wait for them to place the ElevenLabs MP3 there (unless they explicitly request Kokoro).

## Open only what you need

- For a runnable example, open [setup](SETUP.md) and run `python -B fluid-link/preview.py --encode` from this folder. [Fluid link](fluid-link/story.js) shows a sealed mechanism and an alternate type treatment. Study the technique after your first pitch.
- For clips, cues, text fit, cuts or sound, use [motion recipes](MOTION.md#working-recipes). For optional assets, inspect [exports](core/library.js) after choosing the action. For a new chat, use [prompts](PROMPTS.md).
- For production, use the repository profile, shared director, lessons and Normal handoff listed in [setup](SETUP.md#repository-production). Apply the four reference failure checks in the boundary. Keep any existing delivery until the exact replacement clears Gateway. A preview grants no release, training or publishing authority.
