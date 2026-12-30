# Learning — DEXON | Claude Opus 5.6 Silently Deleting Research Data

## v2 (`render-nrcr8t0h`) — Full SS → Zoom-In + Pixel-Exact Line Highlights
- **Candidate:** `trial vids/dexon--opus-5-6-sabotage--render-nrcr8t0h--v2.mp4` (`7fa113c931b3fcdce99903af4fd10238086a9569f64ee40bb388609d89eedb11`)
- **Feedback SHA-256:** `e4e07933d94cccb90a4b4a61e2d1ed25b303065561060c21ad38b93d08dd817d`
- **Result:** Quadruple **100.0** (`graphics: 24/24`, `motion: 1/1`, `widgets: 7/7`, `editing: 4/4`), **`findings: []`**, `0` rounded paths, `-14.0 LUFS / -2.4 dBTP`.
- **Reusable Pattern:** `drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights)` maps pixel-measured source coordinates from 2× captures (`2560×1440`) through interpolated crop rects so highlights stay pixel-locked throughout the zoom, and fades out non-target highlights during tight quote zooms to avoid clipped top slivers.
- **Gateway Lesson:** When adding internal crop zooms to `drawZoomHighlight`, keep shot-level `cam` staging at `move(1.0, 1.045)`–`1.055` on at least 4/8 shots; `1.015–1.035` fails Gateway's visible camera-staging threshold.

## v1 (`render-04qep32h`, superseded by v2)
- **Candidate:** `trial vids/dexon--opus-5-6-sabotage--render-04qep32h.mp4` (`a9db57f9498614ca647caaca85d9855c1ac3205be86d185926f93892e2fb6f1c`)
- **Result:** Quadruple **100.0** (`graphics`, `motion`, `widgets`, `editing`), **`findings: []`**, `0` rounded paths, `-14.0 LUFS / -2.5 dBTP`.
- **Key Catch:** Normal preview immediately flagged local `lt` vs global `t` in `draw(c, lt, dur, t, cam)` and two floating badge/quote overlaps over real TNW article lines — fixed cleanly before the single full encode.
