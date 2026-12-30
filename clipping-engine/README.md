# Podcast clipping

In Antigravity, open this repository and ask “Use podcast-clipping to make reels from this episode” with a YouTube link or local path. The [skill](../.agents/skills/podcast-clipping/SKILL.md) handles caption handoff, ranking and local rendering. Prefer clean source footage because the composition burns in its own captions.

## Local setup

Use Python 3.11+, FFmpeg and ffprobe on PATH, and this repository's SupoClip backend source. YouTube intake also uses Node and local yt-dlp packages. Run from the repository root on a fresh machine.

```powershell
python -m pip install --target clipping-engine/.local/packages yt-dlp yt-dlp-ejs opencv-python-headless Pillow faster-whisper
python -m unittest discover -s clipping-engine
```

## Running stages directly

```powershell
python clipping-engine/clip.py prepare "YOUTUBE_URL"
python clipping-engine/clip.py prepare "episode.mp4" --captions "words.json"
python clipping-engine/clip.py status JOB
python clipping-engine/clip.py transcribe JOB
python clipping-engine/clip.py analyze JOB --captions "words.json"
python clipping-engine/clip.py analyze JOB --picks "picks.json"
python clipping-engine/clip.py render JOB --stage preview
python clipping-engine/clip.py render JOB --stage build
```

Replace JOB with the printed ID. Prepare tries a matching original-language YouTube caption track first. If none is usable, it downloads audio only and runs Whisper locally. The first use of an uncached Whisper model downloads the model weights. Set `CLIPPING_WHISPER_PYTHON` to use an existing Python environment with faster-whisper. Use `transcribe JOB` to retry a failed fallback.

After ranking, preview fetches only the selected time ranges with original audio and caches them for build. If YouTube fails to serve a range, use a local source file. New jobs store transcripts, picks, temporary media, and cached ranges under `-clipping temp data/jobs/`. Reuse the job ID to resume. Existing job IDs also resolve in the legacy folder.

Use sequential UTF-8 captions with source-relative timings. Supply JSON words as a list or under words. Use text/startMs/endMs for integer milliseconds, w/s/e or word/start/end for seconds. Optional speaker changes mark boundaries. For phrase timing use a cues array, SRT or non-overlapping VTT. The engine binds the transcript to the local media hash or YouTube video identity and duration.

Read the numbered sections in the analysis directory. They cover ten minutes each with up to a minute of overlap. For unpunctuated passages, inspect forced breaks around 20 seconds for a complete thought. Follow the skill's picks example. The engine uses ranked order, accepts up to five distinct continuous 25–60 second excerpts (7–60 for briefing, contrast and keepsake), and records skipped reasons. A changed transcript gets a new revision. Use the plan path from status for the current results.

Each rank keeps one prepared cut, master.wav and edit.json with face tracks in its prepared folder. Preview and build verify the input fingerprint, source and file hashes before reuse. Check preparationCache in status.json. Clearing prepared after release is safe. Keep it while reviewing or retrying a build.

Inspect preview stills and the four-second MP4 before building. FFmpeg with libass renders the captions, tracked portrait crop or split layout, and subtle zooms. Choose `captionStyle` and `musicBed` per pick using the [editing skill](../.agents/skills/podcast-reel-editing/SKILL.md). Picks without style or music fields default to Newsprint with original dialogue. Music is ducked under speech, and its credit is included in the release manifest. [Music catalog](music/README.md)

Install the Remotion dependencies with `npm ci --prefix REMOTION` only for extra graphics work. Use `--renderer remotion` for both preview and build of that cut. The final output is 1080 × 1920 H.264/AAC at 30 fps. Retry build to reuse verified packets, or add `--rank N --rebuild` for a fresh review packet.

## Review and release

Read the packet and candidate paths from `status JOB`. Follow the [Gateway critique guide](../gateway/review/CRITIQUE.md). Inspect the full staged MP4 with audio and the shot sheets. Record actual observations in critique.md, review.json and sie-feedback.json. Run the review command, read current lessons and complete lessons-audit.json. Use the repository production Python environment with NumPy for Gateway commands.

```powershell
python gateway/review/check.py review "PACKET"
Get-FileHash -Algorithm SHA256 -LiteralPath "CANDIDATE", "PACKET/sie-feedback.json"
```

Present the candidate, feedback file and both current hashes for explicit approval. Only after approval of these exact files run the following with lowercase hashes.

```powershell
python -m gateway.quality sie approve "PACKET" --video-sha256 VIDEO_HASH --feedback-sha256 FEEDBACK_HASH
python clipping-engine/clip.py render JOB --stage release --rank N
```

Gateway checks the approved hashes and review, then releases the rank under `clipping vids/episode-<source hash prefix>/<job>/`. Verify the reported MP4 against released.json and manifest.json. Record playback findings and lessons in the rank's production/learning.md.

## Attribution

Modified clipping workflow based on SupoClip. [Original repository](https://github.com/FujiwaraChoki/supoclip) · [Official website](https://www.supoclip.com/). Uses the local language helpers and adapts sentence boundary logic from workflows/units.py under the [SupoClip Noncommercial Source License](../supoclip/backend/LICENSE).

