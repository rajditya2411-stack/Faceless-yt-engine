# Local quality loop

Resolve candidate bytes by packet hash before recording feedback. Rules mode operates without a learned model; SIE proposes advisory checks and records evidence (`history.sqlite3`). Apply shared instruction updates per the [documentation policy](../../PRODUCTION_HANDOFF.md#documentation-policy). See [LEARNING.md](LEARNING.md) and [ENGINE_HANDOFF.md](ENGINE_HANDOFF.md).

Full renders record start/result events in `history.sqlite3` and write `quality-report.json` beside the Gateway shot sheets. The analyzer runs locally (no model calls) and is **advisory only**; refining, encoded review, and lessons gates govern release.

## Reviewed checks before planning

Set `quality.format` in script.json. Assign a stable `quality.story_family_id` across revisions and give each cut a different `quality.revision_id`. Use `quality.fixture: true` for test projects. Older projects can omit IDs. The revision defaults to a source fingerprint. The family-v2 split joins exact video and story digests, explicit families and engine-qualified project names transitively. Delivery filenames and episode numbers carry no weight. Conflicting claims, fixtures, drafts and unknown scopes stay out. Changed training data or split invalidates an active ranking.

Run `python -m gateway.quality sie brief echo-engine/<slug>` or `python -m gateway.quality sie brief character-engine/roblox/<slug>` after setting the scope. Only the marked SIE block in production/brief.md is managed. The tokenizer also exposes up to three confirmed checks in quality_history.reviewed_risks. Each example cites the earlier project, time, observation and MP4 digest. Map the check to the new action.

Normal preview writes production/sie-preview.json. Review flagged states and perform manual checks where evidence is missing. A clear sample covers only the measured frames. ECHO uses active-picture labels, panel placement and 4 Hz canvas changes. WebGL uses `roblox` with `character-roblox-3d-v1`. Its trace stores 30 fps shot times, projection in the 720 × 1280 viewport, camera, loaded actor and source digests. Authored grip distances above 0.03 m and a required prop leaving view are advisories. A projected center cannot establish occlusion. Provide verified script.words entries with w, line, s and e in seconds. Estimated words are omitted. Caption frames give line precision. Silence can leave timing unmeasured.

On build, preserve the candidate SHA-256 in critique.md and check the staged movie, trace, guidance and feedback against the packet. A pending critique records no playback. Human review and Gateway still decide release. See [reproduction and limitations](../../phase4/README.md).

## Scorecard dimensions

| Dimension | Proxy and evidence |
| --- | --- |
| Graphics | Sampled Canvas panel bounds and vector activity, plus safe-zone risks and camera staging. |
| Motion | Visible encoded pixel delta around declared `qualityCues` inside focal bounds. |
| Widgets | Adjacent identical panel placements (when visual/vector structure also repeats) and default `METRIC`/`100` labels. |
| Editing | Audio mastering (`-14 LUFS`, `<= -1.0 dBTP`), narration margins, caption coverage, and long low-change holds. |
| Backgrounds | Side-region edge density relative to central evidence (Min/Neu). |

Same-story improvement requires `>= +1` point on a 0–100 dimension, no `-1` regression, no hard defect, and `>= 2` comparable dimensions with matching narration/timing hashes.

## Commands

```powershell
python -m gateway.quality history --limit 5
python -m gateway.quality bootstrap
python -m gateway.quality analyze YT-videos/17-outsmarting-press-your-luck.mp4 --format characterless
python -m gateway.quality compare NEW_REPORT.json OLD_REPORT.json --same-story
python -m gateway.quality learn --engine minimalism --format characterless
python -m gateway.quality.calibrate
python -m unittest gateway.quality.test_quality
```

Set `"quality": {"format": "characterless"}` in `script.json` and declare `qualityCues` (`{id, at, by, bounds: [x,y,w,h]}`) for measurable motion checks.

## Bounded refinement & policy (`--refine`, `quality.refine`)

- `--refine` (or `quality.refine: true`) runs one same-story retry for `repeated_panel_placement` on shots declaring `qualityTuning` (`stagger-panel`), selecting the trial only on a measured widget gain with zero regressions (`quality-refinement.json`).
- `python -m gateway.quality policy {validate|activate|status|rollback} --engine <e> --format <f>` manages scoped rollouts (requires 2 independent reviewed wins + holdout + healthy control).

## Reviewer feedback and local guidance

Full Gateway candidates generate `sie-guidance.json` (hard defects + top 3 advisories) and `sie-feedback.json`.

1. Complete `review.json` after full playback with sound.
2. Mark each check `confirmed`, `dismissed`, or `unresolved` with a timestamped `observation` in `sie-feedback.json` (add `additional_checks` for missed `dictionary`/`tokenizer`/`library`/`engine`/`floor` issues).
3. Run `sie guidance "<folder>"` / `sie prepare "<folder>"` as needed; submit production feedback only after explicit approval below.

### Approve staged feedback

Present the full encoded candidate (with video SHA-256) and frozen `sie-feedback.json` (with file SHA-256) to the user. After explicit approval, run:

```powershell
python -m gateway.quality sie approve "<candidate-folder>" --video-sha256 "<video-hash>" --feedback-sha256 "<feedback-hash>"
```

Use `python -m gateway.quality sie backlog --engine neubrutalism --format characterless` for maintenance leads, and `sie compare "<new>" "<old>" --record` for same-story 1% checks.

### Train and validate the local model

```powershell
python -m gateway.quality sie status
python -m gateway.quality sie train
python -m gateway.quality sie activate <eligible-model-id>
python -m gateway.quality sie rollback
```

Training requires `>= 6` training and `>= 3` held-out independent stories with both confirmed and dismissed advisories, beating rules on held-out precision/recall/top-3 confirmed checks before activation.
