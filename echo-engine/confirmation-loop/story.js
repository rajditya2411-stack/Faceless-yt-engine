import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

bootEngine(({ theme: { PAL }, timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const clock = LIB.createClockProp();
  const phone = LIB.createPhoneProp({ message: 'Hey, free later?', evidenceId: 'LOG-02' });
  const field = { x: 96, y: 142, w: 1728, h: 740 };
  const log = { x: 155, y: 286, w: 940, h: 370 };
  const filter = { x: 740, y: 150, w: 1084, h: 270 };
  const weight = { x: 740, y: 500, w: 1084, h: 320 };
  const stack = { x: 120, y: 192, w: 508, h: 618 };
  const verdict = { x: 974, y: 572, w: 850, h: 288 };
  const end = wordCue('ending', 0);
  const delivered = wordCue('delivered', 1);
  const confirmation = wordCue('Confirmation', 2);
  const filtering = wordCue('filters', 3);
  const amplify = wordCue('amplifies', 3);
  const swap = wordCue('swaps', 4);
  const cold = wordCue('cold', 4);
  const panic = wordCue('panic', 4);
  const first = wordCue('You', 5, { occurrence: 1 });
  const second = wordCue('You', 5, { occurrence: 2 });
  const exit = wordCue('exit', 5);
  const warmReplies = ['Good morning text', 'Friday plans set', 'Long voice note'];
  const rows = [
    ...warmReplies.map(text => ({ label: 'WARM REPLY', text, filtered: true })),
    { label: 'DELAYED MESSAGE', text: 'No reply in 47m' },
  ];
  const cue = (t, at, duration) => (t - at) / duration;
  const read = (id, at, by, area) => ({ id, at, by, bounds: stageRectToOutput(area.x, area.y, area.w, area.h) });
  const settle = { to: { zoom: 1.045 } };

  return {
    shots: [
      {
        id: 'S01_Hook', at: 0, layout: 'editorial', cam: settle, captionOwner: 'motion',
        motionText: 'Forty-seven minutes of silence. You already wrote the ending.',
        draw({ stage: { overlayCtx: ctx }, t, lt, dur }) {
          LIB.drawEditorialChrome(ctx, { leftTag: 'CONFIRMATION LOOP', rightTag: '47M' });
          LIB.editorialField(ctx, { x: 1260, y: 230, w: 530, h: 540 });
          clock(ctx, { x: 1335, y: 296, w: 380, h: 380 }, { minutes: 47 * LIB.clamp01(lt / (dur * 0.72)) });
          LIB.brutalTypographicHook(ctx, {
            lead: '47 minutes of silence.', body: 'You already wrote the ending.', emphasisWord: 'ending.', t, emphasisAt: end,
          });
        },
      },
      {
        id: 'S02_Bridge', at: L(1), layout: 'split', bg: PAL.paper, cam: { to: { x: -28 } },
        draw({ stage: { overlayCtx: ctx }, t }) {
          LIB.drawEditorialChrome(ctx, { leftTag: 'DELIVERY RECORD', rightTag: 'LOG-02', light: true });
          LIB.editorialField(ctx, field, { light: true });
          phone(ctx, { x: 1320, y: 187, w: 387, h: 630 });
          LIB.evidencePlate(ctx, log, {
            label: 'MESSAGE STATUS', text: 'No reply yet', note: 'Delivery is the only confirmed event.', active: true, size: 88,
          });
          LIB.drawSignalRoute(ctx, [[1320, 452], [1200, 452], [1200, 475], [1095, 475]], cue(t, delivered - 0.28, 0.28),
            { color: PAL.burnt, guide: PAL.ruleLight });
          LIB.widgetEntrance(ctx, { x: 155, y: 683, w: 690, h: 137 }, cue(t, delivered, 0.24),
            (c, rect) => LIB.evidencePlate(c, rect, {
              label: 'CONFIRMED', text: 'Delivered at 2:14 PM', light: false, size: 47,
            }), { axis: 'x' });
        },
      },
      {
        id: 'S03_Reveal', at: L(2), layout: 'centered-card', captionOwner: 'motion',
        motionText: "It's called Confirmation Loop.",
        draw({ stage: { overlayCtx: ctx }, t }) {
          LIB.phenomenonReveal(ctx, { leadIn: "It’s called…", title: 'CONFIRMATION LOOP.', t, at: confirmation });
        },
      },
      {
        id: 'S04_FilterAndWeight', at: L(3), layout: 'network',
        draw({ stage: { overlayCtx: ctx }, t }) {
          LIB.drawEditorialChrome(ctx, { leftTag: 'SELECTIVE RECALL', rightTag: 'INPUT → ATTENTION' });
          LIB.editorialField(ctx, { x: 96, y: 142, w: 566, h: 710 });
          LIB.evidenceStack(ctx, stack, { rows, progress: cue(t, filtering + 0.45, 1.4), selected: t >= amplify ? 3 : -1 });
          const arrived = LIB.drawSignalRoute(ctx, [[628, 735], [697, 735], [697, 284], [740, 284]], cue(t, amplify, 0.30));
          LIB.recallFilter(ctx, filter, {
            filtered: warmReplies, weightLabel: arrived ? 'DOMINANT CUE' : 'WAITING TO BE WEIGHTED',
          }, LIB.clamp01(cue(t, filtering, 0.65)));
          const weighted = LIB.drawSignalRoute(ctx, [[1420, 420], [1420, 460], [1282, 460], [1282, 500]],
            cue(t, amplify + 0.30, 0.40));
          LIB.attentionWeighting(ctx, weight, {
            title: weighted ? 'ATTENTION // DELAY DOMINATES' : 'ATTENTION ALLOCATION',
            qualitativeOnly: true,
            rows: [
              { label: '3 Warm Replies', pct: 18, active: false },
              { label: '1 Delayed Message', pct: 88, active: arrived },
            ],
          }, LIB.cueProgress(t, amplify + 0.30, 0.52));
        },
      },
      {
        id: 'S05_ToneAndVerdict', at: L(4), layout: 'asymmetric',
        transition: { type: 'push', axis: 'x', direction: 1, duration: 0.18 },
        draw({ stage: { overlayCtx: ctx }, t }) {
          LIB.drawEditorialChrome(ctx, { leftTag: 'ELAPSED TIME', rightTag: 'SAME DELIVERY RECORD' });
          LIB.editorialField(ctx, field);
          const steps = [
            { label: 'T+00 · DELIVERED', text: 'Probably busy' },
            { label: 'WAITING · NO REPLY', text: 'Still no reply' },
            { label: 'T+47 · NO NEW MESSAGE', text: t >= cold ? 'They’ve gone cold' : 'Same delivery record' },
          ];
          LIB.evidenceStack(ctx, { x: 135, y: 185, w: 635, h: 668 }, {
            rows: steps, selected: t >= cold ? 2 : t >= swap ? 1 : 0,
          });
          const tone = { x: 974, y: 186, w: 805, h: 293 };
          LIB.evidencePlate(ctx, tone, {
            label: 'INTERPRETATION', text: 'BUSY', note: 'Same fact · no new message', active: true, size: 110,
          });
          const moved = LIB.drawSignalRoute(ctx, [[770, 525], [870, 525], [870, 332], [974, 332]], cue(t, swap, cold - swap));
          LIB.widgetEntrance(ctx, tone, cue(t, cold, 0.24), (c, rect) => LIB.evidencePlate(c, rect, {
            label: 'INTERPRETATION', text: 'COLD', note: 'Same fact · new label', light: false, active: moved, size: 110,
          }), { axis: 'x' });
          const arrived = LIB.drawSignalRoute(ctx, [[1400, 479], [1400, 526], [1470, 526], [1470, 572]], cue(t, cold + 0.25, panic - cold - 0.25));
          LIB.binarySplitVerdict(ctx, verdict, { title: 'REACTION', leftLabel: 'PATIENCE', rightLabel: 'PANIC', pending: !arrived },
            arrived ? LIB.clamp01(cue(t, panic, 0.20)) : 0);
        },
      },
      {
        id: 'S06_MirrorPayoff', at: L(5), layout: 'mirror', cam: settle, captionOwner: 'motion',
        motionText: "So here's the mirror. You weren't reading their silence. You were rehearsing your own exit.",
        draw({ stage: { overlayCtx: ctx }, t }) {
          LIB.drawEditorialChrome(ctx, { leftTag: 'CONFIRMATION LOOP', rightTag: 'MIRROR' });
          LIB.editorialField(ctx, field);
          LIB.editorialPayoff(ctx, {
            rect: { x: 170, y: 205, w: 1580, h: 620 }, t, lead: 'So here’s the mirror.',
            first: { text: "You weren't reading their silence.", at: first },
            final: { text: 'You were rehearsing your own exit.', at: second }, accent: 'exit.', accentAt: exit,
          });
        },
      },
    ],
    cues: [
      { t: end, type: 'slam', gain: 0.34 },
      { t: delivered, type: 'bell', gain: 0.23 },
      { t: confirmation, type: 'slam', gain: 0.32 },
      { t: amplify + 0.30, type: 'bell', gain: 0.24 },
      { t: cold, type: 'whoosh', gain: 0.25 },
      { t: panic, type: 'slam', gain: 0.33 },
      { t: exit, type: 'thump', gain: 0.32 },
    ],
    qualityCues: [
      read('bridge-log', delivered, delivered + 0.44, { x: 120, y: 665, w: 760, h: 176 }),
      read('weight-route', amplify + 0.30, amplify + 0.92, weight),
      read('panic-verdict', panic, panic + 0.40, verdict),
    ],
  };
});
