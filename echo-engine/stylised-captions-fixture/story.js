import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

bootEngine(({ stage, theme: { PAL }, timing: { wordCue } }) => {
  const ctx = stage.overlayCtx;
  const silenceCue = wordCue('silence', 0);
  const endCue = wordCue('ending', 0);

  const leadBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S01_Lead',
    field: 'ink',
    layout: 'single-hero',
    align: 'left',
    bounds: { x: 140, y: 180, w: 1640, h: 720 },
    shotStart: 0,
    shotEnd: 1.88,
    lines: [
      {
        id: 'l-silence',
        line: 0,
        text: 'Forty-seven minutes of silence.',
        fontSize: 96,
        fontWeight: 900,
        phrases: [
          { id: 'p-47m', text: 'Forty-seven minutes', entry: 'cut', cue: { at: 0 } },
          { id: 'p-of-sil', text: 'of silence.', entry: 'mask', cue: { line: 0, phrase: 'of', occurrence: 1, edge: 's' } },
        ],
        emphasis: [
          {
            id: 'e-silence',
            target: 'silence.',
            color: 'signal',
            effect: {
              id: 'fx-silence-underline',
              type: 'hard-underline',
              cue: { line: 0, phrase: 'silence', occurrence: 1, edge: 's' },
              frames: 4,
            },
          },
        ],
      },
    ],
  });

  const trialBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S02_TrialStack',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 112, y: 170, w: 1696, h: 740 },
    shotStart: 1.88,
    shotEnd: 3.118,
    lines: [
      {
        id: 'l-wrote',
        line: 0,
        text: 'You already wrote',
        fontSize: 68,
        fontWeight: 800,
        cue: { at: 1.88 },
      },
      {
        id: 'l-ending',
        line: 0,
        text: 'the ending.',
        fontSize: 92,
        fontWeight: 900,
        cue: { at: 1.88 },
        emphasis: [
          {
            id: 'e-ending',
            target: 'ending.',
            scale: 1.42,
            color: 'signal',
            effect: {
              id: 'fx-ending-strike',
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

  return {
    shots: [
      {
        id: 'S01_Lead',
        at: 0,
        end: 1.88,
        bg: PAL.ink,
        layout: 'editorial',
        cam: { to: { zoom: 1.04 } },
        captionOwner: 'motion',
        motionText: leadBeat.motionText,
        draw({ stage: st, t }) {
          leadBeat.draw(st.overlayCtx, t);
        },
      },
      {
        id: 'S02_TrialStack',
        at: 1.88,
        end: 3.118,
        bg: PAL.ink,
        layout: 'asymmetric',
        cam: { from: { x: 0 }, to: { x: 24 } },
        captionOwner: 'motion',
        motionText: trialBeat.motionText,
        draw({ stage: st, t }) {
          trialBeat.draw(st.overlayCtx, t);
        },
      },
    ],
    cues: [
      { t: silenceCue, type: 'thump', gain: 0.25 },
      { t: endCue, type: 'slam', gain: 0.34 },
    ],
    qualityCues: [
      trialBeat.qualityCue('trial-ending-strike', 'e-ending', { byOffset: 0.34 }),
    ],
  };
});
