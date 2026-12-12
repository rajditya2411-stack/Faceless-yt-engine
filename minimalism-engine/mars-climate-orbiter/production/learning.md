# Production Learning Note — Video 26 (`mars-climate-orbiter`)

- **Camera Zoom vs. Safe-Zone Margin:** When using `withCamera` zoom (`1.05+`) around `x = 540`, left-aligned headlines at `x = 76` can drift past the `x = 60` safe-zone edge at end-of-shot. Keeping `page()` headlines at `x >= 96`, `cam.x = 515`, and zoom `<= 1.06` prevents safe-zone drift without sacrificing motion.
- **Tracked Packet Handoff Channel:** When using `trackedArtifactTransfer` between two side-by-side `editorialCard`s, reserve an explicit horizontal channel (`y = 668` between card header divider and data box) so the moving packet never collides with card titles or values at arrival.
- **Clipped Atmospheric Arcs:** Any large planetary limb or radial arc drawn inside an `editorialCard` must call `rr(d, 0, 0, w, h, 20); d.clip();` inside `d.save()/d.restore()` so the arc never bleeds past the card's rounded corners.
