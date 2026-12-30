# Rig and coordinate conventions

World points use metres and Y up. Actors face local negative Z. Yaw is in radians. For a horizontal target use `Math.atan2(-dx,-dz)` from actor to target. A camera on positive Z sees a forward-facing actor at yaw Math.PI. Arm names belong to the performer, so screen left can be the actor's right.

The [rig](../../../../character-engine/roblox/three/acting/rig.js) builds rounded parts, a neck and limb chains. The shoulder and hip begin in scaled body space. Pass grip points in world coordinates once. The solver clamps unreachable targets. Start within about 0.70 times profile scale of the shoulder. If the hand misses, move the feet or prop before increasing reach.

For the [required classic reel silhouette](../SKILL.md#required-straight-limbs), choose a rigid performer. The two-link rig above is for articulation studies or an explicit style exception. Use a stable instance ID and verify hand position, sleeve clearance and prop contact from the actual lens. Keep weight shifts, head turns and facial reactions available independently of the limb geometry.
