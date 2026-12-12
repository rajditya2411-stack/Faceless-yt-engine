import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

bootEngine(({ stage, theme: { PAL }, timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const ctx = stage.overlayCtx;
  const pricelessCue = wordCue('priceless', 0);
  const sixtyThreeCue = wordCue('sixty-three', 1);
  const ikeaCue = wordCue('IKEA', 2);
  const foldsCue = wordCue('folds', 3);
  const fiveCue = wordCue('five', 3);
  const crumpledCue = wordCue('crumpled', 3);
  const unfinishedCue = wordCue('unfinished', 4);
  const zeroCue = wordCue('zero', 4);
  const sweatCue = wordCue('sweat', 5);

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
        text: 'You built a crooked shelf.',
        fontSize: 60,
        fontWeight: 800,
        cue: { at: 0 },
        gapAfter: 32,
      },
      {
        id: 'hook-body-1',
        line: 0,
        text: 'Now you think',
        fontSize: 78,
        fontWeight: 800,
        cue: { line: 0, phrase: 'Now', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 16,
      },
      {
        id: 'hook-body-2',
        line: 0,
        text: "it's priceless.",
        fontSize: 96,
        fontWeight: 900,
        cue: { line: 0, phrase: 'Now', occurrence: 1, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'hook-priceless',
            target: 'priceless.',
            scale: 1.48,
            color: 'signal',
            effect: {
              id: 'fx-hook-strike',
              type: 'word-strike',
              cue: { line: 0, phrase: 'priceless', occurrence: 1, edge: 's' },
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
    bounds: { x: 140, y: 180, w: 1640, h: 720 },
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
        text: 'the IKEA Effect.',
        fontSize: 114,
        fontWeight: 900,
        entry: 'mask',
        cue: { line: 2, phrase: 'the', occurrence: 1, edge: 's' },
        emphasis: [
          {
            id: 'rev-name',
            target: 'IKEA Effect.',
            color: 'signal',
            effect: {
              id: 'fx-rev-snap',
              type: 'scale-snap',
              cue: { line: 2, phrase: 'IKEA', occurrence: 1, edge: 's' },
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
    shotEnd: 22.189,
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
        text: "You aren't defending the thing.",
        fontSize: 76,
        fontWeight: 900,
        indentX: 0,
        cue: { line: 5, phrase: 'You', occurrence: 1, edge: 's' },
        entry: 'cut',
        gapAfter: 26,
      },
      {
        id: 'mir-t2',
        line: 5,
        text: "You're defending your sweat.",
        fontSize: 88,
        fontWeight: 900,
        indentX: 64,
        cue: { line: 5, phrase: "You're", occurrence: 1, edge: 's' },
        entry: 'cut',
        emphasis: [
          {
            id: 'mir-sweat',
            target: 'sweat.',
            scale: 1.28,
            color: 'signal',
            effect: {
              id: 'fx-mir-inversion',
              type: 'paper-inversion',
              cue: { line: 5, phrase: 'sweat', occurrence: 1, edge: 's' },
              variant: 'ink-ivory',
            },
          },
        ],
      },
    ],
  });

  const controlBoxRect = { x: 140, y: 142, w: 790, h: 356 };
  const builderBoxRect = { x: 970, y: 142, w: 810, h: 356 };
  const boxBaselineRect = { x: 140, y: 524, w: 1640, h: 312 };
  const origamiStageRect = { x: 140, y: 148, w: 1640, h: 688 };
  const boundaryStageRect = { x: 140, y: 148, w: 1640, h: 688 };

  const cue = (t, at, duration) => (t - at) / duration;
  const read = (id, at, by, area) => ({ id, at, by, bounds: stageRectToOutput(area.x, area.y, area.w, area.h) });

  return {
    shots: [
      {
        id: 'S01_Hook',
        at: 0,
        layout: 'editorial',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: hookBeat.motionText,
        note: 'intentional_callback: ECHO Ink & Signal typographic hook',
        draw({ stage: { overlayCtx: c }, t }) {
          hookBeat.draw(c, t);
        },
      },
      {
        id: 'S02_BoxStudy',
        at: L(1),
        layout: 'split',
        bg: PAL.paper,
        cam: { to: { x: -24, zoom: 1.03 } },
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EXPERIMENT 01 // STORAGE BOX', rightTag: 'NORTON, MOCHON & ARIELY (2012)', light: true });
          LIB.assemblyWorkbench(c, controlBoxRect, {
            light: true,
            title: 'CONTROL // PRE-ASSEMBLED',
            artifactId: 'BOX-01',
            statusLabel: 'HANDED FINISHED · ZERO EFFORT',
          }, 1);
          LIB.assemblyWorkbench(c, builderBoxRect, {
            light: true,
            title: 'BUILDER // FLAT-PACK KIT',
            artifactId: 'BOX-01',
          }, LIB.clamp01(cue(t, L(1) + 0.35, Math.max(0.6, sixtyThreeCue - L(1) - 0.35))));
          LIB.pairedValuationCompare(c, boxBaselineRect, {
            light: true,
            title: 'WILLINGNESS TO PAY // COMMON BASELINE',
            left: { label: 'CONTROL GROUP', value: '$0.48', note: 'Pre-assembled storage box' },
            right: { label: 'BUILDER GROUP', value: '$0.78 (+63%)', pendingValue: 'MEASURING BID...', note: 'Identical box, self-assembled' },
          }, LIB.clamp01(cue(t, sixtyThreeCue - 0.15, 0.55)));
        },
      },
      {
        id: 'S03_Reveal',
        at: L(2),
        layout: 'centered-card',
        captionOwner: 'motion',
        motionText: revealBeat.motionText,
        note: 'intentional_callback: ECHO mechanism reveal card',
        draw({ stage: { overlayCtx: c }, t }) {
          revealBeat.draw(c, t);
        },
      },
      {
        id: 'S04_OrigamiBias',
        at: L(3),
        layout: 'close-up',
        cam: { to: { zoom: 1.045 } },
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'EXPERIMENT 02 // ORIGAMI SPECIMEN', rightTag: 'SAME OBJECT · TWO LENSES' });
          const foldPhase = LIB.clamp01(cue(t, foldsCue, Math.max(0.35, fiveCue - foldsCue))) * 0.55;
          const viewPhase = LIB.clamp01(cue(t, fiveCue, Math.max(0.45, crumpledCue - fiveCue + 0.25))) * 0.45;
          LIB.origamiFoldSpecimen(c, origamiStageRect, {
            artifactId: 'PAPER-01',
            builderTitle: 'BUILDER LENS',
            builderValue: '5x VALUE',
            builderNote: 'My hands folded it',
            outsiderTitle: 'OUTSIDER LENS',
            outsiderValue: '1x (CRUMPLED)',
            outsiderNote: 'Crumpled amateur paper',
          }, foldPhase + viewPhase);
        },
      },
      {
        id: 'S05_Boundary',
        at: L(4),
        layout: 'establishing',
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'BOUNDARY CONDITION', rightTag: 'COMPLETED VS INTERRUPTED' });
          const jointP = LIB.clamp01(cue(t, L(4) + 0.15, Math.max(0.4, unfinishedCue - L(4) + 0.35)));
          const outP = LIB.clamp01(cue(t, zeroCue - 0.15, 0.35));
          LIB.missingJointCutaway(c, boundaryStageRect, {
            title: 'COMMON-BASELINE JOINT TEST // LAST STEP',
            leftLabel: 'BUILD A // COMPLETED',
            leftOutcome: '+63% PREMIUM',
            rightLabel: 'BUILD B // INTERRUPTED',
            rightOutcome: '0% PREMIUM',
          }, jointP, outP);
        },
      },
      {
        id: 'S06_MirrorPayoff',
        at: L(5),
        layout: 'mirror',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: mirrorBeat.motionText,
        note: 'intentional_callback: ECHO Mirror payoff inversion',
        draw({ stage: { overlayCtx: c }, t }) {
          mirrorBeat.draw(c, t);
        },
      },
    ],
    cues: [
      { t: pricelessCue, type: 'slam', gain: 0.34 },
      { t: sixtyThreeCue, type: 'bell', gain: 0.25 },
      { t: ikeaCue, type: 'slam', gain: 0.32 },
      { t: fiveCue, type: 'bell', gain: 0.24 },
      { t: unfinishedCue, type: 'whoosh', gain: 0.25 },
      { t: zeroCue, type: 'slam', gain: 0.33 },
      { t: sweatCue, type: 'thump', gain: 0.32 },
    ],
    qualityCues: [
      hookBeat.qualityCue('hook-priceless-strike', 'hook-priceless', { byOffset: 0.34 }),
      read('box-premium', sixtyThreeCue - 0.10, sixtyThreeCue + 0.55, boxBaselineRect),
      revealBeat.qualityCue('reveal-ikea-snap', 'rev-name', { byOffset: 0.32 }),
      read('origami-viewpoint', fiveCue, crumpledCue + 0.35, origamiStageRect),
      read('boundary-zero', zeroCue - 0.15, zeroCue + 0.35, boundaryStageRect),
      mirrorBeat.qualityCue('mirror-sweat-flip', 'mir-sweat', { byOffset: 0.34 }),
    ],
  };
});
