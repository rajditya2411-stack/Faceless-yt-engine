import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

// Story-local pendulum assembled from a flat rule and a moving square.
function createLocalPendulumProp(ctx, x, y, t) {
  const swing = Math.sin(t * 3.2) * 0.42;
  const tipX = x + Math.sin(swing) * 400;
  const tipY = y + Math.cos(swing) * 400;
  LIB.drawRule(ctx, x, y, tipX, tipY, true, 8);
  ctx.fillStyle = LIB.PAL.signal;
  ctx.fillRect(tipX - 44, tipY - 44, 88, 88);
}

bootEngine(({ theme: { PAL }, timing: { L, Wd }, helpers: { stageRectToOutput } }) => {
  const phone = LIB.createPhoneProp();
  const brain = LIB.createBrainProp();
  const clock = LIB.createClockProp();
  const paper = LIB.createPaperKitProp();
  const stamp = LIB.createStampProp();
  const magnifier = LIB.createMagnifierProp();
  const beacon = LIB.createNotificationLightProp();
  const shots = [
    {
      id: 'S01_PhoneToInterpretation',
      at: 0,
      bg: PAL.ink,
      layout: 'split',
      cam: { to: { zoom: 1.045 } },
      draw({ stage: st, lt, dur, t }) {
        const p = LIB.clamp01(lt / dur);

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 01 PHONE → INTERPRETATION', rightTag: 'MSG-01' });
        phone(ctx, { x: 170, y: 170, w: 395, h: 520 }, { status: p < 0.45 ? 'unread' : 'delivered' });
        beacon(ctx, { x: 240, y: 635, w: 280, h: 180 }, { active: p < 0.45 });
        LIB.fixedEvidence(ctx, { x: 760, y: 155, w: 1060, h: 210 }, { light: true, text: '“Hey, free later?”' });
        LIB.impressionTiles(ctx, { x: 760, y: 390, w: 1060, h: 280 }, {}, p);
        LIB.routedConnector(ctx, { x: 760, y: 695, w: 1060, h: 205 }, { fromLabel: 'MSG-01', toLabel: 'READ' }, p);
      },
    },
    {
      id: 'S02_InterpretationSwap',
      at: L(1),
      bg: PAL.ink,
      layout: 'grid',
      transition: { type: 'push', axis: 'x', direction: 1, duration: 0.24 },
      draw({ stage: st, lt, dur }) {
        const p = LIB.clamp01(lt / dur);
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 02 ANCHORING SWAP', rightTag: 'UNCHANGED TEXT' });
        LIB.interpretationSplit(ctx, { x: 96, y: 150, w: 840, h: 350 }, {}, p);
        LIB.assumptionSwap(ctx, { x: 976, y: 150, w: 848, h: 350 }, {}, p);
        LIB.toneTagSwap(ctx, { x: 96, y: 525, w: 840, h: 355 }, {}, p);
        LIB.binarySplitVerdict(ctx, { x: 976, y: 525, w: 848, h: 355 }, {}, p);
      },
    },
    {
      id: 'S03_BrainFocusStates',
      at: L(2),
      bg: PAL.ink,
      layout: 'establishing',
      cam: { to: { x: 30 } },
      draw({ stage: st, lt, dur, t }) {
        const p = LIB.clamp01(lt / dur);
        const cueState = p < 0.35 ? 'enter' : p < 0.7 ? 'recur' : 'interpretation';

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 03 CONCEPTUAL MODEL', rightTag: cueState.toUpperCase() });
        brain(ctx, { x: 120, y: 125, w: 580, h: 500 }, { cueState, activeMarker: Math.floor(p * 3) % 3 });
        clock(ctx, { x: 258, y: 572, w: 250, h: 250 }, { minutes: Math.round(p * 47) });
        LIB.evidenceLog(ctx, { x: 760, y: 150, w: 680, h: 175 }, { light: true, timestamp: 'Delivered 2:14 PM' });
        LIB.attentionWeighting(ctx, { x: 760, y: 345, w: 1060, h: 255 }, {}, p);
        LIB.recallFilter(ctx, { x: 760, y: 620, w: 520, h: 280 }, {}, p);
        LIB.elapsedTimeline(ctx, { x: 1300, y: 620, w: 520, h: 280 }, {}, p);
      },
    },
    {
      id: 'S04_SunkCostDark',
      at: L(3),
      bg: PAL.ink,
      layout: 'grid',
      draw({ stage: st, lt, dur }) {
        const p = LIB.clamp01(lt / dur);
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 04 SUNK COST (INK)', rightTag: 'DARK MODE' });
        LIB.fractureNumber(ctx, { x: 96, y: 145, w: 1120, h: 360 }, { light: false }, p);
        LIB.redactionSweep(ctx, { x: 1244, y: 145, w: 580, h: 360 }, { light: false }, p);
        LIB.splitFlapCounter(ctx, { x: 96, y: 530, w: 840, h: 360 }, { light: false, leftFrom: 0, leftTarget: 540, rightTarget: 0 }, p);
        LIB.loopExit(ctx, { x: 964, y: 530, w: 420, h: 360 }, { light: false }, p);
        LIB.wordTower(ctx, { x: 1412, y: 530, w: 412, h: 360 }, { light: false }, p);
      },
    },
    {
      id: 'S05_SunkCostPaper',
      at: L(4),
      bg: PAL.paper,
      layout: 'asymmetric',
      transition: { type: 'shutter', axis: 'y', direction: -1, duration: 0.24 },
      draw({ stage: st, lt, dur }) {
        const p = LIB.clamp01(lt / dur);

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 05 SUNK COST (PAPER)', rightTag: 'LIGHT MODE', light: true });
        paper(ctx, { x: 92, y: 215, w: 400, h: 450 });
        stamp(ctx, { x: 135, y: 400, w: 270, h: 260 }, { progress: p });
        magnifier(ctx, { x: 230, y: 260, w: 210, h: 210 });
        LIB.auditTicket(ctx, { x: 520, y: 145, w: 620, h: 370 }, { light: true });
        LIB.decisionQuadrant(ctx, { x: 1168, y: 145, w: 656, h: 370 }, { light: true }, p);
        LIB.annotationRail(ctx, { x: 520, y: 540, w: 780, h: 345 }, {});
        LIB.stampOverlay(ctx, { x: 1328, y: 540, w: 496, h: 345 }, {}, p);
      },
    },
    {
      id: 'S06_CustomCutAndStaircase',
      at: L(5),
      bg: PAL.ink,
      layout: 'mirror',
      cam: { to: { zoom: 1.05 } },
      draw({ stage: st, lt, dur, t }) {
        const p = LIB.clamp01(lt / dur);
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 06 STORY-LOCAL PROP + CUT', rightTag: 'STAIRCASE' });
        createLocalPendulumProp(ctx, 350, 320, t);
        LIB.shutterWipe(
          ctx,
          1920,
          1080,
          Math.min(1, p * 2.2),
          (c) => LIB.oneLineBridge(c, { text: 'Staying only adds another lap.', tag: 'CYCLE', light: false }),
          (c) => LIB.mirrorStaircase(c, { x: 560, y: 200, w: 1264, h: 650 }, {}, p),
          PAL.signal
        );
      },
    },
  ];

  const cues = [
    { t: 0.1, type: 'thump', gain: 0.35 },
    { t: Wd('interpretation', 1), type: 'whoosh', gain: 0.35 },
    { t: Wd('brain', 2), type: 'bell', gain: 0.35 },
    { t: Wd('loop', 3), type: 'slam', gain: 0.38 },
  ];

  const qualityCues = [
    { id: 'phone-state', at: 0.5, by: 1.5, bounds: stageRectToOutput(170, 170, 395, 520) },
  ];

  return { shots, cues, qualityCues };
});
