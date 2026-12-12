# Production Learning Note — Video #10 Fresh Minimalism

- **Engine & Format:** `minimalism` / `characterless`
- **Project:** `minimalism-engine/free-lounge-meals-300-fresh/`
- **Candidate:** `renders/gateway/render-soqx6j61/candidate.mp4` (`sha256: f3b395586bebeb5912b9cfbefae8451483f00657a64099752274d5f8058b53e6`)
- **Baseline:** Rebuilt 100% from scratch reusing only `script.json`, `data/narration.wav`, and `data/words.json` from `free-lounge-meals-300/`.

## Issues Caught & Attempted Fixes
1. **`MG.editorialCard` local coordinate space:** Passing global `x, y` inside `editorialCard` callbacks shifted inner text off-card in `S02`/`S03`/`S05`. Fixed by using `(c, w, h)` local `(0..w, 0..h)` coordinates.
2. **`rr()` path-only behavior in custom canvas widgets:** In `S04` (`drawYearRepeatMatrix`), `rr(c, cx, cy, cw, ch, 4, fill, ...)` left all 300 matrix cells invisible in `render-zioc4gbd/shot-04.jpg` because `core/draw.js`'s `rr()` only constructs the rounded-rect path. Fixed by explicitly calling `c.fill()` and `c.stroke()`, verified in `render-soqx6j61/shot-04.jpg`.
3. **Cue lead-in for settled shot-sheet readability:** Advancing `pTom` (`tResched + 0.45`) and `pNoticed` (`tNoticed - 0.15`) ensured the state flip is visibly readable on the spoken anchor frame.

## Missing Evidence
- Full continuous playback with audio (`full_playback_with_audio: false`) remains pending human review before `gateway/review/check.py release`.

## Next-Use Action
- Whenever writing custom Canvas helpers inside Minimalism `editorialCard` callbacks, always draw in local `(0..w, 0..h)` space and follow `rr()` with explicit `c.fill()` / `c.stroke()`, then verify every `shot-*.jpg` sheet before releasing.
