// Shared Caption Ownership & Motion-Beat Timing Logic
// Supports opt-in `captionOwner: 'motion'` (or `captions: 'motion'`) shot intervals,
// suppresses ordinary captions during motion beats, splits pages at ownership
// boundaries, and reports zero-duplicate / zero-uncovered word accounting.

export function isMotionCaptionShot(shot) {
  return Boolean(shot && (shot.captionOwner === 'motion' || shot.captions === 'motion'));
}

export function hasMotionCaptionShots(shots = []) {
  return Array.isArray(shots) && shots.some(isMotionCaptionShot);
}

export function getMotionIntervals(shots = [], totalDuration = null) {
  if (!Array.isArray(shots) || shots.length === 0) return [];
  const sorted = shots.slice().sort((a, b) => (Number(a?.at) || 0) - (Number(b?.at) || 0));
  const intervals = [];
  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i];
    if (!isMotionCaptionShot(s)) continue;
    const start = Number(s.at) || 0;
    const end = Number.isFinite(s.end)
      ? s.end
      : (i < sorted.length - 1
          ? Number(sorted[i + 1].at)
          : (Number.isFinite(totalDuration) ? totalDuration : Infinity));
    intervals.push({ id: s.id ?? `S${i + 1}`, s: start, e: end });
  }
  return intervals;
}

export function wordOwner(word, motionIntervals = []) {
  if (!word || !Array.isArray(motionIntervals) || motionIntervals.length === 0) {
    return { layer: 'ordinary', shotId: null };
  }
  const mid = (word.s + word.e) * 0.5;
  const hit = motionIntervals.find((iv) => mid >= iv.s - 0.005 && mid < iv.e + 0.005);
  return hit ? { layer: 'motion', shotId: hit.id } : { layer: 'ordinary', shotId: null };
}

export function isTimeInMotionInterval(t, motionIntervals = []) {
  if (!Array.isArray(motionIntervals) || motionIntervals.length === 0) return false;
  return motionIntervals.some((iv) => t >= iv.s && t < iv.e);
}

export function partitionLineWordsByOwnership(words = [], motionIntervals = []) {
  const ordinaryRuns = [];
  const motionWords = [];
  let curRun = null;
  let boundarySplits = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const own = wordOwner(w, motionIntervals);
    if (own.layer === 'motion') {
      if (curRun) {
        ordinaryRuns.push(curRun);
        curRun = null;
        boundarySplits++;
      }
      motionWords.push({ ...w, shotId: own.shotId });
    } else {
      if (!curRun) curRun = { words: [], indices: [] };
      curRun.words.push(w);
      curRun.indices.push(i);
    }
  }
  if (curRun) ordinaryRuns.push(curRun);

  return { ordinaryRuns, motionWords, boundarySplits };
}

export function computeOwnershipSummary(totalWords, ordinaryCount, motionCount, boundarySplits = 0, motionIntervals = []) {
  return {
    totalWords,
    ordinaryCount,
    motionCount,
    duplicatedWords: Math.max(0, ordinaryCount + motionCount - totalWords),
    uncoveredWords: Math.max(0, totalWords - (ordinaryCount + motionCount)),
    boundarySplits,
    motionIntervals,
  };
}

export function buildOwnedCaptions(words, shots = [], script = {}, opts = {}) {
  if (!Array.isArray(words) || words.length === 0) {
    return {
      pages: [],
      motionWords: [],
      ownership: {
        totalWords: 0,
        ordinaryCount: 0,
        motionCount: 0,
        duplicatedWords: 0,
        uncoveredWords: 0,
        boundarySplits: 0,
      },
    };
  }

  const motionIntervals = getMotionIntervals(shots, opts.duration);
  const pauseAware = script.captionPaging === 'pause-aware';
  const pages = [];
  const motionWords = [];
  let cur = [];
  let boundarySplits = 0;

  const flush = () => {
    if (!cur.length) return;
    const s = cur[0].s;
    const rawE = cur[cur.length - 1].e;
    pages.push({
      s,
      e: rawE > s ? rawE : +(s + 0.18).toFixed(3),
      text: cur.map((w) => w.w).join(' '),
      words: cur.slice(),
      layer: 'ordinary',
    });
    cur = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const own = wordOwner(w, motionIntervals);
    if (own.layer === 'motion') {
      if (cur.length) {
        flush();
        boundarySplits++;
      }
      motionWords.push({ ...w, shotId: own.shotId });
      continue;
    }
    const prev = cur[cur.length - 1];
    const lineChanged = prev && w.line !== prev.line;
    const gap = prev ? w.s - prev.e : 0;
    const tooLong = cur.length >= 4 || (cur.length >= 2 && cur.map((x) => x.w).join(' ').length + w.w.length > 26);
    if (prev && (lineChanged || (pauseAware && gap > 0.24) || tooLong)) {
      flush();
    }
    cur.push(w);
  }
  flush();

  const ordinaryCount = pages.reduce((acc, p) => acc + p.words.length, 0);
  const motionCount = motionWords.length;
  const ownership = computeOwnershipSummary(
    words.length,
    ordinaryCount,
    motionCount,
    boundarySplits,
    motionIntervals
  );

  return { pages, motionWords, ownership };
}
