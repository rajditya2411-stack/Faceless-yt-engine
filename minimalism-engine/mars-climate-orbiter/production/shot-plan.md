# Shot Plan — Video 26: The $125 Million Metric Conversion Mistake

- **Premise & Throughline:**
  - **Opening Promise:** A single unit mix-up destroyed a $125 million Mars spacecraft.
  - **Payoff:** Because ground software sent imperial `lbf·s` to metric `N·s` navigation software for 9 months, the Mars Climate Orbiter dipped to ~57 km and burned up—so NASA engineers still double-check their math today.
  - **Recurring Visual:** The Mars Climate Orbiter vector schematic (`orbiterProp`) + unit badge (`lbf·s` vs `N·s`), carried from S01 (intact hero) → S02 (orbital transit) → S03 (data packet handoff) → S05 (57 km atmospheric burnup) → S06 (loop reset).
  - **Engine & Format:** `minimalism` · `characterless` (`coolAlabaster` + `obsidianEmerald`, Stitch `Swiss Editorial Analytics` aesthetic).

## Alternatives Considered

1. **Opening (S01):**
   - *Option A:* Text-only `$125M` stat card with a warning badge.
   - *Option B (Chosen):* Hero Mars Climate Orbiter schematic inside an editorial telemetry frame, `$125,000,000` count-up, `MISSION LOST` stamp on `"destroyed"`, and bottom `lbf·s` vs `N·s` unit pills. Lets the viewer immediately see *both* the spacecraft and the unit mismatch at phone size.
2. **Hardest Explanation (S03 — Imperial vs Metric Mismatch):**
   - *Option A:* Static `swissSplitCompare` table listing Lockheed = Imperial, NASA = Metric.
   - *Option B (Chosen):* Dark-mode (`obsidianEmerald`) two-column split with a **live tracked packet transfer** (`lbf·s` packet moving from Lockheed Martin Ground SW into NASA JPL Navigation), where the receiver interprets `1.00` as `N·s` instead of `4.45 N·s`, triggering a `4.45× ERROR` badge on `"metric"`. Makes the *mechanism* of the mix-up visible rather than just stating two labels.

## Shot List

| Shot | Range (s) | Viewer Question | Focal Object & Grouping | Framing / Camera | Start → End State | Spoken Cue (`Wd`) | Transition | Sound / Silence | Source | Observable Review Check |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **S01** | `0.00–5.21` | What was destroyed and why? | `orbiterProp` + `$125M` telemetry card + `lbf·s / N·s` split pills | `coolAlabaster`, center hero `844×540`, `zoom 1→1.07` | Intact orbiter + `$0→$125M` → `MISSION LOST` stamp + unit pills | `unit(0.28)`, `destroyed(1.06)`, `$125(2.16)` | Hard start (0s hook) | `click` at 0.28s, `thud` at 1.06s | Original `orbiterProp` + `editorialCard` | `$125,000,000`, `MISSION LOST`, and orbiter readable at phone size; clear of captions (`y < 1360`). |
| **S02** | `5.21–12.38` | When and why did NASA launch it? | Earth-to-Mars orbital transfer arc + `DEC 1998` mission card | `coolAlabaster`, top spec + wide orbital canvas, `zoom 1→1.08` | Earth launch pad → orbiter travels arc to Mars weather ring | `launched(7.94)`, `Mars(8.58)`, `weather(11.44)` | `sharedAxisCut` (`y`, `-1`) | `whoosh` at 7.94s, `pop` at 11.44s | Original orbital diagram + `editorialCard` | Orbiter clearly leaves Earth and reaches Mars orbit ring; dates `DEC 1998` legible. |
| **S03** | `12.38–20.43` | How did the unit mix-up happen? | Lockheed `lbf·s` card → `trackedArtifactTransfer` → NASA `N·s` card | `obsidianEmerald`, two-column split + bottom ratio bar, `zoom 1→1.06` | Empty link → `lbf·s` packet crosses into `N·s` → `4.45× ERROR` | `imperial(15.00)`, `metric(19.18)` | `evidenceShutter` (`x`) | `slide` at 15.00s, `thud` at 19.18s | `trackedArtifactTransfer` + `editorialCard` | Viewer sees `1.00 lbf·s` arrive as `1.00 N·s` (missing `× 4.45`) on `"metric"`. |
| **S04** | `20.43–27.20` | Why didn't anyone notice for 9 months? | 9-month progress strip + diverging trajectory plot (`150 km` vs `57 km`) | `coolAlabaster`, top timeline + `844×480` plot, `zoom 1→1.09` | 0% cruise → 9-month bar fills while actual path drifts below target | `nine-month(22.56)`, `calculations(24.74)`, `course(26.58)` | `sharedAxisCut` (`x`, `1`) | `click` at 22.56s, `riser` at 24.74s | `progressBar` + custom trajectory plot | Dashed teal target (`150 KM`) clearly separates from rose actual path (`-93 KM`). |
| **S05** | `27.20–34.73` | What happened on Sept 23, 1999? | Altitude ladder (`150→57 km`) + Mars atmosphere burnup `orbiterProp` | `obsidianEmerald`, asymmetric 2-col (`400` + `420`), `zoom 1→1.12` | Probe at 150 km → drops to 57 km, shockwave & debris burst | `dipped(30.96)`, `low(31.60)`, `burned(33.54)` | `transition.iris` | `whoosh` at 30.96s, `boom` at 33.54s | Original altitude gauge + `orbiterProp` burnup | Altitude marker visibly crosses `80 KM LIMIT` to `57 KM`; `SIGNAL LOST` legible. |
| **S06** | `34.73–38.28` | What changed afterward? | 3-row unit verification checklist + loop orbiter badge | `coolAlabaster`, centered `844×460` checklist, `zoom 1→1.05` | Unchecked rows → sequential `[VERIFIED]` checks + clean loop hold | `engineers(35.06)`, `double-check(35.94)`, `math(36.80)` | `sharedAxisCut` (`y`, `1`) | `pop` at 35.94s, `click` at 36.80s | `editorialCard` + `orbiterProp` | All 3 checks resolve before 37.8s; end frame flows cleanly into S01. |

## Lessons Applied

- **Video 17 (No 3-Widget Slideshow):** Every shot uses a distinct layout (hero prop, orbital arc, split packet handoff, divergence plot, altitude+burnup asymmetric 2-col, checklist). Canvas spans `844–888px` width; all 6 shots have active camera zoom.
- **Video 12 (Minimalism Identity):** Strictly `coolAlabaster` / `obsidianEmerald`, `1px` hairlines, soft card elevation, dark pill captions.
- **Video 23 (Within-Shot Motion & Transitions):** Every shot has continuous cue-driven animation *and* deliberate transitions (`sharedAxisCut`, `evidenceShutter`, `iris`) between beats.
