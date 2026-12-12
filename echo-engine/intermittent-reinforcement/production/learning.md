# Learning Note — ECHO: Intermittent Reinforcement

- **Production:** `echo-engine/intermittent-reinforcement/` (`ECHO × echo`, `echo-editorial`, cloned `nishi` voice)
- **Packet & Candidate:** `renders/gateway/render-dcbebh3e/` (`SHA-256: 072c53ba347d96ab9c35fa62ea5d1e0be76c03091cdee371479d6101a2257448`), staged at `trial vids/echo-intermittent-reinforcement--render-dcbebh3e--candidate.mp4`
- **Delivery:** `echo vids/echo-intermittent-reinforcement.mp4` (`GATEWAY PASS`, `1080×1920 @ 30fps`, `30.71 s`, `-14.0 LUFS`, `-1.4 dBTP`, `graphics: 100.0`, `motion: 100.0`)
- **What Worked:** `nishi` cloned voice via `VoiceStudio-main` (`shared/voice.py`) synthesized all 6 ECHO lines cleanly; `--check --stills` preview caught `mirrorCard` right-edge text overflow in `S06` before the single full encode.
- **Next-Use Rule:** Keep `mirrorCard` `line1`/`line2` under ~38 characters so text never clips against the right card border, and consider keeping a single persistent OmniVoice process in `shared/voice.py` when synthesizing multi-line scripts on CPU.
