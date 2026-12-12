# Production Learning Note: The Pudding Guy Who Flew Free Forever

- **Video:** `YT-videos/21-the-pudding-guy-who-flew-free-forever.mp4`
- **Engine:** `neubrutalism` (`neubrutalism-engine/pudding-guy/`)
- **Candidate:** `render-rrx27puw` (`sha256: 17622f080ef22b1bd5936587c0711d5393314638b93217d586734900ea8720b5`)

## What Worked
1. **Using the new engine upgrades directly:** Combining `drawCityWorld({ layout: 'boulevard' })` + `drawCharacter` (`kai`, `mira`) from `shared/city.js` and `shared/characters.js` with `routedEvidenceChain`, `trackedArtifactTransfer`, `statefulDeviceScreen`, `merchantTerminal`, `shippingManifest`, `broadcastScoreboard`, `incidentStatusBoard`, `ticketPassKit`, `paymentArtifact`, and `documentStampKit` gave every beat a distinct visual paradigm.
2. **Stills inspection before full render:** Inspecting `still_00..04` caught the `hold(hx, hy, hc)` coordinate offset (passing `hx - 36, hy - 70` places held props in the character's hand rather than at `(0, 0)` feet) and improved label contrast (`COST: $2.50` in black ink on yellow).

## Reusable Takeaway for Next Video
- In `neubrutalism-engine`, audio `cues` require `{ t, type, gain }` (not `{ at, sfx, vol }`).
- In `drawCharacter(..., { hold(hx, hy, hc) })`, always offset from `(hx, hy)` inside `hc`.
