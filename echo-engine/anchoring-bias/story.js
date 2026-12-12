import { bootEngine } from '../core/engine.js';
import * as LIB from '../core/library.js';

bootEngine(({ theme: { PAL }, timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const phone = LIB.createPhoneProp({ evidenceId: 'MSG-01' });
  const brain = LIB.createBrainProp();

  const rejectCue = wordCue('rejection', 0);
  const arrivedCue = wordCue('arrived', 1);
  const biasCue = wordCue('Anchoring', 2);
  const messageCue = wordCue('message', 3);
  const distantCue = wordCue('distant', 3);
  const brushingCue = wordCue('brushing', 3);
  const warmCue = wordCue('warm', 4);
  const wantCue = wordCue('want', 4);
  const compareCue = wordCue('compare', 5);
  const numberCue = wordCue('number', 5);
  const messageRect = { x: 740, y: 150, w: 1084, h: 200 };
  const message = { tag: 'MESSAGE', badge: 'MSG-01', text: '“Hey, free later?”', textSize: 58 };

  const shots = [
    {
      id: 'S01_Hook',
      at: 0,
      bg: PAL.ink,
      layout: 'editorial',
      captionOwner: 'motion',
      motionText: 'They texted back. You still read it as rejection.',
      cam: { to: { zoom: 1.045 } },
      draw({ stage: st, t }) {

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 01 HOOK', rightTag: 'MSG-01' });
        phone(ctx, { x: 1460, y: 250, w: 280, h: 540 }, { status: 'unread' });
        LIB.brutalTypographicHook(ctx, {
          lead: 'They texted back.',
          body: 'You still read it as rejection.',
          emphasisWord: 'rejection.',
          t,
          emphasisAt: rejectCue,
        });
      },
    },
    {
      id: 'S02_Bridge',
      at: L(1),
      bg: PAL.paper,
      layout: 'split',
      captionOwner: 'ordinary',
      cam: { to: { x: 30 } },
      draw({ stage: st, t }) {
        const cueState = t >= arrivedCue ? 'recur' : 'enter';

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 02 CONCEPTUAL MODEL', rightTag: 'PRE-READ', light: true });
        brain(ctx, { x: 1200, y: 190, w: 580, h: 600 }, { cueState, activeMarker: t >= arrivedCue ? 1 : 0 });
        LIB.fixedEvidence(ctx, { x: 96, y: 260, w: 995, h: 420 }, {
          light: true,
          tag: '02 // BRIDGE',
          badge: 'PRE-READ',
          text: 'That read started before the message arrived.',
        });
      },
    },
    {
      id: 'S03_Reveal',
      at: L(2),
      bg: PAL.ink,
      layout: 'centered-card',
      captionOwner: 'motion',
      motionText: "It's called Anchoring Bias.",
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 03 MECHANISM', rightTag: 'REVEAL' });
        LIB.phenomenonReveal(ctx, { leadIn: 'It’s called…', title: 'ANCHORING BIAS.', t, at: biasCue });
      },
    },
    {
      id: 'S04_DistantAnchor',
      at: L(3),
      bg: PAL.ink,
      layout: 'establishing',
      captionOwner: 'ordinary',
      cam: { to: { zoom: 1.05 } },
      draw({ stage: st, t }) {
        const pRoute = LIB.cueProgress(t, brushingCue - 0.35, 0.75);

        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ANCHORING BIAS // MSG-01', rightTag: 'ANCHOR A' });
        phone(ctx, { x: 205, y: 225, w: 323, h: 580 });
        LIB.widgetEntrance(ctx, messageRect, (t - messageCue) / 0.20, (c, rect) => LIB.fixedEvidence(c, rect, message));
        const impressionRect = { x: 740, y: 390, w: 1084, h: 240 };
        LIB.widgetEntrance(ctx, impressionRect, (t - distantCue) / 0.22, (c, rect) => LIB.fixedEvidence(c, rect, {
          light: false,
          tag: 'FIRST IMPRESSION',
          badge: 'DISTANT',
          text: 'They seemed distant',
          textSize: 52,
        }));
        LIB.routedConnector(ctx, { x: 740, y: 670, w: 1084, h: 210 }, {
          fromLabel: 'DISTANT ANCHOR',
          toLabel: 'BRUSHING ME OFF',
        }, pRoute);
      },
    },
    {
      id: 'S05_WarmSwap',
      at: L(4),
      bg: PAL.ink,
      layout: 'asymmetric',
      transition: { type: 'shutter', duration: 0.18, axis: 'x' },
      captionOwner: 'ordinary',
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ANCHORING BIAS // MSG-01', rightTag: 'ANCHOR B' });
        LIB.fixedEvidence(ctx, messageRect, message);
        const origin = {x: 96, y: 420, w: 540, h: 250};
        const destination = {x: 1000, y: 480, w: 824, h: 300};
        const routeAt = warmCue + 0.22;
        const played = (t - routeAt) / Math.max(0.25, wantCue - routeAt);
        LIB.widgetEntrance(ctx, origin, (t - warmCue) / 0.24, (c, rect) => LIB.fixedEvidence(c, rect, {
          light: false, tag: 'FIRST IMPRESSION', badge: 'WARM', text: 'They seemed warm', textSize: 50,
        }));
        const arrived = LIB.drawSignalRoute(ctx, [[636, 545], [820, 545], [820, 630], [1000, 630]], played);
        LIB.fixedEvidence(ctx, destination, {
          light: false, tag: 'PREVIOUS READ', badge: 'A', text: 'They’re brushing me off', textSize: 54,
        });
        LIB.widgetEntrance(ctx, destination, (t - wantCue) / 0.22, (c, rect) => LIB.fixedEvidence(c, rect, {
          tag: 'NEW READ', badge: 'B', text: 'They want to see me', textSize: 66,
        }), {axis: 'x'});
        if (arrived) {
          ctx.fillStyle = PAL.signal;
          ctx.fillRect(994, 612, 12, 36);
        }
      },
    },
    {
      id: 'S06_MirrorPayoff',
      at: L(5),
      bg: PAL.ink,
      layout: 'mirror',
      captionOwner: 'motion',
      motionText: "So here's the mirror. You didn't compare them. You compared a random number.",
      cam: { to: { zoom: 1.045 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        LIB.drawEditorialChrome(ctx, { leftTag: 'ECHO // 06 MIRROR', rightTag: 'ANCHORING BIAS' });
        LIB.mirrorCard(ctx, {
          leadIn: 'So here’s the mirror…',
          line1: "You didn't compare them.",
          line2: 'You compared a random number.',
          emphasis: 'random',
          t,
          leadAt: L(5),
          mirrorAt: compareCue - 0.2,
        });
      },
    },
  ];

  const cues = [
    { t: 0.08, type: 'thump', gain: 0.40 },
    { t: rejectCue, type: 'slam', gain: 0.42 },
    { t: arrivedCue, type: 'whoosh', gain: 0.36 },
    { t: biasCue, type: 'slam', gain: 0.40 },
    { t: brushingCue, type: 'whoosh', gain: 0.36 },
    { t: warmCue, type: 'bell', gain: 0.38 },
    { t: numberCue, type: 'thump', gain: 0.42 },
  ];

  const qualityCues = [
    { id: 'hook-rejection', at: rejectCue, by: rejectCue + 0.4, bounds: stageRectToOutput(730, 350, 400, 150) },
    { id: 'distant-anchor', at: brushingCue, by: brushingCue + 0.5, bounds: stageRectToOutput(1180, 670, 644, 210) },
    { id: 'warm-reading', at: wantCue, by: wantCue + 0.45, bounds: stageRectToOutput(1000, 480, 824, 300) },
  ];

  return { shots, cues, qualityCues };
});
