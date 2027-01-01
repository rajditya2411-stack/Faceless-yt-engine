# Project Blunders, Root Causes & Prevention Rules (`lessons.md`)

> **MANDATORY AGENT INSTRUCTION:**
> 1. Read this file before designing, drafting, or approving ANY video to prevent repeating documented blunders.
> 2. Record a failure and its proof in the production critique and learning note. Propose a shared update when another production could repeat the failure. Follow the [documentation policy](../PRODUCTION_HANDOFF.md#documentation-policy) before editing this register.
> 3. Never delete past lessons.

Apply each lesson through the current engine boundary. Blunder 01 records a Minimalism real-story failure. Its specific camera and layout remedies belong to that visual context. Blunder 02 concerns Minimalism identity. Blunders 03 and 04 concern ECHO's flat visual clarity and cross-story repetition. Gateway asks for timestamped evidence on each generated row. When a specific remedy was scoped to a different engine, cite a checked moment, explain its applicability, and identify the treatment that addresses the shared risk.

---

## Blunder #01: Video #17 (*Outsmarting Press Your Luck*) — "The 3-Widget Slideshow Disaster"

- **Date:** 2026-11-28
- **Video ID / File:** `YT-videos/17-outsmarting-press-your-luck.mp4`
- **Engine Used:** `minimalism-engine/press-your-luck-hack/`
- **Symptom / User Feedback:** *"literally just three widgets? wth is this? why did this happen and how did refining-tests not catch it?"*

---

### 1. What Went Wrong (Visual Breakdown)

1. **Lazy Repetition & "Widget Slop":**
   - S01, S02, S03, S04, S05, and S06 literally placed the same boxy `statCard` or basic entity directly in the center of the canvas (`x: 320, y: 530/540`) with almost identical dimensions (`w: 440, h: 220–490`).
   - S01 and S02 re-used the exact same `pressYourLuckBoard` entity twice with zero camera scale or layout change.
   - S04, S05, and S06 simply stacked generic text boxes (`statCard` with "$110,237", `statCard` with "45 SPINS", `statCard` with "LOOP CLOSED") accompanied by a plain notification toast.
   - Entire video felt like a lifeless Powerpoint dashboard instead of an animated visual story.

2. **Zero Cinematography / Visual Grammar:**
   - Did not use the required **5-Shot Visual Grammar** from `refining-tests/SKILL.md` (Gate 3):
     - No wide establishing shot of CBS Television City stage.
     - No close-up tension framing on Larson's hand sweating on the button.
     - No dynamic macro insert on the red flashing board circuits or CRT monitors.
     - No split-screen comparison of the 5 repeating board loops.
   - Every single shot had `cam: { zoom: 1.0 }` — zero Ken Burns motion, zero panning, zero visual staging.

3. **Narrow 440px Strip on a 1080px Canvas:**
   - The entire action was squeezed into `x: 320, w: 440` (leaving massive 320px empty void bars on the left and right). The 1080x1920 vertical format was completely wasted.

---

### 2. Why Did `refining-tests` Miss This? (The QA Blindspot)

The `refining-tests` skill was originally designed to catch **mechanical/technical errors**, which allowed visual monotony to slip right through:

1. **Automated Scripts Only Checked Technical Numbers:**
   - Did loudness equal `-14 LUFS`? Yes.
   - Did Whisper word timings align? Yes.
   - Did text stay within 9:16 safe zones? Yes.
   - Did code run without crashing? Yes.
   👉 **A video can be 100% technically compliant and still be 100% boring visual slop.**

2. **Gate 3 Was Treated as a "Checkbox" Instead of a Visual Variety Test:**
   - Gate 3 requires inspecting stills, but the script did not enforce a **Spatial & Diversity Metric**:
     - It allowed >2 consecutive shots with identical widget layouts (`statCard` in center).
     - It allowed 6 shots without a single shot-type change (no wide, no macro, no split).

3. **Automation Bypassed Human Visual Verification:**
   - When the agent ran autonomously via automation, it generated the code, ran the render command, checked the exit code `0`, and directly copied the file to `YT-videos/` without analyzing frame layout diversity.

---

### 3. Concrete Rules to Prevent This Forever (New Hard Gates)

To ensure this NEVER happens again, the following rules are now strictly enforced across ALL engines:

#### Rule 1: The "No Consecutive Duplicate Layouts" Rule
- **NEVER** use the same widget layout (`statCard` in center, `trendPill` at bottom) for more than **1 shot** in a row.
- If Shot A is a centered card, Shot B **MUST** be one of:
  - Full-width split compare (`swissSplitCompare`)
  - Macro zoom insert (`cam: { zoom: 1.25 }` or full-screen entity)
  - Multi-node topology / wiring diagram (`nodeGraph` or `checklistGrid`)
  - Animated data timeline or horizontal progression (`swissTickerStrip` + horizontal cards)

#### Rule 2: Minimum 3 Distinct Visual Paradigms Per Short
Every 30–35s video MUST contain at least:
1. **1 Macro/Entity Hero Shot:** A full-bleed bespoke illustration/graphic representing the core story prop (e.g., the actual glowing 18-light game board with real button-press interaction).
2. **1 Technical/Comparison Split:** A side-by-side or multi-track visual (e.g. CBS Engineers vs. Michael Larson, or Random vs. Predictable Loop).
3. **1 Living Dynamic Metric/Grid:** Not a static `statCard`, but a living animated widget (e.g. `hatchedBarCard` animating from 0% to 100%, or `heatmapCard` lighting up in real time).

#### Rule 3: Canvas Fill Rule (No 440px Isolated Islands)
- Mobile 9:16 canvas is `1080px` wide.
- Important visual containers must either:
  - Span `w: 800–936px` centered (with `x: 72–140`), OR
  - Use deliberate multi-column / asymmetrical bento grids (`left: 440px`, `right: 440px`).
  - Never place a single lonely `440px` card in the center with 320px of empty dead space on both sides.

#### Rule 4: Dynamic Camera is Mandatory
- In `story.js`, at least **3 out of 6 shots** MUST have active camera staging:
  - Gentle Ken Burns zoom: `cam: { zoom: 1.08, y: -20 }`
  - Punch-in for punchline/climax: `cam: { zoom: 1.18 }`
  - Pan/slide between two focal points.
- A video with `zoom: 1.0` on all 6 shots will be **rejected automatically**.

---

## Blunder #02: Video #12 (*The Million Dollar Homepage*) — UI identity drift

- **Symptom.** The fresh storyboard used a flat, warm ruled background and custom paper-like boxes. The approved Minimalism reference used a cool layered stage, softly elevated dashboard cards, and restrained semantic accents.
- **Cause.** The storyboard carried forward the motion and story evidence, but its custom widget surfaces and background were chosen without an engine-style comparison.
- **Prevention.** Save the reference used for the chosen engine. Compare the hook, explanation, and payoff at phone size before encoding, then verify the exact render. Cite the stage, a widget surface, and captions in the critique. Follow the [production style guidance](../shared/PRODUCTION_PLAYBOOK.md#establish-the-engines-ui-identity) for both engines.


---

## ECHO Application of Current Lessons (`echo-v1` Profile)

- **Active Picture & Safe Margins:** Keep all flat props, editorial type, and ordinary subtitles clipped inside `[0, 656.25, 1080, 607.5]` with black letterbox bars above and below (`bar_leak_frames: []`).
- **Composition Diversity (from Video 17):** Alternate dominant setups (`editorial`, `split`, `mirror`, `establishing`, `grid`) across shots rather than repeating identical text plates.
- **Identity Lock (from Video 12):** Match Ink & Signal and the Stitch type hierarchy. Apply the [ECHO quality boundary](../echo-engine/boundary.md) to the Canvas 2D composition.

## Blunder #03 ECHO thin explanation and 3D props

- **Symptom.** The Confirmation Loop boundary shows an early empty status area, a difficult-to-recognize 3D brain, a static timeline beside the verdict and a reserved blank payoff panel.
- **Prevention.** For ECHO, review the first readable shot state and a settled state against the boundary. Identify the foreground evidence, supporting layer, and what moves or changes the outcome. Use flat assets and document the exact timestamps in Gateway. For Min or Neu, apply the same visual principle where relevant to the scene.
## Blunder #04 ECHO reused the previous story's scene recipe

- **Evidence.** IKEA Effect `render-awetnuow` at 12.433 s and 16.733 s repeats the staging of the 2D Confirmation Loop `render-u1qoo2qr` at 10.100 s and 14.933 s. The first pair shares a left input with stacked recall and weight widgets on the right. The second shares a push into left evidence rows, a right explanation, and a verdict below. The artwork and words differ.
- **Impact.** The new premise and typography still lead into the previous episode's visual explanation.
- **Prevention.** Direct the actual object and action before choosing components. Compare the toughest adjacent explanation beats against the closest prior same-engine story, including pending candidates. Keep the brand style and intentional callbacks. Restage the main evidence and motion when the overall scene recipe repeats without a story reason. Record matched timestamps and visible differences in the exact critique. See the [engine handoff](../tokenizer/ENGINE_HANDOFF.md), [ECHO skill](../echo-engine/SKILL.md), and [ECHO audit & repair ledger](../echo-fixing.md).

---

## Blunder #05: Post-20 Box-Slop & Over-Constrained Template Lock-In

- **Symptom.** Post-20 Minimalism (`#22`–`#30`) and Neubrutalism (`#24`, `#25`, `#27`) shorts wrapped nearly every beat inside `800–860px` rounded `editorialCard`/`brutalBox` containers, dropped `drawCityWorld`, `drawCharacter`, `registerEntity` hero art, and kinetic typography, and shifted widget bounds around solely to satisfy `repeated_panel_placement` and `800px` card width proxies.
- **Cause.** Rules 1–4 and `check_composition_balance` (50/30/10/10) were over-applied as a mandate to force dashboard cards onto every shot instead of inventing story-first motion graphics.

#### Rule 5: Bespoke Motion & Visual Variety Over Box Wrappers
- Rules 1–4 exist to prevent static `statCard` slideshows—they **never** require `800px` rectangular boxes or dashboard widgets on every beat.
- Prioritize custom `registerEntity` hero props, `drawCityWorld` / `drawIllustratedMap` worlds, `kineticHeadline` / `kineticSlam` typography, and active within-shot state animations over generic card wrappers.
- Never stagger card `x/y` coordinates just to game a proxy metric, and never wrap Minimalism/Neubrutalism shorts in a Remotion post-pass to fake missing in-scene camera/motion.

## Pinned Visual Benchmark — ECHO (`echo-v1`)

- **Pinned Goal (`default-effect`, `render-07kwfo90`, `echo vids/benchmark candidate.mp4`, formerly `default-effect.mp4`, SHA-256 `12a3d73bb7fb06cc7c95ccc83e743d9959b172457584969549dfb4436c053de1`)**: Visual quality benchmark for every future ECHO video (`graphics: 100.0`, `editing: 100.0`, `motion: 88.89`, `rounded_paths_observed: 0`). Not uploaded/approved for script, but pinned as the visual standard: match every beat with bespoke, story-specific Canvas 2D physical mechanisms and visual metaphors rather than generic widgets.

## Pinned Boundary / Visual Benchmark — DEXON (`dexon-editorial-v1`)

- **Active Boundary (`openai-codex-leak`, `render-_hsem3s9`, `dexon vids/openai-codex-leak.mp4`, SHA-256 `f7f02e7ac6ff30edb004b8a70b5697536d1337b407c1b9e48544d4f1060c93e1`, `41.405 s @ 1.24×`, `~178 WPM`, `-14.0 LUFS / -1.9 dBFS TP / LRA: 1.4 LU`, user-pinned & uploaded 2027-01-01):** **CURRENT MINIMUM FLOOR — nothing built for DEXON should fall below this standard.** First full production showcase of **Stitch Project `13631307084182798015` (Sheet A widgets + Sheet B motions)** inside `minimalism-engine/core/`. Combines: **`serious` high-reach controversial tone** (zero heavy competitor detour, honest distinction between client-verified egress and self-reported server claims), **0 generated AI B-roll**, **5 real 2× retina primary captures** (`github.com/openai/codex/issues/71902` header + live POST table, `mooth.ai` Dec 31 header + `1 MiB` / `.env.local` receipt + unaffected-modes scope table), **8-scene `Dark ↔ White ↔ Beige` polarity-flipping rhythm** with `ssZoomFrame`, `dualSourceSwap`, `redactReveal`, `rollLockCounter`, `docAuditStrip`, `versionRail`, `pressQuoteCard`, `evidenceStamp`, `polarityCut`, centered `strikeSlash`, and `clippedSlabReveal` (zero pre-slam ghosting), open `captionOwner: 'motion'` beats (`S04`, `S07`, `S08`), `dexon_signal` → `dexon_verdict` + `23` un-ducked Type-2 SFX cues, `rounded_paths_observed: 0`, `blackdetect: 0`, `caption_issues: []`, `graphics: 100.0 (24/24)`, `widgets: 100.0 (7/7)`, `editing: 100.0 (4/4)`, `motion: 80.0 (4/5; 1 wide-bounds false-positive advisory dismissed & SIE-approved)`.
- **Prior Boundary (`adalflow-pypi-backdoor`, `render-jnuz3_9y`, `dexon vids/adalflow-pypi-backdoor.mp4`, SHA-256 `d76ba4dd152d821c55b58a704d1935e2c923539a132635bd09f2c40f3b35b7b4`, `38.501 s @ 1.14×`, `~173 WPM`, `-13.9 LUFS / -2.2 dBFS TP / LRA: 1.8 LU`, user-pinned & uploaded 2026-12-30):** Prior DEXON floor combining **`serious` tone**, **0 generated AI B-roll**, **6 real 2× retina primary captures** (*The Hacker News*, `github.com/SylphAI-Inc/AdalFlow` README + `Release v1.1.4 [Latest]`, *StepSecurity* Compromised/Steals/Persistence/Recovery), **pixel-exact word-gap `drawZoomHighlight()`** (zero mid-word bleed, zero ads/chat-bubble leaks), **source accuracy checking**, **polarity-flipping 9-scene `Dark ↔ White ↔ Beige` rhythm** with bespoke physical mechanisms + open `captionOwner: 'motion'` kinetic beats (`S05`, `S09`), `dexon_signal` → `dexon_verdict` + `31` un-ducked Type-2 SFX cues, `rounded_paths_observed: 0`, `blackdetect: 0`, `graphics: 100.0 (27/27)`, `editing: 100.0 (4/4)`.
- **Prior Boundary (`us-chip-security-act`, `render-on2vaqf5`, `dexon vids/us-chip-security-act.mp4`, SHA-256 `10048e0d6c67a872483c8dab74b5e1083004c49e79ce933cef961d7e02d73848`, `39.21 s @ 1.18×`, `-14.0 LUFS / -1.6 dBTP`, SIE approved):** Earlier DEXON visual, audio & editorial standard — **`serious` tone**, **0 generated B-roll** (100% real Wikimedia Commons photos & Wikipedia browser screenshots), bespoke Canvas 2D motion graphics (reticle lock, live die radar, open `NVDA −4.6% / AMD −5.8%` drop chart, orthogonal lifecycle trace), open kinetic typography (`gps_collar`, `stacks_three`, `close`), `library:dexon_signal_to_noise_nomelody` → `dexon_verdict` + un-ducked Type-2 SFX, and `--disable-accelerated-2d-canvas` Windows Chrome determinism fix. `graphics: 100.0 (30/30)`, `widgets: 100.0 (4/4)`, `editing: 100.0 (4/4)`, `motion: 84.62 (11/13; 2 timing advisories resolved)`, `rounded_paths_observed: 0`, `blackdetect: ZERO`.
- **Prior Boundary (`gpt-ada-voyager`, `render-ct3r_rq3`, `dexon vids/gpt-ada-voyager.mp4`, SHA-256 `96aab75875e955f20256ebe9427e9425ba8871fae89cfb246d755d16d7e3ffcc`, `57.000 s`, `-13.9 LUFS / -2.6 dBTP`):** Earlier launch benchmark (`motion: 100.0` [16/16], `editing: 100.0`, `backgrounds: 100.0` [8/8], `rounded_paths_observed: 0`, `findings: []`). Built with ElevenLabs **Habib** (`B38bnACm3cY51Va1UYDR`), Stitch project `16620435312342537442` (`#111110` / `#FFFFFF` / `#E6D3B5` / `#1F5EFF` Cobalt / `#E03A24` Vermilion, zero peat/green), pixel-verified System Card + Tom's Hardware captures, and mandatory open-line kinetic typography. Automated SIE engine wiring (`dexon-v1`) verified on `opus-5-6-launch` (`render-s_c80ejs`).

---

## Lesson #06: Dual-Build QA Catches (2026-12-24 — `illusion-of-transparency` & `opus-5-6-launch`)

- **`drawScreenshot` underline offset (`minimalism-engine/core/screenshots.js`):** The 8px ink + 5px accent bar draws upward from `markRect.y + markRect.h`. Setting `markRect` directly on text ink rows creates a strikethrough — shift `markRect` cleanly below the text baseline and always verify in `--stills`.
- **Lone zero-duration Whisper word (`shared/caption_ownership.js`):** Estimated trailing words with `s == e` fail Gateway's strict `s < e` caption check. Fixed centrally by clamping lone caption page duration to `0.18 s` minimum without mutating `words.json` provenance.
- **Leftover widget spec strings (`minimalism-engine/core/dexon-widgets.js`):** `beforeAfter` previously printed `"HIGHLIGHT EDGE ON CHANGED HALF ONLY"` verbatim inside the rendered frame. Removed during still review.
- **Sequential `pipeline.produce` runs:** `pipeline.produce` holds a single global SQLite `workspace_lock`; queue dual builds sequentially instead of in parallel.
- **ECHO kinetic cue timing & cross-story variety:** Align `qualityCues` directly onto the rising pop/stamp frame (`voice_shook`, `illusion_stamp`) and rotate opening/closing kinetic pairings so consecutive shorts don't repeat `psychological-reactance`.

---

## Lesson #07: Unnecessary Generated B-Roll & Stacked Mini-Widgets (2026-12-24 — `eim1-wedding`)

- **Symptom / User Feedback:** In `eim1-wedding` (`render-t8gbqnlc`), generated B-roll was used for *"they built a video game"* even though real screenshots of the actual game exist online, and *"and held a wedding"* put a small widget on top of the previous B-roll instead of showing another real SS of that game or switching to open kinetic typography.
- **Root Cause:** B-roll generation ran before a per-line keyword search confirmed which beats had real screenshots/assets (`ss`) and which beats kinetic typography could carry cleanly.
- **Prevention (Mandatory `Real SS → Kinetic Type → Generated B-roll` order):** Before building any video, read the full script, search keywords online to verify whether real SS exist for every concrete subject/event, and classify every beat in `production/shot-plan.md`:
  1. **`real_ss` first:** Use the real screenshot/asset (and a second real SS for follow-up beats of the same subject). Never generate B-roll when a real SS exists.
  2. **`kinetic_type` second:** When no real SS fits, use open kinetic typography (`captionOwner: 'motion'`) — do not float a small filler widget over the previous beat's B-roll.
  3. **`generated_broll` last resort only:** Generate AI B-roll solely for beats where nothing real exists to capture **and** kinetic typography cannot carry that line.

---

## Lesson #08: Tiny Letterboxed Frame-0 Hook, Empty Descriptions & Same-Day Upload Clustering (`dexon_ai` Studio Audit, 2027-01-01)

- **Source / Verified Evidence:** Read-only YouTube Studio audit of `dexon_ai` (`UC4AFkqt2I75GWDBpxHF3Y0Q`, Dec 4–31, 2026 → `2027-01-01 ~16:25 IST`) paired with Kreator Iyan's *Stop Uploading Daily Shorts* (`youtu.be/rq1jsPjFtnY`).
- **Channel Baseline:** `5` subs (`+4` in 28d), `6,946` views, `17.6` watch hrs, `1.7K` monthly audience (`99%` new), **`80.1%` mobile phone**, top demo `Male 25–34`. Channel averages: **`41.8%` Stayed to watch** (target `75%+`), **`52.8%` APV** (`0:21` AVD, `2,641` engaged views; target `85%+`).
- **Exact Video Diagnostics:**
  - `OpenAI Codex Leak` (`oDBkMFnSBS0`, `"just a bug or a spyware??  #ai #chatgpt #openai"`, `2h 13m` old, **empty description**): `298` views, `69` engaged, **`23.4%` Stayed / `76.6%` Swiped away**, `0:13` AVD, `91.3%` Shorts feed / `1.7%` Search — **`20.0%` of Search was `"shinchan funny shorts"`** due to the missing description.
  - Strong storytelling / retention baselines (proving body edits already work): `Claude code was spying on us ???` (Umber Finch: **`86.8%` APV**, `0:36` AVD, but buried at `39` views on **Dec 28** when **3 Shorts** uploaded the same day: `opus 5.6`, `Antigravity`, `Claude code`); `Gemini 4 carbon got leaked ??` (`1,118` views, **`60.1%` Stayed**, **`69.8%` APV**); `Is this cinema ??` (`65.6%` APV, `35.8%` Stayed); `AI startup graveyard` (`63.6%` APV, **`12.1%` Stayed**); `Eim1 wedding` (`425` views, **`11.6%` Stayed**, `34.8%` APV); `Anime or AI ???` (`1,327` views, `59.0%` Stayed, `54.4%` APV); `china robots` (`1,207` views, `41.3%` Stayed, `41.1%` APV); `Attackers hacked printers??` (`67.6%` Stayed, `35` views); `GPT 6.2 cyber` (`36.0%` Stayed, `58.0%` APV, `29` views).
- **Root Causes:**
  1. **Seconds `0–2` unreadable on mobile:** Opening on tiny white browser screenshots trapped inside `656px` black letterbox bars with delayed stamps failed to stop cold mobile thumbs (`80.1%` phone), dropping `Stayed to watch` to `11.6%–35.8%` despite `63%–87%` APV on the rest of the edit.
  2. **Missing descriptions & vague `"???"` titles:** Left Shorts search/topic classification unanchored (literally matching `"shinchan funny shorts"`).
  3. **Same-day upload clustering:** Uploading 3 Shorts in one day (Dec 28) cut off active test waves before winners climbed (`Umber Finch` stalled at `39` views despite `86.8%` APV).
- **Prevention (Mandatory Across DEXON & Scriptwriting):**
  1. **Frame-0 Mobile Speed-Breaker Hook (`0–4.5 s`):** Open cold Shorts with a full-bleed `9:16` (or bold high-contrast macro) hero visual + massive `3–4 word` Beige `#E6D3B5` headline slab **visible from `t = 0.0 s`** before cutting into centered `16:9` proof scenes (`S02+`).
  2. **Full Script First → `10`-Hook Shootout:** Draft the complete factual script first, then write **10 distinct opening hooks** and pick the sharpest cold-feed thumb-stopper before recording VO.
  3. **Mandatory Packaging:** Always ship a clear concrete **Title** (zero vague `"???"`), a **2-line factual Description** with core keywords, and **`<= 3` clean Hashtags**.
  4. **Upload Spacing (preserve high volume):** Space same-day uploads **`6–10 hours` apart** so each Short completes its initial test wave (`~100 → 200 → 500 → 1K+`).
  5. **Review Loop:** Check YouTube Studio read-only on a ~48-hour cadence (`Stayed ≥ 70–75%`, `APV ≥ 65–85%`) — treat `< 50%` Stayed as a hook/idea issue and low APV as a body-pacing issue.

---

## Lesson #09: Brand Visual/Audio Audit — Dark-Void Frame 0, Blank ECHO Entries, WCAG Failures, DBA Dilution & Zero Micro-Pauses (2027-01-01)

- **Evidence:** Quantitative + visual audit of **11 shipped videos** (`6` DEXON + `5` ECHO) cross-referenced against verified `nngroup.com`, Ehrenberg-Bass (`marketingscience.info`), *Science* (2009), *BMC Neuroscience* (2006), *Frontiers in Human Neuroscience* (2024), *Perception* (2024), *Scientific Reports* (2024), *YouTube Official Blog* (2025), and exact WCAG 2.1 contrast math.
- **Measured Mistakes:**
  1. **Dark-void Frame 0 (`73%–99%` black pixels):** Letterboxed `openai-codex` (`81.3%` dark, `0.6%` vivid → `23.4%` Stayed), `ai-graveyard` (`72.9%` dark, `19.46 s` avg shot → `12.1%` Stayed), `umber-finch` (`79.8%` dark, `1.1%` vivid → `38.9%` Stayed despite `86.8%` APV), ECHO `illusion-transp` (`99.2%` dark, luma `6.0`), `benchmark-default` (`96.4%` dark). Contrast: `optimus-v2` full-bleed `9:16` = **`20.2%` dark / `28.9%` vivid / luma `80.0`**.
  2. **Blank Frame `0.00 s` in ECHO `9:16`:** `bridge1-9x16` opened on `99.4%` empty Paper; `bridge2-9x16` opened on `97.5%` dark void + tiny cursor.
  3. **ECHO Brand DBA Dilution:** Rotating `Signal Orange` → `Crimson/Blue` → `Neural Violet/Blue` across episodes breaks Ehrenberg-Bass *Uniqueness + Fame* memory structures.
  4. **WCAG 2.1 Contrast Failures:** DEXON `vermilion` on `beige` (`2.99:1` FAIL), `cobalt` on `dark` (`3.69:1` + chromostereopsis), `cobalt` on `beige` (`3.50:1`), `vermilion` on `dark`/`white` (`4.32/4.37:1`); ECHO `signal` on `paper` (`2.44:1` FAIL), `neuralViolet` on `paper` (`2.43:1` FAIL), `cortisolCrimson` on `ink` (`3.09:1`).
  5. **Zero Dramatic Micro-Pauses (`≥ 180 ms`):** ALL `6` DEXON videos + ECHO `bridge2` + `illusion-transp` recorded **`0` pauses `≥ 180 ms`**.
  6. **Condensed Font Penalty:** MIT AgeLab showed condensed widths add **`+11.2%` reading time** (`p < 0.01`).
- **Fixes Enforced Going Forward:** Full-bleed `< 45%` dark non-blank Frame 0s; Signal Orange `#F0784A` (`#A63E24` text on Paper) locked as ECHO's 80%+ DBA; WCAG AA tokens (`cobaltOnDark #6B9BFF`, `cobaltOnBeige #1443C4`, `vermilionOnDark #FF644D`, `vermilionOnWhite #C92A15`, `cortisolOnDark #EB5E57`) wired into `core/draw.js` & `core/theme.js`; regular-width mixed-case captions (`ALL-CAPS` only on `1–3` word stamps); `1–2` deliberate `200–350 ms` micro-pauses per Short; `TRAP` formula + 5 new `bgm-engine` SFX (`low_rise`, `inertia_ramp`, `apple_keyboard`, `glass_shine`, `gear_click`).
