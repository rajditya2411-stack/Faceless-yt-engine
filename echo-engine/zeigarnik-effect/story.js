import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';
import {
  drawEditorialChrome,
  oneLineBridge,
  phenomenonReveal,
} from '../core/typography.js';
import { shutterWipe, cueProgress, drawSignalRoute } from '../core/motion.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - (1 - clamp(x)) ** 3;

function drawBox(c, x, y, w, h, fill, stroke = null, lw = 3) {
  c.save();
  if (fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.strokeRect(x, y, w, h);
  }
  c.restore();
}

function drawText(c, text, x, y, font, color, align = 'left') {
  c.save();
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y);
  c.restore();
}

function drawDraftCard(c, PAL, x, y, w, h, t, pulseAt) {
  const pulse = t >= pulseAt ? 0.5 + 0.5 * Math.sin((t - pulseAt) * 10) : 0;
  // Hard offset shadow
  drawBox(c, x + 12, y + 12, w, h, PAL.signal);
  drawBox(c, x, y, w, h, PAL.matte, PAL.paper, 3);
  drawBox(c, x, y, w, 58, PAL.paper);
  drawText(c, 'DRAFT // UNSENT', x + 24, y + 38, '700 22px "Spline Sans Mono", monospace', PAL.paperText);

  drawText(c, 'TO: ALEX', x + 28, y + 115, '600 24px "Spline Sans Mono", monospace', PAL.muted || '#9A9890');
  drawBox(c, x + 28, y + 142, w - 56, 200, '#141413', '#333330', 2);
  drawText(c, 'Hey, about', x + 48, y + 205, '600 36px Commissioner, sans-serif', PAL.paper);
  drawText(c, 'last night...', x + 48, y + 258, '600 36px Commissioner, sans-serif', PAL.paper);
  if (Math.floor(t * 2.5) % 2 === 0) {
    drawBox(c, x + 252, y + 226, 4, 38, PAL.signal);
  }

  // Unsent button
  const btnY = y + h - 98;
  drawBox(c, x + 28, btnY, w - 56, 66, pulse > 0.4 ? PAL.signal : '#2A2A27', PAL.signal, 3);
  drawText(c, 'UNSENT  [TAP TO SEND]', x + w / 2, btnY + 42, '700 22px "Spline Sans Mono", monospace', pulse > 0.4 ? PAL.ink : PAL.signal, 'center');
}

function drawWaiterTicket(c, PAL, x, y, w, h, paidP, wipedP) {
  drawBox(c, x + 10, y + 10, w, h, '#2E2E2B');
  drawBox(c, x, y, w, h, PAL.ivory, PAL.ink, 4);
  drawBox(c, x, y, w, 70, PAL.ink);
  drawText(c, 'BERLIN 1927 // CHECK #1927-B', x + 28, y + 44, '700 22px "Spline Sans Mono", monospace', PAL.paper);

  const items = [
    '2x  KAFFEE MELANGE',
    '1x  WIENER SCHNITZEL',
    '2x  APFELSTRUDEL',
    '1x  MINERALWASSER',
  ];
  items.forEach((item, idx) => {
    const iy = y + 140 + idx * 92;
    drawBox(c, x + 28, iy - 42, w - 56, 66, '#EAE6DC', '#C8C2B4', 2);
    if (wipedP < 0.5) {
      drawText(c, item, x + 48, iy, '700 30px "Spline Sans Mono", monospace', PAL.paperText);
    } else {
      drawText(c, '[ CLEARED FROM MEMORY ]', x + 48, iy, '700 24px "Spline Sans Mono", monospace', '#8A8579');
    }
    if (wipedP > 0.05 && wipedP < 0.95) {
      drawBox(c, x + 28, iy - 42, (w - 56) * wipedP, 66, PAL.paperText);
    }
  });

  // Footer status
  const fy = y + h - 96;
  const isPaid = paidP > 0.1;
  drawBox(c, x + 28, fy, w - 56, 64, isPaid ? PAL.burnt : PAL.signal, PAL.ink, 3);
  drawText(
    c,
    isPaid ? 'BILL PAID  //  TASK CLOSED' : 'UNPAID  //  HELD IN MEMORY',
    x + w / 2,
    fy + 41,
    '800 24px "Spline Sans Mono", monospace',
    PAL.paper,
    'center'
  );

  if (paidP > 0.1) {
    c.save();
    c.translate(x + w * 0.68, y + 250);
    c.rotate(-0.14);
    const s = 1.3 - 0.3 * ease(paidP);
    c.scale(s, s);
    drawBox(c, -135, -42, 270, 84, PAL.ivory, PAL.burnt, 6);
    drawText(c, 'PAID', 0, 22, '900 56px "Barlow Condensed", sans-serif', PAL.burnt, 'center');
    c.restore();
  }
}

