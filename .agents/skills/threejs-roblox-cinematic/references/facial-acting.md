# Make the reaction readable

Stage cause → eye movement → head turn → expression. For a surprise start with a short suspicious hold, turn toward the cause, then open the eyes and mouth. Let the face settle before the cut. Compare the neutral and surprised controls in the [library](visual-library.md). Neutral can work as a deliberate pause.

Use lookAt with another actor handle for its estimated eye position. For a moving prop use the same frame function as the prop. A precise eye target can use a measured XYZ anchor. If gaze falls below 0.91 turn the torso or redirect attention. Do not hide a failed probe.

Choose neutral, happy, suspicious, sad, angry, shocked, terrified, confused, guilty, determined or disappointed. Use from and intensity for transitions. Fade to the next pose with attack or release. Blink runs automatically unless explicitly overridden. For dialogue supply timed visemes in pose(f) with closed, A, E, O or F. The [conversation](../examples/conversation/scene.js) rehearses silent mouth cues. Replace them with measured audio timings before a voiced reel. Probe both eyes and the mouth in a 270 × 480 frame.
