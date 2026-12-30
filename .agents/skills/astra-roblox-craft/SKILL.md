---
name: astra-roblox-craft
description: High-craft WebGL2 Roblox reel production standard distilled from side-by-side frame audits of Codex's The Dry Footprint (115 MB, 17 Mbps) vs. blocky drafts. Enforces procedural grain, wet puddle roughness, PCF shadows, high-segment hardware, articulated props, fast macro insert cutting, hand-to-prop contact, 4-pass atmospheric weather, and costume/expression discipline.
---

# Astra Roblox Craft — Cinema-Grade WebGL2 Reel Standard

Apply this skill whenever building or upgrading a hero Roblox / Selwick WebGL2 reel. It exists to eliminate flat boxes, jagged props, cropped actors, unreadable clues, and dead static holds discovered in the `the-dry-footprint-p1` 3-way frame audit (`Codex 115 MB` vs `OG 17.9 MB` vs `Neon 14.8 MB`).

---

## Required straight limbs

The [Roblox straight-limb rule](../roblox-reels/SKILL.md#required-straight-limbs) applies to every hero reel. Keep one straight rigid block per arm and leg, with motion at the shoulder or hip. Reblock prop contact, steps and stunts around that geometry. Check the most exposed gait pose and the contact frames at phone size. Advanced lighting, expressive faces and articulated door or prop hardware can stay.

## 1. Modular File Architecture (Never Dump Everything Into One Monolith)

Split every hero episode cleanly into:
- `storm.js` (or `lighting.js`) — Custom WebGL2 program with shadows, procedural grain, wetness, normal mapping, and `stageLevel` 8-stage debug support.
- `sets.js` — Architectural set builders with real moldings, pilasters, mullions, door trims, bevels, and hollow 4-segment wall openings.
- `weather.js` — Screen-space 2D composite layer (bloom, frosted glass refraction, layered steam, breath puffs, impact spray, depth-varied parallax rain, diegetic paper/stamp overlays).
- `scene.js` — Tight cut list (`15–20+` cuts for `~52 s`, avg `2.5–3.5 s`/shot), camera math, `perform()` blocking, and prop state curves.
- `score.py` / `mix.py` — 3-layer spatial audio (`voice` + `weather/room bed` + `action-locked foley & tension sub-drone`) mastered to `-14 LUFS / -1.5 dBTP`.

---

## 2. Shader & Surface Quality Floor (Kill Plastic Boxes Forever)

Never ship untextured flat RGB faces on hero reels:
1. **3×3 PCF Shadow Map (`sampler2DShadow depthMap`):** Cast real crisp-yet-soft shadows from lanterns, doorways, walls, and actors (`visibility(N)` with smooth frustum edge fade).
2. **Procedural Micro-Grain & Brushed Graze:** Break up every non-actor surface in the fragment shader:
   ```glsl
   vec2 s = abs(N.y) > .6 ? p.xz : vec2(p.x + p.z, p.y);
   vec2 cell = floor(s * 267.);
   float speck = fract(52.982 * fract(dot(cell, vec2(.06711056, .00583715))));
   float graze = sin(23. * s.x + 1.6 * sin(s.y * 10.)) * sin(43. * s.y + s.x * 6.);
   if (figure < .5) color *= .92 + .17 * speck + .045 * graze;
   ```
3. **Wet Horizontal Puddle Roughness Mask:** Keep vertical walls matte; make horizontal rain-hit treads/cobbles mirror-wet in irregular sine-wave pools (`rough = mix(max(.08, rm.x), .09, rain)`).
4. **Warm/Cool Key Contrast:** Cold slate-blue storm fill (`night: 0.85–0.94`) vs. motivated warm amber practical point lights (`#ff982f`, inverse-square falloff) + subtle actor silhouette rim light.

---

## 3. Geometry & Prop Standards (Zero Pixel-Block Hardware)

- **Smooth Hardware:** Circular rings (knockers, pipes, tanks, rims) MUST use smooth high-segment lathe/torus/cylinder geometry (`≥ 24–32` smooth-normal segments) with specular brass/steel roughness — **never** `12–16` disjoint square `box()` cubes arranged in a ring.
- **Architectural Framing:** Every doorway and window needs:
  - **4 separate wall segments** around a physically hollow opening (never drop actors behind a solid wall box).
  - **Beveled jambs, pilasters, top lintels, projecting sills, and window mullions.**
  - **Pleated curtains:** Multiple vertical alternating-depth ribs with warm seam light bleeding through the center crack before closing.
- **Costume & Clue Craft:**
  - **Clue Ledgers / Documents:** Dedicated **macro top-down insert** projecting crisp diegetic typography (e.g., `PORT DEBTS`, tilted red `VOID` stamp border, red stamp handle).
  - **Fabric Swatches:** Render frayed edges (`20+` randomized fringe threads), stitch stripes, and brass rivets/pins.
  - **Bone-Dry Footprints:** Pale matte speckled surface (`lit` slightly elevated, `rough` high, `gloss: 0`) paired against mirror-wet dark stone, plus optional lagging translucent wet boot shadow for clue contrast.
  - **Hero Raincoat / Silhouette Props:** Include collar, placket seam, deep dark hood void, raised gloved hand with **distinct dark finger silhouettes** (never a flat yellow rectangle overlapping door wood).

---

## 4. 2D Atmospheric Weather & Glass Stack (`weather.js`)

Run in strict back-to-front order inside `overlay(ctx, f, state)`:
1. **Diegetic surface ink** (projected stamps, ledger text, signage).
2. **Additive lamp bloom (`globalCompositeOperation = 'screen'`):** Distance-scaled radial gradients (`min(455, 737 / z)`).
3. **Frosted glass refraction (strictly clipped to pane):** Translucent fog base that **progressively clears where a hand presses (`1 - 0.87 * k`)** + `400+` subtle vertical scrolling streak ticks.
4. **Layered rising steam / breath:** `12–16` staggered soft radial puffs curling upward along sine drift (never 2 hard white lines).
5. **Impact droplet spray:** `60–100` gravity-arcing radial particles (`y - q * vy + g * q * q`) firing exactly on the physical slam frame.
6. **Depth-varied parallax rain:** `200–260` thin diagonal streaks with varied speed, length, and opacity (`0.05–0.24`).

---

## 5. Cinematography, Acting & Editing Discipline

- **Shot Rhythm:** Use **`15–20+` crisp purposeful cuts** over `~50–55 s`: Alternate Wide Canyon Establishing → Curtain/Prop Action → Dedicated Macro Clue Insert → Over-the-Shoulder → Face Reaction Close-Up → Macro Hand-to-Prop Contact → Reveal Push-In.
- **Face & Expression Check:** Every tense close-up MUST show readable eyebrows/eyes and `worried: true` (inverted mouth) — **never** leave a cheerful default smile during dread.
- **Hand-to-Prop Contact Verification:** Check physical contact (hand on rail, palm on glass, key in lock) from close-up macro shots; verify glove/wrist clearance against jambs.
- **Camera Distance Rule:** Before encoding, visually verify every actor sample frame — **zero accidental mid-chest crops or camera-inside-torso frames**.
- **Safe Captions:** Max width `≤ 610 px` at `720×1280`, short 3–6 word chunks, placed cleanly inside mobile safe zones (`y ≤ 968–1040`) and off faces, footprints, and clue inserts.
- **Zero Console Errors:** Always include `<link rel="icon" href="data:,">` in `index.html`.

---

## 6. Mandatory Pre-Encode Gate

1. Build and inspect the **8-stage visual layer sheet** (`layers.jpg`) + **contact sheet** (`contact.jpg`) across all cut midpoints.
2. Run **`python -B -m pipeline.shot_match`** against the **1–2 compiled Nano Banana shot sheets** (`.agents/rules/shot-sheets.md`). Inspect `baseline.png` and enlarged `features-*.png` crops.
3. Verify `stride` safety on walks > 1 m (use multi-step periodic leg cycles instead of single-stride `walkToStop`).
4. Encode at high visual fidelity (`1080×1920`, `30 fps`, `h264 yuv420p`, `crf 16–18` or high bitrate for rich rain/grain detail without macroblocking, `-14 LUFS / -1.5 dBTP` AAC `192k`).

## Experimental cinematic route

Apply these shot, silhouette, material and contact checks on both routes. For a requested Three.js study use the [cinematic master skill](../threejs-roblox-cinematic/SKILL.md) for authoring and the shared renderer for lighting. Avoid duplicating shader effects in canvas overlays. Keep WebGL production defaults pending user approval.
