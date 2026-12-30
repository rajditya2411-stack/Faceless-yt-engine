# Part 2 action check results

The [Normal preflight](../renders/53b91cc9bbcec9a5686c/preflight.json) passed all 144 frames of the isolated rehearsal. No new MP4 was encoded.

| Beat | Previous revision | Isolated rehearsal |
|---|---|---|
| Stair climb | The archived pose trace shows zero vertical root travel over f182–243. The new gate rejects it. | Kiran rises 0.19 m and the support sole stays fixed within numerical precision. |
| Door push | The archived f383 hand is 0.934 m from the push plate socket, transformed from the authored hinge. The new gate rejects it. | The door socket moves 0.192 m with at most 1.16 mm of grip separation. |
| Tongs | The archived trace has no grip socket for the tongs. The new gate rejects missing evidence. | Edda maintains the grip within 1.33 mm. The tongs tip tracks the plate as it rises 0.144 m. |
| Escape walk | The archived right sole moves 0.019 m between the first two planted frames of the cut. The new gate rejects the slip. | A separate browser regression verifies a 1 m rigid walk with planted and swing phases. |

Pair the numerical proof with the actual camera angle. A contact passing in world space can still be hidden by the arm or door. This rehearsal covers selected actions with the existing Part 2 assets. The full edit and listening review remain separate tasks.
