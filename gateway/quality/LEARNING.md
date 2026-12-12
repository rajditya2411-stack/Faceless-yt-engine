# Learn from each production

Resolve candidate bytes by packet hash before recording feedback. Apply shared doc changes per the [documentation policy](../../PRODUCTION_HANDOFF.md#documentation-policy). See [ENGINE_HANDOFF.md](ENGINE_HANDOFF.md).

## Before directing

Read [quality/README.md](README.md), [lessons.md](../lessons.md), and the scoped watchlist (`python -m gateway.quality learn --engine <e> --format <f>`). Translate relevant risks into observable shot-plan checks while keeping story, bespoke visual design, and edit pacing primary.

## During revision

Keep the baseline candidate. State the issue, cause, and predicted change; change one tightly related group per iteration so revisions stay diagnostic (prefer fixing issues in preview before re-encoding). If using `--refine`, review the selected packet independently before release.

## After critique

Write `production/learning.md` with: engine/format, issue + timestamp, candidate path/hash, attempted change, observed result, missing evidence, release receipt, and one concrete next-use action.

After full playback with sound, resolve checks in `sie-feedback.json` and submit via [staged feedback approval](README.md#approve-staged-feedback) (`sie approve`) once the user explicitly approves the candidate and feedback file.
