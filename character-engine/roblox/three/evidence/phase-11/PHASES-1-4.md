# Phases 1–4 follow-up

| Scene and benchmark | WebGL capture | Three.js capture | WebGL total | Three.js total |
|---|---:|---:|---:|---:|
| Selwick Street, grouped stills retest | 4.90 s | 4.02 s | 34.06 s | 22.58 s |
| Platform Transfer, delayed encode start | 13.44 s | 10.43 s | 75.45 s | 69.15 s |

Each result is a median of three alternating passes with matched frame size, clock and audio. Both passed the fidelity comparison. The [first follow-up run](../phase123-local/summary.json) includes a Selwick total-time miss of 0.025 s. The [Selwick retest](../dense-local/summary.json) includes one unusually long WebGL run and substantial variation between passes. The results describe this machine and these runs. SwiftShader was tested for frame seeking at each resolution. Full throughput was measured on the integrated graphics backend.

New authored scenes choose a fixed detail level per shot based on nearest camera approach. The tiered path covers actors, street facades, the passing vehicle, rain and directional shadows. Asset hashes allow unrelated GLB changes to preserve valid cached conversions and shots. The authoring template precomputes and persists travel, cameras and base lighting. Existing low-level scenes choose their own detail and animation strategy. Baked lighting remains an authoring option.

All 16 recurring actors have a stable voice ID. The saved profile carries the selected model and continuity, and the catalog supplies the appearance. Voice IDs are production labels that can be bound to recorded or generated audio. A two-project rehearsal preserved Mara's voice and the heart key continuity entry. Disappointment and determination have body poses, and close shots add costume and hair detail.

The browser acting verifier covers 36 actions, the shared grip interval, floor contact and the head-relative phone grip. The chair action accepts an authored pelvis socket and uses the standing mark for foot targets. Use `actor.sit({target,frames,attack,release})` and `actor.holdPhone({hand,frames,attack,release})` in the current authoring template. For a visible handset use the hand tip or the exported phone socket in the scene's paint callback. Door, phone and seat geometry remain authored scene assets. Point collision tests include a diagonal path that would otherwise cross a narrow wall between sampled frames. The collision model remains a point approximation with authored trajectories for complex motion.

The previous full regression ran 25 tests. The follow-up replay covered four cache and detail tests, the cast transfer rehearsal, the motion suite and the browser acting verifier.
