# Producing a Faceless Short

Record the [channel and engine profile](profiles/README.md) in `production/brief.md` and use its engine boundary. Follow the [documentation policy](PRODUCTION_HANDOFF.md#documentation-policy) for shared instruction updates.

Start here when asked to make or revise a short. Keep an existing project's style and current approved delivery until its replacement clears Gateway.

## Fast-Path Production Loop (1 Preview + 1 Encode Target)

1. **Direct.** Read [current lessons](gateway/lessons.md) and the [director's guide](tokenizer/DIRECTOR.md). Capture `production/brief.md`, run the tokenizer for the chosen engine (`production/tokenizer.json`), and write `production/shot-plan.md`. Choose bespoke scenes, `drawCityWorld` / `drawIllustratedMap`, custom `registerEntity` props, and kinetic type over generic widget boxes. **Retire `50/30/10/10` widget-quota bean-counting.**
2. **Build natively.** Open the [shared production playbook](shared/PRODUCTION_PLAYBOOK.md) and the [Minimalism](minimalism-engine/SKILL.md), [Neubrutalism](neubrutalism-engine/SKILL.md), or [ECHO](echo-engine/SKILL.md) skill. Author complete native motion graphics (dynamic camera `drift`/`punches`/`shakes`, cue-driven animation, and native SFX/mastering) directly in the chosen engine. **Do NOT double-render Min/Neu shorts through `REMOTION/`** unless explicitly requested for `character-engine` or a custom hybrid.
3. **Verify before encoding.** Run `--check --stills` and **one Normal preview (`--stage preview`)** on the hardest explanation to catch API mismatches (`cues` vs `sfx`, `qualityCues`, `bezierConnector`, `progressBar`), static holds, and safe-zone drift *before* running a full encode. Aim for **1 full encode** via [the Normal runner](pipeline/README.md).
4. **Review, release, and learn.** Follow [critique](gateway/review/CRITIQUE.md), [Gateway](gateway/review/README.md), and [learning](gateway/quality/LEARNING.md) on the exact encoded candidate. Move retained candidate/intermediate MP4s into `trial vids/` (`<project>--<packet-id>--*.mp4`) and verify hash resolution from the packet before handoff. Show the full candidate and staged `sie-feedback.json` hashes for explicit user approval via [`sie approve`](gateway/quality/README.md#approve-staged-feedback).

## Handoffs and resuming

Keep `brief.md`, `tokenizer.json`, `shot-plan.md`, and `learning.md` inside `production/`. Keep `critique.md`, `review.json`, and `shot-*.jpg` in the generated Gateway packet (`renders/gateway/render-*/`). Apply [the quality floor](boundary.md) during critique.

| If you find | Resume at |
| --- | --- |
| Script/idea or changed premise | Verify facts, run tokenizer, direct affected beats. |
| Shot plan and authored project | Confirm narration/timings match script, run `--check --stills`, build. |
| New encode or incomplete review | Review that exact candidate (`review.json` + `critique.md`). |
| Release receipt matching target bytes | Write `production/learning.md` and deliver approved file. |

Regenerate audio/word timings if narration changes; preserve existing approved assets until replacement clears Gateway. Publishing occurs only on user request.
