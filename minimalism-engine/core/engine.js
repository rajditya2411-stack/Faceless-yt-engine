// Minimalism Engine — Unified Deterministic Runner & Safe-Zone QA Overlay
import { clamp, seg } from './math.js';
import { W, H, evalCamera } from './camera.js';
import { PAL, FONT, setProjectPalette } from './draw.js';
import { loadScreenshotEvidence } from './screenshots.js';
import { T, loadTiming } from './timing.js';
import { CAP_SAFE, buildCaptions, drawCaption, captionList, captionOwnership, setCaptionStyle, validateCaptions } from './captions.js';
import { CAPTION_SIZE, DEXON_ACCENTS, DEXON_STYLES, captionLayout } from './dexon-captions.js';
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

async function loadDexonFonts() {
  const faces = [
    new FontFace('Geist', `url(${new URL('../assets/fonts/Geist.ttf', import.meta.url)})`, {
      weight: '100 900',
    }),
    new FontFace('IBM Plex Mono', `url(${new URL('../assets/fonts/IBMPlexMono-Bold.woff2', import.meta.url)})`, {
      weight: '700',
    }),
  ];
  for (const face of await Promise.all(faces.map(face => face.load()))) {
    document.fonts.add(face);
  }
  await document.fonts.ready;
}

function checkDexon(ctx, script, story, shots, cues, top, mode, accent) {
  const issues = validateCaptions(script);
  if (!shots.length) issues.push('Supply at least one shot');
  if (!DEXON_STYLES.includes(mode)) issues.push(`Choose captionStyle from ${DEXON_STYLES.join(', ')}`);
  if (accent != null && !DEXON_ACCENTS.includes(accent)) issues.push(`Choose captionAccent from ${DEXON_ACCENTS.join(', ')}`);
  for (const shot of shots) {
    if (shot.captionOwner != null && !['ordinary', 'motion'].includes(shot.captionOwner)) {
      issues.push(`${shot.id}: captionOwner must be ordinary or motion`);
    }
    if (shot.captionStyle != null && !DEXON_STYLES.includes(shot.captionStyle)) {
      issues.push(`${shot.id}: unknown captionStyle "${shot.captionStyle}"`);
    }
    if (shot.captionAccent != null && !DEXON_ACCENTS.includes(shot.captionAccent)) {
      issues.push(`${shot.id}: unknown captionAccent "${shot.captionAccent}"`);
    }
    if (shot.captions != null && !['ordinary', 'motion'].includes(shot.captions)) {
      issues.push(`${shot.id}: captions must be ordinary or motion`);
    }
    if (shot.hideCaptions && !isMotionCaptionShot(shot)) {
      issues.push(`${shot.id}: remove hideCaptions or typeset the spoken line with captionOwner 'motion'`);
    }
  }
  for (const page of captionList()) {
    const { scale } = captionLayout(ctx, page.words, CAP_SAFE.maxW);
    if (CAPTION_SIZE * scale < 40) {
      issues.push(`Line ${page.line} at ${page.s.toFixed(2)}s: caption below 40px. Split caps with | before "${page.words.at(-1).txt}" or at a phrase break.`);
    }
  }
  if (script.picture === '16:9' || script.picture === '9:16') {
    const isWide = script.picture === '16:9';
    const yMin = isWide ? top : 0;
    const yMax = isWide ? H - top : H;
    if (!Array.isArray(story.qualityCues) || !cues.length || cues.length !== story.qualityCues.length) {
      issues.push('Supply qualityCues with at, by and [x,y,w,h] for the visible change');
    }
    for (const {id, at, by, bounds: [x,y,w,h]} of cues) {
      if (at < 0 || by <= at || by > T.dur || w <= 0 || h <= 0 ||
          x < 0 || x + w > W || y < yMin || y + h > yMax) {
        issues.push(`${id}: check cue timing and output bounds.${isWide ? ` Add ${top} to local y and` : ''} keep the region inside the picture.`);
      }
    }
  }
  if (issues.length) throw new Error('DEXON preflight:\n' + issues.join('\n'));
}

/**
 * Boot a Minimalism Engine story module:
 * storyModule exports buildStory() -> { shots: [{ id, at, cam, trans, transDur, draw(ctx, lt, dur, t, cam) }], cues: [...] }
 */
