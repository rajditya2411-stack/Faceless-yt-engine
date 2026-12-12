# Brief — ECHO 06: The Endowment Effect & Loss Aversion

- **Engine:** `echo` (`echo-editorial`, `1080×1920` @ 30fps, centered `16:9` Canvas 2D stage `[0, 656.25, 1080, 607.5]`)
- **Voice & Audio:** Kokoro `am_puck`, `speed: 1.08`, `lead: 0.16`, `outro: 0.24`, `gap: 0.14`, `captionPaging: "pause-aware"`, `foley: true`, `music: "none"`
- **Target Duration:** `45–55 s` (`>= 45 s`)
- **Topic & Research:** Behavioral economics & evolutionary psychology — **The Endowment Effect & Loss Aversion**.
  - **Cornell Mug Experiment (Kahneman, Knetsch, & Thaler, 1990, *Journal of Political Economy*, "Experimental Tests of the Endowment Effect and the Coase Theorem"):** Participants randomly assigned as **Buyers** offered a median willingness-to-pay of **$2.87** for a Cornell University coffee mug, whereas participants randomly handed the exact same mug as **Owners/Sellers** demanded a median willingness-to-accept of **$7.12** — more than a **2x** valuation gap (`2.48x`).
  - **Loss-Aversion Asymmetry (>2x):** Under Prospect Theory (Kahneman & Tversky), parting with an endowed item is coded as a **loss**, while acquiring it is coded as a **gain**. Because losses weigh more than twice as heavily as equivalent gains, ownership creates an immediate asymmetric gap.
  - **Evolutionary Foraging / Territory Origin:** In ancestral foraging and territorial environments, losing secured calories or shelter carried existential risk compared to forgoing an uncaptured gain, biasing decision circuits toward defending current possession.
  - **Reversal Test:** Reframing the trade from the outside ("What cash would you pay if you had never owned it?" — aligning with KKT's *Choosers* condition and market-experience / exchange-mindset reversals such as List 2003) collapses the endowment premium back toward the buyer baseline.
- **Visual Direction (`boundary.md` & Blunder #04 compliant):**
  - Strictly Canvas 2D inside the `16:9` active stage (`1920×1080` logical) using the ECHO Ink & Signal palette (`#111110`, `#F1EFE8`, `#F0784A`, `#A63E24`, `#5B8DB8`, `#F5F2E9`).
  - Zero reuse of Confirmation Loop's (`render-jq_7dz3c` / `render-u1qoo2qr`) `recallFilter` + `attentionWeighting` stack or `evidenceStack` + `binarySplitVerdict` push, and zero reuse of IKEA Effect's (`render-awetnuow`) workbench-plus-valuation-row, origami crease specimen, or missing-joint cutaway scene recipes.
  - Leverage Sheet 01–04 and Sheet 05–09 ECHO library primitives alongside bespoke flat Canvas 2D props (e.g., Cornell mug cross-section/silhouette with `MUG-01` evidence tag, loss-aversion fulcrum/asymmetry slope, foraging/territory boundary ring, and reversal frame flip).
  - Reserve `createStylisedCaptions` (`captionOwner: "motion"`) for deliberate typographic hook (`S01_Hook`), reveal (`S04_Reveal`), and payoff (`S09_MirrorPayoff`) beats; keep ordinary `pause-aware` captions active for the empirical explanation shots.
