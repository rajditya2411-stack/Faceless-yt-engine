# Production Brief — ECHO: Intermittent Reinforcement

- **Channel & Engine Profile:** `ECHO × echo` (`echo-editorial`, `echo-engine/`)
- **Target Output:** `echo vids/echo-intermittent-reinforcement.mp4`
- **Voice:** Cloned `nishi` (`shared/voices/nishi.json` via VoiceStudio / OmniVoice, `speed: 1.0`, `foley: true`, `captionPaging: "pause-aware"`)
- **Geometry:** `1080×1920` portrait with centered `16:9` active picture (`[0, 656.25, 1080, 607.5]`) and `#000000` black bars; `1920×1080` Canvas 2D stage (`Ink & Signal` palette).
- **Locked ECHO Structure:** Second-person hook -> one-line bridge -> `"It's called Intermittent Reinforcement."` -> variable-interval mechanism (`4m` / `19h` / `2m` vs steady baseline) -> `"So here's the mirror."` -> Mirror Card payoff.
- **Anti-Repeat Check:** Distinct from `confirmation-loop` (no right-side filter/weight stack or `evidenceStack` + `binarySplitVerdict`). Uses a custom 2D variable-interval reel + dual-track reply timeline (`STEADY` vs `ERRATIC`) + fixed phone message (`MSG-01`).
