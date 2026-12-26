# Learning Note — `ai-startup-graveyard` (`v1`, `render-bc_pbso5`)

- **Real Primary-Source Capture Win:** Live headless Chrome captured `flash.co`'s actual farewell page (`"It's time to say goodbye · Flash"`), `rocket.new`, `anything.com`, `blog.character.ai`, and TechCrunch's bankruptcy headline — **0 generated B-roll needed**.
- **Top-Edge Crop Check:** Preview `caption-proof.png` caught thin white/black nav slivers on `ss-character-logo.png` and `ss-flash.png`; trimming via `manifest.json` `crop_rect` before the single build encode produced spotless borders.
- **BGM Balance Calibration:** Using `library:dexon_hidden_agenda` (`-22.5 dB`) → `dexon_verdict` (`-21.5 dB`) yielded `-21.4 dB` pre-ducking bed RMS (`~2 dB` gentler than `us-chip-security-act`), keeping the cold investigative pulse listenable underneath Habib's `-17.1 dB` voice without overwhelming speech.
- **Determinism Confirmed:** `--disable-accelerated-2d-canvas` gave zero unstable shots on the first build (`15.4 fps`, `2m33s` total).
