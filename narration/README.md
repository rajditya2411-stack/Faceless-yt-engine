# VoiceStudio Narration

On this Windows computer, double-click [VoiceStudio.cmd](VoiceStudio.cmd). The editor uses the existing Faceless Python environment, FFmpeg, local Kokoro files, Whisper small.en, and the installed VoiceStudio OmniVoice runtime for saved cloned profiles.

## Make a voiceover

1. Choose Generate and a saved voice. Paste one spoken beat per line or load a text file or a Faceless script JSON. Spell out numbers as spoken. The existing aligner targets English.
2. Put the cursor on a line. Set its speed and optional **Say as** pronunciation. **Audition line** synthesizes just that line. The original wording stays in the caption script.
3. **Create take** generates all lines and aligns the assembled WAV. To correct a line, edit only that line, place the cursor there, and press **Retry line**. The worker copies the other line WAVs and recalculates the timeline. Keep the same voice and line count for retries.
4. **Play take** reviews the last completed take. **Save project** stores the editor settings and its link to the local take. **Export bundle** copies that take into a new folder named for its ID, with script.json and the data folder. Keep the source recording available for later import verification.
5. For existing ECHO audio, select **Import audio**, choose the recording, enter its matching transcript, and create a take. The saved Nishi profile is a separate generation choice. The import path preserves the recorded performance.

## Local agent interface

Run in PowerShell from the repository root. The last output line is the new take directory. The editor and command-line interface call the same worker. The first argument can also be a UTF-8 text file.

```powershell
$py="$env:USERPROFILE/.faceless-shorts/venv/Scripts/python.exe"
& $py -B -m narration.studio path/to/script.json --voice af_heart
& $py -B -m narration.studio path/to/edited.json --voice af_heart --retry path/to/previous/take --line 2
& $py -B -m narration.studio path/to/transcript.txt --audio path/to/take.mp3
```

The JSON format uses a `lines` array of objects with `text`, optional `pronunciation`, speed from 0.5 to 2 and gap in seconds. Select the voice with the picker or CLI flag. Line numbers in the editor and CLI start at one. The exported timing arrays use zero-based indices. Each export includes the script hash, voice, take ID, file digests and alignment method in `data/audio-provenance.json`. Review estimated indices before anchoring precise visual cues.

The [Remotion check](remotion-check.cjs) renders actual audio, line and word cues in a local check composition. Set CHROME_PATH to installed chrome.exe, then run `node narration/remotion-check.cjs path/to/take path/to/other/take`. Generated previews and takes are private local files under narration/local by default.
