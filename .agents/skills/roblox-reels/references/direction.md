# Directing a Selwick reel

## Narration

Write what the narrator would tell one trusted friend. Start with the fact that makes the viewer lean in. Follow it with a concrete action and a personal cost. Replace abstract terms with things a viewer can see. Use names again whenever two people could both be “he.” Read the words aloud. A sentence that needs an explanation needs another draft.

Give each passage one intention. Green Lamp moves from remembering an odd rule, through mild embarrassment and physical discomfort, to private relief, doubt and fear. Let the narrator almost enjoy the memory for a moment. Lower the energy and give the next word room when something goes wrong. Reserve the strongest sound for after the narrator stops. Keep the narrator present during connected thoughts, using silence for a choice or a consequence. Record neighboring sentences as one take where possible. Retake flat passages with changed stress, phrasing and punctuation. Speed adjustment alone cannot supply feeling.

Check the voice in isolation for names, number readings, stress, clipped consonants, sudden changes in tone and synthetic glitches. Listen again with the score. A quieter frightened reading must remain intelligible. For a first timing estimate use words × 60 / 125 plus pauses. Use actual WAV lengths to finish.

## Stage and light

1. Read the Selwick map and survey under dronecity/selwick, and inspect out/selwick/golden-hour/views.jpg. Find a matching street or model. Reuse recurring locations. For a new city addition use sculta-city-builder and give it the district, scale, sightline, entrances, camera positions, moving states and continuity requirements. For a local film set log the relationship to the city and use matching anchors between views.
2. Check units and axes before touching a camera. Survey +X east, +Y north and +Z up become GLB (X,Z,−Y). The existing actor renderer expects Y up and forward −Z. Preserve shared pivots. For local rooms keep a written transform for any city connection. Group separately anything that opens, moves, breaks, changes light or can be taken away.
3. Block out frames at child or adult eye height with the real cast. Keep the gaze and horizon coherent. Trace the route from the prior camera. Add midground signals of place such as a boarding-house stair, framed ferry picture and numbered room. Keep the subject readable against the background. Use shadows under shoes, deep frames, window returns, ledges, railings, clothing silhouettes, warm practical lights and cooler fill. Inspect near objects for accidental camera penetration.
4. Light the action. Drive glow, source intensity, illuminated nearby surfaces and the distant matching window from the same state. Preserve the face when the practical goes off. A projected glow must disappear behind opaque geometry. Check the lantern against dark hair and the boat against water. Keep background clues small but identifiable. Inspect at the brightness viewers will actually see.
5. Build real movement in depth. The WebGL box and pack helpers assemble static parts once. Use separate mesh groups for moving parts. Draw at animated world transforms. For imported Sculta pieces map node names explicitly. Apply local scale, rotation, translation and material color once. Check for missing parts in the preview. Reuse city geometry only once per scene.

## Silent acting

- Use catalog.json and models/<id>.glb. Bind head, torso, both arms and legs by their named prefixes. Handle mouth geometry separately. Check special hair and accessories. Reuse the attachment math in drawActor and rotate around the catalog pivots. Keep lips still and change facial pose only for intention.
- Stage anticipation, action, contact, hold and release. Let the eyes or head turn before the body. A handoff needs two palms on the same item at the transfer. Compute the wrist world position from the arm transform. Bind the prop to giver, briefly interpolate on contact, then bind to receiver. For a switch, hold fingertip contact on the click frame and depress the physical button. Verify at one frame before, contact and one after.
- Plant the feet. For stairs compute each tread and riser from the same dimensions used by the set. Alternate stance legs, keep the support foot on the tread and lift the swing foot over the lip. Carry a lamp level through the shoulder movement. Check contact and occlusion in the reverse angle.
- Test lying poses from the side and overhead. Rotate the whole root, including the head, onto the mattress. Check pillow intersection. For a headache bring hands to temples, narrow the eyes, dip the chin. When relief ends, remove the smile before the danger close-up. During stillness use restrained breathing and small shifts in focus.

## Camera, sound and captions

Establish the geography before the viewer needs to understand it. Cut on intent, look, contact, revelation or a decisive sound. Use the same transform for an object in a wide and its insert. Try a 50–65 degree vertical field for an approach, 38–50 for a reaction. Recalculate fit for the portrait crop. Check the beginning, middle and end of all pushes. Keep text and eyes away from app controls. Move the camera only when it uncovers information or carries emotion.

For a moving vessel, use a single changing heading, consistent forward speed, restrained roll, bob and wake. Match navigation lights between angles. Keep the misleading light visible long enough to recognize later. Track screen direction through the cut. For a crescendo cut to a face before the sound peaks.

Design three sound layers. Start with the clean voice. Under it use a location bed such as wind outside and a muted room tone indoors. Place footsteps, stair creaks, clicks, breath and a distant response exactly where the action produces them. Use sparse harmonic notes for tension. Duck under the words, then let one sound take over. Use original synthesis or cleared recordings and record their source. Check abrupt cuts, mono playback, clipping and the quietest words on small speakers.

Caption the spoken text in short meaningful groups. Use actual word timing when available, otherwise check the phrase against playback and adjust by ear. Green Lamp used four-word groups paced across a passage. Improve on that when pauses drift. Use a high-contrast outline and reserve green for key words. At 720 × 1280 start near x342, y988 and constrain width to 610 px, then adjust around evidence. A caption that covers a switch, clock or expression must move. Keep titles brief and the final suspense beat visible.
