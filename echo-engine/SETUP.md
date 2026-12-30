# Run the ECHO study

From the folder containing SKILL.md, use a Python 3.11 environment with Playwright, NumPy and Pillow. The tested versions are in [requirements](requirements-preview.txt). Install Chromium through Playwright or provide local Chrome. FFmpeg and ffprobe on PATH with libx264, AAC and sidechaincompress are needed for MP4 output. No model, API key, previous episode, live database or repository is needed for this study. Keep the folder structure intact.

```powershell
# Only when setting up a new environment
python -m pip install -r requirements-preview.txt
python -m playwright install chromium
# Browser proof, then the optional playable pair
python -B fluid-link/preview.py
python -B fluid-link/preview.py --encode
```

The harness intercepts browser requests locally. It reads the bundled fonts, core modules, caption ownership helper, project and fixed voice bundle. It writes trace JSON and contact sheets in `fluid-link/proof`. The second command also writes `machine.mp4` (muted) and `type.mp4` (narration, synthesized score and effects). Specify `--out PATH` to keep separate runs and `--only type` or `--only machine` for repairs. Use Python without optimization so the assertions run. The 5.692 s word clock rounds to 171 frames at 30 fps. Audio gets 8 ms of trailing padding. Check both 270×480 portraits and active crops. The test verifies this specific script and fixture. Update the assertions when designing another example.

If Playwright cannot start, check its driver permission and browser installation. For missing assets restore the complete package. For cue failures verify the spoken words, occurrence and timing provenance. Word index 9 is estimated. The example uses the authored line boundary there. A changed script requires new audio and alignment.

## Repository production

Use the full workspace for a new production. Keep the installed standalone study separate from an existing engine. Open `PRODUCTION_HANDOFF.md`, `profiles/ECHO.md`, `gateway/lessons.md`, `tokenizer/DIRECTOR.md` and the shared playbook. Inspect the benchmark for the four failure cases listed in the boundary. The full repository supplies the tokenizer, shared renderer inputs, voice tools, Normal and Gateway. Script changes need local Kokoro ONNX and voice weights or approved imported narration plus a working aligner. This study used kokoro-onnx 0.6.1 and faster-whisper 1.2.1 with small.en. Check the renderer’s Python path on a new machine.

From the repository root, replace `my-story` with the new folder name. Use the workspace Python environment. Write production/brief.md first, then save the tokenizer JSON and shot plan. Build index.html, script.json and story.js at the same depth as the study. Plan original art before opening prior projects.

```powershell
python -B tokenizer/tokenize.py echo-engine/my-story/script.json --engine echo --json
python -B echo-engine/scripts/render.py my-story --audio
python -B -m pipeline.produce echo my-story --stage preview
```

Normal uses the timed tokenizer, browser check and stills. It can reuse matching narration and previews. For explicit diagnosis run `python -B echo-engine/scripts/render.py my-story --check --stills --times shots`. For moving proof adapt the local preview harness to the new shot clock. It bypasses release stages and cannot certify the final mix. Proceed to a full build only when commissioned. Review the exact staged file with sound, complete the packet, and keep feedback approval and publication separate.
