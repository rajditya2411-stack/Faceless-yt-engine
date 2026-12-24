# BGM Engine — Agent Playbook (ECHO & DEXON)

Use `bgm-engine` on **every new ECHO or DEXON video**. It provides deterministic, 48 kHz studio audio synthesized in pure NumPy — **zero funny/comedy/meme sounds**, zero external licensing risk, and automatic voice-band EQ carving (`300 Hz – 3 kHz` dipped `-5.5 dB`) so narration stays razor sharp.

---

## Always distinguish the TWO sound types

| Type | Name in config | Scope | Role |
| --- | --- | --- | --- |
| **Type 1 (`bed`)** | `script.json` → `"bgm": { "bed": "...", "segments": [...] }` | **Whole reel** (`bed`) or **specific script section** (`segments`) | Sets mood, pace, and gravity beneath narration (always sidechain-ducked). |
| **Type 2 (`cue`)** | `story.js` → `cues: [{ t, type, gain }]` | **Exact timestamp** (word, cut, reveal, strike) | Accents one visible state change — never spammed every frame. |

See [CATALOG.md](CATALOG.md) for every bed and cue ID.

---

## Recommended Defaults

### ECHO (Applied Psychology — Spot + Build)
- **Full-reel `bed`:** `echo_pulse` (`-22.5 dB`) — or `echo_drift` (calm reflection), `echo_tension` (stress/procrastination/anxiety traps), `echo_clarity` (practical override/build payoff).
- **Optional `segments`:** Drop `echo_tension` underneath Beat 2–3 (study/trap) or `echo_clarity` underneath Beat 5 (the override payoff).
- **Best `cues`:** `tick_clock`, `heartbeat_sub`, `switch_toggle`, `metal_latch`, `paper_slide`, `ink_mark`, `glass_chime`, `strike_slash`, `whoosh_tight`, `riser_short`, `sub_drop`, `resolve_tone`.

### DEXON (AI & Tech Newsroom — Receipts & Verdicts)
- **Full-reel `bed`:** `dexon_newsroom` (`-21.5 dB`) — or `dexon_benchmark` (specs/repos/comparisons), `dexon_verdict` (gated launches/skeptical endings), `dexon_signal` (deep-dives).
- **Optional `segments`:** Swap in `dexon_verdict` (`-22 dB`) right on *"The catch?"* / invite-only gate section.
- **Best `cues`:** `shutter_snap`, `wipe_clean`, `card_deal`, `scan_sweep`, `cursor_click`, `key_tick`, `type_mech`, `data_ping`, `glitch_micro`, `hit_verdict`, `slam_stamp`, `terminal_lock`, `sub_drop`, `boom_soft`.

---

## How to Wire in a Project

### 1. `script.json` (Type 1 — Full-Reel Bed + Optional Section Segments)
```json
{
  "foley": true,
  "bgm": {
    "bed": "dexon_newsroom",
    "bed_gain_db": -21.5,
    "segments": [
      { "id": "dexon_verdict", "at": 33.1, "end": 52.4, "gain_db": -22.0, "fade": 0.4 }
    ]
  }
}
```
Set `"bgm": { "bed": "none" }` (or omit `"bgm"`) for pure dry voice + SFX cuts.

### 2. `story.js` (Type 2 — Targeted Cue SFX)
```js
cues: [
  { t: 0.05, type: 'card_deal', gain: 0.35 },
  { t: wordCue('deeper.', 2), type: 'sub_drop', gain: 0.42 },
  { t: wordCue('Critical', 6), type: 'hit_verdict', gain: 0.40 },
  { t: wordCue("It's", 7), type: 'strike_slash', gain: 0.32 },
]
```
Both `echo-engine/scripts/render.py` and `minimalism-engine/scripts/render.py` automatically load any cue ID from `bgm-engine/registry.json` via `shared/earshot_sfx.py` and mix `bgm` cleanly under narration with sidechain ducking + 2-pass `-14.0 LUFS / -1.5 dBTP` mastering.

---

## Mixing Rules
1. **Voice is always king, but BGM must stay listenable:** Beds sit around **`-16` to `-18 dB`** RMS before gentle sidechain ducking (`threshold=0.03:ratio=2.8`), never buried past `-24 dB` + heavy `ratio=6` ducking.
2. **Keep Type-2 cues un-ducked and audible:** Place `cue` hits only on meaningful state changes (~`1` cue every `2–4 s`, never every caption pop), peaking roughly `-10` to `-14 dB` (never crushed under the BGM sidechain compressor).
3. **Zero comedy SFX:** Never add boings, laugh tracks, vine booms, airhorns, cartoon pops, or slapstick sounds.
4. **No `.mp4` or `.wav` clutter in Git:** Synthesized WAV caches live only in `bgm-engine/.cache/` (gitignored).
5. **CLI preview:**
   ```powershell
   python bgm-engine/engine.py list --channel dexon
   python bgm-engine/engine.py library-list --channel echo
   python bgm-engine/engine.py bed echo_pulse --duration 35 --out bgm-engine/.cache/test_bed.wav
   python bgm-engine/engine.py cue hit_verdict --out bgm-engine/.cache/test_cue.wav
   python bgm-engine/engine.py cue hit_verdict --backend earshot --out bgm-engine/.cache/test_cue_es.wav
   ```

See [EARSHOT.md](EARSHOT.md) for the embedded `Leonxlnx/earshot` 1.0.0 integration (`earshot-doctor`, `earshot-make`, `earshot-sfx`, `earshot-kit`).
