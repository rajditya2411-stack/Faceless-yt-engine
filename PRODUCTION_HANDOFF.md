# Faceless Shorts production handoff

Start with the [channel and engine profile](profiles/README.md). Record the channel, engine, and `quality.format` in `production/brief.md`. Use this handoff for Minimalism (`minimalism`), Neubrutalism (`neubrutalism`), and Brutalist ECHO (`echo`). Preserve approved copy, matching audio, and the current delivery until a replacement passes Gateway.

## Direct and plan

1. Capture the brief (`production/brief.md`) and read [lessons](gateway/lessons.md), [director](tokenizer/DIRECTOR.md), and your engine skill (use [ECHO director](echo-engine/DIRECTOR.md) for ECHO).
2. Run the tokenizer from `script.json` (and `--timed` after audio alignment). Treat library hits as optional leads—build bespoke `registerEntity` props, world scenes (`drawCityWorld` / `drawIllustratedMap`), and kinetic typography whenever they tell the story better. Never use `50/30/10/10` widget-quota bean-counting or force uniform `840px` panel boxes on every shot.
3. Write `production/shot-plan.md` with per-shot IDs, viewer question, focal subject, start->end state, word cues, cut rationale, caption ownership, and two treatment options for the hardest beat.

## Build and review

Character episodes use the [Remotion still-frame workflow](character-engine/README.md#produce-through-normal) for preview and build, then follow the same exact-media review and release sequence.

1. **Author natively (no Remotion double-pipeline for Min/Neu).** Build complete native motion graphics, dynamic camera motion (`drift`/`punches`/`shakes`), and native audio cues directly in the chosen engine. Do not re-wrap Min/Neu renders in `REMOTION/` unless explicitly requested. Reuse aligned audio while wording matches. Before encoding, run `--check --stills` and show a short Normal preview of the hardest explanation compared with a timestamped same-engine baseline (`#08`, `#10`, `#12`, `#14`, `#15`, `#19`) so API mismatches, static holds, and safe-zone drift are fixed *before* the single full encode.
2. Inspect `normal-review.json`, `shot-*.jpg`, and the exact MP4 with sound at phone size. Write `critique.md` in the packet directory with timestamped observations. Keep playback pending if picture or sound was not inspected.
3. Clear unexplained repeated-staging leads and stage observed SIE verdicts in `sie-feedback.json`. Show the full candidate + candidate/feedback hashes and obtain explicit user approval before running [`sie approve`](gateway/quality/README.md#approve-staged-feedback). Hold narration, timings, format, and cue coverage steady for 1% same-story comparisons.
4. Release through Gateway, verify the destination bytes against `released.json`, and save `production/learning.md` + any `--add-phrase` / visual promotions before handoff. Publish only on user request.

## Prompt and instruction map

| Use | Start with |
| --- | --- |
| General workflow | [AGENTS](AGENTS.md), [director](tokenizer/DIRECTOR.md), [production playbook](shared/PRODUCTION_PLAYBOOK.md), [Normal runner](pipeline/README.md) |
| Engine instructions | [Minimalism](minimalism-engine/SKILL.md), [Neubrutalism](neubrutalism-engine/SKILL.md), [ECHO](echo-engine/SKILL.md), [ECHO director](echo-engine/DIRECTOR.md), [ECHO motion](echo-engine/MOTION.md) |
| Shared part handoffs | [Tokenizer](tokenizer/ENGINE_HANDOFF.md), [Gateway](gateway/review/ENGINE_HANDOFF.md), [SIE](gateway/quality/ENGINE_HANDOFF.md) |
| Boundaries & baselines | [Floor](boundary.md), [Minimalism](minimalism-engine/boundary.md), [Neubrutalism](neubrutalism-engine/boundary.md), [ECHO](echo-engine/boundary.md), [Tracker](BENCHMARK/BENCHMARK_TRACKER.md) |
| Review and learning | [Lessons](gateway/lessons.md), [Critique](gateway/review/CRITIQUE.md), [SIE learning](gateway/quality/LEARNING.md) |

## Documentation policy

The producing agent records decisions in `production/brief.md`, `shot-plan.md`, `critique.md`, and `learning.md`. Update `context.md` after substantive work or a changed handoff, and `codex.md` for completed workspace-wide changes. Read archival handoffs only for historical context.

Propose reusable shared prompt, boundary, benchmark, or release-rule changes with exact evidence and scope, and apply them only with explicit user approval or delegated scope. Gateway writes review records and SIE writes findings/proposals; shared Markdown remains agent-authored and reviewed.