bootEngine(({ stage, theme: { PAL }, timing: { L, Wd }, helpers: { stageRectToOutput } }) => {
  const sentCue = Wd('sent', 0);
  const textCue = Wd('text', 0);
  const zeigarnikCue = Wd('zeigarnik', 1);
  const unpaidCue = Wd('unpaid', 2);
  const paidCue = Wd('paid', 3);
  const forgotCue = Wd('forgot', 3);
  const twiceCue = Wd('twice', 4);
  const pinnedCue = Wd('pinned', 5);
  const tabCue = Wd('tab', 6);
  const endT = 34.06;

  const hookBeat = LIB.createStylisedCaptions(stage.overlayCtx, {
    id: 'S01_Hook',
    field: 'ink',
    layout: 'asymmetric-stack',
    shotStart: 0,
    shotEnd: L(1),
    lines: [
      { id: 'h0', line: 0, text: 'You forgot what you ate for lunch.', fontSize: 64, fontWeight: 800, cue: { at: 0 } },
      {
        id: 'h1',
        line: 0,
        text: 'But you still remember that one text you never sent.',
        fontSize: 68,
        fontWeight: 900,
        cue: { line: 0, phrase: 'But', occurrence: 1, edge: 's' },
        emphasis: [
          {
            id: 'hook-sent',
            target: 'sent.',
            scale: 1.32,
            color: 'signal',
            effect: {
              id: 'fx-strike',
              type: 'word-strike',
              cue: { line: 0, phrase: 'sent', occurrence: 1, edge: 's' },
              frames: 4,
              variant: 'signal-dark',
            },
          },
        ],
      },
    ],
  });

  const mirrorBeat = LIB.createStylisedCaptions(stage.overlayCtx, {
    id: 'S07_MirrorPayoff',
    field: 'ink',
    layout: 'staggered-two-thought',
    shotStart: L(6),
    shotEnd: endT,
    lines: [
      {
        id: 'm0',
        line: 6,
        text: "Your brain isn't overthinking.",
        fontSize: 76,
        cue: { line: 6, phrase: 'Your', occurrence: 1, edge: 's' },
      },
      {
        id: 'm1',
        line: 6,
        text: "It's just waiting for you to close the tab.",
        fontSize: 76,
        indentX: 64,
        cue: { line: 6, phrase: "It's", occurrence: 1, edge: 's' },
        emphasis: [
          {
            id: 'mir-tab',
            target: 'tab.',
            scale: 1.28,
            color: 'signal',
            effect: {
              id: 'fx-flip',
              type: 'paper-inversion',
              cue: { line: 6, phrase: 'tab', occurrence: 1, edge: 's' },
              variant: 'ink-ivory',
            },
          },
        ],
      },
    ],
  });

  const shots = [
    {
      id: 'S01_Hook',
      at: 0,
      bg: PAL.ink,
      layout: 'editorial',
      captionOwner: 'motion',
      motionText: hookBeat.motionText,
      cam: { to: { zoom: 1.045 } },
      draw({ stage: { overlayCtx: c }, t }) {
        hookBeat.draw(c, t);
        drawEditorialChrome(c, { leftTag: 'ECHO // 01 HOOK', rightTag: 'OPEN LOOP' });
        drawDraftCard(c, PAL, 1310, 210, 470, 560, t, textCue);
      },
    },
    {
      id: 'S02_Reveal',
      at: L(1),
      bg: PAL.paper,
      layout: 'split',
      captionOwner: 'ordinary',
      cam: { to: { x: 24 } },
      draw({ stage: { overlayCtx: c }, t }) {
        drawEditorialChrome(c, { leftTag: '02 // PHENOMENON', rightTag: '1927', light: true });
        const wipeP = cueProgress(t, zeigarnikCue, 0.24);
        shutterWipe(
          c,
          1920,
          1080,
          wipeP,
          (ctx) => oneLineBridge(ctx, { text: "That's not a memory flaw.", tag: '02 // DIAGNOSIS', light: true }),
          (ctx) => phenomenonReveal(ctx, { leadIn: "It's called…", title: 'THE ZEIGARNIK EFFECT.', t, at: zeigarnikCue }),
          PAL.burnt
        );
      },
    },
    {
      id: 'S03_CafeTicket',
      at: L(2),
      bg: PAL.ink,
      layout: 'split',
      captionOwner: 'ordinary',
      transition: { type: 'push', axis: 'x', direction: 1, duration: 0.22 },
      cam: { to: { zoom: 1.04 } },
      draw({ stage: { overlayCtx: c }, t }) {
        drawEditorialChrome(c, { leftTag: '03 // BERLIN CAFE', rightTag: 'UNPAID TAB' });
        drawWaiterTicket(c, PAL, 140, 175, 670, 650, 0, 0);

        const routeP = cueProgress(t, unpaidCue, 0.85);
        const arrived = drawSignalRoute(c, [[810, 480], [920, 480], [1020, 480]], routeP, {
          color: PAL.signal,
          width: 6,
        });

        // Right: Working Memory Buffer
        drawBox(c, 1020, 220, 740, 530, PAL.matte, arrived ? PAL.signal : PAL.paper, 4);
        drawText(c, 'WORKING MEMORY BUFFER', 1056, 280, '700 24px "Spline Sans Mono", monospace', PAL.signal);
        drawText(c, arrived ? '4 / 4 ACTIVE' : 'HOLDING...', 1056, 405, '900 108px "Barlow Condensed", sans-serif', PAL.paper);
        drawText(c, 'ZERO NOTES WRITTEN', 1056, 485, '600 32px Commissioner, sans-serif', '#CBD5E1');
        drawBox(c, 1056, 540, 668, 72, arrived ? PAL.signal : '#262624');
        drawText(
          c,
          arrived ? 'TENSION LOCKED // RECALL 100%' : 'WAITING FOR COMPLETION',
          1390,
          586,
          '700 24px "Spline Sans Mono", monospace',
          arrived ? PAL.ink : PAL.paper,
          'center'
        );
      },
    },
    {
      id: 'S04_BillPaid',
      at: L(3),
      bg: PAL.paper,
      layout: 'split',
      captionOwner: 'ordinary',
      transition: { type: 'shutter', axis: 'x', direction: 1, duration: 0.18 },
      cam: { to: { zoom: 1.04 } },
      draw({ stage: { overlayCtx: c }, t }) {
        drawEditorialChrome(c, { leftTag: '04 // RESOLUTION', rightTag: 'PAID', light: true });
        const paidP = cueProgress(t, paidCue, 0.25);
        const wipedP = cueProgress(t, forgotCue, 0.35);
        drawWaiterTicket(c, PAL, 140, 175, 670, 650, paidP, wipedP);

        drawBox(c, 960, 250, 800, 470, PAL.ivory, PAL.ink, 4);
        drawText(c, 'MEMORY STATUS', 1000, 310, '700 24px "Spline Sans Mono", monospace', PAL.burnt);
        drawText(
          c,
          wipedP > 0.4 ? '0 / 4 WIPED' : '1 / 4 CLOSING',
          1000,
          445,
          '900 112px "Barlow Condensed", sans-serif',
          wipedP > 0.4 ? PAL.burnt : PAL.paperText
        );
        drawText(
          c,
          wipedP > 0.4 ? 'Tension released. Order forgotten.' : 'Bill settles...',
          1000,
          535,
          '600 34px Commissioner, sans-serif',
          PAL.paperText
        );
      },
    },
    {
      id: 'S05_LabProof',
      at: L(4),
      bg: PAL.ink,
      layout: 'grid',
      captionOwner: 'ordinary',
      transition: { type: 'push', axis: 'y', direction: 1, duration: 0.20 },
      cam: { to: { zoom: 1.045 } },
      draw({ stage: { overlayCtx: c }, t }) {
        drawEditorialChrome(c, { leftTag: '05 // 1927 LAB STUDY', rightTag: '2X RECALL' });
        const pBar = ease(cueProgress(t, twiceCue, 0.55));

        drawText(c, 'RECALL RATE COMPARISON', 160, 235, '700 26px "Spline Sans Mono", monospace', PAL.signal);

        // Finished tasks bar (1x)
        drawText(c, 'FINISHED TASKS', 160, 330, '800 34px Commissioner, sans-serif', '#94A3B8');
        drawBox(c, 160, 355, 620, 96, '#262624', '#4A525A', 3);
        drawText(c, '1.0x BASELINE', 815, 418, '800 36px "Spline Sans Mono", monospace', '#94A3B8');

        // Unfinished tasks bar (2x)
        drawText(c, 'UNFINISHED TASKS', 160, 560, '800 34px Commissioner, sans-serif', PAL.paper);
        const uw = 620 + 620 * pBar;
        drawBox(c, 160, 585, uw, 112, PAL.signal, PAL.paper, 4);
        drawText(
          c,
          pBar > 0.35 ? 'UP TO 2.0x RECALL' : 'MEASURING...',
          160 + uw + 32,
          656,
          '900 44px "Barlow Condensed", sans-serif',
          PAL.signal
        );
      },
    },
    {
      id: 'S06_OpenLoop',
      at: L(5),
      bg: PAL.paper,
      layout: 'establishing',
      captionOwner: 'ordinary',
      transition: { type: 'shutter', axis: 'x', direction: -1, duration: 0.18 },
      cam: { to: { zoom: 1.04 } },
      draw({ stage: { overlayCtx: c }, t }) {
        drawEditorialChrome(c, { leftTag: '06 // WORKING MEMORY', rightTag: 'PINNED', light: true });
        const pPin = ease(cueProgress(t, pinnedCue, 0.45));
        const tabs = [
          { title: '01  LUNCH ORDER', status: 'CLOSED', active: false },
          { title: '02  PAID BILL', status: 'CLOSED', active: false },
          { title: '03  UNSENT TEXT  [OPEN LOOP]', status: 'PINNED', active: true },
        ];
        tabs.forEach((tb, idx) => {
          const ty = 220 + idx * 175;
          const fill = tb.active ? PAL.ink : '#E2DFD5';
          const textCol = tb.active ? PAL.paper : '#7A766D';
          if (tb.active) {
            drawBox(c, 192, ty + 10, 1520, 134, PAL.signal);
          }
          drawBox(c, 180, ty, 1520, 134, fill, PAL.ink, tb.active ? 4 : 2);
          drawText(c, tb.title, 230, ty + 80, '800 40px Commissioner, sans-serif', textCol);
          drawBox(c, 1420, ty + 32, 230, 70, tb.active ? PAL.signal : '#CFCBC0');
          drawText(
            c,
            tb.active && pPin > 0.3 ? 'PINNED' : tb.status,
            1535,
            ty + 78,
            '800 26px "Spline Sans Mono", monospace',
            tb.active ? PAL.ink : '#6E6A61',
            'center'
          );
        });
      },
    },
    {
      id: 'S07_MirrorPayoff',
      at: L(6),
      bg: PAL.ink,
      layout: 'mirror',
      captionOwner: 'motion',
      motionText: mirrorBeat.motionText,
      cam: { to: { zoom: 1.045 } },
      draw({ stage: { overlayCtx: c }, t }) {
        mirrorBeat.draw(c, t);
        drawEditorialChrome(c, { leftTag: 'ECHO // 07 MIRROR', rightTag: 'CLOSE THE TAB' });
      },
    },
  ];

  const cues = [
    { t: 0.08, type: 'thump', gain: 0.4 },
    { t: sentCue, type: 'click', gain: 0.5 },
    { t: zeigarnikCue, type: 'slam', gain: 0.6 },
    { t: unpaidCue, type: 'click', gain: 0.45 },
    { t: paidCue, type: 'stamp', gain: 0.55 },
    { t: forgotCue, type: 'whoosh', gain: 0.45 },
    { t: twiceCue, type: 'slam', gain: 0.55 },
    { t: pinnedCue, type: 'click', gain: 0.5 },
    { t: tabCue, type: 'thump', gain: 0.5 },
  ];

  const qualityCues = [
    { id: 'q_hook_strike', shot: 'S01_Hook', start: sentCue, settle: sentCue + 0.3, rect: stageRectToOutput({ x: 180, y: 200, w: 1050, h: 600 }) },
    { id: 'q_cafe_route', shot: 'S03_CafeTicket', start: unpaidCue, settle: unpaidCue + 0.9, rect: stageRectToOutput({ x: 1020, y: 220, w: 740, h: 530 }) },
    { id: 'q_bill_wipe', shot: 'S04_BillPaid', start: paidCue, settle: forgotCue + 0.4, rect: stageRectToOutput({ x: 140, y: 175, w: 670, h: 650 }) },
    { id: 'q_lab_2x', shot: 'S05_LabProof', start: twiceCue, settle: twiceCue + 0.6, rect: stageRectToOutput({ x: 160, y: 585, w: 1240, h: 112 }) },
    { id: 'q_tab_pin', shot: 'S06_OpenLoop', start: pinnedCue, settle: pinnedCue + 0.5, rect: stageRectToOutput({ x: 180, y: 570, w: 1520, h: 134 }) },
    { id: 'q_mirror_flip', shot: 'S07_MirrorPayoff', start: tabCue, settle: tabCue + 0.25, rect: stageRectToOutput({ x: 180, y: 200, w: 1560, h: 640 }) },
  ];

  return { shots, cues, qualityCues };
});
