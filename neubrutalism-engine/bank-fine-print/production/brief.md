# Production Brief — Video 31: The Man Who Rewrote His Bank's Fine Print

- **Channel & Engine Profile:** `inhuman_humans × neubrutalism` (`characterless`, `neubrutalism-engine/`)
- **Source:** `week3list.json` `story_04`
- **Target Output:** `YT-videos/31-the-man-who-rewrote-his-banks-fine-print.mp4`
- **Narration:** Kokoro `am_puck` (`speed: 1.14`, `foley: true`, `music: "none"`)
- **Verified Facts:**
  - **2008:** Dmitry Agarkov (Voronezh, Russia) received an unsolicited Tinkoff Credit Systems credit card offer by mail.
  - **Altered Terms:** Scanned the form, matched the fine-print typography, changed interest & fees to **0% / no fees**, and inserted a **6,000,000-ruble** cancellation penalty (plus breach penalties).
  - **Signed Unread:** Tinkoff Credit Systems signed and issued the credit card without reading the modified fine print.
  - **2013 Ruling:** A Russian judge ruled the signed altered contract legally valid, leading Tinkoff and Agarkov to reach an out-of-court settlement.
- **Visual Promise & Throughline:** Track the **physical paper contract** (`0% INTEREST` / fine-print clauses) from mailbox arrival -> flatbed scanner surgery -> Tinkoff stamp/signature -> courtroom gavel validation -> stunned bank execs reading mail, looping seamlessly into `"This man rewrote his bank's contract to zero percent interest."`
- **Craft Targets (vs Baselines `#08, #13, #15, #19`):**
  - Zero boxy `hudHeader + 860px brutalBox` repetition.
  - Custom `registerEntity` hero props (`contractDoc`, `flatbedScanner`, `rubberStamp`, `courtGavel`, `bankEnvelope`, `creditCardProp`) + `drawCityWorld` / `brutalWindow` / `splitCompare` / `nodeGraph` / `miniTelemetry` / `checklistGrid` + dynamic `camera` `drift`, `punches`, and `shakes` + `shutterWipe`/`slide`/`comicIris` transitions + `story.cues` SFX + `story.qualityCues`.
