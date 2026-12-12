---
name: refining-tests
description: Universal QA and refinement gate for code-generated video pipelines (2D Canvas, Three.js/WebGL, GSAP, Remotion, hybrid). Enforces Storyline Coherence, Word-Locked Sync & Audio Mastering, Character Anatomy, Still-First Visual Craft, Determinism, and Post-Render Verification.
---

# Refining Tests — Universal Video QA & Refinement Protocol

## Delivery sequence

1. Read [lessons.md](../lessons.md). Plan beats with a clear dominant subject, active staging, and genuine visual progression (custom `registerEntity` hero art, world/map scenes, or kinetic motion—never a static card slideshow).
2. Run the engine renderer to execute automated refining checks and encode a candidate. Fix failures and re-render.
3. Follow [review/README.md](../review/README.md) and [review/CRITIQUE.md](../review/CRITIQUE.md) on the exact encoded candidate.
4. Audit applicable rules in [lessons.md](../lessons.md) via `lessons-audit.json`, then run `gateway/review/check.py release` (only through Gateway).

### Video 17 regression checks

- Never repeat the identical visual composition across 3+ adjacent beats or reduce a story to generic `statCard` slides with swapped headlines.
- Include bespoke hero/macro art or a meaningful state-changing visual mechanism (not frozen KPI numbers).
- Avoid tiny lonely islands (`< 420px`) floating in dead space without supporting staging; compact hero inserts with custom art or multi-element staging are encouraged.
- At least half the shots must evaluate to non-identity camera framing (`evalCamera` zoom/pan/drift/punch).
- Scrub promise/number beats to verify zero placeholder values (`METRIC` / `100`) or contradictory labels.

---

## Gate 0: Storyline & Premise Coherence

1. **Hook (0–2s):** Open immediately on the contradiction or physical prop—no slow greetings.
2. **Causal Chain:** Setup -> Escalation -> Climax -> Payoff with concrete nouns, real numbers, and physical props.
3. **Continuity:** Keep lighting, outfits, and recurring props consistent across cuts unless time/location shifts.
4. **Loop Target:** Final line flows grammatically and visually back into the hook with `<= 0.65s` total loop silence (`outro + lead`).

## Gate 1: Audio-First, Word-Locked Sync & Mastering

1. Write `script.json` in **UTF-8 without BOM**. Generate narration (`--audio`) and extract word timings first.
2. Every spoken line must map to non-empty captions (`<= 0.15s` anchor drift, `>= 0.25s` display, inside horizontal safe margins).
3. Duck SFX/music `-12` to `-18 dB` under voice, 2-pass `loudnorm` to **`-14.0 LUFS ± 0.5 LU`**, true peak `<= -1.0 dBTP`, zero clipping.

## Gate 2: Character Anatomy (when characters are used)

Verify `front`/`side`/`back` views across poses: forward-bending elbows, backward-bending knees, 1:1 sleeve-to-arm rotation, zero head/torso hand penetration, bilateral counter-swing in front walk/run, grounded `GROUND_Y` foot contact, and accurate `hold(x, y, ctx)` prop attachment.

## Gate 3: Still-First Visual Craft & 9:16 Safe Zones

1. Inspect `--stills` + `contact.png` + `safezone_hook.png` muted: every frame must read as a deliberate illustration with clear foreground/midground/background depth.
2. Rotate shot framing (`wide_establishing`, `closeup_face`, `object_insert`, `profile_action`, `top_down_map`) rather than locking all beats to one medium box.
3. Keep vital faces, text, and captions out of Top `15%` (`y < 288`), Bottom `22%` (`y > 1498`), and Right `12%` (`x > 950`).

## Gate 4: Determinism & Numerical Safety

- Step time deterministically (`t = frame / fps`, never `Date.now()` or `rAF` delta).
- Use easing (`out3`, `outExpo`, `back`, `spring`), clamp `seg()`/`lerp()`, guard `NaN`/`Infinity`/`r <= 0` and audio ramps `<= 0`.
- No unmotivated single-frame `dir` flips.

## Gate 5: Post-Render Verification

1. Run engine `test_engine.py` (UTF-8 no-BOM, math/camera/SFX edge cases, caption coverage).
2. `ffprobe` confirms `1080x1920`, `30/1` fps, `h264`/`yuv420p`, `aac`, duration matching `narration.wav` (`±0.2s`).
3. Inspect `spot_check.jpg` and `shot-*.jpg` directly from the final `.mp4`, verify `index.html` loads with `0` errors, and report only observed measurements.

## ECHO Profile (`echo-v1`) & Moved Media

For `echo-engine/` projects, Gateway validates the Canvas 2D trace, `active_rect == [0, 656.25, 1080, 607.5]`, `caption_ownership`, 2D reframing, deterministic seeks, and black bars (`echo-engine/boundary.md`). Resolve moved candidates by packet hash via [review/README.md](../review/README.md).
