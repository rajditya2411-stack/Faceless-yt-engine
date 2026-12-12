# Learning Note — The Teenager Who Crashed MySpace (`neubrutalism-engine/myspace-samy-worm`)

- **Candidate:** `neubrutalism-engine/myspace-samy-worm/renders/gateway/render-9j_azkqo` (SHA-256 `aaae64a39fe9c6650cffa1833e11c7d52f4109efbea9221154514b30253b3fd7`)
- **Delivery:** `YT-videos/24-the-teenager-who-crashed-myspace.mp4` (`38.70 s`, `-14.1 LUFS`, `-1.0 dBFS` peak)
- **What worked:**
  - 8-shot Neubrutalism edit with `slide`, `shutterWipe`, and `comicIris` transitions + clean cuts, exponential worm-spread curve, and `routedEvidenceChain` achieved `motion: 100.0`, `graphics: 100.0`, and `editing: 100.0`.
  - Inspecting `contact.png` and `shot-06/07.jpg` caught `hudHeader(c, tag, code, p, opts)` and `bentoStat` / `broadcastScoreboard` / `documentStampKit` argument mismatches before release.
- **Next-use check:** Always verify `hudHeader(ctx, tagStr, codeStr, p, opts)` and `evidence_widgets.js` `(ctx, boundsObj, dataObj, p)` signatures before previewing.
