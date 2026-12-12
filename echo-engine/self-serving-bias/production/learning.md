# Learning Note — ECHO: Self-Serving Bias (`echo-engine/self-serving-bias`)

- **Candidate:** `echo-engine/self-serving-bias/renders/gateway/render-igsplkfx` (SHA-256 `73935c9b38cf90f21b65fb512c57f9caf45bb5c087b917e4afafd06953e3419e`)
- **Delivery:** `echo vids/self-serving-bias.mp4` (`25.27 s`, `-14.0 LUFS`, `-1.0 dBFS` peak)
- **What worked:**
  - Fixed `echo-engine/scripts/render.py`'s `ThreadingHTTPServer` listen backlog (`request_queue_size = 128`) after improved boot diagnostics caught `net::ERR_CONNECTION_REFUSED` during parallel ES module loading on Windows.
  - Pure Canvas 2D staging (`S01_Hook` dual ledger -> `S02_DualRule` splitter -> `S04_CreditSpotlight` 3-column grid -> `S05_BlameDeflect` shield) cleared `gateway.quality.cross_story` as **`distinct`** (`leads: []`).
- **Next-use check:** For ECHO `echo-editorial` shots, verify `wordCue` and `LIB` exports against `endowment-effect/story.js`'s `bootEngine(({ stage, theme, timing }) => ...)` signature before preview.
