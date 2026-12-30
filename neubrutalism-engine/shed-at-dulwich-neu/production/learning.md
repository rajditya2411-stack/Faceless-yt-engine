# Production Learning — `shed-at-dulwich-neu` (Video 34 Rebuild)

## What Worked
- Replacing generic `drawCityWorld`, `bentoStat`, and `nodeGraph` widgets with bespoke `gardenBackyard`, `rankClimbBoard`, and `openingNightTable` eliminated visual boilerplate and cleared all `quality-report.json` findings (`findings: []`).
- Word-locked cues (`Wd('shaving')`, `Wd('dishwasher')`, `Wd('foot')`, `Wd('one')`, `Wd('ten')`, `Wd('microwave')`, `Wd('praised')`) sync directly to prop state changes and camera punches.

## Root-Cause Bugs Fixed Engine-Wide From This Build
- Fixed `bentoStat`/`statBadge`/`statCard` ignoring `opts.value` (`100` default bug), `nodeGraph` ignoring `opts.hubLabel` (`YOU` default bug), `kineticSlam` ignoring `obj.color`, and `engine.js` ignoring `sh.transition`.
- Fixed `_canvasDark` state leak in `neubrutalism-engine/core/motion_graphics.js` when dark `brutalCanvas` shots precede/follow custom non-`brutalCanvas` scenes during scrambled seeking.
- Added `gateway.preflight`, determinism check, and cooldown/unmatched-widget warnings directly to `--check` (`render.py`).
