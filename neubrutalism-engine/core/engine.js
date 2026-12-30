// Neubrutalism Engine — Unified Deterministic Runner & Safe-Zone QA Overlay
import { clamp, seg } from './math.js';
import { W, H, evalCamera } from './camera.js';
import { PAL, FONT, setPalette, getPaletteName } from './draw.js';
import { T, loadTiming } from './timing.js';
import { buildCaptions, drawCaption, captionList, captionOwnership, setCaptionStyle } from './captions.js';
import { hasMotionCaptionShots, isMotionCaptionShot } from '../../shared/caption_ownership.js';
import { transition, resetCanvasTheme } from './motion_graphics.js';
import { SFX } from './sfx.js';

export function drawSafeZoneOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 94, 108, 0.24)';
  ctx.fillRect(0, 0, W, H * 0.15);
  ctx.fillRect(0, H * 0.78, W, H * 0.22);
  ctx.fillRect(W * 0.88, H * 0.15, W * 0.12, H * 0.63);
  ctx.strokeStyle = '#FF5E6C';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(2, H * 0.15, W * 0.88 - 2, H * 0.63);
  const label = 'SAFE-ZONE QA: TOP15% / BOT22% / R12%';
  ctx.font = `900 22px ${FONT.mono}`;
  const lw = Math.ceil(ctx.measureText(label).width) + 28;
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(16, 16, lw, 40);
  ctx.strokeStyle = PAL.yellow;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(16, 16, lw, 40);
  ctx.fillStyle = PAL.yellow;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 30, 36);
  ctx.restore();
}

export async function bootEngine(buildStory) {
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const OP = (window.OP = { ready: false, safeZone: false });

  try {
    await Promise.all([
      document.fonts.load(`800 40px ${FONT.display}`),
      document.fonts.load(`900 40px ${FONT.display}`),
      document.fonts.load(`400 40px ${FONT.punch}`),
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
    const cues = rawCues.slice().sort((a, b) => (a.t ?? 0) - (b.t ?? 0));

    const drawShotAt = (c, sh, t, end) => {
      if (sh.palette) setPalette(sh.palette);
      else if (getPaletteName() !== basePalette && basePalette !== 'custom') setPalette(basePalette);
      resetCanvasTheme();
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

      const transType = sh.trans || (sh.transition && sh.transition.type);
      const transDur = sh.transDur ?? (sh.transition && sh.transition.dur) ?? 0.32;
      if (i > 0 && transType && transType !== 'cut' && (t - sh.at) < transDur) {
        const prev = shots[i - 1];
        const p = seg(t - sh.at, 0, transDur);
        transition(
          ctx,
          transType,
          p,
          (c) => drawShotAt(c, prev, t, sh.at),
          (c) => drawShotAt(c, sh, t, end),
        );
      } else {
        drawShotAt(ctx, sh, t, end);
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
    OP.cues = () => cues;
    OP.foleyTypes = () => script.foley === true ? [...new Set(cues.map(cue => cue.type))] : [];
    OP.qualityCues = () => {
      if (!Array.isArray(story.qualityCues)) return [];
      return story.qualityCues.map((q, idx) => {
        if (!q || typeof q !== 'object') return null;
        const at = Number.isFinite(+q.at) ? +q.at : (Number.isFinite(+q.t) ? +q.t : null);
        if (at === null) return null;
        const by = Number.isFinite(+q.by) ? +q.by : Math.min(at + 0.5, Math.max(at + 0.25, T.dur - 0.01));
        let bounds = q.bounds;
        if (bounds && !Array.isArray(bounds) && typeof bounds === 'object') {
          bounds = [bounds.x ?? 0, bounds.y ?? 0, bounds.w ?? 0, bounds.h ?? 0];
        }
        return {
          ...q,
          id: q.id || q.label || q.shot || `cue_${idx}`,
          at,
          by,
          bounds,
        };
      }).filter(Boolean);
    };
    OP.qualityTuning = story.qualityTuning || {};
    OP.applyQualityTuning = (shot, action) =>
      Object.hasOwn(OP.qualityTuning, shot) && OP.qualityTuning[shot].includes(action) &&
      story.applyQualityTuning?.(shot, action) === true;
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
    OP.renderSfx = async (sr = 48000, samples) => {
      const score = (k) => {
        const mus = script.music || 'groove';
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
