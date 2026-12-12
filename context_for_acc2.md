# Comprehensive Project Context for New Agent / Account Switch (`faceless-shorts-skill`)

Archived account handoff. Use the [current production handoff](PRODUCTION_HANDOFF.md) and [channel index](profiles/README.md) for active routing.

Read the [project diary](context.md) for the latest state. Refresh this account handoff when preparing an account transfer. Use the [documentation policy](PRODUCTION_HANDOFF.md#documentation-policy) for production notes and shared instructions.

---

## Latest handoff · Start here (2026-11-30)

- The proposed workspace root is `G:\GitHub\faceless-shorts-skill`. The user wants two future sibling folders named `faceless short engine normal` and `faceless shorts ML`. The split has been discussed only. Both current style engines still run from their existing folders. The older paths and pipeline details below are historical.
- **Normal is the production track.** Use it to make videos while ML is evaluated. Keep the current engine styles, agent-authored creative direction, and Gateway release. Prioritize resumable local runs, audio reuse, preview and review batching, safe three-release source retention, and verified tokenizer and library improvements. Capture compact evidence as part of routine production. A boundary and benchmark report can be piloted without ML.
- **ML is the experimental track.** Start it from a verified Normal baseline. Add a sequence planner and recommendations for cuts, transitions, connectors, widgets, and props. The user wants the agent to direct independently, then accept, change, or replace the suggestions. Learn from reviewed outcomes and keep unrendered alternatives marked as untested. The existing video collection and new Normal productions are the starting corpus.
- **Decision still open.** Compare the improved Normal workflow with the existing process first. Build or continue ML if it offers additional quota savings or useful self-improvement at the same production quality. The prior target is roughly 2–2.5% of the weekly allowance per approved short, to be measured on the actual account. Production on Normal does not need to wait for that target.
- **Video 10 is the recent quality reference.** The [fresh Minimalism project](minimalism-engine/free-lounge-meals-300-fresh/production/shot-plan.md) shows the target level of agent-directed work. Its [recorded candidate review](minimalism-engine/free-lounge-meals-300-fresh/renders/gateway/render-soqx6j61/critique.md) shows a technical pass and pending full playback with sound.

Read [the project diary](context.md) for history and [the Codex work log](codex.md) for completed A–C work and the planned split. Follow [AGENTS.md](AGENTS.md) to make or revise a short. The last request authorized documentation changes only. Implementation starts when the user asks for it.

---

## 1. Project Overview, Rules & Collaborator Roles
- **Core Mission:** Create viral, high-retention 30–42s YouTube Shorts / Reels / TikToks from real-life crazy stories (`tall_tale_3d_20_ideas.json`) and automate end-to-end publishing via **n8n + YouTube Data API v3**.
- **The 3 Viral Retention Rules:**
  1. **Cut the Intro (0–2s Hook):** Start immediately with the punchline / core tension.
  2. **Fast Visual Pace:** Visual, camera, expression, or UI card transition every ~2 seconds.
  3. **Seamless Loop:** Last spoken phrase flows grammatically and tonally back into the opening hook sentence.
- **Output Storage Rule:** All rendered MP4s and cover thumbnails MUST be written to:
  `c:\Users\inatel\Documents\GitHub\faceless-shorts-skill\YT-videos\` (referred to in legacy notes as `G:\GitHub\faceless-shorts-skill\YT-videos\`).
- **Multi-Agent Collaboration:**
  - **Antigravity (You):** Primary engineer, pipeline builder, code author, tokenizer analyst, video renderer, and test runner.
  - **GPT Astra:** Reviewer and supervisor for character art direction (`shared/characters.js`, `shared/city.js`, visual QA in `review/`).
- **Current Production Mode:** `STATIC_FRAME_MODE = true` (crisp still-frame slideshow + rich UI/widget cards + voiceover + verbatim subtitles, no procedural character/camera motion).
  - *CRITICAL:* Do not delete motion code in `shared/characters.js` marked with `/* [ISOLATED MOTION CODE] */`.

---

## 2. Environment, Engines & Tooling Setup
- **OS / Shell:** Windows (PowerShell).
- **FFmpeg / FFprobe PATH fix:** Newly spawned PowerShell sessions can miss user PATH. Prepend:
  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  ```
- **Python Venv:** `C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe`
  - Libraries: `playwright`, `pillow`, `kokoro-onnx`, `faster-whisper`, `numpy`, `scipy`, `cryptography`.
- **Narration & Subtitle Scripts:**
  - `faceless-shorts/scripts/voice.py` (Kokoro-82M voices: `am_michael` speed ~1.15, `am_puck` speed ~1.14).
  - `faceless-shorts/scripts/words.py` (Whisper / line-spread word timings).
  - *IMPORTANT:* Always write `script.json` and `edit.json` in **UTF-8 without BOM**.
- **Engines Available:**
  1. **`minimalism-engine/` (100% Characterless Swiss Editorial / Stitch Analytics):**
     - 8 rich Stitch color palettes (`coolAlabaster`, `warmIvoryForest`, `porcelainGold`, `mistNavyTeal`, `sandstoneTerracotta`, `pearlSage`, `obsidianEmerald`, `midnightIceBlue`).
     - 5 Stitch widgets: `arcGaugeCard`, `lineChartCard`, `hatchedBarCard` (-45° stripe hatch), `heatmapCard`, `activityFeedCard`.
     - Additional modules: `dimBackgroundLayer`, `bezierConnector`, `drawTechnicalDepth`, `checklistGrid`, `miniTelemetry`, `nodeGraph`, `drawAmbientDepth`, `karaoke` captions.
  2. **`neubrutalism-engine/` (100% Characterless Neubrutalism):**
     - 8 Stitch Neubrutalism palettes (`classicArcade`, `midnightArcade`, `terminalAcid`, etc.).
     - Widgets: `brutalWindow`, `bentoStat`, `stackedBannerList`, `actionBannerStrip`, `microTagPill`, `tickerStrip`, `splitCompare`, `radarPing`, `kineticSlam`.
  3. **`ai-video-editor/` & `faceless-shorts/`:** Legacy blueprint / 3D / hybrid motion graphics.
  4. **`tokenizer/` (`tokenize.py`):** Co-tokenizer analyzing scripts against visual entity registries and enforcing cooldowns.

---

## 3. End-to-End Pipeline Architecture & How HITL Works

### The 4 Stages:
1. **Gemini Spark (Creative & Scripting):** Researches idea from `tall_tale_3d_20_ideas.json` → drafts hook, 6 shots, word counts, and seamless loop.
2. **Antigravity (Coding & Rendering):**
   - Runs `python tokenizer/tokenize.py` to identify library widgets vs. bespoke entities.
   - Generates narration audio via Kokoro and word timestamps via Whisper.
   - Codes `story.js` in either `minimalism-engine/` or `neubrutalism-engine/`.
   - Renders MP4 via Playwright headless Chromium + Web Audio SFX + FFmpeg LUFS normalization (`-14.0` to `-14.2 LUFS`).
   - Runs Gates 0–5 QA checks (`--check`, `--stills`, cover thumbnail inspection).
3. **Triggering n8n Workflow:**
   - Antigravity sends an HTTP POST request to local n8n:
     - Endpoint: `http://127.0.0.1:5678/webhook/faceless-shorts/publish`
     - Payload:
       ```json
       {
         "videoPath": "/videos/15-the-18300-invisible-sculpture.mp4",
         "thumbnailPath": "/videos/15-the-18300-invisible-sculpture-cover.jpg",
         "title": "The $18,300 Invisible Sculpture That Fooled Italy #Shorts",
         "description": "How an artist sold literally nothing for $18,300.\n\n#Shorts #history #facts",
         "tags": "sculpture,invisible,art,italy,history,facts",
         "engine": "neubrutalism"
       }
       ```
4. **How HITL (Human-in-the-Loop) Works in n8n:**
   - Currently, n8n has a **Wait Node** (`faceless-shorts-hitl-approve`).
   - When triggered, n8n pauses the execution until an approval webhook is hit.
   - **Recommended Notification Enhancement:** To make HITL easy, n8n can send you a message on **Telegram or Discord** (or an email) with:
     - The video title & description
     - The thumbnail image attached
     - An **[Approve & Upload]** button (which calls the resume webhook).

---

## 4. Current YouTube OAuth2 & Account Status
- **Google Cloud Project:** `n8n-yt-shorts-crls`
- **OAuth Credentials:** ID `hq7StJL4p9EYFcBk` (`youTubeOAuth2Api`) in `G:\shourya\n8n\n8n_data\database.sqlite`.
- **Target Channel:** `In-human_humans` (Brand account created for uploading shorts).
- **Current Token State:** Decrypted token timestamp remains `15:07 UTC` and is bound to personal profile `Rajditya Patel` (`UCFsorPt3jtXWoQmQwMsTlVg`). Because Google stated "already has access", the existing app grant must be revoked at Google Account Connections (`https://myaccount.google.com/connections`) or a newly named credential added in n8n so Google actually delivers a new token scoped to Brand Account `In-human_humans`.
- **Full Automation Blueprint:** n8n acts as orchestrator (cron or queue) -> invokes script generation & local headless rendering via Python CLI -> sends Gmail preview (video, thumbnail, caption) -> Human clicks "Approve" -> n8n uploads to YouTube Shorts. Zero manual code/rendering steps needed by the user.
- **Weekly Batch Architecture (Decoupled Spark + Antigravity Automation):**
  - **Spark Batch:** Spark deep-researches 7 stories once a week and saves them into `queue/weekly_batch.json` (hooks, scripts, captions, and suggested visual beats).
  - **Prompt for Spark:** Formulated around lessons from Videos #13 (*Cap'n Crunch*), #14 (*Farmer Shrunk France*), and #15 (*Invisible Sculpture*). 75–95 words, 6 lines, 0–2s hook, incomplete grammatical loop sentence ending with `when`, `how`, or a trailing preposition.
  - **n8n Workflow Structure (`n8n/faceless-shorts-pipeline.json`):** Webhook -> Read MP4 -> Read Thumbnail -> Send Review Email (Gmail) -> Wait For Approval Button -> Upload YouTube Short -> 200 Response.
  - **Gmail Setup Guidance:** Detailed instructions provided for either reusing the existing `n8n-yt-shorts-crls` project by enabling Gmail API + adding test user, or using a 2-minute zero-cloud Google App Password (SMTP).
  - **Docker Volume Configured:** `YT-videos` folder is mounted into n8n container as `/videos:ro`. Tested and verified all videos 00 through 15 are accessible directly inside n8n.
  - **Queue Folder Initialized:** `queue/` is ready to receive `list.json`.
  - **Gmail Credential Connected:** User successfully authorized Gmail OAuth in n8n (`Account connected` green pill). Just needs saving the credential and workflow.
  - **Separate Google Account Cloud Setup:** Full walkthrough for creating a fresh Google Cloud project, OAuth consent screen, and Web App Client ID/Secret under the dedicated review account.
  - **Antigravity Automation (Sidebar Cron):** Runs on a schedule (e.g. daily at 10 AM), consumes the next unrendered item from the batch, renders the MP4 + cover JPEG, and fires the n8n webhook.
  - **n8n Lean Pipeline:** Receives metadata + video file, sends the rich Gmail preview (video attachment, thumbnail, captions, approve button), and uploads to YouTube Shorts upon approval. No API keys or billable third-party LLM endpoints needed inside n8n.
- **Cost & API Key Zero-Cost Strategy:**
  - Gemini Spark script generation uses Google AI Studio's free tier API keys (0 cost).
  - Voiceover (Kokoro), subtitles (Whisper), and video graphics (Playwright/FFmpeg) run 100% locally on your computer with zero external API bills.
  - Antigravity generates the code and story files during chat sessions or via local Python glue scripts, avoiding expensive agent API calls.

---

- **Clean Consolidated Structure:**
  - `minimalism-engine/` (active 100% Swiss Editorial / Stitch engine)
  - `neubrutalism-engine/` (active 100% Neubrutalism engine)
  - `og-engines/` (legacy engines: `ai-video-editor`, `faceless-shorts`)
  - `pipeline/` (`n8n` workflow + `queue` folder for weekly Spark scripts)
  - `gateway/` (`refining-tests/`, `review/`, and `lessons.md`)
  - `YT-videos/` (rendered shorts and covers, mounted into Docker)
  - `shared/` (`stage-details.js`, `characters.js`, `city.js`)
  - `BENCHMARK/` & `tokenizer/`
- **Lessons & Blunders Registry (`lessons.md`):**
  - Established `lessons.md` after Video #17 failed review. Enforces strict visual diversity, 3 distinct visual paradigms per short, no isolated 440px center cards on 1080px canvas, and mandatory camera movement.

## 5. Production History & Completed Videos (00 through 15)
- **#00:** *The Man Who Bought an Entire Bank for $1* (`YT-videos/00-the-bank-for-one-dollar.mp4`)
- **#01:** *The $95,000 Junk Mail Check* (`YT-videos/01-the-95000-dollar-junk-mail-check.mp4`) — Rebuilt in `minimalism-engine/junk-mail-check/` using Codex's evidence library (`annotatedMacroPlate`, `processHandoffDiagram`, `evidenceComparison`, `changingEvidenceLedger`) and passed full `gateway/` release gate (`1080x1920`, `30.70s`, `4/6` camera-staged shots).
- **#02:** *The Man Who Bought Google.com* (`YT-videos/02-the-man-who-bought-google-com.mp4`)
- **#03:** *London's #1 Fake Restaurant* (`YT-videos/03-londons-number-one-fake-restaurant.mp4`)
- **#04:** *The Man Who Mailed Himself Home* (`YT-videos/04-the-man-who-mailed-himself-home.mp4`)
- **#05:** *The 3AM One-Dollar Pizza Trap* (`YT-videos/05-the-3am-one-dollar-pizza-trap.mp4`)
- **#06:** *The Town That Asked the USSR for Aid* (`YT-videos/06-the-town-that-asked-the-ussr-for-aid.mp4`)
- **#07:** *The Man Who Won the Lottery 14 Times* (`YT-videos/07-the-man-who-won-the-lottery-14-times.mp4`)
- **#08:** *Faking a Traffic Jam With 99 Phones* (`YT-videos/08-faking-a-traffic-jam-with-99-phones.mp4`) — Neubrutalism Benchmark Step
- **#09:** *The $250,000 Unlimited First-Class Pass* (`YT-videos/09-the-250000-unlimited-first-class-pass.mp4`)
- **#10:** *300 Free Meals on One Plane Ticket* (`YT-videos/10-300-free-meals-on-one-plane-ticket.mp4`)
- **#11:** *The Zoning Board Middle Finger* (`YT-videos/11-the-zoning-board-middle-finger.mp4`)
- **#12:** *The Million Dollar Homepage* (`YT-videos/12-the-million-dollar-homepage.mp4`) — Minimalism Benchmark Step
- **#13:** *The Cap'n Crunch Phone Hack* (`YT-videos/13-the-capn-crunch-phone-hack.mp4`)
- **#14:** *The Farmer Who Shrunk France* (`YT-videos/14-the-farmer-who-shrunk-france.mp4`)
- **#15:** *The $18,300 Invisible Sculpture* (`YT-videos/15-the-18300-invisible-sculpture.mp4`)
- **#20:** *The Fake Emperor Who Printed Money* (`YT-videos/20-the-fake-emperor-who-printed-money.mp4`) — Built with Codex's enlarged evidence library (`shared/evidence.js`, `evidence_widgets.js`), improved `tokenizer/`, and passed the full `gateway/` review + `lessons-audit.json` release gate (`1080x1920`, `32.10s`, `4/6` camera-staged shots).
- **ECHO Stylised Captions Implemented (`2026-12-01`):** Implemented `echo-engine/core/stylised_captions.js` (exported from `core/library.js`) per `echo-engine/STYLISED_CAPTIONS_ROADMAP.md` Phases 0–4. Preserved control `confirmation-loop/renders/gateway/render-u1qoo2qr/candidate.mp4` (`1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b`) and legacy `core/typography.js`. Verified standalone 3.12s fixture (`echo-engine/stylised-captions-fixture/renders/gateway/render-dntv7sxc/candidate.mp4`, `d51758227b2184776eec62bc5f44fdf9f5adc9bbab4608091ed352237be4cfb0`), integrated Confirmation Loop proof (`echo-engine/confirmation-loop-stylised/renders/gateway/render-6_v1cn3a/candidate.mp4`, `921bedef5595aeae1fabb05e3815314e411772ce5545b936b5f2bd13377cd887`, `0` findings, `64/64` owned words), `echo-engine/scripts/test_stylised_captions.py`, and copyable examples in `echo-engine/SKILL.md` / `echo-engine/MOTION.md`. Both candidates remain `pending` human playback with sound.
- **`lemo-opuscar-main` Sandbox Tested (`2026-11-28`):** Set up standalone (`npm.cmd install` + `soundfile/soxr/fonttools/edge-tts`), built Video #02 (*Google.com*) completely standalone in `lemo-opuscar-main/films/google-domain/out/final.mp4` (`1080x1920`, `26.23s`, `-14.2 LUFS`). Verdict: Keep as optional sandbox / cherry-pick multi-worker renderer (`video.mjs`) & `readcheck.mjs`, do NOT replace our `gateway/`-wired engines.
- **Codex Brief (`codex.md`, 2026-11-29):** Created [codex.md](file:///c:/Users/inatel/Documents/GitHub/faceless-shorts-skill/codex.md) with the full prompt and specs for Codex to audit & cherry-pick from `earshot-main`, `motionmaxxing-main`, `remotion-main`, `hyperframes-main`, and `lemo-opuscar-main`.
- **`useful github repos/` 4-Repo Test (`2026-11-29`):** Tested `earshot-main`, `motionmaxxing-main`, `hyperframes-main`, and `remotion-main` together on Video #03 (`useful github repos/shed-at-dulwich-v3/final_4repos.mp4`, `1080x1920`, `32.10s`, `-14.8 LUFS`, `GATE G5/G0/G2: PASS`). Verdict: **Add `earshot-main`** for real foley SFX; **cherry-pick `motionmaxxing-main`**'s 12 measured eases + `lint.mjs`/`look.py`; **inspire from `remotion-main`** (`spring()` math + TikTok caption paging) & **`hyperframes-main`** (`editorial.css` + `#main` contract) without merging their heavy Bun/React monorepos.

---

## 6. Immediate Next Steps / Backlog
- **`2026-12-01` ECHO Stylised Captions:** Play `echo-engine/stylised-captions-fixture/renders/gateway/render-dntv7sxc/candidate.mp4` and `echo-engine/confirmation-loop-stylised/renders/gateway/render-6_v1cn3a/candidate.mp4` with sound before Gateway review/release; review two different episodes before choosing cross-episode defaults; port shared timing/measurement/fit/ownership to Min & Neu when the next phase starts.
- **`2026-11-29` Codex upgrades:** Both engines share 12 measured eases and a deterministic spring. Projects may opt into `"foley": true` and `"captionPaging": "pause-aware"`. Gateway reports Canvas layout hints and encoded cut sync, motion, and end hold. Library QA checks text/surface color contrast in all named palettes. The implementation and audit are in `codex.md` §8.
- **Next production use:** Evaluate the opt-in tools in a fresh project and run normal Gateway review on the exact MP4. The new build fingerprint requires fresh validation for any prior automated quality rollout. Reading-time and parallel-renderer experiments remain separate from production.
1. **Confirm Brand Channel Reconnection:** Complete the Google Brand Account selection in n8n for `In-human_humans` and verify `snippet.title`.
2. **Mount `YT-videos/` in Docker:** Add volume `- G:\GitHub\faceless-shorts-skill\YT-videos:/videos:ro` to `G:\shourya\n8n\docker-compose.yml` so n8n's `Read Rendered MP4` node can read the video files.
3. **Configure HITL Delivery Channel:** Add Telegram / Discord notification node before the HITL Wait Gate so you receive video details + thumbnail + 1-click approve link directly on your phone/desktop.
4. **Produce Video #16:** Pick Idea #16 from `tall_tale_3d_20_ideas.json`, run tokenizer, render, and push through pipeline.


---

## Update (2026-12-02): ECHO Sheets 05–09, Endowment Effect (54.03s), & Video Cleanup
- **ECHO Library Expanded to 99 Components:** Integrated Stitch Sheets 05–09 via `echo-engine/core/motion_sheet5_6_7.js` (24 exports) and `echo-engine/core/captions_proofs_sheet8_9.js` (13 exports), registered in `echo-engine/core/library.js`.
- **New 54.03s ECHO Episode (`echo-engine/endowment-effect/`):** Built and verified `render-h43isa3u` (`54.033s`, `156/156` words owned, `cross_story: distinct`, `-14.0 LUFS`).
- **Video Cleanup Complete:**
  - `YT-videos/` untouched.
  - `echo vids/` holds `confirmation-loop--render-u1qoo2qr.mp4` and `endowment-effect--render-h43isa3u.mp4`.
  - `trial vids/` holds `minimalism--demo--the-day-gravity-broke.mp4`, `neubrutalism--demo--city-boss-battle--render-c38mkuna.mp4`, and `neubrutalism--library-showcase--render-kavkyrbb.mp4`.
  - Remaining scoped `.mp4` files deleted.
- **Next Up:** Ready for a fresh chat session.
