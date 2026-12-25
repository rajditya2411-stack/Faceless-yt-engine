# Learning — DEXON: China's One-Click Emotion Off Robot Rule (`china-robots`, `v1`)

- **Candidate:** `trial vids/china-robots--render-1ck96gji--v1.mp4` (`35.98 s`, `5.07 MB`, `sha256: 0865f015e9c0564088595c09afc4ed96c9ba6823a64ca044165c6d17e47537b8`).
- **Gateway Packet:** `minimalism-engine/china-robots/renders/gateway/render-1ck96gji/`.
- **Audio & Pace:** ElevenLabs Habib `1.18×` (`90` words); **`-13.9 LUFS / -1.8 dBTP`** using `bgm-engine` **`library:dexon_the_complex`** + **`dexon_verdict`** segment (`24.0–32.0 s`) + 15 targeted cues (zero comedy SFX).
- **Proxy Results:** `graphics: 100.0 (24)`, `editing: 100.0 (4)`, `motion: 81.82 (11)`, `rounded_paths_observed: 0`. Advisories: `hook_switch` (`2.08s`, started animation before cue), `three_rules` (`17.24s`, `3` visible prior to snap), `long_low_change_hold` (`rules` `18.15–24.05s`, right checklist updates inside static left crop).
- **Lessons:** Keep top `sourceTag` at `y >= 36` on `zoom >= 1.09` push shots so the tag stays inside the inner safe-zone rectangle at the end of the zoom. Verify `qualityCues` `at` matches the exact start of the visual animation (not mid-settle).
- **Approval Status:** Pending user review (`unapproved` in `pipeline/approval-queue.json`).


## Final Approved `v2` Update (2026-12-24)
- **Promoted:** `dexon vids/china-robots.mp4` (`render-95hz4wp2`, SHA-256 `3c9741d784d202c4fa575ddb8fa5faefc2db2ef8d2d3f0148873d9e1775bb669`, `-14.11 LUFS / -1.52 dBTP`) — deleted from `trial vids/`.
- **Fix applied:** Replaced **all 4** generated B-roll plates with real press photos & article screenshots (The Guardian NOETIX humanoid, BBC News humanoid close-up + headline crop, AI Briefing Announcement No. 63 screenshot, CC BY 3.0 Unitree Go2 photo) + un-ducked Type-2 SFX & louder BGM.
