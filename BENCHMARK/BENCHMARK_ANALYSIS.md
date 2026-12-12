# Benchmark Analysis & Upgrade Roadmap (`neubrutalism-engine` & `minimalism-engine`)

**Real-story production references · 2026-11-28.** Use these references for the inhuman_humans Minimalism and Neubrutalism lanes. See the [benchmark tracker](BENCHMARK_TRACKER.md) for ECHO and CIPHER. Use the benchmarks to decide how each narrated beat becomes a visual, which widget carries the evidence, and what changes on screen. The original notes and implementation history follow as supplemental material. The first two current links are different reels from the first two older references.

## Current references and evidence

| Reference | Evidence reviewed | Primary target |
| --- | --- | --- |
| [Growza development · restaurant QR system](https://www.instagram.com/reel/DgEl3h5Iibv/) | Public cover and caption. Playback unavailable. | Product UI hierarchy, contextual state changes, handoffs between surfaces |
| [Young Mogul · Business Systems Blueprint, Part 2](https://www.instagram.com/reel/DfraS4ooocV/) | Public caption and frames sampled across the 2:41 reel, with denser samples over the first half | Editorial pacing, chapter resets, explanatory widgets and recurring motifs |
| [PeterStewieStartup · Forward Deployed Engineer](https://www.instagram.com/reel/Ddki65XCewg/) | Public caption and frames sampled across the 1:58 reel, with denser samples over the first half | Persistent diagrams, system state, purposeful overlap and subtitle hierarchy |

The time windows below are approximate landmarks from sampled frames. They do not establish exact keyframe timings, easing curves, or audio synchronization. Recommendations are original production targets for our engines.

### 1. Growza development · Treat the product surface as visible evidence

- **Cover.** A title and a small live-status pill frame a price-management panel. The dark navigation column establishes where the viewer is, and the selected Prices item is immediately distinguishable. Four product rows reuse the same icon/name/price structure. One row adds a separate increment badge and dark price pill while its neighbors stay quiet. The repeated scaffold makes the exceptional row legible. Rounded panel edges, a light blue backdrop and a soft shadow separate the surface from the stage. The centered play icon is Instagram chrome and should be excluded from design observations.
- **Caption.** A table QR code gives one concrete starting object for a system with several roles. The customer sees a menu and actions for ordering, service, payment and feedback. The kitchen receives the order. The owner sees operational controls and sales. These are capabilities described in the caption. Their shot order, transitions and in-video appearance remain unverified.
- **Engine translation.** Use one reusable product scaffold and vary the active tab, selected row, status or price. When a story crosses roles, carry an order ID, ticket, item or transaction into the next surface so cause and effect survive the cut. Stage an input, its handoff and its receipt as separate reads. Show the full dashboard only when simultaneous breadth is the point.
- **Phone-size test.** At a 360 px-wide preview, identify the current section, the changed row and its new state in one glance. Shrink or remove inactive rows before shrinking the active evidence. Keep the secondary status and the updated value in separate slots.

### 2. Young Mogul · Vary the visual form with the type of claim

| Approx. time | Observed visual grammar | Transfer to a faceless short |
| --- | --- | --- |
| 0:00–0:12 | Large opening typography, a phone next to a near-80,000 count, then a dedicated Part Two card | Open with a proposition, then put its evidence in frame. Use a short type-only reset at a genuine section boundary. |
| 0:12–0:48 | Blue definition plate, colored blocks, a literal balance prop, a dotted path that accumulates blue labels, then a blue mountain with a switchback | Use cards for named parts, linked positions for order and an object metaphor for a difficult relationship. Keep a stable path while its steps are added. |
| 0:48–1:28 | Comment-to-DM holds a phone at the left as blue messages and a result panel accumulate on the right. A stopwatch, an oversized multiplier and chat cards illustrate response speed and conversion | Anchor the input while outputs build beside it. Give a single outcome the biggest type and keep the evidence adjacent to it. |
| 1:28–2:24 | Trend cards and sales stages give way to a blue delivery checklist, a red finance section, separate-account props and a finance KPI display | Swap composition and contrast at a chapter boundary. Match each widget to what it explains: sequence, checklist, comparison or trend. |
| 2:24–2:41 | Dark warning composition, return to the blue mountain, then a contrast-heavy final message | Reuse an established visual metaphor to recap. A familiar shape can close the argument faster than a new diagram. |

The reel uses a wide editorial field within its vertical file. Translate the relative placement into a native 9:16 composition rather than reproducing the letterboxing. The useful pattern is a consistent reading order across varied surfaces: headline sets the task, the visual demonstrates it, and a number, label or result completes it. Use the existing Minimalism palette for restrained type and substantial whitespace. Give contrasting chapter colors a semantic job and retain a recognizable alignment or anchor across the cut.

### 3. PeterStewieStartup · Make the same system visibly change

| Approx. time | Observed visual grammar | Transfer to a faceless short |
| --- | --- | --- |
| 0:00–0:27 | Large acronym and classified-document insert establish the question. Cyan and amber panels distinguish the product from the customer's world. A warehouse outline grounds the example. | Give a new term one clear reveal, then show the two sides of the relationship with stable labels and colors. Introduce an establishing object before the detailed diagram. |
| 0:27–0:42 | Amber system cards accumulate, curved links cross between them and a light spreadsheet rises into the foreground | Add nodes only as their dependency enters the story. Keep the topology recognizable. Bring the key proof forward in scale or contrast and let peripheral cards recede. |
| 0:42–1:08 | Green checklist and role badge lead into a recurring system graph. Green connections, foreground code and a telemetry panel with bars and a ring make the integration outcome visible. | Reuse a recognizable arrangement at setup and payoff. Change connector status, check cells and metric displays to show progress within the same system. |
| 1:08–1:36 | Demo-versus-customer gap, data/security constraints, then repeated customer cards and a shipped-feature panel | Use split comparison for the gap. Show repeated instances before collapsing them into one result so the generalization has visible evidence. |
| 1:36–1:58 | An isolated crossed-out chat interface gives way to a connected hub of systems, then stacked role summaries | Use an error mark as a brief verdict. Give the working alternative more screen time. Boil the ending down to a short stack with one parallel action per row. |

The dark field gives warm problem states, green success states and cyan context different jobs. Foreground sheets remain readable when edge badges and connectors overlap them because those overlaps communicate relationships. Small recurring section marks support orientation. Bottom subtitles appear in short phrases and are visually separate from the diagrams. In a characterless adaptation, give the character's anchoring job to an object, hub node or recurring status panel. Keep Neubrutalism's own ink borders, sticker hierarchy and stronger accent contrast. Track each state with text or shape as well as color.

## Delivery checks for every short

### Before animation

1. Select a primary reference and one visual technique. Write the beat as **narration cue → visual evidence → change → reason for the next cut**. Use a second reference only where it solves a different problem.
2. Choose the widget from the claim. Use a product row for a local change, a split card for comparison, a linked diagram for a handoff, a timeline for order, and a chart for a real trend. For any comparison or chart, include the units or categories needed to understand it.
3. Reserve caption space before placing graphics. Give each frame one focal read. Put supporting details into a quieter tier. Position overlapping badges and connectors so they leave text and values readable.

### At preview and sign-off

| Check | Pass condition |
| --- | --- |
| Readability | Review at 360 px wide with subtitles on. The focal claim, main value and active state are readable. No clipped text or collisions with captions or platform overlays. |
| Causal continuity | Watch on mute. The viewer can identify what changed and what carried over. If the same system returns, at least one label, position or object makes it recognizable. |
| Timing | Scrub before, on and after each narration anchor. The change becomes readable as the line asks for it and holds long enough to read. During longer holds, preserve the read or add one meaningful update. |
| Composition | Review start, middle and end frames of every shot. Stage depth supports the subject, labels agree with widget hierarchy, and decorative detail stays subordinate. |
| Style and render | Widgets use the chosen engine's typography, borders and palette. Compare sequential and out-of-order draws of key frames when there is animated state. |

Record the primary reference, the adopted technique, and two proof timestamps in the tracker before claiming **Step Toward Benchmark**. List the remaining visible gap. A widget appearing on screen alone does not establish progress.

---

## Historical benchmark notes · 2026-11-27

> **Purpose:** This document defines the visual, motion, and layout benchmarks for **characterless motion graphics, UI widgets, and background stages** across both engines. Both Antigravity and Codex should reference this file before upgrading `core/motion_graphics.js`, `core/cinematography.js`, `core/subtitles.js`, or `shared/stage-details.js`.
> **Scope:** Strictly **motion graphics, UI widgets, typography, Z-depth, transitions, and backgrounds** (ignore characters / parachute landings).

---

## 1. The Benchmark References

### A. Reel 1 — Neubrutalism Pacing, Ambient Depth & Sequencing Benchmark
- **Source:** `https://www.instagram.com/reel/DgOyoNaTD5i/` (`@dhanudecodes`, *Transformer LLM Explained Ep. 3*)
- **CRITICAL SCOPE RULE:** **Do NOT copy Reel 1's widget shapes/glassmorphic styling.** Keep our own **Neubrutalism UI widgets** (`bentoStat`, `brutalWindow`, `splitCompare`, `tickerStrip`, thick ink borders + hard offset shadows). Focus strictly on **everything else** in Reel 1:
  1. **Continuous Ambient Background Depth:** Slow-drifting radial spheres/halos, faint concentric rings, and subtle drifting dust motes/particles so no frame ever looks like a flat static PowerPoint slide.
  2. **Pacing, Sequencing & Micro-Timing:** Sequential beat-by-beat reveals (e.g., elements lighting up one by one, branching connectors drawing outward into staggered cards, directional scanner sweeps) synced tightly to voice beats.
  3. **Semantic Contrast & Hierarchy:** Using strict dual-accent color separation for opposing states (`A` vs. `B`) and pairing wide-tracked uppercase micro-labels with bold display numerals.
  4. **Smooth Flow Between Beats:** Eliminating "dead air" during holds via subtle background drift and camera breathing.

### B. Reel 2 — Minimalism UI Widgets & Motion Graphics Benchmark
- **Source:** `https://www.instagram.com/reel/DgKviz4SnJh/` (`@zorvainx`)
- **What makes it work:**
  1. **Extreme 3-Color Restraint:** Off-white graph-paper grid (`#f4f6f4`), stark black (`#111111`), pure white (`#ffffff`), and electric lime-yellow (`#c8f135` / `#d9f94b`).
  2. **Signature Highlighted Headline:** Tall condensed uppercase 2-line header where Line 2 sits inside a rounded highlighter pill (`#c8f135`) with a thick black underline directly beneath it.
  3. **Disciplined 2-Zone Vertical Rhythm:** Highlighted header on top; **one** large, crisp `2px` black-outlined card or diagram below. Readable in `< 0.5s`.
  4. **Punchy Vector Micro-Motion:**
     - Circular numbered index badges (`4`, `5`, `6`) anchored in the top-left corner of cards.
     - Radial node graphs (`YOU` central node connected by crisp straight lines to numbered nodes `1`–`6`).
     - Animated chart bars, toggling `OPEN` pills, upward diagonal arrows, and floating coin/sparkle ticks.

### C. Reel 3 — Shared Benchmark: How Widgets Appear, Stack & Transition
- **Source:** `https://www.instagram.com/reel/Ddki65XCewg/` (`@peterstewiestartup`, *Forward Deployed Engineer*)
- **What makes it work (applies to BOTH engines):**
  1. **True Multi-Layer Z-Depth & Overlapping:**
     - *Background layer:* Tilted architecture node cards (`ORDERS_DB`, `CUSTOM APIs`, `11 DASHBOARDS`) connected by glowing curved bezier noodles, plus retro bevelled OS windows (`ERP System v4.2`).
     - *Foreground layer:* Crisp code/telemetry windows (`acme_sync.py`, `ACME · LIVE OPS` with animated bars + donut ring) popping over the background layer, with **straddling corner pill badges** (`SHIPPED`, `VISITOR`) overlapping card edges.
  2. **Color as a State Machine:**
     - Broken/chaos beats use amber/red borders and red bezier noodles.
     - Resolution beats smoothly recolor the *same* borders, noodles, and badges to emerald green (`#22e584`).
  3. **Multi-Surface Tactile Contrast:**
     - Dark dot-matrix technical cards mixed with warm cream (`#f5f4e8`) tactile cards (e.g., `5x4` rounded-square checklist grid filling sequentially with checkmarks) and retro skeuomorphic OS dialogs.
  4. **Rewarding Micro-Copy:** Realistic, witty details inside widgets (`prod? maybe.`, `last update: never`, `Export / Retry / Pray`, `# tests: 41 passed`) that reward viewers without cluttering the focal KPI.
  5. **Karaoke Frosted Subtitles:** Anchored bottom frosted pill with muted gray inactive words and bright white active word.

### D. Minimalism World-Design Benchmark (Existing Reference)
- **Reference:** *Stickman Zombie Survival* (previously audited in `context.md`).
- **What to preserve:** Rich environmental storytelling and world detail (skyline silhouettes, street props, atmospheric lighting/fog, depth planes) so the viewer connects to the setting even without characters.

---

## 2. Current Engine Gap Analysis (vs. Benchmarks)

### What We Already Do Well
- **`neubrutalism-engine` (e.g. Video #08 — *99 Phones*):** Strong `bentoStat`, `splitCompare`, `tickerStrip`, `radarPing`, thick ink borders with hard offset shadows, and `cityGrid` vector maps.
- **`minimalism-engine` (e.g. Video #10 & #11):** Clean Swiss grid (`swissCanvas`), `drawTechnicalDepth` corner brackets/ticks, `editorialCard`, `statCard`, and safe-zone subtitle discipline.

### Key Gaps Holding Both Engines Back From the Benchmark
1. **Flat Card Entrances (Biggest Gap — Reel 3):**
   - Currently, most cards fade/slide in isolation on a single plane.
   - **Fix needed:** Spring-overshoot scale/pop entrances, intentional slight Z-tilt (`-2deg` to `+2deg`) for stacked/chaotic background cards, **straddling corner badges** (pills that sit across the top-right or top-left border of a card), and **bezier node-noodle connectors** that draw dynamically from point A to point B.
2. **Static Widget Interiors (Reel 1 & Reel 2):**
   - Many `statCard` / `bentoStat` widgets display static numbers/text once entered.
   - **Fix needed:** Built-in animated sub-widgets inside `motion_graphics.js`:
     - Sequential dot-matrix / checklist grid (`5x4` or `4x2` cells popping green/accent checks one by one).
     - Animated mini bar-chart + donut ring inside telemetry/KPI cards.
     - Animated radial node-graph widget (`YOU` / hub center connected to numbered outer nodes).
     - Horizontal scanner sweep / progress ticks.
3. **Lack of State-Driven Color Transitions (Reel 3):**
   - Scenes switch colors by cutting to a new card rather than morphing an existing system from `error/chaos` (red/amber) → `resolved` (emerald/lime).
   - **Fix needed:** Helper `lerpColor` / state-driven border & connector tinting so nodes + bezier noodles flip from red/amber to green on the beat drop.
4. **Headline & Highlight Styling (Reel 2):**
   - `minimalism-engine`'s `kineticHeadline` uses plain color contrast on line 2.
   - **Fix needed:** Optional **highlighter pill + thick underline** mode (like Reel 2's `#c8f135` rounded bar behind line 2 + heavy black rule underneath) and **circular numbered corner badges** on cards.
5. **Background Ambient Motion (Reel 1 & Reel 3):**
   - `swissCanvas` and `brutalCanvas` grids are static between camera moves.
   - **Fix needed:** Subtle continuous ambient motion layer (slow-drifting soft radial glow halos / dust motes on dark themes, or subtle drifting parallax grid / floating geometric accents on light themes) so no frame ever feels frozen.
6. **Subtitles — Word-by-Word Karaoke Contrast (Reel 3):**
   - Current subtitle pills highlight a single keyword in accent color, while surrounding words are full white.
   - **Fix needed:** True active-word karaoke mode (muted gray for spoken/upcoming words, bright white/accent for the active word inside a frosted pill).

---

## 3. Implementation Status (`2026-11-27` — Implemented & Verified in Both Engines)

### Minimalism 8 Curated 3-Color Groups (`minimalism-engine/core/draw.js`)
Enforces the 2 Guardrails (**Strict 3-Role Token Contract + Contrast Lock** and **6 Light + 2 Dark Split**):
- **Light Groups (6):** `electricLime` (`#EDEFF2` / `#121418` / `#BFFF1A`), `forestTerracotta` (`#FFFFFF` / `#0A4A35` / `#B55239`), `porcelainCobalt` (`#F7F3EE` / `#0B1320` / `#0047AB`), `navyVermilion` (`#F1FAEE` / `#1D3557` / `#CC0000`), `stoneAmber` (`#F6F1EA` / `#26211D` / `#D97706`), `swissCrimson` (`#FFFFFF` / `#18181B` / `#E11D48`).
- **Dark Groups (2):** `obsidianEmerald` (`#090D0B` / `#F7F3EA` / `#2DD4A1`), `slateAmberCyan` (`#020617` / `#F1F5F9` / `#FFB000`).
- **APIs:** `setPalette(nameOrObj)`, `resetPalette()`, `getPaletteName()`, `listPalettes()`, plus deterministic per-story `story.palette` and per-shot `sh.palette` support in `engine.js`.

### Top 6 Benchmark Upgrades (Implemented Across Both Engines)
1. **Multi-layer Z-stacking & Straddling Corner Badges (`motion_graphics.js`):** Added `dimBackgroundLayer`, card `rot`/`tilt`, and `cornerPillBadge` (straddling `'tr'`/`'tl'`/`'br'`/`'bl'` pills like `SHIPPED` and circular numbered index badges `4`/`5`/`6`).
2. **Animated Bezier Node-Noodle Connectors (`motion_graphics.js` + `shared/stage-details.js`):** Added `bezierConnector` with draw-on progress, travelling pulse dots, and `lerpColor` state transitions (`chaos` → `resolved`).
3. **Living Widget Interiors (`motion_graphics.js`):** Added engine-native `checklistGrid` (sequential `5×4` checkmarks / `4×2` dots), `miniTelemetry` (KPI + mini vertical bar chart + donut ring gauge + badge), and `nodeGraph` (`YOU` hub-and-spoke network diagram).
4. **Highlighter Headline Mode (`kineticHeadline` & `kineticSlam`):** Added rounded highlighter pill behind highlighted line + thick horizontal rule beneath (with automatic dark/light ink contrast).
5. **Continuous Ambient Background Motion (`shared/stage-details.js` + `cinematography.js` + canvases):** Added deterministic `drawAmbientDepth` supporting both light editorial washes/ticks and dark drifting radial glow halos, orbital rings, and dust motes.
6. **True Active-Word Karaoke Subtitles (`captions.js`):** Mapped exact per-word start/end timestamps into `buildCaptions` and upgraded `drawCaption` with muted inactive words and bright active-word pop (frosted pill in Minimalism; ink sticker + `'frostedKaraoke'` option in Neubrutalism).
