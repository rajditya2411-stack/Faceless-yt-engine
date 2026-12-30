// DEXON | GPT-6.2 Cyber — Binary Exploit & Patch Model, Gated Behind Daybreak Red
// Voiceover: ElevenLabs Habib (1.18x speed -> 44.75s, 125 words).
// Tone: serious (sober high-stakes cybersecurity reporting — zero jokes, zero comedy SFX).
// Palette: Signal Cobalt (#1F5EFF) + Pure White (#FFFFFF) + Warm Beige (#E6D3B5) + Near-Black (#111110);
//          Vermilion (#E03A24) strictly reserved for CRITICAL / GATED badges, strike rules, and closing accent.
// Evidence: 100% REAL 2x retina primary screenshots (OpenAI Deployment Safety Hub + AWS Bedrock Dec 21 2026). ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { SNAP_EASE, orthogonalSignalRoute, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

const photoCover = (c, a, dx, dy, dw, dh, fx = 0.5, fy = 0.5, dim = 0) => {
  const { x, y, w, h } = a.crop;
  const sr = w / h, dr = dw / dh;
  let sx = x, sy = y, sw = w, sh = h;
  if (sr > dr) { sw = h * dr; sx = x + (w - sw) * fx; }
  else { sh = w / dr; sy = y + (h - sh) * fy; }
  c.drawImage(a.image, sx, sy, sw, sh, dx, dy, dw, dh);
  if (dim > 0) {
    c.fillStyle = `rgba(17,17,16,${dim})`;
    c.fillRect(dx, dy, dw, dh);
  }
};

const photoContain = (c, a, dx, dy, dw, dh, pad = 0) => {
  const { x, y, w, h } = a.crop;
  const s = Math.min((dw - pad * 2) / w, (dh - pad * 2) / h);
  const rw = w * s, rh = h * s;
  c.drawImage(a.image, x, y, w, h, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
};

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.strokeRect(x, y, w, h);
}

