# Brief — ECHO 05: The IKEA Effect

- **Engine:** `echo` (`echo-editorial`, 1080×1920 @ 30fps, centered 16:9 Canvas 2D stage `[0, 656.25, 1080, 607.5]`)
- **Voice:** Kokoro `am_puck`, `speed: 1.08`, `captionPaging: "pause-aware"`, `foley: true`
- **Topic & Research:** Behavioral economics / psychology — **The IKEA Effect** (Norton, Mochon, & Ariely, 2012, *Journal of Consumer Psychology*).
  - **Storage Box Experiment:** Builders who assembled a plain IKEA storage box were willing to pay **63% more** (`$0.78` vs `$0.48`) than non-builders handed the identical pre-assembled box.
  - **Origami Experiment:** Builders valued their own amateur origami **~5x higher** than outsiders did (who rated it close to crumpled paper).
  - **Boundary Condition:** Labor only inflates valuation when the task is **completed**; leaving a build unfinished eliminates the premium.
- **Visual Direction (`boundary.md` compliant):**
  - Strictly Canvas 2D (no 3D meshes/props).
  - Uses `createStylisedCaptions` on `S01_Hook` (`asymmetric-stack` + `word-strike`), `S03_Reveal` (`asymmetric-stack` + `mask` + `scale-snap`), and `S06_MirrorPayoff` (`staggered-two-thought` + `paper-inversion`).
  - Uses flat orthographic Canvas 2D diagrams (`PRE-ASSEMBLED $0.48` vs `SELF-ASSEMBLED $0.78`, geometric 2D origami fold diagram + `attentionWeighting`, and `evidenceStack` + `binarySplitVerdict`) on `S02_BoxStudy`, `S04_OrigamiBias`, and `S05_Boundary`.
