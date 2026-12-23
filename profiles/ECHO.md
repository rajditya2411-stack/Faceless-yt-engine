# ECHO with Brutalist

Choose ECHO when viewers can follow a mechanism, comparison, clue or line of type without actor performance. **Channel positioning (mandatory):** ECHO is **applied everyday psychology** — spotting hidden mental programs around us and giving people something practical to **build, decide, or improve** with psychology. Focus on **work, focus, learning, habits, procrastination, self-control, communication, confidence, negotiation, and decision-making**. **No relationship/dating/crush/ex/texting-anxiety lane** — keep the psychological sharpness and self-recognition, never the romance niche.

Use the [canonical skill](../echo-engine/SKILL.md) for picture and type identity. Record engine `echo` and format `echo-editorial` in the brief. The approved release target may be `echo vids` when specified. Preserve existing deliveries and approved copy during revisions.

**Learned production targets (distilled from top-performing cuts):**
- **6-beat Spot-to-Build script arc:** (0) recognizable 2nd-person everyday catch (10–14 words, no tutorial filler) → (1) hyper-specific timestamp or physical micro-moment → (2–3) real named/controlled study or observable test → (4) *"Psychologists call this [X]"* + 1-line mechanism → (5) identity reframe + practical edge (*"You weren't [flaw]. You were running a [system metaphor] — [short override/action]."*).
- **Pacing & voiceover:** Aim for **6 lines, 70–82 words, 33–37 s, 120–138 WPM** using the user's **ElevenLabs Nishi** voicenote in `echo vns/`. Avoid rushed 175–204 WPM reads or bloated 40–55 s scripts.
- **Visual rhythm:** Target **40–50% open kinetic typography** (`captionOwner: 'motion'`), restrained **3-color Ink / Paper / Signal alternation** (avoid monotonous all-dark slabs or 9+ color clutter), real within-shot action (`lumaΔ >= 1.2`), `endHold <= 1.0 s`, and zero clipped text outside `[0, 656.25, 1080, 607.5]`.

**Voiceover rule (mandatory):** Always use the user's **ElevenLabs voicenote** placed in `echo vns/` for ECHO videos — never silently default to Kokoro TTS. Before generating audio or rendering, check `echo vns/` for the matching episode voiceover; if it is missing, share the exact narration script and ask the user to generate and drop the ElevenLabs MP3 in `echo vns/` (only fall back to Kokoro if the user explicitly asks).

**Audio / BGM rule (mandatory):** Use [`bgm-engine`](../bgm-engine/SKILL.md) on every new ECHO video. Pick a **Type 1 full-reel bed** (`script.json` `"bgm": { "bed": "echo_pulse" | "echo_drift" | "echo_tension" | "echo_clarity", "segments": [...] }`) and **Type 2 targeted cues** (`story.js` `cues: [{ t, type, gain }]`). Zero comedy/cartoon SFX.

**Caption & kinetic typography rule (mandatory):** Use **stylised** captions **only** when a visual element is on screen (silhouette, widgets, B-roll, or screenshots). When nothing else is on screen, do **not** add filler visuals or B-roll just to cover empty space — use kinetic typography (`captionOwner: 'motion'`) to carry the spoken line directly without a duplicate caption bar. Explicitly decide per line in `production/shot-plan.md` which lines need visuals/B-roll and which stay open with kinetic type.

Use the [director](../echo-engine/DIRECTOR.md) to choose an action, [motion guide](../echo-engine/MOTION.md) to build it and [boundary](../echo-engine/boundary.md) to review it against [provisional benchmarks](../BENCHMARK/BENCHMARK_TRACKER.md#echo--brutalist). Compare the hardest explanation and next major beat to a different recent ECHO story.
