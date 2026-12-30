// ECHO Engine — Boot, Deterministic Frame Runner & Browser Contract
import { PAL, FONT, FONT_LOAD_LIST } from './theme.js';
import { EchoStage, getActiveRect, isLandscapeMode, configureStageMode, STAGE_W, STAGE_H, stageRectToOutput, frameCamera } from './stage.js';
import { stageTransition } from './motion.js';
import { T, loadTiming, L, Le, Wd, wordCue, validateTimeline } from './timing.js';
import { buildOwnedCaptions, drawActiveCaptions } from './captions.js';
import { isMotionCaptionShot } from '../../shared/caption_ownership.js';
import { SFX } from './sfx.js';

export const ECHO_FOLEY_ALIASES = Object.freeze({ click: 'type', slam: 'thump' });

export function expandEchoFoleyTypes(cues = []) {
  if (!Array.isArray(cues)) return [];
  return [...new Set(
    cues
      .map((c) => (c && typeof c.type === 'string' ? c.type.trim() : ''))
      .filter(Boolean)
      .map((type) => ECHO_FOLEY_ALIASES[type] || type)
  )];
}

export function normalizeEchoCues(story = {}) {
  const raw = Array.isArray(story?.cues)
    ? story.cues
    : (Array.isArray(story?.sfx) ? story.sfx : []);
  const cues = [];
  const cueIssues = [];
  raw.forEach((c, idx) => {
    if (!c || typeof c !== 'object') {
      cueIssues.push(`cue[${idx}]: expected object`);
      return;
    }
    const t = c.t !== undefined ? c.t : c.at;
    const type = typeof c.type === 'string' ? c.type.trim() : '';
    if (!Number.isFinite(t) || t < 0 || !type) {
      cueIssues.push(`cue[${idx}]: invalid timestamp (${t}) or type (${type || 'empty'})`);
      return;
    }
    cues.push({ ...c, t, type });
  });
  return { cues, cueIssues };
}

export function normalizeQualityCues(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    throw new Error('qualityCues must be an array');
  }
  const seen = new Set();
  return raw.map((q, idx) => {
    if (!q || typeof q !== 'object') {
      throw new Error(`qualityCues[${idx}] must be an object`);
    }
    const at = q.at !== undefined ? q.at : (q.start !== undefined ? q.start : q.t);
    const by = q.by !== undefined ? q.by
      : (q.settle !== undefined ? q.settle
        : (Number.isFinite(at) && Number.isFinite(q.dur) ? at + q.dur : undefined));
    if (!Number.isFinite(at) || !Number.isFinite(by)) {
      throw new Error(`qualityCues[${idx}] (${q.id || q.shot || idx}) has non-finite timing (at=${at}, by=${by})`);
    }
    const rawRect = q.bounds !== undefined ? q.bounds : q.rect;
    let bounds;
    if (Array.isArray(rawRect)) {
      bounds = rawRect;
    } else if (rawRect && typeof rawRect === 'object') {
      bounds = [rawRect.x, rawRect.y, rawRect.w, rawRect.h];
    } else {
      throw new Error(`qualityCues[${idx}] (${q.id || q.shot || idx}) missing bounds/rect`);
    }
    if (bounds.length !== 4 || !bounds.every(Number.isFinite)) {
      throw new Error(`qualityCues[${idx}] (${q.id || q.shot || idx}) has non-finite rect coordinates: ${JSON.stringify(bounds)}`);
    }
    let id = typeof q.id === 'string' && q.id.trim() ? q.id.trim() : (q.shot ? `${q.shot}-${idx}` : `cue-${idx}`);
    if (seen.has(id)) id = `${id}-${idx}`;
    seen.add(id);
    return { ...q, id, at, by, bounds: [...bounds] };
  });
}

