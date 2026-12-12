// Minimalism Engine — Unified Deterministic Runner & Safe-Zone QA Overlay
import { clamp, seg } from './math.js';
import { W, H, evalCamera } from './camera.js';
import { PAL, FONT, setPalette, getPaletteName } from './draw.js';
import { T, loadTiming } from './timing.js';
import { buildCaptions, drawCaption, captionList, captionOwnership, setCaptionStyle } from './captions.js';
import { hasMotionCaptionShots, isMotionCaptionShot } from '../../shared/caption_ownership.js';
import { transition } from './motion_graphics.js';
import { SFX } from './sfx.js';

export function drawSafeZoneOverlay(ctx) {
  ctx.save();
  // Top 15% (0 .. 288)
  ctx.fillStyle = 'rgba(201, 82, 68, 0.24)';
  ctx.fillRect(0, 0, W, H * 0.15);
  // Bottom 22% (1497.6 .. 1920)
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
  // Right 12% (950.4 .. 1080)
  ctx.fillRect(W * 0.88, H * 0.15, W * 0.12, H * 0.63);

  ctx.strokeStyle = '#C95244';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(2, H * 0.15, W * 0.88 - 2, H * 0.63);

  const label = 'SAFE-ZONE QA: TOP15% / BOT22% / R12%';
  ctx.font = `700 22px ${FONT.mono}`;
  const lw = Math.ceil(ctx.measureText(label).width) + 28;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(16, 16, lw, 38);
  ctx.strokeStyle = '#C95244';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, lw, 38);
  ctx.fillStyle = '#C95244';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 30, 35);
  ctx.restore();
}

export function normalizeQualityCues(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  raw.forEach((q, idx) => {
    if (!q || typeof q !== 'object') return;
    const at = +(q.at ?? q.t);
    const dur = Number.isFinite(+q.dur) ? Math.min(1.25, Math.max(0.25, +q.dur)) : 0.55;
    const by = Number.isFinite(+q.by) ? +q.by : (Number.isFinite(at) ? +(at + dur).toFixed(3) : NaN);
    let bounds = null;
    if (Array.isArray(q.bounds) && q.bounds.length === 4) {
      bounds = q.bounds.map(Number);
    } else if (q.bounds && typeof q.bounds === 'object') {
      bounds = [q.bounds.x, q.bounds.y, q.bounds.w, q.bounds.h].map(Number);
    }
    if (!Number.isFinite(at) || !Number.isFinite(by) || !bounds || !bounds.every(Number.isFinite)) return;
    let id = typeof q.id === 'string' && q.id.trim() ? q.id.trim() : (q.shot ? `${q.shot}-${idx}` : `cue-${idx}`);
    if (seen.has(id)) id = `${id}-${idx}`;
    seen.add(id);
    out.push({ ...q, id, at, by, bounds });
  });
  return out;
}

/**
 * Boot a Minimalism Engine story module:
 * storyModule exports buildStory() -> { shots: [{ id, at, cam, trans, transDur, draw(ctx, lt, dur, t, cam) }], cues: [...] }
 */
