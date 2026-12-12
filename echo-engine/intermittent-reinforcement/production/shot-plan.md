# Shot Plan — ECHO: Intermittent Reinforcement

- **Premise & Throughline:** Unpredictable replies (`4m -> 19h -> 2m`) hijack reward anticipation harder than steady affection. `MSG-01` (`"Hey, free tonight?"`) stays fixed while its arrival interval drives the slot-machine reel.
- **Engine & Voice:** `echo` (`1920×1080` Canvas 2D inside `1080×1920` letterbox), cloned `nishi` voice (`30.71 s`, `66` words).
- **Two Staging Options for Hardest Beat (`S04_Mechanism`):**
  1. *Chosen:* Fixed `MSG-01` card on left + sequential `4m` / `19h` / `2m` gap nodes + live Canvas 2D 3-reel variable-reward slot wheel + anticipation spike meter on right (reads immediately on mute).
  2. *Rejected:* Plain comparison table of steady vs erratic dates without a spinning slot-machine mechanism.
- **Anti-Repeat vs `confirmation-loop` (`render-u1qoo2qr`):** No right-side filter/weight stack or `evidenceStack` + `binarySplitVerdict`. Uses sequential gap cards + 2D slot reel + `shutterWipe` reveal.

| Shot | Window | Owner | Layout | Focal Action & Cue | Review Check |
| --- | --- | --- | --- | --- | --- |
| `S01_Hook` | `0.00–6.04s` | `motion` | `editorial` | `phone` (`3 DAYS LATER`) + `brutalTypographicHook` (`flipped`) | Hook reads at phone size; `MSG-01` clear at `0.16s` |
| `S02_Bridge` | `6.04–8.70s` | `ordinary` | `split` | `oneLineBridge` + steady vs spike waveform on Paper | Neutral Paper bridge contrasts `S01` Ink |
| `S03_Reveal` | `8.70–11.69s` | `ordinary` | `editorial` | `shutterWipe` -> `phenomenonReveal` (`INTERMITTENT REINFORCEMENT.`) | Wipe clears cleanly before `Intermittent` |
| `S04_Mechanism` | `11.69–21.62s` | `ordinary` | `network` | `4m`/`19h`/`2m` gap nodes + 2D 3-reel slot machine (`slot`) | All 3 gaps + slot lock readable inside `[0,656.25,1080,607.5]` |
| `S05_MirrorLead` | `21.62–23.33s` | `motion` | `mirror` | `motionCaptionBeat` (`"So here's the mirror."`) | Clean pause-aware reset before payoff |
| `S06_MirrorPayoff` | `23.33–30.71s` | `motion` | `mirror` | `motionCaptionBeat` -> `mirrorCard` (`not knowing`) | Holds cleanly to `30.71s` and loops into `S01` |