export function rng(seed = 1) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function bootEngine(setupFn) {
  const OP = (window.OP = {
    ready: false,
    bootError: null,
    duration: () => 0,
    shots: () => [],
    captions: () => [],
    cues: () => [],
    qualityCues: () => [],
    gatewayCameras: () => [],
    gatewayTrace: () => ({}),
    foleyTypes: () => [],
    draw: () => {},
    frame: () => '',
  });

  try {
    const cv = document.getElementById('cv');
    if (!cv) throw new Error('Missing <canvas id="cv">');
    await Promise.all(FONT_LOAD_LIST.map((f) => document.fonts.load(f)));
    await document.fonts.ready;

    const scriptRes = await fetch('script.json', { cache: 'no-store' });
    if (!scriptRes.ok) throw new Error('Missing script.json');
    const script = await scriptRes.json();
    const params = new URLSearchParams(window.location.search);
    const landscape = params.get('landscape') === '1' || script.picture === '16:9';
    configureStageMode(landscape);
    if (landscape) {
      cv.width = STAGE_W;
      cv.height = STAGE_H;
    }
    await loadTiming();

    const stage = new EchoStage(cv);
    const story = await setupFn({
      stage,
      theme: { PAL, FONT },
      timing: { T, L, Le, Wd, wordCue },
      helpers: { stageRectToOutput },
      rng,
      script,
    });

    const shots = validateTimeline(story.shots, T.dur);
    const { cues, cueIssues } = normalizeEchoCues(story);
    const qualityCues = normalizeQualityCues(story.qualityCues);
    const owned = buildOwnedCaptions(T.words, shots, script);
    const captions = owned.pages;
    const renderCaption = typeof story.drawCaption === 'function'
      ? (ctx, tNow) => story.drawCaption(ctx, tNow, captions, { PAL, FONT, landscape, STAGE_W, STAGE_H })
      : (ctx, tNow) => drawActiveCaptions(ctx, tNow, captions);
    const normalize = (text) => text.toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[^\p{L}\p{N}'\s]/gu, ' ').trim().split(/\s+/).join(' ');
    const captionIssues = [];
    if (normalize(T.words.map(({w}) => w).join(' ')) !== normalize(script.lines.map(({text}) => text).join(' '))) {
      captionIssues.push('Aligned caption words differ from the approved narration');
    }
    for (const shot of shots) {
      if (isMotionCaptionShot(shot)) {
        const expected = owned.motionWords.filter(({shotId}) => shotId === shot.id).map(({w}) => w).join(' ');
        if (typeof shot.motionText !== 'string' || normalize(shot.motionText) !== normalize(expected)) {
          captionIssues.push(`${shot.id}: motionText must match the spoken words owned by this shot`);
        }
      } else if (shot.captions === 'off' && T.words.some(({s, e}) => (s + e) / 2 >= shot.at && (s + e) / 2 < shot.end)) {
        captionIssues.push(`${shot.id}: captions are off during narration`);
      }
    }

    function activeShotAt(t) {
      const clamped = Math.max(0, Math.min(T.dur - 0.0001, t));
      return shots.find((s) => clamped >= s.at && clamped < s.end) || shots[shots.length - 1];
    }

    function paintShot(shot, t) {
      const dur = Math.max(0.001, shot.end - shot.at);
      const lt = Math.max(0, t - shot.at);
      stage.resetFrame(shot.bg || PAL.ink);
      const cam = frameCamera(shot.cam, lt / dur);
      const ctx = stage.overlayCtx;
      ctx.save();
      try {
        ctx.translate(STAGE_W / 2 + cam.x, STAGE_H / 2 + cam.y);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-STAGE_W / 2, -STAGE_H / 2);
        shot.draw({ stage, lt, dur, t, cam, PAL, FONT });
      } finally {
        ctx.restore();
      }
      return { shot, lt, dur, cam };
    }

    let blend;
    let blendCtx;
    function drawAt(t, safeZone = false) {
      const clamped = Math.max(0, Math.min(T.dur, Number(t) || 0));
      const shot = activeShotAt(clamped);
      const incoming = shot.transition;
      let picture;
      if (incoming && clamped < shot.at + incoming.duration) {
        const previous = shots[shots.indexOf(shot) - 1];
        paintShot(previous, Math.max(previous.at, previous.end - 1 / 30));
        const before = stage.snapshot('before');
        paintShot(shot, clamped);
        const after = stage.snapshot('after');
        if (!blend) {
          blend = document.createElement('canvas');
          blend.width = STAGE_W;
          blend.height = STAGE_H;
          blendCtx = blend.getContext('2d', { willReadFrequently: true });
        }
        blendCtx.clearRect(0, 0, STAGE_W, STAGE_H);
        stageTransition(blendCtx, before, after, incoming, (clamped - shot.at) / incoming.duration);
        picture = blend;
        stage.overlayCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      } else {
        paintShot(shot, clamped);
      }
      if (shot.captions !== 'off' && shot.captionOwner !== 'motion' && shot.captions !== 'motion') {
        renderCaption(stage.overlayCtx, clamped);
      }
      stage.composite(safeZone, picture);
    }

    // Required warm-up first draw before ready=true
    drawAt(0, false);

    OP.duration = () => T.dur;
    OP.shots = () => shots.map(({ id, at, end, layout, note, transition, widgets, motion, captionOwner }) => ({
      id,
      at,
      end,
      layout: layout || 'editorial',
      note: note || '',
      ...(transition ? { transition } : {}),
      ...(widgets ? { widgets } : {}),
      ...(motion !== undefined ? { motion } : {}),
      ...(captionOwner ? { captionOwner } : {}),
    }));
    OP.captions = () => captions.map(({ s, e, text }) => ({ s, e, text }));
    OP.captionOwnership = () => owned.ownership;
    OP.cues = () => cues;
    OP.qualityCues = () => qualityCues;
    OP.qualityTuning = story.qualityTuning || {};
    OP.applyQualityTuning = (shot, action) =>
      Object.hasOwn(OP.qualityTuning, shot) && OP.qualityTuning[shot].includes(action) &&
      story.applyQualityTuning?.(shot, action) === true;
    OP.foleyTypes = () => expandEchoFoleyTypes(cues);
    OP.gatewayCameras = () => shots.map((shot) =>
      [0.1, 0.5, 0.9].map((f) => frameCamera(shot.cam, f)));
    function textBoundsAt(shot, t) {
      const ctx = stage.overlayCtx;
      const native = ctx.fillText;
      const labels = [];
      const panels = [];
      const widgets = [];
      ctx.recordEchoPanel = (rect) => {
        if (!rect || typeof rect !== 'object') return;
        const { x, y, w, h } = rect;
        if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return;
        const m = ctx.getTransform();
        if (m.b === 0 && m.c === 0 && m.a > 0 && m.d > 0 && ctx.globalAlpha >= 0.65) {
          panels.push(stageRectToOutput(m.a * x + m.e, m.d * y + m.f, m.a * w, m.d * h));
        }
      };
      ctx.recordEchoWidget = (name) => {
        if (typeof name === 'string' && name.trim() && !widgets.includes(name.trim())) {
          widgets.push(name.trim());
        }
      };
      ctx.fillText = function (text, x, y, maxWidth) {
        const m = ctx.getTransform();
        if (m.b === 0 && m.c === 0 && m.a > 0 && m.d > 0 && ctx.globalAlpha >= 0.65) {
          const glyph = ctx.measureText(text);
          const scale = maxWidth > 0 && maxWidth < glyph.width ? maxWidth / glyph.width : 1;
          const w = (glyph.actualBoundingBoxLeft + glyph.actualBoundingBoxRight) * scale;
          const h = glyph.actualBoundingBoxAscent + glyph.actualBoundingBoxDescent;
          if (w > 0 && h > 0) {
            labels.push({text: String(text), bounds: stageRectToOutput(
              m.a * (x - glyph.actualBoundingBoxLeft * scale) + m.e,
              m.d * (y - glyph.actualBoundingBoxAscent) + m.f, m.a * w, m.d * h)});
          }
        }
        return maxWidth === undefined ? native.call(ctx, text, x, y) : native.call(ctx, text, x, y, maxWidth);
      };
      try {
        paintShot(shot, t);
        if (!isMotionCaptionShot(shot) && shot.captions !== 'off') renderCaption(ctx, t);
      } finally {
        delete ctx.fillText;
        delete ctx.recordEchoPanel;
        delete ctx.recordEchoWidget;
      }
      return {t, labels, panels, widgets};
    }

    OP.gatewayTrace = () => {
      const rect = getActiveRect();
      return {
        version: 'echo-trace-v1',
        renderer: 'canvas2d',
        landscape: isLandscapeMode(),
        active_rect: [rect.x, rect.y, rect.w, rect.h],
        shots: OP.shots(),
        cues,
        cue_issues: cueIssues,
        quality_cues: qualityCues,
        caption_ownership: owned.ownership,
        caption_issues: captionIssues,
        frames: shots.map((shot) => [0.30, 0.55, 0.80].map((f) =>
          textBoundsAt(shot, shot.at + (shot.end - shot.at) * f))),
        audio_provenance: T.provenance,
      };
    };
    OP.draw = (t) => { drawAt(t, false); };
    OP.frame = (t, quality = 0.92, safeZone = false) => {
      drawAt(t, Boolean(safeZone));
      return cv.toDataURL('image/jpeg', quality);
    };
    OP.renderSfx = async (sr = 48000, samples) => {
      const res = await SFX.render((k) => {
        for (const c of cues) k.play(c.type, c.t, c);
      }, T.dur, sr, { samples });
      const pcm = new Int16Array(res.inter.length);
      for (let i = 0; i < res.inter.length; i++) {
        const v = Math.max(-1, Math.min(1, res.inter[i]));
        pcm[i] = v < 0 ? v * 32768 : v * 32767;
      }
      window.__sfxBytes = new Uint8Array(pcm.buffer);
      return { bytes: window.__sfxBytes.length, peak: res.peak, sr: res.sr };
    };
    OP.sfxChunk = (off, len) => {
      const sub = window.__sfxBytes.subarray(off, Math.min(off + len, window.__sfxBytes.length));
      let s = '';
      for (let i = 0; i < sub.length; i += 0x8000) {
        s += String.fromCharCode.apply(null, sub.subarray(i, i + 0x8000));
      }
      return btoa(s);
    };

    OP.ready = true;
  } catch (err) {
    OP.bootError = String(err?.stack || err);
  }
}
