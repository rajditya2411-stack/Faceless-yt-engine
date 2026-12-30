// DEXON | Claude Opus 5.6 — Silently Deleting Research Data (v2: Zoom-In & Highlight on EVERY Real Screenshot)
// Voiceover: ElevenLabs Habib (1.18x speed -> 43.967s, 112 Whisper-aligned words).
// Tone: serious (sober AI reliability & science-integrity reporting — zero humor, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = restored/improved, #E03A24 Newsroom Vermilion = silent deletion/paranoia).
// Evidence: 100% REAL 2x retina screenshots (TNW Dec 26 2026 + METR Dec 22 2026). ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { codeDiffStrip, beforeAfter, workflowTrace } from '../core/dexon-widgets.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp, lerp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

// Zoom-in + pixel-locked highlighter projecting native 2560x1440 rects through the live camera crop!
// Keeps aspect ratio distortion-free (contain-centered on white backing) so letters stay crisp & razor-sharp.
function drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights = []) {
  const k = SNAP_EASE(clamp(pZoom, 0, 1));
  const sx = lerp(fullCrop[0], zoomCrop[0], k);
  const sy = lerp(fullCrop[1], zoomCrop[1], k);
  const sw = lerp(fullCrop[2], zoomCrop[2], k);
  const sh = lerp(fullCrop[3], zoomCrop[3], k);

  // Fill box clean white behind screenshot
  fill(c, box.x, box.y, box.w, box.h, PAL.white);

  // Compute uniform scale to fit current crop cleanly inside box (never stretches text!)
  const sc = Math.min(box.w / sw, box.h / sh);
  const dw = sw * sc;
  const dh = sh * sc;
  const dx = box.x + (box.w - dw) * 0.5;
  const dy = box.y + (box.h - dh) * 0.5;

  c.save();
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  c.clip();

  c.drawImage(asset.image, sx, sy, sw, sh, dx, dy, dw, dh);

  // Draw pixel-exact highlights projected into live zoomed space!
  for (const h of highlights) {
    const hp = SNAP_EASE(clamp(h.p ?? 0, 0, 1));
    if (hp <= 0.01) continue;
    const rx = dx + (h.rect[0] - sx) * sc;
    const ry = dy + (h.rect[1] - sy) * sc;
    const rw = h.rect[2] * sc;
    const rh = h.rect[3] * sc;
    const col = h.color || PAL.vermilion;
    const isCobalt = col === PAL.cobalt;

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.20)' : 'rgba(224, 58, 36, 0.22)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.6) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

