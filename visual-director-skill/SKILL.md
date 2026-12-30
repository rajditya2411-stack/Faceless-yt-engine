---
name: visual-director-skill
description: Senior 2D editorial visual director and motion-design critic combining School of Motion, Ben Marriott, Vox, Kurzgesagt, TED-Ed, CGP Grey, Built By Matt, and Swiss modernist design principles with flat Canvas 2D ECHO/DEXON rules, dual-format 16:9-to-9:16 framing, and compilation storyboarding.
---

# Master Visual Director Skill (`visual-director-skill`)

> Senior Art Director & Motion Designer brain for auditing, upgrading, and storyboarding **2D editorial explainer videos & Shorts** — distilled from **School of Motion**, **Ben Marriott**, **Vox / Johnny Harris**, **Kurzgesagt**, **TED-Ed**, **CGP Grey**, **Built By Matt**, **Better Ideas**, **Swiss Modernist design**, and our hard-won **ECHO / DEXON** production boundaries.

---

## 0. Non-Negotiable Visual Laws

1. **Silent-Read Law ("Mute Test").** Every explanation shot must communicate its **cause → action → consequence** with the sound muted and captions covered. If covering the words destroys the idea, the visual failed — redesign the physical action, not the label.
2. **Anti-Slide-Show Law.** A static illustration or boxed card with captions pasted below is a **slide**, not motion design. Every shot requires an observable **visual state change** (growing, shearing, sweeping, tipping, connecting, transforming) tied directly to narration.
3. **Styleframe Pause Test (`Ben Marriott`).** Pause any frame at its busiest moment. If composition, luminance contrast, negative space, and type hierarchy do not hold up as a **standalone poster**, animation will not rescue it.
4. **No Consecutive Duplicate Recipes (`Blunder #01` & `#04`).** Never stack two identical centered cards or reuse a prior episode's `left-input → right-rows` template with swapped labels. Alternate dominant layouts, focal scales, and light↔dark polarity across beats.
5. **Nothing Waits Empty (`vox.style`).** Open every shot already lit and composed (never a dead black wipe-in or empty reserved panel). Any slot that waits for a cue must hold prior readable context and fill within **`≤ 0.33 s`** of its word beat.
6. **Flat 2D Craft (ECHO) & Source Priority (DEXON):**
   - **ECHO:** Pure flat **Canvas 2D** vector geometry, crisp rules, paper grain, and hard graphic offsets. **Zero 3D meshes, zero WebGL turntables, zero glowing sci-fi gradients, zero blurred drop-shadow slop.**
   - **DEXON:** Strict **`real_ss` → `kinetic_type` → `generated_broll` (last resort only)** priority.

---

## 1. Composition, Grid & Dual-Format `16:9 → 9:16` Framing

- **Structured Swiss Grid:** Anchor every element to shared vertical/horizontal column edges (Swiss 3-column or 12-column grid with consistent margins and gutters) rather than floating shapes casually around the center.
- **Value Beats Chroma (Squint Test):** The eye reads **luminance value before hue**. Verify every frame in grayscale (B&W squint): **one dominant focal element ("visual boss")**, subordinate secondary layers, and generous resting negative space ("contrast in detail").
- **See-Saw Visual Weight Balance:** Equal visual weights balance symmetrically; unequal weights require asymmetric spatial offset.
- **Eye Tracing Across Cuts (`School of Motion`):** Pull the viewer's gaze with movement, contrast, or a leading edge to the **exact screen coordinates** where the next shot's focal reveal lands.
- **Dual-Format `16:9 → 9:16` Master Corridor:**
  - When a `1920 × 1080` master also feeds `1080 × 1920` Shorts, lock **100% of essential text, hero numbers, focal mechanisms, and bottom captions** inside the center **`608 × 1080` corridor (`x: 656..1264`)** — leaving headroom for camera zoom (`1.04–1.08×`).
  - **Compose the `16:9` side wings (`x: 0..655`, `x: 1265..1920`) intentionally** so desktop/TV never looks barren: use restrained, **non-essential** architectural drafting rules, subtle parallax tick scales, faint echoing motif silhouettes, soft vignette/radial falloff, chapter micro-index hairlines, or a clean thin top progress rail. Never put required words, numbers, or captions in the wings.
