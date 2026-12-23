// DEXON | GPT-Ada Built a 5x Faster Chip — Locked Behind Voyager
// Voiceover: User's ElevenLabs Habib recording (56.999 s, exact Whisper word alignment).
// Design: Stitch Editorial System (16620435312342537442) — pure B&W + Beige baseline + Cobalt/Vermilion dual signal.
// Rule: Stylised captions ONLY over visuals; open lines ('look', 'rehook', 'ending') use pure kinetic typography.

import { bootEngine } from '../core/engine.js';
import { L, wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, print, sourceTag, newsLabel, resultType, wideCamera } from '../core/dexon-news.js';
import { releaseBrief, workflowTrace, benchmarkComparison, sourceVerdict } from '../core/dexon-widgets.js';
import { kineticVerdictSplit, kineticStrikeReplace } from '../core/dexon-stage.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { drawScreenshot } from '../core/screenshots.js';
import { seg } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const photo = (c, a) => {
  const { x, y, w, h } = a.crop;
  c.drawImage(a.image, x, y, w, h, 0, 0, 1080, 607.5);
};

bootEngine(get => {
  const press = get('hook');
  const game = get('critterz');
  const specShot = get('spec');
  const proofToms = get('proof', 'toms-90-linux.png');
  const layout = get('proof', 'layout.png');
  const sysCyber = get('gate', 'syscard-cyber.png');
  const partners = get('gate', 'toms-partners.png');
  const sysInvite = get('gate', 'ada2.png');

  // Exact Whisper-aligned cues (avoiding estimated word indices where possible).
  const workingCue = wordCue('working', 0);       // 2.50
  const playCue = wordCue('playable', 1);         // 9.36
  const coolCue = wordCue("That's", 1);           // 11.00
  const deeperCue = wordCue('deeper.', 2);        // 12.24
  const writtenCue = wordCue('written', 3);       // 15.84
  const areaCue = wordCue('area', 3);             // 17.16
  const riscCue = wordCue('designed', 3);         // 18.36
  const ninetyCue = wordCue('Ninety', 4);         // 20.76
  const linuxCue = wordCue('booted', 4);          // 24.08
  const avgCue = wordCue('averaged', 4);          // 25.90
  const doubleCue = wordCue('Over', 4);           // 29.33
  const whyCue = wordCue('why', 5);               // 35.96
  const insideCue = wordCue('inside', 5);         // 36.60
  const cyberCue = wordCue('hit', 6);             // 40.98
  const critCue = wordCue('Critical', 6);         // 42.12
  const noApiCue = wordCue('So', 6);              // 44.42
  const partnerCue = wordCue('Only', 6);          // 47.76
  const chipsEndCue = wordCue('chips', 7);        // 53.80
  const isntCue = wordCue("isn't", 7);            // 54.10
  const yetCue = wordCue('yet.', 7);              // 55.24
  const inviteCue = wordCue("It's", 7);           // 55.84

  const scenes = [
    {
      // 1. HOOK — VISUAL (releaseBrief v2 -> Tom's Hardware headline flash)
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.05),
      draw(c, t) {
        if (t < workingCue) {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          sourceTag(c, { text: 'DEXON / BREAKING', x: 68, y: 38, h: 42, tone: 'cobalt', size: 20 });
          releaseBrief(c, { x: 68, y: 118, w: 944 }, {
            source: 'OPENAI / VOYAGER',
            title: 'GPT-Ada',
            version: 'DEC 21, 2026',
            capability: '64-bit RISC-V core',
            status: 'INVITE ONLY',
          });
        } else {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          const a = press.crop;
          c.drawImage(press.image, a.x, a.y, a.w, a.h, 68, 86, 944, 396);
          const w1 = sourceTag(c, { text: "TOM'S HARDWARE", x: 68, y: 24, h: 42, tone: 'dark', size: 20 });
          sourceTag(c, { text: 'GPT-ADA', x: 68 + w1 + 12, y: 24, h: 42, tone: 'cobalt', size: 20 });
        }
      },
    },
    {
      // 2. CRITTERZ — VISUAL (demo.png B-roll + newsLabel swap)
      id: 'critterz',
      at: L(1),
      captionStyle: 'editorial',
      cam: move(1.06, 1),
      draw(c, t) {
        photo(c, game);
        sourceTag(c, { text: "OPENAI / VIA TOM'S HARDWARE", x: 68, y: 28, h: 42, tone: 'dark', size: 20 });
        if (t < playCue) {
          newsLabel(c, { text: 'CRITTERZ FILM', statusTag: 'INPUT', tone: 'beige', x: 68, y: 368, maxW: 944, p: 1 });
        } else if (t < coolCue) {
          newsLabel(c, {
            text: 'TO PLAYABLE 3D GAME',
            prefix: 'FILM',
            statusTag: 'DEMO',
            tone: 'cobalt',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, playCue, 0.30),
          });
        } else {
          newsLabel(c, {
            text: "THAT'S COOL.",
            statusTag: 'NOT THE LEAD',
            tone: 'beige',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, coolCue, 0.22),
          });
        }
      },
    },
    {
      // 3. LOOK DEEPER — OPEN LINE (NO filler, NO caption bar -> pure kinetic type)
      id: 'look',
      at: L(2),
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p = SNAP_EASE(seg(t, L(2), L(2) + 0.14));
        const u = SNAP_EASE(seg(t, deeperCue, deeperCue + 0.22));
        c.save();
        c.beginPath();
        c.rect(60, 180, 960, 200);
        c.clip();
        fitText(c, 'Look deeper.', 72, 330 + (1 - p) * 44, 936, `850 116px ${FONT.display}`, PAL.ink);
        c.restore();
        if (u > 0) fill(c, 72, 356, 620 * u, 6, PAL.cobalt);
      },
    },
    {
      // 4. SPEC — VISUAL (toms-90-linux.png zooming written spec -> area cap -> 64-bit RISC-V core)
      id: 'spec',
      at: L(3),
      captionStyle: 'editorial',
      cam: move(1, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
        const w1 = sourceTag(c, { text: "TOM'S HARDWARE", x: 68, y: 24, h: 42, tone: 'dark', size: 20 });
        if (t < areaCue) {
          sourceTag(c, { text: 'ZOOM: WRITTEN SPEC', x: 68 + w1 + 12, y: 24, h: 42, tone: 'cobalt', size: 20 });
          print(c, 'From a written spec', 68, 160, 78, 920, PAL.bg);
          drawScreenshot(c, specShot, { x: 48, y: 192, w: 984, h: 274 }, {
            focus: [260, 480, 920, 145],
            markRect: [366, 540, 304, 24],
            progress: beat(t, writtenCue - 0.15, 0.55),
            source: '',
            tone: 'cobalt',
          });
        } else if (t < riscCue) {
          sourceTag(c, { text: 'CONSTRAINT: AREA CAP', x: 68 + w1 + 12, y: 24, h: 42, tone: 'cobalt', size: 20 });
          print(c, 'Strict area limit', 68, 160, 78, 920, PAL.bg);
          drawScreenshot(c, specShot, { x: 48, y: 192, w: 984, h: 274 }, {
            focus: [260, 596, 920, 145],
            markRect: [368, 690, 214, 24],
            progress: beat(t, areaCue - 0.1, 0.48),
            source: '',
            tone: 'cobalt',
          });
        } else {
          sourceTag(c, { text: '64-BIT RV64GC', x: 68 + w1 + 12, y: 24, h: 42, tone: 'cobalt', size: 20 });
          print(c, '64-bit RISC-V core', 68, 160, 78, 920, PAL.bg);
          drawScreenshot(c, specShot, { x: 48, y: 192, w: 984, h: 274 }, {
            focus: [260, 466, 920, 130],
            markRect: [772, 504, 196, 24],
            progress: beat(t, riscCue - 0.08, 0.55),
            source: '',
            tone: 'cobalt',
          });
        }
      },
    },
    {
      // 5. PROOF — VISUAL (90% screenshot -> 3-step workflowTrace -> shutter -> 3-bar benchmark -> hero 5.0×)
      id: 'proof',
      at: L(4),
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.05, 1),
      draw(c, t) {
        const drawNinety = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(ctx, { text: "TOM'S HARDWARE", x: 68, y: 24, h: 42, tone: 'dark', size: 20 });
          sourceTag(ctx, { text: 'SPIKE SIMULATOR: 90%', x: 68 + w1 + 12, y: 24, h: 42, tone: 'cobalt', size: 20 });
          print(ctx, '90% passed every check', 68, 160, 74, 920, PAL.bg);
          drawScreenshot(ctx, proofToms, { x: 48, y: 192, w: 984, h: 274 }, {
            focus: [260, 560, 920, 145],
            markRect: [1008, 608, 52, 26],
            progress: beat(t, ninetyCue + 0.05, 0.55),
            source: '',
            tone: 'cobalt',
          });
        };
        const drawTrace = (ctx) => {
          photo(ctx, layout);
          fill(ctx, 0, 0, 1080, 608, 'rgba(17,17,16,0.90)');
          sourceTag(ctx, { text: 'OPENAI TEST / ILLUSTRATIVE BACKDROP', x: 68, y: 28, h: 40, tone: 'dark', size: 19 });
          workflowTrace(ctx, { x: 68, y: 158, w: 944 }, {
            steps: [
              { kicker: '01', title: 'INPUT SPEC', detail: 'WRITTEN RV64GC' },
              { kicker: '02 / ACTIVE', title: 'GENERATED RTL', detail: '64-BIT CORE' },
              { kicker: '03 / VERIFIED', title: 'LINUX BOOT', detail: 'IN SIMULATION' },
            ],
            status: 'VERIFIED',
            progress: beat(t, linuxCue, 0.95),
            tone: 'cobalt',
          });
        };
        const drawBars = (ctx) => {
          photo(ctx, layout);
          fill(ctx, 0, 0, 1080, 608, 'rgba(17,17,16,0.90)');
          sourceTag(ctx, { text: 'OPENAI TEST / LAYOUT ILLUSTRATION', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          benchmarkComparison(ctx, { x: 68, y: 78, w: 944 }, {
            unit: '×',
            maximum: 5,
            test: { label: 'GPT-Ada (64-bit)', value: 5.0 },
            vendor: { label: 'GPT-6.3 Astra', value: 2.1 },
            reference: { label: 'Reference Core', value: 1.0 },
            tone: 'cobalt',
            progress: beat(t, avgCue, 1.15),
          });
        };
        const drawHero = (ctx) => {
          photo(ctx, layout);
          resultType(ctx, {
            value: '5.0×',
            measure: 'Estimated CPU throughput',
            comparison: 'GPT-6.3 Astra  2.1×',
            badge: 'PASSING DESIGNS / VS REFERENCE CORE',
            tone: 'cobalt',
            p: beat(t, doubleCue, 0.36),
          });
          sourceTag(ctx, { text: 'OPENAI TEST / LAYOUT ILLUSTRATION', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
        };

        if (t < linuxCue) drawNinety(c);
        else if (t < avgCue) drawTrace(c);
        else if (t < avgCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, avgCue, avgCue + 0.24), drawTrace, drawBars, 1);
        else if (t < doubleCue) drawBars(c);
        else if (t < doubleCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, doubleCue, doubleCue + 0.24), drawBars, drawHero, 1);
        else drawHero(c);
      },
    },
    {
      // 6. HOURGLASS REHOOK — OPEN LINE (NO filler, NO caption bar -> pure kinetic flip)
      id: 'rehook',
      at: L(5),
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        if (t < whyCue) {
          const p = SNAP_EASE(seg(t, L(5), L(5) + 0.16));
          fitText(c, 'So if it can already', 72, 260 + (1 - p) * 26, 936, `700 66px ${FONT.display}`, PAL.inkSoft);
          fitText(c, 'design chips like that,', 72, 348 + (1 - p) * 26, 936, `850 78px ${FONT.display}`, PAL.ink);
          fill(c, 72, 378, 620 * SNAP_EASE(seg(t, L(5) + 0.6, whyCue - 0.1)), 5, PAL.cobalt);
        } else {
          kineticVerdictSplit(c, t, {
            x: 72,
            y: 254,
            w: 936,
            lead: "why isn't it",
            body: 'inside your ChatGPT?',
            highlight: 'ChatGPT?',
            cueRule: whyCue,
            cueBody: insideCue - 0.15,
            tone: 'vermilion',
          });
        }
      },
    },
    {
      // 7. GATE — VISUAL (ada2 invite -> syscard 2.1.2 Critical cyber -> sourceVerdict -> toms partners)
      id: 'gate',
      at: L(6),
      captionStyle: 'editorial',
      cam: move(1, 1.05),
      draw(c, t) {
        if (t < cyberCue) {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          drawScreenshot(c, sysInvite, { x: 48, y: 78, w: 984, h: 400 }, {
            focus: [1450, 621, 400, 225],
            markRect: [1520, 699, 167, 28],
            progress: beat(t, L(6), 0.9),
            source: '',
            tone: 'vermilion',
          });
          newsLabel(c, { text: 'THE VOYAGER GATE', statusTag: 'INVITE ONLY', tone: 'vermilion', x: 68, y: 368, maxW: 944, p: beat(t, L(6) + 0.45, 0.28) });
          const cw1 = sourceTag(c, { text: 'OPENAI / SYSTEM CARD', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'GATED ACCESS', x: 68 + cw1 + 12, y: 24, h: 40, tone: 'vermilion', size: 19 });
        } else if (t < noApiCue) {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          const cw1 = sourceTag(c, { text: 'OPENAI / SYSTEM CARD', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'SEC. 2.1.2: CRITICAL', x: 68 + cw1 + 12, y: 24, h: 40, tone: 'vermilion', size: 19 });
          print(c, 'Critical cyber threshold', 68, 158, 72, 920, PAL.bg);
          drawScreenshot(c, sysCyber, { x: 48, y: 186, w: 984, h: 280 }, {
            focus: [655, 510, 1130, 142],
            markRect: [1482, 566, 238, 34],
            progress: beat(t, critCue - 0.35, 0.65),
            source: '',
            tone: 'vermilion',
          });
        } else if (t < partnerCue) {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          const cw1 = sourceTag(c, { text: 'OPENAI / SYSTEM CARD', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'ACCESS RESTRICTED', x: 68 + cw1 + 12, y: 24, h: 40, tone: 'vermilion', size: 19 });
          sourceVerdict(c, { x: 68, y: 170, w: 944 }, {
            source: 'THE VOYAGER GATE / SEC. 2.1.2',
            verdict: 'No public API. No Plus tier.',
            caveat: 'CAVEAT: CRITICAL CYBER THRESHOLD',
            date: 'DEC 2026',
            tone: 'vermilion',
            progress: beat(t, noApiCue, 0.45),
          });
        } else {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          const cw1 = sourceTag(c, { text: "TOM'S HARDWARE", x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'FIRST PARTNERS', x: 68 + cw1 + 12, y: 24, h: 40, tone: 'vermilion', size: 19 });
          print(c, 'AMD, Epic Games & Shopify', 68, 158, 68, 920, PAL.bg);
          drawScreenshot(c, partners, { x: 48, y: 186, w: 984, h: 280 }, {
            focus: [260, 580, 920, 130],
            markRect: [696, 646, 298, 26],
            progress: beat(t, partnerCue + 0.4, 0.65),
            source: '',
            tone: 'vermilion',
          });
        }
      },
    },
    {
      // 8. ENDING — OPEN LINE (NO filler, NO caption bar -> Vermilion strike/stamp loop)
      id: 'ending',
      at: L(7),
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        if (t < isntCue) {
          const p = SNAP_EASE(seg(t, L(7), L(7) + 0.16));
          fitText(c, 'The model designing', 72, 260 + (1 - p) * 26, 936, `700 66px ${FONT.display}`, PAL.inkSoft);
          fitText(c, "tomorrow's chips", 72, 352 + (1 - p) * 26, 936, `850 88px ${FONT.display}`, PAL.ink);
          const u = SNAP_EASE(seg(t, chipsEndCue - 0.1, chipsEndCue + 0.25));
          if (u > 0) fill(c, 72, 378, 490 * u, 5, PAL.cobalt);
        } else {
          kineticStrikeReplace(c, t, {
            x: 72,
            y: 256,
            w: 936,
            before: "Isn't shipping to you yet.",
            after: "It's invite-only.",
            cueStrike: yetCue - 0.35,
            cueSwap: inviteCue,
            tone: 'vermilion',
            tag: 'THE VOYAGER GATE  /  DEC 2026',
          });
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
    cues: [workingCue, playCue, L(2), writtenCue, areaCue, riscCue, ninetyCue, linuxCue, avgCue, doubleCue, whyCue, L(6), cyberCue, noApiCue, partnerCue, isntCue, inviteCue].map(t => ({ t, type: 'click', gain: 0.08 })),
    qualityCues: [
      ['brief', 0.15, 68, 774, 944, 256],
      ['headline', workingCue, 68, 742, 944, 396],
      ['critterz', playCue - 0.02, 68, 1024, 920, 90],
      ['look', deeperCue - 0.04, 72, 870, 800, 160],
      ['spec', writtenCue - 0.1, 48, 848, 984, 274],
      ['area', areaCue, 48, 848, 984, 274],
      ['risc', riscCue, 48, 848, 984, 274],
      ['ninety', ninetyCue + 0.05, 48, 848, 984, 274],
      ['trace', linuxCue, 68, 814, 944, 236],
      ['bars', avgCue, 68, 734, 944, 404],
      ['hero', doubleCue, 54, 870, 520, 190],
      ['rehook', whyCue, 72, 840, 900, 220],
      ['gate', L(6) + 0.45, 68, 1024, 900, 90],
      ['cyber', critCue - 0.25, 48, 842, 984, 280],
      ['verdict', noApiCue, 68, 826, 944, 210],
      ['partners', partnerCue + 0.35, 48, 842, 984, 280],
      ['ending', inviteCue, 72, 850, 900, 220],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.48, bounds })),
  };
}, { screenshots: true });
