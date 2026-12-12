# Learning Note — ECHO 06: The Endowment Effect (`echo` / `echo-editorial`)

- **Project / Candidate:** `echo-engine/endowment-effect/` -> `echo-engine/endowment-effect/renders/gateway/render-h43isa3u/candidate.mp4` (`sha256: d7fd38cd396cddf09e8d3ea7c7a05b8ef2a2bbe0bef7ab03ce064a25a5e6c01c`)
- **Duration & Profile:** `54.033 s`, `echo-editorial` (`echo-v1`), Kokoro `am_puck` x `1.08` (`156/156` words aligned, `captionPaging: "pause-aware"`).

## What Worked & Revisions Caught During Stills Inspection
1. **Datum-Drop Verification (`S08_PremiumCollapse`):** Preview still `still_07_46.90s.png` revealed that `purePlacementStudy` keeps its right-hand specimen card elevated even near `progress = 0`, contradicting a `"premium vanishes"` collapse beat. Replacing it with a bespoke Canvas 2D `drawElevationCollapseDatum` made the `$7.12` column visibly drop onto the `$2.87` dashed parity line, confirmed in `shot-08.jpg` (`42.27s -> 44.63s -> 46.97s`).
2. **Phone-Scale Hierarchy (`S02`, `S05`, `S06`, `S07`):** Compact study widgets from Sheets 05–06 (`silhouetteSurplusStudy`, `parallelAlignmentRails`, `branchMergeBifurcation`, `endpointContactAcknowledge`) carry crisp `10px–12px` mono specs that read best when kept at `~270–430px` height and paired with high-contrast Barlow Condensed summary plates below them for `270×480` phone legibility.
3. **Cross-Story Originality (`Blunder #04`):** Directing `MUG-01` continuity, the zero-reference Prospect curve (`S05`), and the foraging territory perimeter (`S06`) from the mechanism before selecting widgets produced `status: "distinct"` (`0` leads) in `gateway.quality.cross_story` against 19 prior ECHO traces.

## SIE Motion Diagnostic Note (`quality-report.json`)
- **Observation:** `quality-report.json` scored `motion: 16.67` (`5` `cue_without_visible_change` advisories at `cornell-split`, `cornell-712-gap`, `loss-aversion-curve`, `foraging-defend-route`, and `premium-collapse-stamp`), even though `shot-02`..`shot-08` show those transitions visually.
- **Root Cause:** Most of the widget pixel animation ran over longer `1.5–3.3 s` spans *before* the declared `qualityCue` window, or inside a smaller badge within a large `830×690` bounding box.
- **Next-Use Action:** Anchor `qualityCues` tightly around the **exact spoken trigger window** (`[at - 0.05, at + 0.45]`) and box the specific changing sub-element (e.g., the rotated stamp or delta badge) rather than the entire container plate; also complete human audio playback and update `sie-feedback.json` / `review.json` before release.

## Missing Evidence
- Human playback with audio (`full_playback_with_audio: false` in `review.json`) and Gateway release receipt remain pending until reviewed with sound.
