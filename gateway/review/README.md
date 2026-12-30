# Gateway video review

Pass the **packet directory** to `review` and `release`. Resolve its exact media by SHA-256 across explicit `--media`, stored references, adjacent media, and approved roots (`trial vids` staging-only; `YT-videos` or `echo vids` for final targets). Neither a moved MP4 nor a technical pass constitutes release.

Use [CRITIQUE.md](CRITIQUE.md) while preparing the packet, and [ENGINE_HANDOFF.md](ENGINE_HANDOFF.md) for engine profiles.

1. **Refining tests.** Pass [refining-tests/SKILL.md](../refining-tests/SKILL.md). Packet must contain `refining-pass.json` and `review.json`.
2. **Review the export.** Play the exact hash-matched MP4 start to finish with sound. Inspect `shot-*.jpg` for entry, settled view, and exit, plus suspect cuts/anchors at phone size. Leave pending if playback/audio cannot be checked.
3. **Record observations.** Fill `review.json` with reviewer name, `full_playback_with_audio: true`, `whole_clip` notes, and per-shot `timestamp`, `focal_span_px`, `isolated_card`, `layout` (`establishing`, `close-up`, `split`, `network`, `timeline`, `grid`, `centered-card`, `asymmetric`, `map`, `full-bleed`; ECHO adds `editorial`, `mirror`), and the 5 observation fields. Set `decision: "pass"` only after resolving defects; re-render and review the new packet after edits.
4. **Check the review.** Run `python gateway/review/check.py review "<candidate-folder>"`.
5. **Audit lessons and release.** Read [lessons.md](../lessons.md) and fill applicable checks in `lessons-audit.json` (ECHO-only items are skipped on Min/Neu profiles) with timestamps and prevention evidence. Set `read_current_lessons: true` and `decision: "pass"`, then run `python gateway/review/check.py release "<candidate-folder>"`. Deliver only the file verified by `released.json`. Changes to `lessons.md` expire pending review/audit hashes.

## Cast, world, and engine verification

Characters and cities render via `shared/characters.js` and `shared/city.js` (`Kai`, `Mira`, `Rohan`, `Ira`, `Dev`, `Nia`, `Arjun`, `Rhea`, `Vik`, `Sia`, plus `_serious` variants; `views`: `front`, `side`, `back`, `threeQuarter`; `drawCityWorld` supports `layout: 'boulevard'` or lateral staging). Preview in browser via `python -m http.server 8080 --bind 127.0.0.1` -> `/gateway/review/`.

```powershell
& C:/Users/inatel/.faceless-shorts/venv/Scripts/python.exe gateway/review/verify.py --video
& C:/Users/inatel/.faceless-shorts/venv/Scripts/python.exe minimalism-engine/scripts/test_engine.py
& C:/Users/inatel/.faceless-shorts/venv/Scripts/python.exe neubrutalism-engine/scripts/test_engine.py
```

Distributing an engine requires the sibling `shared/` directory.

## ECHO Active-Picture Profile (`echo-v1`)

Use [echo-engine/boundary.md](../../echo-engine/boundary.md) and its quality/anti-repeat references (including pending candidates). `echo-engine/` projects use `echo-v1` (pinned in `refining-pass.json`):
- **Trace & Bounds:** `OP.gatewayTrace()` validates `active_rect == [0, 656.25, 1080, 607.5]` and `caption_ownership` (`duplicatedWords == 0`, `uncoveredWords == 0`).
- **Diagnostics:** `proof_sheet()` marks the 16:9 active picture (`#f0784a`) and subtitle strip (`#5b8db8`); `edit_diagnostics.measure()` checks active-picture motion and `bar_leak_frames: []`.
- **Review:** Supports `editorial` and `mirror` layouts (`>= 3` distinct setups across `>= 3` shots), requires `whole_clip.echo_boundary` comparison and per-shot `observations.entry_and_depth`.

## Character stills profile

Normal Character Engine builds use `character-stills-v1`. Inspect the held compositions and changes across cuts using the encoded shot sheets. Use the standard layouts or `insert`, `reaction`, and `character-action`. For an uncaptioned scene, record the spoken cue and its picture timing in the caption review. Follow the same full playback, lessons audit, and receipt checks.
