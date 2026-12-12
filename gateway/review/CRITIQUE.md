# Critiquing an encoded Short

Resolve moved clips by packet hash. Use the exact encoded file named in `refining-pass.json`, keeping first and revised candidates with their evidence. See [review/README.md](README.md) and [lessons.md](../lessons.md).

## Watch as a viewer

Play the full candidate with sound uninterrupted. Record the opening promise, where the mechanism became clear, any attention drops, audio/SFX balance, caption legibility, and loop join. Scrub each shot at phone scale (`270x480`) to inspect entry, settled view, focal clarity, safe-zone clearance, and dead space. Leave playback attestation pending if audio/continuous playback could not be verified.

## Diagnose and revise

- **Engine identity:** Compare phone-size frames from hook, explanation, and payoff against the approved engine reference (stage, widget/prop surface, captions). Min: layered quiet depth, soft raised surfaces, fine rules, restrained accents. Neu: inked edges, hard shadow offsets, bold flat color, poster hierarchy.
- **Findings format:** Record **shot and timestamp -> viewer impact -> likely cause -> proposed change -> proof check**. Fix unclear evidence or obscured text before polish; re-check revised shots and full playback on the new encode.

## Compare and apply lessons

- Inspect any repeated-layout leads at phone size: intentional continuity is valid, accidental repeats must be restaged.
- Compare against the latest comparable same-engine release (retain original if replacing the same number). Same-story numerical claims follow [quality/README.md](../quality/README.md).
- Record prevention evidence against [lessons.md](../lessons.md) (focusing on custom visual variety, focal clarity, and active camera staging—not box-shifting).

## Critique handoff (`critique.md` in packet folder)

Include: resolved candidate path and SHA-256, playback evidence/limitations, hook and payoff, prioritized timestamped findings, baseline comparison, revisions + proof timestamps, and disposition. (Rerenders get a fresh review bound to their own digest.)

## ECHO Active-Picture Critique Notes

- Inspect `echo_cross_story` when present; compare `story_sha256` across cross-folder candidates to distinguish same-story variants.
- Watch muted at phone size then with sound: mark static card sequences, verify entry -> causal move -> settled result, check labels/quantities against `brief.md`, and verify the 16:9 `active_rect` (`[0, 656.25, 1080, 607.5]`) with `bar_leak_frames: []`.
- Compare matched moments against the Confirmation Loop reference in [echo-engine/boundary.md](../../echo-engine/boundary.md) and compare the hardest explanation + next major beat against the closest recent different ECHO episode (rejecting unexplained [Blunder #04](../lessons.md#blunder-04-echo-reused-the-previous-storys-scene-recipe) scene-recipe repetition).
