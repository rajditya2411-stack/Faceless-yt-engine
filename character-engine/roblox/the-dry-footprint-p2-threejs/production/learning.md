# Learning Notes — The Dry Footprint · Part 2 (`the-dry-footprint-p2-threejs`)

- **Build packet:** `render-wgb5jc9w` (`trial vids/roblox--the-dry-footprint-p2-threejs--render-wgb5jc9w.mp4`, `69.58 MB`, `1080 × 1920 @ 30 fps`, `54.500 s`, `1,635` frames, `passed: true`, `warnings: []`)
- **Preview vs. Build:**
  - `preview`: `medianCaptureMs: 54.26 ms`, `totalSeconds: 295.84 s`, `8/8` face pixel probes passed (`60–982 px` per feature).
  - `build`: `medianCaptureMs: 53.36 ms`, `totalSeconds: 280.85 s`, `-14.3 LUFS / -1.4 dBTP`, `outputVerified: true`.
- **What we fixed before the single full build:**
  1. **Unstable seek at `f690` (`204 px`, `max=3`):** Skia rotated-text/stroke rounding on `drawWarrantOverlay`; resolved by caching the parchment onto an offscreen canvas (`warrantSprite`) and separating `VOID` cleanly below `KIRAN` (bit-for-bit stable across all 34 forward/backward seeks!).
  2. **657 strict QA warnings → `0`:** Fixed `worried` expressions on tense cuts (`S04a`, `S06a` → `terrified`, `S09a` → `guilty`), planted stair poses (`S02a`/`S02b`), shoulder-reach clamping (`S03b`/`S09b`), whip-spin gaze arc (`S06a`), moving-deck soles (`S10`), and cut-seam feet flags.
  3. **Framing polish from `contact.jpg`:** Pulled back `S01a`/`S02a`/`S06a`/`S06b`/`S09a`, framed Door `"2"` clearly in `S02b`, moved `S03b` inside the landing wall, seated tongs flush on the hot plate in `S07`, and aligned the steaming pier footprint cleanly beside Kiran's boat in `S10`.
- **Environment note:** On Windows, invoke `pipeline.produce` from `G:\GitHub\faceless-shorts-skill` (junction target matching `ROOT`) so `roblox_cache.py` subpath checks succeed cleanly.
- **Data note:** `gateway/quality/history.py` expects `"start"` and `"end"` keys in `data/lines.json`; keep both `at`/`dur` and `start`/`end` when writing custom Kokoro `lines.json`.
