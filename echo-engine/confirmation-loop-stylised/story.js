import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

bootEngine(({ stage, theme: { PAL }, timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const ctx = stage.overlayCtx;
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

  // Stylised typographic beats (opt-in motion-owned shots)
  const hookBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S01_Hook',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 140, y: 160, w: 1640, h: 760 },
    shotStart: 0,
    shotEnd: L(1),
    lines: [
      {
        id: 'hook-lead',
        line: 0,
        text: 'Forty-seven minutes of silence.',
        fontSize: 60,
        fontWeight: 800,
        cue: { at: 0 },
        gapAfter: 34,
      },
      {
        id: 'hook-body-1',
        line: 0,
        text: 'You already wrote',
        fontSize: 78,
        fontWeight: 800,
        cue: { line: 0, phrase: 'You', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 16,
      },
      {
        id: 'hook-body-2',
        line: 0,
        text: 'the ending.',
        fontSize: 96,
        fontWeight: 900,
        cue: { line: 0, phrase: 'You', occurrence: 1, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'hook-ending',
            target: 'ending.',
            scale: 1.52,
            color: 'signal',
            effect: {
              id: 'fx-hook-strike',
              type: 'word-strike',
              cue: { line: 0, phrase: 'ending', occurrence: 1, edge: 's' },
              frames: 4,
              variant: 'signal-dark',
            },
          },
        ],
      },
    ],
  });

  const revealBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S03_Reveal',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 120, y: 180, w: 1680, h: 720 },
    shotStart: L(2),
    shotEnd: L(3),
    lines: [
      {
        id: 'rev-lead',
        line: 2,
        text: "It's called",
        fontSize: 60,
        fontWeight: 800,
        cue: { at: L(2) },
        gapAfter: 20,
      },
      {
        id: 'rev-title',
        line: 2,
        text: 'Confirmation Loop.',
        fontSize: 122,
        fontWeight: 900,
        entry: 'mask',
        cue: { line: 2, phrase: 'Confirmation', occurrence: 1, edge: 's' },
        emphasis: [
          {
            id: 'rev-name',
            target: 'Confirmation Loop.',
            color: 'signal',
            effect: {
              id: 'fx-rev-snap',
              type: 'scale-snap',
              cue: { line: 2, phrase: 'Confirmation', occurrence: 1, edge: 's' },
              frames: 5,
              snapScale: 1.07,
            },
          },
        ],
      },
    ],
  });

  const mirrorBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S06_MirrorPayoff',
    field: 'ink',
    layout: 'staggered-two-thought',
    align: 'left',
    bounds: { x: 140, y: 150, w: 1640, h: 780 },
    shotStart: L(5),
    shotEnd: 22.076,
    lines: [
      {
        id: 'mir-lead',
        line: 5,
        text: "So here's the mirror.",
        fontSize: 54,
        fontWeight: 800,
        cue: { at: L(5) },
        subdueOnReply: true,
        gapAfter: 28,
      },
      {
        id: 'mir-t1',
        line: 5,
        text: "You weren't reading their silence.",
        fontSize: 78,
        fontWeight: 900,
        indentX: 0,
        cue: { line: 5, phrase: 'You', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 26,
      },
      {
        id: 'mir-t2',
        line: 5,
        text: 'You were rehearsing your own exit.',
        fontSize: 88,
        fontWeight: 900,
        indentX: 64,
        cue: { line: 5, phrase: 'You', occurrence: 2, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'mir-exit',
            target: 'exit.',
            scale: 1.28,
            color: 'signal',
            effect: {
              id: 'fx-mir-inversion',
              type: 'paper-inversion',
              cue: { line: 5, phrase: 'exit', occurrence: 1, edge: 's' },
              variant: 'ink-ivory',
            },
          },
        ],
      },
    ],
  });

  const warmReplies = ['Good morning text', 'Friday plans set', 'Long voice note'];
  const rows = [
    ...warmReplies.map((text) => ({ label: 'WARM REPLY', text, filtered: true })),
    { label: 'DELAYED MESSAGE', text: 'No reply in 47m' },
  ];
  const cue = (t, at, duration) => (t - at) / duration;
  const read = (id, at, by, area) => ({ id, at, by, bounds: stageRectToOutput(area.x, area.y, area.w, area.h) });
  const settle = { to: { zoom: 1.045 } };

  return {
    shots: [
      {
        id: 'S01_Hook',
        at: 0,
        layout: 'editorial',
        cam: settle,
        captionOwner: 'motion',
        motionText: hookBeat.motionText,
        draw({ stage: { overlayCtx: c }, t }) {
          hookBeat.draw(c, t);
        },
      },
      {
        id: 'S02_Bridge',
        at: L(1),
        layout: 'split',
        bg: PAL.paper,
        cam: { to: { x: -28 } },
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'DELIVERY RECORD', rightTag: 'LOG-02', light: true });
          LIB.editorialField(c, field, { light: true });
          phone(c, { x: 1320, y: 187, w: 387, h: 630 });
          LIB.evidencePlate(c, log, {
            label: 'MESSAGE STATUS', text: 'No reply yet', note: 'Delivery is the only confirmed event.', active: true, size: 88,
          });
          LIB.drawSignalRoute(c, [[1320, 452], [1200, 452], [1200, 475], [1095, 475]], cue(t, delivered - 0.28, 0.28),
            { color: PAL.burnt, guide: PAL.ruleLight });
          LIB.widgetEntrance(c, { x: 155, y: 683, w: 690, h: 137 }, cue(t, delivered, 0.24),
            (cc, rect) => LIB.evidencePlate(cc, rect, {
              label: 'CONFIRMED', text: 'Delivered at 2:14 PM', light: false, size: 47,
            }), { axis: 'x' });
        },
      },
      {
        id: 'S03_Reveal',
        at: L(2),
        layout: 'centered-card',
        captionOwner: 'motion',
        motionText: revealBeat.motionText,
        draw({ stage: { overlayCtx: c }, t }) {
          revealBeat.draw(c, t);
        },
      },
      {
        id: 'S04_FilterAndWeight',
        at: L(3),
        layout: 'network',
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'SELECTIVE RECALL', rightTag: 'INPUT → ATTENTION' });
          LIB.editorialField(c, { x: 96, y: 142, w: 566, h: 710 });
          LIB.evidenceStack(c, stack, { rows, progress: cue(t, filtering + 0.45, 1.4), selected: t >= amplify ? 3 : -1 });
          const arrived = LIB.drawSignalRoute(c, [[628, 735], [697, 735], [697, 284], [740, 284]], cue(t, amplify, 0.30));
          LIB.recallFilter(c, filter, {
            filtered: warmReplies, weightLabel: arrived ? 'DOMINANT CUE' : 'WAITING TO BE WEIGHTED',
          }, LIB.clamp01(cue(t, filtering, 0.65)));
          const weighted = LIB.drawSignalRoute(c, [[1420, 420], [1420, 460], [1282, 460], [1282, 500]],
            cue(t, amplify + 0.30, 0.40));
          LIB.attentionWeighting(c, weight, {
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
        id: 'S05_ToneAndVerdict',
        at: L(4),
        layout: 'asymmetric',
        transition: { type: 'push', axis: 'x', direction: 1, duration: 0.18 },
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'ELAPSED TIME', rightTag: 'SAME DELIVERY RECORD' });
          LIB.editorialField(c, field);
          const steps = [
            { label: 'T+00 · DELIVERED', text: 'Probably busy' },
            { label: 'WAITING · NO REPLY', text: 'Still no reply' },
            { label: 'T+47 · NO NEW MESSAGE', text: t >= cold ? 'They’ve gone cold' : 'Same delivery record' },
          ];
          LIB.evidenceStack(c, { x: 135, y: 185, w: 635, h: 668 }, {
            rows: steps, selected: t >= cold ? 2 : t >= swap ? 1 : 0,
          });
          const tone = { x: 974, y: 186, w: 805, h: 293 };
          LIB.evidencePlate(c, tone, {
            label: 'INTERPRETATION', text: 'BUSY', note: 'Same fact · no new message', active: true, size: 110,
          });
          const moved = LIB.drawSignalRoute(c, [[770, 525], [870, 525], [870, 332], [974, 332]], cue(t, swap, cold - swap));
          LIB.widgetEntrance(c, tone, cue(t, cold, 0.24), (cc, rect) => LIB.evidencePlate(cc, rect, {
            label: 'INTERPRETATION', text: 'COLD', note: 'Same fact · new label', light: false, active: moved, size: 110,
          }), { axis: 'x' });
          const arrived = LIB.drawSignalRoute(c, [[1400, 479], [1400, 526], [1470, 526], [1470, 572]], cue(t, cold + 0.25, panic - cold - 0.25));
          LIB.binarySplitVerdict(c, verdict, { title: 'REACTION', leftLabel: 'PATIENCE', rightLabel: 'PANIC', pending: !arrived },
            arrived ? LIB.clamp01(cue(t, panic, 0.20)) : 0);
        },
      },
      {
        id: 'S06_MirrorPayoff',
        at: L(5),
        layout: 'mirror',
        cam: settle,
        captionOwner: 'motion',
        motionText: mirrorBeat.motionText,
        draw({ stage: { overlayCtx: c }, t }) {
          mirrorBeat.draw(c, t);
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
      hookBeat.qualityCue('hook-ending-strike', 'hook-ending', { byOffset: 0.34 }),
      read('bridge-log', delivered, delivered + 0.44, { x: 120, y: 665, w: 760, h: 176 }),
      read('weight-route', amplify + 0.30, amplify + 0.92, weight),
      read('panic-verdict', panic, panic + 0.40, verdict),
      mirrorBeat.qualityCue('mirror-exit-flip', 'mir-exit', { byOffset: 0.34 }),
    ],
  };
});