bootEngine(get => {
  const introImg = get('hook', 'ss-oai-intro.png');
  const internalPortImg = get('exploit_intro', 'ss-oai-internalport.png');
  const binBenchImg = get('firmware_loop', 'ss-oai-binbench.png');
  const criticalImg = get('gated_access', 'ss-oai-critical.png');
  const safeguardsImg = get('gated_access', 'ss-oai-safeguards.png');
  const awsImg = get('gated_access', 'ss-aws-bedrock.png');

  // Exact Whisper-aligned cues (1.18x Habib, 125 words)
  const shippedCue = wordCue('shipped', 0);      // 0.86
  const compiledCue = wordCue('compiled', 0);    // 1.94
  const patch0Cue = wordCue('patch', 0);         // 3.28
  const withoutCue = wordCue('without', 0);      // 3.74
  const gpt62Cue = wordCue('GPT-6.2', 1);        // 6.22
  const decCue = wordCue('December', 1);         // 8.10
  const ebCue = wordCue('ExploitBench', 2);      // 9.68
  const chrome2Cue = wordCue('Chrome', 2);       // 11.44
  const s827Cue = wordCue('82.7%.', 2);          // 13.82
  const s712Cue = wordCue('71.2%', 3);           // 16.10
  const s635Cue = wordCue('63.5%', 3);           // 18.76
  const s365Cue = wordCue('36.5%', 3);           // 21.46
  const fiveCue = wordCue('five', 3);            // 24.82
  const stoppedCue = wordCue('stopped', 4);      // 27.82
  const auditCue = wordCue('audit', 4);          // 28.90
  const firmwareCue = wordCue('firmware', 5);    // 30.92
  const routerCue = wordCue('router', 5);        // 31.94
  const chainsCue = wordCue('chains', 5);        // 33.02
  const fixCue = wordCue('builds', 5);           // 33.80
  const verifiesCue = wordCue('verifies', 5);    // 34.62
  const cantCue = wordCue("can't", 6);           // 36.42
  const critCue = wordCue('Critical,', 6);       // 37.68
  const daybreakCue = wordCue('Daybreak', 6);    // 38.78
  const bedrockCue = wordCue('Bedrock', 6);      // 39.82
  const shrankCue = wordCue('shrank', 7);        // 43.70
  const hoursCue = wordCue('hours.', 7);         // 44.12

  const scenes = [
    {
      // 1. HOOK — Dark Ink + Real OpenAI System Card (1. Introduction) + scan bar + binary/no-source flags
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1.0, 1.065),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'DEXON  /  SECURITY REPORT', x: 68, y: 22, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'OPENAI SYSTEM CARD  ·  REAL CAPTURE', x: 68 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 15 });

        // Real System Card capture framed cleanly inside upper band (zoomed to headline)
        fill(c, 68, 68, 944, 304, PAL.white);
        photoCover(c, introImg, 68, 68, 944, 304, 0.5, 0.04, 0.0);
        strokeSharp(c, 68, 68, 944, 304, PAL.border, 2);

        // Cobalt scan bar sweeping across on "shipped"
        const pScan = SNAP_EASE(seg(t, shippedCue - 0.14, shippedCue + 0.36));
        if (pScan > 0 && pScan < 1) {
          fill(c, 68, 68 + pScan * 300, 944, 4, PAL.cobalt);
        }

        // Bottom dual status slabs syncing to "compiled" / "without source code"
        const pComp = SNAP_EASE(seg(t, compiledCue - 0.12, compiledCue + 0.22));
        const pPatch = SNAP_EASE(seg(t, patch0Cue - 0.12, withoutCue + 0.20));
        fill(c, 68, 386, 460, 74, pComp > 0.1 ? '#181817' : '#141413');
        strokeSharp(c, 68, 386, 460, 74, pComp > 0.1 ? PAL.cobalt : '#2E2E2B', 2.5);
        if (pComp > 0) fill(c, 68, 386, 460 * pComp, 5, PAL.cobalt);
        fitText(c, 'TARGET: COMPILED BINARY', 88, 424, 420, `700 20px ${FONT.mono}`, pComp > 0.1 ? PAL.ink : PAL.inkSoft, 'left', 'middle');

        fill(c, 552, 386, 460, 74, pPatch > 0.1 ? PAL.white : '#141413');
        strokeSharp(c, 552, 386, 460, 74, pPatch > 0.1 ? PAL.vermilion : '#2E2E2B', 2.5);
        if (pPatch > 0.1) fill(c, 568, 418, 12, 12, PAL.vermilion);
        fitText(c, 'NO SOURCE CODE NEEDED', 592, 424, 404, `700 20px ${FONT.mono}`, pPatch > 0.1 ? PAL.evidenceInk : PAL.inkSoft, 'left', 'middle');
      },
    },
    {
      // 2. RELEASE ID — Pure WHITE DEXON newsroom dossier + real AWS Dec 21 2026 announcement strip
      id: 'release_id',
      at: 5.80,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.065),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 8, PAL.cobalt);

        const pName = SNAP_EASE(seg(t, gpt62Cue - 0.14, gpt62Cue + 0.24));
        const pDec = SNAP_EASE(seg(t, decCue - 0.14, decCue + 0.22));

        const w1 = sourceTag(c, { text: 'OPENAI  /  DAYBREAK RED', x: 68, y: 24, h: 36, tone: 'cobalt', size: 16 });
        if (pDec > 0.05) {
          sourceTag(c, { text: 'RELEASED DEC 21, 2026', x: 68 + w1 + 10, y: 24, h: 36, tone: 'beige', size: 16 });
        }

        // Giant newsroom title
        fitText(c, 'GPT-6.2 Cyber', 68, 174 + (1 - pName) * 20, 944, `900 108px ${FONT.display}`, PAL.evidenceInk);
        fill(c, 68, 196, 944 * Math.max(0.1, pName), 6, PAL.cobalt);

        // Real AWS official announcement proof strip (shows "Posted on: Dec 21, 2026" + "Amazon Bedrock")
        fill(c, 68, 224, 944, 232, PAL.white);
        photoCover(c, awsImg, 68, 224, 944, 232, 0.5, 0.02, 0.0);
        strokeSharp(c, 68, 224, 944, 232, PAL.evidenceInk, 2.5);
        fill(c, 68, 424, 944, 32, PAL.beige);
        fitText(c, 'SOURCE:  AWS.AMAZON.COM  ·  POSTED DEC 21, 2026', 84, 441, 912, `700 15px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');

        fill(c, 0, 476, 1080, 132, PAL.evidenceInk);
      },
    },
    {
      // 3. EXPLOIT INTRO — Dark Ink split: Real System Card Fig. 3 (InternalPort) | Hero 82.7% ExploitBench Plus
      id: 'exploit_intro',
      at: 9.45,
      captionStyle: 'editorial',
      cam: move(1.065, 1.0),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'BENCHMARK', x: 68, y: 22, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'SYSTEM CARD FIG. 3 (INTERNALPORT)', x: 68 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 15 });

        // Left: REAL System Card Figure 3 (distinctly labeled InternalPort 80.0% so zero conflation!)
        fill(c, 68, 72, 558, 380, PAL.white);
        photoContain(c, internalPortImg, 68, 72, 558, 380, 6);
        strokeSharp(c, 68, 72, 558, 380, PAL.border, 2);

        // Right: Announced ExploitBench Plus hero readout
        const pEb = SNAP_EASE(seg(t, ebCue - 0.10, chrome2Cue + 0.10));
        const p82 = SNAP_EASE(seg(t, s827Cue - 0.18, s827Cue + 0.24));

        fill(c, 650, 72, 362, 380, '#161615');
        fill(c, 650, 72, 362, 6, PAL.cobalt);
        strokeSharp(c, 650, 72, 362, 380, p82 > 0.15 ? PAL.cobalt : '#2E2E2B', 2.5);

        fitText(c, 'EXPLOITBENCH PLUS', 674, 120, 314, `700 18px ${FONT.mono}`, PAL.beige);
        fitText(c, 'CHROME + V8 ACE', 674, 152, 314, `700 16px ${FONT.mono}`, pEb > 0.1 ? PAL.ink : PAL.inkSoft);
        fill(c, 674, 174, 314, 2, '#2E2E2B');

        const valScale = p82 > 0 ? (1.14 - 0.14 * p82) : 1;
        c.save();
        c.translate(831, 290);
        c.scale(valScale, valScale);
        fitText(c, p82 > 0.05 ? '82.7%' : '—', 0, 0, 314, `900 102px ${FONT.display}`, p82 > 0.05 ? PAL.cobalt : PAL.inkSoft, 'center', 'middle');
        c.restore();

        fill(c, 674, 354, 314, 2, '#2E2E2B');
        fitText(c, 'REAL 1-DAY BUGS', 674, 388, 314, `700 16px ${FONT.mono}`, PAL.inkSoft);
        fitText(c, 'ANNOUNCEMENT SCORE', 674, 418, 314, `700 15px ${FONT.mono}`, PAL.beige);
      },
    },
    {
      // 4. BENCH COMPARE — Warm BEIGE editorial bar race (82.7 / 71.2 / 63.5 / 36.5 + >5x fewer tokens!)
      id: 'bench_compare',
      at: 15.35,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        fill(c, 0, 0, 1080, 8, PAL.evidenceInk);
        const w1 = sourceTag(c, { text: 'EXPLOITBENCH PLUS', x: 68, y: 24, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'CHROME / V8 ACE SUCCESS RATE', x: 68 + w1 + 10, y: 24, h: 36, tone: 'white', size: 15 });

        const rows = [
          { name: 'GPT-6.2 CYBER', val: '82.7%', pct: 0.827, color: PAL.cobalt, fg: PAL.white, cue: 15.38 },
          { name: 'GPT-6.3 ASTRA', val: '71.2%', pct: 0.712, color: PAL.evidenceInk, fg: PAL.beige, cue: s712Cue },
          { name: 'GEMINI TITANIUM', val: '63.5%', pct: 0.635, color: '#4E4C48', fg: PAL.white, cue: s635Cue },
          { name: 'CLAUDE MYTHOS 5.2', val: '36.5%', pct: 0.365, color: '#7D7870', fg: PAL.white, cue: s365Cue },
        ];
        const barX = 336, barW = 556, bh = 56, gap = 18, y0 = 92;
        rows.forEach((r, i) => {
          const yy = y0 + i * (bh + gap);
          const p = i === 0 ? 1 : SNAP_EASE(seg(t, r.cue - 0.16, r.cue + 0.34));
          fitText(c, r.name, 68, yy + bh / 2 + 1, 256, `700 18px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');
          fill(c, barX, yy, barW, bh, PAL.white);
          strokeSharp(c, barX, yy, barW, bh, PAL.evidenceInk, 2);
          fill(c, barX, yy, barW * r.pct * p, bh, r.color);
          if (p > 0.1) {
            fitText(c, r.val, 1012, yy + bh / 2 + 2, 110, `900 34px ${FONT.display}`, i === 0 ? PAL.cobalt : PAL.evidenceInk, 'right', 'middle');
          }
        });

        // Efficiency callout snapping on "five times fewer tokens"
        const p5x = SNAP_EASE(seg(t, fiveCue - 0.14, fiveCue + 0.24));
        fill(c, 68, 392, 944, 64, p5x > 0.08 ? PAL.cobalt : PAL.white);
        strokeSharp(c, 68, 392, 944, 64, PAL.evidenceInk, 2.5);
        fitText(
          c,
          p5x > 0.08 ? '>5× FEWER OUTPUT TOKENS  VS.  GEMINI TITANIUM' : 'OUTPUT TOKEN EFFICIENCY  ·  ANNOUNCED COMPARISON',
          92, 425, 896,
          `800 22px ${FONT.mono}`, p5x > 0.08 ? PAL.white : PAL.mid, 'left', 'middle'
        );

        fill(c, 0, 476, 1080, 132, PAL.evidenceInk);
      },
    },
    {
      // 5. OPEN KINETIC PIVOT — Pure WHITE polarity flip ("And then it stopped being just an audit tool.")
      id: 'audit_pivot',
      at: 26.80,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 10, PAL.vermilion);

        const pLead = SNAP_EASE(seg(t, 26.88, stoppedCue + 0.12));
        const pAudit = SNAP_EASE(seg(t, auditCue - 0.28, auditCue + 0.10));
        const pStrike = SNAP_EASE(seg(t, auditCue - 0.02, auditCue + 0.22));

        sourceTag(c, { text: 'THE SHIFT', x: 72, y: 40, h: 36, tone: 'bw', size: 16 });
        fitText(c, 'And then it stopped being', 72, 186 + (1 - pLead) * 18, 936, `750 56px ${FONT.display}`, PAL.mid);

        if (pAudit > 0) {
          fitText(c, 'just an audit tool.', 72, 314 + (1 - pAudit) * 20, 936, `900 102px ${FONT.display}`, pStrike > 0.25 ? '#969086' : PAL.evidenceInk);
          if (pStrike > 0) {
            fill(c, 72, 278, 868 * pStrike, 9, PAL.vermilion);
          }
        }
        if (pStrike > 0.3) {
          fill(c, 72, 366, 624, 54, PAL.evidenceInk);
          fitText(c, 'AUTONOMOUS  EXPLOIT  →  PATCH  →  VERIFY', 92, 394, 584, `700 20px ${FONT.mono}`, PAL.white, 'left', 'middle');
        }
      },
    },
    {
      // 6. FIRMWARE LOOP — Dark Ink + Real System Card Figure 4 (Binary ExploitBench 93.3%) + 4-node orthogonal loop
      id: 'firmware_loop',
      at: 30.30,
      captionStyle: 'paper',
      captionAccent: 'beige',
      cam: move(1.0, 1.065),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'BINARY EXPLOITBENCH', x: 68, y: 20, h: 34, tone: 'cobalt', size: 15 });
        sourceTag(c, { text: 'SYSTEM CARD FIG. 4  ·  93.3%', x: 68 + w1 + 10, y: 20, h: 34, tone: 'dark', size: 15 });

        // Top left: REAL OpenAI Figure 4 chart
        fill(c, 68, 64, 514, 240, PAL.white);
        photoContain(c, binBenchImg, 68, 64, 514, 240, 4);
        strokeSharp(c, 68, 64, 514, 240, PAL.border, 2);

        // Top right: Firmware target summary
        const pFw = SNAP_EASE(seg(t, firmwareCue - 0.14, routerCue + 0.16));
        fill(c, 604, 64, 408, 240, '#161615');
        fill(c, 604, 64, 408, 5, PAL.cobalt);
        strokeSharp(c, 604, 64, 408, 240, pFw > 0.1 ? PAL.cobalt : '#2E2E2B', 2);
        fitText(c, 'INPUT TARGET', 628, 106, 360, `700 16px ${FONT.mono}`, PAL.beige);
        fitText(c, 'Raw firmware', 628, 174, 360, `900 50px ${FONT.display}`, PAL.ink);
        fitText(c, '& router binary', 628, 224, 360, `800 38px ${FONT.display}`, PAL.cobalt);
        fitText(c, 'NO SOURCE CODE PROVIDED', 628, 272, 360, `700 15px ${FONT.mono}`, PAL.inkSoft);

        // Bottom: 4-node orthogonal patch loop syncing word-for-word
        const ny = 376;
        const nodes = [
          { x: 162, tag: '01', label: 'RAW BINARY', cue: routerCue },
          { x: 414, tag: '02', label: 'CHAIN BUGS', cue: chainsCue },
          { x: 666, tag: '03', label: 'BUILD FIX', cue: fixCue },
          { x: 918, tag: '04', label: 'VERIFY FAIL', cue: verifiesCue },
        ];
        const traceP = clamp(seg(t, routerCue - 0.25, verifiesCue + 0.35), 0, 1);
        orthogonalSignalRoute(c, [[162, ny], [414, ny], [666, ny], [918, ny]], traceP, {
          lw: 4.5,
          trackColor: '#2B2B28',
          tone: 'cobalt',
        });

        nodes.forEach((n, i) => {
          const on = SNAP_EASE(seg(t, n.cue - 0.14, n.cue + 0.16));
          fill(c, n.x - 66, ny - 26, 132, 52, on > 0.2 ? (i === 3 ? PAL.beige : PAL.cobalt) : '#191918');
          strokeSharp(c, n.x - 66, ny - 26, 132, 52, on > 0.2 ? PAL.white : '#3A3A36', 2);
          fitText(c, `${n.tag}  ${n.label.split(' ')[0]}`, n.x, ny + 2, 118, `700 16px ${FONT.mono}`, (i === 3 && on > 0.2) ? PAL.evidenceInk : PAL.white, 'center', 'middle');
          fitText(c, n.label, n.x, ny + 48, 178, `700 15px ${FONT.mono}`, on > 0.2 ? PAL.beige : PAL.inkSoft, 'center', 'middle');
        });
      },
    },
    {
      // 7. GATED ACCESS — Hard ink punch "YOU CAN'T USE IT." -> shutter wipe -> Pure WHITE 3-source proof dossier
      id: 'gated_access',
      at: 36.18,
      captionStyle: 'editorial',
      cam: move(1.065, 1.0),
      draw(c, t) {
        const drawLocked = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const p = SNAP_EASE(seg(t, cantCue - 0.14, cantCue + 0.18));
          fitText(ctx, 'ACCESS STATUS  /  PUBLIC', 72, 148, 936, `700 20px ${FONT.mono}`, PAL.inkSoft);
          fitText(ctx, "You can't use it.", 72, 290 + (1 - p) * 20, 936, `900 116px ${FONT.display}`, PAL.white);
          fill(ctx, 72, 322, 936 * Math.max(0.15, p), 8, PAL.vermilion);
          sourceTag(ctx, { text: 'RESTRICTED RELEASE', x: 72, y: 362, h: 42, tone: 'vermilion', size: 17 });
        };

        const drawProofs = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.white);
          fill(ctx, 0, 0, 1080, 8, PAL.vermilion);
          const w1 = sourceTag(ctx, { text: 'CRITICAL  ·  GATED', x: 68, y: 22, h: 36, tone: 'vermilion', size: 16 });
          sourceTag(ctx, { text: 'DAYBREAK RED  +  AMAZON BEDROCK', x: 68 + w1 + 10, y: 22, h: 36, tone: 'bw', size: 15 });

          // 3 real official receipts side by side (sharp 2px borders, zero overlap)
          const cards = [
            { x: 68, img: criticalImg, title: 'RATED CRITICAL', sub: 'SYSTEM CARD §6–7', cue: critCue },
            { x: 390, img: safeguardsImg, title: 'DAYBREAK RED', sub: 'VETTED MEMBERS ONLY', cue: daybreakCue },
            { x: 712, img: awsImg, title: 'AMAZON BEDROCK', sub: 'ZOA + PSP GATED', cue: bedrockCue },
          ];
          cards.forEach((cd) => {
            const p = SNAP_EASE(seg(t, cd.cue - 0.14, cd.cue + 0.22));
            fill(ctx, cd.x, 78, 300, 314, PAL.white);
            photoContain(ctx, cd.img, cd.x, 78, 300, 314, 4);
            strokeSharp(ctx, cd.x, 78, 300, 314, p > 0.15 ? PAL.evidenceInk : '#C8C2B8', 2.5);
            if (p > 0.05) fill(ctx, cd.x, 78, 300 * p, 6, PAL.vermilion);

            fill(ctx, cd.x, 402, 300, 56, p > 0.15 ? PAL.beige : '#EAE6DF');
            strokeSharp(ctx, cd.x, 402, 300, 56, PAL.evidenceInk, 2);
            fitText(ctx, cd.title, cd.x + 14, 426, 272, `800 18px ${FONT.mono}`, PAL.evidenceInk);
            fitText(ctx, cd.sub, cd.x + 14, 447, 272, `700 13px ${FONT.mono}`, PAL.mid);
          });

          fill(ctx, 0, 476, 1080, 132, PAL.evidenceInk);
        };

        const wipeAt = critCue - 0.22;
        if (t < wipeAt) drawLocked(c);
        else if (t < wipeAt + 0.22) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, wipeAt, wipeAt + 0.22), drawLocked, drawProofs, 1);
        else drawProofs(c);
      },
    },
    {
      // 8. CLOSE — Dark Ink serious closer ("The patch window for unpatched hardware just shrank to hours.")
      id: 'close',
      at: 41.95,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, 42.02, 42.45));
        const pShrink = SNAP_EASE(seg(t, shrankCue - 0.15, hoursCue + 0.15));
        const pHours = SNAP_EASE(seg(t, hoursCue - 0.12, hoursCue + 0.20));

        sourceTag(c, { text: 'DEXON  /  TAKEAWAY', x: 72, y: 38, h: 36, tone: 'bw', size: 15 });
        fitText(c, 'The patch window for', 72, 162 + (1 - p1) * 16, 936, `700 54px ${FONT.display}`, PAL.inkSoft);
        fitText(c, 'unpatched hardware', 72, 232 + (1 - p1) * 18, 936, `850 66px ${FONT.display}`, PAL.ink);
        fitText(c, 'just shrank to', 72, 326, 400, `750 56px ${FONT.display}`, PAL.beige);

        if (pHours > 0) {
          fitText(c, 'hours.', 488, 336 + (1 - pHours) * 20, 520, `900 128px ${FONT.display}`, PAL.white);
          fill(c, 488, 356, 360 * pHours, 8, PAL.vermilion);
        }

        // Shrinking patch-window timeline bar (WEEKS -> DAYS -> HOURS)
        const bx = 72, bw = 936, by = 434;
        fill(c, bx, by, bw, 22, '#232321');
        const remainW = Math.max(44, bw * (1 - 0.92 * pShrink));
        fill(c, bx, by, remainW, 22, PAL.vermilion);
        fitText(c, 'HOURS', bx, by + 48, 160, `700 16px ${FONT.mono}`, PAL.vermilion);
        fitText(c, 'DAYS', bx + 420, by + 48, 160, `700 16px ${FONT.mono}`, PAL.inkSoft, 'center');
        fitText(c, 'WEEKS', bx + bw, by + 48, 160, `700 16px ${FONT.mono}`, PAL.inkSoft, 'right');
      },
    },
  ];

  return {
    shots: scenes.map(({ draw, ...s }) => ({
      ...s,
      draw(c, lt, d, t, cam) {
        wideCamera(c, cam, () => {
          c.save();
          c.globalAlpha = 1;
          c.lineWidth = 1;
          c.lineCap = 'butt';
          c.lineJoin = 'miter';
          c.setLineDash([]);
          c.textAlign = 'left';
          c.textBaseline = 'alphabetic';
          draw(c, t);
          c.restore();
        });
      },
    })),
    cues: [
      { t: 0.06, type: 'thump_editorial', gain: 0.86 },
      { t: shippedCue, type: 'scan_sweep', gain: 0.78 },
      { t: compiledCue, type: 'key_tick', gain: 0.78 },
      { t: withoutCue, type: 'slam_stamp', gain: 0.84 },
      { t: gpt62Cue, type: 'card_deal', gain: 0.82 },
      { t: decCue, type: 'data_ping', gain: 0.78 },
      { t: ebCue, type: 'shutter_snap', gain: 0.82 },
      { t: s827Cue - 0.06, type: 'sub_drop', gain: 0.90 },
      { t: s712Cue, type: 'key_tick', gain: 0.76 },
      { t: s635Cue, type: 'key_tick', gain: 0.76 },
      { t: s365Cue, type: 'key_tick', gain: 0.76 },
      { t: fiveCue, type: 'data_ping', gain: 0.84 },
      { t: auditCue, type: 'strike_slash', gain: 0.90 },
      { t: routerCue, type: 'key_tick', gain: 0.76 },
      { t: chainsCue, type: 'key_tick', gain: 0.78 },
      { t: fixCue, type: 'card_deal', gain: 0.78 },
      { t: verifiesCue, type: 'terminal_lock', gain: 0.82 },
      { t: cantCue, type: 'hit_verdict', gain: 0.90 },
      { t: critCue - 0.22, type: 'wipe_clean', gain: 0.82 },
      { t: daybreakCue, type: 'slam_stamp', gain: 0.82 },
      { t: bedrockCue, type: 'terminal_lock', gain: 0.80 },
      { t: shrankCue, type: 'reverse_swell', gain: 0.78 },
      { t: hoursCue, type: 'boom_soft', gain: 0.92 },
    ],
    qualityCues: [
      ['hook_comp', compiledCue - 0.10, 68, 1042, 460, 74],
      ['hook_nosrc', withoutCue - 0.10, 552, 1042, 460, 74],
      ['id_name', gpt62Cue - 0.10, 68, 720, 944, 130],
      ['eb_827', s827Cue - 0.14, 650, 840, 362, 140],
      ['cmp_712', s712Cue - 0.10, 336, 822, 676, 56],
      ['cmp_635', s635Cue - 0.10, 336, 896, 676, 56],
      ['cmp_365', s365Cue - 0.10, 336, 970, 676, 56],
      ['cmp_5x', fiveCue - 0.10, 68, 1048, 944, 64],
      ['pivot_strike', auditCue - 0.02, 72, 910, 868, 110],
      ['loop_chain', chainsCue - 0.10, 348, 1006, 132, 52],
      ['loop_verify', verifiesCue - 0.10, 852, 1006, 132, 52],
      ['gated_crit', critCue - 0.10, 68, 734, 300, 380],
      ['gated_bedrock', bedrockCue - 0.10, 712, 734, 300, 380],
      ['close_hours', hoursCue - 0.10, 488, 860, 520, 160],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.50, bounds })),
  };
}, { screenshots: true });
