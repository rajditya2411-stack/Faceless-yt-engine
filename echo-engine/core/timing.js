// ECHO Engine — Deterministic Narration Clock & Timeline Validation
export const T = { dur: 0, lines: [], words: [], provenance: null, estimatedIndices: [] };
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

export async function loadTiming() {
  const get = async (f, optional = false) => {
    const r = await fetch(f, { cache: 'no-store' });
    if (!r.ok) {
      if (optional) return null;
      throw new Error(`missing ${f}: run --audio first`);
    }
    return r.json();
  };
  const lines = await get('data/lines.json');
  const words = await get('data/words.json');
  const prov = await get('data/audio-provenance.json', true);
  T.lines = lines.lines || [];
  T.words = words || [];
  T.dur = Number(lines.duration) || 1;
  T.provenance = prov || { method: 'unknown' };
  T.estimatedIndices = Array.isArray(T.provenance.estimated_word_indices) ? T.provenance.estimated_word_indices : [];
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
  if (wanted.some((word) => !word) || !['s', 'e'].includes(edge)) {
    throw new Error('wordCue requires a spoken word or phrase and an s/e edge');
  }
  const words = lineWords(line);
  const matches = words.filter((_, index) =>
    wanted.every((entry, offset) => norm(words[index + offset]?.w ?? '') === entry)
  );
  const match = occurrence == null && matches.length === 1 ? matches[0] : matches[occurrence - 1];
  if (!match || (occurrence != null && (!Number.isInteger(occurrence) || occurrence < 1))) {
    throw new Error(`Expected "${phrase}" in line ${line}; found ${matches.length}: ${words.map((w) => w.w).join(' ')}`);
  }
  return edge === 's' ? match.s : words[words.indexOf(match) + wanted.length - 1].e;
}

export function validateTimeline(rawShots, dur) {
  if (!Array.isArray(rawShots) || rawShots.length === 0) {
    throw new Error('Timeline validation failed: shots must be a non-empty array');
  }
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Timeline validation failed: invalid duration ${dur}`);
  }
  const seen = new Set();
  const normalized = rawShots.map((s, i) => {
    if (!s || typeof s.id !== 'string' || !s.id.trim()) {
      throw new Error(`Timeline validation failed: shot[${i}] missing valid string id`);
    }
    if (seen.has(s.id)) {
      throw new Error(`Timeline validation failed: duplicate shot id "${s.id}"`);
    }
    seen.add(s.id);
    if (!Number.isFinite(s.at) || s.at < 0) {
      throw new Error(`Timeline validation failed: shot "${s.id}" has invalid start time ${s.at}`);
    }
    const nextAt = i + 1 < rawShots.length ? rawShots[i + 1].at : dur;
    const end = s.end != null ? s.end : nextAt;
    if (!Number.isFinite(end) || end <= s.at) {
      throw new Error(`Timeline validation failed: shot "${s.id}" has invalid range [${s.at}, ${end}]`);
    }
    if (typeof s.draw !== 'function') throw new Error(`Shot "${s.id}" needs a 2D draw callback`);
    if (s.cam && (Object.keys(s.cam).some(key => !['from', 'to'].includes(key)) ||
        Object.values(s.cam).some(frame => !frame || typeof frame !== 'object' ||
          Object.entries(frame).some(([key, value]) => !['x', 'y', 'zoom'].includes(key) ||
          !Number.isFinite(value) || (key === 'zoom' && value <= 0))))) {
      throw new Error(`Shot "${s.id}" camera accepts only 2D from/to frames with x, y, and zoom`);
    }
    if (s.transition != null) {
      const {type, duration, axis = 'x', direction = 1} = s.transition;
      if (!i || !['shutter', 'push'].includes(type) || !['x', 'y'].includes(axis)
          || ![-1, 1].includes(direction) || !Number.isFinite(duration) || duration < 2 / 30
          || duration >= end - s.at || s.captionOwner === 'motion' || s.captions === 'motion'
          || rawShots[i - 1].captionOwner === 'motion' || rawShots[i - 1].captions === 'motion') {
        throw new Error(`Invalid incoming transition for "${s.id}". Use an ordinary-caption boundary and leave a settled shot.`);
      }
    }
    if (i === 0 && s.at > 0.002) {
      throw new Error(`Timeline validation failed: first shot "${s.id}" must start at 0 (got ${s.at})`);
    }
    if (i > 0) {
      const prevEnd = rawShots[i - 1].end != null ? rawShots[i - 1].end : s.at;
      if (s.at < prevEnd - 0.001) {
        throw new Error(`Timeline validation failed: shot "${s.id}" overlaps previous shot (${s.at} < ${prevEnd})`);
      }
      if (s.at > prevEnd + 0.002) {
        throw new Error(`Timeline validation failed: gap before shot "${s.id}" (${prevEnd} -> ${s.at})`);
      }
    }
    return { ...s, end };
  });
  const last = normalized[normalized.length - 1];
  if (Math.abs(last.end - dur) > 0.002) {
    throw new Error(`Timeline validation failed: last shot "${last.id}" ends at ${last.end}, expected ${dur}`);
  }
  return normalized;
}
