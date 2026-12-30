# Visual Story Tokenizer (`tokenizer/`)

Use [profiles](../profiles/README.md) to set scope and [DIRECTOR.md](DIRECTOR.md) / [ENGINE_HANDOFF.md](ENGINE_HANDOFF.md) to turn reports into a shot plan.

Breaks `script.json` or raw narration into **metrics, nearby keyword pairs, visual concepts, and action cues**:

- **`LIBRARY`** — Reusable component in the selected engine or `shared/`. A widget match is optional support, not a requirement to wrap the beat in a card.
- **`LIBRARY [COOLDOWN]`** — Archetype/component used in the last `N` releases (`--window 0` disables). Prompt to vary staging or build bespoke art unless the component is clearly best.
- **`ONLINE / NEW`** — Novel story noun/metaphor. Build a bespoke `registerEntity` hero prop or custom motion scene rather than forcing a generic chart or panel.

Deterministic local analyzer (`visual_dictionary.json` + `library_registry.json`). When `quality.format` is set (or `--quality-format`), embeds a compact watchlist under `quality_history`. See [quality/README.md](../gateway/quality/README.md).

## Usage

```powershell
$py = "C:\Users\inatel\.faceless-shorts\venv\Scripts\python.exe"
& $py tokenizer\tokenize.py neubrutalism-engine\demo\script.json --engine neubrutalism --json
& $py tokenizer\tokenize.py --text "In 1982, Key West seceded from America." --engine neubrutalism
& $py tokenizer\tokenize.py --record video-26 --engine minimalism --widgets "statCard,hatchedBarCard"
& $py tokenizer\tokenize.py --promote maritime_route --category transportation --stems "shipping route,cargo voyage" --min-widget "drawIllustratedMap,mapRouteWidget" --neu-widget "drawIllustratedMap"
python -B -m unittest tokenizer/test_visual_tokenizer.py
```

- `--record` updates `usage_history.json` (also recorded automatically on non-draft `pipeline.produce` builds).
- `--promote` updates `library_registry.json` only (must reference existing exported component names).
- **ECHO (`--engine echo`):** Scopes `inventory("echo")` strictly to verified exports in `echo-engine/core/library.js`; keeps `createLocal*` under `reference_matches`. Use `--echo-widget` with `--promote`.
