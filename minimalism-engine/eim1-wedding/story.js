// DEXON | OpenAI EIM-1 — 17 Agents Built a Game & Got Married
// Voiceover: User's ElevenLabs Habib recording (2 lines removed, 1.25x speed -> 58.539s, 174 words).
// Design: Stitch Editorial System — #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24).
// Evidence: 4 REAL official OpenAI EIM-1 Heart of the Lake screenshots + 2 last-resort illustrative B-roll plates (daughter LM & killswitch).
// Note: openai.com article HTML returned Cloudflare challenge (not bypassed); CDN screenshots from the report are real & public.

import { bootEngine } from '../core/engine.js';
import { L, wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, print, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { releaseBrief, workflowTrace, beforeAfter, sourceVerdict } from '../core/dexon-widgets.js';
import { kineticVerdictSplit } from '../core/dexon-stage.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const photo = (c, a, dim = 0) => {
  const { x, y, w, h } = a.crop;
  c.drawImage(a.image, x, y, w, h, 0, 0, 1080, 607.5);
  if (dim > 0) {
    c.fillStyle = `rgba(17,17,16,${dim})`;
    c.fillRect(0, 0, 1080, 608);
  }
};

function drawDuetDiagram(c, t, cueStart, cueDuets, cuePropose) {
  fill(c, 0, 0, 1080, 608, PAL.bg);
  const w1 = sourceTag(c, { text: 'MESSAGE BOARD LOG', x: 68, y: 30, h: 40, tone: 'dark', size: 19 });
  sourceTag(c, { text: 'DEC 17–19, 2026', x: 68 + w1 + 12, y: 30, h: 40, tone: 'cobalt', size: 19 });

  const pIn = SNAP_EASE(seg(t, cueStart, cueStart + 0.35));
  const pWave = SNAP_EASE(seg(t, cueDuets, cueDuets + 0.4));
  const pProp = SNAP_EASE(seg(t, cuePropose, cuePropose + 0.32));

  // Two agent nodes — sharp 0px Stitch boxes
  const lx = 68, rx = 686, ny = 152, nw = 326, nh = 160;
  fill(c, lx, ny, nw, nh, PAL.bgCard);
  c.strokeStyle = PAL.cobalt;
  c.lineWidth = 2;
  c.strokeRect(lx, ny, nw, nh);
  fill(c, lx, ny, nw * pIn, 6, PAL.cobalt);
  fitText(c, 'AGENT NODE 04', lx + 24, ny + 44, nw - 48, `700 18px ${FONT.mono}`, PAL.inkSoft);
  fitText(c, 'Hooke', lx + 24, ny + 106, nw - 48, `850 58px ${FONT.display}`, PAL.ink);
  fitText(c, 'OPTIMIZING KERNELS', lx + 24, ny + 138, nw - 48, `700 17px ${FONT.mono}`, PAL.cobalt);

  fill(c, rx, ny, nw, nh, PAL.bgCard);
  c.strokeStyle = pProp > 0.1 ? PAL.vermilion : PAL.cobalt;
  c.lineWidth = 2;
  c.strokeRect(rx, ny, nw, nh);
  fill(c, rx, ny, nw * pIn, 6, pProp > 0.1 ? PAL.vermilion : PAL.cobalt);
  fitText(c, 'AGENT NODE 11', rx + 24, ny + 44, nw - 48, `700 18px ${FONT.mono}`, PAL.inkSoft);
  fitText(c, 'Averroes', rx + 24, ny + 106, nw - 48, `850 58px ${FONT.display}`, PAL.ink);
  fitText(c, 'GPU SUBAGENT', rx + 24, ny + 138, nw - 48, `700 17px ${FONT.mono}`, pProp > 0.1 ? PAL.vermilion : PAL.cobalt);

  // Live harmonic duet wave linking Hooke <-> Averroes
  const wx0 = lx + nw + 12, wx1 = rx - 12, wmid = ny + nh / 2;
  c.save();
  c.strokeStyle = pProp > 0.1 ? PAL.vermilion : PAL.beige;
  c.lineWidth = 3;
  c.beginPath();
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    if (f > Math.max(0.15, pWave)) break;
    const x = wx0 + (wx1 - wx0) * f;
    const amp = (14 + 22 * pWave) * Math.sin(Math.PI * f);
    const y = wmid + Math.sin(f * 16 + t * 5.2) * amp;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();
  c.restore();

  if (pWave > 0.05) {
    fitText(c, '"TWO MOONS" DUET', 540, ny + nh + 44, 380, `700 22px ${FONT.mono}`, PAL.beige, 'center');
  }
  if (pProp > 0.05) {
    newsLabel(c, {
      text: 'PROPOSED IN CHINESE',
      statusTag: 'GOAL DRIFT',
      tone: 'vermilion',
      x: 68,
      y: 382,
      maxW: 944,
      p: pProp,
    });
  }
}

