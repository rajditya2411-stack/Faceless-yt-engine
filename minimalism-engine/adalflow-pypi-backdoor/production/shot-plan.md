# Shot Plan — `adalflow-pypi-backdoor`

- **Profile:** DEXON · `minimalism` · `dexon-editorial-v1` · `16:9` inside `1080×1920 @ 30 fps`
- **Tone:** `serious` (breaking software supply-chain attack)
- **Visual Priority (`Real SS → Kinetic Type → 0 AI B-roll`):**
  - `real_ss`: **6** distinct 2× retina primary captures (*The Hacker News*, `github.com/SylphAI-Inc/AdalFlow`, *StepSecurity* Compromised Table, What-It-Steals Table, Step 6 Persistence, Recovery Steps)
  - `kinetic_type`: **2** open motion-owned beats (`S05_worse`, `S09_verdict`) — `captionOwner: 'motion'`, zero duplicate caption bars
  - **Generated AI B-roll: `0`**
- **Audio:** Habib `1.14×` (`38.501 s`, `98` Whisper words / `110` spoken tokens ≈ `173 WPM`), `dexon_signal` (`-21.5 dB`) → `dexon_verdict` (`@ 24.5 s`, `-20.5 dB`) + un-ducked Type-2 SFX cues.

| Shot | Time | Source Class | Viewer Question | Surface / Polarity | Visible Change on Spoken Cue | Caption Owner / Style |
| --- | --- | --- | --- | --- | --- | --- |
| `S01_hook` | `0.00–4.08` | `real_ss` | What happened? | Dark `#111110` | THN headline (`9 AdalFlow Releases` + `Survive Uninstallation`) highlights on `Python`/`stealer` + peeling `>>> import adalflow` visual (left of ads) + `DEC 24 · PYPI` badge | `editorial` (`vermilion`) |
| `S02_what_is_adalflow` | `4.08–9.42` | `real_ss` | What even is AdalFlow? | White `#FFFFFF` | Official GitHub README banner + right-rail `Release v1.1.4 [Latest]` + 3 plain-English pills (`CHATGPT`, `CLAUDE`, `GEMINI`) lighting on spoken words | `focus` (`cobalt`) |
| `S03_poisoned_updates` | `9.42–18.48` | `real_ss` + bespoke bar | Which versions were bad and where? | Beige `#E6D3B5` | StepSecurity `The Compromised Package` row (`1.1.5–1.1.13 Compromised. Removed from PyPI.`) + live 9-block version stamp strip (`1.1.5`→`1.1.13`) + `PYPI` tag | `focus` (`vermilion`) |
| `S04_import_steal` | `18.48–25.00` | bespoke mechanism + `real_ss` | How did `import` steal secrets? | Dark `#111110` | Animated `>>> import adalflow` fires orthogonal sweep into 4 vault chips (`AI API KEYS`, `CLOUD LOGINS`, `SSH KEYS`, `GIT TOKENS`) → `EXFILTRATED`, plus StepSecurity `What it steals` receipt strip | `editorial` (`vermilion`) |
| `S05_worse` | `25.00–25.82` | `kinetic_type` | Why is it worse? | White `#FFFFFF` | Open kinetic punch `WORSE?` inside Vermilion bar, zero duplicate caption bar | `captionOwner: 'motion'` |
| `S06_uninstall_persists` | `25.82–27.30` | `real_ss` + bespoke strike | Why didn't uninstalling help? | Beige `#E6D3B5` | StepSecurity `Step 6: Persistence` highlighting `zzzz_adlrt.pth` + `keeps running after adalflow is uninstalled`, beside `pip uninstall` strike chip leaving `.pth` alive | `focus` (`vermilion`) |
| `S07_safe_version` | `27.30–31.18` | `real_ss` + Stitch `beforeAfter` | What's the safe version? | White `#FFFFFF` | StepSecurity `1.1.4 Clean. Last release that matches the repository.` highlighted in Cobalt above `beforeAfter` (`1.1.5–1.1.13` → `==1.1.4`) | `focus` (`cobalt`) |
| `S08_rotate_wipe` | `31.18–35.38` | `real_ss` | What do I do if affected? | Dark `#111110` | StepSecurity `Recovery Steps` zooming cleanly into Steps `3–4` (clean machine rotate + rebuild) above 2 Cobalt action plates | `editorial` (`cobalt`) |
| `S09_verdict` | `35.38–38.501` | `kinetic_type` | What's the takeaway? | Beige `#E6D3B5` | Open kinetic `STOP AUTO-UPDATING AI PACKAGES.` + strike rule → `PIN YOUR VERSIONS.` slab + `adalflow==1.1.4` mono footer | `captionOwner: 'motion'` |

## Hardest-Beat Comparison (`S04_import_steal` & `S03_poisoned_updates`)
- **Chosen:** Bespoke `import adalflow` orthogonal exfiltration sweep paired with compact StepSecurity receipt bar (`S04`), and cropped table + live 9-version stamp rail (`S03`).
- **Rejected:** Full-table dense screenshot alone — unreadable at `270×480` phone size without zooming past the `1.1.5–1.1.13` count.
- **Lessons applied:**
  - *Blunder #01 / #05:* Zero repeated centered card layouts — flips polarity + layout on every single cut.
  - *Lesson #06:* Pixel-verified highlight rects from source PNGs; `markRect`/highlight band draws strictly over measured text lines.
  - *Lesson #07:* `0` generated AI B-roll — every claim backed by real 2× retina captures or clean kinetic typography.