export async function bootEngine(buildStory, { screenshots = false } = {}) {
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const OP = (window.OP = { ready: false, safeZone: false });

  try {
    await loadDexonFonts();

    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    const dexon = script.quality?.format === 'dexon-editorial-v1';
    setProjectPalette(dexon);
    await loadTiming();
    buildCaptions(script);

    const evidence = await loadScreenshotEvidence(screenshots);
    const story = buildStory(evidence.get);
    // Existing portrait projects retain their coordinates. New DEXON shots
    // support BOTH centered 16:9 (1080×607.5) and full-bleed 9:16 (1080×1920).
    const wide = script.picture === '16:9';
    const vertical9x16 = script.picture === '9:16';
    const pictureHeight = W * 9 / 16;
    const top = (H - pictureHeight) / 2;
    globalThis.__STATIC_FRAME_MODE__ = story.staticFrameMode === true;
    const style = story.captionStyle ?? script.captionStyle ?? (dexon ? 'editorial' : 'karaoke');
    const accent = story.captionAccent ?? script.captionAccent ?? 'beige';
    setCaptionStyle(typeof style === 'string' ? { mode: style, accent } : { accent, ...style });
    const shots = (story.shots || []).slice().sort((a, b) => a.at - b.at);
    evidence.checkShots(shots);
    if (hasMotionCaptionShots(shots)) {
      buildCaptions(script, { shots, duration: T.dur });
    }
    const rawCues = Array.isArray(story.cues) ? story.cues : (Array.isArray(story.sfx) ? story.sfx : []);
    const cues = rawCues
      .filter((c) => c && Number.isFinite(+c.t))
      .map((c) => ({ ...c, t: +c.t }))
      .sort((a, b) => a.t - b.t);
    const qualityCues = normalizeQualityCues(story.qualityCues);
    if (dexon) checkDexon(ctx, script, story, shots, qualityCues, top, style?.mode ?? style, accent);

    const drawShotAt = (c, sh, t, end) => {
      const dur = Math.max(0.001, end - sh.at);
      const lt = clamp(t - sh.at, 0, dur);
      const camSpec = typeof sh.cam === 'function' ? sh.cam(lt, dur, t) : (sh.cam || {});
      const cam = evalCamera(camSpec, lt, dur, t);
      if (!wide) return sh.draw(c, lt, dur, t, cam);
      c.save();
      c.translate(0, top);
      c.beginPath();
      c.rect(0, 0, W, pictureHeight);
      c.clip();
      sh.draw(c, lt, dur, t, cam);
      c.restore();
    };

    const draw = (t, previewStyle) => {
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

      // Smooth transition from previous shot if sh.trans / sh.transition is configured
      const transType = sh.trans || (sh.transition && sh.transition.type);
      const transDur = sh.transDur ?? (sh.transition && sh.transition.dur) ?? 0.35;
      if (i > 0 && transType && transType !== 'cut' && (t - sh.at) < transDur) {
        const prev = shots[i - 1];
        const p = seg(t - sh.at, 0, transDur);
        transition(
          ctx,
          transType,
          p,
          (c) => drawShotAt(c, prev, t, sh.at),
          (c) => drawShotAt(c, sh, t, end),
          wide ? { x: 0, y: top, w: W, h: pictureHeight } : undefined,
        );
      } else {
        drawShotAt(ctx, sh, t, end);
      }

      // Preserve crisp black/white editorial contrast on DEXON entry & end frames.
      if (!dexon) {
        const fade = Math.min(clamp(t / 0.12), clamp((T.dur - t) / 0.18));
        if (fade < 1) {
          ctx.fillStyle = PAL.ink;
          ctx.globalAlpha = (1 - fade) * 0.35;
          ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = 1;
        }
      }

      if (!sh.hideCaptions && !isMotionCaptionShot(sh)) {
        drawCaption(ctx, t, {
          mode: previewStyle ?? sh.captionStyle,
          accent: sh.captionAccent ?? accent,
          y: wide ? top + pictureHeight - 65 : CAP_SAFE.y,
        });
      }
      if (wide) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, top);
        ctx.fillRect(0, H - top, W, top);
      }
      if (OP.safeZone) drawSafeZoneOverlay(ctx);
    };

    OP.duration = () => T.dur;
    OP.draw = t => draw(t);
    if (dexon && (wide || vertical9x16)) {
      OP.previewCaptions = (t, mode) => {
        if (!DEXON_STYLES.includes(mode)) throw new Error('Unknown caption preview style');
        draw(t, mode);
      };
    }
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
    OP.foleyTypes = () => (script.foley === true || Boolean(script.bgm)) ? [...new Set(cues.map(cue => cue.type))] : [];
    OP.qualityCues = () => qualityCues;
    if (dexon && (wide || vertical9x16)) {
      OP.gatewayTrace = () => {
        const prevSafe = OP.safeZone;
        OP.safeZone = false;
        const activeTop = wide ? top : 0;
        const activeH = wide ? pictureHeight : H;
        const shotRows = OP.shots();
        const methods = ['fillText', 'fillRect'];
        const originals = Object.fromEntries(methods.map(m => [m, ctx[m]]));
        const previous = Object.fromEntries(methods.map(m => [m, Object.getOwnPropertyDescriptor(ctx, m)]));
        let curLabels = [], curPanels = [];
        const addRect = (x, y, w, h) => {
          if (curPanels.length >= 96 || ctx.globalAlpha < 0.65) return;
          const m = ctx.getTransform();
          const px = m.a * x + m.e, py = m.d * y + m.f;
          const pw = Math.abs(m.a * w), ph = Math.abs(m.d * h);
          // Skip full-bleed background fills and tiny accent rules/dots.
          if (pw >= 160 && ph >= 70 && !(pw >= W - 20 && ph >= activeH - 20)) {
            curPanels.push([Math.round(px), Math.round(py), Math.round(pw), Math.round(ph)]);
          }
        };
        ctx.fillRect = function (x, y, w, h) {
          addRect(x, y, w, h);
          return originals.fillRect.call(this, x, y, w, h);
        };
        ctx.fillText = function (text, x, y, maxW) {
          if (curLabels.length < 180 && ctx.globalAlpha >= 0.65 && String(text).trim()) {
            const m = ctx.getTransform();
            if (m.b === 0 && m.c === 0 && m.a > 0 && m.d > 0) {
              const metrics = ctx.measureText(text);
              const wScale = Number.isFinite(maxW) && metrics.width > maxW ? maxW / metrics.width : 1;
              const left = m.a * (x - metrics.actualBoundingBoxLeft * wScale) + m.e;
              const right = m.a * (x + metrics.actualBoundingBoxRight * wScale) + m.e;
              const topY = m.d * (y - metrics.actualBoundingBoxAscent) + m.f;
              const botY = m.d * (y + metrics.actualBoundingBoxDescent) + m.f;
              if (right - left >= 4 && botY - topY >= 4 && topY < H - activeTop && botY > activeTop) {
                curLabels.push({
                  text: String(text).slice(0, 120),
                  bounds: [Math.round(left), Math.round(topY), Math.round(right - left), Math.round(botY - topY)],
                });
              }
            }
          }
          return originals.fillText.call(this, text, x, y, maxW);
        };
        let frames = [];
        try {
          frames = shotRows.map(shot => [0.30, 0.55, 0.80].map(f => {
            const t = shot.at + (shot.end - shot.at) * f;
            curLabels = [];
            curPanels = [];
            draw(t);
            return { t: +t.toFixed(3), labels: curLabels, panels: curPanels };
          }));
        } finally {
          for (const m of methods) {
            if (previous[m]) Object.defineProperty(ctx, m, previous[m]);
            else delete ctx[m];
          }
          OP.safeZone = prevSafe;
        }
        return {
          version: 'dexon-trace-v1',
          renderer: 'canvas2d',
          picture: wide ? '16:9' : '9:16',
          active_rect: [0, activeTop, W, activeH],
          shots: shotRows,
          cameras: OP.gatewayCameras(),
          quality_cues: qualityCues,
          caption_ownership: captionOwnership(),
          caption_issues: validateCaptions(script),
          frames,
        };
      };
    }
    OP.qualityTuning = story.qualityTuning || {};
    OP.applyQualityTuning = (shot, action) =>
      Object.hasOwn(OP.qualityTuning, shot) && OP.qualityTuning[shot].includes(action) &&
      story.applyQualityTuning?.(shot, action) === true;
    OP.renderSfx = async (sr = 48000, samples) => {
      const score = (k) => {
        const mus = script.bgm ? 'none' : (script.music || 'minimal');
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
