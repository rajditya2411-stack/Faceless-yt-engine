# Earshot Integration (`bgm-engine`)

[Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) **1.0.0** is installed locally at `bgm-engine/vendor/earshot/` (gitignored) and installed editable into `C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe` (replacing an older broken editable link).

## What Earshot Adds (Zero ML Model Downloads Required)
- **922 catalogue designs** (`earshot make` / `earshot sounds`), including **309 learned from 692 CC0 public-domain recordings** — rendered dynamically in code with fresh noise and zero shipped audio files.
- **252 film SFX bank entries** (`earshot sfx`), including **183 forge v2**, **51 launch-film 0.4** (`ui_pop`, `knock`, `cut_hit`, `mallet`, `drip`, `shutter`, `reverse_swell`), **3 kalimba plucks**, and **15 CC0-fitted sounds** (`fit/click/floss_lid`, `fit/snap/switch_flip`, `fit/tick/domino`, `fit/key/medium`, `fit/whoosh.short/bamboo_swish`, etc.).
- **99 cookbook recipes** (`earshot recipe --list`) for composite sounds.
- **4 curated kit presets** (`calm`, `crisp`, `minimal`, `launch`) — recommended defaults:
  - **DEXON (`minimalism-engine`):** `launch` (music-led, tight mid-register hits, shutters, ticks).
  - **ECHO (`echo-engine`):** `calm` (tactile, restrained real-world foley).

## Architecture
- `bgm-engine/earshot_bridge.py` — wraps `earshot.make`, `earshot.forge.bank`, `earshot.sounds`, and `earshot.forge.kit`, and maps all 31 `bgm-engine` Type-2 cues (`CUE_TO_EARSHOT`) to non-comedy earshot sounds.
- `bgm-engine/engine.py` — exposes:
  - `cue <id> --backend numpy|earshot|auto --out <wav>` (defaults to `numpy` for exact determinism; `auto` prefers earshot and falls back to NumPy).
  - `earshot-doctor`
  - `earshot-list [--source bank|catalogue] [--category C] [--kind K] [--search Q]`
  - `earshot-make "<prompt>" --out <wav> [--dur S] [--seed N] [--mono]`
  - `earshot-sfx <bank_id> --out <wav> [--dur S] [--apex S] [--pitch P] [--seed N] [--mono]`
  - `earshot-kit <calm|crisp|minimal|launch> --out-dir <dir>`
  - `library-list [--channel dexon|echo]`
- `shared/earshot_sfx.py` — already picks up `earshot.make.make` automatically for legacy foley cues (`shutter`, `type`, `bell`, `whoosh`, `thump`, `cash`, `stamp`).

## Quick Examples
```powershell
$py = "C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe"
& $py bgm-engine/engine.py earshot-doctor
& $py bgm-engine/engine.py cue hit_verdict --backend earshot --out bgm-engine/.cache/hit.wav
& $py bgm-engine/engine.py earshot-sfx cut_hit/punch --mono --out bgm-engine/.cache/punch.wav
& $py bgm-engine/engine.py earshot-make "a crisp mechanical switch toggle" --mono --out bgm-engine/.cache/sw.wav
& $py bgm-engine/engine.py earshot-kit launch --out-dir bgm-engine/.cache/kit-launch
```

## Optional Listening Extra
Base install handles all sound **making** on CPU with zero models. To enable listening/critique tools (`describe`, `match`, `timeline`, `critique`, `sheet`):
```powershell
& $py -m pip install torch --index-url https://download.pytorch.org/whl/cpu
& $py -m pip install -e "bgm-engine/vendor/earshot[listen]"
& $py -m earshot doctor --fetch   # ~1.1 GB download / 2.2 GB on disk
```

## Reinstalling on a Fresh Machine
```powershell
git clone https://github.com/Leonxlnx/earshot bgm-engine/vendor/earshot
C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe -m pip install -e bgm-engine/vendor/earshot
```
