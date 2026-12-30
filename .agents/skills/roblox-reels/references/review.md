# Preview, encode and recover

Use the PowerShell variables from production.md. Review current gateway/review/CRITIQUE.md, gateway/review/README.md and gateway/quality/LEARNING.md. Follow the project's delivery rules. The Roblox reference has a scene-aware local runner. Its preview generates stills. For motion review also sample the hardest action at playback speed.

## Preflight

```powershell
& $py "$skill/scripts/check_episode.py" $ep
& $py "$ep/render.py" --check --stills --stage preview
```

The checker expects the Green Lamp data contract, including literal FPS, LENGTH and STARTS in render.py, a script, timed lines, PCM mix and narration WAVs, and production files. It checks consistency and packet identity. Inspect the actual film for creative quality. If your renderer has a different contract, adapt the checker to the actual source of truth.

Open stills/contact.jpg. Add first, midpoint, last and contact-frame times to SAMPLES for risky shots. Include all caption changes on clues. Use the renderer's existing Playwright page inside the browser lifetime. For a short motion preview, adapt the following at the end of contact() with the real action interval. This writes only the selected range with its mix.

```python
start, stop = 31.5, 37.8
first, last = round(start * FPS), round(stop * FPS)
command = [
    "ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS),
    "-vcodec", "mjpeg", "-i", "pipe:0", "-ss", str(first / FPS),
    "-i", str(HERE / "data/mix.wav"), "-t", str((last-first) / FPS),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
    str(HERE / "stills/action-preview.mp4")]
with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
    for frame in range(first, last):
        payload = page.evaluate("t => window.capture(t)", frame / FPS)
        proc.stdin.write(base64.b64decode(payload))
    proc.stdin.close()
    if proc.wait():
        raise RuntimeError("Motion preview failed")
```

Watch once muted. Identify the decision and consequence without narration. Then listen with the picture hidden. Identify the speaker, why they acted and why the next moment matters. Watch together and verify contacts and sound. If either is unclear, repair the underlying cause and repeat that range.

## Encode

Make sure the new target name, duration, capture path and engine profile are correct. Use the project's normal runner when it supports this project. Green Lamp's own entry point is below.

```powershell
& $py "$ep/render.py" --stage build
```

The reference uses Chrome WebGL2, captures JPEG frames in batches, scales with Lanczos, encodes H.264 yuv420p at 30 fps and AAC 192 kbps, and invokes Gateway. The reference loop requests 10 frames at once. Cap the last batch at the remaining frame count for lengths that do not divide evenly by 10. Keep the process alive, follow its progress and check the final exit code. A growing temporary file is insufficient evidence of a successful build.

## Verify exact bytes

Use the actual packet ID printed by the runner. Example verification of the existing reference from the repo root:

```powershell
& $py "$skill/scripts/check_episode.py" $ref --video 'trial vids/roblox--lantern-01--render-xw7cqsd7.mp4' --report "$ref/renders/gateway/render-xw7cqsd7/refining-pass.json"
```

Substitute the new project, staged file and report together. Inspect all shot sheets, the final file with sound from beginning to end, stream timing, loudness and dark-frame flags. Check the first spoken sound and last syllable. Record accurate critique in the packet, fill review.json only for checks actually performed and put learning.md in production. A technical pass leaves approval with the user. Preserve the hash, prior delivery and feedback approval process. If playback is unavailable, explain exactly which checks ran and leave the attestation pending.

## Recover common failures

- If the browser stays blank, inspect page errors, WebGL2 availability, file access flags and GLB paths. Wait for window.capture. Test a known timestamp. Check for undefined mesh group names and out-of-range matrices.
- If a shot is wrong, fix the source, preview it at phone size and use an isolated replacement when feasible. See lantern-01/insert.py for the pattern. It has hardcoded Green Lamp frames 855–944 and its own gain correction. Recalculate all frame numbers and gains for the current reel. Verify frames adjacent to the splice and confirm total duration.
- If the measured integrated loudness is outside −14.5 to −13.5 LUFS, calculate gain as −14 minus measured LUFS. Inspect true peak after encoding, at or below −0.9 dBTP. Correct the gain once. For an audio-only fix copy the picture stream and remaster the audio. Keep image and audio stream boundaries matched and run verification again.
- A failed prepare can leave a complete candidate in the packet. Probe it before repeating a costly render. Use gate.new_candidate, gate.prepare and the current technical payload in render.py. Include canvas_lint.sampled_shots and canvas_lint.warnings from the actual review. Gateway moves the candidate into trial vids itself. Resolve media_path and SHA-256 after staging. Every byte-changing edit needs a fresh matching packet.
- The sample verify.py has a historical resume ID. Use a fresh packet for new work. Avoid transferring review decisions, warnings or hash values from the example.
