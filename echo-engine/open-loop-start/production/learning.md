# Learning — ECHO | `open-loop-start` (2026-12-25, `approved`)

- **Final promoted outputs:**
  - `echo vids/open-loop-start-bgm1.mp4` (`echo_meanwhile` → `shared_filaments`, CC BY 4.0) — SHA-256 `d35e6f1f114074cc475f2495e3a5fd7d8685b0e5d2fa694c1eab7b673f6bb486` (`-14.35 LUFS / -1.25 dBTP`)
  - `echo vids/open-loop-start-bgm2.mp4` (Tyler, The Creator — *"THANK YOU"*, `4:36.2` drop) — SHA-256 `1547786cba2dc41929e67780c0ffbafcbda5ac85bf3f4b78f72a893323b586ea` (`-14.31 LUFS / -1.25 dBTP`)
- **Packet:** `renders/gateway/render-5aumenuz` (`graphics: 100.0`, `motion: 100.0`, `editing: 100.0`, `rounded: 0`)
- **Key lessons carried forward:**
  1. **Always balance audio relative to narration RMS** — Nishi was `-24.1 dB` RMS vs. Habib `-17.5 dB`. Raw hardcoded BGM dB drowned the voice in `v1`. Fixed by leveling narration to `-17.5 dB` RMS, BGM `~13 dB` below with `-4 dB` EQ carve @ `1.2 kHz` + gentle `ratio=3.0` sidechain ducking, and un-ducked SFX peaks at `-10.5 dB`.
  2. **Fluid motion graphics > rigid boxes** — replacing `v1`'s 10-column ticket rail & 2 dark RAM boxes with an orbital café cup + `PAID ✓` shockwave, Dieter Rams dual-track mind engine, slanted manuscript draft, and horizon slingshot pushed `motion` from `71.43%` → **`100.0%`**.
  3. **Applied psychology arc locked in `profiles/ECHO.md`** (Ralston + Ronny Mitchell + Kallaway + `@bitterbuilds`).
