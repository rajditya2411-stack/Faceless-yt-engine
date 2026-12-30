---
name: podcast-reel-editing
description: Choose caption treatments and instrumental beds for ranked podcast reels and preview them with the FFmpeg clipping engine. Use when finishing or revising a podcast clip.
---

Keep the original podcast dialogue audible and the picture anchored to the speaker. Choose each reel's captionStyle and musicBed in its ranked pick. Use one caption style throughout a reel. Match the typography to the line delivery and the music to the payoff.

| Caption style | Use for |
| --- | --- |
| signal | Blunt statements, quick reversals, sharp numbers. Large condensed capitals with lime word tracking. |
| newsprint | Anecdotes, interviews and arguments told in complete thoughts. Warm book serif, an editorial rule and italic emphasis. |
| field-notes | Processes, names, evidence and investigative explainers. Left-aligned mono type, blue underline and an annotation bracket. |
| afterglow | Vulnerable or reflective beats. Soft lavender glow, centered type, brief phrase entrance and word-level color. |

Pick by ear from the [local music catalog](../../../clipping-engine/music/README.md). Start with `sincerely` for reflection, `fluidscape` for quiet tension, `investigations` for a playful reveal, `backbay-lounge` for conversational warmth, `cipher` for momentum and `carefree` for light resolutions. Choose `none` when room tone carries the scene, the source already has music, or a delicate voice needs space. Include the selected track's CC BY attribution from the release manifest in the post description.

**Music audibility rule (mandatory):** Bundled `.ogg` beds sit near `-28 LUFS`. Never leave a selected music bed buried 30+ dB below `-14 LUFS` dialogue. Keep `mix_music` tuned so the bed sits roughly **15–18 dB under dialogue during speech** (gentler `ratio≈2.8`, `-3 dB` presence dip, positive makeup gain around `+3` to `+4 dB`) and breathes up cleanly in pauses — audible on phone speakers without ever masking words. Verify the mixed level before handoff.

Run `python clipping-engine/clip.py render JOB --stage preview --rank N`. Use FFmpeg for the standard edit, including cut timing, captions, mix, reframing and zooms. For a bespoke graphics pass, use `--renderer remotion` on both preview and build. Inspect the caption block over the closest face and any layout change. Listen to a quiet sentence and the final payoff at phone volume. If you notice the bed before the story, select a lighter bed or `none` and preview again. Keep picks and working media under `-clipping temp data/`.

When the preview reads well, run `python clipping-engine/clip.py render JOB --stage build --rank N` and return to the podcast-clipping skill for Gateway review.

Follow the podcast-clipping skill's temp cleanup when a batch finishes. Retain working files needed by any active preview, review or release.

## Reference Shorts in FFmpeg

Choose by the shape of the conversation. Preserve pauses and actual reactions. Use source camera cuts. Never substitute a reaction from another exchange or reuse reference branding or music.

| captionStyle | Edit and sound direction |
| --- | --- |
| briefing | A question and a concrete answer in about 20–30 seconds. Keep the landscape frame, place the hook directly above it and highlight one term in gold. Try cipher for a pulse that builds under the payoff. Check the last three seconds for the musical lift. |
| contrast | One striking line and its response in about 7–15 seconds. Hold on the speaker, keep the response in the selected range, use center captions. Mark danger red, composure green and warmth pink. Try fluidscape or sincerely for sustained tension through pauses. |
| keepsake | A personal turn in about 12–25 seconds. Keep both people visible in the original wide shot. Set a short gold-accented headline high on the dark canvas. Try sincerely for a gentle melody that rises into the last sentence. |

For wide styles keep title to about 45 characters, two lines at most. Add an optional emphasis map such as `"emphasis":{"dangerous":"red","calm":"green","believe":"gold"}` to the pick. Match individual words in the title or dialogue, ignoring case. Use word timings for short phrase groups. With hosted phrase timings, inspect long cues and obtain aligned words if needed. Check the headline, caption width, speaker changes and quietest line before build. Choose none for already scored sources.

The rank's prepared folder holds the cut, mastered mix and edit including face tracks. Keep it through review. A matching build reports preparationCache hit in status.json. A miss after changing inputs or clearing scratch is expected.
