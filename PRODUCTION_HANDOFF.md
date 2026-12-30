# Faceless Shorts production handoff

## Choose a route

Honor an explicit style or existing project first. For a new brief, describe the viewer’s question, visible action and changed state before opening a catalog. For example, keep one amber tooth in sight as the slider’s walls press two rows together. For a performance, let the receiving wrist dip before the other hand lets go.

| What carries the story? | Start here | Actual preview path from the repository root after authoring |
| --- | --- | --- |
| A mechanism, comparison or typography without actors, in any subject | [ECHO entry](.agents/skills/echo-engine/SKILL.md) → [director](echo-engine/DIRECTOR.md). Author `echo-engine/<project>/story.js`. Keep `echo-editorial` and the centered 16:9 picture in portrait. | `python -m pipeline.produce echo <project> --stage preview` via [Normal](pipeline/produce.py) and [native renderer](echo-engine/scripts/render.py). |
| Block actors making a choice in 3D | [Roblox reels](.agents/skills/roblox-reels/SKILL.md) → [performance guide](.agents/skills/roblox-reels/references/performance.md). Start with the [clean starter](character-engine/roblox/starter/scene.js) and keep `character-roblox-3d-v1`. Use `roblox` for [tokenization](tokenizer/tokenize.py). | `python -m pipeline.produce roblox <project> --stage preview` uses [WebGL and FFmpeg](pipeline/roblox.py). Existing episode-local render.py commands still work. Use Gateway default. Use [SIE brief and preview](gateway/quality/README.md). |
| A performance plus a graphic explanation | Pick the lead above. Mark the cutaway’s question, entry and return gesture. Record timing, crop, caption and mix ownership in the shot plan. | Preview each component in its own route. Combined export and review require a custom handoff. No mixed CLI exists. |
| An existing channel, requested Min/Neu style or painted Character episode | Follow [profiles](profiles/README.md) and [Normal examples](pipeline/README.md). Native `minimalism` and `neubrutalism` use `story.js`. [Painted Character](pipeline/character.py) requires `production/remotion.json`. | `python -m pipeline.produce <engine> <project> --stage preview` with the native engine key or `character` for Remotion. |

**Keep fixed** the approved copy, matched audio, format, engine boundary and current delivery until a replacement passes Gateway. Record channel, engine and `quality.format` in `production/brief.md`. Review the exact candidate with sound before attesting playback.

**Choose by brief** the subject, props, cast and setting. Psychology examples and Selwick continuity apply when requested. Use [shared direction](tokenizer/DIRECTOR.md) and tokenizer leads to refine the action. Draw missing elements locally. Continue below for native graphics. For WebGL follow the [performance guide](.agents/skills/roblox-reels/references/performance.md) or [legacy review steps](.agents/skills/roblox-reels/references/review.md).

## Direct and plan

1. Capture the brief (`production/brief.md`) and read [lessons](gateway/lessons.md), [director](tokenizer/DIRECTOR.md), and your engine skill (use [ECHO director](echo-engine/DIRECTOR.md) for ECHO).
2. Run the tokenizer from `script.json` (and `--timed` after audio alignment). Treat library hits as optional leads—build bespoke `registerEntity` props, world scenes (`drawCityWorld` / `drawIllustratedMap`), and kinetic typography whenever they tell the story better. Never use `50/30/10/10` widget-quota bean-counting or force uniform `840px` panel boxes on every shot.
3. Write `production/shot-plan.md` with per-shot IDs, viewer question, focal subject, start->end state, word cues, cut rationale, caption ownership, and two treatment options for the hardest beat.

## Build and review

Painted Character episodes use the [Remotion still-frame workflow](character-engine/README.md#produce-through-normal) for preview and build, then follow the same exact-media review and release sequence.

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

Before planning ECHO or new WebGL shots run `python -m gateway.quality sie brief <project-directory>`. Read the scoped checks with their original timestamps. At preview inspect `production/sie-preview.json` against the new action, including any unmeasured states.

## Documentation policy

The producing agent records decisions in `production/brief.md`, `shot-plan.md`, `critique.md`, and `learning.md`. Update `context.md` after substantive work or a changed handoff, and `codex.md` for completed workspace-wide changes. Read archival handoffs only for historical context.

Propose reusable shared prompt, boundary, benchmark, or release-rule changes with exact evidence and scope, and apply them only with explicit user approval or delegated scope. Gateway writes review records and SIE writes findings/proposals; shared Markdown remains agent-authored and reviewed.
