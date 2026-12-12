import { bootEngine } from '../core/engine.js';
import { clamp, ez, lerp } from '../core/math.js';
import { PAL, INK_W, FONT, brutalBox, comicStarburst, fitText, line, rr, setPalette } from '../core/draw.js';
import { L, Wd } from '../core/timing.js';
import { withCamera } from '../core/camera.js';
import {
  brutalCanvas,
  hudHeader,
  kineticSlam,
  progressBar,
  bentoStat,
  incidentStatusBoard,
  broadcastScoreboard,
  routedEvidenceChain,
  transition,
} from '../core/motion_graphics.js';
import { documentStampKit } from '../../shared/evidence.js';

function drawInfectionCurve(ctx, x, y, w, h, p) {
  brutalBox(ctx, x, y, w, h, 18, PAL.bgCard, { shadowX: 8, shadowY: 8, lw: INK_W });
  fitText(ctx, 'EXPONENTIAL WORM SPREAD // 20 HOURS', x + 28, y + 48, w - 56, `800 22px ${FONT.mono}`, PAL.ink);
  const gx = x + 36, gy = y + 86, gw = w - 72, gh = h - 140;
  ctx.strokeStyle = PAL.border;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    const yy = gy + (gh * i) / 4;
    line(ctx, [[gx, yy], [gx + gw, yy]], '#D6D0C4', 2);
  }
  const steps = 48;
  const maxS = Math.max(1, Math.floor(steps * p));
  ctx.beginPath();
  for (let i = 0; i <= maxS; i++) {
    const u = i / steps;
    const px = gx + u * gw;
    const py = gy + gh - Math.pow(u, 3.0) * (gh * 0.9);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = PAL.coral;
  ctx.lineWidth = 8;
  ctx.stroke();
  const hu = maxS / steps;
  const hx = gx + hu * gw;
  const hy = gy + gh - Math.pow(hu, 3.0) * (gh * 0.9);
  comicStarburst(ctx, hx, hy, 22, 12, 8, PAL.yellow, PAL.ink, 3);
  fitText(ctx, `${Math.round(1000000 * Math.pow(hu, 3)).toLocaleString()} INFECTED`, gx, y + h - 22, gw, `900 30px ${FONT.display}`, PAL.ink);
}

