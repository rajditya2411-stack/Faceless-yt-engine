# Select surface finishes

Choose skin, fabric, denim or hair for performers. For props choose glass, metal, wood, plastic or paint. For sets use concrete, brick, asphalt, wet-road or water. These [surface definitions](../../../../character-engine/roblox/three/world/looks.js) control roughness, metalness, grain and scale. The renderer approximates reflected light, so a wet street cannot reproduce every moving object as a mirror.

Use prop(name,position,finish,yaw,brightness) for standard pieces. With a packed mesh pass the finish as the final argument to draw. Build geometry once outside play. Avoid baking changing light into a moving object. Reserve hard highlights for handles, jewellery and clues. Check a highlight under the actual key at shot start and end. If wood looks metallic, confirm its material tag before reducing scene exposure.

Inspect at delivery size. Strong fine grain can flicker after compression. Reduce grain on a distracting wall and preserve contrast on the main object. Compare the ungraded and graded stages so the clothing remains recognisable across locations.
