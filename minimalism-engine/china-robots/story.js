// DEXON | China's One-Click Emotion Off Robot Rule & 20 km/h Export Gate
// Voiceover: User's ElevenLabs Habib recording (1.18x speed -> 35.979s, 90 words).
// Design: Stitch Editorial System — #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24).
// Evidence: 4 Nano Banana illustrative editorial B-roll plates (explicitly labeled).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { benchmarkComparison } from '../core/dexon-widgets.js';
import { kineticScaleSnap, kineticVerdictSplit } from '../core/dexon-stage.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const photo = (c, a, dim = 0) => {
  const { x, y, w, h } = a.crop;
  c.drawImage(a.image, x, y, w, h, 0, 0, 1080, 607.5);
  if (dim > 0) {
    c.fillStyle = `rgba(17,17,16,${dim})`;
    c.fillRect(0, 0, 1080, 608);
  }
};

function drawRuleRow(c, x, y, w, idx, title, sub, activeP, accent) {
  fill(c, x, y, w, 104, PAL.bgCard);
  c.strokeStyle = activeP > 0.05 ? accent : PAL.border;
  c.lineWidth = activeP > 0.05 ? 2 : 1;
  c.strokeRect(x, y, w, 104);
  if (activeP > 0.02) fill(c, x, y, 8, 104 * activeP, accent);
  fitText(c, idx, x + 26, y + 36, 120, `700 18px ${FONT.mono}`, activeP > 0.05 ? accent : PAL.inkSoft);
  c.save();
  c.globalAlpha = Math.max(0.42, activeP);
  fitText(c, title, x + 26, y + 68, w - 52, `850 32px ${FONT.display}`, PAL.ink);
  fitText(c, sub, x + 26, y + 92, w - 52, `700 16px ${FONT.mono}`, activeP > 0.05 ? accent : PAL.inkSoft);
  c.restore();
}

