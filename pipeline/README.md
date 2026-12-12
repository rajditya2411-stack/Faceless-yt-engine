# Normal production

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
