# Directing a Brutalist ECHO short

Use the [ECHO profile](../profiles/ECHO.md), [quality boundary](boundary.md) and [nine-sheet library index](core/library.js). Choose a new scene arrangement from the brief and inspect the closest different story before repeating an explanation layout.

Start with the [shared director](../tokenizer/DIRECTOR.md) and the user's brief. ECHO supplies a stage, typography, props, and editing tools. Hook, bridge, reveal and Mirror are optional compositional approaches. The story can start on a prop insert, build around one sustained conversation, leave the mechanism unnamed until later, or end on another image when the approved narration calls for it. A narration line, a visual shot, and a subtitle page are three independently chosen units.

## Choose the visual explanation

Start the shot plan with the behavior the audience should be able to see with sound muted. Write it as an action: what moves, what it acts on, and what changes because of it. Work out the explanation as a short sequence of cause, visible action, and consequence before choosing layouts. Give each major explanation beat a legible change within the shot. Let the result settle long enough to read.

Pitch two ways to stage the hardest beat, one using a recognizable object or action from this story. Change the focal action and what the viewer discovers between pitches. For example, show the same effort slip physically routed toward personal credit after a win and pushed away after a loss. In a sunk-cost story, let the spent tokens drop behind a locked divider while the next decision remains movable. Develop a story-local Canvas 2D prop when that makes the mechanism clearer than the available widgets.

Plan several purposeful transitions wherever the story changes time, viewpoint, or causal state. Write what the outgoing picture hands to the incoming picture: a moving object, shared edge, direction, silhouette, or word. Use a push to follow an object into a new view, a shutter to reveal the consequence of an action, or a match cut to connect equivalent evidence. Vary the rhythm with decisive cuts and short reading holds. If a stretch plays as successive static cards, redesign the main action or connect the shots through a visible handoff.

**Direct the mechanism before selecting a widget.** Apply the [quality boundary](boundary.md) and [Blunder #04](../gateway/lessons.md#blunder-04-echo-reused-the-previous-storys-scene-recipe) before choosing any component. Any right-side filter/weight stack or `evidenceStack` + `binarySplitVerdict` layout in Confirmation Loop is specific to that episode — never reuse a prior episode's scene recipe with swapped labels. Write down the entry state, foreground evidence, contextual layer, changed state, and proof frame. If an empty slot waits for a word, give the earlier state a visual job or reframe until the new information arrives. Build depth from 2D overlap, staggered size, restrained offsets, layering, and cuts. A second layer must clarify an action, contrast, or cause.

For each major explanation beat, author two genuinely different staging options (different focal action, arrangement, and cue choreography) in `production/shot-plan.md` and compare the hardest explanation plus the next major beat against the closest recent ECHO episode (including pending candidates). Brand typography, Ink & Signal palette, and genuine artifact continuity are valid when the shot plan explains their purpose.

1. Write down what happens on screen and what the viewer can infer. Keep literal evidence such as a phone message or timestamp distinct from a person's interpretation. Choose a stable evidence ID when carrying that object between angles, captions, or layouts.
2. Use a flat phone screen to show the event, and a labeled 2D diagram for attention or recall when it helps. For filtering, a stack of source rows with a visible rejected and retained state often gives the viewer clearer evidence. Use a brain motif only where it helps explain the flow. Build a story-local flat prop when the existing visuals cannot communicate the action.
3. Read the whole stage at phone size. A viewer sees the centered 16:9 picture at the width of a portrait screen. Put a focal headline or artifact first. Use Commissioner for copy the viewer must read, Barlow Condensed for display pressure, and Spline Sans Mono for short metadata. Use Ink or Paper to establish hierarchy and Signal/Burnt to indicate a specific change. Preserve important information through a label or shape when color changes.
4. Decide whether the next beat needs a hard cut, a matched evidence cut, a shutter/push, or a change within the same shot. Keep comparison evidence still long enough to read. Route from the cause to the consequence and visibly acknowledge arrival. Write the first readable frame and the hold that follows it into the plan.

## Fill one row per shot

| Field | Required decision |
| --- | --- |
| Evidence | Stable ID if repeated, actual wording/value, initial state and changed state |
| Framing | Prop scale or typography zone, camera move or reason to hold, subtitle clearance |
| Cue | Actual word or phrase, zero-based line, separate occurrence if repeated, intended start/settle |
| Motion | Entry state, visible in-shot action, changed state, spoken trigger, and reading hold |
| Edit | Outgoing frame, boundary treatment, what carries through, and what the arrival proves |
| Review | Exact frame at which the viewer can read the change, and what would make the shot fail |

For motion-owned speech, put the authored words in `motionText` and use those same words to draw. For other speech use ordinary captions; labels on widgets may summarize evidence without assuming caption ownership. See the [motion contract](MOTION.md).

At the payoff, stage each spoken thought in order. Make the opener readable on its own and give the final line the largest reading area it needs. Review the last held picture at phone scale and listen through the loop.

### Worked choices

- In an unchanged-message comparison, start with the phone or a fixed message widget, then replace only the read or add an incoming interpretation panel. Mark the warm and distant impressions as context. If the narration says the same text has two readings, show the same text both times. A wide-to-insert cut can preserve the message ID.
- For an elapsed-delay story, preserve “Delivered 2:14 PM” through several time states. Use a clock or split-flap counter for duration and let interpretation change in a separate panel. Qualitative emphasis is appropriate unless the script supplies a real quantity.
- For a sunk-cost story, animate another lap or another day, then reveal what has stayed constant. A glance at a ledger may support the point. Keep unsupported percentages and synthetic loss values in labeled proof fixtures.
