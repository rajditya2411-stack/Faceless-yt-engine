// DEXON | China's One-Click Emotion Off Robot Rule & 20 km/h Export Gate
// Voiceover: User's ElevenLabs Habib recording (1.18x speed -> 35.979s, 90 words).
// Design: Stitch Editorial System — #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24).
// Evidence: 100% REAL photos & article screenshots (The Guardian, BBC News, AI Briefing, CC BY 3.0 Unitree Go2). Zero generated B-roll.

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

function drawRuleCol(c, x, y, w, h, idx, title, sub, activeP, accent) {
  fill(c, x, y, w, h, PAL.bgCard);
  c.strokeStyle = activeP > 0.05 ? accent : PAL.border;
  c.lineWidth = activeP > 0.05 ? 2 : 1;
  c.strokeRect(x, y, w, h);
  if (activeP > 0.02) fill(c, x, y, w * activeP, 6, accent);
  fitText(c, idx, x + 20, y + 38, w - 40, `700 18px ${FONT.mono}`, activeP > 0.05 ? accent : PAL.inkSoft);
  c.save();
  c.globalAlpha = Math.max(0.42, activeP);
  fitText(c, title, x + 20, y + 96, w - 40, `850 30px ${FONT.display}`, PAL.ink);
  fitText(c, sub, x + 20, y + 136, w - 40, `700 16px ${FONT.mono}`, activeP > 0.05 ? accent : PAL.inkSoft);
  c.restore();
}

