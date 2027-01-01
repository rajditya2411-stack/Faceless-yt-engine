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