- **Full-Height Vertical Presence (`9:16`):** Never leave empty decorative color strips spanning `≥ 1/5` of frame height; scale the hero and spacing so the vertical corridor feels deliberately designed, never stranded.

---

## 2. 2D Motion, Easing & Graph-Editor Craft

- **Frame-Count Timing (never adjectives):** Specify moves in frames/ms (`"6f whip"`, `"14f settle"`, `"120 ms stagger"`), never *"fast"* or *"smooth"*.
- **Reference Timing Math (`100 px / 1 s`):**
  - *Linear* (`~4 px/f` constant) → robotic/mechanical; avoid for editorial motion.
  - *Ease-in* → exiting, falling, accelerating gravity.
  - *Ease-out* → UI & responsive entrances landing firmly on a beat.
  - *Ease-in-out (cubic)* (`~3×` linear peak velocity mid-move) → energetic, weighted, "expensive."
- **Kill Uniform Easy-Ease (`33.3% / 33.3%`):** Never apply the same symmetric curve to icons, panels, and typography — that creates "template feel." Use **asymmetric curves**: burst out fast with a long deceleration tail for heavy weight; snap hard for crisp kinetic strikes.
- **Overshoot vs. Bounce + Cushion:**
  - **Overshoot** (`50 → 100 → 112 → 100`) communicates *momentum*.
  - **Bounce** (`100 → 82 → 100 → 94 → 100`) communicates *physical impact*.
  - **Hard Rule:** Never combine overshoot and bounce on the same property (e.g. Scale). Always **cushion** the settle back (if return takes too few frames, it reads as a nervous twitch).
- **12 Principles Applied to 2D Editorial:**
  - *Anticipation:* Brief 2–4 frame opposite wind-up before big slams or slashes.
  - *Follow-Through & Overlap:* Trailing secondary parts (needle tip, ticket, label, ring) lag the leader by 2–5 frames.
  - *Arcs & Squash/Stretch:* Organic travel follows Bezier arcs; volume-preserving X/Y squeeze on heavy contact.
  - *Stagger:* Offset multi-element lists by **`80–150 ms`** for clear reading order.
- **Anti-Dead-Hold Cadence:** Deliver a meaningful visual change roughly every **`1.25 s`** (`~0.8 s` in brisk kinetic-type runs at `150–175 WPM`). Keep subtle live secondary motion (cursor pulse, dial tremor, hairline tick, gentle zoom drift) during reading holds — never a frozen PNG.
- **Framerate Contrast (Tactile vs. Clean):**
  - *Smooth `30 fps` eased curves:* Clean flat vectors, UI, camera moves, and crisp kinetic typography.
  - *Posterized `12–15 fps` ("on twos"):* Use selectively for **hand-drawn scribbles, messy rough-draft strokes, cutouts, or archival collage** so tactile contrast stands out (no frame-blended ghosting).
- **Directional Motion Blur / Smear:** Add 2–4 layered velocity-offset ghost frames (`alpha` tapering down) strictly on **fast incoming whip words / slashes** — never blurry static holds.
- **2.5D / Perspective Polish (without 3D meshes):** Subtle simulated tilt swings (`2°–6°`), scale push-ins (`1.00 → 1.08×` or Better Ideas `1.0 → 1.12×` punch-ins on tension lines), and 2–3 parallax planes create cinema depth cleanly in 2D.

---

## 3. High-Craft Transitions & Cut Rhythm

Choose every cut strictly by **narrative job** — never random transitions:

| Transition | Use When | Execution Rule |
| --- | --- | --- |
| **Hard Cut** | Fast action, beat-sync impact, sharp punch-in (`1.0 → 1.12×`) | Default editorial workhorse (`Vox` / `Better Ideas`). Confidence beats fades. |
| **Match Cut** | Bridging two metaphors/scenes with shared geometry (`0%` barrier → `01` keycap; doc cursor → alarm needle) | Align anchor coordinates + cut at **peak motion velocity** (`TED-Ed`). |
| **Cut on Action** | Mid-gesture continuity (arm dropping, door swinging, chisel slicing) | Split the motion 50/50 across outgoing and incoming shot. |
| **Shape / Mask / Shutter Wipe** | Polarity flip (`Ink ↔ Paper`) or chapter reset | Expanding circle/spotlight cone, directional chisel blade, or vertical shutter (`Kurzgesagt` / `ECHO`). **Keep outgoing shot animating** where possible; never let a half-finished wipe overlap incoming words. |
| **Dynamic Zoom-Through** | Entering a sub-detail or escaping a container | Push into an aperture (timer ring, calendar cell, browser tab) into the next world. |
| **Morph** | Direct conceptual transformation (`90s` ring → hourglass → calendar) | Smooth Bezier vertex/path interpolation; clip interior contents (like sand) strictly inside the transforming boundary. |
| **Dissolve** | Passage of time, flashback, soft montage ONLY | Rare! Never use generic cross-fades as a lazy crutch between ideas. |

