const PAUSE = 0.45;
const PAGE_SECONDS = 1.35;
const TAIL = 0.20;

export function captionPages(words, timings, normalize) {
  // Use word timings only when they align verbatim with the script. Keep manual
  // and legacy paging, and fall back to word counts for imperfect transcripts.
  const aligned = timings.length === words.length && timings.every((word, index) =>
    Number.isFinite(word.s) && Number.isFinite(word.e) && word.e >= word.s &&
    normalize(word.w) === normalize(words[index])
  );
  const pages = [];
  for (let start = 0; start < words.length;) {
    const size = words.length - start === 4 ? 2 : Math.min(3, words.length - start);
    let end = start + 1;
    while (end < start + size) {
      if (aligned && (timings[end].s - timings[end - 1].e >= PAUSE ||
          timings[end].e - timings[start].s > PAGE_SECONDS)) break;
      end++;
    }
    pages.push(words.slice(start, end));
    start = end;
  }
  return pages;
}

export function pageEnd(page, next, lineEnd, duration, pauseAware) {
  if (pauseAware) {
    const spokenEnd = Math.min(lineEnd, page.words.at(-1).e);
    if (!next || next.s - spokenEnd >= PAUSE - 0.04) {
      return Math.min(next?.s ?? duration, spokenEnd + TAIL);
    }
  }
  if (!next) return duration;
  return next.line !== page.line && next.s - lineEnd > 0.7 ? lineEnd + 0.35 : next.s;
}
