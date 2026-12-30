# The Dry Footprint — Part 2 (Three.js Production)

- **Series:** Selwick Stories — `robloxweek1.json` (`story_id: 1`, `part: 2`)
- **Project slug:** `character-engine/roblox/the-dry-footprint-p2-threejs`
- **Channel / Profile:** Roblox vertical short (`9:16`, `1080 × 1920`, `30 fps`), single narrator + silent block-actor performances
- **Renderer:** `threejs` (`renderProfile: "production"`, capture `720 × 1280` → FFmpeg `1080 × 1920`)
- **Quality format:** `character-roblox-3d-v1`
- **Defaults preserved:** WebGL default unchanged; all Part 1 projects (`the-dry-footprint-p1`, `the-dry-footprint-p1-codex`, `the-dry-footprint-p1-improved`) and deliveries kept intact.
- **Source rights:** User-supplied `robloxweek1.json` (`story_id: 1, part: 2`). Original Selwick cast and locations.

## Story Structure
- **Objective:** Kiran follows the bone-dry footprints inside his boarding house to uncover who wore his yellow raincoat and left the midnight trail.
- **Obstacle:** The trail bypasses his own room (`2`) and leads up to Edda's padlocked attic, where the town's rain-ghost superstition predicts dread.
- **Reveal / Clue Payoffs:**
  1. Two flat rectangular heel-less iron boot-plates glowing red-orange on Edda's attic coal stove (`S04` — payoff to Part 1 Clue #2).
  2. A dredge-boat debt warrant bearing `KIRAN — PRINT SHOP`, stamped bold crimson `VOID` (`S05` — payoff to Part 1 Clue #1).
- **Choice / Turn:** Edda enters with soaking-wet boots holding Kiran's frayed yellow oilskin coat (`S06`); flashback shows her stamping hot iron plates to force Selwick to stare at the cobbles (`S07–S08`); Malik hears Kiran splash at the Fish Sheds and deliberately turns his lantern away while sliding a ferry pass (`S09`).
- **Visible Ending State:** Kiran leaves aboard the dawn boat wearing the yellow oilskin coat while one last bone-dry footprint steams on Slip End pier under Edda's distant amber lantern (`S10` — callback to Part 1 `S01`).

## Cast & Continuity
| Role | Catalog Model | Scale | Voice | Continuity Notes |
|---|---|---|---|---|
| **Kiran** | `kiran` (`models/kiran.glb`) | `0.89` | `am_michael` (Kokoro, matches Part 1 `voiceover.py`) | Brick-red jersey & cream cap (`S01–S06`); wears vivid frayed yellow oilskin coat (`S08–S10`) |
| **Edda** | `edda` (`models/edda.glb`) | `0.80` | Silent | Silver low bun, round glasses, slate coat; carries yellow oilskin coat in `S06`, wears wet boots |
| **Malik** | `malik` (`models/malik.glb`) | `0.90` | Silent | Coiled hair, beard, blue/yellow-trimmed utility vest; turns brass lantern away in `S09` |

## Sets: Reused vs. Built Locally
- **Reused Sculta set (`selwick`, pinned `9377d1a8251041338282a48cc1867eb1`, variant `street`):** `S07` cobblestone stamping proof, `S08` rainy Selwick lane twist payoff, `S09` Fish Sheds gate passage.
- **Built locally in `sets-p2.js`:** Boarding-house hallway + Door `2` (`S01–S02`), Attic landing + swinging padlock (`S03`), Edda's Attic Workroom + coal stove + red-hot boot plates + warrant (`S04–S06`), Slip End pier + departing boat + Cistern Hill lantern (`S10`).

## Hardest-Shot Preview Scope
Frames `480–919` (`16.0–30.67 s`, 440 frames): covers **S04b red-hot boot plates**, **S05 `KIRAN / VOID` warrant**, and **S06a–b whip-spin + Edda doorway reaction**.

## Publishing Boundary
Candidate staged through Gateway for user review. Publishing and approval remain with the user.
