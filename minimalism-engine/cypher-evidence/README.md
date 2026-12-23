# DEXON screenshot workflow

Capture the relevant visible section of a public page in a browser. An agent-directed capture or a manually saved screenshot uses the same input. Crop out browser chrome and remove sensitive material from the image before recording the hash. Keep the actual source pixels for the excerpt.

Save the excerpt under the project's `assets/evidence/` and add it to `manifest.json`. Record `file`, `url`, `captured_at`, `sha256`, `source_dims`, `crop_rect`, `shot`, `purpose`, and `redactions`. Dimensions and crops use image pixels. Redactions describe edits already applied to the saved image. Use the consuming shot's exact ID.

Use `bootEngine(buildStory, { screenshots: true })` and retrieve each asset inside the story with the provided `screenshot(shotId, file)` function. The filename is optional when the shot has one screenshot. Put its context crop and the exact focus rectangle in the shot plan. Pass the focus to `drawScreenshot` with cue-driven progress.

Run the shared manifest check and the normal portrait preview from the repository root.

```powershell
python -B -m shared.evidence_intake minimalism-engine/cypher-evidence --required
python -B -m pipeline.produce minimalism cypher-evidence --stage preview
```

The preview checks the evidence files and serves them from the local project. Chromium blocks external page requests for these renders. An encode also snapshots the validated image files before rendering its frames.
