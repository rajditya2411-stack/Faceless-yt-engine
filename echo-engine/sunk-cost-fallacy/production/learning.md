# Learning Note — ECHO: Sunk Cost Fallacy (`echo-engine/sunk-cost-fallacy`)

- **Candidate:** `echo-engine/sunk-cost-fallacy/renders/gateway/render-cbw38_e_` (SHA-256 `50ad234e5c80193647d916c14bedd1351daed8dca203335939a5dce07164f2ae`)
- **Delivery:** `echo vids/sunk-cost-fallacy.mp4` (`23.31 s`, `76/76` words)
- **What worked:**
  - Balanced 50/30/10/10 composition (`splitFlapCounter`, `loopExit`, `elapsedTimeline`, `auditTicket`, `stampOverlay`, `decisionQuadrant`, `fractureNumber`, `push` + `shutter` transitions + cuts, and `createStylisedCaptions` beats) cleared `cross_story` as **`distinct`**.
  - Updated `echo-engine/core/engine.js` `OP.shots()` to preserve `widgets`, `motion`, and `captionOwner` so Gateway's balance checks see declared widget/motion metadata directly.
- **Next-use check:** Verify exact property names (`{ time, text }` for `elapsedTimeline`, `{ line1, line2 }` for `stampOverlay`) on `contact.png` before encoding.
