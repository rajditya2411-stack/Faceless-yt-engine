# Learning — `openai-codex-leak` (`render-_hsem3s9`)

- **First production showcase of Stitch Project `13631307084182798015` (Sheet A & Sheet B):** `ssZoomFrame`, `dualSourceSwap`, `redactReveal`, `rollLockCounter`, `docAuditStrip`, `versionRail`, `pressQuoteCard`, `evidenceStamp`, `polarityCut`, `strikeSlash`, `clippedSlabReveal` all rendered cleanly at `0px` corners (`rounded_paths_observed: 0`).
- **Core bug fixed during still review:** `strikeSlash` (`minimalism-engine/core/dexon-motion.js`) passed `x` instead of `x + w / 2` to `fitText` when `align === 'center'`. Fixed centrally so both reels center perfectly.
- **Quality cue bounds lesson:** For `docAuditStrip` (`984px` wide), declare `qualityCues.bounds` strictly around the animating right-side hit badge (`~170px` wide) rather than the full strip so pixel-diff checks accurately detect the sweep.
- **PowerShell BOM gotcha:** `Out-File -Encoding utf8` writes a UTF-8 BOM rejected by Gate 1 on `tokenizer.json`; write UTF-8 without BOM going forward.
