# Diagnose one fault at a time

| Symptom | First check | Correction |
| --- | --- | --- |
| Blank page | First browser module or fetch error | Install the locked Three.js dependency and use the Normal browser route. Check project depth. |
| Unknown actor | Story alias used as model | Declare the catalog model in cast and pass model in actor options. |
| Missing room or digest mismatch | script rooms, generation and manifest | Restore the pinned set and rerun checks. |
| Actor faces away | Local negative Z and sign of yaw | Aim from eyes to target and inspect a face probe. |
| Hand misses | Shoulder distance and offset space | Move the stance closer and reuse the same path for grip and prop. |
| Floating foot | Level route, scale and pose overrides | Give gait ownership of position and feet. |
| Camera flips | Vertical view or coincident targets | Offset horizontally and keep the near plane clear. |
| Shadows crawl | Moving light or oversized shadow area | Pin source and focus, reduce radius and inspect a short playback. |
| Reverse seek changes | Mutable state, random calls or order | Derive all transforms from absolute frames and fixed seeds. |
| Slow second render | Profile, asset edits or overlay | Inspect shot hits and input hashes. Keep trusted cache files in renders. |

Reduce to the smallest failing interval and keep the same camera. Capture before and after at the identical frame. Run the adjacent cut and reverse seek before accepting the repair.