bootEngine(() => {
  const cMillion = Wd('million', 0);
  const cJs = Wd('JavaScript', 1);
  const cCopied = Wd('copied', 2);
  const cHero = Wd('hero', 3);
  const cWorm = Wd('worm', 3);
  const cCrashed = Wd('crashed', 4);
  const cRaid = Wd('Secret', 4);

  const shot = (id, at, end, zoom, drawFn, extra = {}) => ({
    id,
    at,
    end,
    cam: { x: 540, y: 920, zoom: 1, to: { zoom, y: 950 } },
    motion: true,
    ...extra,
    draw(c, lt, dur, t, cam) {
      withCamera(c, cam, 1, () => drawFn(c, lt, dur, t));
    },
  });

  return {
    shots: [
      shot('S01_Hook', 0, L(1), 1.07, (c, lt, dur, t) => {
        setPalette('classicArcade');
        brutalCanvas(c, lt, { grid: 84 });
        hudHeader(c, 'MYSPACE // OCT 2005', '01', 1, { accent: PAL.yellow });
        const p = ez.back(clamp((t - 0.15) / 0.55, 0, 1));
        const pCount = ez.out3(clamp((t - cMillion + 0.35) / 0.65, 0, 1));
        brutalBox(c, 92, 420, 860, 480, 20, PAL.bgCard, { shadowX: 12, shadowY: 12, lw: INK_W });
        brutalBox(c, 92, 420, 860, 74, 20, PAL.yellow, { shadowX: 0, shadowY: 0, lw: INK_W });
        fitText(c, 'MYSPACE.COM // PROFILE HACK', 124, 466, 780, `900 26px ${FONT.mono}`, PAL.ink);
        fitText(c, 'FRIEND REQUESTS', 124, 580, 780, `900 44px ${FONT.display}`, PAL.ink);
        const val = Math.max(1, Math.round(lerp(1, 1000000, pCount)));
        fitText(c, val.toLocaleString(), 124, 720, 780, `900 96px ${FONT.display}`, PAL.coral);
        progressBar(c, 124, 770, 796, 44, pCount, { fill: PAL.lime, label: 'VIRAL LOAD' });
        if (p > 0.4) {
          comicStarburst(c, 840, 390, 68, 42, 10, PAL.coral, PAL.ink, INK_W);
          fitText(c, '1M!', 840, 402, 100, `900 34px ${FONT.display}`, PAL.white, 'center');
        }
      }, { widgets: ['brutalWindow', 'progressBar'] }),

      shot('S02_HiddenScript', L(1), L(2), 1.06, (c, lt, dur, t) => {
        setPalette('midnightArcade');
        brutalCanvas(c, lt, { grid: 84 });
        hudHeader(c, 'SAMY KAMKAR // AGE 19', '02', 1, { accent: PAL.cyan });
        const pJs = ez.out3(clamp((t - cJs + 0.25) / 0.7, 0, 1));
        incidentStatusBoard(c, { x: 92, y: 400, w: 860, h: 480 }, {
          title: 'OCT 4, 2005 // PAYLOAD',
          accent: PAL.cyan,
          rows: [
            { label: 'AUTHOR', value: 'SAMY KAMKAR (19)' },
            { label: 'INJECTION', value: pJs > 0.3 ? '<script> HIDDEN XSS' : 'EDITING PROFILE...' },
            { label: 'GOAL', value: 'GAIN A FEW FRIENDS' },
          ],
        }, Math.max(0.2, pJs));
        brutalBox(c, 92, 920, 860, 260, 18, PAL.yellow, { shadowX: 10, shadowY: 10, lw: INK_W });
        fitText(c, 'BYPASSING HTML FILTER...', 126, 980, 780, `900 24px ${FONT.mono}`, PAL.ink);
        fitText(c, pJs > 0.4 ? 'EXECUTABLE JS SLIPPED INSIDE' : 'PARSING TAGS...', 126, 1060, 780, `900 42px ${FONT.display}`, PAL.ink);
        progressBar(c, 126, 1104, 788, 36, pJs, { fill: PAL.coral });
      }, { widgets: ['incidentStatusBoard', 'progressBar'] }),

      shot('S03_AutoCopy', L(2), L(3), 1.07, (c, lt, dur, t) => {
        setPalette('classicArcade');
        brutalCanvas(c, lt, { grid: 84 });
        const wipe = clamp(lt / 0.25, 0, 1);
        hudHeader(c, 'SELF-REPLICATION', '03', 1, { accent: PAL.lime });
        const pCopy = ez.out3(clamp((t - cCopied + 0.25) / 0.7, 0, 1));
        const nodes = [
          { id: 'n1', bounds: { x: 100, y: 420, w: 840, h: 160 } },
          { id: 'n2', bounds: { x: 100, y: 670, w: 840, h: 160 } },
          { id: 'n3', bounds: { x: 100, y: 920, w: 840, h: 160 } },
        ];
        routedEvidenceChain(c, nodes, [
          { from: 'n1', to: 'n2', progress: clamp(pCopy * 2, 0, 1) },
          { from: 'n2', to: 'n3', progress: clamp(pCopy * 2 - 0.7, 0, 1) },
        ], { border: PAL.ink, ink: PAL.ink, accent: PAL.coral, weight: INK_W });
        const labels = [
          ['1. VIEW PROFILE', 'TRIGGERED', PAL.yellow, true],
          ['2. ADD SAMY AS FRIEND', 'AUTO-SENT', PAL.cyan, pCopy > 0.2],
          ['3. COPY JS TO VISITOR', 'REPLICATED', PAL.lime, pCopy > 0.55],
        ];
        nodes.forEach((n, idx) => {
          const [title, tag, col, active] = labels[idx];
          const b = n.bounds;
          brutalBox(c, b.x, b.y, b.w, b.h, 16, active ? col : PAL.bgCard, { shadowX: 8, shadowY: 8, lw: INK_W });
          fitText(c, title, b.x + 28, b.y + 72, b.w - 220, `900 34px ${FONT.display}`, PAL.ink);
          fitText(c, tag, b.x + b.w - 28, b.y + 72, 180, `900 22px ${FONT.mono}`, PAL.ink, 'right');
        });
        if (wipe < 1) transition(c, 'slide', wipe, () => {}, () => {});
      }, { transition: { type: 'slide', duration: 0.25 }, widgets: ['routedEvidenceChain'] }),

      shot('S04_HeroPhrase', L(3), cWorm, 1.06, (c, lt, dur, t) => {
        setPalette('midnightArcade');
        brutalCanvas(c, lt, { grid: 84 });
        hudHeader(c, 'PAYLOAD SIGNATURE', '04', 1, { accent: PAL.yellow });
        const pHero = ez.back(clamp((t - cHero + 0.2) / 0.55, 0, 1));
        brutalBox(c, 92, 460, 860, 520, 20, PAL.bgCard, { shadowX: 12, shadowY: 12, lw: INK_W });
        fitText(c, 'APPENDED TO EVERY PROFILE:', 126, 530, 780, `900 24px ${FONT.mono}`, PAL.coral);
        c.save();
        c.translate(522, 650);
        c.scale(0.85 + 0.15 * pHero, 0.85 + 0.15 * pHero);
        fitText(c, '"but most of all,', 0, 0, 780, `900 56px ${FONT.display}`, PAL.ink, 'center');
        fitText(c, 'Samy is my hero"', 0, 90, 780, `900 64px ${FONT.display}`, PAL.coral, 'center');
        c.restore();
        progressBar(c, 126, 840, 788, 44, pHero, { fill: PAL.yellow, label: 'PROFILE STAMPED' });
      }, { widgets: ['progressBar'] }),

      shot('S05_WormCurve', cWorm, L(4), 1.07, (c, lt, dur, t) => {
        setPalette('classicArcade');
        brutalCanvas(c, lt, { grid: 84 });
        const wipe = clamp(lt / 0.22, 0, 1);
        hudHeader(c, 'FASTEST WORM IN HISTORY', '05', 1, { accent: PAL.coral });
        const pCurve = clamp((t - cWorm + 0.15) / Math.max(0.8, L(4) - cWorm), 0, 1);
        drawInfectionCurve(c, 92, 420, 860, 680, pCurve);
        if (wipe < 1) transition(c, 'shutterWipe', wipe, () => {}, () => {});
      }, { transition: { type: 'shutter', duration: 0.22 }, widgets: ['bentoStat'] }),

      shot('S06_OneMillion', L(4), cRaid - 0.3, 1.06, (c, lt, dur, t) => {
        setPalette('midnightArcade');
        brutalCanvas(c, lt, { grid: 84 });
        hudHeader(c, '20 HOURS LATER', '06', 1, { accent: PAL.coral });
        const pCrash = ez.out3(clamp((t - cCrashed + 0.2) / 0.6, 0, 1));
        brutalBox(c, 92, 420, 860, 440, 18, PAL.bgCard, { shadowX: 10, shadowY: 10, lw: INK_W });
        brutalBox(c, 92, 420, 860, 72, 18, PAL.yellow, { shadowX: 0, shadowY: 0, lw: INK_W });
        fitText(c, 'NETWORK TELEMETRY // 20 HRS', 124, 466, 780, `900 24px ${FONT.mono}`, PAL.ink);
        fitText(c, '1,000,000 USERS', 124, 590, 780, `900 66px ${FONT.display}`, PAL.ink);
        fitText(c, pCrash > 0.3 ? 'MYSPACE STATUS: OFFLINE' : 'MYSPACE STATUS: OVERLOAD', 124, 675, 780, `900 34px ${FONT.display}`, PAL.coral);
        progressBar(c, 124, 730, 796, 44, Math.max(0.2, pCrash), { fill: PAL.coral, label: 'SERVER LOAD' });

        brutalBox(c, 92, 910, 412, 240, 18, PAL.cyan, { shadowX: 8, shadowY: 8, lw: INK_W });
        fitText(c, 'ELAPSED', 124, 968, 340, `900 22px ${FONT.mono}`, PAL.ink);
        fitText(c, '20 HRS', 124, 1070, 340, `900 68px ${FONT.display}`, PAL.ink);

        brutalBox(c, 540, 910, 412, 240, 18, PAL.coral, { shadowX: 8, shadowY: 8, lw: INK_W });
        fitText(c, 'STATUS', 572, 968, 340, `900 22px ${FONT.mono}`, PAL.ink);
        fitText(c, pCrash > 0.3 ? 'CRASHED' : 'FAILING', 572, 1070, 340, `900 62px ${FONT.display}`, PAL.white);
      }, { widgets: ['broadcastScoreboard', 'bentoStat'] }),

      shot('S07_CrashAndRaid', cRaid - 0.3, L(5), 1.08, (c, lt, dur, t) => {
        setPalette('classicArcade');
        brutalCanvas(c, lt, { grid: 84 });
        const wipe = clamp(lt / 0.25, 0, 1);
        hudHeader(c, 'FEDERAL RESPONSE', '07', 1, { accent: PAL.coral });
        const pRaid = ez.back(clamp((t - cRaid) / 0.55, 0, 1));
        brutalBox(c, 92, 440, 860, 660, 20, PAL.bgCard, { shadowX: 12, shadowY: 12, lw: INK_W });
        brutalBox(c, 92, 440, 860, 84, 20, PAL.coral, { shadowX: 0, shadowY: 0, lw: INK_W });
        fitText(c, 'US SECRET SERVICE // WARRANT', 126, 494, 780, `900 28px ${FONT.mono}`, PAL.white);
        fitText(c, 'COMPUTER FRAUD & ABUSE ACT', 126, 590, 780, `900 24px ${FONT.mono}`, PAL.ink);
        fitText(c, 'TARGET: SAMY KAMKAR', 126, 675, 780, `900 44px ${FONT.display}`, PAL.ink);
        fitText(c, 'IMPACT: 1M+ USERS OFFLINE', 126, 745, 780, `900 38px ${FONT.display}`, PAL.ink);
        fitText(c, 'RESULT: HOME RAIDED', 126, 815, 780, `900 38px ${FONT.display}`, PAL.coral);
        if (pRaid > 0.15) {
          c.save();
          c.translate(540, 965);
          c.rotate(-0.07);
          c.scale(0.8 + 0.2 * pRaid, 0.8 + 0.2 * pRaid);
          brutalBox(c, -210, -56, 420, 112, 12, PAL.yellow, { shadowX: 8, shadowY: 8, lw: INK_W });
          fitText(c, 'HOME RAIDED', 0, 18, 380, `900 54px ${FONT.display}`, PAL.coral, 'center');
          c.restore();
        }
        if (wipe < 1) transition(c, 'comicIris', wipe, () => {}, () => {});
      }, { transition: { type: 'iris', duration: 0.25 }, widgets: ['documentStampKit'] }),

      shot('S08_LoopPayoff', L(5), undefined, 1.045, (c, lt) => {
        setPalette('classicArcade');
        brutalCanvas(c, lt, { grid: 84 });
        hudHeader(c, 'SECURITY REWRITTEN', '08', 1, { accent: PAL.yellow });
        const p = ez.out3(clamp(lt / 0.55, 0, 1));
        brutalBox(c, 92, 460, 860, 320, 18, PAL.yellow, { shadowX: 10, shadowY: 10, lw: INK_W });
        fitText(c, 'AFTERMATH // INDUSTRY SHIFT', 126, 524, 780, `900 24px ${FONT.mono}`, PAL.ink);
        fitText(c, 'XSS LOCKED DOWN', 126, 636, 780, `900 68px ${FONT.display}`, PAL.ink);
        fitText(c, 'SOCIAL MEDIA SECURITY CHANGED FOREVER', 126, 718, 780, `900 24px ${FONT.mono}`, PAL.ink);
        brutalBox(c, 92, 820, 860, 260, 18, PAL.ink, { shadowX: 10, shadowY: 10, lw: INK_W });
        fitText(c, 'ONE TEENAGER. ONE SCRIPT.', 126, 910, 780, `900 42px ${FONT.display}`, PAL.yellow);
        progressBar(c, 126, 960, 788, 44, p, { fill: PAL.lime, label: 'CHANGING FOREVER...' });
      }, { widgets: ['bentoStat', 'progressBar'] }),
    ],
    cues: [
      { t: 0.14, type: 'whoosh', gain: 0.45 },
      { t: cMillion, type: 'slam', gain: 0.55 },
      { t: cJs, type: 'click', gain: 0.5 },
      { t: cCopied, type: 'pop', gain: 0.5 },
      { t: cHero, type: 'slam', gain: 0.55 },
      { t: cWorm, type: 'whoosh', gain: 0.5 },
      { t: cCrashed, type: 'boom', gain: 0.55 },
      { t: cRaid, type: 'slam', gain: 0.6 },
    ],
    qualityCues: [
      { id: 'one-million', at: cMillion, by: cMillion + 0.55, bounds: [92, 420, 860, 480] },
      { id: 'hidden-js', at: cJs, by: cJs + 0.6, bounds: [92, 920, 860, 260] },
      { id: 'auto-copy', at: cCopied, by: cCopied + 0.6, bounds: [92, 420, 860, 740] },
      { id: 'worm-spread', at: cWorm, by: cWorm + 0.8, bounds: [92, 420, 860, 680] },
      { id: 'secret-raid', at: cRaid, by: cRaid + 0.55, bounds: [92, 440, 860, 660] },
    ],
  };
});
