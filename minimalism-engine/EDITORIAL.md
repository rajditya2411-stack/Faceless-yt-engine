# Editing DEXON

Antigravity should start with [the news desk](NEWS.md) for current releases. These examples also support secondary longer tutorials when requested.

DEXON is the builder who can tell you what changed, where to check it, and whether it's worth trying. The voice is direct, curious, and willing to qualify a result. Write like you're showing one person the screen over your shoulder. “This line sets the Python version” gives the editor something precise to show. A general claim that a tool changes everything gives the editor filler to cover.

## What to take from the reference creators

**Vaibhav Sisinty — give the demo the frame.** In sampled frames of [3 Free AI tools](https://www.youtube.com/watch?v=fVIfAOJF9xc), the laptop fills the frame around 0:01, the model picker becomes the focal detail at 0:08–0:13, and the launcher and tool pages take over around 0:19–0:33. The presenter stays small at the lower left while the screen changes above him. At 0:43 the CTA gets its own shot. Take that hierarchy. In DEXON, put a large crop where he puts the demo and use the reserved stage or voice for the presenter beat. Split each tool beat into the thing the viewer can see change and the reason they might use it. His [Google Flow walkthrough](https://www.youtube.com/watch?v=wj8sGbKhNtU) shows how that structure extends to a longer practical test.

**Varun Mayya — show the comparison, then isolate the cause.** In sampled frames of his [Midjourney breakdown](https://www.youtube.com/watch?v=PJXtU6rfdac), the host shares the opening with the artifact. By 0:13 he has moved to labeled original/generated pairs, a comparison he holds across different examples at 0:19 and 0:25. Around 0:33 a single screenshot takes over as he explains the input. Around 0:43 the video returns to a labeled pair. Take that progression. Give the audience a comparison they can judge, zoom into the input that explains it, then return to the same question. Match crop, scale, and labels across a DEXON before/after. His [ASMR breakdown transcript](https://www.linkedin.com/posts/varunmayya_caption-this-post-activity-7428835242138001410-3UBx) also describes the frame handoff and sound layers after opening on the finished effect.

Use these as editorial references. DEXON uses original narration, black, white and beige graphics, the reserved seated host stage, and its own source captures and tests.

## Make the cut list before animating

1. **Choose one job for the short.** Write a viewer question, a consequential fact, and a useful verdict. If a shot cannot do one of those jobs or connect two of them, try removing it.
2. **Choose the opening frame by evidence.** Try the result, the surprising source line, and the DEXON judgment as alternative openings. Keep the one that establishes the viewer's question most clearly. Make the first frame readable while muted. A faceless hook can be a large result or a single kinetic line.
3. **Assign each beat one visual owner.** The host stage owns the opinion or return, a screenshot owns what the source said, and a recording, stdout, or state change owns what the test did. Decide explicitly which lines need B-roll, a screenshot, a widget, or the host silhouette — and which do not. Show stylised captions only over those visual beats (leaving the focal detail free). On lines with nothing else on screen, do not add filler visuals to cover the frame: use kinetic typography (`captionOwner: 'motion'`) to carry the full spoken line without a duplicate caption bar.
4. **Cut on the question change.** Ask what the audience needs to see next. A new source or a reversal can take a direct cut. An expanding crop should preserve the same line. A workflow transition should track the same file. Give the result time to read once it lands. Place sound on the state change or cut that matters.
5. **Finish in plain language.** Say who should try it, what to do next, or what would change the verdict. End on an action or the result returning to the frame. Keep the silhouette slot empty until a DEXON asset has been supplied.

For each shot in `production/shot-plan.md`, record the exact frame-entry object, evidence file and pixel target when applicable, spoken cue, visible change, settled information, reason for the next cut, and caption owner. For the hardest beat, compare a direct cut with a continuous reveal before committing to one.

## Edit browser captures as evidence

- **Capture the claim's origin.** Prefer the publisher's release note, the repository or docs at the relevant version, or the actual output you recorded. State provenance on screen as appropriate: publisher report, repo excerpt, independent benchmark, or DEXON test. A docs screenshot proves the stated behavior. An actual run proves what happened in that setup. Use both when viewers need both.
- **Pick a detail the viewer can find.** Capture enough context to orient them, with the target already visible. Make the second crop an enlargement of that same command, clause, metric, or chart region. Keep units, qualification, and attribution in frame. Crop away browser chrome and unrelated navigation. Redact before hashing.
- **Give the narration the trigger.** Set the exact word cue after audio alignment. Use the dark-edged beige underline to locate the detail, then expand it. If the source is already a close-up, a line highlight or a hard cut straight to the result can be clearer. Pause the camera for dense type. Check entry, movement, and hold at 270×480.
- **Make the numbers honest.** Use a shared axis only for the same metric and units. Label dates, versions, hardware or test condition when they change the reading. Put a different-setup note in front of the result when it limits the comparison. Sample boards stay illustrative. A local result should be replayable from a recorded input, command, and output.
- **Prepare captures outside rendering.** Save the reviewed files and the shared manifest under `assets/evidence/`. Min verifies and preloads them before drawing. See the [working reference](cypher-evidence/README.md) for path, crop, and shot binding. Use the screenshot renderer for literal pixels and native type for original annotations.

## Workable short forms

| Format | Opening | Evidence handoff | Payoff |
| --- | --- | --- | --- |
| News reaction | “The release adds offline export” over the changed release line. | Establish publisher and date, then isolate the exact added feature. Show an example only if you can source or produce it. | Say what the release enables and name the relevant rollout condition. |
| Repo test | Show actual stdout or output before the repo name. | Go from the output to the exact flag or file line, show a tight README or docs crop, then return to the run. | Tell viewers who needs it and give the shortest reproducible command or next action. |
| Benchmark breakdown | Ask what the gap measures over a readable common axis. | Read the metric and setup before highlighting the bars. Label each provenance. Show the stated conditions if the result cannot be compared directly. | Explain which workload the result helps you choose for. |
| Workflow upgrade | Show the finished artifact and the time-consuming step it replaces. | Follow the same named input through the action. Cut to the new output on the cue and show the field that still needs review. | Give the viewer the first step they can do themselves. |

The [Git line-history pilot](cypher-pilot/production/shot-plan.md) puts the observed diff first, moves to the tracked line, shows the supporting documentation, returns to the real run, and closes on when to use the technique. The [widget showcase](cypher-showcase/README.md) is the implementation reference for individual treatments.

## Direct the widescreen edit

On December 22, 2026 the creators’ YouTube Popular tabs showed about 1.5M views for Vaibhav’s [AI model Short](https://www.youtube.com/shorts/KxAGWENTUpw) and 12M for Varun’s [AI shoes](https://www.youtube.com/shorts/O8T4fw18GkA). These are channel samples. View counts alone cannot explain performance.

- Vaibhav’s sampled speaker shots at 1, 5 and 10 seconds use short captions. At 17 seconds two laptop views share the frame with a single price. Borrow the cut from speech to evidence and give the comparison one shared unit.
- Varun keeps the host below the shoe at 1 and 5 seconds. At 10 seconds traffic replaces the product while the presenter stays put. At 17 seconds footage fills the screen. Preserve one anchor when evidence changes, then let the crucial visual take over. For DEXON the anchor can be the question or chart.

### Decide what the viewer must see

Write one row per beat with the viewer question, primary object, supporting layer, capture choice and reason, omitted material, source pixels, spoken trigger, settled hold and exit. Check the legibility of the settled detail at 270 × 480. Watch once muted. If the eye has nowhere to go, enlarge the primary object before adding another panel.

| Viewer needs | Capture decision | Edit |
| --- | --- | --- |
| Recognize a product, result or page layout | Full viewport | Capture a clean 16:9 browser window. Fill the active picture. Use a small source label. A long scrolling page shrunk to fit rarely works. |
| Read one known flag, value or setting | Detail only | Crop directly to the line and include the owning heading, units, condition or baseline. Keep attribution visible. |
| Connect a claim to a specific line | Full viewport to detail | Establish the source, travel to the clause on its spoken cue, then hold it through the explanation. Use overlay true in drawScreenshot, a 16:9 focus and markRect in source pixels for the exact phrase. Set markRect to null during an unmarked move. |

Use one of three arrangements. For a test or comparison, coordinate two or three widgets with shared labels and one moving emphasis. For a release or walkthrough, pair one large capture or widget with kinetic type. For a personal judgment, pair the seated silhouette with the script’s strongest supporting element when available. Until the asset arrives, keep the center clear on presenter beats. Use full-picture evidence on cutaways. Keep a single reading order. A full-screen receipt with a moving underline can stand alone. Avoid repeating the same sentence in headline, widget and subtitles. Never put a title, watermark or captions in the black bars.

For a model release distinguish the publisher's claim, a proposed test and a measured result in both voice and image. The [Opus cut](opus56/production/shot-plan.md) uses an illustrative chart and an independently calculable answer. Never stage a fake chat reply.

## Micro-editing craft additions (from Reel 2 analysis, `@HARSHIT_NAGVANVATS`)

Keep DEXON's strict `0px` corners, flat hard shadows, and Stitch `13631307084182798015` palette — adapt the **motion grammar, surface craft, and audio-visual timing**:
1. **Accent-Flash Kinetic Word Entrance:** Hero keywords snap in inside `4–6f` with a brief accent flash (Warm Beige / Cobalt / Vermilion) sharpening cleanly to crisp solid type — zero permanent glow blur.
2. **Search-Bar Typing Opener → 3-Card Proof Fan-Out:** For query-led news (*"Why did X…"*), type the headline question into a flat query bar with `apple_keyboard` SFX and fan out 3 miniature receipt cards underneath.
3. **Curved-Path Host Labels (sparingly):** Arc short connector phrases around a seated silhouette or circular hardware cutout to break monotonous horizontal rows.
4. **Radial Icon Orbit Wheel:** Surround a core model/repo circle with a sweeping progress arc + 4–5 tool/evidence nodes snapping in on `gear_click` SFX.
5. **Absorbing Node Metaphor:** Route icons/claims along crisp hairlines *into* the target chip/system diagram so the viewer literally watches the input enter the mechanism.
6. **Self-Demonstrating Callouts & Micro-Pause Rhythm:** Demonstrate the spoken editing/proof concept on its exact syllable — live waveform + playhead spike, vertical wipe bar, dashed Vermilion crop-marquee zoom, and **at least 1 intentional `0.20–0.35 s` dramatic BGM micro-pause (`| |`)** right before the core verdict or missing-proof twist.
7. **Waveform Beat-Stack Triad:** Flanking a central object on a subtle blueprint grid, transition dot ticks → live equalizer bars (rhythm/throughput) → spike line (anomaly/emotion).
8. **Monochrome → Full-Color Climax Flip:** Hold *before / claim / broken* states desaturated monochrome inside a constrained plate, then expand to **full accent color + scale snap** strictly on the *verified breakthrough / payoff* frame.
9. **Live Split Equation (`X = Y` → `X ≠ Y`):** Pair an animated mini process/timeline on the left with the outcome plate on the right and flip `=` to `≠` on the counterposition word.
10. **Faint Blueprint Grid Surface:** Replace dead empty white/paper fields behind data beats with a ultra-faint technical grid (`~4–6%` opacity) so negative space reads engineered, not blank.
