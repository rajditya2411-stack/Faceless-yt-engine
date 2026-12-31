# Learning Note — DEXON | Gods Don't Give Gifts (`v1`, `render-31hqg53t`)

- **Result:** First full encode passed clean (`graphics 100.0 [27/27]`, `motion 100.0 [8/8]`, `editing 100.0 [4/4]`, `widgets 66.67 [4/6; 2 benign top-band continuity advisories]`, `rounded_paths_observed: 0`, `caption_issues: []`, `-14.0 LUFS / -1.5 dBFS TP / LRA: 2.0 LU`, `blackdetect: 0`).
- **Reusable Wins:**
  1. **`drawClippedSlab()`** permanently fixes the pre-slam white-on-beige ghosting bug spotted in `demon-slayer-ai-movie` (`S09_closer` `"HOURS?"`) by clipping slab text inside the expanding bar rect.
  2. **Pre-scroll sticky-header removal + `scrollIntoView({ behavior: 'instant', block: 'center' })`** prevented the *IndieWire* `ss-iw-crew.png` capture from jumping past the `30-35 people` paragraph onto footer ads.
  3. **Splitting tall article headers** (`S06a`: full-width headline strip over cropped movie still) preserves 100% of wide headlines while eliminating right-hand sidebars completely.
  4. **PIL column-gap detection on blue link pixels** locked `reverse its decision upon appeal.` (`x=865, w=601`) cleanly after DOM `getClientRects()` included `"saw"` / `"the branch"` on the same anchor tag.
- **Gotchas Caught Early (Zero Wasted Full Encodes):**
  - `PAL.ink` in `core/draw.js` is `#FFFFFF` (white), NOT black (`PAL.bg` / `PAL.evidenceInk` = `#111110`); aliasing explicit `DARK`, `WHITE`, `BEIGE`, `COBALT`, `VERM` constants eliminates polarity mistakes.
  - `captionOwner` accepts `'ordinary' | 'motion'` (not `'subtitle'`), and shot timing uses `at:` (not `start:`/`end:`).
  - Rejected `godsdontgivegifts.com` (loader icon on black) and `futurism.com` (giant cookie overlay) during visual evidence inspection in favor of spotless HTTP-200 *IndieWire*, *Wikipedia*, and *The Numbers* captures.
