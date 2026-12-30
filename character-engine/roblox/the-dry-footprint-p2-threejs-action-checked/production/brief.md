# The Dry Footprint — Part 2 (Action-Checked Rigid Edition)

- **Series:** Selwick Stories — `robloxweek1.json` (`story_id: 1`, `part: 2`)
- **Project slug:** `character-engine/roblox/the-dry-footprint-p2-threejs-action-checked`
- **Shared Rig:** `character-engine/roblox/three/acting/rigid.js` (`rigidCharacter`, `rigidAct`, `rigidWalk`, `rigidStep`, `drawActionProp`) — no project-local rig copy
- **Working Reference:** `character-engine/roblox/part2-rigid-preflight` (stairs, door push plate, tongs & plate)
- **Preserved Baselines (verified untouched):**
  - Original: `trial vids/roblox--the-dry-footprint-p2-threejs--render-wgb5jc9w.mp4` (`c26638315876322110fd7ac6015f879407111fd73a05ba5140126dd4c9fb1479`)
  - Rigid revision: `trial vids/roblox--the-dry-footprint-p2-threejs-rigid--render-szba5wih.mp4` (`6d242a4367eedcaa6ff5e0a62c00ee43830a0c4871341be2ea93cb013b1fd71d`)
- **Renderer:** `threejs` (`renderProfile: "production"`, `quality.format: "character-roblox-3d-v1"`, `1080 × 1920 @ 30 fps`, `1,635` frames, `54.500 s`)

## 7 Beat Fixes
1. **Opening (`0–6.1 s`):** Steaming matte dry patch (`0.0018 m` dried-stone/wood tone IN wet surface, not pale tile); brightened wet stair insert (`power: 2.8`, wet sheen pools); actual rigid figure wearing yellow coat + visible shoulder/hand climbing stairs on *"wearing my coat."*
2. **Climb (`6.1–10.0 s`):** Real `rigidStep` climbs onto tread heights (`0.188 → 0.378 → 0.568 m`) with planted soles, visible step landing, and measured lamp grip (`lamp-handle`).
3. **Attic door (`12–14 s`):** Exact `part2-rigid-preflight` hinge socket & `drawActionProp` brass push plate — approach → touch before swing (`f373–382`) → contact through swing (`f382–406`) → release (`f406–417`).
4. **Warrant & reaction (`20.1–28.2 s`):** Preserves crisp 3-beat `KIRAN`/`VOID` warrant; restores Kiran's **open-mouthed `'shocked'` expression** (`face.gap = 0.077`) in both `S05d` and `S06a` with softened amber + cool bounce lighting.
5. **Plate flashback (`30.7–35.9 s`):** Exact `part2-rigid-preflight` tongs-in-hand (`tongs-grip` contact), `tongs-tip` aligned to `plate`, presses flush on wet cobbles (`f956–1002`), steam bursts, lifts `0.165 m` (`f1002–1046`) exposing matte dry patch.
6. **Escape & watchpost (`35.9–46.5 s`):** Shared `rigidWalk` eliminates sliding feet; warm ground lantern beam pool visibly sweeps away from Kiran's path (`S09b`); unmistakable pre-rasterized **`DAWN FERRY`** ticket sprite (`S09c`); Kiran takes ticket cleanly off crate (`f1380`, `S09d`).
7. **Ending (`46.5–54.5 s`):** Continuous `boatZ` (`-6.0`) matched across cut back to pier; foreground matte dry patch with visible curling steam while boat recedes through audio tail.

## Publishing Boundary
Staged candidate remains pending user review. Do not publish or self-approve.
