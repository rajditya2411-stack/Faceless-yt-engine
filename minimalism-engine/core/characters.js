// Reference-sheet cast. Shared construction keeps both engines consistent.
import { createCast, createCharacterRenderer } from '../../shared/characters.js';
export { skeleton, VIEWS, POSES, MOODS } from '../../shared/characters.js';
export const CHAR_PRESETS = createCast('minimalism');
export const drawCharacter = createCharacterRenderer('minimalism', CHAR_PRESETS);
