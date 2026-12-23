# Producing a Faceless Short

First [choose a route](PRODUCTION_HANDOFF.md#choose-a-route) for ECHO, Roblox, mixed or existing work. Record the [channel and engine profile](profiles/README.md) in `production/brief.md` and use its engine boundary. Follow the [documentation policy](PRODUCTION_HANDOFF.md#documentation-policy) for shared instruction updates.

Start here when asked to make or revise a short. Keep an existing project's style and current approved delivery until its replacement clears Gateway.

## Native graphics production loop (1 preview + 1 encode target)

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

## User approval rule (`uploaded`)

- For any generated video, if the user replies **`uploaded`**, treat that exact candidate as **good and approved** — mark it approved in `review.json`, record verdicts in `sie-feedback.json`, and run `sie approve` for that packet.
- If the user reports a mistake or requests changes (instead of replying `uploaded`), the candidate is **not approved**.
- If the user has not replied yet, you may **remind them once** (do not repeatedly nag).

## Visual, caption & kinetic typography rule

- **Stylised captions only over visuals:** Show captions **only** when a visual element is on screen (silhouette, widgets, B-roll, or screenshots), and render them **stylised** for the chosen engine (e.g., CYPHER `editorial` / `focus` / `paper`; ECHO Ink/Paper/Signal styled phrases; never plain unstyled fallback subtitles).
- **Kinetic typography on open lines:** When nothing else is on screen, do **not** add filler visuals, boxes, or B-roll just to cover empty space. Use **kinetic typography** (`captionOwner: 'motion'`) to carry all spoken words directly with no duplicate caption bar underneath.
- **Decide per line:** In `production/shot-plan.md`, explicitly choose which lines need B-roll/silhouette/widget/screenshot coverage (with stylised captions) and which stay open with kinetic typography alone.

## Ownership, output folders & GitHub push rule

- **Solo agent:** Antigravity owns all work in this repository going forward (Codex subscription ended).
- **Active output folders only:** `clipping vids`, `cypher vids`, `echo vids`, `trial vids`, and `roblox vids`. (`inhuman_humans` and `YT-videos/` are retired and removed.)
- **Push code to GitHub after every output:** After every completed output, commit and push **code only** (never videos, audio, large binaries, archives, `renders/` caches, or secrets) to `origin` (`main`).
