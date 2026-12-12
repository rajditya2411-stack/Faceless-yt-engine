# Project Context & Production Diary (`faceless-shorts-skill`)

> **AGENT INSTRUCTION (MANDATORY):**
> 1. Read this file at the start of every session to restore full project context.
> 2. **Update this diary after substantive work or a changed handoff.** Follow the [documentation policy](PRODUCTION_HANDOFF.md#documentation-policy).

## Latest handoff · Character Engine, Antigravity, and VoiceStudio

- **Sculta exterior blockout.** The bundled Sculta 0.4.6 CLI runs locally with Node. The [DroneCity annex trial](dronecity/sculta-annex/README.md) produced a 22-part GLB with an isometric PNG and technical SVG. The measured strict build and export took 0.78 s and peaked at 73.5 MiB of process RAM. The result is a geometry-authoring trial for the proposed camera editor.
- **Stitch scene motion test.** A 10-second portrait [Dry Footprint preview](trial%20vids/dry-footprint--stitch-scene--10s-preview.mp4) uses code-rendered Stitch SVGs, the existing pose crops, and an excerpt of the pilot mix. The MP4 decoded cleanly at 1080 × 1920 with 300 frames and AAC. It is a separate trial preview.
- **Next Character Engine step.** Use Stitch to design a reusable Brutalist environment component sheet and a Dry Footprint basement prop/state sheet. Use their layouts and code exports to author the Remotion scene. Keep the dry tread, sprinkler and loose grille tied to the same room geometry across the wide shots and inserts.
- **Character Engine direction.** Render backgrounds and scene props in code. Character PNG crops remain the source for still poses, expressions, and gestures. The user plans to produce videos with Antigravity and use Stitch layouts and exported code as references for reusable scene components. Wide shots and inserts should share authored scene geometry.
- **Dry Footprint status.** The 21-second pilot and Phase 3 Normal/Gateway integration are built. The pilot used GPT-generated background and prop plates, so it is an integration proof and needs a code-rendered background rebuild before style approval. Use its current edit and narration as the comparison baseline. The staged candidate still awaits full playback with sound and Gateway approval.
- **VoiceStudio direction.** The future video-first app has Narration, Voices, and Dubbing tabs. Keep TTS, cloning, voice design from a description, archetypes, portable personas, and video dubbing. ECHO can import its existing ElevenLabs takes. The [VoiceStudio roadmap](voicestudio-build.md) records scope, phases, and acceptance checks. Implementation is future work.
- **Antigravity and Remotion.** The planned production workflow teaches Antigravity to use the local narration interface, consume WAV and line/word timings, edit code-rendered scenes and character poses in Remotion, and stage candidates through Normal and Gateway. The Antigravity workflow and the narrowed Remotion production layer remain future work.

## Video 31 (`bank-fine-print`) & Min/Neu Engine + Gateway Fix · 2026-12-07

- **ECHO — *Intermittent Reinforcement* (`echo vids/echo-intermittent-reinforcement.mp4`, 2026-12-08):** Cloned `nishi` voice via `VoiceStudio-main` (`omnivoice.cli.infer`) wired into [shared/voice.py](shared/voice.py) (`shared/voices/nishi.json`) and built natively in `echo-engine/intermittent-reinforcement/` (`1080×1920` letterboxed `16:9` Canvas 2D, `30 fps`, `30.71 s`, `2.12 MB`, `-14.0 LUFS`, `-1.4 dBTP`, `graphics: 100.0`, `motion: 100.0`). Released via Gateway (`render-dcbebh3e`, `SHA-256: 072c53ba347d96ab9c35fa62ea5d1e0be76c03091cdee371479d6101a2257448`, candidate staged in [trial vids/echo-intermittent-reinforcement--render-dcbebh3e--candidate.mp4](trial%20vids/echo-intermittent-reinforcement--render-dcbebh3e--candidate.mp4)).

- **Engine, Gateway, Tokenizer & Workflow Fix ([fixing.md](fixing.md)):** Restored `STATIC_FRAME_MODE = false` + deterministic `drift`/`punches`/`shakes` in Min/Neu `camera.js` and Neu `world.js`; fixed silent API bugs (`bezierConnector`, `progressBar`, `repeatCountMatrix`, `tickerStrip`, `drawTechnicalDepth`, `brutalCanvas`, `comicStarburst`, `transition`, `story.sfx` fallback, `qualityCues` normalization, Min true-peak `alimiter`); added vector tracking (`vector_ops`) to `shared/quality-probe.js` and retired `narrow_center_group`/rigid `30–35s` box lock-ins; auto-recorded `tokenizer/usage_history.json`; raised source retention to 8 projects; streamlined docs & pipeline (68/68 unit tests + both engine suites green; `echo-engine/`, `character-engine/`, and `codex.md` untouched).
- **Video 31 (`week3list.json` `story_04`) — *The Man Who Rewrote His Bank's Fine Print* (`YT-videos/31-the-man-who-rewrote-his-banks-fine-print.mp4`):** Built natively in `neubrutalism-engine/bank-fine-print/` (`characterless`, `classicArcade` + `midnightArcade`) with 7 bespoke entities (`contractDoc`, `bankMailbox`, `creditCardProp`, `flatbedScanner`, `rubberStamp`, `courtGavel`, `magnifyingGlass`), `drawCityWorld` with live street traffic, `splitCompare` `brutalWindow`, `checklistGrid`, `miniTelemetry`, dynamic camera punches/shakes, and `am_puck x1.14` (`1080×1920`, `30 fps`, `31.00 s`, `13.92 MB`, `-14.1 LUFS`, `-1.4 dBTP`, `graphics: 100.0`, `motion: 100.0`, `widgets: 100.0`, `editing: 100.0`). Released on the **first full encode** via Gateway (`render-fbq4qp6e`, `SHA-256: 245894bac16c60bcd856709609016eb0bc53e53b235cb5df6ca13c91d7a73de3`, candidate staged in [trial vids/31-bank-fine-print--render-fbq4qp6e--candidate.mp4](trial%20vids/31-bank-fine-print--render-fbq4qp6e--candidate.mp4)).
- **Video 32 (`week3list.json` `story_05`, `minimalism`) — *The Worker Caught Skipping Work for Six Years* (`YT-videos/32-the-worker-caught-skipping-work-for-six-years.mp4`):** Built natively in `minimalism-engine/ghost-worker-spain/` (`characterless`, `coolAlabaster` + `obsidianEmerald`) with bespoke entities (`emptyOfficeDesk`, `loyaltyMedal`, `courtFineDoc`), `drawCityWorld`, `nodeGraph`, `hatchedBarCard`, `checklistGrid`, `miniTelemetry`, animated `editorialCard`, and `am_michael x1.14` (`1080×1920`, `30 fps`, `36.44 s`, `10.07 MB`, `-14.2 LUFS`, `-1.5 dBTP`). Released on the **first full encode** via Gateway (`render-ndsio119`, `SHA-256: b23d29536abd04b94d061f56775ff350a31c58f59c9e017e3b8b2cc85da6afbf`, candidate staged in [trial vids/32-ghost-worker-spain--render-ndsio119--candidate.mp4](trial%20vids/32-ghost-worker-spain--render-ndsio119--candidate.mp4)).
- **Video 33 (`week3list.json` `story_06`, `neubrutalism`) — *The Man Who Built His Own Private Toll Road* (`YT-videos/33-the-man-who-built-his-own-private-toll-road.mp4`):** Built natively in `neubrutalism-engine/kelston-toll-road/` (`characterless`, `classicArcade` + `midnightArcade`) with bespoke `tollBoothGate`, `landslideHazard`, and `bypassRoadMap` entities, `drawCityWorld`, `splitCompare` `brutalWindow`, `checklistGrid`, `miniTelemetry`, dynamic camera punches/shakes, and `am_puck x1.14` (`1080×1920`, `30 fps`, `35.70 s`, `13.60 MB`, `-14.1 LUFS`, `-1.4 dBTP`, `graphics: 100.0`, `motion: 100.0`, `widgets: 100.0`, `editing: 100.0`, `backgrounds: 100.0`). Released on the **first full encode** via Gateway (`render-ro3e5arn`, `SHA-256: f1ed7001e1c3fc2802cb64e24ae0b006b4b8ea4116f72be7f957461cd79b3851`, candidate staged in [trial vids/33-kelston-toll-road--render-ro3e5arn--candidate.mp4](trial%20vids/33-kelston-toll-road--render-ro3e5arn--candidate.mp4)).
- **Next in `week3list.json`:** `story_07` (*The Secret Apartment Built Inside a Shopping Mall*, `neubrutalism`) -> Video 34.

## Character Engine Phase 3 · 2026-12-07

Normal can preview and build `character` episodes from their Remotion stills and bound narration. The [Dry Footprint candidate](trial%20vids/character--dry-footprint--render-ib4p8lxl.mp4) resolves from its [Gateway packet](character-engine/dry-footprint/renders/gateway/render-ib4p8lxl/critique.md). It verified 643 frames and −14.2 LUFS. Matching inputs resume the saved packet, and a rebuild creates fresh review evidence. The candidate awaits full playback with sound, approval, and the lessons audit. The recorded destination is `YT-videos/dry-footprint.mp4`.

## Videos 27–30 & ECHO/Remotion Hybrid Workflow · 2026-12-07

- **Remotion v4 Integration (`REMOTION/`):** Installed `@remotion/media`, `@remotion/effects`, and `@remotion/transitions` (`4.0.548`). Per user direction, hybrid edits use the in-house engine (`minimalism`, `neubrutalism`, or `echo`) for base frames + audio/captions and layer Remotion v4 post-production (`@remotion/media` `<Video>` with `vignette` + `noise`, damped `spring({ damping: 200 })` beat-synced push-ins with zero frame-wobble, 3-frame editorial cut flashes, and safe-zone HUDs) directly into `YT-videos/` (or `echo vids/` for ECHO).
- **ECHO — *The Zeigarnik Effect* (`echo vids/echo-zeigarnik-cinematic.mp4`):** 34.07 s, `1080×1920`, `30 fps`, `7.26 MB` (`EchoCinematicEdit` on top of `echo-engine/zeigarnik-effect/` `render-9q7_ziio`).
- **Video 27 (`week2list.json` `story_07`) — *The Brown Bear Who Served in WWII* (`YT-videos/27-the-brown-bear-who-served-in-ww2.mp4`):** 32.68 s, `1080×1920`, `30 fps`, `20.2 MB` (`neubrutalism-engine/wojtek-bear/` + `WojtekCinematicEdit`, revised to remove frame wobble and use `bezierConnector`, `tickerStrip`, and `shutterWipe`/`slide`/`comicIris` transitions).
- **Video 28 (`week3list.json` `story_01`) — *The Train Maker Caught Bricking Its Own Trains* (`YT-videos/28-the-train-maker-caught-bricking-its-own-trains.mp4`):** 39.79 s, `1080×1920`, `30 fps`, `73.0 MB` (`minimalism-engine/newag-train-lock/` + `NewagCinematicEdit`).
- **Video 29 (`week3list.json` `story_02`) — *The 99-Phone Fake Google Maps Traffic Jam* (`YT-videos/29-the-99-phone-fake-google-maps-traffic-jam.mp4`):** 38.10 s, `1080×1920`, `30 fps`, `70.0 MB` (`minimalism-engine/fake-traffic-jam-min/` + `TrafficJamCinematicEdit`, featuring `repeatCountMatrix` 99-phone grid, `radarScan`, rolling red handcart, green-to-dark-red road morph, and live car rerouting).
- **Video 30 (`week3list.json` `story_03`) — *The Airline Sued Over Its Rogue AI Chatbot* (`YT-videos/30-the-airline-sued-over-its-rogue-ai-chatbot.mp4`):** 39.62 s, `1080×1920`, `30 fps`, `75.9 MB` (`minimalism-engine/air-canada-chatbot/` + `AirCanadaCinematicEdit`).
- **Next in `week3list.json`:** `story_04` (*The Man Who Rewrote His Bank's Fine Print*, `neubrutalism`) -> Video 31.

## Character Engine Phase 2 · 2026-12-07

The narrated *Dry Footprint* pilot is staged in [trial vids](trial%20vids/dry-footprint--phase2-pilot-v2--candidate.mp4). The eight-shot edit uses a painted wet basement, sprinkler and grille, plus the locked cast stills. VoiceStudio timed out twice, so the pilot uses aligned Kokoro narration. The exact MP4 decodes cleanly, and picture and audio signal checks passed. Full playback with sound and user approval are pending. See the [review](character-engine/dry-footprint/renders/phase2-pilot-v2/critique.md) and [edit](REMOTION/src/character-engine/dry-footprint-pilot.json).

## Character Engine Phase 1 · 2026-12-06

The still-frame foundation is in [Character Engine](character-engine/README.md) and uses the existing `REMOTION` project. It has 32 named pose crops, 13 local backgrounds and a painted portrait basement. The [eight-second Dry Footprint preview](trial%20vids/dry-footprint--phase1-v3--preview.mp4) is a silent prototype. Studio loaded the composition, and the export decoded at 1080 × 1920 with 240 frames. The next phase is the narrated pilot. See the [preview review](character-engine/dry-footprint/renders/phase1-v3/critique.md).

## Handoff · 2026-12-03

The latest work was Character Engine art direction. Brutalist world study #1 and all four cast designs are approved. The copper-bob woman in teal is the female lead, and the tall, lean man in olive is the male lead for now. The low-bun woman in slate and the sandy-haired man in charcoal-blue are recurring cast. Names, backstories, production sheets, and engine implementation are open. Minimalism and Neubrutalism kinetic typography is deferred. See the [art-direction handoff](character-engine/design/README.md).

## Video 26 — *The $125 Million Metric Conversion Mistake* (`mars-climate-orbiter`, 2026-12-03)

- **Source:** `week2list.json` (`story_06`), `inhuman_humans × minimalism` (`characterless`, Stitch `coolAlabaster` + `obsidianEmerald`).
- **Project Folder:** `minimalism-engine/mars-climate-orbiter/` (`index.html`, `script.json`, `story.js`, `production/brief.md`, `production/tokenizer.json`, `production/shot-plan.md`, `production/learning.md`).
- **Specs:** 1080×1920, 30 fps, 38.28 s, 14.60 MB (`h264`/`yuv420p` + `aac`, `-14.2 LUFS`, `-1.0 dBTP`, 82 words / 29 karaoke captions, `am_michael x1.12`).
- **Candidate & Packet:** [26-mars-climate-orbiter--render-pbuyzbjv--candidate.mp4](trial%20vids/26-mars-climate-orbiter--render-pbuyzbjv--candidate.mp4) (`SHA-256: f952802fc0192591c5faa805dd3887bffe4bce6ec74fdac2da296e7aff30b43f`), packet `minimalism-engine/mars-climate-orbiter/renders/gateway/render-pbuyzbjv/`.
- **Status:** Released through Gateway. The [delivery](YT-videos/26-the-125m-metric-conversion-mistake.mp4) SHA-256 matches the [release receipt](minimalism-engine/mars-climate-orbiter/renders/gateway/render-pbuyzbjv/released.json). The structured review records a pass and full playback with audio. Its audio note still says playback is pending.

## Video 24 audit · 2026-12-03

Implemented the follow-up. New Gateway feedback forms wait for explicit user approval against the exact video and staged feedback SHA-256 before submitting to SIE. The production handoff now calls for showing the hardest explanation in preview before a full build and checking repeated staging before recommending approval.

The latest live status is rules mode, ten feedback candidates, five training stories, three holdout stories and no eligible scopes.

Follow-up: Video 24's main issue was the agent's staging and release judgment. The shared prompts already ask for early creative preview and a benchmark comparison. For automatic SIE intake, retain generation diagnostics as currently implemented, then record structured agent verdicts against the exact reviewed production encode at closeout. Training eligibility and activation still follow validation.

The released MySpace short used characterless Neubrutalism and rules-mode SIE. Three full renders spent about 6m 40s in profiled stages. The final encode decoded cleanly and matched the receipt, but repeated the dominant panel placement at all seven boundaries. Entry, action and payoff need more distinct framing and a visible artifact carried through the explanation. Compare sampled frames with Video 08 and Video 21. Check the hardest beat and widget calls in preview before a full encode. Antigravity quota use has no per-action attribution in the inspected records.

## Current handoff · 2026-12-02

- ECHO direction now calls for a readable action inside each major explanation beat, two distinct staging pitches for the hardest beat, and several transitions that carry evidence or viewpoint into the next state. Preview at phone size with sound muted, then check spoken timing and labels against the exact encode.
- SIE is in rules mode. The live ledger has nine reviewed candidates, four training stories and three holdouts. ECHO editorial contributes two training stories and one holdout. Collect more exact-candidate advisory verdicts before training and activating an eligible model.
- At each completed output, update this diary with the current handoff and `codex.md` with the result and verification, per the user's December 2 instruction.
- VoiceStudio's configured OmniVoice cache contains an 805,665,628-byte partial download. No complete 4.8 GB pack was found in the model or common download locations checked.

- Start with the [production handoff](PRODUCTION_HANDOFF.md) and pick the [channel and engine profile](profiles/README.md). Minimalism, Neubrutalism and Brutalist ECHO share the tokenizer and shot-planning workflow, Normal runner, Gateway and SIE. The brief owns the script format. ECHO uses Canvas 2D and its nine Stitch library sheets.
- Audio generation and word timing run through [shared voice](shared/voice.py) and [shared alignment](shared/words.py). All three renderer entry points have been tested with these scripts. ECHO can also align imported narration across multiple script lines. The local backup ZIP is retained.
- Cleanup removed 250 generated files and 46 empty directories, freeing about 673 MiB. Project narration and timings, foley caches, source code, regression fixtures, Gateway stills and packet records, and the SIE ledger were preserved. See the [remaining file inventory](cleanup-inventory.txt).
- There are 25 videos in `YT-videos`, two in `echo vids`, and three in `trial vids`. All 30 retained videos and all 60 Gateway packets kept their pre-cleanup content and media resolution. Nine packets resolve to exact media and 51 are historical evidence with missing media. Resolve a candidate from its packet directory before reviewing or releasing it.
- The cleanup passed 23 tokenizer and Gateway/refining tests, browser checks on all three engines, and 154 browser library fixtures. No new video was encoded. Work on the SIE model and automatic refinement was deferred at the user's direction. Use the existing rules workflow until the user resumes that work.

---

## 1. Project Vision & Quality Rules
- **Goal:** Build viral, high-retention 35–42 second YouTube Shorts / Reels / TikToks from real-life crazy stories (`tall_tale_3d_20_ideas.json`) and eventually connect them to an **n8n YouTube upload pipeline**.
- **Anti-Slop Rule:** Never make generic AI-slop slideshows. Use code-drawn motion graphics, expressive stick-figure / 3D storytelling, or technical Blueprint animations where every visual matches the audio beat.
- **3 Viral Retention Rules:**
  1. **Cut the Intro (0–2s Hook):** Start immediately with the punchline.
  2. **Fast Pace:** Visual/camera/expression/card change every ~2 seconds.
  3. **Seamless Loop:** Last phrase flows grammatically back into the opening hook sentence.
- **Current media routing:** Stage MP4s in `trial vids`. Approved exports go in `YT-videos` or, for ECHO, `echo vids`. Review records and stills stay in the project Gateway packet. See the [Normal runner](pipeline/README.md).
- **Multi-Agent Collaboration (GPT Astra + Antigravity):**
  - **GPT Astra** is now also working on this project alongside Antigravity, **majorly for refining and supervision** (character/city art direction, `shared/characters.js` & `shared/city.js` upgrades, and `review/` visual QA).
- **Earlier Production Mode (`STATIC_FRAME_MODE = true`):**
  - Earlier shorts used crisp still frames, UI cards, voiceover, and verbatim subtitles. Current characterless Min and Neu productions can stage camera moves, timed widget motion, transfers, and cuts. The character animation setting is separate from that motion-graphics workflow.
  - Motion code in `shared/characters.js` is preserved behind `STATIC_FRAME_MODE = true` (and `/* [ISOLATED MOTION CODE] */` comments) — **never delete** it so motion can be re-enabled later.

---

## 2. Local Environment & Tooling
- **OS:** Windows (PowerShell).
- **FFmpeg / FFprobe PATH Fix:** Newly spawned PowerShell sessions sometimes miss user PATH. Always prepend:
  ```powershell
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  ```
- **Python Venv:** `C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe` (has `playwright`, `pillow`, `kokoro-onnx`, `faster-whisper`, `numpy`, `scipy`).
- **Voiceover & Timings:**
  - [Shared voice synthesizer](shared/voice.py) (Kokoro-82M `am_michael`, speed `1.12–1.18`)
  - [Shared word aligner](shared/words.py) (Whisper with line-spread fallback for synthesized narration)
  - *Note:* Always write `script.json` and `edit.json` in UTF-8 **without BOM** (PowerShell's `Set-Content -Encoding utf8` adds a BOM which breaks Python `json.loads`).
- **Motion Graphics Engine (`ai-video-editor`):**
  - Location: `ai-video-editor/ai-video-editor/`
  - Headless Chromium + Playwright + Web Audio `SFX` synthesis + FFmpeg `-14 LUFS` loudness normalization.
  - *Fix applied:* Updated `ai-video-editor/ai-video-editor/scripts/render.py` line 164 from `-filter_complex_script` (unsupported in FFmpeg 9.1) to `-filter_complex`.
  - *Note on `creator-motion-graphics/base.js`:* `PUSH` has 7 scenes hardcoded; when writing >7 scenes in `story.js`, define a custom `myCam(c, t)` instead of calling `camera(c, t, si)`.

---

## 3. Production Diary (Completed Videos)

### Entry #00 — *The Man Who Bought an Entire Bank for $1*
- **Files:** `YT-videos/00-the-bank-for-one-dollar.mp4`, `00-the-bank-for-one-dollar-cover.jpg`
- **Style:** Tall Tale 3D (`faceless-shorts`).

### Entry #01 — *The $95,000 Junk Mail Check* (Rebuilt in Minimalism, 2026-11-28)
- **Files:** `YT-videos/01-the-95000-dollar-junk-mail-check.mp4`, `YT-videos/01-the-95000-dollar-junk-mail-check-cover.jpg`
- **Project Folder:** `minimalism-engine/junk-mail-check/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 30.70 s, 5.27 MB (`h264`/`yuv420p` + `aac`, `-14 LUFS`, 94 words / 18 karaoke captions).
- **Style & Upgrades:** **100% Characterless Stitch Minimalism (`coolAlabaster` + `obsidianEmerald`)** using Codex's evidence library (`annotatedMacroPlate`, `processHandoffDiagram`, `swissHairlineConnector`, `paymentArtifact`, `evidenceComparison`, `changingEvidenceLedger`, `documentStampKit`, `maskedEditorialReveal`, `alignedEvidenceHandoff`) + bespoke `junkMailCheck` and `safeDepositVault` entities. Passed full `gateway/review/check.py` review + `lessons-audit.json` release gate (`4/6` camera-staged shots, `GATEWAY PASS`).

### Entry #02 — *The Man Who Bought Google.com* (`video-02`)
- **Files:** `YT-videos/02-the-man-who-bought-google-com.mp4`, `02-the-man-who-bought-google-com-cover.jpg`
- **Project Folder:** `ai-video-editor/google-domain/`
- **Specs:** 1080×1920, 30 fps, 40.1 s, 8.26 MB.
- **Style:** `creator-motion-graphics` (16:9 canvas composited into 9:16 with blurred ambient background + Pillow header/footer overlay).

### Entry #03 — *London's #1 Fake Restaurant* (`video-03`)
- **Files:** `YT-videos/03-londons-number-one-fake-restaurant.mp4`, `03-londons-number-one-fake-restaurant-cover.jpg`
- **Project Folder:** `ai-video-editor/shed-at-dulwich/`
- **Specs:** 1080×1920, 30 fps, 41.6 s, 8.34 MB.
- **Style:** Unified Hybrid — custom animated stick-figure Oobah Butler (glasses, chef hat, typing, snapping flash photo, celebrating, serving) integrated directly into `creator-motion-graphics` UI cards & `#18,149 -> #1` TripAdvisor leaderboard.

### Entry #04 — *The Man Who Mailed Himself Home* (`video-04`, 2026-11-25)
- **Files:** `YT-videos/04-the-man-who-mailed-himself-home.mp4`, `YT-videos/04-the-man-who-mailed-himself-home-cover.jpg`
- **Project Folder:** `ai-video-editor/reg-spiers-crate/` (`blueprint-reg-spiers.html`, `render_blueprint.py`)
- **Specs:** 720×1280 (native 9:16), 30 fps, 36.4 s, 3.05 MB.
- **Style:** **Blueprint (Hand-Drawn)** from the Nafay 3D Style Library (`#0d3a6e` blueprint grid, `Space Grotesk` + `JetBrains Mono`, physically linked wooden crate mechanism with inward latches, hinged lid, `CARGO BAY DATUM`, `BOMBAY` upside-down failure state in red, `PERTH` escape in yellow, `-14 LUFS` mixed Web Audio SFX + Kokoro voiceover).
- **QA Catch & Fix:** Initial still check caught clipped bottom callouts (`ATHLETE (6 FT 1)` & `2.5 FT DEPTH`); adjusted leader anchor coordinates and re-rendered cleanly.

### Diary Entry — 2026-11-25 (Current Turn)
- Created `context.md` production diary at the repository root with the mandatory auto-update rule.
- Clarified that the user's **Gemini Omni** tool is **video-generation-only** (rejected the audit prompt with *"I can only generate videos. Try another prompt."*).
- Provided a dedicated **9:16 video-generation prompt** for Video #04 (*The Man Who Mailed Himself Home* — Reg Spiers, 1964) tailored for AI video generation.

- **Antigravity’s Codex Upgrade Brief (2026-11-29):** Asked Codex to audit Earshot, Motionmaxxing, Remotion, and HyperFrames, with Lemo-Opuscar as an optional comparison, and selectively adapt useful pieces into the in-house engines and Gateway. [codex.md](codex.md) records the work delivered from that brief onward.

### `useful github repos` Evaluation & Hybrid Video #03 Test (`2026-11-29`)
- **Repos Inspected & Set Up (4 repos present in `useful github repos/`):**
  1. `earshot-main`: Installed editable into Python venv (`pip install -e "useful github repos\earshot-main" --no-deps` + `numba`). Synthesized 6 bespoke foley WAVs (`whoosh.wav`, `type.wav`, `shutter.wav`, `ding.wav`, `microwave.wav`, `thump.wav`) via `earshot.make.make(...)`.
  2. `motionmaxxing-main`: Verified `runtime/motion.js` (12 measured eases + `M.type`, `M.cursor`, `M.press`, `M.count`, `M.cut`), `scripts/lint.mjs` (Gate G5), `scripts/render.mjs` (Chrome CDP + `--grain 0.02`), and `scripts/look.py` (Gates G0/G2/G3 + `sheet.jpg`).
  3. `hyperframes-main`: Used `themes/editorial.css` palette tokens (`#e9e1d2`, `#f8f1e5`, `#246b63`, `#8a6549`) and the HyperFrames `#main` composition contract (`data-composition-id`, `data-start`, `data-duration`, `data-width`, `data-height`), which `motionmaxxing` implements natively.
  4. `remotion-main`: Inspected `packages/core/src/spring/spring-utils.ts` and `packages/captions/src/create-tiktok-style-captions.ts`; ported Remotion's damped harmonic oscillator spring solver and 4-word TikTok caption chunking into `shed-at-dulwich-v3/index.html` (`final_4repos.mp4`, `1080×1920`, `30 fps`, `32.10 s`, `-14.8 LUFS`, `GATE G5: PASS`, `G0: PASS`, `G2: PASS`; note `look_4repos/sheet.jpg` caught empty caption pill due to `words.json` root array vs `.words`).
- **Final 4-Repo Verdict (Merge / Add / Inspire):**
  - **`earshot-main` -> ADD / INTEGRATE:** Replace basic Web Audio beeps with 922 realistic code-synthesized foley/UI SFX.
  - **`motionmaxxing-main` -> CHERRY-PICK:** Take `scripts/lint.mjs` (Gate G5), `scripts/look.py` (cut-to-audio sync + motion band + end-hold checks), and the 12 measured eases into our engines' `math.js`.
  - **`remotion-main` -> INSPIRE / CHERRY-PICK MATH ONLY:** Port `spring()` physics and `createTikTokStyleCaptions` paging logic into JS; skip the heavy React/Bun/Rust monorepo since our Canvas/HTML engines render faster without React overhead.
  - **`hyperframes-main` -> INSPIRE ONLY:** Keep its `#main` composition contract and CSS theme tokens; skip the Bun monorepo.

### `lemo-opuscar-main` Standalone Test & Evaluation (`2026-11-28`)
- **Setup Completed:** Installed `npm.cmd install` (`playwright-core`, `three`) inside `lemo-opuscar-main/`, installed `soundfile`, `soxr`, `fonttools`, `edge-tts` into the Python venv, and verified `PLAYWRIGHT_CHROME="C:\Program Files\Google\Chrome\Application\chrome.exe"` works cleanly with `still.mjs`, `readcheck.mjs`, `events.mjs`, `sheet.py`, and `video.mjs` (`--workers 3`).
- **Standalone Video #02 Test (*The Man Who Bought Google.com*):**
  - Built `lemo-opuscar-main/films/google-domain/` (`lines.json`, `index.html`, `mix.py`) using **zero** files from our `faceless-shorts` project — narrated with `edge-tts` (`en-US-AndrewNeural`), aligned with `asr_check.py`, scored with `core/audio/sfx.py`, rendered in 3-worker parallel at `1080×1920 @ 30fps`, and mastered to `-14.2 LUFS` (`-1.1 dBFS` peak, `26.23s`, `2.31 MB`) at `lemo-opuscar-main/films/google-domain/out/final.mp4`.
- **Verdict / Recommendation:** **Do NOT merge wholesale** into our core engines (`minimalism-engine` / `neubrutalism-engine`), because our engines already have `gateway/` (`lessons-audit.json`, camera-staging checks, verbatim karaoke captions, and `YT-videos/` release automation) while Lemo-Opuscar is optimized for 16:9 long-form director prompts. Instead, **cherry-pick 3 wins** (`video.mjs` multi-worker parallel rendering, `readcheck.mjs` reading-time check, and `styles/*/STYLE.md` style prompts for inspiration) or keep `lemo-opuscar-main/` as an experimental sandbox.

### Entry #20 — *The Fake Emperor Who Printed Money* (`emperor-norton-money`, 2026-11-28)
- **Files:** `YT-videos/20-the-fake-emperor-who-printed-money.mp4`, `YT-videos/20-the-fake-emperor-who-printed-money-cover.jpg`
- **Project Folder:** `neubrutalism-engine/emperor-norton-money/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 32.10 s, 6.07 MB (`h264`/`yuv420p` + `aac`, `-14 LUFS`, 97 words / 17 karaoke captions).
- **Codex Upgrades Used & Verified:**
  - **Enlarged Evidence Library (`shared/VISUAL_LIBRARY.md`, `shared/evidence.js`, `neubrutalism-engine/core/evidence_widgets.js`):** Used `documentStampKit`, `paymentArtifact`, `cueReveal`, `dispatchRouteConsole`, `incidentStatusBoard`, `broadcastScoreboard`, `inkedSignalConnector`, `controlledStickerEntrance`, and `layeredPanelHandoff` alongside bespoke `imperialBanknote` and `imperialCrownSeal` entities.
  - **Improved Tokenizer (`tokenizer/tokenize.py`, `visual_dictionary.json`):** Ran `--engine neubrutalism` to avoid cooldowns (`stackedBannerList`, `progressBar`, `bentoStat`, `actionBannerStrip`) and design bespoke/evidence visuals.
  - **Enhanced Gateway (`gateway/refining-tests/check.py`, `gateway/review/check.py`, `gateway/lessons.md`):** Passed automated camera staging (`4/6` shots staged), verbatim caption coverage, determinism, LUFS, loop silence (`<= 0.65s`), `review.json` shot-sheet audit, and `lessons-audit.json` release gate (`GATEWAY PASS`).
- **QA Catches & Fixes:** Fixed `microTagPill` arg order, `ez.inout2` -> `ez.inout3`, `kineticSlam` center `x = 540`, `evidencePalette` dark-mode ink, `splitCompare`/`incidentStatusBoard`/`broadcastScoreboard` data shapes, `brutalWindow` callback coords `(c, bw, bh)`, `S01` ctx state reset for determinism, `thud` -> `slam` SFX, and verbatim caption word counts.

### Entry #13 — *The Cap'n Crunch Phone Hack* (`capn-crunch-hack`, 2026-11-27)
- **Files:** `YT-videos/13-the-capn-crunch-phone-hack.mp4`, `YT-videos/13-the-capn-crunch-phone-hack-cover.jpg`
- **Project Folder:** `neubrutalism-engine/capn-crunch-hack/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 30.12 s, 6.95 MB (`h264`/`yuv420p` + `aac`, `-14.1 LUFS`, peak `-1.0 dBFS`).
- **Style & Engine Upgrades:** **100% Characterless Stitch-Aligned Neubrutalism (`classicArcade` + `midnightArcade`)** across 6 shots (`S01`–`S06`), Kokoro `am_puck x1.14` narration, 90 words / 22 karaoke captions. Embedded Stitch `5528758561103384884` Neubrutalism 8-palette system (`setPalette`, `PALETTE_GROUPS` in `neubrutalism-engine/core/draw.js` + `engine.js`) and widgets (`stackedBannerList`, `actionBannerStrip`, `microTagPill`) alongside `dimBackgroundLayer`, `bezierConnector`, `checklistGrid`, `nodeGraph`, `miniTelemetry`, and custom `cerealWhistle` entity.
- **QA Catch & Fix:** Fixed `Wd('2600', 1)` → `Wd('twenty', 1)` cue match and fixed `PAL.cardText` contrast inside `miniTelemetry`, `bentoStat`, `hudHeader`, `brutalWindow`, and `captions.js` on dark palettes (`midnightArcade`, `terminalAcid`). Passed all `--check`, `--stills`, cover, and LUFS checks.

### Entry #14 — *The Farmer Who Shrunk France* (`farmer-shrunk-france`, 2026-11-27)
- **Files:** `YT-videos/14-the-farmer-who-shrunk-france.mp4`, `YT-videos/14-the-farmer-who-shrunk-france-cover.jpg`
- **Project Folder:** `minimalism-engine/farmer-shrunk-france/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 29.90 s, 6.61 MB (`h264`/`yuv420p` + `aac`, `-14.2 LUFS`, LRA `1.6 LU`).
- **Style & Tokenizer Workflow:** **100% Characterless Minimalism (`warmIvoryForest`)** — first production video generated using the **`tokenizer/` + Antigravity semantic co-tokenizer** workflow. Avoided `comparison_split` (on cooldown from `video-13`) and crafted 3 bespoke story-native entities (`borderStone`, `tractorSilhouette`, `borderShiftMap`) alongside `statCard`, `activityFeedCard`, `notificationToast`, `progressBar`, `radarScan`, and `swissTickerStrip`. Kokoro `am_michael x1.15` narration, 79 words / 22 karaoke captions, 6 shots (`S01`–`S06`).
- **QA Catch & Fix:** Initial `--stills` check caught global-vs-local time (`lt`) in `S02`–`S06` and `swissCanvas` hairline overlapping the top headline; switched to `lt` and lowered `kineticHeadline` to `y = 415`. Passed `--check`, `--stills`, cover, and LUFS checks.

### Entry #15 — *The $18,300 Invisible Sculpture* (`invisible-sculpture`, 2026-11-27)
- **Files:** `YT-videos/15-the-18300-invisible-sculpture.mp4`, `YT-videos/15-the-18300-invisible-sculpture-cover.jpg`
- **Project Folder:** `neubrutalism-engine/invisible-sculpture/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 30.40 s, 6.78 MB (`h264`/`yuv420p` + `aac`, `-14.1 LUFS`, `LRA 4.1 LU`, peak `-1.0 dBFS`).
- **Style & Tokenizer Workflow:** **100% Characterless Neubrutalism (`classicArcade` + `midnightArcade`)** — generated via `tokenizer/` + Antigravity semantic co-tokenizer (`comparison_split` avoided on cooldown). Crafted 3 bespoke entities (`invisiblePedestal`, `auctionGavel`, `certificateDoc`) paired with `brutalWindow`, `bentoStat`, `stackedBannerList`, `actionBannerStrip`, `miniTelemetry`, and `tickerStrip`. Kokoro `am_puck x1.14` narration, 91 words / 6 shots (`S01`–`S06`).
- **QA Catch & Fix:** Initial `--stills` check caught `kineticSlam` overlapping the top `brutalCanvas` HUD bar, `PAL.ink` contrast inside white `brutalWindow` on `midnightArcade`, and `miniTelemetry` KPI formatting; lowered `kineticSlam` to `y = 415`, forced `cardInk` on pedestal strokes/text, and configured `miniTelemetry` (`from: 7200, kpi: 18300, prefix: '$'`). Passed `--check`, `--stills`, cover, and LUFS checks.
- **n8n Pipeline Built (Inactive):** Created `n8n/faceless-shorts-pipeline.json` (Webhook -> Input Validation -> Read MP4 -> HITL Wait Gate -> YouTube Shorts Upload with 3x retry & structured 400/500/502 error branches) and imported it into local n8n (`http://127.0.0.1:5678`) with `--activeState=false`.

### Entry #12 — *The Million Dollar Homepage* (`million-dollar-homepage`, 2026-11-27)
- **Files:** `YT-videos/12-the-million-dollar-homepage.mp4`, `YT-videos/12-the-million-dollar-homepage-cover.jpg`
- **Project Folder:** `minimalism-engine/million-dollar-homepage/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 32.27 s, 6.22 MB (`h264`/`yuv420p` + `aac`, `-14.2 LUFS`, peak `-1.0 dBFS`).
- **Style & Craft:** **100% Characterless Stitch Minimalism (`coolAlabaster` + `obsidianEmerald`)** across 6 shots (`S01`–`S06`), Kokoro `am_michael x1.15` narration, 88 words / 20 karaoke captions. Uses `1px` hairline borders, whisper-soft ambient shadows, soft semantic `tint`/`roseBg` micro-pills, and all 5 Stitch SaaS widgets (`arcGaugeCard`, `lineChartCard` with dark floating tooltip, `hatchedBarCard` with `-45deg` diagonal stripe hatch, `heatmapCard` with pill pins, `activityFeedCard`), plus `dimBackgroundLayer` + `bezierConnector` and Stitch-toned `pixelGridBrowser` entity.
- **QA Catch & Fix:** Rebuilt from initial neon-brutalist draft to pure Stitch `Swiss Editorial Analytics` aesthetic; adjusted `heatmapCard` KPI (`1.0M PX`) for clean `+100%` pill clearance and balanced `hatchedBarCard` milestone bar heights. Passed all `--check`, `--stills`, cover, and LUFS checks.

### Entry #11 — *The Zoning Board Middle Finger* (`zoning-board-finger`, 2026-11-27)
- **Files:** `YT-videos/11-the-zoning-board-middle-finger.mp4`, `YT-videos/11-the-zoning-board-middle-finger-cover.jpg`
- **Project Folder:** `minimalism-engine/zoning-board-finger/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 30.90 s, 3.78 MB (`h264`/`yuv420p` + `aac`, `-14.1 LUFS`, peak `-1.0 dBFS`).
- **Style & Craft:** **100% Characterless Minimalism / Swiss Motion Graphics & Blueprint Stage Graphics** across 6 shots (`S01`–`S06`), Kokoro `am_michael x1.15` narration, 85 words / 17 captions. Incorporates Codex's newly added `drawTechnicalDepth` layered architectural stages and technical grid cross-ticks. Features custom entities `woodenFingerStatue` (16-ft pine pole, hand-carved cedar middle finger, spotlight cone) and `zoningPermit` (Westford VT blueprint schematic, red `DENIED` stamp, applicant specs), paired with Swiss editorial metric cards, split legal challenge layouts, and constitutional free-speech verification badges.
- **QA Catch & Fix:** Strictly verified native Minimalism audio SFX (`thud`, `pop`, `click`, `whoosh`, `boom`), preserved safe-zone clearances across all cards with zero subtitle pill collision (`y ≈ 1435`), and verified smooth loop continuity. Passed all Gate 1-5 checks.

### Entry #09 — *The $250,000 Unlimited First-Class Pass* (`aairpass-unlimited`, 2026-11-26)
- **Files:** `YT-videos/09-the-250000-unlimited-first-class-pass.mp4`, `YT-videos/09-the-250000-unlimited-first-class-pass-cover.jpg`
- **Project Folder:** `neubrutalism-engine/aairpass-unlimited/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 29.13 s, 2.02 MB (`h264`/`yuv420p` + `aac`, `-14.0 LUFS`).
- **Style & Mode:** **Neubrutalism Engine (Still-Frame Slideshow + Upgraded `shared/characters.js` & `shared/city.js`)** — `STATIC_FRAME_MODE = true` re-enabled in `shared/characters.js` without deleting GPT Astra's motion code; uses `rohan_serious` & `ira`, custom `goldenPass` entity (with `REVOKED` stamp), `drawCityWorld`, `drawObjectInsertStage`, `drawCloseUpStage`, `drawIllustratedMap`, `MG.statBadge`, `MG.brutalCanvas`, `MG.brutalWindow`, `MG.progressBar`, `am_puck x1.13` voiceover, and verbatim subtitles.
- **QA Catch & Fix:** `--stills` inspection caught `1987 - 2008 // FLIGHT LOG` overflowing the `MG.brutalCanvas` pill in `S03` (shortened to `FLIGHT LOG`) and boxing-like `panic`/`point` arm poses in `S01`/`S05` (refined to `idle`/`crossed`/`thinking`).

### Entry #10 — *300 Free Meals on One Plane Ticket* (`free-lounge-meals-300`, 2026-11-26)
- **Files:** `YT-videos/10-300-free-meals-on-one-plane-ticket.mp4`, `YT-videos/10-300-free-meals-on-one-plane-ticket-cover.jpg`
- **Project Folder:** `minimalism-engine/free-lounge-meals-300/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 33.33 s, 3.51 MB (`h264`/`yuv420p` + `aac`, `-14.1 LUFS`, peak `-0.9 dBFS`).
- **Style & Craft:** **100% Characterless Minimalism / Swiss Motion Graphics & Editorial UI Cards** across 6 shots (`S01`–`S06`), Kokoro `am_michael x1.15` narration, 85 words / 22 captions. Built strictly with existing Minimalism Engine APIs without touching core engine files. Features custom entities `chinaEasternTicket` (with stub barcodes, VIP lounge stamp, and 100% REFUNDED seal) and `vipLoungeBuffet`, paired with Swiss editorial cards, count-up `statCard`s, 3-step routine flows, and `notificationToast` alerts.
- **QA Catch & Fix:** Identified and fixed audio SFX `slam` -> `thud` in `story.js` (Minimalism SFX kit uses `thud`, `pop`, `click`, `slide`, `whoosh`), and adjusted vertical padding in `S01` and `S03` editorial cards to prevent label/KPI collision. Passed all Gate 1-5 checks.

### Entry #08 — *Faking a Traffic Jam With 99 Phones* (`traffic-jam-99-phones`, 2026-11-26)
- **Files:** `YT-videos/08-faking-a-traffic-jam-with-99-phones.mp4`, `YT-videos/08-faking-a-traffic-jam-with-99-phones-cover.jpg`
- **Project Folder:** `neubrutalism-engine/traffic-jam-99-phones/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 31.39 s, 8.83 MB (`h264`/`yuv420p` + `aac`, `-14.1 LUFS`, peak `-1.0 dBFS`).
- **Style & Engine Upgrades:** **100% Characterless Neubrutalism Motion Graphics + World Graphics** across 9 shots (`S01`–`S09`), `am_puck x1.14` voiceover, 84 words / 28 captions. Upgraded `neubrutalism-engine/core/motion_graphics.js` (`hudHeader`, `bentoStat`, `splitCompare`, `tickerStrip`, `radarPing`, auto-sizing `brutalCanvas` tags/skyline/brackets/gridLines, upgraded `statBadge` pills/subtitles) and `neubrutalism-engine/core/cinematography.js` (`drawIllustratedMap` `mode: 'cityGrid'` vector city blocks/roads + fixed `dotGrid` arg bug + workbench framing in `drawObjectInsertStage`).
- **QA Catch & Fix:** Fixed `ez.inout2` → `ez.inout3` in `S05`; moved `S05` rolling red wagon up out of the subtitle zone (`y: 1255`); anchored `splitCompare` center badge to the header divider with `labelX: 30` on the right card; made `S04` zoomed `phoneUnit` appear immediately; spaced `GOOGLE BERLIN HQ` cleanly from the dark-red avenue in `S08`; verified `test_engine.py`, `--stills`, `spot_check.jpg`, and cover frame.

### Entry #07 — *The Man Who Won the Lottery 14 Times* (`mandel-lottery-14`, 2026-11-26)
- **Files:** `YT-videos/07-the-man-who-won-the-lottery-14-times.mp4`, `YT-videos/07-the-man-who-won-the-lottery-14-times-cover.jpg`
- **Project Folder:** `neubrutalism-engine/mandel-lottery-14/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 27.53 s, 12.28 MB (`h264`/`yuv420p` + `aac`, `-14.0 LUFS`).
- **Style:** **Neubrutalism Engine** (refined suit/tie/fedora/glasses/mustache presets, refined world cornices/window sills/planters/drains, custom `lotteryTicket`, `ticketPrinter`, `ruleBook` entities + Neubrutalist UI `statBadge`, `kineticSlam`, `brutalWindow`, `progressBar`, `cursor`, `alertBubble` + verbatim subtitle sync).

### Entry #06 — *The Town That Asked the USSR for Aid* (`vulcan-ussr-bridge`, 2026-11-26)
- **Files:** `YT-videos/06-the-town-that-asked-the-ussr-for-aid.mp4`, `YT-videos/06-the-town-that-asked-the-ussr-for-aid-cover.jpg`
- **Project Folder:** `minimalism-engine/vulcan-ussr-bridge/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 33.58 s, 5.27 MB (`h264`/`yuv420p` + `aac`).
- **Style & Strategy:** **Minimalism Engine — "Photos in Motion" Still-First Storytelling** (5-Shot Visual Grammar across 7 scenes: wide dusk collapsed-bridge establishing, top-down illustrated river map, tight head-and-shoulders close-up behind desk with `IGNORED x24` stack, warm spotlight macro envelope `TO: MOSCOW, USSR`, foggy night profile inspection + camera flash, `$1,300,000` state check + blueprint insert, morning completed bridge loop; zero UI widgets).
- **Engine & QA Upgrades Applied:**
  - Audited why `refining-tests` missed earlier flaws (`side` backward elbow bend, half-angle sleeve cap rotation, `front` view `panic`/`thinking`/`sit` arm/leg bugs, and lack of still-first composition checks).
  - Fixed limb kinematics & poses across BOTH `minimalism-engine/core/characters.js` and `neubrutalism-engine/core/characters.js`, hardened `world.js` (`trees: false`/`lamps: false`), and added `core/cinematography.js` (`kenBurns`, `drawAtmosphere`, `drawCloseUpStage`, `drawObjectInsertStage`, `drawIllustratedMap`) to BOTH engines.
  - Upgraded `refining-tests/SKILL.md` (Gates 0–5) and both `scripts/test_engine.py` suites with automated **Character Pose × View Matrix** exports (`demo/stills/pose_matrix.png`) and caption-integrity checks.

### Entry #05 — *The 3AM One-Dollar Pizza Trap* (`roblox-pizza-trap`, 2026-11-26)
- **Files:** `YT-videos/05-the-3am-one-dollar-pizza-trap.mp4`, `YT-videos/05-the-3am-one-dollar-pizza-trap-cover.jpg`
- **Project Folder:** `minimalism-engine/roblox-pizza-trap/` (`index.html`, `script.json`, `story.js`)
- **Specs:** 1080×1920, 30 fps, 30.50 s, 13.39 MB (`h264`/`yuv420p` + `aac`).
- **Style:** **Minimalism Engine** (pure characters + world + custom entities `pizzaBox`, `giantToaster`, `giantDriver`, `powerCord`, `dumpster` — zero motion graphics widgets, Kokoro `am_michael x1.14` + Whisper word-locked subtitles + `-14 LUFS` SFX/music).
- **QA Catch & Fix:** Initial `--stills` check caught Leo flying behind skyscrapers in `S05` and floating pizza box in `S02`; moved Leo to foreground street layer and anchored pizza box to the titan's hand before final render.

### Diary Entry — 2026-11-26 (Refining Tests Skill & Two New Engines Built & Verified)
- Created universal QA & refinement skill: `refining-tests/SKILL.md` (Gates 1–5).
- Built **`minimalism-engine/`** (Western-indie geometric vector characters in Front/Side/Back views + 6 expressions, multi-plane parallax city/interior worlds with reactive damage/craters/traffic, open `registerEntity()` crazy-event registry with `meteor`, `giantHand`, `monster`, `portal`, `shockwave`, `debrisBurst`, Swiss-grid Motion Graphics & UI widgets, Web Audio SFX + sidechain-ducked `-14.2 LUFS` mastering).
  - Verified demo render: `minimalism-engine/demo/renders/final.mp4` (`1080x1920`, `30fps`, `h264`/`yuv420p`, `aac`, `26.77s`, `-14.2 LUFS`, `9312 KB`) + `test_engine.py` passed.
- Built **`neubrutalism-engine/`** (indie-cartoon / Roblox-reels characters with 4.5px black ink outlines & flat cel-shading, chunky parallax city/interior worlds, open `registerEntity()` crazy-event registry with `meteor`, `giantHand`, `monster`, `shockwave` comic starburst, `debrisBurst`, Neubrutalist OS/browser windows, sticker headlines, `!`/`?` alert bubbles, cursor clicks, Web Audio SFX + sidechain-ducked `-14.0 LUFS` mastering).
  - Verified demo render: `neubrutalism-engine/demo/renders/final.mp4` (`1080x1920`, `30fps`, `h264`/`yuv420p`, `aac`, `17.70s`, `-14.0 LUFS`, `10858 KB`) + `test_engine.py` passed.

---

## 4. From the four-repo audit to an agent-directed production workflow

### Selective integration and architecture review

Codex audited the four repositories and adapted the parts that fit the existing local Canvas pipeline. Both engines gained opt-in cached Earshot foley with built-in fallback, 12 measured Motionmaxxing eases, deterministic spring math, and opt-in pause-aware caption paging. Gateway gained advisory Canvas lint, cut-to-audio, picture-motion, and end-hold diagnostics. The palette proof now checks text and surface contrast across both engines. The two engine suites, library proof, and 23 Gateway/quality tests passed at that stage. Lemo-Opuscar reading-time and parallel capture stayed evaluation items.

The user then reframed the project as a production kit an agent can put on. Given a script, idea, and engine choice, Codex or Antigravity should be able to open the repo, direct a short, build it in code, review the exact MP4, and take concrete lessons into its next production. The Hermes analogy refers to that repeatable learning loop. The agent supplies creative judgment. The tokenizer proposes script-to-visual matches. Min and Neu render authored scenes using their own art direction, timing, audio, and captions. Gateway checks the candidate and handles release. SIE records results and surfaces lessons from comparable local runs.

### Parts A, B, and C

| Part | Purpose and completed work |
| --- | --- |
| **A · Written handoffs** | Added the root [agent route](AGENTS.md), director guide, production playbook, browser-researched craft references, critique guide, and SIE learning guide, with handoffs through both engine skills. The instructions cover directing, camera and edit choices, sound, custom art, short-film critique, the lessons audit, and evidence-based improvement. The user’s 1% goal is a comparison target for compatible evidence. Video 20 exercised the route in characterless Neu. |
| **B · Technical workflow** | Expanded tokenizer mappings and state-aware asset recommendations. Added explicit word cues, audio provenance, pinned inputs and isolated retries, profiling, full-frame and audio checks, release-target and receipt recovery, and stronger comparison and ledger handling. The [Part B record](PART_B.md) includes test results and the fixed Neu last-frame truncation. |
| **C · Visual library** | Expanded [the visual library](shared/VISUAL_LIBRARY.md) equally across both engines. Each gained two connectors/transfers, two motion/cut/transition treatments, and six widgets/props. Existing props and headers received graphics and hierarchy refinements. The two Ticket A17 showcases and browser proofs exercise the shared actions with distinct UI treatments. |

Benchmark integration and further benchmark improvements were deferred. [The Codex work log](codex.md) has the implementation and verification details.

### Production follow-through

- **Video 20 · The Fake Emperor Who Printed Money.** The user liked the blue letter entrance, staged flowchart, and transfer of the banknote to the merchant. The revisions kept those cues, filled more of the phone frame, and sharpened Neu’s widget styling with bolder outlines, hard offsets, and flat color bands. The [latest styling candidate](neubrutalism-engine/emperor-norton-money/renders/gateway/render-7cks3n9b/critique.md) passed technical refining. The existing release is still the delivered file.
- **Video 19 · The Great 1961 Rose Bowl Hack.** The [Neu revision](neubrutalism-engine/rose-bowl-hack-neu-v2/renders/gateway/render-q_ortncw/critique.md) kept the original broadcast hook and stadium payoff, used the expanded library for a clearer blueprint handoff and reveal, and improved label contrast and audio margins. The candidate passed technical refining. The original video and cover are still the delivered files.
- **Video 12 · The Million Dollar Homepage.** Codex rebuilt it from the spoken script in a separate Min project. The user flagged that the first rebuild’s paper-like background and widgets had lost the approved dashboard style. Using the original as a style reference, Codex restored cool layered depth, softly elevated white cards, fine dividers, and selective mint and blue. The fresh storyboard, motion, and narration carry through. The [restyled candidate](minimalism-engine/million-dollar-homepage-fresh/renders/gateway/render-uurfyx88/critique.md) passed technical refining with zero quality findings. The original is still the delivered file.
- **Style is an engine identity.** The [production playbook](shared/PRODUCTION_PLAYBOOK.md), [Gateway critique](gateway/review/CRITIQUE.md), and [lessons diary](gateway/lessons.md) now call for an approved style reference and phone-size inspection of backgrounds, widgets, and captions in the hook, explanation, and payoff. Min uses soft surfaces and quiet depth. Neu uses bold ink, hard offsets, and flat color bands.

---

## 5. Next Up / Backlog

**Normal Part B implemented (2026-11-30).** SIE now captures exact-candidate reviewer labels, preserves the pinned tokenizer output for beat and prop feedback, and provides candidate checks and pre-direction watchlist priorities. It routes reviewed issues to dictionary, tokenizer, library, engine, and floor follow-up, and can store exact reviewed same-story 1% comparisons. One local classifier can be staged and rolled back after a held-out comparison with rules. The existing workspace ledger is in rules mode with no model-eligible reviews recorded. Feedback forms are ready for the retained Videos 10, 19, and 20. Their pending playback status stays in the existing review packets. The next production task is to collect explicit reviewed outcomes across distinct stories. See the [SIE workflow](gateway/quality/README.md#reviewer-feedback-and-local-guidance).

**Normal Part A implemented (2026-11-30).** The current workspace is the Normal baseline. Use the [runner](pipeline/README.md) for reusable narration, timed tokenizer leads, batched previews, resumable builds, and exact-candidate review packets. The [quality floor](boundary.md) is advisory and has a reviewed upgrade process. Selective dictionary growth and visual promotion are documented, with the Video 10 ticket phrase and repeat-count matrix as working examples. The [SIE source analysis](gateway/quality/analysis.md) inventories 25 projects. Retired 44 authored files from 22 projects and preserved the Video 19 v2, Video 20, and Antigravity Video 10 projects, candidate media, evidence, and deliveries. Rotation occurs after the fourth distinct non-draft build passes technical refining. Next is Part B, the SIE upgrade and local model design.

**SIE design proposal (2026-11-30).** Normal can include one local model to prioritize evidence-backed quality findings and agent checks. Each generation contributes evidence; reviewed outcomes supply labels, retries stay grouped by story, and model updates must beat the existing rules on held-out stories. Keep existing SIE functions. The model does not recommend edits, write dictionary or library entries, change the quality floor, or decide Gateway release. The detailed SIE design remains open.

**Normal scope clarified (2026-11-30).** Include the three-project code rotation, selective dictionary growth from scripts, promotion of proven reusable visuals, script-based suggestions limited to props already in the selected engine library, and boundary.md with evidence-based floor upgrades. Proposed timing for deletion is after the fourth video has a verified release receipt. Keep floor upgrades reviewed during calibration. Design SIE upgrades separately; current SIE records and compares results, surfaces recurring findings, and can trial a pre-authored panel adjustment.

**Proposed scope (2026-11-30).** Normal starts with a resumable runner, input-based narration and timing reuse, and a compact exact-candidate Gateway packet. Follow with production evidence capture, validated tokenizer and library improvements, report-only quality calibration, and receipt-verified three-release source retention after a dry run. The ML track reserves sequence planning, choreography recommendations, routine scene assembly from a plan, and learned ranking validated on held-out stories. The agent retains creative decisions in both tracks.

**Context restored (2026-11-30).** Read the project diary and Codex work log and recovered the closing exchange from the previous local Codex chat. The next proposed implementation step is the resumable Normal runner. This turn restored context only. The folder split and ML work remain proposals.

### Latest handoff · Normal production and ML experiment (2026-11-30)

The user proposed two sibling folders inside the current workspace. `faceless short engine normal` would contain the existing Min and Neu production stack plus deterministic workflow upgrades. `faceless shorts ML` would start from that Normal baseline and experiment with a sequence planner, a choreography-first recommender, and a local learning model. **This is a plan. Neither folder has been created.** Existing production continues through the current workspace layout.

**Normal first.** Keep agent-directed shots, both UI styles, and the exact-candidate Gateway review. First add a resumable runner for timing, previews, encoding, and diagnostics, plus a compact review handoff and input-based reuse of narration and timings. Then add three-release working-source retention after receipt recovery is verified, checked dictionary additions, and tested library promotion. Collect small decision records during normal production. Trial a boundary and benchmark report before deciding whether to enforce or automatically raise the floor. Screenshot intake remains a separate proposed feature under the previously agreed consent rules.

**ML is optional.** Use the existing delivered collection and future Normal videos as a starting corpus. Label script beats and time ranges, edit choices, alternatives and overrides where recorded, and reviewed outcomes. Existing MP4s are visual examples. They cannot tell us how an unrendered alternative would have worked. Keep test stories apart from training. Use the measured Normal workflow as the baseline and retain ML only if it improves guidance or reduces credit cost per approved short while preserving clarity, variety, and creative control.

Read the [account handoff](context_for_acc2.md) for the current starting point and the [Codex work log](codex.md) for the proposed division of work.

- **Video #10 Fresh Minimalism Candidate Ready for Playback Review (`2026-11-29`):**
  - Rebuilt Video #10 (*300 Free Meals on One Plane Ticket*) **100% from scratch** in `minimalism-engine/free-lounge-meals-300-fresh/` (reusing only `script.json`, `data/narration.wav`, and `data/words.json`).
  - Uses the new Part C Minimalism library (`routedEvidenceChain`, `trackedArtifactTransfer`, `evidenceShutter`, `annotatedMacroPlate`, `evidenceComparison`, `changingEvidenceLedger`, `focusedEventTimeline`, `ticketPassKit`, `merchantTerminal`, `paymentArtifact`, `venueStageKit`, `vehicleSilhouette`, `foley: true`, `qualityCues`) plus original `drawGourmetBuffetPlate` (cloche lift) and `drawYearRepeatMatrix` (300-cell annual grid).
  - Candidate `minimalism-engine/free-lounge-meals-300-fresh/renders/gateway/render-soqx6j61/candidate.mp4` (`1080×1920`, `30 fps`, `33.35 s`, `7.85 MB`, `-14.1 LUFS`) passed technical refining (`REFINING PASS`). Marked `pending` in `review.json` / `critique.md` awaiting human playback with sound before `gateway/review/check.py release`; original `YT-videos/10-300-free-meals-on-one-plane-ticket.mp4` preserved untouched.
- **Open production review.** The revised Video 12, 19, and 20 candidates await full playback with sound before any replacement in `YT-videos/`. Each candidate has its own Gateway evidence and critique.
- **Deferred evaluation.** Benchmark integration and further benchmark improvements, Lemo-Opuscar reading-time checks, and parallel capture remain outside the completed A–C work. Any prior quality rollout needs evidence against the current build fingerprint.
- **Minimalism Engine Rebuilt to Stitch `Swiss Editorial Analytics` Spec (`2026-11-27`):**
  - Inspected Stitch project `5528758561103384884` (`Swiss Editorial Analytics — Design System`, `Bento Widget Showcase`, `Mobile 9:16 Widget Cards`, `8-Group Color Palette Showcase`).
  - Replaced `minimalism-engine` brutalist-leaning defaults with Stitch's true Minimalist SaaS / Swiss Editorial rules: `1px` hairline borders (`PAL.border`), whisper-soft ambient shadows, `18px` card radii, generous padding, soft semantic `tint`/`roseBg` micro-pills, and dark floating tooltip popovers (`PAL.tooltipBg`).
  - Embedded all **8 rich, understated Stitch color groups** into `minimalism-engine/core/draw.js`: `coolAlabaster`, `warmIvoryForest`, `porcelainGold`, `mistNavyTeal`, `sandstoneTerracotta`, `pearlSage`, `obsidianEmerald`, `midnightIceBlue` (plus `swissPaper` legacy default).
  - Embedded all **5 Stitch Minimalism widgets** + helpers into `minimalism-engine/core/motion_graphics.js`: `arcGaugeCard`, `lineChartCard`, `hatchedBarCard` (3-step tonal ramp + `-45deg` diagonal stripe hatch), `heatmapCard` (4-step tonal matrix + pill pins), `activityFeedCard`, `trendPill`, `actionCornerIcon`, and updated `captions.js` to use Stitch tooltip colors (zero neon).
  - Verified with `review/check_widgets.py` (all 9 projects + Stitch widget/palette proofs in `assets/widget-review/`) and `minimalism-engine/scripts/test_engine.py`.
- **Dual-Engine Benchmark Upgrades Implemented (`2026-11-27`):**
  - Researched via browser and coded **8 curated 3-color Minimalism palette groups** (`electricLime`, `forestTerracotta`, `porcelainCobalt`, `navyVermilion`, `stoneAmber`, `swissCrimson`, `obsidianEmerald`, `slateAmberCyan` — 6 light + 2 dark, plus `swissPaper` default) into `minimalism-engine/core/draw.js` (`setPalette`, `resetPalette`, `PALETTE_GROUPS`) and `engine.js`.
  - Implemented all **6 benchmark improvements** across BOTH `minimalism-engine` and `neubrutalism-engine` (with shared deterministic utilities `hexToRgb`, `lerpColor`, `rgba`, `cubicPoint`, `drawAmbientDepth` in `shared/stage-details.js`):
    1. Multi-layer Z-stacking (`dimBackgroundLayer`, Z-tilt, `cornerPillBadge`).
    2. Animated `bezierConnector` with chaos→resolved color state interpolation + pulse dots.
    3. Living widget interiors (`checklistGrid`, `miniTelemetry`, `nodeGraph`) styled natively per engine.
    4. Reel-2 highlighter pill + thick underline headline mode (`kineticHeadline` & `kineticSlam`).
    5. Continuous deterministic ambient background motion (`drawAmbientDepth` light & dark modes).
    6. Active-word karaoke subtitles in both `captions.js` modules (`karaoke` & `frostedKaraoke`).
  - Verified with `minimalism-engine/scripts/test_engine.py`, `neubrutalism-engine/scripts/test_engine.py`, and extended `review/check_widgets.py` (9 projects + widget/map determinism + BOM checks + visual inspection of proofs in `assets/widget-review/`).
- **Benchmark System Established (`2026-11-27`):**
  - Inspected all 3 Instagram benchmark reels (`DgOyoNaTD5i`, `DgKviz4SnJh`, `Ddki65XCewg`) focusing strictly on characterless motion graphics, UI widgets, Z-depth, and backgrounds.
  - Clarified Reel 1 scope: keep our own **Neubrutalism UI widgets**; learn **only** Reel 1's ambient background depth, beat-by-beat sequencing, semantic contrast, and smooth flow.
  - Planned **7–8 curated 3-color Minimalism palette groups** (matching Reel 2's spacing, layout, and motion discipline) to be curated/coded into `minimalism-engine` next.
  - Created `BENCHMARK/BENCHMARK_ANALYSIS.md` (detailed visual breakdown + gap analysis + Phase 1–3 upgrade roadmap for Antigravity & Codex) and `BENCHMARK/BENCHMARK_TRACKER.md`.
  - Labeled **Video #08** (*Faking a Traffic Jam With 99 Phones*, Neubrutalism) as **Step Toward Benchmark**.
- **Script Tokenizer Built & Local n8n Started (`2026-11-27`):**
  - Built `tokenizer/` (`tokenize.py`, `library_registry.json`, `usage_history.json`, `README.md`) seeded with Lucide's 15 visual categories + all Minimalism/Neubrutalism engine widgets & entities. Classifies beats into `LIBRARY`, `LIBRARY [COOLDOWN]`, and `ONLINE / NEW`, extracts quantitative metrics & `(Subject + Action)` pairs, and supports `--promote` and `--record` expansion alongside Antigravity semantic co-tokenization.
  - Diagnosed and started local `n8n` (`v2.49.8` at `http://127.0.0.1:5678` via `G:\shourya\n8n\docker-compose.yml`); updated `G:\shourya\n8n\start-n8n.bat` to auto-launch Docker Desktop before `docker compose up -d`. Verified sign-in gate in browser and retrieved `n8n-skills` MCP configuration (`N8N_MCP_URL` = `http://127.0.0.1:5678/mcp-server/http` once **Instance-level MCP** is enabled after sign-in).
  - Updated automation target: **Gemini Spark** (research + script) → **n8n** → **Antigravity + `tokenizer/`** → **Video Render** → **HITL** → **YouTube Upload**.
- **Video #13 Complete & Video #12 Promoted (`2026-11-27`):**
  - Promoted **Video #12** (*The Million Dollar Homepage*) to **Step Toward Benchmark** under `MINIMALISM` in `BENCHMARK/BENCHMARK_TRACKER.md`.
  - Embedded Stitch `5528758561103384884` Neubrutalism 8-palette system & widgets (`stackedBannerList`, `actionBannerStrip`, `microTagPill`) into `neubrutalism-engine`.
  - Generated **Video #13** (*The Cap'n Crunch Phone Hack*) in 100% characterless Neubrutalism (`classicArcade` + `midnightArcade`, `-14.1 LUFS`).
- **n8n Workflow + YouTube OAuth2 Connected (`2026-11-27`):**
  - Built `n8n/faceless-shorts-pipeline.json` (Webhook `POST /faceless-shorts/publish` → Validation → `Read Rendered MP4` → `HITL Approval Gate` Wait webhook → `Upload YouTube Short` with 3× retry & 400/500/502 error branches) and imported into local `n8n` via `n8n import:workflow --activeState=false` (kept inactive).
  - Verified local owner reset CLI (`docker exec n8n n8n user-management:reset` + `docker restart n8n`).
  - **OAuth2 & `localhost` Fix:** Windows Docker Desktop reset connections to `http://localhost:5678` (IPv6 `::1` stall) while `127.0.0.1:5678` worked, causing an OAuth callback/session mismatch (`Error fetching options from YouTube`). Updated `G:\shourya\n8n\docker-compose.yml` (`N8N_HOST=127.0.0.1`, `WEBHOOK_URL=http://127.0.0.1:5678/`, `N8N_EDITOR_BASE_URL=http://127.0.0.1:5678/`) and recreated the `n8n` container so n8n's OAuth Redirect URL matches `http://127.0.0.1:5678/rest/oauth2-credential/callback`.
  - **Google Cloud Setup & Channel Verification:** Created project `n8n-yt-shorts-crls`, enabled `YouTube Data API v3`, added test user + authorized redirect URI `http://127.0.0.1:5678/rest/oauth2-credential/callback`. Checked OAuth token: still timestamped `15:07 UTC` and bound to personal profile `Rajditya Patel` (`UCFsorPt3jtXWoQmQwMsTlVg`). Since Google reported "already has access", the existing OAuth authorization needs permissions revoked at `https://myaccount.google.com/connections` or a new credential entry created in n8n to force issuance of a brand account token.
- **Full Automation Architecture Designed:** Outlined end-to-end zero-touch pipeline where n8n triggers Spark/Antigravity script rendering on schedule or queue, sends a rich review email with video/thumbnail/captions to Gmail, and only requires a 1-click human review.
- **Weekly Batch Architecture Approved (Decoupled Spark + Antigravity Automation):**
  - **Spark Batch:** Spark deep-researches 7 stories once a week and saves them into `queue/weekly_batch.json` (hooks, scripts, captions, and suggested visual beats).
  - **Prompt for Spark Formulated:** Master prompt designed analyzing Videos #13, #14, and #15 (75–95 words, 6 lines, 0-2s hook, seamless grammatical loop connector).
  - **n8n Workflow Updated:** Replaced legacy workflow with `Faceless Shorts — Weekly Queue + Gmail Review + YouTube Upload` in `n8n/faceless-shorts-pipeline.json` and updated in n8n database ID `69FInImPdwPa4wi0`. Added `Send Review Email` (Gmail node) attaching MP4 & thumbnail, showing metadata, and embedding `$execution.resumeUrl` as an "Approve & Upload to YouTube" action button.
  - **Gmail OAuth Setup Documented:** Detailed step-by-step guide for enabling Gmail API in existing Google Cloud project `n8n-yt-shorts-crls` (or separate project), creating Web App OAuth credentials with redirect URI `http://127.0.0.1:5678/rest/oauth2-credential/callback`, and adding review email as Test User.
  - **Directory Structure Cleaned & Consolidated (`2026-11-28`):**
  - Grouped legacy engines into `og-engines/` (`ai-video-editor`, `faceless-shorts`).
  - Updated `VOICE_PY` and `WORDS_PY` in both active engine `render.py` scripts to point to `og-engines/faceless-shorts/scripts/`.
  - Grouped orchestration files into `pipeline/` (`n8n`, `queue`).
  - Grouped QA, review, and blunders into `gateway/` (`refining-tests`, `review`, `lessons.md`).
  - Validated test suites: both `minimalism-engine/scripts/test_engine.py` and `neubrutalism-engine/scripts/test_engine.py` passed 100%.
- **Blunder #01 & `lessons.md` Established (`2026-11-28`):**
  - Analyzed Video #17 (*Outsmarting Press Your Luck*): rejected due to visual monotony (repetitive 440px `statCard`s centered with dead space, no cinematography, 0 camera motion).
  - Documented why `refining-tests` missed it (checked loudness, word alignment, and safe-zones, but lacked spatial/diversity enforcement).
  - Created [lessons.md](file:///c:/Users/inatel/Documents/GitHub/faceless-shorts-skill/lessons.md) with 4 hard rules: No Consecutive Duplicate Layouts, Minimum 3 Distinct Visual Paradigms, Full Canvas Fill (800–936px or bento), and Mandatory Dynamic Camera (Ken Burns/punch-in).
- **YT-videos Volume Mounted into Docker (`2026-11-28`):**
  - Updated `G:\shourya\n8n\docker-compose.yml` to mount `c:/Users/inatel/Documents/GitHub/faceless-shorts-skill/YT-videos:/videos:ro`.
  - Recreated n8n container and verified all videos (`00` through `15`) are readable inside container at `/videos/*.mp4` and `/videos/*-cover.jpg`.
- **Queue Directory Created:**
  - Initialized `queue/` folder to hold `list.json` from Spark.
- **Gmail Credential Connected:** User successfully completed OAuth authorization in n8n UI (`Account connected`). Prompted user to click the top-right `Save` button inside the credential modal and save the workflow.
  - **Fresh Google Cloud Project for Review Email:** Provided full end-to-end setup instructions (New Project -> Enable Gmail API -> External Consent Screen -> Web Application Credentials -> n8n connection) for creating a dedicated OAuth client on a separate Google account.
  - **Antigravity Automation (Sidebar Cron):** Runs on a schedule (e.g. daily at 10 AM), consumes the next unrendered item from the batch, renders the MP4 + cover JPEG, and fires the n8n webhook.
  - **n8n Lean Pipeline:** Receives metadata + video file, sends the rich Gmail preview (video attachment, thumbnail, captions, approve button), and uploads to YouTube Shorts upon approval. No API keys or billable third-party LLM endpoints needed inside n8n.
- **Cost & API Key Analysis:** Evaluated billing implications. Google AI Studio provides a free tier for Gemini models (15 RPM / 1,500 RPD free), Kokoro/Whisper/Playwright rendering is 100% free offline compute on local GPU/CPU, and Antigravity can operate as the orchestrator in-chat or via free local CLI/scripts without recurring API costs.
- **HITL Delivery Design:** Selected **Gmail** as the review channel. n8n will send an email with the cover thumbnail embedded/attached, video title, tags, description, short video MP4 attachment (or local preview link), and an "Approve & Upload to YouTube" action button that resumes the wait gate.
- **Earlier production checkpoint.** Videos #16, #17, and #18 had rendered when #19 and #20 were still pending. The production follow-through above records the later #19 and #20 deliveries and their revised candidates.
- **Video #18 Complete (Minimalism Engine) & Pipeline Retested (`2026-11-28`):**
  - **Story:** *The Retirees' $26M Lottery Loophole* (2003–2012, Jerry & Marge Selbee Winfall rolldown).
  - **Files:** `YT-videos/18-the-26m-lottery-loophole.mp4` (1080x1920, 30fps, 40.03s, 7.62 MB), `YT-videos/18-the-26m-lottery-loophole-cover.jpg`.
  - **Minimalism Custom Entities:** `winfallModelCard` (Winfall $5M rolldown multiplier table + mathematical profit margin calculation), `lotteryAuditLedger` (State of Michigan Auditor General report with legal clearance stamp).
  - **Queue Automation Verified:** `queue/list.json` updated with Video #18 and marked `"status": "done"`. Triggered webhook at `http://127.0.0.1:5678/webhook/faceless-shorts/publish`.
- **Video #17 Complete (Minimalism Engine) & Pipeline Retested (`2026-11-28`):**
  - **Story:** *Outsmarting Press Your Luck* (1984, Michael Larson VCR loophole).
  - **Files:** `YT-videos/17-outsmarting-press-your-luck.mp4` (1080x1920, 30fps, 36.80s, 7.26 MB), `YT-videos/17-outsmarting-press-your-luck-cover.jpg`.
  - **Minimalism Custom Entities:** `pressYourLuckBoard` (18-square flashing big board + loop telemetry), `vcrAnalyzer` (VHS tape timecode analyzer + safe hit markers).
  - **Queue Automation Verified:** `queue/list.json` updated with Video #17 and marked `"status": "done"`. Triggered webhook at `http://127.0.0.1:5678/webhook/faceless-shorts/publish`.
- **Video #16 Complete & End-to-End Automation Pipeline Tested (`2026-11-28`):**
  - **Story:** *The 60-Second Secession War* (1982, Key West Conch Republic secession).
  - **Files:** `YT-videos/16-the-60-second-secession-war.mp4` (1080x1920, 30fps, 34.22s, 8.14 MB), `YT-videos/16-the-60-second-secession-war-cover.jpg`.
  - **Neubrutalism Custom Entities:** `conchFlag`, `highwayRoadblock`, `staleBreadWeapon`, `aidCheck`.
  - **n8n Container Hardening:** Configured `N8N_RESTRICT_FILE_ACCESS_TO=/videos;~/.n8n-files` in `G:\shourya\n8n\docker-compose.yml` to grant n8n's `ReadWriteFile` nodes access to read mounted `/videos/*.mp4` and `/videos/*-cover.jpg`. Activated workflow `69FInImPdwPa4wi0`.
  - **Queue Automation Verified:** `queue/list.json` updated with story metadata and marked `"status": "done"`. Triggered webhook at `http://127.0.0.1:5678/webhook/faceless-shorts/publish`.
- **Account 2 Handoff & HITL Plan (`2026-11-27`):**
  - Created [context_for_acc2.md](file:///c:/Users/inatel/Documents/GitHub/faceless-shorts-skill/context_for_acc2.md) for seamless continuity when switching Antigravity accounts after weekly quota exhaustion.
  - Clarified pipeline integration (Spark/Antigravity trigger via HTTP POST, and HITL notification architecture via Telegram/Discord).
- Mount `YT-videos/` into `G:\shourya\n8n\docker-compose.yml` and activate the n8n workflow when ready to run end-to-end Shorts uploads.

### Week 2 · Video 02 (2026-11-30)

Built the Winston carrier pigeon short with the Minimalism engine as delivery #22. Corrected the distance to about 50 miles and the finish to 02:06:57 including copying. The fresh candidate is `minimalism-engine/winston-pigeon/renders/gateway/render-xfiyq3fa/candidate.mp4`. Technical refining and sampled visual review passed. Next is full playback with sound, Gateway review, the lessons audit, and release to `YT-videos/22-the-carrier-pigeon-faster-than-broadband.mp4`.

### Manual upload shortlist (2026-11-30)

The user selected Videos 6, 8, 10 (Antigravity remake), 14, 15, 19, 20 (latest Neubrutalism remake), and 21 for manual upload. They requested replacements for the Video 10 and Video 20 MP4s in `YT-videos/`. The exact remakes pass technical refining and match their respective manifests. Both Gateway playback attestations are still pending, so the older deliveries are still in place.

| Video | Exact remake awaiting playback with sound |
| --- | --- |
| 10 | [Antigravity Minimalism remake](minimalism-engine/free-lounge-meals-300-fresh/renders/gateway/render-soqx6j61/candidate.mp4) |
| 20 | [Neubrutalism styling remake](neubrutalism-engine/emperor-norton-money/renders/gateway/render-7cks3n9b/candidate.mp4) |

After playback is confirmed for each candidate, complete its Gateway review and lessons audit, release the exact bytes to the existing delivery filename, and verify the new receipt and destination hash. The user handles uploads.

### Manual delivery update (2026-11-30)

At the user’s explicit direction, replaced the Video 10 and 20 MP4s in `YT-videos/` with the exact Antigravity and Neubrutalism remakes and added Video 22, the Winston pigeon short. All three destination hashes match their refining manifests. Prior deliveries for 10 and 20 were preserved under their respective project production folders. This was a manual placement of technically verified candidates. Gateway approval is still pending for all three. Uploads are handled by the user.

## ECHO handoff (2026-11-30)

**Resume here in the next chat.** ECHO is the only new persona in scope. Existing Minimalism and Neubrutalism uploads continue as their own production lane. NEO and CIPHER are deferred. CIPHER may later use Min and the screenshot feature. Antigravity hit its weekly limit, so the user expects to work primarily in Codex for now. Their other coding agent is Gemini Hydrogen, per the user.

### Content and production constraints

- HUMAN_ALGORITHMM is the live faceless brand on Instagram and YouTube. ECHO is a controlled, confrontational, second-person AI narrator explaining psychology through relationships. The user has published roughly 40 videos overall and approves scripts and final cuts. Zero budget and local/free tooling preferred.
- The 20-part evolution series is closed. Roughly 70% hook retention did not translate to good completion or comments. Standalones are psychology only, preferably dating or relationships, with no day numbers. The reported baseline was about 120 views. Idealization-Devaluation Cycle and Zeigarnik Effect reached roughly 200+ with the curiosity hook. The old intro card and spoken self-introduction were removed after a drop-off. Keep them out.
- Locked ECHO flow: second-person curiosity hook, one short bridge, “It’s called …”, accurate named mechanism, “So here’s the mirror…”, 1–2 second Mirror Card, spoken mirror line. Keep accepted topics separate from parked or rejected topics, and avoid repeats such as Negativity Bias. Existing ready scripts include Anchoring Bias and Self-Serving Bias. Preserve locked lines verbatim in production.
- ECHO’s separate thumbnail system remains photoreal macro with one object, two thin white callouts with dots, small palette-matched ECHO wordmark, hidden micro-text ECHO, and “BEHAVIORAL SPECIMEN / [NAME] DETECTED”. Cover is 9:16. The hook background has a separate 16:9 version when used. Video has a true 16:9 active picture inside portrait 9:16 with black bars. Captions use a global readable color strategy. Keywords go in a single bracketed, comma-separated list, ordered by search intent.
- Current ECHO TTS reference is ElevenLabs Nishi, stability 65–75, similarity 75–85, no style exaggeration, speed around 0.9. Plain narration with ellipses for pauses, CAPS for emphasis, and em dashes for breath. VoiceStudio was a local side quest. The user was considering the OmniVoice-only download for cloning and TTS, with a manual reference transcript when skipping speech-to-text. No finished model download or generated speech was verified.

### What the engine should actually produce

The user clarified that the reference video was authored in Three.js. The art direction is for a programmatically rendered edit with reusable widgets, layered UI, camera movement, motion graphics, connectors, cuts, transitions, and captions. ImageGen was used for visual reference stills. The ECHO engine is to be built around the chosen typography and widgets, with the shared tokenizer, planner, Gateway and SIE adjusted for the new engine. Implementation is pending. Do not mistake the earlier photographic storyboard for the in-video UI direction.

- **Motion captions first.** Add an optional authored text-only beat inside the video on a blank ink or paper field. Reveal on verified spoken cues, emphasize one word with a hard mask, inverse strip, restrained scale or color, and leave a reading hold. Preserve the wording and stable line positions. Avoid duplicate ordinary captions in that beat. Use for the hook, reveal, and Mirror sequence when the words carry the beat. Keep ordinary captions for widget scenes. The user wants this feature in the engines, with ECHO the first priority.
- **SS next.** The agent searches and captures an excerpt in its own browser mode, then the video engine uses the approved local screenshot as a shot asset. Capture the source URL, date, intended crop and purpose for review. Use for specific public evidence such as a quote, chart or interface. Keep source capture and story authoring agent-directed. This feature is still a concept.

### Latest design decision and Stitch handoff

The user settled on a minimal hybrid: Swiss editorial layout and quiet geometry, strong Brutalist typography, and a mixture of minimal and hard-edged widgets. Keep pressure concentrated in hooks, reveals and the Mirror line. Evidence widgets prioritize readability. The user asked for a long, detailed Stitch prompt and received one in this chat. No Stitch output has been reviewed and no ECHO engine code has been written.

- Inputs for Stitch were three attached screenshots. The first shows Swiss/minimal editorial grids and whitespace. The second shows Brutalist poster typography with compressed heavy type. The third shows the prior Stitch widget/palette sheets for Min and Neu and establishes the output format, one organized reusable component catalogue.
- The proposed sheet is “ECHO / VIDEO WIDGET SYSTEM”. It uses a 12-column grid, clear alignment, purposeful asymmetry, square or tiny corners, thin rules, matte surfaces, limited hard offsets, and generous spacing. Use Archivo Black or Barlow Condensed Black for display and Inter or Instrument Sans for reading. Preserve readable mobile-safe type, no neon bloom, glass blur, SaaS dashboard chrome, or decorative UI clutter.
- Main palette proposal is Ink & Signal: #111110 ink, #1D1D1A charcoal, #F1EFE8 paper, #F5F2E9 ivory, #161614 light-mode ink, #A7A39B / #5E5B54 secondary text, #4A4842 / #C7C2B7 rules, #F0784A dark-mode signal orange and #A63E24 light-mode burnt orange. One muted-blue alternate strip is exploration only. Use explicit text or shape for states as well as color. The orange-based Stitch direction supersedes the earlier glossy cyan ImageGen experiment as the latest design proposal.
- Ten Stage/Three.js components requested: typographic hook, one-line bridge, phenomenon reveal, fixed message, first-impression inputs, interpretation widgets, routed connector, assumption swap, motion caption plus ordinary subtitle, and Mirror Card. Show typography and palette tokens, before/after states, a 3-frame type reveal and a 3-frame connector draw. Finish with assembled hook, mechanism and mirror examples letterboxed in portrait frames. Simple masks, strokes, panels, and typography must be easy to code.
- Example mechanism: “They seemed distant” / “They seemed warm” influence the reading of the unchanged “Hey, free later?” message. Possible interpretations are “They’re brushing me off” / “They want to see me.” Keep the message the strongest evidence. Save “Anchoring Bias” for the reveal. The Stitch prompt uses the locked mirror example “You didn’t compare them. You compared a random number.” The earlier ImageGen concept used placeholder wording and an active frame taller than 16:9. Those details are not production decisions.

**Next step:** put the detailed prompt into Stitch with the three references, then review the output together before treating it as the engine specification. Judge the hook, fixed-message mechanism and Mirror Card first, then choose reusable widgets and their animation states. Keep the episode sequence and voice intact. Confirm the design before building ECHO or integrating the two proposed engine features.

### Stitch review checkpoint (2026-11-30)

Restored the ECHO handoff from both logs. The user shared Stitch project 5528758561103384884, also cited in the older Min and Neu diary entries. The project screens were inaccessible in this session. Next up is reviewing the generated typography from a screenshot or export, starting with the hook, mechanism reveal, and Mirror Card, before building ECHO.

### ECHO Stitch exports reviewed (2026-11-30)

Read both supplied HTML sheets. Ink & Signal defines display typography, fixed evidence, causal routing, and the Mirror Card. Confirmation Loop adds selective recall, attention weighting, elapsed-time escalation, and interpretation tags. Next up is agreeing on the first build slice: cue-driven typography and a mechanism scene anchored by fixed evidence. The percentages and draft copy in the second sheet are design examples. No ECHO implementation started.

### ECHO implementation roadmap (2026-11-30)

Reviewed the third Stitch sheet, Sunk Cost Trap, and wrote the phased [ECHO implementation roadmap](ECHO_ENGINE_ROADMAP.md) for Hydrogen on High. It covers the Three.js stage, phone and brain props, all three sheets, Normal runner, tokenizer, Gateway, SIE, screenshots and the first reviewed release. Next up is Phase 0, reference and baseline verification, when implementation starts.


---

### Entry #21 — *The Pudding Guy Who Flew Free Forever* (`pudding-guy`, 2026-11-30)
- **Files:** `YT-videos/21-the-pudding-guy-who-flew-free-forever.mp4`
- **Project Folder:** `neubrutalism-engine/pudding-guy/` (`index.html`, `script.json`, `story.js`, `production/`)
- **Specs:** 1080×1920, 30 fps, 38.20 s, `-14.0 LUFS` / `-1.0 dBTP`, 6 shots, 36 karaoke captions.
- **Style & Upgrades Used:** Upgraded `neubrutalism-engine` (`shared/city.js` boulevard, `shared/characters.js` `kai` & `mira` with `hold()` cup, `routedEvidenceChain`, `trackedArtifactTransfer`, `statefulDeviceScreen`, `merchantTerminal`, `shippingManifest`, `broadcastScoreboard`, `incidentStatusBoard`, `ticketPassKit`, `paymentArtifact`, `documentStampKit`) + bespoke cel-shaded pudding cup, crates, and scissors. Passed `gateway/review/check.py` review, `lessons-audit.json`, and `release` (`sha256: 17622f080ef22b1bd5936587c0711d5393314638b93217d586734900ea8720b5`).

### ECHO Brutalist Engine Rollout — Phases 0–9 Complete (2026-12-01)
- **Engine (`echo-engine/`):** Built from `ECHO_ENGINE_ROADMAP.md` and Stitch project `5528758561103384884` (Ink & Signal, Confirmation Loop, Halo Effect, Sunk Cost Trap).
  - **Phase 0 (`PHASE_0_BASELINE.md`):** Verified offline Three.js `r170` + local fonts (`Barlow Condensed` 800/900, `Commissioner` 500/600, `Spline Sans Mono` 500) + baseline suites.
  - **Phases 1–2 (`core/`):** `1920×1080` Three.js stage + 2D overlay composited into `1080×1920` with centered 16:9 active picture `[0, 656.25, 1080, 607.5]`, `OP.*` contract, transitive input pinning, imported audio normalization/reuse, typography/motion primitives (`typography.js`, `motion.js`), and `captionOwner: 'motion'` ownership tracking.
  - **Phase 3 (`core/library.js`, `library-showcase/`):** 28 verified ECHO components (`props.js`, `evidence.js`, `sunk_widgets.js`, `screenshot.js`) + `gateway/review/check_library.py` proofs.
  - **Phases 4–6 (`tokenizer/`, `gateway/`, `pipeline/`):** Wired `--engine echo`, `echo-v1` Gateway active-picture profile, and `pipeline.produce` (opted out of Min/Neu source rotation).
  - **Phases 7–8 (Swarm):** Wired `echo` into `gateway/quality/` SIE (`test_echo_sie.py`), `shared/evidence_intake.py` + `annotatedScreenshotPlate` (`test_phase8_ss.py`), and shared `shared/caption_ownership.js` opt-in motion captions for Min & Neu (`shared/test_motion_captions.py`).
  - **Phase 9 (`echo-engine/anchoring-bias/`):** Produced `Anchoring Bias` pilot (`19.50s`, `585` frames, `render-i854v6ta/candidate.mp4`, `sha256: d2f5c76fa80a79d120a45d99f81527d4b01cbfb8ea3e5c4a8b0a4176f1add94d`); `review.json` pending human playback with sound.
- **Final Regression:** All 9 test suites passed (`tokenizer` 10/10, `gateway/refining-tests` 9/9, `gateway.quality` 29/29, `echo` `test_engine.py` 4/4, `test_phase8_ss.py` 4/4, `test_motion_captions.py` 5/5, `minimalism` `test_engine.py`, `neubrutalism` `test_engine.py`, `check_library.py`).

### ECHO integration and movement audit (2026-12-01)

Audited ECHO through the shared Normal, tokenizer, director, Gateway, and SIE path. Added authored shutters and pushes, clipped widget entrances, and distance-based connector routes. Fixed ECHO caption preflight, imported-audio cache verification and input pinning. ECHO now participates in the same evidence-gated, story-owned SIE retry and 1% comparison as Min and Neu. The current brief may use any ECHO story structure. The general and part-specific prompt files are linked from [the production handoff](PRODUCTION_HANDOFF.md), with tests and findings in [the ECHO audit](echo-engine/AUDIT.md).

Next up for the pilot is full playback with sound on `render-nqtlgb3d/candidate.mp4`, SHA-256 `82fd9e1ec7172aa6e14d836cbfedefdf819e870a0c5984ad71e127cf01fc6c1e`. Technical refining and Normal cache reuse passed. Review the interpretation pacing, connector arrival and final hold, then use the exact-candidate Gateway flow if approved.

### ECHO Canvas 2D boundary and Confirmation Loop revision (2026-12-01)

The user specified 2D only and named the Hydrogen Medium Confirmation Loop cut as the ECHO boundary. The object at 9 s was the old 3D brain. Replaced the active ECHO stage and props with Canvas 2D, migrated the existing authored projects and library proof, and added flat composition helpers and exact-candidate Gateway boundary prompts. The [boundary](echo-engine/boundary.md) pins the original MP4 and the failure cases at 4 s, 8–9 s, 14 s and the Mirror.

The revised `confirmation-loop/renders/gateway/render-u1qoo2qr/candidate.mp4` keeps the script and narration. Its SHA-256 is `1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b`. Technical refining, all three cue samples and Normal cache reuse passed. Matched encoded stills and critique are beside the MP4. Next up is playback with sound before release and the user's discussion of a new add-on.


### ECHO stylised captions handoff (2026-12-01)

The user approved the direct-on-Ink caption trial and wants occasional flat typographic beats alongside existing graphics, preserving the word-level rectangle emphasis from Confirmation Loop. Browser references, primitives, palette inversion, edge cases, Gateway/SIE proofs, and later Min/Neu adaptation are in [the caption roadmap](echo-engine/STYLISED_CAPTIONS_ROADMAP.md). SS is implemented for validated local input and rendering. Browser capture remains agent-directed. Next up is Antigravity's ECHO-only fixture and integrated proof. This turn was planning only.

### ECHO stylised captions implemented (2026-12-01)

- **Phase 0 (Control Locked & Inspected):** Preserved the untouched control `echo-engine/confirmation-loop/renders/gateway/render-u1qoo2qr/candidate.mp4` (`sha256: 1455579cf254e42ce2af12e5be4af48c816abb4a54a9e03e8143e6044efb5a3b`) and legacy hooks (`core/typography.js`, `core/composition.js`). Extracted frames `0, 76, 78, 79, 80, 84` (`stylised-captions-fixture/production/phase0-control/`), confirming the frame-79 dark-on-dark `g.` edge contrast defect in legacy `brutalTypographicHook`.
- **Phases 1–2 (`echo-engine/core/stylised_captions.js`, `core/library.js`):** Implemented the opt-in Canvas 2D stylised captions module (`createStylisedCaptions`, `prepareStylisedCaptions`, `drawStylisedCaptions`, `getStylisedTargetBox`, `stylisedQualityCue`, `stylisedMotionText`) with boot-time `wordCue` occurrence/span/contrast validation, glyph-bearing measurement (`actualBoundingBox*`), peak scale/nudge reservation, 4-step fit fallback (`authored split -> readable floor >= 44px -> verified-cue phrase pages -> StylisedCaptionFitError`), clipped dual-draw `word-strike`, `scale-snap`, `strike-and-snap`, single-frame `paper-inversion` (`ink-ivory` / `light-dark`), `asymmetric-stack`, `single-hero`, `staggered-two-thought`, `baseline-nudge`, and `hard-underline`.
- **Phase 3 (Fixture, Integrated Proof & Validation):**
  - Standalone 3.12s fixture `echo-engine/stylised-captions-fixture/` (`render-dntv7sxc/candidate.mp4`, `sha256: d51758227b2184776eec62bc5f44fdf9f5adc9bbab4608091ed352237be4cfb0`, `-13.9 LUFS`, `0` findings, `critique.md` pending playback).
  - Integrated Confirmation Loop proof `echo-engine/confirmation-loop-stylised/` (`render-6_v1cn3a/candidate.mp4`, `sha256: 921bedef5595aeae1fabb05e3815314e411772ce5545b936b5f2bd13377cd887`, `-14.0 LUFS`, `100.0` across `graphics`, `motion` `5/5`, `widgets`, `editing`; `64/64` owned words, `0` findings, `critique.md` pending playback).
  - Added `echo-engine/scripts/test_stylised_captions.py` covering control integrity, repeated/missing cue errors, 4-step fit fallback (including hyphenated/split-contraction & sub-slice word alignment and simultaneous-cue merging), Ink/Paper emphasis & strike-box contrast validation, clipped moving-edge pixel contrast, cross-boundary ownership, late-cue shortening/skipping, `invertBox` padding, and deterministic seek.
- **Phase 4 (ECHO Closeout Docs):** Documented the stable spec and copyable examples (word strike, paper inversion, clean cut back into a widget) in `echo-engine/SKILL.md` and `echo-engine/MOTION.md`. **Next Up:** Human playback with sound on `render-dntv7sxc` and `render-6_v1cn3a`, review two distinct episodes before locking typography defaults, and port shared timing/fit/measurement to Min and Neu when the next phase starts.


### ECHO cross-story repetition audit

IKEA Effect reused the two major explanation compositions and choreography from the recent 2D Confirmation Loop cut. The storyboard authored them explicitly. The older boundary comparison and within-video review checks missed the cross-story repetition. See [Blunder 04](gateway/lessons.md) and the [Antigravity audit and repair prompt](echo-engine/ANTI_REPEAT_AND_LIBRARY_HANDOFF.md). Next up is a story-specific IKEA rebuild, cross-story review evidence, and functional ECHO library parity. This audit changed no code.


---

## Update (2026-12-02): ECHO Sheets 05–09, Endowment Effect (54.03s), & Video Cleanup
- **Stitch Sheets 05–09 Integrated (`echo-engine/`):**
  - Added `echo-engine/core/motion_sheet5_6_7.js` (24 exports: Sheet 05 object motion studies, Sheet 06 connectors/handoffs, Sheet 07 cut/transition archetypes) and `echo-engine/core/captions_proofs_sheet8_9.js` (13 exports: Sheet 08 stylised ECHO captions, Sheet 09 assembled video proofs).
  - Registered all 99 components in `echo-engine/core/library.js` (`ECHO_LIBRARY_COMPONENTS`) and verified via `gateway/review/check_library.py --engine echo` (`28` Minimalism, `27` Neubrutalism, `99` ECHO fixtures).
- **New 54.03s ECHO Episode (`echo-engine/endowment-effect/`):**
  - Topic: The Endowment Effect & Loss Aversion (Kahneman, Knetsch, & Thaler 1990 Cornell Mug Study: `$2.87` WTP vs. `$7.12` WTA).
  - Rendered Gateway candidate `render-h43isa3u` (`54.033s`, `156/156` words owned, `graphics: 100.0`, `widgets: 100.0`, `editing: 100.0`, `-14.0 LUFS`, `cross_story: distinct`).
- **Workspace Video Cleanup (`echo vids/` & `trial vids/`):**
  - `YT-videos/` left untouched.
  - Moved the 2 kept ECHO videos into `echo vids/`: `confirmation-loop--render-u1qoo2qr.mp4` and `endowment-effect--render-h43isa3u.mp4`.
  - Moved the 3 non-YT, non-ECHO renders into `trial vids/`: `minimalism--demo--the-day-gravity-broke.mp4`, `neubrutalism--demo--city-boss-battle--render-c38mkuna.mp4`, and `neubrutalism--library-showcase--render-kavkyrbb.mp4`.
  - Deleted remaining scoped `.mp4` files across `echo-engine/`, `minimalism-engine/`, `neubrutalism-engine/`, `og-engines/`, `BENCHMARK/`, and `useful github repos/`.
- **Handoff:** Use the project Gateway packet directory for review and release. Resolve the retained Endowment Effect MP4 by hash. Confirm full playback with sound and finish the current lessons audit before considering its recorded delivery target.

## Documentation and integration verification · 2026-12-02

Start at the [production handoff](PRODUCTION_HANDOFF.md) and [channel profiles](profiles/README.md). The engine boundaries and benchmark tracker route ECHO to Brutalist, CIPHER to Minimalism, and inhuman_humans to Minimalism or Neubrutalism. The retained ECHO comparison clips are provisional. CIPHER's format and benchmark are pending.

Browser checks passed on Min and Neu demos and ECHO Endowment Effect. The library sweep covered 28 Min, 27 Neu and 99 ECHO fixtures. The retained traces surfaced IKEA Effect S04 and S05 as repeats of Confirmation Loop S04 and S05. Endowment Effect returned no leads against that baseline. The local SIE is operating in rules mode with no active learned model or eligible scope.

The three media roots contain 30 videos. Another 138 vendored video fixtures remain under `useful github repos`. Nine of 60 historical Gateway packets resolved to exact bytes in the three roots. The other 51 have missing media. Three of the nine resolved packets record a legacy delivery target outside the permitted roots. Keep the JSON and stills as historical evidence. Preserve pending review status until playback and release evidence exist.

Cross-story follow-up: the prior-trace loader drops the story hash, so a revision in a different project folder can produce a false repetition lead. Confirm matching story hashes during review. The [work log](codex.md#documentation-and-integration-verification--2026-12-02) records the reproduced Confirmation Loop case.

## Video 25 revival · 2026-12-03

The Maple Syrup Heist was regenerated in its original Neubrutalism project with the same script and narration. One marked barrel now links the route, liquid swap and return. Review candidate `render-20rxftko` passed refining and decode. Full playback and approval are pending. The original YT export still matches its receipt.

Video 25 revision was approved and promoted through Gateway. Old and new candidate and raw MP4s now live in trial vids. Future handoffs follow the same media routing.

Character Engine world direction locked to Brutalist study #1. The first male acting sheet covers four genres and remains exploratory.

Only Brutalist world #1 is locked. Cast style is exploratory, with fit builds by default and body type chosen per character. The first female acting study tests all four genres on white.

Female acting study v2 refines the face and removes the unintended brow notch. The character design remains exploratory.

Female study v2 is locked as a recurring world character. The female lead is open. Tall, lean male study v2 is ready for review.

The tall lean male from acting study v2 is locked as a cast member, with lead status open. A new two-person cast study is available for review.

## Character Engine handoff · 2026-12-03

Resume from [the locked world and cast](character-engine/design/README.md). The approved Brutalist world reference is study #1. All four characters are locked. The copper-bob woman in the teal cardigan from the pair sheet is the female lead. The tall, lean man in the olive overshirt from male acting study v2 is the male lead for now. The female study v2 character and the sandy-haired man from the pair sheet are recurring cast. Names, stories, character production sheets, and the engine implementation are open. The engine will tell original fiction in drama, comedy, suspense/thriller, or dark genres. The user requests candid critique throughout development. Min and Neu kinetic typography is deferred.

## Character Engine still-frame environment draft · 2026-12-05

Four cast pose sheets and two six-panel district environment sheets are in character-engine/design. The exteriors and interiors cover one Brutalist district at rainy dusk. Individual tiles are square reference views. The existing Dry Footprint basement is a separate portrait plate. The new artwork is ready for review.

The first district sheets looked too realistic. Use district-exteriors-02.png and district-interiors-02.png for review. These revise the same 12 locations to a hand-painted 2D look with simplified silhouettes, matte surfaces and flat shadows.
