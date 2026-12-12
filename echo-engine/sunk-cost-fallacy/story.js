import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

function fittedText(ctx, text, x, y, maxW, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.save();
  try {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (maxW > 0) ctx.fillText(String(text), x, y, maxW);
    else ctx.fillText(String(text), x, y);
  } finally {
    ctx.restore();
  }
}

function drawRisingCostCurve(ctx, rect, p, { PAL, FONT }) {
  LIB.drawOffsetPlate(ctx, rect.x, rect.y, rect.w, rect.h, PAL.matte, PAL.signal, PAL.burnt, 7);
  fittedText(ctx, 'MARGINAL COST OF STAYING', rect.x + 28, rect.y + 40, rect.w - 56, `500 18px ${FONT.mono}`, PAL.signal);

  const gx = rect.x + 48;
  const gy = rect.y + 84;
  const gw = rect.w - 96;
  const gh = rect.h - 148;

  // Grid lines
  ctx.strokeStyle = PAL.ruleDark;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const yy = gy + (gh * i) / 3;
    ctx.beginPath();
    ctx.moveTo(gx, yy);
    ctx.lineTo(gx + gw, yy);
    ctx.stroke();
  }

  // Animated exponential cost curve
  const steps = 40;
  const maxStep = Math.max(1, Math.floor(steps * p));
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = 0; i <= maxStep; i++) {
    const u = i / steps;
    const px = gx + u * gw;
    const py = gy + gh - Math.pow(u, 1.85) * (gh * 0.88);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Moving dot at curve head
  const headU = maxStep / steps;
  const hx = gx + headU * gw;
  const hy = gy + gh - Math.pow(headU, 1.85) * (gh * 0.88);
  ctx.fillStyle = PAL.ivory;
  ctx.beginPath();
  ctx.arc(hx, hy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 3;
  ctx.stroke();

  fittedText(ctx, 'YESTERDAY: FIXED', gx, gy + gh + 34, gw * 0.48, `500 16px ${FONT.mono}`, PAL.mutedDark);
  fittedText(ctx, 'TOMORROW: +COSTING MORE', gx + gw, gy + gh + 34, gw * 0.52, `700 16px ${FONT.mono}`, PAL.signal, 'right');
}

bootEngine(({ stage, theme: { PAL, FONT }, timing: { L, wordCue, words, dur } }) => {
  const ctx = stage.overlayCtx;
  const { clamp01 } = LIB;
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
  const cue = (t, at, span = 0.45) => clamp01((t - at) / Math.max(0.05, span));

  const overCue = wordCue('over', 0);
  const sixCue = wordCue('six', 0);
  const rescueCue = wordCue('rescue', 1);
  const spentCue = wordCue('spent', 1);
  const yearsCue = wordCue('three', 3);
  const tripsCue = wordCue('trips', 3);
  const compCue = wordCue('compromise', 3);
  const protectCue = wordCue('protect', 4);
  const costingCue = wordCue('costing', 4);

  const revealBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S03_Reveal',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'center',
    bounds: { x: 140, y: 200, w: 1640, h: 680 },
    shotStart: L(2),
    shotEnd: L(3),
    lines: [
      { id: 'r1', line: 2, text: "It's called", fontSize: 54, tone: 'muted', cue: { at: L(2) }, gapAfter: 20 },
      {
        id: 'r2',
        line: 2,
        text: 'the Sunk Cost Fallacy.',
        fontSize: 102,
        entry: 'scale-snap',
        cue: { line: 2, phrase: 'Sunk', occurrence: 1, edge: 's' },
        emphasis: [{ id: 'r2-sig', target: 'Sunk Cost Fallacy.', color: 'signal', scale: 1.06 }],
      },
    ],
  }, { words });

  const mirrorBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S08_MirrorPayoff',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 140, y: 180, w: 1640, h: 720 },
    shotStart: L(5),
    shotEnd: dur,
    lines: [
      { id: 'm1', line: 5, text: "So here's the mirror.", fontSize: 48, tone: 'muted', cue: { at: L(5) }, subdueOnReply: true, gapAfter: 24 },
      { id: 'm2', line: 5, text: "Time already spent isn't a deposit.", fontSize: 66, cue: { line: 5, phrase: 'Time', occurrence: 1, edge: 's' }, gapAfter: 22 },
      {
        id: 'm3',
        line: 5,
        text: "It's gone.",
        fontSize: 96,
        entry: 'scale-snap',
        cue: { line: 5, phrase: "It's", occurrence: 1, edge: 's' },
        emphasis: [{
          id: 'm3-gone',
          target: 'gone.',
          color: 'signal',
          scale: 1.18,
          effect: { id: 'fx-mir-inv', type: 'paper-inversion', variant: 'ink-ivory', cue: { line: 5, phrase: 'gone', occurrence: 1, edge: 's' } },
        }],
      },
    ],
  }, { words });

  return {
    shots: [
      {
        id: 'S01_Hook',
        at: 0,
        end: L(1),
        layout: 'editorial',
        cam: { to: { zoom: 1.05 } },
        widgets: ['splitFlapCounter'],
        motion: true,
        note: 'intentional_callback: ECHO Ink & Signal hook with splitFlapCounter',
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'COMMITMENT // CASE 01', rightTag: 'STAYING LATE' });
          const pOver = easeOutExpo(cue(t, Math.max(0.15, overCue - 0.15), 0.45));
          const pSix = easeOutExpo(cue(t, Math.max(0.4, sixCue - 0.35), 0.85));

          if (typeof ctx.recordEchoPanel === 'function') ctx.recordEchoPanel({ x: 110, y: 240, w: 860, h: 560 });
          LIB.drawOffsetPlate(c, 110, 240, 860, 560, PAL.matte, PAL.signal, PAL.burnt, 8);
          fittedText(c, 'INTERNAL STATUS', 150, 310, 780, `500 22px ${FONT.mono}`, PAL.signal);
          fittedText(c, pOver > 0.25 ? 'IT IS ALREADY' : 'ASSESSING...', 150, 440, 780, `900 84px ${FONT.display}`, PAL.ivory);
          fittedText(c, pOver > 0.25 ? 'OVER.' : '...', 150, 540, 780, `900 96px ${FONT.display}`, PAL.signal);
          // Animated horizontal progress pulse
          c.fillStyle = PAL.ink;
          c.fillRect(150, 620, 780, 14);
          c.fillStyle = PAL.signal;
          c.fillRect(150, 620, 780 * clamp01(t / L(1)), 14);
          fittedText(c, 'Decision reached. Exit delayed.', 150, 690, 780, `500 26px ${FONT.reading}`, PAL.mutedDark);

          const months = Math.max(1, Math.round(1 + 5 * pSix));
          LIB.splitFlapCounter(c, { x: 1030, y: 240, w: 780, h: 560 }, {
            label: 'EXTRA TIME STAYED',
            value: `+0${months} MO`,
            sub: pSix > 0.5 ? 'SIX MORE MONTHS PAID' : 'COUNTING...',
          }, pSix);
        },
      },
      {
        id: 'S02_RescueLoop',
        at: L(1),
        end: L(2),
        layout: 'split',
        transition: { type: 'push', axis: 'x', direction: 1, duration: 0.22 },
        cam: { to: { x: 26, zoom: 1.045 } },
        widgets: ['loopExit', 'elapsedTimeline'],
        motion: true,
        draw({ stage: { overlayCtx: c }, t }) {
          c.fillStyle = PAL.paper;
          c.fillRect(0, 0, 1920, 1080);
          LIB.drawEditorialChrome(c, { leftTag: 'MECHANISM // RESCUE MISSION', rightTag: 'SUNKEN COST', light: true });
          const pLoop = clamp01((t - L(1)) / Math.max(0.5, L(2) - L(1)));
          const pRescue = easeOutCubic(cue(t, rescueCue - 0.15, 0.8));
          const pSpent = easeOutExpo(cue(t, spentCue - 0.2, 0.7));

          LIB.loopExit(c, { x: 100, y: 220, w: 820, h: 620 }, {
            light: true,
            title: 'THE RESCUE LOOP',
            loopLabel: 'ONE MORE WEEK',
            exitLabel: pRescue > 0.5 ? 'EXIT BLOCKED BY PAST' : 'CHECKING...',
          }, Math.max(0.15, pLoop));

          LIB.elapsedTimeline(c, { x: 960, y: 220, w: 850, h: 620 }, {
            light: true,
            title: 'TIME ALREADY SPENT',
            rows: [
              { time: 'WEEK 01', text: 'HOPE: Worth the patience' },
              { time: 'WEEK 12', text: 'DOUBT: Too much invested' },
              { time: 'WEEK 24', text: pSpent > 0.5 ? 'RESCUE TRAP: Keep paying' : 'ACTIVE' },
            ],
          }, Math.max(0.15, pLoop));
        },
      },
      {
        id: 'S03_Reveal',
        at: L(2),
        end: L(3),
        layout: 'centered-card',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motion: true,
        motionText: revealBeat.motionText,
        note: 'intentional_callback: ECHO mechanism reveal typography',
        draw({ stage: { overlayCtx: c }, t }) {
          revealBeat.draw(c, t);
        },
      },
      {
        id: 'S04_LedgerScan',
        at: L(3),
        end: compCue,
        layout: 'grid',
        cam: { to: { y: -18, zoom: 1.045 } },
        widgets: ['auditTicket'],
        motion: true,
        draw({ stage: { overlayCtx: c }, t }) {
          c.fillStyle = PAL.paper;
          c.fillRect(0, 0, 1920, 1080);
          LIB.drawEditorialChrome(c, { leftTag: 'LEDGER // PAST INVESTMENT', rightTag: 'COUNTING', light: true });
          const pScan = clamp01((t - L(3)) / Math.max(0.5, compCue - L(3)));
          const pYears = easeOutExpo(cue(t, yearsCue - 0.1, 0.5));
          const pTrips = easeOutExpo(cue(t, tripsCue - 0.1, 0.5));

          LIB.auditTicket(c, { x: 140, y: 200, w: 1640, h: 640 }, {
            light: true,
            title: 'RELATIONSHIP LEDGER // ITEMIZED',
            items: [
              { label: 'YEARS INVESTED', value: pYears > 0.2 ? '3.0 YEARS' : 'SCANNING...' },
              { label: 'SHARED TRIPS', value: pTrips > 0.2 ? 'LOGGED' : 'SCANNING...' },
              { label: 'TOTAL SUNK', value: `${Math.round(100 * pScan)}% LOCKED` },
            ],
          }, Math.max(0.2, pScan));
        },
      },
      {
        id: 'S05_CompromiseStamp',
        at: compCue,
        end: L(4),
        layout: 'asymmetric',
        transition: { type: 'shutter', axis: 'y', direction: 1, duration: 0.18 },
        cam: { to: { zoom: 1.05 } },
        widgets: ['stampOverlay', 'redactionSweep'],
        motion: true,
        draw({ stage: { overlayCtx: c }, t }) {
          c.fillStyle = PAL.paper;
          c.fillRect(0, 0, 1920, 1080);
          LIB.drawEditorialChrome(c, { leftTag: 'LEDGER // VERDICT', rightTag: 'NON-REFUNDABLE', light: true });
          const pStamp = easeOutExpo(cue(t, compCue, 0.65));

          LIB.redactionSweep(c, { x: 100, y: 220, w: 860, h: 600 }, {
            light: true,
            title: 'COMPROMISES MADE',
            lines: ['EVERY CONCESSION', 'KEPT IT ALIVE', 'RECOVERABLE VALUE'],
          }, pStamp);

          LIB.stampOverlay(c, { x: 1020, y: 220, w: 780, h: 600 }, {
            line1: 'SUNK COST',
            line2: 'NON-REFUNDABLE',
          }, Math.max(0.25, pStamp));
        },
      },
      {
        id: 'S06_YesterdayLock',
        at: L(4),
        end: costingCue,
        layout: 'split',
        transition: { type: 'push', axis: 'x', direction: -1, duration: 0.18 },
        cam: { to: { x: -20, zoom: 1.045 } },
        widgets: ['decisionQuadrant'],
        motion: true,
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EXCHANGE // PROTECTING YESTERDAY', rightTag: '+1 MONTH' });
          const pProt = easeOutCubic(cue(t, protectCue - 0.15, 0.7));

          LIB.decisionQuadrant(c, { x: 140, y: 200, w: 1640, h: 640 }, {
            title: 'PAYING ONE MORE MONTH TO PROTECT YESTERDAY',
            topLeft: 'PAST: FIXED',
            topRight: 'FUTURE: RISING',
            bottomLeft: 'RETURN: ZERO',
            bottomRight: pProt > 0.35 ? 'PRICE: +1 MONTH' : 'LOCKING...',
          }, Math.max(0.2, pProt));
        },
      },
      {
        id: 'S07_TomorrowCost',
        at: costingCue,
        end: L(5),
        layout: 'network',
        transition: { type: 'shutter', axis: 'x', direction: 1, duration: 0.18 },
        cam: { to: { x: 18, zoom: 1.05 } },
        widgets: ['fractureNumber'],
        motion: true,
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'TRAJECTORY // TOMORROW', rightTag: 'COSTING MORE' });
          const pCost = easeOutExpo(cue(t, costingCue, 0.75));

          drawRisingCostCurve(c, { x: 100, y: 220, w: 940, h: 620 }, Math.max(0.15, pCost), { PAL, FONT });
          LIB.fractureNumber(c, { x: 1080, y: 220, w: 730, h: 620 }, {
            value: pCost > 0.35 ? 'COSTING MORE' : 'RISING...',
            label: 'TOMORROW BILL',
          }, Math.max(0.2, pCost));
        },
      },
      {
        id: 'S08_MirrorPayoff',
        at: L(5),
        end: dur,
        layout: 'mirror',
        cam: { to: { zoom: 1.035 } },
        captionOwner: 'motion',
        motion: true,
        motionText: mirrorBeat.motionText,
        note: 'intentional_callback: ECHO Mirror payoff inversion',
        draw({ stage: { overlayCtx: c }, t }) {
          mirrorBeat.draw(c, t);
        },
      },
    ],
    cues: [
      { t: 0.16, type: 'whoosh', gain: 0.45 },
      { t: sixCue, type: 'click', gain: 0.5 },
      { t: rescueCue, type: 'whoosh', gain: 0.5 },
      { t: compCue, type: 'stamp', gain: 0.55 },
      { t: protectCue, type: 'click', gain: 0.5 },
      { t: costingCue, type: 'thump', gain: 0.55 },
    ],
    qualityCues: [
      { id: 'six-months', at: sixCue, by: sixCue + 0.65, bounds: [540, 780, 420, 260] },
      { id: 'rescue-loop', at: rescueCue, by: rescueCue + 0.7, bounds: [60, 760, 460, 320] },
      { id: 'sunk-stamp', at: compCue, by: compCue + 0.5, bounds: [560, 780, 420, 300] },
      { id: 'costing-more', at: costingCue, by: costingCue + 0.5, bounds: [80, 780, 500, 300] },
    ],
  };
});
