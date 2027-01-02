// DEXON | Grok 5 Beta Benchmarks vs. Reality — The $200 Access Catch
// Full-bleed 9:16 (dexon-vertical-v1, 1080x1920, ZERO black bars, 0px sharp corners).
// Hook: User Veo 3.1 Cracked Gold Crown -> Vermilion 4 (72 cleaned 1080x1920 frames, sparkle erased) + Frame-0 native slab!
// Body: 100% real 2x retina captures (spacexsi.com, artificialanalysis.ai, grok.com/grok-5-beta) + CC BY-SA Elon Musk portrait.
// Audio: ElevenLabs Habib 1.36x + 2 crisp 320ms silence dips + HEARABLE bgm-engine mix (-16.5/-17.5/-17.0 dB) + targeted SFX.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, accentOn, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera, VERTICAL_SAFE } from '../core/dexon-news.js';
import {
  SNAP_EASE,
  SHUTTER_EASE,
  shutterWipe,
  registrationTicks,
  clippedSlabReveal,
  strikeSlash,
  rollLockCounter,
  polarityCut,
  blueprintGrid,
  cropMarqueeZoom,
  pauseBarsOverlay,
} from '../core/dexon-motion.js';
import {
  ssZoomFrame,
  evidenceStamp,
  pushToNextBar,
} from '../core/dexon-widgets.js';
import { seg, clamp, lerp } from '../core/math.js';

const W = 1080;
const H = 1920;
const DARK = PAL.bg;
const WHITE = PAL.white;
const BEIGE = PAL.beige;
const COBALT = PAL.cobalt;
const COBALT_DARK = accentOn('cobalt', 'dark');     // #6B9BFF (6.98:1)
const COBALT_BEIGE = accentOn('cobalt', 'beige');   // #1443C4 (5.46:1)
const VERM_DARK = accentOn('vermilion', 'dark');    // #FF644D (6.46:1)
const VERM_WHITE = accentOn('vermilion', 'white');  // #C92A15 (5.49:1)

const SX = VERTICAL_SAFE.x;       // 48
const SW = VERTICAL_SAFE.w;       // 902 (right edge 950 clears Shorts buttons!)
const CX = VERTICAL_SAFE.capX;    // 495

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function drawKeyedCard(ctx, x, y, w, h, bg, border = DARK, lw = 2) {
  fill(ctx, x, y, w, h, bg);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(x + lw / 2, y + lw / 2, Math.max(0, w - lw), Math.max(0, h - lw));
}

function drawTallHeader(ctx, { left, right = '', dark = true, y = 230, tone = 'cobalt' }) {
  const barCol = accentOn(tone, dark ? 'dark' : 'white');
  fill(ctx, SX, y, 6, 30, barCol);
  fitText(ctx, left.toUpperCase(), SX + 18, y + 16, SW * 0.68, `700 20px ${FONT.mono}`, dark ? WHITE : DARK, 'left', 'middle');
  if (right) {
    fitText(ctx, right.toUpperCase(), SX + SW, y + 16, SW * 0.34, `700 17px ${FONT.mono}`, dark ? PAL.inkSoft : PAL.border, 'right', 'middle');
  }
}

