import { bootEngine } from '../core/engine.js';
import {
  drawEditorialChrome,
  brutalTypographicHook,
  oneLineBridge,
  phenomenonReveal,
  motionCaptionBeat,
  mirrorCard,
} from '../core/typography.js';
import { createPhoneProp } from '../core/props.js';
import { shutterWipe, cueProgress } from '../core/motion.js';

bootEngine(({ theme: { PAL }, timing: { L, Wd, wordCue }, helpers: { stageRectToOutput } }) => {
  const phone = createPhoneProp();
  const rejectCue = wordCue('rejection', 0);
  const beforeCue = Wd('before', 1);
  const arrivedCue = Wd('arrived', 1);
  const compareCue = wordCue('compare', 2);
  const anchorCue = Wd('anchor', 2);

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
        drawEditorialChrome(ctx, { leftTag: 'ECHO // 01 HOOK', rightTag: '00:00' });
        phone(ctx, { x: 1430, y: 250, w: 295, h: 565 });
        brutalTypographicHook(ctx, {
          lead: 'They texted back.',
          body: 'You still read it as rejection.',
          emphasisWord: 'rejection.',
          t,
          emphasisAt: rejectCue,
        });
      },
    },
    {
      id: 'S02_BridgeReveal',
      at: L(1),
      bg: PAL.paper,
      layout: 'split',
      captionOwner: 'ordinary',
      cam: { to: { x: 30 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'EVIDENCE // 02 BRIDGE', rightTag: 'ANCHOR', light: true });
        const wipeP = cueProgress(t, beforeCue, 0.24);
        shutterWipe(
          ctx,
          1920,
          1080,
          wipeP,
          (c) => oneLineBridge(c, { text: 'That read started before the message arrived.', tag: '02 // BRIDGE', light: true }),
          (c) => phenomenonReveal(c, { leadIn: 'It’s called…', title: 'ANCHORING BIAS.', t, at: beforeCue }),
          PAL.burnt
        );
      },
    },
    {
      id: 'S03_MotionAndMirror',
      at: L(2),
      bg: PAL.ink,
      layout: 'mirror',
      captionOwner: 'motion',
      motionText: "You didn't compare them. You compared a random anchor.",
      cam: { to: { zoom: 1.05 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'ECHO // 03 MIRROR', rightTag: 'PAYOFF' });
        if (t < compareCue + 0.55) {
          motionCaptionBeat(ctx, {
            t,
            lines: [
              { text: "You didn't compare them.", at: L(2), emphasis: 'compare', emphasisAt: compareCue },
              { text: 'You compared a random anchor.', at: compareCue + 0.35, emphasis: 'anchor.', emphasisAt: anchorCue },
            ],
          });
        } else {
          mirrorCard(ctx, {
            leadIn: 'So here’s the mirror…',
            line1: "You didn't compare them.",
            line2: 'You compared a random anchor.',
            emphasis: 'random',
            t,
            leadAt: L(2),
            mirrorAt: compareCue + 0.55,
          });
        }
      },
    },
  ];

  const cues = [
    { t: 0.08, type: 'thump', gain: 0.4 },
    { t: rejectCue, type: 'slam', gain: 0.42 },
    { t: arrivedCue, type: 'whoosh', gain: 0.36 },
    { t: anchorCue, type: 'bell', gain: 0.38 },
  ];

  const qualityCues = [
    { id: 'hook-rejection', at: rejectCue, by: rejectCue + 0.25, bounds: stageRectToOutput(730, 350, 400, 150) },
  ];

  return { shots, cues, qualityCues };
});
