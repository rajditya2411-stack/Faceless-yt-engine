# DEXON with Minimalism

DEXON covers AI and tech releases, GitHub repositories, model benchmarks, and practical workflows. Use the native `minimalism` engine and record `dexon-editorial-v1` as `quality.format` in the brief and script. Use black, white and beige with Geist and IBM Plex Mono. Default to [editorial captions](../minimalism-engine/NEWS.md#caption-and-cut-review).

Use the [editorial guide](../minimalism-engine/EDITORIAL.md) to make the cut list. Lead with a viewer-facing question or result, use the screen to show the actual change, and end on a judgment people can use.

Set `"picture": "16:9"` for new work. Center the active picture between black bars as in ECHO. Choose full viewport, tight crop or viewport-to-detail per spoken beat. Reserve the empty center for a seated host on presenter beats. Let still B-roll and sources fill cutaways. Default to breaking news in [the Antigravity news workflow](../minimalism-engine/NEWS.md).

**Caption & kinetic typography rule (mandatory):** Use stylised captions (`editorial`, `focus`, or `paper`) **only** when a visual is on screen (silhouette, widgets, B-roll, or screenshots). When nothing else is on screen, do **not** add filler covers or B-roll — use kinetic typography (`captionOwner: 'motion'`) to carry the spoken words without a duplicate caption bar. Decide explicitly in `production/shot-plan.md` which lines need B-roll/visuals and which stay open with kinetic type.

**Tone rule (mandatory):** Decide per story whether the cut should carry a **`serious`** or **`normal`** tone. Actively lessen funny/playful framing — as AI capabilities, autonomy incidents, and regulation get higher-stakes and scarier, default to sober, grounded, sharp delivery (no jokes forced onto serious news).

**B-roll generation pipeline rule:** Before generating any B-roll images, read the full script and map the entire visual pipeline first. When generating multiple related scenes, prefer batching panels into a single multi-panel image (and slicing cleanly) to unify style/lighting and conserve quota/calls — reserving single 16:9 generations for hero macro shots that need full native resolution.

**Audio / BGM rule (mandatory):** Use [`bgm-engine`](../bgm-engine/SKILL.md) on every new DEXON video. Pick a **Type 1 full-reel bed** (`script.json` `"bgm": { "bed": "dexon_newsroom" | "dexon_benchmark" | "dexon_verdict" | "dexon_signal" | "library:<id>", "bed_gain_db": -16.5, "segments": [...] }`) and **Type 2 targeted cues** (`story.js` `cues: [{ t, type, gain }]`, gain `0.60–0.92` so hits stay clearly audible over narration). Never crush Type-2 cues through the BGM sidechain compressor. Zero comedy/cartoon SFX.

Use saved browser captures for source-driven shots. The [screenshot workflow](../minimalism-engine/cypher-evidence/README.md) covers local intake, source-pixel crops, and the cue-driven reveal. The [widget showcase](../minimalism-engine/cypher-showcase/README.md) documents the six components, caption ownership, and the reserved silhouette area. Older Minimalism source may need visual migration before re-encoding. Use the retained deliveries for previously approved cuts.

[Minimalism quality boundary](../minimalism-engine/boundary.md)
