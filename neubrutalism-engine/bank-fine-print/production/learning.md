# Learning Note — Video 31: The Man Who Rewrote His Bank's Fine Print

- **Production:** `neubrutalism-engine/bank-fine-print/` (`inhuman_humans × neubrutalism`, `characterless`)
- **Packet & Candidate:** `renders/gateway/render-fbq4qp6e/` (`SHA-256: 245894bac16c60bcd856709609016eb0bc53e53b235cb5df6ca13c91d7a73de3`), staged at `trial vids/31-bank-fine-print--render-fbq4qp6e--candidate.mp4`
- **Delivery:** `YT-videos/31-the-man-who-rewrote-his-banks-fine-print.mp4` (`GATEWAY PASS`, `1080×1920 @ 30fps`, `31.00 s`, `-14.1 LUFS`, `-1.4 dBTP`)
- **SIE Scores:** `graphics: 100.0`, `motion: 100.0` (6/6 cues), `widgets: 100.0`, `editing: 100.0`, `backgrounds: 83.33`
- **What Worked (1 Preview + 1 Encode Target):**
  - Restored `STATIC_FRAME_MODE = false` + `drift`/`punches`/`shakes` + `world.js` car motion + fixed `bezierConnector`/`progressBar`/`tickerStrip` delivered full kinetic energy natively without needing a Remotion double-render.
  - Running `--stage preview --times 2.4,8.5,14.2,19.8,24.5,29.5` caught widget argument-order mismatches and `contractDoc` scaling overlaps *before* the single full encode, eliminating multi-render retries.
- **Next-Use Rule:**
  - When drawing `statBadge` or light-card elements under `midnightArcade` (where `PAL.ink` becomes `#FFFDF5`), pass explicit dark ink (`#111111`) for text on yellow/lime/white surfaces, and keep `S06` opening zoom `<= 1.06` when `kineticSlam` sits near `y = 385`.