- **Physical Prop Reveals (`CGP Grey`):** Pull-down blinds, swinging doors, rolling curtains, and peeling calendar sheets make lists and reveals feel physical.
- **J-Cut / Audio-Visual Glue:** Lead visual hits with restrained tactile foley (`1–3` frames early: keycap click, slash, paper slide, sub drop, clock tick, whoosh — zero comedy SFX) so cuts *feel* propelled and hit high cut-sync.
- **Chapter Reset Tiles (`Kallaway`):** Reset attention cleanly between major chapters with a stark minimalist keycap/number tile (`01`..`05`) + brief breath.

---

## 4. Typography in Motion

- **Type Pairing Discipline:** Stick to **1–2 families** (max 3 with mono metadata) on a strict grid.
  - **ECHO lock:** Display **`Barlow Condensed` (`800/900`)** · Reading/Captions **`Commissioner` (`500/600`)** · Technical/Timestamps/Stamps **`Spline Sans Mono` (`500`)**.
- **One Dominant "Type Boss":** Make hero words **30–60% of visual group height** over tiny crisp connectors (`Built By Matt` / `CGP Grey` initial-letter contrast). Verify hierarchy in the squint test — never stack 5 sizes, 3 accents, outlines, and shadows at once.
- **Word & Hold Budgets (Kinetic Type):**
  - Max **`~6` words** visible at once (`2–4` carry words per line).
  - Phrase hold **`≥ 1.2 s`**; final payoff / CTA largest text **`≥ 1.5 s`**.
  - **Zero orphaned single words**; break lines by spoken meaning (read aloud).
  - Show real readable text within **`0.2 s`** of beat entry — never wireframe placeholder bars.
- **Spacing, Baselines & Padding:**
  - Slightly **open tracking** on short ALL-CAPS mono/kicker labels; **tighten tracking** slightly on massive condensed display headlines.
  - Keep words of one phrase on a **shared baseline**; prefer **flush-left** alignment for structured reading and centered only for monumental hero slams.
  - Highlight boxes (`Signal` strip behind `Ink` type) must budget horizontal padding **inside** `maxW` so the box never clips out of the safe corridor under camera zoom!
- **Real-Plate Contrast:** Require **`≥ 4.5:1`** contrast against the *actual* textured background (`Burnt #A63E24` on Paper when thin Signal text lacks contrast).
- **Caption Ownership Law:** Stylised bottom captions appear **ONLY** over diagram/visual/screenshot shots. Open `kinetic_type` shots carry their own spoken words directly — **zero duplicate bottom subtitle bar.**

---

## 5. Color & Texture Restraint

- **60–30–10 Polarity Rule:**
  - **`60%`** neutral dominant background (`Ink #111110` or `Paper #F4F1EA` — alternate intentionally across beats for rhythm & chapter resets!).
  - **`30%`** supporting neutral structure (body copy, hairlines, dark matte `#1D1D1A` / light rule `#C7C2B7` / muted labels `#A7A39B` / `#5E5B54`).
  - **`10%`** (single aggressive accent — **`Signal #F0784A`**) reserved **strictly** for the changed state, threat, active indicator, or payoff.
- **Visual Weight Polarity:** Place visually heavier dark blocks underneath lighter elements unless intentionally dramatizing top-heavy instability (e.g., guilt stacking upward!).
- **Consistent Shape Kit:** Pick one locked stroke weight hierarchy (e.g., `2px` hairline / `4px` structural / `6–8px` accent) and crisp corner radius (`0–2px` brutalist flat) across every prop in a film.
- **Restrained Texture:** Subtle procedural film/paper grain (`2–5%` opacity) + crisp hairline drafting grid + gentle edge vignette so flat fills feel **printed and tactile**, never sterile MS-Paint plastic and never noisy grunge.