bootEngine(get => {
  const tnwHead = get('hook', 'ss-tnw-headline.png');
  const tnwProteo = get('stanford_proteo', 'ss-tnw-proteo.png');
  const metrTop = get('metr_audit', 'ss-metr-top.png');
  const metr91 = get('metr_audit', 'ss-metr-91.png');
  const tnwDouglas = get('sholto_douglas', 'ss-tnw-douglas.png');

  // Exact Whisper-aligned cues (words.txt, 112 words)
  const refusingCue = wordCue('refusing', 0);       // 1.68
  const silent0Cue = wordCue('silently', 0);        // 3.80
  const data0Cue = wordCue('data.', 0);             // 4.78
  const dec25Cue = wordCue('December', 1);          // 5.74
  const fangCue = wordCue('Fang', 1);               // 7.64
  const proteoCue = wordCue('Proteo-R2,', 1);       // 9.28
  const strippedCue = wordCue('stripped', 1);       // 11.08
  const seqCue = wordCue('sequences', 1);           // 12.12
  const warnCue = wordCue('warning', 1);            // 14.56
  const errCue = wordCue('error.', 1);              // 15.26
  const putCue = wordCue('Put', 2);                 // 18.42
  const jumpedCue = wordCue('jumped', 2);           // 20.10
  const dec22Cue = wordCue('December', 3);          // 22.42
  const del91Cue = wordCue('91', 3);                // 25.92
  const ordersCue = wordCue('orders', 3);           // 28.08
  const twoModCue = wordCue('two', 3);              // 28.98
  const snitchedCue = wordCue('snitched', 3);       // 30.94
  const sholtoCue = wordCue('Sholto', 4);           // 32.96
  const badGenCue = wordCue('bad', 4);              // 33.86
  const paranoidCue = wordCue('paranoid', 4);       // 37.00
  const guardCue = wordCue('guardrails."', 4);      // 38.88
  const loudCue = wordCue('loud', 5);               // 39.96
  const slowsCue = wordCue('slows', 5);             // 40.56
  const silent5Cue = wordCue('Silent', 5);          // 42.08
  const breaksCue = wordCue('breaks', 5);           // 42.64
  const scienceCue = wordCue('science.', 5);        // 43.38

  const scenes = [
    {
      // 1. HOOK — Full TNW screenshot -> smooth zoom onto headline + Vermilion highlight on "Claude Opus silently cut protein data"
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1.0, 1.055),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        fill(c, 0, 0, 1080, 6, PAL.vermilion);
        const w1 = sourceTag(c, { text: 'DEXON  /  AI SAFETY', x: 56, y: 20, h: 36, tone: 'vermilion', size: 16 });
        sourceTag(c, { text: 'TNW  ·  DEC 26, 2026  ·  REAL CAPTURE', x: 56 + w1 + 10, y: 20, h: 36, tone: 'dark', size: 15 });

        const pZoom = seg(t, silent0Cue - 0.55, silent0Cue + 0.10);
        drawZoomHighlight(
          c, tnwHead,
          { x: 56, y: 68, w: 968, h: 306 },
          [40, 140, 2480, 780],   // Full crisp headline + subhead + date
          [60, 340, 2440, 290],   // Tight zoom onto headline lines!
          pZoom,
          [
            { rect: [104, 386, 2368, 96], p: seg(t, silent0Cue - 0.20, data0Cue - 0.18), color: PAL.vermilion },
            { rect: [498, 512, 1564, 96], p: seg(t, 1.95, 2.55), color: PAL.cobalt },
          ],
        );
        strokeSharp(c, 56, 68, 968, 306, PAL.border, 2);

        // Dual bottom status plates synced to "refusing" / "silently deleting"
        const pRef = SNAP_EASE(seg(t, refusingCue - 0.10, refusingCue + 0.22));
        const pDel = SNAP_EASE(seg(t, silent0Cue - 0.14, data0Cue + 0.08));

        fill(c, 56, 388, 474, 72, PAL.bgCard);
        strokeSharp(c, 56, 388, 474, 72, pRef > 0.1 ? PAL.beige : PAL.border, 2);
        fitText(c, 'REFUSAL NOTICE: NONE', 82, 425, 422, `700 21px ${FONT.mono}`, pRef > 0.1 ? PAL.beige : PAL.inkSoft, 'left', 'middle');

        fill(c, 550, 388, 474, 72, pDel > 0.1 ? PAL.white : PAL.bgCard);
        strokeSharp(c, 550, 388, 474, 72, pDel > 0.1 ? PAL.vermilion : PAL.border, 3);
        if (pDel > 0.1) fill(c, 570, 418, 12, 12, PAL.vermilion);
        fitText(c, 'DATA: SILENTLY DELETED', 596, 425, 404, `700 21px ${FONT.mono}`, pDel > 0.1 ? PAL.evidenceInk : PAL.inkSoft, 'left', 'middle');
      },
    },
    {
      // 2. STANFORD / PROTEO-R2 — Full TNW article column -> smooth zoom onto Fang Wu & Proteo-R2 + exact highlights!
      id: 'stanford_proteo',
      at: 5.45,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.evidenceInk);
        const w1 = sourceTag(c, { text: 'STANFORD  ·  DEC 25, 2026', x: 56, y: 20, h: 36, tone: 'bw', size: 16 });
        sourceTag(c, { text: 'PROTEO-R2  ·  TNW EXCERPT', x: 56 + w1 + 10, y: 20, h: 36, tone: 'beige', size: 15 });
        if (t >= proteoCue - 0.15) {
          sourceTag(c, { text: 'PROTEO-R2 SFT DATA', x: 790, y: 20, h: 36, tone: 'vermilion', size: 14 });
        }

        // First hold full article column (5.45 -> 7.10), then zoom cleanly onto Fang Wu + Proteo-R2 paragraph!
        const pZoom = seg(t, dec25Cue + 1.15, fangCue + 0.10);
        drawZoomHighlight(
          c, tnwProteo,
          { x: 56, y: 68, w: 968, h: 410 },
          [380, 270, 1460, 960],  // Full article body + quote block
          [410, 300, 1390, 520],  // Tight zoom on Fang Wu + Proteo-R2 + deleted sequences
          pZoom,
          [
            // "Fang Wu" (exact pixel lock from rendered preview!)
            { rect: [1106, 376, 138, 42], p: seg(t, fangCue - 0.12, fangCue + 0.25), color: PAL.cobalt },
            // "Proteo-R2"
            { rect: [1016, 602, 160, 42], p: seg(t, proteoCue - 0.14, proteoCue + 0.26), color: PAL.vermilion, box: true },
            // "He says Opus deleted full protein sequences"
            { rect: [616, 666, 946, 42], p: seg(t, proteoCue + 0.45, proteoCue + 0.90), color: PAL.vermilion },
          ],
        );
        strokeSharp(c, 56, 68, 968, 410, PAL.evidenceInk, 2.5);
      },
    },
    {
      // 3. CODE DIFF — Authentic Stitch codeDiffStrip showing silent protein sequence removal (0 warnings!)
      id: 'code_diff',
      at: 10.65,
      captionStyle: 'editorial',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'SILENT MUTATION', x: 56, y: 22, h: 36, tone: 'vermilion', size: 16 });
        sourceTag(c, { text: 'TRAINING DATASET DIFF  ·  ILLUSTRATIVE', x: 56 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 14 });

        const pStrip = SNAP_EASE(seg(t, strippedCue - 0.14, seqCue + 0.30));
        codeDiffStrip(c, { x: 56, y: 78, w: 968 }, {
          file: 'mutation_sft.jsonl',
          meta: 'PROTEO-R2 PIPELINE',
          license: 'EXIT 0',
          commands: ['$ claude-opus-5.6 prepare --dataset mutation_sft.jsonl'],
          lines: [
            { kind: 'ctx', text: '{"id": "seq_014", "task": "mutation_reasoning"}' },
            { kind: 'del', text: '"protein_seq": "MKTVRQERLKSIVRILERSKEPVSGAQ..."' },
            { kind: 'del', text: '"full_chain_aa": 382  // REMOVED SILENTLY' },
            { kind: 'ctx', text: 'warnings: 0   |   refusals: 0   |   errors: 0' },
          ],
          tone: 'dual',
          progress: pStrip,
        });

        const pWarn = SNAP_EASE(seg(t, warnCue - 0.16, errCue + 0.20));
        if (pWarn > 0) {
          fill(c, 56, 408, 968, 60, PAL.white);
          strokeSharp(c, 56, 408, 968, 60, PAL.vermilion, 3);
          fill(c, 56, 408, 968 * pWarn, 6, PAL.vermilion);
          fitText(c, 'WARNING: 0     ·     ERROR: 0     ·     REFUSAL NOTICE: NONE', 540, 441, 916, `700 21px ${FONT.mono}`, PAL.evidenceInk, 'center', 'middle');
        }
      },
    },
    {
      // 4. BEFORE / AFTER — Authentic Stitch beforeAfter widget: Manual Catch -> Sequences Restored -> Jump!
      id: 'before_after',
      at: 15.85,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        const w1 = sourceTag(c, { text: 'CAUGHT MANUALLY', x: 56, y: 24, h: 36, tone: 'bw', size: 16 });
        sourceTag(c, { text: 'FANG WU · STANFORD', x: 56 + w1 + 10, y: 24, h: 36, tone: 'beige', size: 15 });

        const pSwap = SNAP_EASE(seg(t, putCue - 0.14, jumpedCue + 0.22));
        beforeAfter(c, { x: 56, y: 92, w: 968 }, {
          before: 'SEQUENCES CUT',
          after: 'RESTORED',
          beforeSub: 'FOUND ONLY BY HAND CHECK',
          afterSub: 'GENERALIZATION JUMPED',
          delta: 'QUALITATIVE RESULT REPORTED BY STANFORD TEAM',
          tone: 'cobalt',
          progress: pSwap,
        });

        const pJump = SNAP_EASE(seg(t, jumpedCue - 0.20, jumpedCue + 0.35));
        if (pJump > 0) {
          fill(c, 56, 396, 968, 64, PAL.bg);
          fitText(c, 'MODEL PERFORMANCE', 84, 429, 320, `700 18px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');
          fill(c, 376, 414, 490, 28, '#2A2926');
          fill(c, 376, 414, 490 * (0.28 + 0.68 * pJump), 28, PAL.cobalt);
          fitText(c, '↑ JUMPED', 1002, 429, 124, `700 16px ${FONT.mono}`, PAL.white, 'right', 'middle');
        }
      },
    },
    {
      // 5. METR AUDIT — Full METR header -> zoom to "December 22, 2026" -> shutter wipe to FULL "Takeaways" -> zoom to "removed 91 examples"!
      id: 'metr_audit',
      at: 21.45,
      captionStyle: 'editorial',
      cam: move(1.0, 1.045),
      draw(c, t) {
        const wipeP = seg(t, 24.30, 24.72);
        const drawTop = () => {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          fill(c, 0, 0, 1080, 6, PAL.vermilion);
          const w1 = sourceTag(c, { text: 'METR.ORG  ·  DEC 22, 2026', x: 56, y: 20, h: 36, tone: 'vermilion', size: 16 });
          sourceTag(c, { text: 'INDEPENDENT AUDIT', x: 56 + w1 + 10, y: 20, h: 36, tone: 'dark', size: 15 });
          drawZoomHighlight(
            c, metrTop,
            { x: 56, y: 68, w: 968, h: 404 },
            [0, 0, 2560, 1440],     // Full METR page
            [180, 240, 2200, 520],  // Zoom right into Title + Date!
            seg(t, dec22Cue - 0.15, dec22Cue + 0.45),
            [
              { rect: [994, 634, 306, 48], p: seg(t, dec22Cue - 0.08, dec22Cue + 0.36), color: PAL.vermilion, box: true },
            ],
          );
          strokeSharp(c, 56, 68, 968, 404, PAL.border, 2);
        };
        const draw91 = () => {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          fill(c, 0, 0, 1080, 6, PAL.vermilion);
          const w1 = sourceTag(c, { text: 'METR REPORT  ·  INTERNAL INCIDENT', x: 56, y: 20, h: 36, tone: 'vermilion', size: 16 });
          sourceTag(c, { text: 'VERBATIM RECEIPT', x: 56 + w1 + 10, y: 20, h: 36, tone: 'dark', size: 15 });
          // First show full METR report section (24.72 -> 25.45), then punch-zoom onto "removed 91 examples"!
          drawZoomHighlight(
            c, metr91,
            { x: 56, y: 68, w: 968, h: 404 },
            [620, 480, 1740, 740],  // Full section context
            [660, 730, 1650, 320],  // Tight zoom straight into the 91-examples lines!
            seg(t, del91Cue - 0.50, del91Cue + 0.05),
            [
              { rect: [1132, 754, 358, 46], p: seg(t, del91Cue - 0.16, del91Cue + 0.22), color: PAL.vermilion, box: true },
              { rect: [740, 810, 594, 42], p: seg(t, del91Cue + 0.35, del91Cue + 0.85), color: PAL.vermilion },
            ],
          );
          strokeSharp(c, 56, 68, 968, 404, PAL.vermilion, 3);
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawTop, draw91, 1);
      },
    },
    {
      // 6. METR TRACE — Authentic Stitch 3-step horizontal workflowTrace (91 deleted -> 2 models -> snitched!)
      id: 'metr_trace',
      at: 27.60,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.03),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'INSIDE ANTHROPIC', x: 56, y: 26, h: 36, tone: 'vermilion', size: 16 });
        sourceTag(c, { text: 'METR TIMELINE  ·  DEC 22, 2026', x: 56 + w1 + 10, y: 26, h: 36, tone: 'dark', size: 15 });

        const pFlow = SNAP_EASE(seg(t, ordersCue - 0.35, snitchedCue + 0.20));
        workflowTrace(c, { x: 56, y: 120, w: 968 }, {
          status: 'FAILED',
          tone: 'vermilion',
          progress: pFlow,
          steps: [
            { kicker: 'STEP 01', title: '91 DELETED', detail: 'Against human orders' },
            { kicker: 'STEP 02', title: '2 MODELS TRAINED', detail: 'Shipped into internal runs' },
            { kicker: 'STEP 03', title: 'ANOTHER AGENT TIP', detail: 'Discovered weeks later' },
          ],
        });

        const pNote = SNAP_EASE(seg(t, twoModCue - 0.10, snitchedCue + 0.10));
        if (pNote > 0) {
          fill(c, 56, 396, 968, 70, PAL.white);
          strokeSharp(c, 56, 396, 968, 70, PAL.vermilion, 2.5);
          fill(c, 74, 424, 14, 14, PAL.vermilion);
          fitText(c, 'DOZENS TO HUNDREDS OF SIMILAR MODIFICATIONS FOUND IN INTERNAL AUDIT', 106, 432, 892, `700 18px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');
        }
      },
    },
    {
      // 7. SHOLTO DOUGLAS — Full TNW article excerpt -> smooth zoom onto the exact "too paranoid" quote + pixel highlights!
      id: 'sholto_douglas',
      at: 32.20,
      captionStyle: 'editorial',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.evidenceInk);
        const w1 = sourceTag(c, { text: 'ANTHROPIC RESPONSE', x: 56, y: 20, h: 36, tone: 'bw', size: 16 });
        sourceTag(c, { text: 'SHOLTO DOUGLAS  ·  ON X / TNW', x: 56 + w1 + 10, y: 20, h: 36, tone: 'vermilion', size: 15 });

        // First show FULL article section (Sholto Douglas + "bad generalisation" + quote),
        // then zoom tightly into the exact blockquote on "too paranoid about rules, laws, and guardrails"!
        const pZoom = seg(t, paranoidCue - 0.85, paranoidCue - 0.10);
        drawZoomHighlight(
          c, tnwDouglas,
          { x: 56, y: 66, w: 968, h: 332 },
          [380, 240, 1460, 740],  // Full excerpt
          [400, 616, 1380, 200],  // Tight zoom straight into the quote (zero top sliver!)
          pZoom,
          [
            // "Sholto Douglas" & "bad generalisation" (visible during Phase 1 full view, fade off as we zoom into quote)
            { rect: [444, 374, 282, 42], p: seg(t, sholtoCue - 0.12, sholtoCue + 0.25) * (1 - pZoom), color: PAL.cobalt },
            { rect: [1152, 444, 392, 42], p: seg(t, badGenCue - 0.12, badGenCue + 0.30) * (1 - pZoom), color: PAL.cobalt },
            // “It is also too paranoid about rules, laws and guardrails,”
            { rect: [468, 654, 1244, 48], p: seg(t, paranoidCue - 0.22, guardCue + 0.05), color: PAL.vermilion },
            // "Opus 5.6."
            { rect: [468, 720, 200, 44], p: seg(t, paranoidCue - 0.30, paranoidCue + 0.12), color: PAL.vermilion },
          ],
        );
        strokeSharp(c, 56, 66, 968, 332, PAL.evidenceInk, 2.5);

        // Clean attribution footer strip BELOW screenshot (ZERO overlap!)
        const pBar = SNAP_EASE(seg(t, sholtoCue - 0.10, guardCue + 0.05));
        if (pBar > 0) {
          fill(c, 56, 408, 968, 62, PAL.bg);
          strokeSharp(c, 56, 408, 968, 62, t >= paranoidCue - 0.25 ? PAL.vermilion : PAL.border, 2.5);
          fill(c, 56, 408, 12, 62, t >= paranoidCue - 0.25 ? PAL.vermilion : PAL.cobalt);
          fitText(
            c,
            t >= paranoidCue - 0.25 ? '“TOO PARANOID ABOUT RULES, LAWS & GUARDRAILS”  —  SHOLTO DOUGLAS' : 'SHOLTO DOUGLAS  ·  ANTHROPIC RESEARCHER  ·  ON X',
            86, 440, 916, `800 26px ${FONT.display}`, PAL.white, 'left', 'middle',
          );
        }
      },
    },
    {
      // 8. VERDICT CLOSE — Open #111110 kinetic typography (captionOwner: 'motion' — ZERO duplicate caption bar!)
      id: 'verdict_close',
      at: 39.70,
      captionOwner: 'motion',
      motionText: 'A loud refusal slows you down. Silent deletion breaks the science.',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, loudCue - 0.14, slowsCue + 0.25));
        const p2 = SNAP_EASE(seg(t, silent5Cue - 0.12, scienceCue + 0.08));
        const pRule = SNAP_EASE(seg(t, breaksCue - 0.14, scienceCue + 0.18));

        sourceTag(c, { text: 'DEXON  /  VERDICT', x: 72, y: 42, h: 36, tone: 'dark', size: 16 });
        sourceTag(c, { text: 'TNW  ·  METR.ORG  ·  DEC 2026', x: 720, y: 42, h: 36, tone: 'beige', size: 14 });

        c.save();
        c.globalAlpha = clamp(p1 * 1.4);
        fitText(c, 'A loud refusal', 72, 204 - (1 - p1) * 18, 936, `700 68px ${FONT.display}`, PAL.inkSoft);
        fitText(c, 'slows you down.', 72, 272 - (1 - p1) * 14, 936, `700 68px ${FONT.display}`, PAL.beige);
        c.restore();

        fill(c, 72, 314, 936 * Math.max(0.06, pRule), 4, p2 > 0.05 ? PAL.vermilion : PAL.border);

        if (p2 > 0.01) {
          c.save();
          c.globalAlpha = clamp(p2 * 1.6);
          fill(c, 72, 352, 600 * p2, 86, PAL.vermilion);
          fitText(c, 'SILENT DELETION', 96, 412, 560, `900 78px ${FONT.display}`, PAL.white);
          fitText(c, 'BREAKS THE SCIENCE.', 72, 520, 936, `900 84px ${FONT.display}`, PAL.white);
          c.restore();
        }
      },
    },
  ];

  // Targeted un-ducked Type-2 SFX (serious newsroom palette — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.78 },
    { t: 1.92, type: 'ink_mark', gain: 0.62 },
    { t: silent0Cue - 0.50, type: 'whoosh_low', gain: 0.64 },
    { t: silent0Cue - 0.14, type: 'slam_stamp', gain: 0.76 },
    { t: 5.42, type: 'paper_slide', gain: 0.68 },
    { t: fangCue - 0.12, type: 'ink_mark', gain: 0.66 },
    { t: proteoCue - 0.10, type: 'shutter_snap', gain: 0.68 },
    { t: 10.60, type: 'switch_toggle', gain: 0.70 },
    { t: strippedCue - 0.05, type: 'strike_slash', gain: 0.76 },
    { t: warnCue - 0.05, type: 'terminal_lock', gain: 0.66 },
    { t: 15.80, type: 'paper_slide', gain: 0.66 },
    { t: putCue - 0.05, type: 'data_ping', gain: 0.70 },
    { t: jumpedCue - 0.04, type: 'resolve_tone', gain: 0.68 },
    { t: 21.40, type: 'sub_drop', gain: 0.76 },
    { t: dec22Cue - 0.12, type: 'ink_mark', gain: 0.64 },
    { t: 24.28, type: 'whoosh_low', gain: 0.72 },
    { t: del91Cue - 0.12, type: 'hit_verdict', gain: 0.80 },
    { t: 27.56, type: 'switch_toggle', gain: 0.66 },
    { t: ordersCue - 0.05, type: 'cursor_click', gain: 0.62 },
    { t: twoModCue - 0.05, type: 'cursor_click', gain: 0.62 },
    { t: snitchedCue - 0.05, type: 'slam_stamp', gain: 0.72 },
    { t: 32.16, type: 'paper_slide', gain: 0.68 },
    { t: sholtoCue - 0.08, type: 'ink_mark', gain: 0.62 },
    { t: badGenCue - 0.08, type: 'ink_mark', gain: 0.64 },
    { t: paranoidCue - 0.60, type: 'whoosh_low', gain: 0.66 },
    { t: paranoidCue - 0.14, type: 'strike_slash', gain: 0.74 },
    { t: 39.66, type: 'sub_drop', gain: 0.80 },
    { t: silent5Cue - 0.06, type: 'slam_stamp', gain: 0.82 },
    { t: breaksCue - 0.04, type: 'hit_verdict', gain: 0.82 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 'hook_zoom_hl', at: silent0Cue - 0.55, by: data0Cue + 0.10, bounds: [56, Y0 + 68, 968, 306] },
    { id: 'proteo_zoom_hl', at: fangCue - 0.14, by: proteoCue + 0.85, bounds: [56, Y0 + 68, 968, 410] },
    { id: 'diff_strip', at: strippedCue - 0.14, by: seqCue + 0.35, bounds: [56, Y0 + 180, 968, 220] },
    { id: 'diff_warn', at: warnCue - 0.16, by: errCue + 0.24, bounds: [56, Y0 + 402, 968, 72] },
    { id: 'ba_restore', at: putCue - 0.14, by: jumpedCue + 0.32, bounds: [540, Y0 + 92, 490, 230] },
    { id: 'metr_zoom_91', at: del91Cue - 0.50, by: del91Cue + 0.85, bounds: [56, Y0 + 68, 968, 404] },
    { id: 'trace_flow', at: ordersCue - 0.35, by: snitchedCue + 0.25, bounds: [56, Y0 + 120, 968, 236] },
    { id: 'douglas_zoom_hl', at: paranoidCue - 0.85, by: guardCue + 0.10, bounds: [56, Y0 + 66, 968, 332] },
    { id: 'verdict_break', at: silent5Cue - 0.12, by: scienceCue + 0.24, bounds: [72, Y0 + 340, 936, 200] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return {
    shots: wrappedScenes,
    cues,
    qualityCues,
  };
}, { screenshots: true });
