# Production Learning — ECHO Stylised Captions Fixture

- **Engine / Format:** `echo` (`echo-editorial`)
- **Candidate:** `echo-engine/stylised-captions-fixture/renders/gateway/render-dntv7sxc/candidate.mp4` (`sha256: d51758227b2184776eec62bc5f44fdf9f5adc9bbab4608091ed352237be4cfb0`)
- **Control Baseline:** `echo-engine/confirmation-loop/renders/gateway/render-u1qoo2qr/candidate.mp4` (`sha256: 1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b`)
- **Observation:** Inspecting frame 79 (`2.633s`) of the control candidate exposed a contrast bug in legacy `brutalTypographicHook`: flipping the entire target word to dark Ink at `emphP > 0.5` turned the uncovered trailing glyphs (`g.`) dark-on-dark. Using clipped dual-draw in `core/stylised_captions.js` (resting glyphs drawn once, moving rectangle filled, target redrawn clipped to the moving rectangle in inverse foreground) keeps both sides of the moving edge high-contrast at every frame (`2.600s`–`2.667s`) while preserving full period and descender clearance.
- **Next-use action:** Keep `captionOwner: 'motion'` on stylised beats with `stylisedMotionText` as the single source of owned words, and inspect consecutive encoded frames across `ordinary <-> motion` boundaries.
