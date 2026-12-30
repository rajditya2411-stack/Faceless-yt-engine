# Brief — ECHO Video #1 (Parts 0–1) | *Why Smart People Stay Stuck at the Start Line*

- **Channel & Engine:** `ECHO` (`echo-engine`, Canvas 2D flat motion graphics, `echo-landscape-v1` / `1920 × 1080 @ 30 fps`)
- **Lane:** Applied Everyday Psychology (`Spot + Build`) — zero dating/relationship framing, zero 3D props.
- **Span:** Part 0 (Cold Open `00_cold_open`) + Part 1 (Chapter 1 *The Blank-Page Threat* `01a_ch1_short` + `01b_ch1_rehook`), exact span `0.000 s → 89.020 s` (`21` lines, `232` spoken words, `~156.7 WPM`).
- **Palette (exact script lock):** Ink `#111110` · Paper `#F4F1EA` · Signal `#F0784A` (Burnt `#A63E24` for high-contrast Signal text on Paper).
- **Safe Corridor:** Strict `608 × 1080` center safe zone (`x: 656..1264`) for clean `16:9 → 9:16` Shorts extraction; `16:9` side wings carry restrained ambient architectural depth only (never essential words, numbers, or captions).
- **Voiceover:** Pre-synthesized Colab OmniVoice (`nishi_expressive_ref.wav`, `speed: 1.06` already baked in) sliced cleanly from `ECHO_Video1_FULL_MASTER_DRY.wav` `0.000 → 89.020 s` into `assets/vo_p0_p1.wav` with **`"speed": 1.0`** in `script.json` (zero double-speeding).
- **Audio & SFX Plan:**
  - Type 1 (`bgm.segments`, zero silence at `t = 0`): `echo_tension` (`0.00 → 19.30 s`) → `library:shared_passage_of_time` (`18.60 → 66.80 s`) → `library:shared_filaments` (`66.10 → 89.02 s`).
  - Type 2 (`cues` via `earshot 1.0.0` `backend="auto"`): tactile, restrained, zero-comedy foley locked 1–2 frames ahead of cuts and state hits (`sub_drop`, `slam_stamp`, `metal_latch`, `type_mech`, `paper_slide`, `strike_slash`, `ink_mark`, `heartbeat_sub`, `switch_toggle`, `glass_chime`, `tick_clock`, `whoosh_tight`).
  - Voice-relative FFmpeg mix: narration RMS `-17.5 dB`, BGM `-30.5 dB` (`13 dB` under) with `-4 dB @ 1.2 kHz` carve and `sidechaincompress=threshold=0.04:ratio=3.0:attack=20:release=340`, un-ducked SFX peak `~-10.5 dB`, 2-pass `-14.0 LUFS / -1.5 dBTP`.
- **Viewer's Question:** *"If I'm smart and organized, why do I still stall at 0% on projects I care about — and what actually turns the alarm off?"*
- **Sound-Off Transformation:** A crisp Paper cursor slams dead against a Signal `0%` barrier guarded by five toll gates; the barrier shears into keycap `01`, opens to a blinking blank-doc cursor that stretches upright into a shrieking alarm needle; a physical seesaw tips under compounding guilt blocks; a chisel slashes self-blame to reveal the true question; a `01:30` ring tames jagged `12 fps` scribbles into one smooth gliding line, then pinches into a flipping hourglass revealing a deadline calendar bursting past its notch.
- **Retention & References Studied:** Kurzgesagt (circular spotlight & expanding shape wipes carrying focal subject across polarity flips), TED-Ed (zoom-through aperture match cuts, alternating wide atmospheric & flat textured diagram cards), CGP Grey (pull-down archival blind mask, recurring motif callbacks), Better Ideas (snappy `1.0 → 1.12` punch-ins on tension words), Built By Matt (syllable-locked kinetic cadence, huge hero scale contrast, directional motion-blur streak entrances, 2.5D card flip, light↔dark polarity shifts).
- **Research Verified:** Sirois & Pychyl (2013), *Social & Personality Psychology Compass* — procrastination as short-term mood-repair avoidance over future self.


<!-- sie:start -->
## Reviewed checks for preview

- Call out the visible source, change, and destination at the spoken cue. See illusion-of-transparency at 0.50s (3bb6fcf2bf773d71753b88286bb8cb16c19ad4204c6da94fa0f4875f351111d5). Kinetic hook pop settled early in the declared voice_shook window; tighten qualityCues window onto the word pop frame in future cuts.
- Review long holds and time meaningful state changes to the narration. See sunk-cost-fallacy at 11.85s (50ad234e5c80193647d916c14bedd1351daed8dca203335939a5dce07164f2ae). S04_SunkLedger holds steady while stampOverlay settles on the right.
<!-- sie:end -->
