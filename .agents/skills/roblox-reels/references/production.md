# From a story file to a playable reel

This walkthrough preserves the episode-local Selwick workflow for older projects. Start new frame-clock projects with the [performance guide](performance.md).

## 1. Establish the job

Read context.md and codex.md. Check newer user decisions first. Find the supplied PDF, the story name, episode title, episode number, first and last spoken line, timed action, next episode opening and serial ending. PDF text can run across a page break. Check the following page before deciding the episode is complete. Inspect images of any page where text reading order is unclear. Use the PDF skill when available. In this workspace the bundled runtime can extract the reference like this.

```powershell
$pdfPython = "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"
& $pdfPython -X utf8 -c "from pathlib import Path; from pypdf import PdfReader; f,=Path('.').glob('Selwick Stories*Three Serials*.pdf'); pages=PdfReader(f).pages; print('\n'.join(p.extract_text() for p in pages[:4]))"
```

Change the page selection for the commission. Record source pages, identities, time of day, location, hidden facts, physical evidence, state at the cut and events that belong later. A story ending informs staging. The episode boundary decides what viewers learn today.

## 2. Set up a clean episode

Use the project Python with Kokoro, SciPy, NumPy, Pillow and Playwright. Locate FFmpeg, ffprobe and Chrome. Node runs the bundled Sculta CLI when new models are needed. Example PowerShell session from the workspace root, substituting the requested slug for lantern-02.

```powershell
$py = "$env:USERPROFILE/.faceless-shorts/venv/Scripts/python.exe"
$skill = '.agents/skills/roblox-reels'
$ref = 'character-engine/roblox/lantern-01'
$ep = 'character-engine/roblox/lantern-02'
Get-Command ffmpeg,ffprobe,node
& $py -c "import numpy,scipy,PIL,playwright,kokoro_onnx; from shared import voice; print(voice.KDIR, [n for n in voice.FILES if not (voice.KDIR/n).exists()])"
Get-Content character-engine/roblox-characters/catalog.json -First 36
```

If a model file is missing, check shared/voice.py and use its documented download path. Resolve the actual browser path and set CHARACTER_BROWSER_EXECUTABLE if needed. For an existing project, inspect its stage and resume. For a brand new project only, create its folders and copy the reusable entry points.

```powershell
if (Test-Path $ep) { throw 'Existing project. Inspect and resume before copying.' }
New-Item -ItemType Directory -Path $ep
foreach ($dir in 'production','assets','data','stills') { New-Item -ItemType Directory -Path "$ep/$dir" }
foreach ($file in 'index.html','scene.js','render.py','voiceover.py','mix.py') { Copy-Item -LiteralPath "$ref/$file" -Destination "$ep/$file" }
```

Edit these copies immediately. The reference prepare.py rebuilds code from literal slices of house-counted-three and overwrites scene.js and render.py. Prefer the already generated scene.js as the starting point for a new episode. Keep the imports, math, mesh loader, camera helpers and drawActor. Replace the old title, actorIds, timed facial conditions, sets, shot branches, glows, sound cues, caption rules and end card. Remove unused inherited drawing code. Update the renderer's target slug, output paths, FPS, LENGTH, ordered STARTS and sample times. Check for stale names before rendering. Keep the exact project depth for the relative library and repository paths.

## 3. Direct the episode on paper

Write production/brief.md with Selwick Stories, Original fiction × Character Engine, Roblox, character-roblox-3d-v1, 9:16, the source, duration, narrator, cast IDs, locations, factual or continuity constraints and the final hook. Then plan the sound and camera together.

For each beat record start/end, spoken meaning, what belief changes, who moves, prop state before and after, eye and target in meters, field of view, light change, sound cue, caption position, and what must stay hidden. Write production/shot-plan.md. Include an establishing view, readable action, reaction and clue inserts where motivated. A silent pause still needs a visible change or deliberate held reaction.

## 4. Speak first, then time the film

In voiceover.py replace takes with (planned start, Kokoro speed, complete passage). Set narrator ID, consistent voice, title and length. Keep a narrator's reported speech in the same voice. Use the direction sheet for acting. Keep source lines and final timed lines in the same order.

```powershell
& $py "$ep/voiceover.py"
& $py -B tokenizer/tokenize.py "$ep/script.json" --engine character --json | Set-Content -Encoding utf8 "$ep/production/tokenizer.json"
```

Check the tokenizer summary against the passages. Choose visual matches for the story. Build native props for missing objects. In mix.py replace all fixed 55-second lengths, take-index overrides, tempo list, cue times, audio envelopes and output stops. Use the actual sample rate. Give the music and FX enough headroom. Recompute each start and end from the processed samples. If two passages overlap, rewrite or retime, regenerate and listen again. Never truncate the final syllable. Write the updated WAVs and data/lines.json.

```powershell
& $py "$ep/mix.py"
Get-Content "$ep/data/lines.json"
```

Inspect every spoken line, cue, pause, narrator identity and timestamp. The renderer reads start/end. The script's at values are planning marks. Derive the shot boundaries and gesture contacts from the heard performance. If narration changes later repeat synthesis, tokenization, mix, alignment and any dependent shots.

## 5. Implement the scene

Follow direction.md. Build geometry, acting, lighting, camera moves, captions and cuts in the new scene.js. Use index.html to load it as a module. Expose window.capture(t) returning a base64 JPEG without a data URI prefix. Repeated seeks to the same time must give the same scene. Drive motion from t, use seeded layout, and avoid frame-dependent state. Verify true stage dimensions. Green Lamp rasterized at 720 × 1280 and upscaled to 1080 × 1920. For native 1080 rendering scale overlay positions, projection and fonts consistently from a 720 × 1280 design space. Review at phone size.

## 6. Preview and finish

Follow review.md through the actual staged output. Keep dependencies, scripts and instructions in the project so the next episode can continue. Avoid copying previous audio, packets, approvals or delivered videos.
