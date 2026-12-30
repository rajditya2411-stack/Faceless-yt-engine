# Visual reference candidates

Pending user review. Controls intentionally demonstrate failure modes. A technically valid render does not imply creative approval.

[Open all sixteen frames](../../../../character-engine/roblox/three/evidence/skill/library.jpg) or inspect the [frame manifest](../../../../character-engine/roblox/three/evidence/skill/index.json). Read each pair left to right. The verifier sets window.control to light, face or fog for a labelled control and clears it for the reference. The other pairs show two moments.

| Pair | Frames | Source | Inspect |
| --- | --- | --- | --- |
| Lighting | [42](../../../../character-engine/roblox/three/evidence/skill/1-1.jpg) / [42](../../../../character-engine/roblox/three/evidence/skill/1-2.jpg) | [Scene](../examples/emotional-reaction/scene.js) · [Config](../examples/emotional-reaction/script.json) | Control drops exposure to 0.26 with power zero. Compare pupils and hair against the wall. |
| Facial acting | [42](../../../../character-engine/roblox/three/evidence/skill/2-1.jpg) / [42](../../../../character-engine/roblox/three/evidence/skill/2-2.jpg) | [Scene](../examples/emotional-reaction/scene.js) · [Config](../examples/emotional-reaction/script.json) | Control freezes neutral. Read the raised brows and open mouth after the discovery. |
| Contact | [28](../../../../character-engine/roblox/three/evidence/skill/3-1.jpg) / [32](../../../../character-engine/roblox/three/evidence/skill/3-2.jpg) | [Scene](../examples/object-handoff/scene.js) · [Config](../examples/object-handoff/script.json) | Both actors own the token on either side of the cut. Check each end against its grip. |
| Composition | [12](../../../../character-engine/roblox/three/evidence/skill/4-1.jpg) / [43](../../../../character-engine/roblox/three/evidence/skill/4-2.jpg) | [Scene](../examples/conversation/scene.js) · [Config](../examples/conversation/script.json) | Establish both actors and the eyeline, then isolate the reply. |
| Silhouette | [12](../../../../character-engine/roblox/three/evidence/skill/5-1.jpg) / [43](../../../../character-engine/roblox/three/evidence/skill/5-2.jpg) | [Scene](../examples/chase-sequence/scene.js) · [Config](../examples/chase-sequence/script.json) | Read the gap between the runner and pursuer against shop windows. |
| Environment | [0](../../../../character-engine/roblox/three/evidence/skill/6-1.jpg) / [29](../../../../character-engine/roblox/three/evidence/skill/6-2.jpg) | [Scene](../examples/rainy-street/scene.js) · [Config](../examples/rainy-street/script.json) | Use the shop sign, entrance and passing vehicle to establish depth. |
| Weather | [43](../../../../character-engine/roblox/three/evidence/skill/7-1.jpg) / [43](../../../../character-engine/roblox/three/evidence/skill/7-2.jpg) | [Scene](../examples/rainy-street/scene.js) · [Config](../examples/rainy-street/script.json) | Control uses fog 0.75 and rain 1. Compare the face and jacket in the thinner mist. |
| Camera motion | [0](../../../../character-engine/roblox/three/evidence/skill/8-1.jpg) / [29](../../../../character-engine/roblox/three/evidence/skill/8-2.jpg) | [Scene](../examples/emotional-reaction/scene.js) · [Config](../examples/emotional-reaction/script.json) | Compare the endpoints of the dolly against stable room features. |

Regenerate with [verify.py](../scripts/verify.py). Preserve any approved copy separately before regenerating. When the user chooses a frame, record the pair, frame number, source digest, decision and scope of use.
