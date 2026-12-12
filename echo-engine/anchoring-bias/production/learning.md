# Production Learning Note: ECHO 01 — Anchoring Bias

- **Engine & Format:** `echo` / `echo-editorial`
- **Candidate:** `echo-engine/anchoring-bias/renders/gateway/render-i854v6ta/candidate.mp4` (`sha256: d2f5c76fa80a79d120a45d99f81527d4b01cbfb8ea3e5c4a8b0a4176f1add94d`)
- **Status:** Technically passing (`media_integrity: pass`, `captions: pass`, `canvas: pass`); awaiting human playback with sound (`review.json` pending).

## What Worked
1. **Explicitly resetting 3D prop transforms per shot:** Resetting `phone.group.position` inside every shot's `draw()` prevented mid-timeline mutations from leaking across seeks.
2. **Caption ownership (`motion` vs `ordinary`):** Marking `S01_Hook`, `S03_Reveal`, and `S06_MirrorPayoff` as `captionOwner: 'motion'` kept `68/68` words covered with `0` duplicates and `0` subtitle collisions.

## Next-Use Action
- Pin `qualityCues` bounds to the exact 2D text/widget region that changes on the cue (e.g., the `rejection.` highlight box in `S01_Hook` rather than `phoneProp`) so SIE `analysis.py` measures the active pixel delta directly.
- No new dictionary phrase or library promotion needed yet; wait for Episode 02 (`Confirmation Loop`) before proposing any `echo-editorial` floor updates.
