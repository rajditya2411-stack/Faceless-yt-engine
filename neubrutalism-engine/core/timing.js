// Neubrutalism Engine — Word-Locked Narration Clock (Gate 1)
export const T = { dur: 0, lines: [], words: [] };
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

export async function loadTiming() {
  const get = async (f) => {
    const r = await fetch(f, { cache: 'no-store' });
    if (!r.ok) throw new Error(`missing ${f}: run voice.py + words.py first`);
    return r.json();
  };
  const lines = await get('data/lines.json');
  const words = await get('data/words.json');
  T.lines = lines.lines || [];
  T.words = words || [];
  T.dur = Number(lines.duration) || 1;
  return T;
}

export const L = (i) => {
  const l = T.lines[i];
  if (!l) throw new Error(`no line ${i}`);
  return l.start;
};

export const Le = (i) => {
  const l = T.lines[i];
  if (!l) throw new Error(`no line ${i}`);
  return l.end;
};

export function Wd(word, line, which = 's') {
  const n = norm(word);
  const hit = T.words.find((w) => (line == null || w.line === line) && norm(w.w).startsWith(n));
  if (!hit) throw new Error(`word "${word}" not found${line != null ? ` in line ${line}` : ''}`);
  return hit[which];
}

export const lineWords = (i) => T.words.filter((w) => w.line === i);

export function wordCue(phrase, line, { occurrence, edge = 's' } = {}) {
  const wanted = String(phrase).trim().split(/\s+/).map(norm);
  if (wanted.some(word => !word) || !['s', 'e'].includes(edge)) {
    throw new Error('wordCue requires a spoken word or phrase and an s/e edge');
  }
  const words = lineWords(line);
  const matches = words.filter((word, index) =>
    wanted.every((entry, offset) => norm(words[index + offset]?.w ?? '') === entry)
  );
  const match = occurrence == null && matches.length === 1 ? matches[0] : matches[occurrence - 1];
  if (!match || (occurrence != null && (!Number.isInteger(occurrence) || occurrence < 1))) {
    throw new Error(`Expected ${phrase} in line ${line}; found ${matches.length}: ${words.map(w => w.w).join(' ')}`);
  }
  return edge === 's' ? match.s : words[words.indexOf(match) + wanted.length - 1].e;
}
