# Learning — `optimus-gen-3` v3 Full-Bleed `9:16` (`render-xmckztt3`)

- **First full production run of `dexon-vertical-v1` (`1080×1920`, zero letterbox bars):** Every Stitch `13228698327301296925` layout (`01–06`) passed `graphics: 100.0 (24/24)`, `widgets: 100.0 (7/7)`, `editing: 100.0 (4/4)`, `rounded_paths_observed: 0`, and `caption_issues: []` on the very first full encode.
- **Two-part VO splice + non-overlapping `bgm-engine` segments:** Passing `"bed": "none"` with 3 non-overlapping `segments` cleanly created two real audible micro-pauses (`184 ms` @ `15.905 s`, `226 ms` @ `31.423 s`) with zero code changes to `bgm-engine/engine.py`.
- **Camera staging threshold (`check.py`):** `move(1.0, 1.03)` yields `0.024 < 0.025` delta between `0.1` and `0.9` sample points — always use `>= 1.045` for `move()` on alternating shots.
- **PowerShell 5.1 UTF-8 gotcha:** Never redirect `tokenizer/tokenize.py > tokenizer.json` in PowerShell 5.1 (writes UTF-16 LE BOM, rejected by `read_json_no_bom`); write via Python UTF-8 without BOM.
- **Tight `qualityCues` bounds:** On wide `splitEquation` rows (`902 px`), declare cue bounds around the mutating right-side status region (`x: 560..950`) rather than the whole dark row to avoid benign wide-bounds pixel-dilution advisories.
