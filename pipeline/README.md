# Normal production

## Match a shot sheet

Run from the repository root with Python, Pillow and FFmpeg. Start with an existing MP4 as the baseline and a PNG or JPEG reference. Keep the baseline at a separate path from the next encode. See the [three-panel Tess example](../character-engine/roblox/lantern-03/production/shot-match.json).

```powershell
python -B -m pipeline.shot_match character-engine/roblox/lantern-03/production/shot-match.json
python -B -m pipeline.shot_match character-engine/roblox/lantern-03/production/shot-match.json --revision "trial vids/lantern-03-tess-revision.mp4"
```

Add `production/shot-match.json` to enable the comparison automatically on Roblox Normal video previews, Normal review packets and Lantern 03's local encode. For an existing MP4 use the CLI directly. Relative reference and baseline paths start at the map directory. The CLI revision path starts at the working directory.

```json
{
  "reference": "sheet.png",
  "baseline": "../renders/before.mp4",
  "features": {"Face": [80, 90, 200, 210]},
  "panels": [{"frame": 30, "crop": [0, 0, 540, 960]}],
  "direction": "Match the eyeline and keep the face clear of the lamp."
}
```

Use unique zero-based frame numbers on the same timeline. Rectangles are integer pixels in left, top, width, height order. Crop relative to the sheet, then mark features relative to the crop. Omit crop for a single image. A panel can supply its own features object. Frames fit inside the reference aspect ratio with padding.

Open the printed `helium.md` in the project’s `stills/shot-match` folder. Compare the outlined targets at phone size and inspect the enlarged crops. The boxes mark desired locations. Helium judges the differences, edits the scene, and reviews the next render in motion. Use `python -B -m pipeline.roblox_visuals lantern-03` for the separate eye and mouth visibility checks. Changing a source or shot map creates a fresh report. Repeating identical inputs reuses the existing review notes.

[Unlimited-SVG artwork](UNLIMITED_SVG.md) can be prepared once and loaded as a project asset by Minimalism, Neubrutalism, ECHO and Roblox.

For new Roblox WebGL work use the [performance guide](../.agents/skills/roblox-reels/references/performance.md). The project root is `character-engine/roblox/<slug>`. The [adapter](roblox.py) takes cuts and samples in frames at 30 fps. It caches JPEGs per input fingerprint and stages a playable preview. Build uses the default Gateway profile. Read the [scoped SIE checks](../gateway/quality/README.md#reviewed-checks-before-planning) before planning and inspect production/sie-preview.json after preview. Retention remains separate. Keep episode-local render.py for legacy work.

```powershell
python -B -m pipeline.roblox platform-transfer --check --stills
python -B -m pipeline.produce roblox platform-transfer --stage preview
```

## Existing graphics and painted Character routes

Candidates stage in `trial vids/`; review packets, proofs, and critiques stay under `<engine>/<project>/renders/gateway/render-*/`. Final approved targets go in `YT-videos/` or `echo vids/`. Before handing off, move retained candidate/intermediate MP4s to `trial vids/` with project and packet ID in the filename and verify resolution by packet hash ([Gateway media resolution](../gateway/review/README.md)).

Run from the workspace root with the production venv:

```powershell
python tokenizer/tokenize.py minimalism-engine/my-story/script.json --engine minimalism --json
python -m pipeline.produce minimalism my-story --stage preview
python -m pipeline.produce minimalism my-story --out YT-videos/21-my-story.mp4

# ECHO engine (16:9 active picture in 9:16, opted out of Min/Neu source rotation)
python tokenizer/tokenize.py echo-engine/my-story/script.json --engine echo --timed --json
python -m pipeline.produce echo my-story --stage preview
python -m pipeline.produce echo my-story --out "echo vids/echo-my-story.mp4" --keep-source

# Character Engine with a prepared narration bundle and episode mix
python -m pipeline.character dry-footprint
python -m pipeline.produce character dry-footprint --stage preview
python -m pipeline.produce character dry-footprint --out YT-videos/dry-footprint.mp4
```

`produce.py` checks narration provenance, runs `--check --stills` (use `--times` for chosen timestamps, `--reuse-legacy-audio` for legacy bundles, `--rebuild` to force re-encode), writes `normal-review.json`, and updates `tokenizer/usage_history.json` on non-draft builds. Playback, critique, and release follow [gateway/review/README.md](../gateway/review/README.md); quality floor and SIE feedback follow [boundary.md](../boundary.md) and [gateway/quality/README.md](../gateway/quality/README.md#reviewer-feedback-and-local-guidance).

For imported ECHO narration, set `audioSource` in `script.json` or run `echo-engine/scripts/render.py <project> --audio --import-audio <local-path>`.

Character Engine uses its [Remotion stills adapter](../character-engine/README.md#produce-through-normal). Normal reuses matching stills, checks the prepared audio binding, and stages a `character-stills-v1` packet. Gateway writes the recorded destination after approval and the lessons audit.

## Selective dictionary and library growth

At closeout, nominate verified script phrases pointing to an existing prop (`--add-phrase` checks availability plus positive/counterexample), or promote reusable visuals into `shared/` or engine `core/`, update [VISUAL_LIBRARY.md](../shared/VISUAL_LIBRARY.md), and pass `python gateway/review/check_library.py`:

```powershell
python tokenizer/tokenize.py --engine minimalism --add-phrase "refundable plane ticket" --asset "boarding pass" --example "He bought a refundable plane ticket." --counterexample "He got a refund on a concert ticket."
```

## Source rotation

Retains the last **8** distinct non-draft Min/Neu projects in `pipeline/source-retention.json` (plus fixtures and ECHO). After a 9th distinct non-draft build passes refining, `pipeline/retention.py` archives the oldest project's source manifest in `pipeline/source-retention-archive.json` and removes only its authored code while preserving media, timing data, production notes, and Gateway packets. Use `--keep-source` to opt out.
