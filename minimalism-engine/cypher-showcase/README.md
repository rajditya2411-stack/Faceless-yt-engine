# DEXON widget and motion showcase

The [story](story.js) demonstrates six native components and their narration cues in legacy portrait geometry. For new widescreen cuts follow the [DEXON palette and caption review](../NEWS.md#caption-and-cut-review). The example benchmark values are sample data.

| Component | Native API | Authoring input |
| --- | --- | --- |
| Release brief | `releaseBrief` | Source, title, one changed detail, and highlight progress |
| Repo inspection | `repoInspection` | Validated Phase 2 screenshot, source-pixel focus rectangle, provenance, and reveal progress |
| Benchmark comparison | `benchmarkComparison` | Common units and scale, vendor and DEXON results, optional setup caveat, and progress |
| Workflow trace | `workflowTrace` | Artifact name, command, result, review note, and separate transfer and review cues |
| Before and after | `beforeAfter` | Matched states rendered side by side and a reveal cue |
| Source and verdict | `sourceVerdict` | Source, takeaway, optional caveat, and reveal progress |

The opening and verdict use `hostStage`. Its reserved portrait rectangle, `HOST_BOUNDS`, is x=128, y=332, width=734, height=708 before camera transforms. Only the stage background occupies that area. A later silhouette layer can use those bounds. Keep the verdict and caption lane outside the reserved slot.

Use `kineticCaption` with the aligned words for a dedicated `captionOwner: 'motion'` shot. The renderer suppresses ordinary captions on that shot. For evidence and verdict shots with ordinary captions, leave the motion-caption ownership flag unset.

Run the Normal preview from the repository root with `python -B -m pipeline.produce minimalism cypher-showcase --stage preview`.