export async function bootEngine(buildStory) {
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const OP = (window.OP = { ready: false, safeZone: false });

  try {
    await Promise.all([
      document.fonts.load(`700 40px ${FONT.display}`),
      document.fonts.load(`800 40px ${FONT.display}`),
      document.fonts.load(`900 40px ${FONT.display}`),
      document.fonts.load(`700 24px ${FONT.mono}`),
    ]);
    await document.fonts.ready;

    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);

    const story = buildStory();
    globalThis.__STATIC_FRAME_MODE__ = story.staticFrameMode === true;
    if (story.palette) setPalette(story.palette);
    if (story.captionStyle) setCaptionStyle(story.captionStyle);
    const basePalette = getPaletteName();
    const shots = (story.shots || []).slice().sort((a, b) => a.at - b.at);
    if (hasMotionCaptionShots(shots)) {
      buildCaptions(script, { shots, duration: T.dur });
    }
    const rawCues = Array.isArray(story.cues) ? story.cues : (Array.isArray(story.sfx) ? story.sfx : []);
    const cues = rawCues
      .filter((c) => c && Number.isFinite(+c.t))
      .map((c) => ({ ...c, t: +c.t }))
      .sort((a, b) => a.t - b.t);
    const qualityCues = normalizeQualityCues(story.qualityCues);

    const drawShotAt = (c, sh, t, end) => {
      if (sh.palette) setPalette(sh.palette);
      else if (getPaletteName() !== basePalette && basePalette !== 'custom') setPalette(basePalette);
      const dur = Math.max(0.001, end - sh.at);
      const lt = clamp(t - sh.at, 0, dur);
      const camSpec = typeof sh.cam === 'function' ? sh.cam(lt, dur, t) : (sh.cam || {});
      const cam = evalCamera(camSpec, lt, dur, t);
      sh.draw(c, lt, dur, t, cam);
    };

    const draw = (t) => {
      t = clamp(t, 0, Math.max(0.01, T.dur - 1e-4));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.filter = 'none';
      ctx.fillStyle = PAL.bg;
      ctx.fillRect(0, 0, W, H);

      if (!shots.length) {
        if (OP.safeZone) drawSafeZoneOverlay(ctx);
        return;
      }

      let i = shots.length - 1;
      while (i > 0 && shots[i].at > t) i--;
      const sh = shots[i];
      const end = i < shots.length - 1 ? shots[i + 1].at : T.dur;

      // Smooth transition from previous shot if sh.trans is configured
      const transDur = sh.transDur ?? 0.35;
      if (i > 0 && sh.trans && sh.trans !== 'cut' && (t - sh.at) < transDur) {
        const prev = shots[i - 1];
        const p = seg(t - sh.at, 0, transDur);
        transition(
          ctx,
          sh.trans,
          p,
          (c) => drawShotAt(c, prev, t, sh.at),
          (c) => drawShotAt(c, sh, t, end),
        );
      } else {
        drawShotAt(ctx, sh, t, end);
      }

      // Seamless loop fade edge (ultra brief 0.12s polish)
      const fade = Math.min(clamp(t / 0.12), clamp((T.dur - t) / 0.18));
      if (fade < 1) {
        ctx.fillStyle = PAL.ink;
        ctx.globalAlpha = (1 - fade) * 0.35;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }

      if (!sh.hideCaptions && !isMotionCaptionShot(sh)) drawCaption(ctx, t);
      if (OP.safeZone) drawSafeZoneOverlay(ctx);
    };

    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92, safe = false) => {
      OP.safeZone = !!safe;
      draw(t);
      OP.safeZone = false;
      return cv.toDataURL(q === 1 ? 'image/png' : 'image/jpeg', q);
    };
    OP.shots = () => shots.map((s, i) => ({
      id: s.id,
      at: +s.at.toFixed(3),
      end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3),
      note: s.note || '',
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3),
      e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
    }));
    OP.captionOwnership = () => captionOwnership();
    OP.gatewayCameras = () => shots.map((shot, index) => {
      const end = index + 1 < shots.length ? shots[index + 1].at : T.dur;
      const duration = Math.max(0.001, end - shot.at);
      return [0.1, 0.5, 0.9].map(fraction => {
        const elapsed = duration * fraction;
        const time = shot.at + elapsed;
        const spec = typeof shot.cam === 'function' ? shot.cam(elapsed, duration, time) : shot.cam;
        return evalCamera(spec || {}, elapsed, duration, time);
      });
    });
    OP.cues = () => cues;
    OP.foleyTypes = () => script.foley === true ? [...new Set(cues.map(cue => cue.type))] : [];
    OP.qualityCues = () => qualityCues;
    OP.qualityTuning = story.qualityTuning || {};
    OP.applyQualityTuning = (shot, action) =>
      Object.hasOwn(OP.qualityTuning, shot) && OP.qualityTuning[shot].includes(action) &&
      story.applyQualityTuning?.(shot, action) === true;
    OP.renderSfx = async (sr = 48000, samples) => {
      const score = (k) => {
        const mus = script.music || 'minimal';
        if (mus !== 'none') k.music(0.15, Math.max(0.5, T.dur - 0.25), { gain: 0.45 });
        for (const c of cues) k.play(c.type, c.t, c);
      };
      const res = await SFX.render(score, T.dur, sr, { voiceover: true, samples });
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

    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) {
        OP.safeZone = q.has('safezone');
        draw(+q.get('t'));
      } else {
        const btn = document.getElementById('play');
        if (btn) {
          btn.hidden = false;
          const audio = new Audio('data/mix.wav');
          let t0 = null;
          btn.onclick = () => {
            btn.hidden = true;
            t0 = performance.now();
            audio.currentTime = 0;
            audio.play().catch(() => {});
          };
          const loop = (now) => {
            const t = t0 == null ? 0 : (now - t0) / 1000;
            draw(t);
            if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; }
            requestAnimationFrame(loop);
          };
          requestAnimationFrame(loop);
        }
      }
    }
  } catch (e) {
    OP.bootError = String((e && e.stack) || e);
    console.error(e);
  }
}
