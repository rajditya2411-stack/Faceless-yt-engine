// Reference-sheet cast. Shared construction keeps both engines consistent.
import { createCast, createCharacterRenderer } from '../../shared/characters.js';
export { skeleton, VIEWS, POSES, MOODS } from '../../shared/characters.js';
export const CHAR_PRESETS = createCast('neubrutalism');
export const drawCharacter = createCharacterRenderer('neubrutalism', CHAR_PRESETS);
