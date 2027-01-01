# BGM Engine — Curated Catalog (`bgm-engine-v1`)

Machine-readable source of truth: [registry.json](registry.json).
**Policy:** Serious, sleek, intellectual, cinematic audio only — **zero comedy/meme/cartoon SFX**.

---

## Type 1 — Full-Reel Background Music (`bed`)

Plays throughout the entire reel (`bgm.bed`) or over a specific section (`bgm.segments`), EQ-carved (`300 Hz – 3 kHz` dipped `-5.5 dB`) and sidechain-ducked under narration.

| ID | Channel | BPM / Key | Mood | Best Used For |
| --- | --- | --- | --- | --- |
| `echo_pulse` *(default)* | ECHO | 96 / Dm | introspective, subtle urgency | Standard applied-psychology Spot-to-Build shorts |
| `echo_drift` | ECHO | 84 / Am | calm, reflective | Mindset reframes, quiet self-recognition reels |
| `echo_tension` | ECHO | 108 / Cm | uneasy, rising curiosity | Stress, procrastination, anxiety, decision traps *(or segment)* |
| `echo_clarity` | ECHO | 100 / F | clean, forward momentum | Override/build payoff reels & habit systems *(or segment)* |
| `dexon_newsroom` *(default)* | DEXON | 118 / Em | investigative, urgent | Breaking AI & tech news drops |
| `dexon_benchmark` | DEXON | 124 / Gm | analytical, crisp | Specs, repo tests, benchmarks, comparisons |
| `dexon_verdict` | DEXON | 92 / Bm | cold, skeptical | `"The catch?"`, invite-only gates, closing verdicts *(or segment)* |
| `dexon_signal` | DEXON | 106 / Dm | sleek, tech-noir | Deep dives, architecture & source walkthroughs |

---

## Type 2 — Targeted Part SFX (`cue`)

Fires **only** at exact timestamps in `story.js` `cues: [{ t, type, gain }]`.

### Transitions & Momentum
| ID | Dur | Channels | Use When |
| --- | ---: | --- | --- |
| `whoosh_tight` | 0.28s | ECHO, DEXON | Fast slide cuts, B-roll swaps, card entrances |
| `whoosh_low` | 0.42s | ECHO, DEXON | Major scene changes, camera pullbacks, scale shifts |
| `shutter_snap` | 0.22s | DEXON, ECHO | Screenshot captures, proof flashes, source lock-ons |
| `wipe_clean` | 0.26s | DEXON, ECHO | `shutterWipe16x9` and Ink↔Paper inversions |
| `riser_short` | 0.75s | ECHO, DEXON | Lead-in before a stat, reveal, or `"Look deeper."` |
| `riser_tension` | 1.60s | ECHO, DEXON | Pre-climax build into effect name or `"The catch?"` |
| `reverse_swell` | 0.55s | ECHO, DEXON | Pull into a match cut or rehook question |
| `low_rise` | 0.90s | ECHO, DEXON | Deep warm sub-bass swell into a key stat, paradox, or thesis drop |
| `inertia_ramp` | 0.68s | ECHO, DEXON | Velocity-ramped whoosh w/ damped sub settle for zooms & morph cards |

### Impacts & Emphasis
| ID | Dur | Channels | Use When |
| --- | ---: | --- | --- |
| `sub_drop` | 0.70s | ECHO, DEXON | Shocking metric (`5×`) or core thesis reveal |
| `boom_soft` | 0.95s | ECHO, DEXON | Opening hook anchor or final verdict landing |
| `thump_editorial` | 0.20s | ECHO, DEXON | Kinetic word slam / dry beat-1 emphasis |
| `hit_verdict` | 0.55s | DEXON, ECHO | Vermilion caveat, `"INVITE ONLY"`, judgment lock |
| `strike_slash` | 0.16s | ECHO, DEXON | `kineticStrikeReplace` strikethroughs / debunked claims |
| `slam_stamp` | 0.26s | DEXON, ECHO | Status badges (`VERIFIED`, `GATED`, proof seals) |

### UI / Tech / Evidence (`DEXON` primary)
| ID | Dur | Channels | Use When |
| --- | ---: | --- | --- |
| `key_tick` | 0.06s | DEXON | Bullet pops, line reveals, rapid sequential ticks |
| `type_mech` | 0.12s | DEXON, ECHO | Typing commands, URLs, repo names |
| `cursor_click` | 0.05s | DEXON, ECHO | Clean UI clicks, checkboxes, focus snaps |
| `scroll_blip` | 0.08s | DEXON | Code diff scrolling, timeline scrubbers |
| `data_ping` | 0.28s | DEXON | Verified number / Cobalt benchmark win |
| `glitch_micro` | 0.09s | DEXON | Restrained breaking-news flash / bug reveal |
| `card_deal` | 0.14s | DEXON, ECHO | `releaseBrief`, `sourceVerdict`, evidence plate snap |
| `scan_sweep` | 0.45s | DEXON | Underline sweep over a verified screenshot clause |
| `terminal_lock` | 0.24s | DEXON | Workflow step completion / verified trace lock |
| `apple_keyboard` | 0.55s | DEXON, ECHO | Soft rapid laptop scissor-switch typing burst (search bars, URLs, queries) |
| `glass_shine` | 0.48s | DEXON, ECHO | Crystalline high-frequency shimmer for hero reveals & badge highlights |

### Clock / Tension / Mechanism (`ECHO` primary)
| ID | Dur | Channels | Use When |
| --- | ---: | --- | --- |
| `tick_clock` | 0.07s | ECHO, DEXON | Time pressure, waiting, elapsed seconds |
| `heartbeat_sub` | 0.52s | ECHO | Stress spike, arousal jump, internal pressure |
| `switch_toggle` | 0.11s | ECHO, DEXON | Hardware toggle flips, default-off switches, overrides |
| `metal_latch` | 0.20s | ECHO | Deadbolts, latches, traps snapping shut |
| `paper_slide` | 0.28s | ECHO, DEXON | Archival paper swaps, receipts, specimen cards |
| `ink_mark` | 0.24s | ECHO, DEXON | Felt-tip underline, diagram annotations |
| `glass_chime` | 0.65s | ECHO | Insight moment / naming the psychology effect |
| `resolve_tone` | 1.10s | ECHO, DEXON | Closing reframe / practical override landing |
| `bell_soft` | 0.60s | ECHO, DEXON | Chapter marker or cited study arrival |
| `gear_click` | 0.42s | ECHO, DEXON | Rapid metallic watch-gear ratchet burst (orbiting wheels, counters, sliders) |

---

## Legacy Aliases (Backwards Compatible)
`whoosh` → `whoosh_tight`, `shutter` → `shutter_snap`, `type` → `type_mech`, `click` → `cursor_click`, `tap` → `key_tick`, `pop` → `cursor_click`, `slide` → `paper_slide`, `thump`/`thud` → `thump_editorial`, `slam`/`stamp` → `slam_stamp`, `boom` → `boom_soft`, `riser` → `riser_short`, `bell` → `bell_soft`, `cash` → `data_ping`.
