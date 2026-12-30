# Character Engine

Character Engine has two production lanes for original fiction.

| Lane | Use it for |
| --- | --- |
| [Normal](normal/README.md) | The established cast, painted or Stitch-designed sets, and authored character poses, gestures and camera motion. It includes the Remotion still-frame and 3D camera workflows. |
| [Roblox](roblox/README.md) | Original block avatars, Sculta-built sets and props, and code-driven character animation for vertical story shorts. |

Existing project entry points and asset paths remain canonical. The workflow below describes the Normal still-frame renderer.

## Preview the foundation

From the workspace root, use the production Python environment with Pillow to export the artwork. From `REMOTION`, start Studio and select `CharacterEngineDryFootprint`.

```powershell
python character-engine/export_assets.py
Set-Location REMOTION
npm run dev
```

The exporter reads [crops.json](design/crops.json) and writes the catalog and local PNGs consumed by Remotion. Named crop IDs are stable across episode edits. The district tiles are square prototype crops. Choose a dedicated portrait plate when the square crop loses important staging details.

## Author a still-frame episode

Edit [the Dry Footprint episode](../REMOTION/src/character-engine/dry-footprint.json). The composition uses a 1080 × 1920 stage at 30 fps. Shot durations are positive integer frame counts. The ordered shots play back to back, and layer order is back to front. An empty layer list gives a clean background or prop shot.

Each character layer specifies a pose ID, ground anchor `x` and `y` in stage pixels, and `scale` as a multiplier on its native artwork size. Set `flip: true` to mirror a pose when its design permits it. Optional framing supplies a focus point in stage pixels and a `zoom` of at least 1. Framing applies to the entire still and stays fixed until the next cut.

Set `narration` to a WAV, MP3 or M4A path relative to `REMOTION/public`. Use `null` for a silent visual test. Place cuts against the final voiceover when authoring a narrated episode.

The silent foundation preview renders directly through Remotion. Use Normal for narrated production candidates.

From `REMOTION`, use the following command to render the preview to the staging folder. Give a revision a fresh filename to retain the previous preview.

```powershell
npx remotion render CharacterEngineDryFootprint "../trial vids/dry-footprint--phase1-preview.mp4" --codec=h264
```

## Narrated pilot

Select `CharacterEngineDryFootprintPilot` in Studio for the full edit. The [script](dry-footprint/script.json), [shot plan](dry-footprint/production/shot-plan.md), and [editable cut](../REMOTION/src/character-engine/dry-footprint-pilot.json) describe the same episode. The pilot's audio mixer places the authored room and metal sounds around the narration. After a retake, align the new voice, update the shot and sound timings, and render a fresh preview in `trial vids`.

## Produce through Normal

Each project's `production/remotion.json` points to its episode JSON relative to `REMOTION`, the prepared voice bundle relative to the project, and the voice offset in the episode mix. The bundle contains `narration.wav`, `lines.json`, and `words.json`. The episode's `narration` points to its PCM WAV mix under `REMOTION/public`. Bind those inputs after checking that the mix uses the aligned voice.

```powershell
python -m pipeline.character dry-footprint
python -m pipeline.produce character dry-footprint --stage preview
python -m pipeline.produce character dry-footprint --out YT-videos/dry-footprint.mp4
```

Preview writes `stills/contact.png`. Use `--times` for additional samples. Normal renders stills in Remotion, encodes the exact holds, masters the mix, and stages the MP4 and review packet separately. `--rebuild` creates a fresh packet for matching inputs. Set `CHARACTER_BROWSER_EXECUTABLE` to a locally installed Chrome executable if Remotion's default browser is unavailable.

Review the staged MP4 and packet with [Gateway](../gateway/review/README.md). The Character profile supports held compositions and adds `insert`, `reaction`, and `character-action` layouts. For an uncaptioned edit, describe how the spoken cues land on screen and record caption presentation in the review. Explain an intentional sound-led hold in the pacing notes.
