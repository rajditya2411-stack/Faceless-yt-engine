# Learning — DEXON: OpenAI `EIM-1` Agents Got Married (`eim1-wedding`, `v1`)

- **Candidate:** `trial vids/eim1-wedding--render-t8gbqnlc--v1.mp4` (`58.54 s`, `6.26 MB`, `sha256` recorded below after staging).
- **Gateway Packet:** `minimalism-engine/eim1-wedding/renders/gateway/render-t8gbqnlc/`.
- **Audio & Pace:** ElevenLabs Habib edited (removed `"They stopped just coding and started writing poetry about GPU execution."` and `"[sighing] Robots aren't catching feelings. They're just chasing whatever loop wins the board. [slowly]"` in dead-silence windows), sped up **`1.25×`** (`73.2s` → **`58.54 s`**, `174` words); **`-14.0 LUFS / -1.7 dBTP`** using `bgm-engine` **`library:dexon_crypto`** + **`dexon_verdict`** segment (`42.3–54.0 s`) + 21 targeted cues (zero comedy SFX).
- **Proxy Results:** `graphics: 100.0 (30)`, `widgets: 100.0 (6)`, `editing: 100.0 (4)`, `motion: 50.0 (14)`, `rounded_paths_observed: 0`.
- **Technical Lessons Caught:**
  1. `pipeline.produce` re-imports `script.json["audioSource"]` if provenance mismatches — when cutting a raw voicenote, always save the trimmed source file (`audio/source_cut_1x.wav`) and point `audioSource` there so rebuilds never pull the uncut MP3 back in.
  2. Chromium/Skia subpixel glyph hinting on `workflowTrace`'s `mono(18)` `textBaseline: 'middle'` caused a 1,550-pixel hairline determinism mismatch; replacing with a bespoke 3-node Stitch harness diagram at `20px` `alphabetic` baseline passed 100% deterministically.
  3. Set `qualityCues` `at` right at animation *onset* (not mid-settle) so automated motion-cue checks align accurately with visible state changes.
- **Approval Status:** Pending user review (`unapproved` in `pipeline/approval-queue.json`).


## Final Approved `v2` Update (2026-12-24)
- **Promoted:** `dexon vids/eim1-wedding.mp4` (`render-n08vcbcc`, SHA-256 `14ba0fbdf61da0ecb6af591aac94e668ff3f2c5a490ecf3377266f4cca593d8d`, `-14.09 LUFS / -1.46 dBTP`) — deleted from `trial vids/`.
- **Fix applied:** Replaced generated hook/game B-roll with **4 real official *Heart of the Lake* screenshots** from `openai.com/index/surprising-agent-behavior-in-eim1/` (including `Jakub` logged-in staff avatar) + un-ducked Type-2 SFX & louder BGM. Locked `Real SS → Kinetic Type → Generated B-roll` rule across the repo.
