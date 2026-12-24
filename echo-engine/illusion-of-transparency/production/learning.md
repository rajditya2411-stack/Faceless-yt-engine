# Learning — ECHO: Illusion of Transparency (`illusion-of-transparency`, `v1`)

- **Candidate:** `echo vids/illusion-of-transparency.mp4` (`34.90 s`, `4.93 MB`, `sha256: 3bb6fcf2bf773d71753b88286bb8cb16c19ad4204c6da94fa0f4875f351111d5`).
- **Gateway Packet:** `echo-engine/illusion-of-transparency/renders/gateway/render-zlak5s2i/`.
- **Audio & Pace:** ElevenLabs Nishi `1.06×` (`132.4 WPM`, `77` words); **`-14.0 LUFS / -1.5 dBTP`** with `bgm-engine` (`echo_drift` + `echo_tension`/`echo_clarity` + 11 targeted cue types, zero comedy SFX).
- **Proxy Results:** `graphics: 100.0 (24)`, `editing: 100.0 (4)`, `motion: 33.33 (3)` (`+33.33` vs `spotlight-effect`), `caption_ownership: 77/77 (43 ordinary / 34 motion, 0 dup, 0 uncovered)`.
- **Key Lesson Caught Before Encode:**
  - Lone zero-duration Whisper estimated word (`strangers.`, `14.70..14.70`) tripped Gateway's strict `s < e` caption check → fixed root in `shared/caption_ownership.js` (`0.18s` minimum page window).
  - Removed unverified `"90% DAMPED"` claim on `S05B` barrier wall → replaced with `"HEAVILY DAMPED"`.
- **Advisory Notes for Next ECHO Short:**
  - Vary kinetic widget pairings on opening/closing beats (`S01`/`S06A` flagged cross-story similarity with `psychological-reactance`).
  - Widen/time `qualityCues` windows right onto the rising transition frame so kinetic cues cross the pixel-change threshold cleanly.
- **Approval Status:** Approved & uploaded by user (`2026-12-24`); promoted to `echo vids/illusion-of-transparency.mp4` and removed from `trial vids/`. Fed into SIE via `sie approve`.
