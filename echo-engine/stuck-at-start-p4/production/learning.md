# Learning Log — ECHO Video #1, Part 4 (*The 20-Second Wall*)

- **Project:** `echo-engine/stuck-at-start-p4`
- **Candidate:** `trial vids/echo--stuck-at-start-p4--render-pc6ssmgn.mp4` (`78.400 s`, `91,357,591 B`, `1920×1080 @ 30 fps`, SHA-256 `9ba107bd0f400e62b3d87985d4d057f7ab75301e349d39e011aa63dae2942a66`).
- **Packet:** `echo-engine/stuck-at-start-p4/renders/gateway/render-pc6ssmgn/` (`sie-feedback.json` SHA-256 `84d43ae59eb922bb41b7981efae520290321fb05123219dc98e053e2e89020f7`).
- **Scores:** **`graphics: 100.0 (75/75)`**, **`motion: 100.0 (9/9)`** (`+100.0` vs `spotlight-effect`), **`editing: 100.0 (4/4)`**, **`rounded_paths_observed: 0`**, **`findings: []`**, **`-14.0 LUFS / -1.5 dBFS / LRA: 3.1 LU`**, `blackdetect: 0`, `loop_silence: 0.616 s`.
- **Approval Status:** Pending user review (`uploaded` promotes to `echo vids/` and runs `sie approve`).

## Key Findings & Craft Notes

1. **Preview caught real blockers in 60 s before the 11.5-min encode:** `sie-preview.json` caught `BRICK WALL` glyph bounds rising above `y=0` during its entry drop (`echo_text_outside_active_picture`), 4 wide hold segments (`S04B`, `S06A`, `S10A`, `S14` → split cleanly to 25 tighter beats), and 2 slightly loose `qualityCues` windows (`p4_s02_slam`, `p4_s07_flatten`). Fixing all of them yielded a clean **first-encode Triple-100.0 with `findings: []`**.
2. **Real portrait paired cleanly with graphic book plate:** Verified CC BY-SA 3.0 Wikimedia Commons headshot of **Shawn Achor** (`shawn_achor.png`, cropped B&W `512×512`) sits crisp inside `P4_S03_AchorBookPlate` alongside *The Happiness Advantage* and horizontal Clinical Blue guitar, with photo credit.
3. **Full 21-shot pre-encode sheet inspection paid off:** Spotting `S18`'s folding desk line crossing `[01..05]` and `LATER?` and `S14`'s empty opening 2.8 s blueprint gap before encode made both beats broadcast-clean on the single full render.
4. **Rolling 5-project window preserved:** Rotated `illusion-of-transparency` into `echo-engine/ARCHIVE.md` and removed its folder upon creating `stuck-at-start-p4`. Zero `.mp4` files across all 5 active engines.
