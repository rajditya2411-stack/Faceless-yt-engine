# Learning — DEXON: Claude Opus 5.6 Launch (`opus-5-6-launch`, `v1`)

- **Candidate:** `dexon vids/opus-5-6-launch.mp4` (`48.24 s`, `6.46 MB`, `sha256: efc52e88522139115e23ab9d4aafd160d5b4afa717895ab89db1142a4d6ee955`).
- **Gateway Packet:** `minimalism-engine/opus-5-6-launch/renders/gateway/render-s_c80ejs/`.
- **Audio & Pace:** ElevenLabs Habib `1.18×` (`177.8 WPM`, `143` words); **`-13.9 LUFS / -2.6 dBTP`** with `bgm-engine` (`dexon_newsroom` + `dexon_verdict` + 12 targeted cue types, zero comedy SFX).
- **Proxy Results:** `graphics: 100.0 (27)`, `motion: 93.75 (16)`, `widgets: 100.0 (6)`, `editing: 100.0 (4)`, `blackdetect: ZERO`. Only 1 advisory cue (`effort_shot`, `22.59s`).
- **Lessons Caught Before Encode:**
  - `drawScreenshot` draws its 8px ink + 5px accent underline upward from `target.y + target.h` — shifting `markRect` down cleanly below baseline keeps every highlight razor-sharp instead of crossing text descenders.
  - Removed literal Stitch spec annotation `"HIGHLIGHT EDGE ON CHANGED HALF ONLY"` from `minimalism-engine/core/dexon-widgets.js:beforeAfter`.
  - Replaced `kineticStrikeReplace` on `close` with `kineticVerdictSplit` so `"Read the fine print before you turn on Fast."` doesn't contradict itself.
  - Giving Nano Banana B-roll (`broll-fast-dial.png`) a brief clean reveal beat before sliding `beforeAfter` on top makes the edit breathe dramatically better.
- **Note on `pipeline.produce`:** Running two builds concurrently hits the single global SQLite `workspace_lock`; queue sequential builds cleanly.
- **Approval Status:** Approved & uploaded by user (`2026-12-24`); promoted to `dexon vids/opus-5-6-launch.mp4` and removed from `trial vids/`. Fed into SIE via `sie approve`.
