# Gateway review across engines

Follow the [packet and media resolution instructions](README.md). Pass the packet directory to review and release, using `--media` only for verified matching bytes.

Open the packet under `renders/gateway/render-*/` and resolve the exact candidate against the digest in `refining-pass.json`. Open the [critique guide](CRITIQUE.md), generated shot sheets and Normal review packet. Play the whole candidate with sound. Inspect each shot's entry, settled state and exit.

| Profile | Picture and motion review |
| --- | --- |
| Min or Neu | Full portrait composition. Review focal width, platform clearance, actual camera staging and the engine's widget and caption identity. |
| ECHO | Inspect the centered Canvas 2D picture, `[0,656.25,1080,607.5]` in portrait output coordinates. Check the bars, critical text near active edges, caption ownership and motion boundaries. For the [ECHO boundary](../../echo-engine/boundary.md), fill the whole-clip comparison and per-shot entry and depth observations. |

For a transition, identify the evidence that survives the cut and how soon the new picture reads. For a widget entrance, check the cue, full settle, and reading hold. For a connector, inspect the origin, the route clear of labels, and the destination's acknowledgement. Record actual timestamps. ECHO projected glyph diagnostics are advisory and may include text affected by a deliberate clip mask. Check the encoded pixels.

Fill `review.json` and write `critique.md` in the packet directory. Use concrete observations for each shot and the whole clip. If review fails, keep the original packet and start a new review on the next encode. Keep candidates with unverified playback pending. After playback passes, run the review step, audit the current lessons, then run release. Verify the destination digest from `released.json` before handing off an approved video.
