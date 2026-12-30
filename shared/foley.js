// Renderers can supply WAVs for these cues. Browser previews use equivalent local sounds.
const aliases = { shutter: 'click', type: 'click', bell: 'pop', cash: 'pop' };

export function foleyFallback(name, impact) {
  if (name === 'thump' || name === 'stamp') return impact;
  return Object.hasOwn(aliases, name) ? aliases[name] : name;
}

export async function decodeFoley(context, encoded = {}) {
  const buffers = Object.create(null);
  await Promise.all(Object.entries(encoded).map(async ([name, wav]) => {
    try {
      const bytes = Uint8Array.from(atob(wav), char => char.charCodeAt(0));
      buffers[name] = await context.decodeAudioData(bytes.buffer);
    } catch (error) {
      console.warn(`Foley ${name} could not be decoded. Using the built-in sound.`, error);
    }
  }));
  return buffers;
}

export function playFoley(context, destination, buffer, when, { gain = 1, pan = 0 }) {
  const source = context.createBufferSource();
  const level = context.createGain();
  const panner = context.createStereoPanner();
  source.buffer = buffer;
  level.gain.value = 0.35 * gain;
  panner.pan.value = pan;
  source.connect(level).connect(panner).connect(destination);
  source.start(when);
}
