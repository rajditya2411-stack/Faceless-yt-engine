# Choose a readable cast

Open the [cast catalog](../../../../character-engine/roblox/three/acting/cast.json). Compare model height, silhouette, palette and tempo before assigning the roles. Use a light face against a midtone background and separate adjacent jackets by hue or value. Put a dark-haired character against a lit wall instead of a black doorway. Check a grayscale phone crop with the face hidden. The coat, hair or prop should still distinguish the speaker.

Keep the model ID in script.json cast. Give the performance an independent stable ID. In the [profile template](../templates/character-profile.json), Maya is a story alias for Mara. Passing a new name alone does not build a mesh. Use `const {id,...profile}=record; const actor=await scene.actor(id,profile)`. Profile continuity is metadata. Change the actual mesh or wardrobe through the model pipeline for a visible change.

Record model, height, hair, wardrobe, handedness, voice, carried object and last seen position in the brief. At each cut check which side the prop occupies. Reuse the record in a sequel and note deliberate changes.