bootEngine(get => {
  const guardianPhoto = get('hook', 'ss-guardian-humanoid.png');
  const bbcPhoto = get('scale', 'ss-bbc-humanoid.png');
  const bbcArticle = get('rules', 'ss-bbc-article.png');
  const exportArticle = get('export_rule', 'ss-aibriefing-article.png');
  const go2Photo = get('export_rule', 'ss-aibriefing-go2.png');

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
      // 1. HOOK — REAL press photo (NOETIX humanoid at World Robot Conference, The Guardian Dec 3 2026)
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.07),
      draw(c, t) {
        photo(c, guardianPhoto, 0.14);
        const w1 = sourceTag(c, { text: 'DEXON / BREAKING', x: 68, y: 26, h: 38, tone: 'cobalt', size: 18 });
        sourceTag(c, { text: 'PHOTO: THE GUARDIAN  /  NOETIX HUMANOID', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });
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
          photo(ctx, bbcPhoto, 0.14);
          const w1 = sourceTag(ctx, { text: 'PHOTO: BBC NEWS  /  DEC 3, 2026', x: 68, y: 26, h: 38, tone: 'dark', size: 17 });
          sourceTag(ctx, { text: 'H1 2026  /  MIIT DATA', x: 68 + w1 + 10, y: 26, h: 38, tone: 'cobalt', size: 17 });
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
      // 5. RULES — REAL BBC headline crop above 3-column live ethics rules
      id: 'rules',
      at: 18.15,
      captionStyle: 'editorial',
      cam: move(1, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'REAL SCREENSHOT  /  BBC NEWS', x: 68, y: 22, h: 36, tone: 'cobalt', size: 17 });
        sourceTag(c, { text: 'MIIT DRAFT STANDARD  /  DEC 3, 2026', x: 68 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 16 });
        // Pure pixel crop of BBC headline card
        const { x, y, w, h } = bbcArticle.crop;
        fill(c, 68, 72, 944, 182, PAL.white);
        const scale = Math.min(932 / w, 174 / h);
        const dw = w * scale, dh = h * scale;
        c.drawImage(bbcArticle.image, x, y, w, h, 68 + (944 - dw) / 2, 72 + (182 - dh) / 2, dw, dh);
        c.strokeStyle = PAL.border;
        c.lineWidth = 2;
        c.strokeRect(68, 72, 944, 182);

        // Bottom 3-column live ethics rules locking on spoken words
        const colW = 300, gap = 22, ry = 278, rh = 178;
        drawRuleCol(c, 68, ry, colW, rh, 'RULE 01', 'Say "machine"', 'ALWAYS-ON ID', beat(t, machinesCue - 0.25, 0.28), PAL.cobalt);
        drawRuleCol(c, 68 + colW + gap, ry, colW, rh, 'RULE 02', 'Ask consent', 'INTIMATE TOUCH', beat(t, consentCue - 0.15, 0.28), PAL.cobalt);
        drawRuleCol(c, 68 + (colW + gap) * 2, ry, colW, rh, 'RULE 03', 'Kill-switch', 'ONE-CLICK OFF', beat(t, killCue - 0.45, 0.28), PAL.vermilion);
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
      // 7. EXPORT RULE — REAL AI Briefing article SS -> shutter -> REAL Unitree Go2 photo (CC BY 3.0)
      id: 'export_rule',
      at: 25.48,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1, 1.07),
      draw(c, t) {
        const drawArticle = (ctx) => {
          photo(ctx, exportArticle, 0.04);
          sourceTag(ctx, { text: 'REAL SCREENSHOT  /  AI BRIEFING (DEC 1, 2026)', x: 68, y: 386, h: 38, tone: 'vermilion', size: 17 });
        };
        const drawGo2 = (ctx) => {
          photo(ctx, go2Photo, 0.14);
          const w1 = sourceTag(ctx, { text: 'MOFCOM + CUSTOMS  /  NO. 63', x: 68, y: 26, h: 38, tone: 'vermilion', size: 18 });
          sourceTag(ctx, { text: 'UNITREE GO2  /  CC BY 3.0', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });
          newsLabel(ctx, {
            text: t >= licenseCue - 0.6 ? 'Export license required' : 'Legged bots ≥ 20 km/h',
            prefix: 'DEC 29',
            statusTag: '≥ 20 KM/H',
            tone: 'vermilion',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, km20Cue - 0.22, 0.30),
          });
        };
        const cutAt = Math.max(dec29Cue + 1.0, km20Cue - 0.18);
        if (t < cutAt) drawArticle(c);
        else if (t < cutAt + 0.22) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, cutAt, cutAt + 0.22), drawArticle, drawGo2, 1);
        else drawGo2(c);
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
      { t: 0.08, type: 'thump_editorial', gain: 0.85 },
      { t: oneClickCue, type: 'switch_toggle', gain: 0.88 },
      { t: offCue, type: 'hit_verdict', gain: 0.82 },
      { t: untilCue, type: 'whoosh_tight', gain: 0.72 },
      { t: k40Cue, type: 'wipe_clean', gain: 0.78 },
      { t: pct90Cue, type: 'data_ping', gain: 0.78 },
      { t: threeCue - 0.05, type: 'slam_stamp', gain: 0.82 },
      { t: machinesCue, type: 'key_tick', gain: 0.68 },
      { t: consentCue, type: 'terminal_lock', gain: 0.72 },
      { t: killCue - 0.2, type: 'switch_toggle', gain: 0.88 },
      { t: 24.10, type: 'hit_verdict', gain: 0.92 },
      { t: dec29Cue, type: 'slam_stamp', gain: 0.82 },
      { t: km20Cue, type: 'sub_drop', gain: 0.90 },
      { t: hwCue, type: 'boom_soft', gain: 0.90 },
      { t: 35.20, type: 'resolve_tone', gain: 0.72 },
    ],
    qualityCues: [
      ['hook_switch', oneClickCue, 68, 1024, 944, 86],
      ['crazy_why', untilCue, 72, 920, 936, 130],
      ['hall_banner', 7.80, 68, 1024, 944, 86],
      ['share_bars', pct90Cue - 0.1, 68, 896, 944, 240],
      ['three_rules', threeCue, 72, 850, 936, 190],
      ['rule_01', machinesCue - 0.1, 68, 934, 300, 178],
      ['rule_02', consentCue - 0.05, 390, 934, 300, 178],
      ['rule_03', killCue - 0.35, 712, 934, 300, 178],
      ['real_move', realCue - 0.2, 72, 850, 936, 190],
      ['export_gate', km20Cue + 0.1, 68, 1024, 944, 86],
      ['close_abroad', hwCue + 0.05, 72, 960, 936, 125],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.48, bounds })),
  };
}, { screenshots: true });