bootEngine((get) => {
  // Preloaded 72-frame Veo 3.1 Cracked Gold Crown -> Vermilion 4 hook clip
  const hookFrames = Array.from({ length: 72 }, (_, i) => get('S01_crown_hook', `hook_frames/f_${String(i).padStart(2, '0')}.jpg`));

  // Real 2x retina primary-source captures + CC BY-SA portrait
  const spacexBlogSS = get('S02_spacexsi_launch', 'ss-spacexsi-blog.png');
  const muskPhoto = get('S02_spacexsi_launch', 'photo-elon-musk.jpg');
  const teslaBenchSS = get('S03_headline_85', 'ss-spacexsi-bench.png');
  const aaChartSS = get('S05_aa_rank4', 'ss-aa-article-chart.png');
  const aaCostSS = get('S06_cost_trap', 'ss-aa-grok5.png');
  const betaGateSS = get('S07_access_gate', 'ss-grok5-beta-clean.png');

  // Exact Whisper-aligned cues (106 words, 41.876s @ 1.25x!)
  const crownCue = wordCue('crown', 0, 1.44);
  const fourth0Cue = wordCue('fourth', 0, 3.62);
  const spacexCue = wordCue('SpaceX', 1, 4.74);
  const loopCue = wordCue('looped', 1, 7.46);
  const gpuCue = wordCue('220,000', 1, 8.24);
  const daysCue = wordCue('11', 1, 10.98);
  const s85Cue = wordCue('85.3%', 2, 12.10);
  const tbCue = wordCue('TeslaBench', 2, 13.76);
  const d1Cue = wordCue('$1', 2, 14.64);
  const heresCue = wordCue("Here's", 3, 17.04);
  const buriedCue = wordCue('buried', 3, 17.90);
  const intCue = wordCue('internal', 4, 19.08);
  const aaCue = wordCue('Artificial', 4, 20.04);
  const s60Cue = wordCue('60', 4, 21.80);
  const fourth4Cue = wordCue('fourth', 4, 22.24);
  const opusCue = wordCue('Claude', 4, 23.04);
  const maxCue = wordCue('Max', 5, 26.60);
  const d697Cue = wordCue('$6.97', 5, 27.50);
  const sameCue = wordCue('same', 5, 29.98);
  const highCue = wordCue('High', 5, 30.84);
  const d298Cue = wordCue('$2.98', 5, 31.24);
  const invCue = wordCue('invite-only', 6, 34.52);
  const ultraCue = wordCue('Ultra', 6, 37.34);
  const cheapCue = wordCue('Cheap', 7, 38.12);
  const hypeCue = wordCue('waitlist', 7, 39.84);
  const switchCue = wordCue('switch', 7, 41.36);

  const scenes = [
    // S01_crown_hook (0.00 -> 4.56) | Veo 3.1 Cracked Gold Crown -> Vermilion 4 + Frame-0 Semantic Slab!
    {
      id: 'S01_crown_hook',
      at: 0.0,
      end: 4.56,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        // Draw exact Veo 3.1 frame shifted up 155px so red 4 clears cleanly above caption bar!
        // Extend the actual bottom pixel strip smoothly downward to 1920 so ZERO seam is visible.
        const idx = Math.min(71, Math.max(0, Math.floor(t * 24)));
        const img = hookFrames[idx].image;
        const shiftY = 155;
        const keepH = img.naturalHeight - shiftY;
        c.drawImage(img, 0, shiftY, img.naturalWidth, keepH, 0, 0, W, keepH);
        c.drawImage(img, 0, img.naturalHeight - 4, img.naturalWidth, 4, 0, keepH, W, H - keepH);

        // Top cobalt/dark editorial strip (frame 0 clarity!)
        sourceTag(c, { text: 'ARTIFICIAL ANALYSIS · DEC 31', x: SX, y: 100, h: 40, maxW: 520, tone: 'bw', size: 17 });
        sourceTag(c, { text: 'BETA AUDIT', x: SX + SW - 178, y: 100, h: 40, maxW: 178, tone: 'cobalt', size: 17 });

        // Frame-0 Semantic Lock Slab inside bright upper 30% (100% visible at t = 0.000s!)
        const slabKick = 1.04 - 0.04 * SNAP_EASE(seg(t, 0.0, 0.14));
        c.save();
        c.translate(CX, 224);
        c.scale(slabKick, slabKick);
        fill(c, -396 + 7, -56 + 7, 792, 112, DARK);
        fill(c, -396, -56, 792, 112, BEIGE);
        c.strokeStyle = DARK; c.lineWidth = 4;
        c.strokeRect(-394, -54, 788, 108);
        fitText(c, 'GROK 5 BETA', 0, 3, 740, `900 88px ${FONT.display}`, DARK, 'center', 'middle');
        c.restore();

        // Secondary Vermilion pill flips from CLAIMS #1? -> RANKED #4 right on the 1.20s trapdoor reveal!
        const isFour = t >= 1.20;
        const popScale = isFour ? 1.0 + Math.exp(-Math.pow((t - 1.20) * 11, 2)) * 0.07 : 1.0;
        c.save();
        c.translate(CX, 336);
        c.scale(popScale, popScale);
        fill(c, -244 + 6, -36 + 6, 488, 72, DARK);
        fill(c, -244, -36, 488, 72, DARK);
        fitText(c, isFour ? 'RANKED #4' : 'CLAIMS #1?', 0, 2, 448, `900 50px ${FONT.display}`, isFour ? VERM_DARK : BEIGE, 'center', 'middle');
        c.restore();

        // Clean Cobalt progress strip along very top edge
        fill(c, 0, 0, W, 6, 'rgba(17,17,16,0.12)');
        fill(c, 0, 0, Math.round(W * clamp(t / 4.56)), 6, isFour ? VERM_WHITE : COBALT);
      },
    },

    // S02_spacexsi_launch (4.56 -> 11.72) | DARK | Real SpaceXSI Blog + CC BY-SA Elon Musk Portrait + Spec Rail!
    {
      id: 'S02_spacexsi_launch',
      at: 4.56,
      end: 11.72,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 4.56, 4.74),
          () => fill(c, 0, 0, W, H, WHITE),
          () => {
            fill(c, 0, 0, W, H, DARK);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.08 });
            drawTallHeader(c, { left: 'SpaceX Super Intelligence', right: 'DEC 31, 2026', dark: true, y: 230, tone: 'cobalt' });

            // Top Launch Banner with real B&W editorial portrait of Elon Musk (CC BY-SA 3.0, Debbie Rowe)
            drawKeyedCard(c, SX, 286, SW, 212, PAL.bgCard, PAL.border, 2);
            const px = SX + 20, py = 302, pw = 148, ph = 180;
            c.save();
            fill(c, px + 5, py + 5, pw, ph, '#000000');
            c.beginPath(); c.rect(px, py, pw, ph); c.clip();
            c.filter = 'grayscale(100%) contrast(1.08) brightness(1.03)';
            const mimg = muskPhoto.image;
            const sw = mimg.naturalWidth, sh = mimg.naturalHeight;
            const tr = pw / ph, sr = sw / sh;
            let cw = sw, ch = sh;
            if (sr > tr) cw = sh * tr; else ch = sw / tr;
            c.drawImage(mimg, (sw - cw) * 0.5, Math.max(0, (sh - ch) * 0.14), cw, ch, px, py, pw, ph);
            c.filter = 'none';
            c.restore();
            c.strokeStyle = t >= spacexCue && t < loopCue ? COBALT_DARK : WHITE;
            c.lineWidth = 2;
            c.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
            if (t >= spacexCue - 0.1 && t < spacexCue + 0.65) {
              registrationTicks(c, { x: px - 6, y: py - 6, w: pw + 12, h: ph + 12 }, {
                size: 14, lw: 3, color: COBALT_DARK, alpha: 1 - seg(t, spacexCue + 0.25, spacexCue + 0.65),
              });
            }

            fitText(c, 'GROK 5 BETA', SX + 194, 338, SW - 220, `900 54px ${FONT.display}`, WHITE, 'left', 'middle');
            fitText(c, 'SPACEXSI (FORMERLY xAI)', SX + 194, 392, SW - 220, `700 21px ${FONT.mono}`, COBALT_DARK, 'left', 'middle');
            fitText(c, 'FOUNDER: ELON MUSK · PHOTO: D. ROWE (CC BY-SA)', SX + 194, 434, SW - 220, `700 13px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');
            fitText(c, 'CLOSED DEVELOPER & ENTERPRISE BETA', SX + 194, 466, SW - 220, `700 14px ${FONT.mono}`, BEIGE, 'left', 'middle');

            // Middle: Real spacexsi.com/news/grok-5 announcement screenshot
            ssZoomFrame(c, spacexBlogSS, { x: SX, y: 526, w: SW, h: 434 }, {
              fullCrop: { x: 20, y: 140, w: 1660, h: 1020 },
              zoomCrop: { x: 20, y: 200, w: 1480, h: 760 },
              progress: seg(t, spacexCue, loopCue + 0.5),
              source: 'SPACEXSI.COM / NEWS / GROK-5',
              date: 'LAUNCH POST',
              borderColor: COBALT_DARK,
              borderW: 2,
              ticks: true,
              tickColor: COBALT_DARK,
              highlights: [],
            });

            // Bottom: 3 crisp animated spec rail cards (1.8T | 220K GPUs | 11 DAYS)
            const specs = [
              { lbl: 'MODEL SIZE', val: '1.8T', sub: 'LOOPED TRANSFORMER', cue: loopCue - 0.55, col: WHITE },
              { lbl: 'TRAINING RUN', val: '220K', sub: 'NVIDIA GB300 GPUs', cue: gpuCue - 0.15, col: COBALT_DARK },
              { lbl: 'WALL TIME', val: '11D', sub: '100T TOKENS', cue: daysCue - 0.15, col: BEIGE },
            ];
            const cardW = 286, gap = 22;
            specs.forEach((sp, i) => {
              const p = SNAP_EASE(seg(t, sp.cue, sp.cue + 0.35));
              const cx0 = SX + i * (cardW + gap);
              const cy0 = 1004 + (1 - p) * 18;
              c.save();
              c.globalAlpha = clamp(0.62 + 0.38 * p, 0, 1);
              drawKeyedCard(c, cx0, cy0, cardW, 250, PAL.bgCard, p > 0.3 ? sp.col : PAL.border, 2);
              fill(c, cx0, cy0, cardW, 8, p > 0.2 ? sp.col : PAL.border);
              fitText(c, sp.lbl, cx0 + cardW / 2, cy0 + 48, cardW - 24, `700 16px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
              fitText(c, sp.val, cx0 + cardW / 2, cy0 + 132, cardW - 20, `900 84px ${FONT.display}`, sp.col, 'center', 'middle');
              fitText(c, sp.sub, cx0 + cardW / 2, cy0 + 210, cardW - 24, `700 15px ${FONT.mono}`, WHITE, 'center', 'middle');
              c.restore();
            });
          }, 1);
      },
    },

    // S03_headline_85 (11.72 -> 16.62) | BEIGE | Real SpaceXSI TeslaBench 85.3% Table + $1 Beta Promo!
    {
      id: 'S03_headline_85',
      at: 11.72,
      end: 16.62,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 11.72, 11.88), { bg: BEIGE, tickColor: DARK, inset: 24 });
        sourceTag(c, { text: 'THE HEADLINE · VENDOR CLAIMS', x: SX, y: 230, h: 42, maxW: 500, tone: 'bw', size: 17 });
        fitText(c, 'SPACEXSI TABLE', SX + SW, 251, 240, `700 16px ${FONT.mono}`, DARK, 'right', 'middle');

        // Top: Real SpaceXSI benchmark table screenshot (unclipped, showing Grok 5 vs Opus 5.6 / Astra columns!)
        ssZoomFrame(c, teslaBenchSS, { x: SX, y: 292, w: SW, h: 520 }, {
          fullCrop: { x: 40, y: 100, w: 1660, h: 910 },
          zoomCrop: { x: 40, y: 100, w: 1660, h: 760 },
          progress: seg(t, s85Cue - 0.3, tbCue + 0.65),
          source: 'SPACEXSI.COM · BENCHMARK TABLE',
          date: 'INTERNAL TEST',
          borderColor: DARK,
          borderW: 3,
          ticks: true,
          tickColor: DARK,
          highlights: [],
        });

        // Two side-by-side headline stat slabs (85.3% TeslaBench | $1/M Input Beta)
        const sP = SNAP_EASE(seg(t, s85Cue - 0.3, s85Cue + 0.4));
        drawKeyedCard(c, SX, 858, 438, 290, DARK, DARK, 3);
        fill(c, SX, 858, 438, 10, COBALT_DARK);
        fitText(c, 'TESLABENCH (VENDOR)', SX + 219, 902, 400, `700 16px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
        rollLockCounter(c, { x: SX + 219, y: 1030, w: 390 }, sP, {
          from: 0, to: 85.3, decimals: 1, suffix: '%',
          font: `900 100px ${FONT.display}`, color: COBALT_DARK, ruleColor: COBALT_DARK, ruleH: 5, align: 'center',
        });
        evidenceStamp(c, { x: SX + 219, y: 1078 }, {
          label: 'SELF-EVALUATED',
          tone: 'unverified',
          anchor: 'center',
          vAnchor: 'top',
          size: 16,
          h: 36,
          progress: seg(t, tbCue - 0.1, tbCue + 0.35),
        });

        // Right card: $1/M Beta API Pricing (with strike note showing $2/M list post-beta!)
        const p2 = SNAP_EASE(seg(t, d1Cue - 0.3, d1Cue + 0.35));
        drawKeyedCard(c, SX + 464, 858, 438, 290, WHITE, DARK, 3);
        fill(c, SX + 464, 858, 438, 10, COBALT);
        fitText(c, 'BETA API INPUT / 1M', SX + 683, 902, 400, `700 16px ${FONT.mono}`, PAL.border, 'center', 'middle');
        fitText(c, '$1.00', SX + 683, 1000, 390, `900 104px ${FONT.display}`, COBALT, 'center', 'middle');
        fitText(c, '50% OFF · LIST $2 IN / $6 OUT', SX + 683, 1094, 390, `700 16px ${FONT.mono}`, p2 > 0.2 ? DARK : PAL.border, 'center', 'middle');
        fitText(c, 'PROMO RATE ENDS AFTER BETA', SX + 683, 1124, 390, `700 13px ${FONT.mono}`, VERM_WHITE, 'center', 'middle');
      },
    },

    // S04_rehook_pause (16.62 -> 18.11) | DARK (PAUSE #1 + EARLY R RE-HOOK!) | Open Kinetic Type (zero dup captions)
    {
      id: 'S04_rehook_pause',
      at: 16.62,
      end: 18.11,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        fill(c, 0, 0, W, H, DARK);
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.08 });

        // Pulse pause bars across true 320ms silence dip (16.624 -> 16.944s)
        pauseBarsOverlay(c, CX, 560, seg(t, 16.62, 17.02), {
          color: BEIGE, barW: 18, barH: 76, gap: 22,
        });

        // "HERE'S WHAT"
        const hP = SNAP_EASE(seg(t, heresCue - 0.08, heresCue + 0.16));
        c.save();
        c.globalAlpha = hP;
        fitText(c, "HERE'S WHAT", CX, 740, SW - 40, `900 84px ${FONT.display}`, WHITE, 'center', 'middle');
        c.restore();

        // Vermilion slab: "THE LAUNCH THREAD" / "BURIED."
        const bP = SNAP_EASE(seg(t, buriedCue - 0.35, buriedCue + 0.12));
        c.save();
        c.globalAlpha = clamp(bP * 1.4, 0, 1);
        clippedSlabReveal(c, { x: SX + 34, y: 842, w: SW - 68, h: 118 }, bP, {
          fill: VERM_DARK, shadow: '#000000', shadowOffset: 8,
        });
        fitText(c, 'THE LAUNCH THREAD', CX, 902, SW - 108, `900 66px ${FONT.display}`, DARK, 'center', 'middle');
        c.restore();

        const b2P = SNAP_EASE(seg(t, buriedCue - 0.24, buriedCue + 0.08));
        c.save();
        c.globalAlpha = b2P;
        fitText(c, 'BURIED.', CX, 1054, SW - 80, `900 124px ${FONT.display}`, BEIGE, 'center', 'middle');
        c.restore();

        fill(c, SX, 1180, SW, 2, PAL.border);
        fitText(c, 'INDEPENDENT BENCHMARK CHECK', CX, 1222, SW, `700 20px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
      },
    },

    // S05_aa_rank4 (18.11 -> 25.94) | WHITE | Real Artificial Analysis Chart + Crisp 4-Bar Podium Strip!
    {
      id: 'S05_aa_rank4',
      at: 18.11,
      end: 25.94,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 18.11, 18.27),
          () => fill(c, 0, 0, W, H, DARK),
          () => {
            fill(c, 0, 0, W, H, WHITE);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: false, step: 64, alpha: 0.06 });
            drawTallHeader(c, { left: 'Artificial Analysis v5.1.1', right: 'INDEPENDENT', dark: false, y: 230, tone: 'vermilion' });

            // Crisp disclaimer badge stripping internal TeslaBench claim
            evidenceStamp(c, { x: SX, y: 280 }, {
              label: 'TESLABENCH = INTERNAL TEST',
              tone: 'disputed',
              anchor: 'left',
              vAnchor: 'top',
              size: 16,
              h: 38,
              progress: seg(t, intCue - 0.35, intCue + 0.15),
            });

            // Real Artificial Analysis Intelligence Index v5.1.1 screenshot (full unclipped labels!)
            ssZoomFrame(c, aaChartSS, { x: SX, y: 342, w: SW, h: 430 }, {
              fullCrop: { x: 320, y: 560, w: 1920, h: 860 },
              zoomCrop: { x: 340, y: 740, w: 1060, h: 660 },
              progress: seg(t, aaCue - 0.1, s60Cue + 0.4),
              source: 'ARTIFICIALANALYSIS.AI · V5.1.1',
              date: 'DEC 31, 2026',
              borderColor: DARK,
              borderW: 3,
              ticks: true,
              tickColor: VERM_WHITE,
              highlights: [],
            });

            // Crisp Native 4-Bar Leaderboard (Opus 5.6: 65, Fable 5.2: 62, GPT-6.3: 61, GROK 5: 60!)
            drawKeyedCard(c, SX, 818, SW, 456, WHITE, DARK, 3);
            fitText(c, 'INTELLIGENCE INDEX — TOP 4 MODELS', SX + 28, 862, 600, `700 18px ${FONT.mono}`, DARK, 'left', 'middle');
            evidenceStamp(c, { x: SX + SW - 22, y: 842 }, {
              label: 'RANKED #4',
              tone: 'disputed',
              anchor: 'right',
              vAnchor: 'top',
              size: 17,
              h: 36,
              progress: seg(t, fourth4Cue - 0.15, fourth4Cue + 0.25),
            });

            const bars = [
              { lbl: '#1  CLAUDE OPUS 5.6', val: 65, col: DARK, txt: WHITE, cue: opusCue - 0.35 },
              { lbl: '#2  CLAUDE FABLE 5.2', val: 62, col: PAL.border, txt: WHITE, cue: opusCue - 0.15 },
              { lbl: '#3  GPT-6.3 ASTRA', val: 61, col: DARK, txt: WHITE, cue: opusCue + 0.45 },
              { lbl: '#4  GROK 5 (BETA)', val: 60, col: VERM_WHITE, txt: WHITE, cue: s60Cue - 0.35 },
            ];
            bars.forEach((b, i) => {
              const rowY = 918 + i * 82;
              const p = SNAP_EASE(seg(t, b.cue, b.cue + 0.42));
              const maxW = SW - 360;
              // Scale relative to 50..68 so differences read honestly with clear axis label
              const frac = clamp((b.val - 50) / 17, 0.2, 1.0);
              const bw = Math.round(maxW * frac * Math.max(0.28, p));
              fill(c, SX + 28, rowY, 240, 56, BEIGE);
              fitText(c, b.lbl, SX + 40, rowY + 29, 218, `700 16px ${FONT.mono}`, DARK, 'left', 'middle');
              fill(c, SX + 282, rowY, maxW, 56, '#EFECE6');
              fill(c, SX + 282, rowY, bw, 56, b.col);
              fitText(c, String(b.val), SX + 282 + Math.max(64, bw) - 18, rowY + 29, 64, `900 30px ${FONT.display}`, b.txt, 'right', 'middle');
            });
            fitText(c, 'AXIS TRUNCATED (50–67) · SOURCE: ARTIFICIAL ANALYSIS V5.1.1', SX + 28, 1252, SW - 56, `700 13px ${FONT.mono}`, PAL.border, 'left', 'middle');
          }, 1);
      },
    },

    // S06_cost_trap (25.94 -> 32.68) | DARK | Real AA $6.97 Page + Fair Cost-Per-Task Comparison!
    {
      id: 'S06_cost_trap',
      at: 25.94,
      end: 32.68,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 25.94, 26.10), { bg: DARK, tickColor: BEIGE, inset: 24 });
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.08 });
        drawTallHeader(c, { left: 'The Effort Pricing Trap', right: 'SAME SCORE: 60', dark: true, y: 230, tone: 'vermilion' });

        // Top: Real artificialanalysis.ai/models/grok-5 screenshot ($6.97 cost + 73.6k verbosity cards!)
        ssZoomFrame(c, aaCostSS, { x: SX, y: 288, w: SW, h: 334 }, {
          fullCrop: { x: 20, y: 260, w: 2520, h: 830 },
          zoomCrop: { x: 1120, y: 540, w: 1380, h: 540 },
          progress: seg(t, d697Cue - 0.35, sameCue + 0.35),
          source: 'ARTIFICIALANALYSIS.AI / MODELS / GROK-5',
          date: '$6.97 / TASK',
          borderColor: VERM_DARK,
          borderW: 2,
          ticks: true,
          tickColor: VERM_DARK,
          highlights: [],
        });

        // Two stacked horizontal cost comparison bars: MAX $6.97 vs HIGH $2.98 (both score 60!)
        drawKeyedCard(c, SX, 668, SW, 560, PAL.bgCard, PAL.border, 2);
        fitText(c, 'COST PER INTELLIGENCE INDEX TASK (USD)', SX + 30, 712, SW - 60, `700 18px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');

        const maxBarW = SW - 64;
        // MAX bar ($6.97 — 2.34x MORE!)
        const mP = SNAP_EASE(seg(t, maxCue - 0.15, d697Cue + 0.35));
        fitText(c, 'GROK 5 MAX · SCORE 60', SX + 32, 774, 520, `700 22px ${FONT.mono}`, VERM_DARK, 'left', 'middle');
        fitText(c, '$6.97', SX + SW - 32, 774, 240, `900 44px ${FONT.display}`, VERM_DARK, 'right', 'middle');
        fill(c, SX + 32, 814, maxBarW, 74, '#181715');
        fill(c, SX + 32, 814, Math.round(maxBarW * (6.97 / 12.0) * Math.max(0.15, mP)), 74, VERM_DARK);

        // HIGH bar ($2.98 — 57% CHEAPER, SAME 60!)
        const hP = SNAP_EASE(seg(t, highCue - 0.25, d298Cue + 0.35));
        fitText(c, 'GROK 5 HIGH · SCORE 60', SX + 32, 948, 520, `700 22px ${FONT.mono}`, COBALT_DARK, 'left', 'middle');
        fitText(c, '$2.98', SX + SW - 32, 948, 240, `900 44px ${FONT.display}`, COBALT_DARK, 'right', 'middle');
        fill(c, SX + 32, 988, maxBarW, 74, '#181715');
        fill(c, SX + 32, 988, Math.round(maxBarW * (2.98 / 12.0) * Math.max(0.15, hP)), 74, COBALT_DARK);

        // Fair newsroom context strip (why builders STILL care about $2.98!)
        fill(c, SX + 32, 1106, maxBarW, 2, PAL.border);
        fitText(c, 'VS. RIVALS:  GPT-6.3 ASTRA $9.33   ·   CLAUDE OPUS 5.6 $11.54', SX + 32, 1146, maxBarW, `700 17px ${FONT.mono}`, BEIGE, 'left', 'middle');
        fitText(c, '57% CHEAPER ON HIGH · SAME ROUNDED 60 SCORE', SX + 32, 1188, maxBarW, `700 16px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');

        // Animated 10px top accent sweep on $6.97 bar reveal
        fill(c, SX, 668, Math.round(SW * SNAP_EASE(seg(t, d697Cue - 0.1, sameCue + 0.2))), 10, VERM_DARK);
      },
    },

    // S07_access_gate (32.68 -> 38.00) | BEIGE | PAUSE #2 -> Real grok.com/grok-5-beta Closed Beta + $200 Ultra!
    {
      id: 'S07_access_gate',
      at: 32.68,
      end: 38.00,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 32.68, 32.86),
          () => fill(c, 0, 0, W, H, DARK),
          () => {
            fill(c, 0, 0, W, H, BEIGE);
            sourceTag(c, { text: 'THE ACCESS CATCH · JAN 2027', x: SX, y: 230, h: 42, maxW: 500, tone: 'bw', size: 17 });

            // Real grok.com/grok-5-beta screenshot ("Now available in closed beta. Coming soon to Ultra users.")
            ssZoomFrame(c, betaGateSS, { x: SX, y: 296, w: SW, h: 454 }, {
              fullCrop: { x: 20, y: 120, w: 1540, h: 720 },
              zoomCrop: { x: 20, y: 120, w: 1120, h: 520 },
              progress: seg(t, invCue - 0.45, ultraCue),
              source: 'GROK.COM / GROK-5-BETA',
              date: 'CLOSED BETA',
              borderColor: DARK,
              borderW: 3,
              ticks: true,
              tickColor: DARK,
              highlights: [],
            });

            // Crop marquee lock on closed beta copy
            cropMarqueeZoom(c, { x: SX + 16, y: 330, w: SW - 32, h: 396 }, seg(t, invCue - 0.3, invCue + 0.3), {
              color: VERM_WHITE, lw: 3,
            });

            // Two crisp bottom lock slabs: INVITE ONLY + $200/MO ULTRA
            drawKeyedCard(c, SX, 796, SW, 444, WHITE, DARK, 3);
            fill(c, SX, 796, SW, 10, VERM_WHITE);
            fitText(c, 'BUILDER ACCESS STATUS', SX + 32, 844, SW - 64, `700 18px ${FONT.mono}`, PAL.border, 'left', 'middle');

            evidenceStamp(c, { x: CX, y: 896 }, {
              label: 'INVITE ONLY WAITLIST',
              tone: 'disputed',
              anchor: 'center',
              vAnchor: 'top',
              size: 30,
              h: 68,
              progress: seg(t, invCue - 0.25, invCue + 0.25),
            });

            fill(c, SX + 44, 1004, SW - 88, 2, '#DCD6CA');
            fitText(c, 'CONSUMER PRIORITY TIER', CX, 1044, SW - 80, `700 18px ${FONT.mono}`, DARK, 'center', 'middle');
            const uP = SNAP_EASE(seg(t, ultraCue - 0.45, ultraCue + 0.1));
            c.save();
            c.translate(CX, 1134);
            c.scale(0.95 + 0.05 * uP, 0.95 + 0.05 * uP);
            fill(c, -310 + 6, -50 + 6, 620, 100, DARK);
            fill(c, -310, -50, 620, 100, DARK);
            fitText(c, '$200 / MO ULTRA', 0, 2, 580, `900 62px ${FONT.display}`, BEIGE, 'center', 'middle');
            c.restore();
          }, 1);
      },
    },

    // S08_debate_verdict (38.00 -> 41.876) | BEIGE | Open Kinetic Debate Close + Live TRAP P Bar!
    {
      id: 'S08_debate_verdict',
      at: 38.00,
      end: 41.876,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        fill(c, 0, 0, W, H, BEIGE);
        fill(c, SX, 250, SW, 2, DARK);
        fitText(c, 'DEXON · BENCHMARK VERDICT', SX, 224, 520, `700 18px ${FONT.mono}`, DARK, 'left', 'middle');
        fitText(c, 'AUDIT #044', SX + SW, 224, 240, `700 18px ${FONT.mono}`, DARK, 'right', 'middle');

        // Choice Card A: $1 API WEAPON
        const aP = SNAP_EASE(seg(t, cheapCue - 0.08, cheapCue + 0.25));
        c.save();
        c.globalAlpha = clamp(aP * 1.4, 0, 1);
        drawKeyedCard(c, SX, 384, SW, 198, WHITE, COBALT_BEIGE, 3);
        fill(c, SX, 384, 14, 198, COBALT_BEIGE);
        fitText(c, 'OPTION A · BUILDERS', SX + 42, 434, 620, `700 18px ${FONT.mono}`, COBALT_BEIGE, 'left', 'middle');
        fitText(c, 'CHEAP API WEAPON', SX + 42, 506, SW - 80, `900 72px ${FONT.display}`, DARK, 'left', 'middle');
        c.restore();

        fitText(c, 'VS', CX, 636, 120, `900 42px ${FONT.display}`, DARK, 'center', 'middle');

        // Choice Card B: $200 WAITLIST HYPE
        const bP = SNAP_EASE(seg(t, hypeCue - 0.45, hypeCue + 0.1));
        c.save();
        c.globalAlpha = clamp(bP * 1.4, 0, 1);
        drawKeyedCard(c, SX, 692, SW, 198, DARK, DARK, 3);
        fill(c, SX, 692, 14, 198, VERM_DARK);
        fitText(c, 'OPTION B · CONSUMERS', SX + 42, 742, 620, `700 18px ${FONT.mono}`, VERM_DARK, 'left', 'middle');
        fitText(c, '$200 WAITLIST HYPE', SX + 42, 814, SW - 80, `900 66px ${FONT.display}`, WHITE, 'left', 'middle');
        c.restore();

        // Closing debate question slab!
        const qP = SNAP_EASE(seg(t, switchCue - 0.55, switchCue + 0.15));
        c.save();
        c.globalAlpha = clamp(qP * 1.4, 0, 1);
        fill(c, SX + 4, 984 + 6, SW, 146, DARK);
        fill(c, SX, 984, SW, 146, DARK);
        fitText(c, 'WOULD YOU SWITCH?', CX, 1058, SW - 60, `900 84px ${FONT.display}`, BEIGE, 'center', 'middle');
        c.restore();

        // Subtle silent TRAP P bar linking to already-live openai-math-390!
        pushToNextBar(c, { x: SX, y: 1228, w: SW }, {
          h: 118,
          surface: 'beige',
          eyebrow: 'WATCH NEXT · ALREADY LIVE',
          title: 'OpenAI/math Naked Singularity',
          progress: seg(t, 39.4, 40.8),
        });
      },
    },
  ];

  // Crisp studio Type-2 SFX (un-ducked, punchy, zero comedy!)
  const cues = [
    { t: 0.04, type: 'card_deal', gain: 0.62 },
    { t: 0.50, type: 'slam_stamp', gain: 0.86 },    // Crown shatters!
    { t: 0.52, type: 'hit_verdict', gain: 0.78 },
    { t: 1.22, type: 'gear_click', gain: 0.72 },    // Vermilion 4 trapdoor locks!
    { t: fourth0Cue, type: 'glass_shine', gain: 0.66 },
    { t: 4.58, type: 'wipe_clean', gain: 0.68 },
    { t: spacexCue + 0.10, type: 'shutter_snap', gain: 0.66 },
    { t: loopCue, type: 'key_tick', gain: 0.60 },
    { t: gpuCue, type: 'data_ping', gain: 0.72 },
    { t: daysCue, type: 'terminal_lock', gain: 0.68 },
    { t: 11.74, type: 'wipe_clean', gain: 0.66 },
    { t: s85Cue, type: 'gear_click', gain: 0.70 },
    { t: d1Cue, type: 'shutter_snap', gain: 0.64 },
    { t: 16.62, type: 'low_rise', gain: 0.78 },     // Pause #1 dip
    { t: heresCue, type: 'hit_verdict', gain: 0.82 },
    { t: 18.13, type: 'wipe_clean', gain: 0.68 },
    { t: s60Cue, type: 'inertia_ramp', gain: 0.74 },
    { t: fourth4Cue, type: 'slam_stamp', gain: 0.76 },
    { t: 25.96, type: 'wipe_clean', gain: 0.68 },
    { t: d697Cue, type: 'hit_verdict', gain: 0.78 },
    { t: d298Cue, type: 'data_ping', gain: 0.70 },
    { t: 32.37, type: 'low_rise', gain: 0.74 },     // Pause #2 dip
    { t: invCue, type: 'slam_stamp', gain: 0.80 },
    { t: ultraCue - 0.55, type: 'metal_latch', gain: 0.72 },
    { t: cheapCue, type: 'card_deal', gain: 0.68 },
    { t: switchCue - 0.45, type: 'resolve_tone', gain: 0.70 },
  ];

  // Tightly bounded qualityCues around actual animated pixels
  const qualityCues = [
    { id: 's01_rank4_flip', at: 1.24, by: 1.65, bounds: [240, 294, 510, 86] },
    { id: 's02_spec_rail', at: gpuCue, by: gpuCue + 0.76, bounds: [350, 1000, 300, 260] },
    { id: 's03_tesla_roll', at: s85Cue, by: s85Cue + 0.80, bounds: [68, 920, 400, 150] },
    { id: 's04_buried_slab', at: buriedCue - 0.25, by: 18.08, bounds: [76, 836, 848, 132] },
    { id: 's05_grok_bar', at: s60Cue - 0.05, by: s60Cue + 0.65, bounds: [320, 1158, 595, 72] },
    { id: 's06_cost_sweep', at: d697Cue, by: d697Cue + 0.65, bounds: [48, 666, 902, 26] },
    { id: 's07_invite_stamp', at: invCue, by: invCue + 0.55, bounds: [240, 890, 510, 80] },
    { id: 's08_switch_slab', at: switchCue - 0.55, by: switchCue + 0.25, bounds: [48, 980, 902, 154] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return { shots: wrappedScenes, cues, qualityCues };
}, { screenshots: true });
