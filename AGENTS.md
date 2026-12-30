# Producing a Faceless Short

First [choose a route](PRODUCTION_HANDOFF.md#choose-a-route) for ECHO, Roblox, mixed or existing work. Record the [channel and engine profile](profiles/README.md) in `production/brief.md` and use its engine boundary. Follow the [documentation policy](PRODUCTION_HANDOFF.md#documentation-policy) for shared instruction updates.

Start here when asked to make or revise a short. Keep an existing project's style and current approved delivery until its replacement clears Gateway.

## Native graphics production loop (1 preview + 1 encode target)

1. **Direct.** Read [current lessons](gateway/lessons.md) and the [director's guide](tokenizer/DIRECTOR.md). Capture `production/brief.md`, run the tokenizer for the chosen engine (`production/tokenizer.json`), and write `production/shot-plan.md`. Choose bespoke scenes, `drawCityWorld` / `drawIllustratedMap`, custom `registerEntity` props, and kinetic type over generic widget boxes. **Retire `50/30/10/10` widget-quota bean-counting.**
2. **Build natively.** Open the [shared production playbook](shared/PRODUCTION_PLAYBOOK.md) and the [Minimalism](minimalism-engine/SKILL.md), [Neubrutalism](neubrutalism-engine/SKILL.md), or [ECHO](echo-engine/SKILL.md) skill. Author complete native motion graphics (dynamic camera `drift`/`punches`/`shakes`, cue-driven animation) and sound design via **[`bgm-engine`](bgm-engine/SKILL.md)** — Type 1 (`bgm.bed` / `bgm.segments`) for full-reel or section background music + Type 2 (`cues`) for targeted SFX (zero comedy SFX). **Do NOT double-render Min/Neu shorts through `REMOTION/`** unless explicitly requested for `character-engine` or a custom hybrid.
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

## User approval rule (`uploaded`) & 10-video reminder

- For any generated video, if the user replies **`uploaded`**, treat that exact candidate as **good and approved** — promote it to its channel folder (`dexon vids/`, `echo vids/`, `roblox vids/`, `clipping vids/`), **automatically delete it from `trial vids/`**, mark it approved in `review.json`, record verdicts in `sie-feedback.json`, run `sie approve` for that packet to feed it into SIE, and mark it approved in `pipeline/approval-queue.json`.
- If the user reports a mistake or requests changes (instead of replying `uploaded`), the candidate is **not approved**.
- **10-unapproved reminder:** Every newly built video is tracked in `pipeline/approval-queue.json`. Whenever the unapproved count hits a **multiple of 10** (sitting in `trial vids/` or delivered without `uploaded`), remind the user with the list so they decide which to feed to SIE and which to discard.

## Visual, caption & kinetic typography rule

- **Strict visual source priority (`Real SS → Kinetic Type → Generated B-roll`):** Before building a video, read the whole script and **search key terms online** to check which beats have **real screenshots/assets (`ss`)** (e.g., actual game, demo, tweet, UI, hardware, event). Plan every line in `production/shot-plan.md`:
  1. **`real_ss` first:** Capture/use the real screenshot (including a second SS of the same subject for follow-up beats). Never generate AI B-roll when a real SS exists.
  2. **`kinetic_type` second:** If no real SS fits, carry the line with open kinetic typography (`captionOwner: 'motion'`) instead of adding filler visuals or sticking a small widget over the previous B-roll.
  3. **`generated_broll` last resort only:** Generate AI B-roll **only** when nothing real exists to capture **and** kinetic typography cannot carry that part (batch related generated panels into one sheet when possible).
- **Stylised captions only over visuals:** Show captions **only** when a visual element is on screen (silhouette, widgets, B-roll, or screenshots), and render them **stylised** for the chosen engine (e.g., DEXON `editorial` / `focus` / `paper`; ECHO Ink/Paper/Signal styled phrases; never plain unstyled fallback subtitles).
- **Kinetic typography on open lines:** When nothing else is on screen, do **not** add filler visuals, boxes, or B-roll just to cover empty space. Use **kinetic typography** (`captionOwner: 'motion'`) to carry all spoken words directly with no duplicate caption bar underneath.
- **Decide per line:** In `production/shot-plan.md`, explicitly classify every line as `real_ss`, `kinetic_type`, or `generated_broll` (with the reason and search check for any generated B-roll).

## Storage, retention, ownership & GitHub push rules

- **Solo agent:** Antigravity owns all work in this repository going forward (Codex subscription ended).
- **Active output folders only:** `clipping vids`, `dexon vids`, `echo vids`, `trial vids`, and `roblox vids`. (`inhuman_humans` and `YT-videos/` are retired and removed.)
- **Zero `.mp4` files inside `*-engine/` folders:** Final videos live only in their channel folder (`clipping vids`, `dexon vids`, `echo vids`, `roblox vids`); pending-approval candidates live only in `trial vids`. Delete scratch `work/video_raw.mp4` and any intermediate `.mp4` inside engines immediately after staging.
- **Rolling `5`-project window across ALL active engines:** Keep only the **5 most recent projects** inside each engine (`minimalism-engine`, `echo-engine`, `character-engine/roblox`, `clipping-engine`). As soon as the **6th** project is built, append a compact summary entry to `<engine>/ARCHIVE.md` and delete the oldest project subfolder (permanent numeric/review history stays in `gateway/quality/history.sqlite3`).
- **Push code to GitHub after every output:** After every completed output, commit and push **code only** (never videos, audio, large binaries, archives, `renders/` caches, `.sqlite` locks, or secrets) to `origin` (`main`).
