# DEXON with Minimalism

DEXON covers AI and tech releases, GitHub repositories, model benchmarks, and practical workflows. Use the native `minimalism` engine and record `dexon-editorial-v1` as `quality.format` in the brief and script. Use black, white and beige with Geist and IBM Plex Mono. Default to [editorial captions](../minimalism-engine/NEWS.md#caption-and-cut-review).

Use the [editorial guide](../minimalism-engine/EDITORIAL.md) to make the cut list. Lead with a viewer-facing question or result, use the screen to show the actual change, and end on a judgment people can use.

Set `"picture": "16:9"` for new work. Center the active picture between black bars as in ECHO. Choose full viewport, tight crop or viewport-to-detail per spoken beat. Reserve the empty center for a seated host on presenter beats. Let still B-roll and sources fill cutaways. Default to breaking news in [the Antigravity news workflow](../minimalism-engine/NEWS.md).

**Caption & kinetic typography rule (mandatory):** Use stylised captions (`editorial`, `focus`, or `paper`) **only** when a visual is on screen (silhouette, widgets, B-roll, or screenshots). When nothing else is on screen, do **not** add filler covers or B-roll — use kinetic typography (`captionOwner: 'motion'`) to carry the spoken words without a duplicate caption bar. Decide explicitly in `production/shot-plan.md` which lines need real screenshots/visuals and which stay open with kinetic type.

**Tone rule (mandatory):** Decide per story whether the cut should carry a **`serious`** or **`normal`** tone. Actively lessen funny/playful framing — as AI capabilities, autonomy incidents, and regulation get higher-stakes and scarier, default to sober, grounded, sharp delivery (no jokes forced onto serious news).

**Brand, Hook & Shareability rule (Ralston + Ronny Mitchell + Kallaway):**
- **Triple Hook (sec 0–2):** Align real screenshot/photo + spoken proper-noun hook + bold text label together; add one mid-video **rehook** before the twist (*"Then came the real move"*, *"And then it stopped being funny"*).
- **Receipts & Trust:** Optimize for *"send this to a builder friend"* share rate — always separate shipped vs gated vs lab-only with real primary proof.
- **Counterposition:** Stand *against* AI hype/slop; end on a sharp, usable judgment viewers can argue with or act on.

**Visual source hierarchy & B-roll rule (mandatory — Real SS → Kinetic Type → Generated B-roll):** Before building any video or generating any image, read the full script, **search keywords on the web** to check what real screenshots/photos (`ss`) exist, and classify **every beat** in `production/shot-plan.md` using this strict priority order:
1. **Real screenshot / real asset (`ss`) first:** Whenever the line references something real that exists online (e.g., an actual video game, wedding scene, app UI, demo, paper, tweet, hardware, or product page), search the keywords and capture/use the **real screenshot** (or another real angle/SS of the same thing on the next beat). Never generate AI B-roll when a real SS exists.
2. **Kinetic typography second:** If no real SS is available (or it doesn't help the beat) and the line can stand on words alone, keep it open with **`captionOwner: 'motion'` kinetic typography**. Do **not** stack a small filler widget on top of the previous beat's B-roll just to cover a line.
3. **Generated B-roll last resort only:** Generate AI B-roll **only** for beats where **neither** a real SS exists **nor** kinetic typography can carry the line. When generated B-roll is genuinely needed for multiple beats, map the whole visual pipeline first and batch related panels into a single multi-panel image (slicing cleanly) to unify style/lighting and conserve quota/calls — reserving single 16:9 generations for hero macro shots that need full native resolution.

**Audio / BGM rule (mandatory — voice-relative balance):** Use [`bgm-engine`](../bgm-engine/SKILL.md) on every new DEXON video. Pick a **Type 1 full-reel bed** (`script.json` `"bgm": { "bed": "dexon_newsroom" | "dexon_benchmark" | "dexon_verdict" | "dexon_signal" | "library:<id>", "segments": [...] }`) and **Type 2 targeted cues** (`story.js` `cues: [{ t, type, gain }]`). **Always balance relative to actual narration RMS** (level narration to `~-17.5 dB` RMS, match BGM **`~13 dB` under narration** with a `-4 dB` EQ carve @ `1.2 kHz` and gentle `threshold=0.04:ratio=3.0` sidechain ducking, and keep un-ducked Type-2 SFX peaks around **`-10.5 dB`**). Never crush Type-2 cues through the BGM sidechain compressor. Zero comedy/cartoon SFX.

Use saved browser captures for source-driven shots. The [screenshot workflow](../minimalism-engine/cypher-evidence/README.md) covers local intake, source-pixel crops, and the cue-driven reveal. The [widget showcase](../minimalism-engine/cypher-showcase/README.md) documents the six components, caption ownership, and the reserved silhouette area. Older Minimalism source may need visual migration before re-encoding. Use the retained deliveries for previously approved cuts.

[Minimalism quality boundary](../minimalism-engine/boundary.md)
