import { bootEngine } from '../core/engine.js';
import { FONT } from '../core/theme.js';
import {
  drawEditorialChrome,
  brutalTypographicHook,
  oneLineBridge,
  phenomenonReveal,
  motionCaptionBeat,
  mirrorCard,
} from '../core/typography.js';
import { createPhoneProp } from '../core/props.js';
import { shutterWipe, cueProgress, drawOffsetPlate, drawRule, swissGrid } from '../core/motion.js';

function drawSlotReel(ctx, x, y, w, h, spinP, lockP, PAL) {
  drawOffsetPlate(ctx, x, y, w, h, {
    fill: PAL.matte,
    stroke: lockP > 0.5 ? PAL.signal : PAL.ivory,
    offset: 10,
    lw: 3,
  });

  ctx.save();
  ctx.font = `500 20px ${FONT.mono}`;
  ctx.fillStyle = lockP > 0.5 ? PAL.signal : PAL.mutedDark;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DOPAMINE // VARIABLE REEL', x + 28, y + 36);
  drawRule(ctx, x + 24, y + 60, x + w - 24, y + 60, false, 2);

  const symbols = ['?', '!', '♥', '19h', '2m'];
  const colW = (w - 84) / 3;
  const boxY = y + 88;
  const boxH = 190;

  for (let i = 0; i < 3; i++) {
    const bx = x + 26 + i * (colW + 16);
    const isLocked = lockP > 0.25 + i * 0.22;
    const idx = isLocked ? (i === 2 ? 2 : i) : Math.floor((spinP * 14 + i * 2) % symbols.length);
    const sym = symbols[idx];

    ctx.fillStyle = PAL.ink;
    ctx.fillRect(bx, boxY, colW, boxH);
    ctx.strokeStyle = isLocked ? PAL.signal : PAL.mutedDark;
    ctx.lineWidth = isLocked ? 4 : 2;
    ctx.strokeRect(bx, boxY, colW, boxH);

    ctx.fillStyle = isLocked && i === 2 ? PAL.signal : PAL.ivory;
    ctx.font = `900 72px ${FONT.display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym, bx + colW / 2, boxY + boxH / 2);
  }

  // Anticipation surge bar
  const barY = y + 318;
  const barW = w - 56;
  ctx.font = `500 20px ${FONT.mono}`;
  ctx.fillStyle = PAL.mutedDark;
  ctx.textAlign = 'left';
  ctx.fillText('ANTICIPATION SPIKE', x + 28, barY - 20);

  ctx.fillStyle = PAL.ink;
  ctx.fillRect(x + 28, barY, barW, 28);
  const fillW = Math.round(barW * Math.min(1, 0.22 + spinP * 0.45 + lockP * 0.33));
  ctx.fillStyle = lockP > 0.3 ? PAL.signal : PAL.ivory;
  ctx.fillRect(x + 28, barY, fillW, 28);
  ctx.strokeStyle = PAL.ivory;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 28, barY, barW, 28);

  ctx.restore();
}

bootEngine(({ theme: { PAL }, timing: { L, Wd, wordCue }, helpers: { stageRectToOutput } }) => {
  const phone = createPhoneProp();

  const flippedCue = Wd('flipped', 0);
  const steadyCue = Wd('Steady', 1);
  const revealCue = Wd('Intermittent', 2);
  const fourCue = Wd('minutes', 3);
  const nineteenCue = Wd('nineteen', 3);
  const twoCue = Wd('two', 3);
  const slotCue = Wd('slot', 3);
  const mirrorLeadCue = Wd('mirror', 4);
  const hooked2Cue = Wd('feel', 5) + 0.45;
  const knowingCue = Wd('knowing', 5);

  const shots = [
    {
      id: 'S01_Hook',
      at: 0,
      bg: PAL.ink,
      layout: 'editorial',
      captionOwner: 'motion',
      motionText: 'They ignored you for three days—then sent one warm text, and your whole mood flipped.',
      cam: { to: { zoom: 1.045 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'ECHO // 01 HOOK', rightTag: '3 DAYS LATER' });
        phone(ctx, {
          x: 1410,
          y: 230,
          w: 320,
          h: 590,
          title: 'MSG-01 · 3D LATER',
          message: 'Hey, free tonight?',
          badge: t >= flippedCue ? 'MOOD FLIPPED' : 'UNREAD 72H',
          accent: t >= flippedCue,
        });
        brutalTypographicHook(ctx, {
          lead: 'Three days of silence.',
          body: 'One warm text flipped your mood.',
          emphasisWord: 'flipped',
          t,
          emphasisAt: flippedCue,
        });
      },
    },
    {
      id: 'S02_Bridge',
      at: L(1),
      bg: PAL.paper,
      layout: 'split',
      captionOwner: 'ordinary',
      cam: { to: { x: 24 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'EVIDENCE // 02 BASELINE', rightTag: 'STEADY', light: true });
        oneLineBridge(ctx, {
          text: 'Steady affection never hits that hard.',
          tag: '02 // BASELINE',
          light: true,
        });
        // Subtle steady baseline indicator bar
        const g = swissGrid(1, 10);
        const p = cueProgress(t, steadyCue, 0.5);
        ctx.save();
        ctx.strokeStyle = PAL.paperText;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const px = g.x + (i / 24) * 520 * Math.max(0.2, p);
          const py = 740 + Math.sin(i * 0.8) * 14;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.font = `500 20px ${FONT.mono}`;
        ctx.fillStyle = PAL.mutedLight;
        ctx.fillText('PREDICTABLE INTERVAL // LOW SPIKE', g.x, 792);
        ctx.restore();
      },
    },
    {
      id: 'S03_Reveal',
      at: L(2),
      bg: PAL.paper,
      layout: 'editorial',
      captionOwner: 'ordinary',
      cam: { to: { zoom: 1.03 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'MECHANISM // 03', rightTag: 'NAMED', light: true });
        const wipeP = cueProgress(t, L(2), 0.25);
        shutterWipe(
          ctx,
          1920,
          1080,
          wipeP,
          (c) => oneLineBridge(c, { text: 'Steady affection never hits that hard.', tag: '02 // BASELINE', light: true }),
          (c) => phenomenonReveal(c, { leadIn: 'It’s called…', title: 'INTERMITTENT REINFORCEMENT.', t, at: revealCue }),
          PAL.burnt
        );
      },
    },
    {
      id: 'S04_Mechanism',
      at: L(3),
      bg: PAL.ink,
      layout: 'network',
      captionOwner: 'ordinary',
      cam: { to: { zoom: 1.04 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'MECHANISM // 04 VARIABLE SCHEDULE', rightTag: 'MSG-01' });

        // Left: Fixed MSG-01 + three sequential unpredictable intervals
        const intervals = [
          { label: '01 · 4 MIN', at: fourCue, sub: 'FAST REWARD' },
          { label: '02 · 19 HRS', at: nineteenCue, sub: 'SUDDEN SILENCE' },
          { label: '03 · 2 MIN', at: twoCue, sub: 'RANDOM HIT' },
        ];
        intervals.forEach((row, idx) => {
          const active = t >= row.at;
          const ry = 220 + idx * 175;
          drawOffsetPlate(ctx, 140, ry, 720, 140, {
            fill: active ? PAL.matte : PAL.ink,
            stroke: active ? PAL.signal : PAL.mutedDark,
            offset: active ? 8 : 4,
            lw: active ? 3 : 2,
          });
          ctx.save();
          ctx.font = `900 44px ${FONT.display}`;
          ctx.fillStyle = active ? PAL.signal : PAL.mutedDark;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(row.label, 174, ry + 52);
          ctx.font = `500 22px ${FONT.mono}`;
          ctx.fillStyle = active ? PAL.ivory : PAL.mutedDark;
          ctx.fillText(row.sub, 174, ry + 102);
          ctx.restore();
        });

        // Right: Custom 2D slot-machine variable reel
        const spinP = cueProgress(t, fourCue, 4.5);
        const lockP = cueProgress(t, slotCue - 0.4, 0.8);
        drawSlotReel(ctx, 960, 220, 820, 400, spinP, lockP, PAL);
      },
    },
    {
      id: 'S05_MirrorLead',
      at: L(4),
      bg: PAL.ink,
      layout: 'mirror',
      captionOwner: 'motion',
      motionText: "So here's the mirror.",
      cam: { to: { zoom: 1.03 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'ECHO // 05 MIRROR', rightTag: 'PAUSE' });
        motionCaptionBeat(ctx, {
          t,
          lines: [
            { text: "So here's the mirror.", at: L(4), emphasis: 'mirror.', emphasisAt: mirrorLeadCue },
          ],
        });
      },
    },
    {
      id: 'S06_MirrorPayoff',
      at: L(5),
      bg: PAL.ink,
      layout: 'mirror',
      captionOwner: 'motion',
      motionText: "You're not hooked on how good they make you feel. You're hooked on not knowing when they'll reply next.",
      cam: { to: { zoom: 1.05 } },
      draw({ stage: st, t }) {
        const ctx = st.overlayCtx;
        drawEditorialChrome(ctx, { leftTag: 'ECHO // 06 PAYOFF', rightTag: 'LOOP' });
        if (t < hooked2Cue) {
          motionCaptionBeat(ctx, {
            t,
            lines: [
              { text: "You're not hooked on how good they make you feel.", at: L(5), emphasis: 'good', emphasisAt: Wd('good', 5) },
            ],
          });
        } else {
          mirrorCard(ctx, {
            leadIn: "So here's the mirror…",
            line1: 'Not hooked on how good it feels.',
            line2: "Hooked on not knowing what's next.",
            emphasis: 'not knowing',
            t,
            leadAt: hooked2Cue,
            mirrorAt: knowingCue,
          });
        }
      },
    },
  ];

  const cues = [
    { t: 0.08, type: 'thump', gain: 0.4 },
    { t: flippedCue, type: 'slam', gain: 0.45 },
    { t: L(2), type: 'whoosh', gain: 0.36 },
    { t: fourCue, type: 'click', gain: 0.35 },
    { t: nineteenCue, type: 'thump', gain: 0.38 },
    { t: twoCue, type: 'click', gain: 0.35 },
    { t: slotCue, type: 'bell', gain: 0.42 },
    { t: knowingCue, type: 'slam', gain: 0.42 },
  ];

  const qualityCues = [
    { id: 'hook-flipped', at: flippedCue, by: flippedCue + 0.35, bounds: stageRectToOutput(120, 340, 1100, 180) },
    { id: 'slot-lock', at: slotCue - 0.3, by: slotCue + 0.4, bounds: stageRectToOutput(960, 220, 820, 400) },
  ];

  return { shots, cues, qualityCues };
});
