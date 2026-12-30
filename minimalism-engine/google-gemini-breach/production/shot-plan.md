# Shot Plan — `google-gemini-breach`

- **Profile:** DEXON · `minimalism` · `dexon-editorial-v1` · `16:9` inside `1080×1920 @ 30 fps`
- **Tone:** `serious` (breaking SEC Item 1.05 disclosure, zero humor, zero comedy SFX)
- **Visual Priority (`Real SS → Kinetic Type → 0 AI B-roll`):** `4` real 2× retina captures (*The Hacker News* Dec 29, Alphabet SEC Form 8-K cover + `Item 1.05`, Google Security Blog), **0 generated AI B-roll**, `2` open kinetic-type beats (`S04_pivot`, `S08_closer`).
- **Audio:** Habib `1.08×` (`39.885 s`, `120` words ≈ `180 WPM`), `dexon_newsroom` (`-21.5 dB`) → `dexon_verdict` (`@ 22.8 s`, `-20.0 dB`) + un-ducked Type-2 SFX cues.

| Shot | Time | Source Class | Polarity / Layout | Viewer Question & Visible Change | Caption Owner / Style |
| --- | --- | --- | --- | --- | --- |
| `S01_hook` | `0.00–4.92` | `real_ss` | Dark `#111110` · Top headline + Gemini hero | THN Dec 29 headline highlights `Christmas` + `Gemini 4`, redaction stamp `[ ONE WORD ]` appears on `dodging one word` | `editorial` (`vermilion`) |
| `S02_sec_filing` | `4.92–17.45` | `real_ss` (dual split) | White `#FFFFFF` · Asymmetric left SEC 8-K cover + right Google Blog para | Official Alphabet Form 8-K cover left; right panel zooms through `employee credential` → `Gemini 4 Hydrogen` → `Gemini 4 Carbon` + 2 crisp model pills (`CARBON` / `HYDROGEN`) | `focus` (`cobalt`) |
| `S03_torrent` | `17.45–22.65` | bespoke forensic meter | Beige `#E6D3B5` · Horizontal viral claim card | Live `5 TB` torrent bar labeled `VIRAL CLAIM · X / REDDIT` + pulsing `UNVERIFIED` stamp + `WEIGHTS LEAKED?` skepticism readout | `focus` (`vermilion`) |
| `S04_pivot` | `22.65–25.12` | `kinetic_type` | Dark `#111110` · Open kinetic slam | `HERE'S THE PART / NOBODY'S CALLING OUT.` (zero duplicate caption bar) | `captionOwner: 'motion'` |
| `S05_exact_filing` | `25.12–28.60` | `real_ss` + **live `CTRL+F` audit** | White `#FFFFFF` · Real SEC Item 1.05 strip + dual forensic bars | Real SEC `Item 1.05` zoomed into `"copies of code"` + **live DOM-verified word-count bars**: SEC 8-K `"code": 3` vs **`"weights": 0`** · Google Blog `"code": 2` vs **`"weights": 0`** | `focus` (`cobalt`) |
| `S06_code_vs_weights` | `28.60–34.10` | bespoke mechanism | Beige `#E6D3B5` · Side-by-side blueprint vs neural matrix | Left wireframe blueprint (`CODE` = architecture/scaffolding) vs Right glowing dense 8×8 neural weight matrix (`WEIGHTS` = trained brain · offline clone), flipping Vermilion on `never once deny` → `clone offline` | `editorial` (`vermilion`) |
| `S07_malware_warn` | `34.10–36.85` | bespoke warning plate | Dark `#111110` · Centered hazard bar + strike | `5 TB "GEMINI WEIGHTS" TORRENT` slashed through in Vermilion → `DO NOT DOWNLOAD · HIGH MALWARE RISK` | `focus` (`vermilion`) |
| `S08_closer` | `36.85–39.885` | `kinetic_type` | White `#FFFFFF` · Open kinetic debate closer | `IF THE WEIGHTS ARE SAFE,` → `WHY WON'T GOOGLE SAY` + hollow blinking redaction slot filling with **`WEIGHTS?`** | `captionOwner: 'motion'` |

## Quality Target (Beat `adalflow-pypi-backdoor`)
- **Zero adjacent matching dominant rectangles** (every cut changes geometry + polarity: `Dark 2-stack → White L/R split → Beige wide horizontal → Dark open kinetic → White strip+dual counters → Beige 2-column matrix → Dark hazard bar → White open kinetic`).
- **Tight `qualityCues` bounds** targeting the exact high-contrast snapping element on every shot (`0.40 <= by - at <= 1.15`).
- **Target:** Quadruple `100.0`, `findings: []`, `rounded_paths_observed: 0`, `blackdetect: 0`, `-14.0 LUFS`.
