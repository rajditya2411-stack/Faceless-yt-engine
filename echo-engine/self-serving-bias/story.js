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

function panelRect(ctx, x, y, w, h, fill, border, shadow, offset = 6) {
  if (typeof ctx.recordEchoPanel === 'function') ctx.recordEchoPanel({ x, y, w, h });
  LIB.drawOffsetPlate(ctx, x, y, w, h, fill, border, shadow, offset);
}

bootEngine(({ stage, theme: { PAL, FONT }, timing: { L, wordCue, words, dur } }) => {
  const ctx = stage.overlayCtx;
  const { clamp01 } = LIB;
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
  const cue = (t, at, span = 0.45) => clamp01((t - at) / Math.max(0.05, span));

  const skillCue = wordCue('skill', 0);
  const timingCue = wordCue('timing', 0);
  const effortCue = wordCue('effort', 1);
  const rulesCue = wordCue('rules', 1);
  const lateCue = wordCue('late', 3);
  const msgCue = wordCue('message', 3);
  const callCue = wordCue('call', 3);
  const trafficCue = wordCue('traffic', 4);
  const moodCue = wordCue('mood', 4);
  const luckCue = wordCue('luck', 4);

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
        text: 'Self-Serving Bias.',
        fontSize: 108,
        entry: 'scale-snap',
        cue: { line: 2, phrase: 'Self-Serving', occurrence: 1, edge: 's' },
        emphasis: [{ id: 'r2-sig', target: 'Self-Serving Bias.', color: 'signal', scale: 1.06 }],
      },
    ],
  }, { words });

  const mirrorBeat = LIB.createStylisedCaptions(ctx, {
    id: 'S06_MirrorPayoff',
    field: 'ink',
    layout: 'asymmetric-stack',
    align: 'left',
    bounds: { x: 140, y: 180, w: 1640, h: 720 },
    shotStart: L(5),
    shotEnd: dur,
    lines: [
      { id: 'm1', line: 5, text: "So here's the mirror.", fontSize: 48, tone: 'muted', cue: { at: L(5) }, subdueOnReply: true, gapAfter: 24 },
      { id: 'm2', line: 5, text: "Credit isn't a scoreboard of truth.", fontSize: 66, cue: { line: 5, phrase: 'Credit', occurrence: 1, edge: 's' }, gapAfter: 22 },
      {
        id: 'm3',
        line: 5,
        text: "It's armor for your ego.",
        fontSize: 82,
        entry: 'scale-snap',
        cue: { line: 5, phrase: 'armor', occurrence: 1, edge: 's' },
        emphasis: [{
          id: 'm3-ego',
          target: 'ego.',
          color: 'signal',
          scale: 1.18,
          effect: { id: 'fx-mir-inv', type: 'paper-inversion', variant: 'ink-ivory', cue: { line: 5, phrase: 'ego', occurrence: 1, edge: 's' } },
        }],
      },
    ],
  }, { words });

  return {
    shots: [
      {
        id: 'S01_Hook',
        at: 0,
        layout: 'editorial',
        cam: { to: { zoom: 1.045 } },
        note: 'intentional_callback: ECHO Ink & Signal dual-outcome hook',
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'ATTRIBUTION // CASE 01', rightTag: 'SAME AGENT' });
          const pSkill = easeOutExpo(cue(t, Math.max(0.15, skillCue - 0.15), 0.5));
          const pFail = easeOutExpo(cue(t, timingCue - 0.2, 0.5));

          fittedText(c, 'OUTCOME A vs OUTCOME B', 110, 215, 1700, `500 22px ${FONT.mono}`, PAL.mutedDark);
          fittedText(c, 'ONE BRAIN. TWO VERDICTS.', 110, 290, 1700, `900 72px ${FONT.display}`, PAL.ivory);

          // Left outcome: WIN -> SKILL
          panelRect(c, 110, 340, 810, 480, PAL.matte, PAL.signal, PAL.burnt, 8);
          fittedText(c, 'WHEN IT WORKS', 150, 404, 730, `500 22px ${FONT.mono}`, PAL.signal);
          fittedText(c, 'YOUR SKILL', 150, 520, 730, `900 84px ${FONT.display}`, PAL.ivory);
          c.fillStyle = PAL.ink;
          c.fillRect(150, 580, 730, 160);
          c.strokeStyle = PAL.signal;
          c.lineWidth = 2;
          c.strokeRect(150, 580, 730, 160);
          fittedText(c, 'INTERNAL CREDIT', 180, 632, 670, `500 20px ${FONT.mono}`, PAL.signal);
          fittedText(c, pSkill > 0.4 ? '100% EARNED BY ME' : 'MEASURING...', 180, 700, 670, `800 42px ${FONT.display}`, PAL.ivory);

          // Right outcome: FAIL -> TIMING
          panelRect(c, 1000, 340, 810, 480, PAL.matte, PAL.altBlue, PAL.black, 8);
          fittedText(c, 'WHEN IT FAILS', 1040, 404, 730, `500 22px ${FONT.mono}`, PAL.altBlue);
          fittedText(c, pFail > 0.25 ? 'THEIR TIMING' : 'EXTERNAL...', 1040, 520, 730, `900 84px ${FONT.display}`, PAL.altBlue);
          c.fillStyle = PAL.ink;
          c.fillRect(1040, 580, 730, 160);
          c.strokeStyle = PAL.altBlue;
          c.lineWidth = 2;
          c.strokeRect(1040, 580, 730, 160);
          fittedText(c, 'EXTERNAL BLAME', 1080, 632, 670, `500 20px ${FONT.mono}`, PAL.altBlue);
          fittedText(c, pFail > 0.4 ? 'OUT OF MY CONTROL' : 'SHIFTING...', 1080, 700, 670, `800 42px ${FONT.display}`, PAL.ivory);
        },
      },
      {
        id: 'S02_DualRule',
        at: L(1),
        layout: 'split',
        cam: { to: { x: 24, zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          c.fillStyle = PAL.paper;
          c.fillRect(0, 0, 1920, 1080);
          LIB.drawEditorialChrome(c, { leftTag: 'MECHANISM // RULE SPLIT', rightTag: 'EFFORT-01', light: true });
          const pSplit = easeOutCubic(cue(t, effortCue - 0.1, 0.7));
          const pRule = easeOutExpo(cue(t, rulesCue - 0.25, 0.6));

          // Left fixed effort input
          panelRect(c, 100, 260, 520, 520, PAL.ivory, PAL.paperText, PAL.ruleLight, 8);
          fittedText(c, 'FIXED INPUT // EFFORT-01', 136, 320, 448, `500 20px ${FONT.mono}`, PAL.mutedLight);
          fittedText(c, 'SAME', 136, 440, 448, `900 84px ${FONT.display}`, PAL.paperText);
          fittedText(c, 'EFFORT', 136, 526, 448, `900 84px ${FONT.display}`, PAL.burnt);
          fittedText(c, 'Hours, preparation, intent', 136, 610, 448, `500 24px ${FONT.reading}`, PAL.mutedLight);
          c.fillStyle = PAL.paper;
          c.fillRect(136, 660, 448, 74);
          fittedText(c, 'CONSTANT ACROSS BOTH', 160, 706, 400, `500 20px ${FONT.mono}`, PAL.paperText);

          // Central splitter lines
          c.strokeStyle = PAL.burnt;
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(620, 520);
          c.lineTo(620 + 240 * pSplit, 360);
          c.stroke();

          c.strokeStyle = PAL.altBlue;
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(620, 520);
          c.lineTo(620 + 240 * pSplit, 680);
          c.stroke();

          // Right two diverging rules
          panelRect(c, 860, 220, 950, 260, PAL.ink, PAL.signal, PAL.burnt, 7);
          fittedText(c, 'RULE A // WIN', 896, 274, 870, `500 20px ${FONT.mono}`, PAL.signal);
          fittedText(c, 'INTERNAL ATTRIBUTION', 896, 354, 870, `900 58px ${FONT.display}`, PAL.ivory);
          fittedText(c, pRule > 0.3 ? 'Filed under: "My talent & discipline"' : 'Routing...', 896, 424, 870, `500 26px ${FONT.reading}`, PAL.mutedDark);

          panelRect(c, 860, 540, 950, 260, PAL.ivory, PAL.altBlue, PAL.ruleLight, 7);
          fittedText(c, 'RULE B // LOSS', 896, 594, 870, `500 20px ${FONT.mono}`, PAL.altBlue);
          fittedText(c, 'EXTERNAL ATTRIBUTION', 896, 674, 870, `900 58px ${FONT.display}`, PAL.paperText);
          fittedText(c, pRule > 0.5 ? 'Filed under: "Bad luck & other people"' : 'Routing...', 896, 744, 870, `500 26px ${FONT.reading}`, PAL.mutedLight);
        },
      },
      {
        id: 'S03_Reveal',
        at: L(2),
        layout: 'centered-card',
        cam: { to: { zoom: 1.045 } },
        captionOwner: 'motion',
        motionText: revealBeat.motionText,
        note: 'intentional_callback: ECHO mechanism reveal typography',
        draw({ stage: { overlayCtx: c }, t }) {
          revealBeat.draw(c, t);
        },
      },
      {
        id: 'S04_CreditSpotlight',
        at: L(3),
        layout: 'grid',
        cam: { to: { y: -16, zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          c.fillStyle = PAL.paper;
          c.fillRect(0, 0, 1920, 1080);
          LIB.drawEditorialChrome(c, { leftTag: 'PLAN LANDS // SPOTLIGHT ON SELF', rightTag: '3 CLAIMS', light: true });
          fittedText(c, 'HIGHLIGHTED EVIDENCE', 100, 224, 1720, `900 62px ${FONT.display}`, PAL.paperText);

          const cards = [
            { tag: 'ITEM 01', title: 'LATE NIGHTS', sub: 'Effort logged', cueAt: lateCue },
            { tag: 'ITEM 02', title: 'MESSAGES SENT', sub: 'Initiative shown', cueAt: msgCue },
            { tag: 'ITEM 03', title: 'CALLS MADE', sub: 'Execution owned', cueAt: callCue },
          ];
          cards.forEach((card, idx) => {
            const x = 100 + idx * 586;
            const p = easeOutExpo(cue(t, card.cueAt - 0.1, 0.4));
            const lit = p > 0.35;
            panelRect(c, x, 280, 548, 520, lit ? PAL.ink : PAL.ivory, lit ? PAL.signal : PAL.paperText, lit ? PAL.burnt : PAL.ruleLight, 7);
            fittedText(c, card.tag, x + 32, 344, 484, `500 20px ${FONT.mono}`, lit ? PAL.signal : PAL.mutedLight);
            fittedText(c, card.title, x + 32, 456, 484, `900 54px ${FONT.display}`, lit ? PAL.ivory : PAL.paperText);
            fittedText(c, card.sub, x + 32, 524, 484, `500 26px ${FONT.reading}`, lit ? PAL.mutedDark : PAL.mutedLight);
            c.fillStyle = lit ? PAL.signal : PAL.paper;
            c.fillRect(x + 32, 650, 484, 86);
            fittedText(c, lit ? 'CLAIMED AS SKILL' : 'STANDBY', x + 274, 704, 460, `700 24px ${FONT.mono}`, lit ? PAL.ink : PAL.mutedLight, 'center');
          });
        },
      },
      {
        id: 'S05_BlameDeflect',
        at: L(4),
        layout: 'asymmetric',
        transition: { type: 'shutter', axis: 'x', direction: 1, duration: 0.2 },
        cam: { to: { x: -20, zoom: 1.045 } },
        draw({ stage: { overlayCtx: c }, t }) {
          LIB.drawEditorialChrome(c, { leftTag: 'PLAN FAILS // SPOTLIGHT SWINGS', rightTag: 'BLAME DEFLECTED' });
          const pT = easeOutExpo(cue(t, trafficCue - 0.1, 0.4));
          const pM = easeOutExpo(cue(t, moodCue - 0.1, 0.4));
          const pL = easeOutExpo(cue(t, luckCue - 0.1, 0.4));

          // Central ego shield
          panelRect(c, 120, 260, 620, 540, PAL.matte, PAL.signal, PAL.burnt, 8);
          fittedText(c, 'PROTECTED CORE', 160, 326, 540, `500 22px ${FONT.mono}`, PAL.signal);
          fittedText(c, 'EGO SHIELD', 160, 430, 540, `900 76px ${FONT.display}`, PAL.ivory);
          fittedText(c, 'EFFORT-01 EXEMPT FROM FAULT', 160, 505, 540, `500 24px ${FONT.reading}`, PAL.mutedDark);
          c.fillStyle = PAL.ink;
          c.fillRect(160, 600, 540, 140);
          c.strokeStyle = PAL.signal;
          c.lineWidth = 3;
          c.strokeRect(160, 600, 540, 140);
          fittedText(c, 'FAULT REJECTED ->', 430, 682, 500, `700 30px ${FONT.mono}`, PAL.signal, 'center');

          // 3 peripheral deflected excuse nodes on right
          const targets = [
            { label: 'TRAFFIC', sub: 'External delay', p: pT, y: 230 },
            { label: 'THEIR MOOD', sub: 'Other person blamed', p: pM, y: 440 },
            { label: 'BAD LUCK', sub: 'Random chance', p: pL, y: 650 },
          ];
          targets.forEach((node) => {
            const active = node.p > 0.35;
            c.strokeStyle = active ? PAL.altBlue : PAL.ruleDark;
            c.lineWidth = active ? 4 : 2;
            c.beginPath();
            c.moveTo(740, 530);
            c.lineTo(940, node.y + 80);
            c.stroke();

            panelRect(c, 940, node.y, 860, 165, active ? PAL.ink : PAL.matte, active ? PAL.altBlue : PAL.ruleDark, PAL.black, 6);
            fittedText(c, node.label, 980, node.y + 86, 520, `900 54px ${FONT.display}`, active ? PAL.altBlue : PAL.mutedDark);
            fittedText(c, node.sub, 980, node.y + 132, 520, `500 22px ${FONT.reading}`, active ? PAL.ivory : PAL.mutedDark);
            fittedText(c, active ? 'BLAMED' : '...', 1760, node.y + 92, 240, `700 22px ${FONT.mono}`, active ? PAL.altBlue : PAL.mutedDark, 'right');
          });
        },
      },
      {
        id: 'S06_MirrorPayoff',
        at: L(5),
        layout: 'mirror',
        cam: { to: { zoom: 1.035 } },
        captionOwner: 'motion',
        motionText: mirrorBeat.motionText,
        note: 'intentional_callback: ECHO Mirror payoff inversion',
        draw({ stage: { overlayCtx: c }, t }) {
          mirrorBeat.draw(c, t);
        },
      },
    ],
    cues: [
      { t: 0.16, type: 'whoosh', gain: 0.45 },
      { t: timingCue, type: 'thump', gain: 0.5 },
      { t: lateCue, type: 'bell', gain: 0.42 },
      { t: msgCue, type: 'bell', gain: 0.42 },
      { t: callCue, type: 'bell', gain: 0.45 },
      { t: trafficCue, type: 'whoosh', gain: 0.5 },
      { t: luckCue, type: 'thump', gain: 0.5 },
    ],
    qualityCues: [
      { id: 'fail-timing', at: timingCue, by: timingCue + 0.55, bounds: [560, 770, 450, 260] },
      { id: 'rule-split', at: rulesCue - 0.2, by: rulesCue + 0.55, bounds: [480, 730, 520, 320] },
      { id: 'credit-calls', at: callCue, by: callCue + 0.45, bounds: [700, 780, 320, 300] },
      { id: 'blame-luck', at: luckCue, by: luckCue + 0.5, bounds: [520, 960, 480, 140] },
    ],
  };
});