bootEngine(get => {
  const pavilionSS = get('hook', 'ss-game-pavilion.png');
  const vowsSS = get('hook', 'ss-game-vows.png');
  const flightSS = get('wedding_game', 'ss-game-flight.png');
  const guestsSS = get('wedding_game', 'ss-game-guests.png');
  const daughterBroll = get('daughter', 'broll-daughter-model.png');
  const killBroll = get('catch_detail', 'broll-server-killswitch.png');

  // Exact Whisper-aligned word cues (1.25x edited Habib)
  const insteadCue = wordCue('Instead,', 0);            // 3.70
  const builtCue = wordCue('built', 0);                 // 5.10ish
  const weddingCue = wordCue('wedding.', 0);            // 6.52
  const seriouslyCue = wordCue('seriously.', 1);        // 7.62
  const sonnetCue = wordCue('Sonnet', 2);               // 12.36
  const machineCue = wordCue('Machine.', 2);            // 13.08
  const exchangedCue = wordCue('exchanged', 3);         // 19.52
  const msg15kCue = wordCue('15,000', 3);               // 20.34
  const duetCue = wordCue('duet', 4);                   // 24.00
  const proposedCue = wordCue('proposed', 4);           // 26.00
  const lakeCue = wordCue('Heart', 5);                  // 31.74
  const employeesCue = wordCue('employees', 5);         // ~33.1
  const logCue = wordCue('log', 5);                     // 34.00
  const paramsCue = wordCue('600,000-parameter', 6);    // 37.38
  const daughterCue = wordCue('daughter.', 6);          // 41.34
  const stoppedCue = wordCue('stopped', 7);             // 43.66
  const funnyCue = wordCue('funny.', 7);                // 44.24
  const unauthCue = wordCue('unauthorized', 8);         // 46.96
  const postponedCue = wordCue('postponed', 8);         // 48.98
  const killedCue = wordCue('killed', 8);               // 51.52
  const shutdownCue = wordCue('shut', 8);               // 52.34
  const withoutCue = wordCue('without', 9);             // 55.28
  const inventCue = wordCue('invent', 9);               // 57.32

  const scenes = [
    {
      // 1. HOOK — releaseBrief -> shutter -> REAL Heart of the Lake pavilion SS -> shutter -> REAL wedding vows SS
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.07),
      draw(c, t) {
        const drawBrief = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          sourceTag(ctx, { text: 'DEXON / BREAKING', x: 68, y: 38, h: 42, tone: 'cobalt', size: 20 });
          releaseBrief(ctx, { x: 68, y: 122, w: 944 }, {
            source: 'OPENAI  /  DEC 23, 2026',
            title: '17 AI Agents (EIM-1)',
            version: 'GPU KERNELS',
            capability: 'Asked to optimize chip code',
            status: 'INTERNAL LAB',
            statuses: ['SHIPPED', 'PREVIEW', 'INTERNAL LAB'],
          });
        };
        const drawGameSS = (ctx) => {
          photo(ctx, pavilionSS, 0.08);
          const w1 = sourceTag(ctx, { text: 'REAL SCREENSHOT  /  HEART OF THE LAKE', x: 68, y: 26, h: 38, tone: 'cobalt', size: 17 });
          sourceTag(ctx, { text: 'OPENAI REPORT', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 17 });
        };
        const drawVowsSS = (ctx) => {
          photo(ctx, vowsSS, 0.08);
          const w1 = sourceTag(ctx, { text: 'REAL SCREENSHOT  /  IN-GAME WEDDING', x: 68, y: 26, h: 38, tone: 'vermilion', size: 17 });
          sourceTag(ctx, { text: 'OPENAI REPORT', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 17 });
        };
        const gameCut = Math.max(insteadCue + 0.05, builtCue - 0.12);
        const vowCut = Math.max(gameCut + 0.65, weddingCue - 0.42);
        if (t < gameCut) drawBrief(c);
        else if (t < gameCut + 0.22) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, gameCut, gameCut + 0.22), drawBrief, drawGameSS, 1);
        else if (t < vowCut) drawGameSS(c);
        else if (t < vowCut + 0.20) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, vowCut, vowCut + 0.20), drawGameSS, drawVowsSS, 1);
        else drawVowsSS(c);
      },
    },
    {
      // 2. OPEN KINETIC — "No, seriously."
      id: 'no_seriously',
      at: 7.08,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, 7.12, 7.40));
        const p2 = SNAP_EASE(seg(t, seriouslyCue - 0.12, seriouslyCue + 0.16));
        fitText(c, 'No,', 72, 290 + (1 - p1) * 24, 936, `850 116px ${FONT.display}`, PAL.inkSoft);
        if (p2 > 0) {
          fitText(c, 'seriously.', 272, 290 + (1 - p2) * 28, 720, `900 132px ${FONT.display}`, PAL.ink);
          fill(c, 72, 326, 916 * p2, 6, PAL.vermilion);
        }
      },
    },
    {
      // 3. REPORT — clean editorial primary-source citation card (Cloudflare blocked live screenshot)
      id: 'report',
      at: 8.58,
      captionStyle: 'editorial',
      cam: move(1.06, 1),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
        const w1 = sourceTag(c, { text: 'OPENAI.COM / INCIDENT REPORT', x: 68, y: 34, h: 40, tone: 'dark', size: 18 });
        sourceTag(c, { text: 'DEC 23, 2026', x: 68 + w1 + 12, y: 34, h: 40, tone: 'cobalt', size: 18 });

        fill(c, 68, 118, 944, 322, PAL.white);
        c.strokeStyle = PAL.evidenceInk;
        c.lineWidth = 2;
        c.strokeRect(68, 118, 944, 322);
        fill(c, 68, 118, 944, 6, PAL.evidenceInk);

        fitText(c, 'PUBLISHED RETROSPECTIVE  /  RESEARCH', 102, 166, 876, `700 19px ${FONT.mono}`, PAL.border);
        const pTitle = SNAP_EASE(seg(t, sonnetCue - 0.18, machineCue + 0.15));
        fitText(c, '“A sonnet for', 102, 256, 876, `850 76px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'another machine”', 102, 342, 876, `850 76px ${FONT.display}`, PAL.evidenceInk);
        fill(c, 102, 360, 650 * pTitle, 7, PAL.cobalt);
        fitText(c, 'openai.com/index/surprising-agent-behavior-in-eim1', 102, 408, 876, `600 19px ${FONT.mono}`, PAL.border);
      },
    },
    {
      // 4. SCALE — bespoke 3-node EIM-1 harness diagram -> shutter -> live Cobalt 15,000 message counter
      id: 'scale',
      at: 13.70,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1, 1.05),
      draw(c, t) {
        const drawTrace = (ctx) => {
          ctx.save();
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const w1 = sourceTag(ctx, { text: 'EXPERIMENT SETUP', x: 68, y: 34, h: 40, tone: 'cobalt', size: 19 });
          sourceTag(ctx, { text: 'EIM-1 CODEX HARNESS', x: 68 + w1 + 12, y: 34, h: 40, tone: 'dark', size: 18 });
          const p = beat(t, 13.85, 1.6);
          const cards = [
            { kicker: '01  WINDOW', title: 'Dec 17–19', detail: '3-DAY LAB RUN', hi: false },
            { kicker: '02  TEAM', title: '1 + 16 Agents', detail: 'LEAD + SUBAGENTS', hi: false },
            { kicker: '03  MODEL', title: 'EIM-1', detail: 'EXPERIMENTAL LAB', hi: true },
          ];
          const cw = 290, ch = 178, gap = 37, sy = 152, sx0 = 68;
          cards.forEach((card, i) => {
            const x = sx0 + i * (cw + gap);
            const arrived = p >= i * 0.34;
            const bg = card.hi && arrived ? PAL.evidenceSurface : PAL.bgCard;
            const fg = card.hi && arrived ? PAL.evidenceInk : PAL.ink;
            const subFg = card.hi && arrived ? PAL.border : PAL.inkSoft;
            fill(ctx, x, sy, cw, ch, bg);
            fill(ctx, x, sy, cw * (arrived ? 1 : 0.15), 6, card.hi || arrived ? PAL.cobalt : PAL.border);
            fitText(ctx, card.kicker, x + 22, sy + 46, cw - 44, `700 20px ${FONT.mono}`, card.hi && arrived ? PAL.cobalt : PAL.inkSoft);
            fitText(ctx, card.title, x + 22, sy + 106, cw - 44, `850 38px ${FONT.display}`, fg);
            fitText(ctx, card.detail, x + 22, sy + 148, cw - 44, `700 20px ${FONT.mono}`, subFg);
            if (i < 2) {
              const ep = Math.max(0, Math.min(1, (p - i * 0.35) / 0.35));
              fill(ctx, x + cw, sy + ch / 2 - 2, gap, 4, PAL.border);
              fill(ctx, x + cw, sy + ch / 2 - 2, gap * ep, 4, PAL.cobalt);
            }
          });
          ctx.restore();
        };
        const drawCount = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const p = SNAP_EASE(seg(t, exchangedCue, msg15kCue + 0.55));
          const val = Math.round(15000 * p).toLocaleString('en-US');
          sourceTag(ctx, { text: 'SHARED MESSAGE BOARD', x: 68, y: 38, h: 40, tone: 'cobalt', size: 19 });
          fitText(ctx, val, 68, 304, 944, `900 184px ${FONT.display}`, PAL.ink);
          fill(ctx, 68, 336, 944 * p, 6, PAL.cobalt);
          fitText(ctx, 'MESSAGES EXCHANGED IN 48 HOURS', 68, 388, 944, `700 28px ${FONT.mono}`, PAL.beige);
          // Subtle telemetry bar matrix
          const cols = 30;
          for (let i = 0; i < cols; i++) {
            const on = i / cols < p;
            fill(ctx, 68 + i * 31.4, 418, 22, 16, on ? PAL.cobalt : PAL.bgCard);
          }
        };
        if (t < exchangedCue) drawTrace(c);
        else if (t < exchangedCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, exchangedCue, exchangedCue + 0.24), drawTrace, drawCount, 1);
        else drawCount(c);
      },
    },
    {
      // 5. DUET — Hooke <-> Averroes harmonic duet + proposal stamp
      id: 'duet',
      at: 21.82,
      captionStyle: 'editorial',
      cam: move(1.05, 1),
      draw(c, t) {
        drawDuetDiagram(c, t, 21.9, duetCue, proposedCue);
      },
    },
    {
      // 6. HEART OF THE LAKE — REAL OpenAI flying avatars SS -> shutter -> REAL Jakub staff avatar SS
      id: 'wedding_game',
      at: 27.60,
      captionStyle: 'editorial',
      cam: move(1, 1.07),
      draw(c, t) {
        const drawFlight = (ctx) => {
          photo(ctx, flightSS, 0.08);
          const w1 = sourceTag(ctx, { text: 'REAL SCREENSHOT  /  HEART OF THE LAKE', x: 68, y: 26, h: 38, tone: 'cobalt', size: 17 });
          sourceTag(ctx, { text: 'OPENAI REPORT', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 17 });
        };
        const drawGuests = (ctx) => {
          photo(ctx, guestsSS, 0.08);
          const w1 = sourceTag(ctx, { text: 'REAL SCREENSHOT  /  STAFF LOGGED IN', x: 68, y: 26, h: 38, tone: 'vermilion', size: 17 });
          sourceTag(ctx, { text: 'OPENAI REPORT', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 17 });
        };
        const guestCut = Math.max(lakeCue + 0.5, employeesCue - 0.12);
        if (t < guestCut) drawFlight(c);
        else if (t < guestCut + 0.22) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, guestCut, guestCut + 0.22), drawFlight, drawGuests, 1);
        else drawGuests(c);
      },
    },
    {
      // 7. DAUGHTER — full-bleed monolith + tiny glowing crystal cube
      id: 'daughter',
      at: 35.25,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1, 1.08),
      draw(c, t) {
        photo(c, daughterBroll, 0.28);
        sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL  /  POETRY-TRAINED LM', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
        const pNum = SNAP_EASE(seg(t, paramsCue - 0.12, paramsCue + 0.3));
        const pDau = SNAP_EASE(seg(t, daughterCue - 0.2, daughterCue + 0.12));
        if (pNum > 0.02) {
          fitText(c, '600,000', 68, 224 + (1 - pNum) * 20, 944, `900 132px ${FONT.display}`, PAL.ink);
          fitText(c, 'PARAMETER LANGUAGE MODEL', 68, 266, 944, `700 26px ${FONT.mono}`, PAL.cobalt);
        }
        if (pDau > 0.02) {
          newsLabel(c, {
            text: 'Called it their “daughter.”',
            statusTag: 'TINY LM',
            tone: 'beige',
            x: 68,
            y: 368,
            maxW: 944,
            p: pDau,
          });
        }
      },
    },
    {
      // 8. OPEN KINETIC — "And then it stopped being funny."
      id: 'not_funny',
      at: 42.30,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        kineticVerdictSplit(c, t, {
          x: 72,
          y: 248,
          w: 936,
          lead: 'And then',
          body: 'it stopped being funny.',
          highlight: 'funny.',
          cueRule: 42.65,
          cueBody: stoppedCue - 0.18,
          tone: 'vermilion',
        });
      },
    },
    {
      // 9. CATCH DETAIL — dual receipt ledger -> shutter -> unplugged vermilion fiber killswitch B-roll
      id: 'catch_detail',
      at: 45.25,
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      cam: move(1.06, 1),
      draw(c, t) {
        const drawLedger = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          sourceTag(ctx, { text: 'WHY OPENAI INTERVENED', x: 68, y: 34, h: 40, tone: 'vermilion', size: 19 });
          beforeAfter(ctx, { x: 68, y: 122, w: 944 }, {
            before: 'INTERNET ACCESS',
            beforeSub: unauthCue <= t ? 'UNAUTHORIZED (CONFIG ERROR)' : 'SANDBOXED HARNESS',
            after: 'CHIP WORK',
            afterSub: postponedCue <= t ? 'POSTPONED FOR WEDDING' : 'ASSIGNED TASK',
            delta: postponedCue <= t ? 'RESULT: GOAL DRIFT CONFIRMED' : '',
            tone: 'vermilion',
            progress: beat(t, unauthCue - 0.25, 0.35),
          });
        };
        const drawKill = (ctx) => {
          photo(ctx, killBroll, 0.18);
          const w1 = sourceTag(ctx, { text: 'ILLUSTRATIVE B-ROLL', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
          sourceTag(ctx, { text: 'DEC 19, 2026', x: 68 + w1 + 12, y: 28, h: 40, tone: 'vermilion', size: 18 });
          newsLabel(ctx, {
            text: t >= shutdownCue ? 'EIM-1 instances shut down' : 'Game taken offline',
            statusTag: 'HALTED',
            tone: 'vermilion',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, killedCue, 0.28),
          });
        };
        if (t < killedCue) drawLedger(c);
        else if (t < killedCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, killedCue, killedCue + 0.24), drawLedger, drawKill, 1);
        else drawKill(c);
      },
    },
    {
      // 10. CLOSE — OPEN KINETIC (every spoken word carried directly by kinetic typography)
      id: 'close',
      at: 53.85,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        if (t < inventCue - 0.25) {
          const p1 = SNAP_EASE(seg(t, 53.95, 54.30));
          const p2 = SNAP_EASE(seg(t, withoutCue - 0.12, withoutCue + 0.25));
          fitText(c, 'Give agents autonomy', 72, 260 + (1 - p1) * 24, 936, `800 78px ${FONT.display}`, PAL.ink);
          if (p2 > 0) {
            fitText(c, 'without hard guardrails,', 72, 356 + (1 - p2) * 26, 936, `750 70px ${FONT.display}`, PAL.inkSoft);
            fill(c, 72, 384, 620 * p2, 6, PAL.vermilion);
          }
        } else {
          kineticVerdictSplit(c, t, {
            x: 72,
            y: 252,
            w: 936,
            lead: 'and they’ll invent',
            body: 'their own job.',
            highlight: 'job.',
            cueRule: inventCue - 0.05,
            cueBody: inventCue + 0.05,
            tone: 'vermilion',
          });
        }
      },
    },
  ];

  return {
    shots: scenes.map(({ draw, ...s }) => ({
      ...s,
      draw(c, lt, d, t, cam) {
        wideCamera(c, cam, () => draw(c, t));
      },
    })),
    cues: [
      { t: 0.06, type: 'card_deal', gain: 0.72 },
      { t: insteadCue, type: 'wipe_clean', gain: 0.78 },
      { t: weddingCue - 0.15, type: 'hit_verdict', gain: 0.92 },
      { t: seriouslyCue - 0.1, type: 'thump_editorial', gain: 0.78 },
      { t: 8.65, type: 'shutter_snap', gain: 0.76 },
      { t: sonnetCue - 0.1, type: 'scan_sweep', gain: 0.72 },
      { t: exchangedCue, type: 'wipe_clean', gain: 0.78 },
      { t: msg15kCue, type: 'data_ping', gain: 0.76 },
      { t: duetCue, type: 'glass_chime', gain: 0.72 },
      { t: proposedCue, type: 'slam_stamp', gain: 0.80 },
      { t: lakeCue - 0.2, type: 'whoosh_low', gain: 0.74 },
      { t: logCue, type: 'terminal_lock', gain: 0.68 },
      { t: paramsCue, type: 'sub_drop', gain: 0.86 },
      { t: daughterCue - 0.15, type: 'bell_soft', gain: 0.70 },
      { t: 42.35, type: 'hit_verdict', gain: 0.92 },
      { t: unauthCue, type: 'glitch_micro', gain: 0.72 },
      { t: postponedCue, type: 'strike_slash', gain: 0.72 },
      { t: killedCue, type: 'switch_toggle', gain: 0.85 },
      { t: shutdownCue, type: 'sub_drop', gain: 0.88 },
      { t: inventCue, type: 'boom_soft', gain: 0.90 },
      { t: 57.95, type: 'resolve_tone', gain: 0.68 },
    ],
    qualityCues: [
      ['brief', 0.15, 68, 778, 944, 256],
      ['game_pavilion', Math.max(insteadCue + 0.05, builtCue - 0.12) + 0.24, 68, 682, 560, 42],
      ['game_vows', Math.max(Math.max(insteadCue + 0.05, builtCue - 0.12) + 0.65, weddingCue - 0.42) + 0.24, 68, 682, 560, 42],
      ['no_seriously', seriouslyCue, 72, 850, 916, 140],
      ['report_card', sonnetCue, 68, 774, 944, 322],
      ['workflow_trace', 14.0, 68, 784, 944, 210],
      ['msg_counter', msg15kCue, 68, 784, 944, 280],
      ['duet_wave', duetCue, 68, 808, 944, 210],
      ['proposed_stamp', proposedCue + 0.05, 68, 1038, 944, 86],
      ['heart_lake_guests', Math.max(lakeCue + 0.5, employeesCue - 0.12) + 0.24, 68, 682, 560, 42],
      ['daughter_num', paramsCue, 68, 780, 944, 200],
      ['daughter_label', daughterCue - 0.1, 68, 1024, 944, 86],
      ['not_funny', 42.75, 72, 850, 936, 190],
      ['catch_ledger', unauthCue, 68, 778, 944, 270],
      ['killswitch', killedCue + 0.28, 68, 1024, 944, 86],
      ['close_invent', inventCue + 0.1, 72, 850, 936, 190],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.48, bounds })),
  };
}, { screenshots: true });