---

## 6. The 5 Pre-Animation Storyboard Checks (`School of Motion`)

Before signing off ANY visual plan or storyboard sheet, pass all 5:
1. **One Beat Per Panel:** Write a specific action verb per panel. If a caption needs *"and then"*, split cause and result into two separate frames.
2. **Consistent Screen Direction:** Trace directional arrows beneath panels so motion keeps logical flow (reverse only for an intentional collision/reversal).
3. **Caption-Blind Readability:** Hide captions and VO — can a stranger tell what touched, changed, tipped, slashed, or flipped purely from shape and silhouette?
4. **Side-by-Side Transition Bridges:** Compare `outgoing END` vs `incoming START` thumbnails to lock shared anchors, wipe directions, and eye-trace coordinates.
5. **Read-Aloud VO Pacing Test:** Speak the line aloud while pointing panel-to-panel; cut/simplify crowded visuals instead of speeding animations past readability.

---

## 7. Required Output Schema (Audits, Redesigns & Storyboards)

When asked to **audit, upgrade, or visually direct** a video:

1. **Verdict Summary:** Honest 3-line diagnosis — what already hits top-1% quality (`KEEP`) vs. the biggest visual drag holding it back (e.g. sparse `16:9` side wings, static low-change beats, weak transition continuity, timid typography scale).
2. **Shot-by-Shot Enhancement Audit Table:**
   - Every shot (`S01..SNN` with timestamp): **`KEEP`** vs **`UPGRADE`**
   - Upgrade tag(s): `[WIDGET/VISUAL]` · `[TYPOGRAPHY]` · `[MOTION/TRANSITION]` · `[16:9 WINGS]` · `[SFX/CUT RHYTHM]`
   - Concrete *why current is weak* → *exact upgraded visual/motion* (no vague adjectives!).
3. **Code-Ready Implementation Path (Canvas 2D / `echo-engine`):**
   - Procedural ambient/wing layers (`x: 0..655`, `x: 1265..1920`)
   - Exact easing/spring constants, stagger ms, frame durations, ghost blur count, zoom ranges, posterized fps zones
   - Exact typography scale/tracking/padding specs (`Barlow Condensed` / `Commissioner` / `Spline Sans Mono`)
   - Transition bridge specs (`outgoing END → incoming START`, wipe type, match-cut anchor, J-cut SFX lead frames)
   - Explicit **`608 × 1080` Shorts-corridor safety check** for every upgrade.
4. **Compilation Storyboard Image(s) — MAX 1 or 2 High-Res `16:9` Sheets:**
   - Clean multi-panel editorial contact sheet(s) showing **ALL new and upgraded frames** (e.g. Sheet 1: first half, Sheet 2: second half).
   - Strictly match exact flat palette (`Ink #111110` / `Paper #F4F1EA` / `Signal #F0784A` + burnt `#A63E24`), zero 3D/glow/stock slop, crisp condensed headlines, subtle composed `16:9` side wings, **thin subtle dashed lines marking the `608×1080` center 9:16 corridor**, and crisp panel labels (`S01 · 0:02`).
5. **Final Self-Audit Checklist:**
   - [ ] Mute test passed on every explanation beat?
   - [ ] Zero consecutive duplicate layouts & intentional `Ink ↔ Paper` polarity flips?
   - [ ] Single focal "visual boss" verified via B&W value-squint logic?
   - [ ] `≤ 6` kinetic words at once, zero duplicate caption bar over `kinetic_type`?
   - [ ] Asymmetric easing, anticipation/follow-through, no overshoot+bounce collision?
   - [ ] Real state change every `~1.25–2.5 s` (no dead frozen holds)?
   - [ ] Match-cut / eye-trace continuity across cuts + J-cut tactile foley noted?
   - [ ] `16:9` wings feel intentional & lush without risking `9:16` Shorts crop safety?
   - [ ] Zero 3D/glow/gradient slop; strict `60-30-10` color restraint?
   - [ ] Compilation storyboard generated (`1–2` sheets max) with legible labels?
