# Video-first VoiceStudio roadmap

Build a local VoiceStudio edition for making voiceovers and dubbing videos. The desktop app opens in **Narration** and has two other tabs, **Voices** and **Dubbing**. Antigravity uses the same backend as the desktop app. Remotion consumes the audio and timing files from either workflow.

## App flow

### Narration

1. Choose **Generate** or **Import audio**. For Generate, paste or import a script and choose a saved voice. For Import, supply a recording and its script. Use this path for ECHO's existing ElevenLabs workflow.
2. Audition a line, adjust speed and pronunciation, and regenerate individual lines as needed. Keep the approved lines when retrying another line. Recalculate downstream timings after a change.
3. Review the assembled take and export `narration.wav`, `lines.json`, and `words.json`. Record which script, voice, and take produced those files.

### Voices

- **Voice cloning.** Add an authorized reference recording, name the voice, audition it with a test line, and save it for Narration and Dubbing.
- **Voice design.** Describe a voice or adjust traits such as pitch and accent. Audition the result and save the design as a voice profile.
- **Archetypes.** Browse a bundled set of voice design recipes, preview a preset, and save it as a starting point for a project voice.
- **Portable personas.** Inspect, import, and export VoiceStudio's `.ovsvoice` profile packages. Imported profiles appear in the same voice picker and follow the same reference permissions.
- Keep model installation, availability, licensing information, and hardware checks accessible from Voices. Availability of cloning and design depends on the engine.

For ECHO, preserve the existing ElevenLabs sound through imported takes. For local cloning, use an original reference recording you own or have permission to use. Confirm the specific permissions before using generated audio or a library voice as a cloning reference.

### Dubbing

1. Import a video and transcribe it into timed segments. Detect speakers and let the editor correct boundaries, speaker labels, and transcript text.
2. Keep the dialogue in its original language or translate it. Assign a saved voice to each speaker.
3. Generate and preview dub segments against the picture. Retry individual segments and flag lines that run past their assigned window. Preserve the source background audio where separation works, and preview the mix.
4. Export the dubbed MP4, a separate WAV, and subtitles. Supply line and word timings against the exported dub so Remotion can use the audio directly.

## Shared backend and scope

Keep local speech generation, saved profiles, transcription and alignment, speaker detection, vocal isolation, pronunciation and glossaries, project saves, FFmpeg media handling, and a job queue with progress, cancellation, and retry. Use the existing word aligner where practical. Expose script generation and audio import to Antigravity first, then add dubbing jobs. Return the same narration bundle from the app and the agent interface.

Drop dictation, standalone Stories and Audiobooks workspaces, standalone voice conversion and sound effects, public sharing and marketplaces, telephony, cloud sync, remote GPU management, and watch folders from this edition. Keep transcription and vocal isolation available inside Dubbing. Keep the bundled archetype browser and local persona import and export.

## Build phases

| Phase | Deliverable and acceptance check |
| --- | --- |
| **1 · Narration foundation** | Wrap the existing backend and validate one local cloning-capable engine on this machine. Generate a complete short, retry one line, and import an ECHO ElevenLabs take. Both routes must produce valid timing bundles that load in Remotion. Benchmark local generation before choosing the default. OmniVoice timed out during the pilot. |
| **2 · Voices** | Add cloning, voice design, archetype previews, and portable personas. Verify that a saved voice is selectable in both workflows. Export and reimport a persona and verify its settings and required model are represented correctly. |
| **3 · Dubbing** | Complete a short multi-speaker dub from video import through segment review and export. Verify speaker assignment, segment retries, dialogue timing, background mix, and the exported video, WAV, and subtitles. |
| **4 · Antigravity handoff and cleanup** | Document one complete narration job and one dubbing job for Antigravity. Confirm it can acquire the audio and timings and assemble a preview in Remotion. Hide unused workspaces from the new edition and trim their code after both workflows pass. Keep the upstream VoiceStudio source available during that work. |
