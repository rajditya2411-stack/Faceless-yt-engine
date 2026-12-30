# Tight suspense cuts

Use character-engine/roblox/lantern-02 and lantern-02-cut as a before and after pair when available. Keep the first export, packet, source and voice files. Work on an independent copy containing only the source and assets needed to reproduce it. Give it a distinct target. Keep its depth under the repo root so imports still work.

## Diagnose before changing the edit

1. Play the first three seconds without sound. Write down the event, the consequence and the question a stranger could ask. Start on the decision or its consequence. Place series identity over a moving shot after the hook. A returning viewer should see new evidence quickly.
2. Read data/lines.json. Subtract each spoken end from the next start. Include the leading and trailing spaces. Run the checker below on the old file without --tight. Mark the long intervals on the shot plan. During playback ask what the viewer learns in every rolling two seconds, even while the narrator is speaking. An idle zoom, a caption change or more background music alone cannot answer this.
3. List the clues and the first moment each can be read. Separate clues viewers must understand now from details meant for a second viewing. Preserve the cause, the reaction and the next question. Shorten repeated exposition before shortening a character's reaction. A long shot can stay if something meaningful happens within it.

## Rebuild around the voice

1. Write the opening as a personal action and a surprising result. In The Line, Tess switches off a lamp and a ferry runs aground. Cut on the switch sound, bring in the horn, show the hull roll and then reveal the watching crowd. Give the audience relief that nobody was hurt before making the crowd turn.
2. Record connected phrases with the existing narrator. Let the delivery change from guilt to relief, discomfort, discovery and doubt. Regenerate only changed takes where feasible. Measure the trimmed, tempo-adjusted samples. Start the next passage about 0.2–0.45 s after the previous end as a first pass. Listen and adjust for breaths. Preserve complete consonants. Avoid globally speeding up the movie.
3. Put secondary clues under speech. In The Line, cut away to the fund sign while Malik reassures Tess. Carry the explanation over the wheelhouse insert. Return to the actual pier before she names the lights. Draw the chart line first, then show the same vertical relationship in the harbor. Check on a phone that both markers stay visible long enough to follow. If the GPS insert distracts from counting the lights, move it earlier.
4. Make a shot table with start, subject, eye target, motion, sound and exit reason. Start near 1–2 seconds per angle. Mix brief inserts with longer animated reveals. Within the chart shot, show the pier dot, advancing pencil stroke, then bedroom dot. Let the camera follow the clue. Return to the character for the emotional consequence.
5. In scene.js keep the film clock separate from any borrowed animation clock. In the worked example, timeline rows contain film start and the two source animation times. Camera overrides use shot index and normalized progress. Captions and audio use film time. Update render.py STARTS, LENGTH, mix.py, script.json and the tokenizer together. Check every cut boundary for duplicate actions, pose jumps, wrong light states or overlays left over from a borrowed shot.
6. Break captions by spoken thought. Give the reveal its own phrase. Match changes to the heard voice. Position the caption above the unrolling paper and below the overhead chart. Keep every clue clear of captions and platform controls. Test the longest string at the nearest camera position. Hide projected lamp glows behind foreground heads. Verify arm rotation keys against drawActor and inspect the frame of contact.
7. End on the last question. Give the final syllable room, then cut on a sound decay or a change of state. The dark lamp at the end matches the lit lamp at the start. Play the last second into the first twice. Check that the loop adds meaning without changing the story. Avoid a blank or static title tail.

## Verify before and after encoding

From the repository root, using the Python and skill variables in production.md, run

```powershell
& $py "$skill/scripts/check_episode.py" $ep --tight
& $py "$ep/render.py" --check --stills --stage preview
```

The checker measures isolated 16-bit narration in 20 ms windows. It prints quiet spans from 0.75 seconds and flags spans reaching two seconds in tight mode. It cannot tell whether an image is interesting. Inspect every warning with sound and muted. For a deliberately longer sound-led reveal, record its exact interval and story change and run ordinary validation too. Never add filler speech or raise the noise floor to pass.

The Line went from 58 seconds with 13 shots to 37 seconds with 24 shots. The original had 5.027 seconds between takes after the explanation and 8.314 seconds after the question. The revision leaves 0.413 seconds after the final take. These are measurements from one story, not duration targets for other episodes.

Master in the delivery channel layout. The revision duplicates the mono mix into stereo before two-pass loudness normalization, then encodes without a second gain offset. Measure the AAC result. Run the checker again with --tight --video and --report as in review.md. Report actual playback coverage, remaining limitations and the original and revised durations. Only audience data can establish a change in retention.
