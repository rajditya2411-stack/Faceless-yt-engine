# Tokenizer and shot planning across engines

Use the [channel and engine profile](../profiles/README.md) to set scope. The ECHO browser library proof and tokenizer registry cover different things. Only mapped, callable suggestions should become reusable leads. The agent directs original scenes when the result has gaps.

Use the same [tokenizer](README.md) and [director](DIRECTOR.md) for all three engines. Pass the requested ID, `minimalism`, `neubrutalism` or `echo`. The script may use any story structure. The production JSON `lines` supply the spoken text, and the agent decides where to cut and what to show.

1. Run the unaligned text pass. Compare each literal prop suggestion to the actual object and action. Verify counts and units. If the suggestion assumes a missing state or infers causality the script has not established, retain the evidence span and choose a different treatment.
2. Read literal objects, choreography, and story-local examples as different inputs to the plan. A reusable recommendation must resolve to a callable component in the selected engine. An ECHO motion result may suggest `drawSignalRoute` or `widgetEntrance`. The story decides endpoints, direction, duration and whether a visible change earns animation.
3. Rerun with `--timed` after prepared narration. Use word-precision windows when verified. A line window gives a place to inspect the narration and does not establish an exact cue. Save the actual report under `production/tokenizer.json` with the project.
4. Capture chosen and rejected leads per shot, including when a simpler cut serves the same intent. Check prior SIE advisories under the requested engine and format. Preserve a relevant warning as a review question with a concrete timestamp.
5. After review, nominate verified phrases with a positive example and an adjacent counterexample. Use the existing promotion commands and browser proof, including `--echo-widget` for an ECHO export. Review a potential component in its actual engine before recording it as reusable.