bootEngine(get => {
  const switchBroll = get('hook', 'broll-emotion-switch.png');
  const factoryBroll = get('scale', 'broll-humanoid-factory.png');
  const handBroll = get('rules', 'broll-robot-hand-consent.png');
  const runnerBroll = get('export_rule', 'broll-runner-gate.png');

  // Exact Whisper-aligned word cues (1.18x Habib)
  const oneClickCue = wordCue('one-click', 0);      // 2.06
  const offCue = wordCue('off.', 0);                // 3.56
  const untilCue = wordCue('until', 1);             // 6.28
  const k40Cue = wordCue('40,000', 2);              // 10.40
  const pct90Cue = wordCue('90%', 2);               // 12.70
  const threeCue = wordCue('three', 3);             // 17.14
  const machinesCue = wordCue('machines,', 4);      // 18.98
  const consentCue = wordCue('consent', 4);         // 19.88
  const killCue = wordCue('kill-switch.', 4);       // 23.38
  const realCue = wordCue('real', 5);               // 25.00
  const dec29Cue = wordCue('December', 6);          // 26.26
  const km20Cue = wordCue('20', 6);                 // 28.50
  const licenseCue = wordCue('license.', 6);        // 30.56
  const hwCue = wordCue('Hardware,', 7);            // 34.34

  const scenes = [
    {
      // 1. HOOK — full-bleed matte-black chest plate + vermilion toggle switch
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.09),
      draw(c, t) {
        photo(c, switchBroll, 0.14);
        const w1 = sourceTag(c, { text: 'DEXON / BREAKING', x: 68, y: 28, h: 40, tone: 'cobalt', size: 19 });
        sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL', x: 68 + w1 + 12, y: 28, h: 40, tone: 'dark', size: 18 });
        newsLabel(c, {
          text: 'One-click emotion off',
          statusTag: t >= offCue - 0.12 ? 'OFF' : 'RULE',
          tone: 'vermilion',
          x: 68,
          y: 368,
          maxW: 944,
          p: beat(t, oneClickCue - 0.35, 0.32),
        });
      },
    },
    {
      // 2. OPEN KINETIC — "Sounds crazy, until you see why."
      id: 'crazy_why',
      at: 4.65,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, 4.78, 5.10));
        const p2 = SNAP_EASE(seg(t, untilCue - 0.12, untilCue + 0.25));
        fitText(c, 'Sounds crazy,', 72, 260 + (1 - p1) * 24, 936, `800 84px ${FONT.display}`, PAL.inkSoft);
        if (p2 > 0) {
          fitText(c, 'until you see why.', 72, 360 + (1 - p2) * 28, 936, `900 94px ${FONT.display}`, PAL.ink);
          fill(c, 72, 386, 680 * p2, 6, PAL.cobalt);
        }
      },
    },
    {
      // 3. SCALE — humanoid assembly hall B-roll -> shutter -> 40,000+ hero + 90% share bar comparison
      id: 'scale',
      at: 7.45,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.08, 1),
      draw(c, t) {
        const drawHall = (ctx) => {
          photo(ctx, factoryBroll, 0.16);
          const w1 = sourceTag(ctx, { text: 'ILLUSTRATIVE B-ROLL', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
          sourceTag(ctx, { text: 'H1 2026  /  MIIT DATA', x: 68 + w1 + 12, y: 28, h: 40, tone: 'cobalt', size: 18 });
          newsLabel(ctx, {
            text: 'China built 40,000+ humanoids',
            statusTag: 'H1 2026',
            tone: 'cobalt',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, 7.65, 0.35),
          });
        };
        const drawShare = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const w1 = sourceTag(ctx, { text: 'GLOBAL OUTPUT SHARE', x: 68, y: 28, h: 40, tone: 'cobalt', size: 19 });
          sourceTag(ctx, { text: 'MIIT / COUNTERPOINT', x: 68 + w1 + 12, y: 28, h: 40, tone: 'dark', size: 18 });
          const pCount = SNAP_EASE(seg(t, k40Cue, k40Cue + 0.55));
          const val = Math.round(40000 * pCount).toLocaleString('en-US');
          fitText(ctx, `${val}+`, 68, 160, 944, `900 104px ${FONT.display}`, PAL.ink);
          fitText(ctx, 'HUMANOID ROBOTS BUILT IN H1 2026', 68, 192, 944, `700 22px ${FONT.mono}`, PAL.beige);
          benchmarkComparison(ctx, { x: 68, y: 214, w: 944 }, {
            unit: '%',
            maximum: 100,
            test: { label: 'CHINA OUTPUT (H1 2026)', value: 90 },
            vendor: { label: 'REST OF WORLD', value: 10 },
            tone: 'cobalt',
            progress: beat(t, pct90Cue - 0.3, 0.65),
          });
        };
        if (t < k40Cue) drawHall(c);
        else if (t < k40Cue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, k40Cue, k40Cue + 0.24), drawHall, drawShare, 1);
        else drawShare(c);
      },
    },
    {
      // 4. OPEN KINETIC — "So this month, regulators drafted three rules."
      id: 'rules_lead',
      at: 15.25,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const pTop = SNAP_EASE(seg(t, 15.45, 15.80));
        fitText(c, 'So this month, regulators', 72, 206 + (1 - pTop) * 20, 936, `700 54px ${FONT.display}`, PAL.inkSoft);
        kineticScaleSnap(c, t, {
          x: 72,
          y: 356,
          w: 936,
          prefix: 'drafted',
          hero: '3',
          suffix: 'rules.',
          cueSnap: threeCue - 0.08,
          tone: 'cobalt',
        });
      },
    },
    {
      // 5. RULES — split photo (robotic hand / human palm) + 3-row live ethics checklist
      id: 'rules',
      at: 18.15,
      captionStyle: 'editorial',
      cam: move(1, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        sourceTag(c, { text: 'MIIT DRAFT ETHICS STANDARD  /  DEC 2026', x: 68, y: 24, h: 38, tone: 'dark', size: 17 });
        // Left editorial photo plate (cropped cleanly)
        const { x, y, w, h } = handBroll.crop;
        c.drawImage(handBroll.image, x + w * 0.14, y, w * 0.72, h, 68, 86, 408, 368);
        c.strokeStyle = PAL.border;
        c.lineWidth = 1;
        c.strokeRect(68, 86, 408, 368);
        sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL', x: 82, y: 408, h: 32, tone: 'dark', size: 15 });

        // Right 3-row live checklist locking on spoken words
        const rx = 508, rw = 504;
        drawRuleRow(c, rx, 86, rw, 'RULE 01', 'Self-identify as machines', 'ALWAYS-ON DISCLOSURE', beat(t, machinesCue - 0.25, 0.28), PAL.cobalt);
        drawRuleRow(c, rx, 218, rw, 'RULE 02', 'Explicit touch consent', 'BEFORE INTIMATE CONTACT', beat(t, consentCue - 0.15, 0.28), PAL.cobalt);
        drawRuleRow(c, rx, 350, rw, 'RULE 03', 'Emotion kill-switch', 'ONE-CLICK DISABLE', beat(t, killCue - 0.45, 0.28), PAL.vermilion);
      },
    },
    {
      // 6. OPEN KINETIC — "Then came the real move."
      id: 'real_move',
      at: 24.05,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        kineticVerdictSplit(c, t, {
          x: 72,
          y: 252,
          w: 936,
          lead: 'Then came',
          body: 'the real move.',
          highlight: 'real',
          cueRule: 24.30,
          cueBody: realCue - 0.35,
          tone: 'vermilion',
        });
      },
    },
    {
      // 7. EXPORT RULE — full-bleed bipedal robot sprinting through vermilion laser gate
      id: 'export_rule',
      at: 25.48,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1, 1.10),
      draw(c, t) {
        photo(c, runnerBroll, 0.16);
        const w1 = sourceTag(c, { text: 'MOFCOM + CUSTOMS  /  NO. 63', x: 68, y: 28, h: 40, tone: 'vermilion', size: 18 });
        sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL', x: 68 + w1 + 12, y: 28, h: 40, tone: 'dark', size: 17 });
        newsLabel(c, {
          text: t >= licenseCue - 0.6 ? 'Export license required' : 'Legged bots ≥ 20 km/h',
          prefix: 'DEC 29',
          statusTag: '≥ 20 KM/H',
          tone: 'vermilion',
          x: 68,
          y: 368,
          maxW: 944,
          p: beat(t, dec29Cue - 0.15, 0.34),
        });
      },
    },
    {
      // 8. CLOSE — OPEN KINETIC ("Psychology locked down at home. Hardware, licensed abroad.")
      id: 'close',
      at: 31.95,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, 32.10, 32.55));
        const p2 = SNAP_EASE(seg(t, hwCue - 0.12, hwCue + 0.30));
        fitText(c, 'Psychology locked down', 72, 212 + (1 - p1) * 20, 936, `750 68px ${FONT.display}`, PAL.inkSoft);
        fitText(c, 'at home.', 72, 282 + (1 - p1) * 20, 936, `800 72px ${FONT.display}`, PAL.beige);
        if (p2 > 0) {
          fitText(c, 'Hardware, licensed abroad.', 72, 392 + (1 - p2) * 28, 936, `900 78px ${FONT.display}`, PAL.ink);
          fill(c, 72, 418, 920 * p2, 6, PAL.vermilion);
        }
      },
    },
  ];

  return {
    shots: scenes.map(({ draw, ...s }) => ({
      ...s,
      draw(c, lt, d, t, cam) {
        wideCamera(c, cam, () => draw(c, t));
      },
    })),
    cues: [
      { t: 0.08, type: 'thump_editorial', gain: 0.20 },
      { t: oneClickCue, type: 'switch_toggle', gain: 0.20 },
      { t: offCue, type: 'hit_verdict', gain: 0.18 },
      { t: untilCue, type: 'whoosh_tight', gain: 0.16 },
      { t: k40Cue, type: 'wipe_clean', gain: 0.18 },
      { t: pct90Cue, type: 'data_ping', gain: 0.18 },
      { t: threeCue - 0.05, type: 'slam_stamp', gain: 0.18 },
      { t: machinesCue, type: 'key_tick', gain: 0.15 },
      { t: consentCue, type: 'terminal_lock', gain: 0.16 },
      { t: killCue - 0.2, type: 'switch_toggle', gain: 0.20 },
      { t: 24.10, type: 'hit_verdict', gain: 0.22 },
      { t: dec29Cue, type: 'slam_stamp', gain: 0.18 },
      { t: km20Cue, type: 'sub_drop', gain: 0.22 },
      { t: hwCue, type: 'boom_soft', gain: 0.22 },
      { t: 35.20, type: 'resolve_tone', gain: 0.16 },
    ],
    qualityCues: [
      ['hook_switch', oneClickCue, 68, 1024, 944, 86],
      ['crazy_why', untilCue, 72, 920, 936, 130],
      ['hall_banner', 7.80, 68, 1024, 944, 86],
      ['share_bars', pct90Cue - 0.1, 68, 896, 944, 240],
      ['three_rules', threeCue, 72, 850, 936, 190],
      ['rule_01', machinesCue - 0.1, 508, 742, 504, 104],
      ['rule_02', consentCue - 0.05, 508, 874, 504, 104],
      ['rule_03', killCue - 0.35, 508, 1006, 504, 104],
      ['real_move', realCue - 0.2, 72, 850, 936, 190],
      ['export_gate', dec29Cue, 68, 1024, 944, 86],
      ['close_abroad', hwCue + 0.05, 72, 960, 936, 125],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.48, bounds })),
  };
}, { screenshots: true });
