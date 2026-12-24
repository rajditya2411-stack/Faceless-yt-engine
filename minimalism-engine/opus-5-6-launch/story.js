// DEXON | Claude Opus 5.6 — Same Price, Smarter Default, Hidden Catch
// Voiceover: User's ElevenLabs Habib recording (1.18x speed -> 48.245s, 143 words, 177.8 WPM).
// Design: Stitch Editorial System — pure #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24).
// Evidence: 5 live Anthropic announcement captures + 4 Nano Banana illustrative editorial B-roll plates.
// Rule: Stylised captions ONLY over visuals; open lines ('builds_pivot', 'catch_q', 'close') use pure kinetic typography.

import { bootEngine } from '../core/engine.js';
import { L, wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, print, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { releaseBrief, workflowTrace, benchmarkComparison, beforeAfter, sourceVerdict } from '../core/dexon-widgets.js';
import { kineticVerdictSplit, kineticStrikeReplace } from '../core/dexon-stage.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { drawScreenshot } from '../core/screenshots.js';
import { seg } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const photo = (c, a, alpha = 1) => {
  const { x, y, w, h } = a.crop;
  c.save();
  c.globalAlpha = alpha;
  c.drawImage(a.image, x, y, w, h, 0, 0, 1080, 607.5);
  c.restore();
};

function drawSpecCell(c, x, y, w, h, label, value, sub, p, accent) {
  fill(c, x, y, w, h, PAL.bgCard);
  c.strokeStyle = p > 0.05 ? accent : PAL.border;
  c.lineWidth = p > 0.05 ? 2 : 1;
  c.strokeRect(x, y, w, h);
  if (p > 0) fill(c, x, y, w * SNAP_EASE(p), 5, accent);
  fitText(c, label, x + 28, y + 44, w - 56, `700 20px ${FONT.mono}`, PAL.inkSoft);
  c.save();
  c.globalAlpha = Math.max(0.18, SNAP_EASE(p));
  fitText(c, value, x + 28, y + 114, w - 56, `900 72px ${FONT.display}`, p > 0.05 ? PAL.ink : PAL.inkSoft);
  fitText(c, sub, x + 28, y + 150, w - 56, `700 18px ${FONT.mono}`, p > 0.05 ? accent : PAL.border);
  c.restore();
}

function drawScoreCard(c, x, y, w, h, badge, number, unit, label, source, p, accent = PAL.cobalt) {
  fill(c, x, y, w, h, PAL.evidenceSurface);
  fill(c, x, y, w * SNAP_EASE(p), 6, accent);
  sourceTag(c, { text: badge, x: x + 28, y: y + 26, h: 34, maxW: w - 56, tone: 'dark', size: 17 });
  c.save();
  c.globalAlpha = Math.max(0.2, SNAP_EASE(p));
  fitText(c, number, x + 28, y + 178, w - 120, `900 116px ${FONT.display}`, PAL.evidenceInk);
  if (unit) fitText(c, unit, x + 28 + Math.min(w - 150, c.measureText(number).width + 12), y + 178, 96, `800 42px ${FONT.mono}`, accent);
  c.restore();
  fill(c, x + 28, y + 206, w - 56, 2, PAL.evidenceInk);
  fitText(c, label, x + 28, y + 248, w - 56, `800 28px ${FONT.display}`, PAL.evidenceInk);
  fitText(c, source, x + 28, y + 282, w - 56, `700 18px ${FONT.mono}`, PAL.border);
}

bootEngine(get => {
  const samePriceBroll = get('hook', 'broll-same-price.png');
  const releaseShot = get('hook', 'release.png');
  const pricingShot = get('specs', 'anthropic-pricing.png');
  const latticeBroll = get('builds', 'broll-3d-lattice.png');
  const effortShot = get('proof', 'anthropic-effort.png');
  const fastDialBroll = get('catch_detail', 'broll-fast-dial.png');
  const redirectBroll = get('catch_detail', 'broll-redirect-gate.png');
  const safeguardsShot = get('catch_detail', 'anthropic-safeguards.png');
  const availShot = get('ending', 'anthropic-availability.png');

  // Exact Whisper-aligned word cues (1.18x Habib)
  const priceCue = wordCue('exact', 0);          // 2.88
  const releaseCue = wordCue('as', 0);             // 3.78
  const twentyCue = wordCue('Twenty', 1);          // 6.08
  const ctxCue = wordCue('With', 1);               // 8.40
  const oneMCue = wordCue('one-million-token', 1); // 8.62
  const outCue = wordCue('hundred', 1);            // 10.46
  const lookCue = wordCue('Look', 2);              // 14.72
  const deeperCue = wordCue('deeper.', 2);         // 14.82
  const score65Cue = wordCue('sixty-five', 3);     // 15.78
  const fcCue = wordCue('fifty-seven', 3);         // 18.22
  const mediumCue = wordCue('Even', 3);            // 21.52
  const anthropicSays = wordCue('Anthropic', 3);   // 22.74
  const beatsCue = wordCue('beats', 3);            // 23.48
  const catchWord = wordCue('catch?', 4);          // 27.26
  const fastCue = wordCue('Fast', 5);              // 29.42
  const doubleCue = wordCue('doubles', 5);         // 29.74
  const eightCue = wordCue('eight', 5);            // 30.62
  const secondCue = wordCue('Second,', 5);         // 32.54
  const redirCue = wordCue('redirected', 5);       // 35.24
  const liveCue = wordCue('live', 6);              // 40.54
  const awsCue = wordCue('AWS,', 6);               // 41.76
  const gcpCue = wordCue('Google', 6);             // 42.58
  const msftCue = wordCue('Microsoft.', 6);        // 43.36
  const smarterCue = wordCue('Smarter', 6);        // 45.34
  const readCue = wordCue('Read', 6);              // 46.38
  const turnCue = wordCue('turn', 6);              // 47.44
  const fastEndCue = wordCue('Fast.', 6);          // 47.76

  const buildsPivotAt = 14.42;
  const catchQAt = 26.35;
  const catchDetailAt = 27.72;
  const endingAt = 37.55;
  const closeAt = 44.00;

  const scenes = [
    {
      // 1. HOOK — releaseBrief v2 -> twin monolith B-roll -> live Anthropic confirmation
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1, 1.08),
      draw(c, t) {
        if (t < priceCue - 0.12) {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          sourceTag(c, { text: 'DEXON / BREAKING', x: 68, y: 38, h: 42, tone: 'cobalt', size: 20 });
          releaseBrief(c, { x: 68, y: 118, w: 944 }, {
            source: 'ANTHROPIC  /  DEC 21, 2026',
            title: 'Claude Opus 5.6',
            version: '$4 / $20 PER M',
            capability: 'Same price tier as Opus 5.5',
            status: 'LIVE NOW',
            statuses: ['LIVE NOW', 'API + CLOUD', 'INVITE ONLY'],
          });
        } else if (t < releaseCue) {
          photo(c, samePriceBroll);
          const w1 = sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
          sourceTag(c, { text: 'OPUS 5.5  =  OPUS 5.6', x: 68 + w1 + 12, y: 28, h: 40, tone: 'cobalt', size: 18 });
          newsLabel(c, {
            text: 'EXACT SAME PRICE',
            statusTag: '$4 / $20',
            tone: 'cobalt',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, priceCue - 0.12, 0.28),
          });
        } else {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(c, { text: 'ANTHROPIC.COM', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'PRIMARY ANNOUNCEMENT', x: 68 + w1 + 12, y: 24, h: 40, tone: 'cobalt', size: 19 });
          print(c, 'Same price. Upgraded core.', 68, 156, 70, 920, PAL.bg);
          drawScreenshot(c, releaseShot, { x: 48, y: 184, w: 984, h: 286 }, {
            focus: [200, 275, 740, 120],
            markRect: [224, 333, 98, 14],
            progress: beat(t, releaseCue, 0.65),
            source: '',
            tone: 'cobalt',
          });
        }
      },
    },
    {
      // 2. SPECS — live pricing screenshot -> shutter -> architectural 2x2 spec ledger
      id: 'specs',
      at: L(1),
      captionStyle: 'editorial',
      cam: move(1.07, 1),
      draw(c, t) {
        const drawPricing = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(ctx, { text: 'ANTHROPIC.COM', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(ctx, { text: 'CLAUDE PLATFORM PRICING', x: 68 + w1 + 12, y: 24, h: 40, tone: 'cobalt', size: 19 });
          print(ctx, '$4 in. $20 out.', 68, 158, 76, 920, PAL.bg);
          drawScreenshot(ctx, pricingShot, { x: 48, y: 188, w: 984, h: 280 }, {
            focus: [520, 255, 860, 110],
            markRect: [558, 315, 520, 14],
            progress: beat(t, L(1) + 0.15, 0.85),
            source: '',
            tone: 'cobalt',
          });
        };
        const drawLedger = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const w1 = sourceTag(ctx, { text: 'SPEC SHEET', x: 68, y: 28, h: 40, tone: 'dark', size: 19 });
          sourceTag(ctx, { text: 'CLAUDE-OPUS-5-6', x: 68 + w1 + 12, y: 28, h: 40, tone: 'cobalt', size: 19 });
          const gx = 68, gy = 98, cw = 456, ch = 176, gap = 32;
          drawSpecCell(ctx, gx, gy, cw, ch, 'INPUT TOKENS', '$4 / M', 'SAME AS OPUS 5.5', 1, PAL.cobalt);
          drawSpecCell(ctx, gx + cw + gap, gy, cw, ch, 'OUTPUT TOKENS', '$20 / M', 'SAME AS OPUS 5.5', beat(t, twentyCue - 0.1, 0.25), PAL.cobalt);
          drawSpecCell(ctx, gx, gy + ch + 22, cw, ch, 'CONTEXT WINDOW', '1M TOKENS', 'FULL LONG-CONTEXT', beat(t, oneMCue - 0.1, 0.3), PAL.cobalt);
          drawSpecCell(ctx, gx + cw + gap, gy + ch + 22, cw, ch, 'MAX OUTPUT', '128K', 'TOKENS PER RUN', beat(t, outCue - 0.1, 0.3), PAL.cobalt);
        };

        if (t < ctxCue) drawPricing(c);
        else if (t < ctxCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, ctxCue, ctxCue + 0.24), drawPricing, drawLedger, 1);
        else drawLedger(c);
      },
    },
    {
      // 3. 3D BUILDS — Nano Banana architectural lattice B-roll
      id: 'builds',
      at: L(2),
      captionStyle: 'editorial',
      cam: move(1, 1.09),
      draw(c, t) {
        photo(c, latticeBroll);
        sourceTag(c, { text: 'ILLUSTRATIVE B-ROLL / 3D BUILDS', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
        newsLabel(c, {
          text: '3D BUILDS & SIMS',
          statusTag: 'HEADLINE DEMO',
          tone: 'beige',
          x: 68,
          y: 368,
          maxW: 944,
          p: beat(t, L(2) + 0.15, 0.32),
        });
      },
    },
    {
      // 4. LOOK DEEPER — OPEN LINE (no filler, no caption bar -> pure kinetic type)
      id: 'builds_pivot',
      at: buildsPivotAt,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p = SNAP_EASE(seg(t, lookCue - 0.15, lookCue + 0.16));
        const u = SNAP_EASE(seg(t, deeperCue - 0.08, deeperCue + 0.22));
        c.save();
        c.beginPath();
        c.rect(60, 175, 960, 210);
        c.clip();
        fitText(c, 'Look deeper.', 72, 336 + (1 - p) * 44, 936, `850 120px ${FONT.display}`, PAL.ink);
        c.restore();
        if (u > 0) fill(c, 72, 362, 620 * u, 6, PAL.cobalt);
      },
    },
    {
      // 5. PROOF — Independent scores -> shutter -> Anthropic Medium screenshot -> 56% vs 31% bars
      id: 'proof',
      at: 15.40,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.07, 1),
      draw(c, t) {
        const drawCards = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          const w1 = sourceTag(ctx, { text: 'INDEPENDENT & REPORTED SCORES', x: 68, y: 28, h: 40, tone: 'dark', size: 18 });
          sourceTag(ctx, { text: 'OPUS 5.6', x: 68 + w1 + 12, y: 28, h: 40, tone: 'cobalt', size: 18 });
          drawScoreCard(ctx, 68, 106, 456, 314, 'INDEX v5.1', '65', '', 'Artificial Analysis Index', 'SOURCE: ARTIFICIAL ANALYSIS', beat(t, score65Cue - 0.15, 0.35), PAL.cobalt);
          drawScoreCard(ctx, 556, 106, 456, 314, 'CODING BENCH', '57.6', '%', 'FrontierCode 2.0', 'REPORTED BENCHMARK SCORE', beat(t, fcCue - 0.15, 0.35), PAL.cobalt);
        };
        const drawEffort = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(ctx, { text: 'ANTHROPIC.COM', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(ctx, { text: 'FIRST-PARTY: MEDIUM EFFORT', x: 68 + w1 + 12, y: 24, h: 40, tone: 'cobalt', size: 19 });
          print(ctx, 'Medium effort beats Opus 5.5', 68, 158, 66, 920, PAL.bg);
          drawScreenshot(ctx, effortShot, { x: 48, y: 188, w: 984, h: 274 }, {
            focus: [370, 300, 1020, 66],
            markRect: [384, 330, 445, 12],
            progress: beat(t, anthropicSays - 0.25, 0.72),
            source: '',
            tone: 'cobalt',
          });
        };
        const drawBars = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.bg);
          sourceTag(ctx, { text: 'ANTHROPIC ANNOUNCEMENT  /  MEDIUM EFFORT', x: 68, y: 28, h: 40, tone: 'cobalt', size: 18 });
          benchmarkComparison(ctx, { x: 68, y: 98, w: 944 }, {
            unit: '%',
            maximum: 100,
            test: { label: 'Opus 5.6 (Medium effort)', value: 56 },
            vendor: { label: 'Opus 5.5 (Medium effort)', value: 31 },
            tone: 'cobalt',
            progress: beat(t, beatsCue - 0.12, 1.05),
          });
        };

        if (t < mediumCue) drawCards(c);
        else if (t < mediumCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, mediumCue, mediumCue + 0.24), drawCards, drawEffort, 1);
        else if (t < beatsCue - 0.15) drawEffort(c);
        else if (t < beatsCue + 0.09) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, beatsCue - 0.15, beatsCue + 0.09), drawEffort, drawBars, 1);
        else drawBars(c);
      },
    },
    {
      // 6. THE CATCH? — OPEN LINE (no filler, no caption bar -> pure Vermilion kinetic flip)
      id: 'catch_q',
      at: catchQAt,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        kineticVerdictSplit(c, t, {
          x: 72,
          y: 256,
          w: 936,
          lead: "So what's",
          body: 'the catch?',
          highlight: 'catch?',
          cueRule: catchQAt + 0.25,
          cueBody: catchWord - 0.35,
          tone: 'vermilion',
        });
      },
    },
    {
      // 7. CATCH DETAIL — Fast Mode dial B-roll ($8/$40) -> redirect gate B-roll + workflowTrace -> safeguards screenshot
      id: 'catch_detail',
      at: catchDetailAt,
      captionStyle: 'editorial',
      cam: move(1, 1.08),
      draw(c, t) {
        const drawFast = (ctx) => {
          photo(ctx, fastDialBroll);
          const showDelta = t >= doubleCue - 0.12;
          fill(ctx, 0, 0, 1080, 608, showDelta ? 'rgba(17,17,16,0.44)' : 'rgba(17,17,16,0.12)');
          const w1 = sourceTag(ctx, { text: '01 / FAST MODE', x: 68, y: 28, h: 40, tone: 'vermilion', size: 19 });
          sourceTag(ctx, { text: 'ILLUSTRATIVE B-ROLL', x: 68 + w1 + 12, y: 28, h: 40, tone: 'dark', size: 18 });
          if (!showDelta) {
            newsLabel(ctx, {
              text: 'FAST MODE',
              statusTag: '2.5× SPEED',
              tone: 'vermilion',
              x: 68,
              y: 368,
              maxW: 944,
              p: beat(t, catchDetailAt + 0.12, 0.32),
            });
          } else {
            beforeAfter(ctx, { x: 68, y: 100, w: 944 }, {
              before: '$4 / $20',
              beforeSub: 'STANDARD / MILLION TOKENS',
              after: '$8 / $40',
              afterSub: 'FAST MODE (2.5× SPEED)',
              delta: '2× TOKEN BILL',
              tone: 'vermilion',
              progress: beat(t, doubleCue - 0.12, 0.42),
            });
          }
        };
        const drawGateTrace = (ctx) => {
          photo(ctx, redirectBroll);
          fill(ctx, 0, 0, 1080, 608, 'rgba(17,17,16,0.72)');
          const w1 = sourceTag(ctx, { text: '02 / SAFEGUARDS REDIRECT', x: 68, y: 28, h: 40, tone: 'vermilion', size: 19 });
          sourceTag(ctx, { text: 'ILLUSTRATIVE B-ROLL', x: 68 + w1 + 12, y: 28, h: 40, tone: 'dark', size: 18 });
          workflowTrace(ctx, { x: 68, y: 158, w: 944 }, {
            steps: [
              { kicker: '01', title: 'CYBER / BIO', detail: 'HIGH-RISK PROMPT' },
              { kicker: '02 / GATE', title: 'CLASSIFIER', detail: 'SILENT INTERCEPT' },
              { kicker: '03 / FALLBACK', title: 'OLDER MODEL', detail: 'REROUTED SAFELY' },
            ],
            status: 'GATED',
            progress: beat(t, secondCue + 0.15, 1.35),
            tone: 'vermilion',
          });
        };
        const drawSafeguards = (ctx) => {
          fill(ctx, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(ctx, { text: 'ANTHROPIC.COM', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(ctx, { text: 'SAFEGUARDS POLICY', x: 68 + w1 + 12, y: 24, h: 40, tone: 'vermilion', size: 19 });
          print(ctx, 'Redirected to an earlier model', 68, 156, 66, 920, PAL.bg);
          drawScreenshot(ctx, safeguardsShot, { x: 48, y: 186, w: 984, h: 280 }, {
            focus: [515, 360, 860, 108],
            markRect: [528, 434, 330, 14],
            progress: beat(t, redirCue - 0.3, 0.7),
            source: '',
            tone: 'vermilion',
          });
        };

        if (t < secondCue) drawFast(c);
        else if (t < secondCue + 0.24) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, secondCue, secondCue + 0.24), drawFast, drawGateTrace, 1);
        else if (t < redirCue - 0.35) drawGateTrace(c);
        else drawSafeguards(c);
      },
    },
    {
      // 8. ENDING — public launch verdict vs GPT-Ada -> live availability screenshot
      id: 'ending',
      at: endingAt,
      captionStyle: 'editorial',
      cam: move(1.07, 1),
      draw(c, t) {
        if (t < liveCue - 0.15) {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          sourceTag(c, { text: 'ACCESS CHECK  /  DEC 21, 2026', x: 68, y: 28, h: 40, tone: 'cobalt', size: 19 });
          sourceVerdict(c, { x: 68, y: 158, w: 944 }, {
            source: 'UNLIKE GPT-ADA (INVITE-ONLY)',
            verdict: 'Public launch — no waitlist.',
            caveat: 'AVAILABLE ON API + CONSUMER PLANS',
            date: 'DEC 2026',
            tone: 'cobalt',
            progress: beat(t, endingAt + 0.1, 0.45),
          });
        } else {
          fill(c, 0, 0, 1080, 608, PAL.evidenceSurface);
          const w1 = sourceTag(c, { text: 'ANTHROPIC.COM', x: 68, y: 24, h: 40, tone: 'dark', size: 19 });
          sourceTag(c, { text: 'LIVE TODAY', x: 68 + w1 + 12, y: 24, h: 40, tone: 'cobalt', size: 19 });
          print(c, 'Claude, AWS, GCP & Microsoft', 68, 156, 68, 920, PAL.bg);
          drawScreenshot(c, availShot, { x: 48, y: 186, w: 984, h: 280 }, {
            focus: [515, 255, 860, 110],
            markRect: [528, 317, 460, 14],
            progress: beat(t, liveCue, 0.72),
            source: '',
            tone: 'cobalt',
          });
        }
      },
    },
    {
      // 9. CLOSE — OPEN LINE (no filler, no caption bar -> pure kinetic punchline)
      id: 'close',
      at: closeAt,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        if (t < readCue - 0.12) {
          const p1 = SNAP_EASE(seg(t, closeAt + 0.08, closeAt + 0.35));
          const p2 = SNAP_EASE(seg(t, smarterCue - 0.1, smarterCue + 0.25));
          fitText(c, 'Same sticker price.', 72, 260 + (1 - p1) * 28, 936, `750 74px ${FONT.display}`, PAL.inkSoft);
          if (p2 > 0) {
            fitText(c, 'Smarter default.', 72, 360 + (1 - p2) * 32, 936, `850 96px ${FONT.display}`, PAL.ink);
            fill(c, 72, 386, 560 * p2, 6, PAL.cobalt);
          }
        } else {
          kineticVerdictSplit(c, t, {
            x: 72,
            y: 244,
            w: 936,
            lead: 'Read the fine print',
            body: 'before you turn on Fast.',
            highlight: 'Fast.',
            cueRule: readCue + 0.05,
            cueBody: turnCue - 0.45,
            tone: 'vermilion',
          });
          const tagP = SNAP_EASE(seg(t, fastEndCue - 0.2, fastEndCue + 0.1));
          if (tagP > 0.05) {
            sourceTag(c, { text: 'FAST MODE = 2× BILL  ($8 / $40 PER M)', x: 72, y: 402, h: 40, tone: 'vermilion', size: 19 });
          }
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
      { t: 0.08, type: 'card_deal', gain: 0.16 },
      { t: priceCue - 0.12, type: 'whoosh_tight', gain: 0.16 },
      { t: releaseCue, type: 'shutter_snap', gain: 0.18 },
      { t: L(1), type: 'scan_sweep', gain: 0.16 },
      { t: ctxCue, type: 'wipe_clean', gain: 0.18 },
      { t: oneMCue, type: 'data_ping', gain: 0.15 },
      { t: outCue, type: 'key_tick', gain: 0.14 },
      { t: L(2), type: 'whoosh_tight', gain: 0.16 },
      { t: lookCue, type: 'sub_drop', gain: 0.22 },
      { t: score65Cue, type: 'data_ping', gain: 0.16 },
      { t: fcCue, type: 'data_ping', gain: 0.16 },
      { t: mediumCue, type: 'wipe_clean', gain: 0.16 },
      { t: anthropicSays, type: 'scan_sweep', gain: 0.15 },
      { t: beatsCue - 0.15, type: 'wipe_clean', gain: 0.18 },
      { t: catchQAt, type: 'hit_verdict', gain: 0.22 },
      { t: fastCue, type: 'switch_toggle', gain: 0.18 },
      { t: eightCue, type: 'sub_drop', gain: 0.20 },
      { t: secondCue, type: 'wipe_clean', gain: 0.18 },
      { t: redirCue - 0.3, type: 'scan_sweep', gain: 0.16 },
      { t: endingAt, type: 'card_deal', gain: 0.16 },
      { t: liveCue, type: 'terminal_lock', gain: 0.16 },
      { t: awsCue, type: 'key_tick', gain: 0.13 },
      { t: gcpCue, type: 'key_tick', gain: 0.13 },
      { t: msftCue, type: 'key_tick', gain: 0.13 },
      { t: smarterCue, type: 'strike_slash', gain: 0.16 },
      { t: readCue, type: 'boom_soft', gain: 0.22 },
      { t: fastEndCue - 0.15, type: 'resolve_tone', gain: 0.16 },
    ],
    qualityCues: [
      ['brief', 0.15, 68, 774, 944, 256],
      ['same_price', priceCue, 68, 1024, 920, 90],
      ['release_shot', releaseCue + 0.05, 48, 840, 984, 286],
      ['pricing_shot', L(1) + 0.2, 48, 844, 984, 280],
      ['spec_ledger', ctxCue + 0.25, 68, 754, 944, 374],
      ['builds_broll', L(2) + 0.15, 68, 1024, 920, 90],
      ['look_deeper', lookCue - 0.04, 72, 870, 800, 160],
      ['score_cards', score65Cue, 68, 762, 944, 314],
      ['effort_shot', anthropicSays - 0.15, 48, 844, 984, 274],
      ['bars', beatsCue, 68, 754, 944, 300],
      ['catch_q', catchQAt + 0.25, 72, 850, 900, 220],
      ['fast_delta', doubleCue, 68, 776, 944, 290],
      ['gate_trace', secondCue + 0.35, 68, 814, 944, 236],
      ['safeguards_shot', redirCue - 0.2, 48, 842, 984, 280],
      ['public_verdict', endingAt + 0.2, 68, 814, 944, 210],
      ['avail_shot', liveCue + 0.1, 48, 842, 984, 280],
      ['close_verdict', readCue + 0.1, 72, 850, 900, 220],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.48, bounds })),
  };
}, { screenshots: true });
