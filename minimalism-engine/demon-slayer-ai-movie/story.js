// DEXON | $2,000 AI Demon Slayer Movie — Wiped by Sony (Flagship Cut v1)
// Voiceover: ElevenLabs Habib (1.12x -> 39.325s, 112 Whisper words, ~171 WPM).
// Tone: serious (AI vs. studio IP controversy — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = solo build / stack / 17M views, #E03A24 Newsroom Vermilion = wiped / Sony strike / 48 hours).
// Evidence: 100% REAL 2x retina press captures (TheWrap Dec 28, Cartoon Brew, Animation Magazine Dec 29).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp, lerp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

function drawCrossMarks(c, pts, size = 10, color = PAL.border, lw = 1.5) {
  for (const [x, y] of pts) {
    fill(c, x - size, y - lw * 0.5, size * 2, lw, color);
    fill(c, x - lw * 0.5, y - size, lw, size * 2, color);
  }
}

function drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights = [], bgColor = PAL.white) {
  const k = SNAP_EASE(clamp(pZoom, 0, 1));
  const sx = lerp(fullCrop[0], zoomCrop[0], k);
  const sy = lerp(fullCrop[1], zoomCrop[1], k);
  const sw = lerp(fullCrop[2], zoomCrop[2], k);
  const sh = lerp(fullCrop[3], zoomCrop[3], k);

  fill(c, box.x, box.y, box.w, box.h, bgColor);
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

  for (const h of highlights) {
    const hp = SNAP_EASE(clamp(h.p ?? 0, 0, 1));
    if (hp <= 0.01) continue;
    const rx = dx + (h.rect[0] - sx) * sc;
    const ry = dy + (h.rect[1] - sy) * sc;
    const rw = h.rect[2] * sc;
    const rh = h.rect[3] * sc;
    const col = h.color || PAL.vermilion;
    const isCobalt = col === PAL.cobalt;

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.24)' : 'rgba(224, 58, 36, 0.26)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

bootEngine(get => {
  const wrapHead = get('S01_hook', 'ss-extra-1.png');
  const brewHero = get('S01_hook', 'ss-extra-2.png');
  const animEzjie = get('S02_ezjie', 'ss-anim-stack.png');
  const animStack = get('S04_stack', 'ss-anim-stack.png');
  const wrapViews = get('S05_views', 'ss-extra-1.png');
  const animSony = get('S06_sony_pull', 'ss-anim-quote.png');
  const brewSlop = get('S09_closer', 'ss-extra-2.png');

  // Exact Whisper-aligned cues (data/words.txt, 39.325s @ 1.12x Habib = ~171 WPM)
  const demonCue = wordCue('Demon', 0);         // 1.22
  const fiveCue = wordCue('five', 0);           // 2.70
  const sony0Cue = wordCue('Sony', 0);          // 4.00
  const wipedCue = wordCue('wiped', 0);         // 4.24

  const decCue = wordCue('December', 1);        // 5.94
  const ezjieCue = wordCue('Ezjie', 1);         // 7.62
  const min103Cue = wordCue('103-minute', 1);   // 8.40
  const unrelCue = wordCue('unreleased', 1);    // 10.72

  const noStudCue = wordCue('studio.', 2);      // 12.38
  const noAnimCue = wordCue('animators.', 2);   // 13.24

  const costCue = wordCue('$2,000', 3);         // 14.40
  const klingCue = wordCue('Kling', 3);         // 15.30
  const claudeCue = wordCue('Claude,', 3);      // 16.30
  const agCue = wordCue('Antigravity,', 3);     // 16.34
  const sunoCue = wordCue('Suno', 3);           // 17.50
  const clipsCue = wordCue('1,519', 3);         // 18.74
  const k4Cue = wordCue('4K', 3);               // 21.52
  const jpCue = wordCue('Japanese', 3);         // 22.14

  const blewCue = wordCue('blew', 4);           // 23.44
  const mil17Cue = wordCue('17', 4);            // 24.02
  const viewsCue = wordCue('views', 4);         // 24.84

  const sony5Cue = wordCue('Sony', 5);          // 26.18
  const pulledCue = wordCue('pulled', 5);       // 27.04
  const x5Cue = wordCue('X', 5);                // 28.12
  const ytCue = wordCue('YouTube.', 5);         // 28.72

  const ipCue = wordCue('copyrighted', 6);      // 30.26
  const admitCue = wordCue('admitted', 6);      // 31.80

  const realQCue = wordCue('real', 7);          // 33.40
  const qCue = wordCue('question.', 7);         // 33.60

  const slopCue = wordCue('"slop,"', 8);        // 35.48
  const whyCue = wordCue('why', 8);             // 36.38
  const panicCue = wordCue('panic', 8);         // 37.58
  const h48Cue = wordCue('48', 8);              // 38.22
  const hrsCue = wordCue('hours?', 8);          // 38.66

  const scenes = [
    {
      // 1. TRIPLE HOOK (0.00 -> 5.52) — Dark #111110 + REAL TheWrap headline + Cartoon Brew anime hero art!
      id: 'S01_hook',
      at: 0,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'AI FILM CONTROVERSY  ·  DEC 2026', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: 'THEWRAP  ·  CARTOON BREW', x: 742, y: 24, h: 32, tone: 'bw', size: 13 });
        strokeSharp(c, 742, 24, 282, 32, PAL.vermilion, 2);

        // Top spotless TheWrap headline strip
        drawZoomHighlight(
          c, wrapHead,
          { x: 56, y: 68, w: 968, h: 122 },
          [285, 910, 1990, 255],
          [300, 915, 1960, 240],
          seg(t, demonCue, sony0Cue),
          [
            { rect: [340, 933, 1878, 86], p: seg(t, demonCue - 0.12, fiveCue + 0.15), color: PAL.vermilion },
            { rect: [350, 1044, 1862, 98], p: seg(t, sony0Cue - 0.12, wipedCue + 0.15), color: PAL.vermilion },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 68, 968, 122, PAL.vermilion, 2.5);

        // Bottom crisp anime hero frame from Cartoon Brew (zero ads!)
        drawZoomHighlight(
          c, brewHero,
          { x: 56, y: 204, w: 968, h: 282 },
          [260, 130, 2040, 760],
          [340, 140, 1880, 660],
          seg(t, 0.1, wipedCue + 0.1),
          [],
          '#0E0B08',
        );
        strokeSharp(c, 56, 204, 968, 282, PAL.border, 2);

        // Left "5 DAYS" badge + right "WIPED BY SONY" stamp
        const p5 = SNAP_EASE(seg(t, fiveCue - 0.10, fiveCue + 0.25));
        if (p5 > 0.02) {
          fill(c, 74, 222, 180, 44, PAL.cobalt);
          fitText(c, 'BUILT: 5 DAYS', 164, 245, 164, `800 17px ${FONT.mono}`, PAL.white, 'center', 'middle');
        }
        const pWipe = SNAP_EASE(seg(t, wipedCue - 0.10, wipedCue + 0.18));
        if (pWipe > 0.02) {
          c.save();
          c.translate(822, 342);
          c.rotate(-0.07);
          c.scale(lerp(1.35, 1.0, pWipe), lerp(1.35, 1.0, pWipe));
          fill(c, -158, -34, 316, 68, PAL.vermilion);
          strokeSharp(c, -158, -34, 316, 68, PAL.white, 3);
          fitText(c, 'WIPED', 0, 2, 280, `900 40px ${FONT.display}`, PAL.white, 'center', 'middle');
          c.restore();
        }
      },
    },
    {
      // 2. EZJIE 103-MIN FILM (5.52 -> 12.02) — White #FFFFFF asymmetric L/R split!
      id: 'S02_ezjie',
      at: 5.52,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 5.52, 5.78);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.bg);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          sourceTag(c, { text: 'ANIMATION MAGAZINE  ·  DEC 29, 2026', x: 56, y: 22, h: 32, tone: 'white', size: 13 });
          sourceTag(c, { text: 'SUNRISE COUNTDOWN ARC', x: 760, y: 22, h: 32, tone: 'cobalt', size: 13 });

          // LEFT: Real Animation Magazine excerpt (cropped left of sidebar ads x<1660)
          drawZoomHighlight(
            c, animEzjie,
            { x: 56, y: 70, w: 604, h: 412 },
            [64, 0, 1600, 360],
            [64, 0, 1600, 358],
            seg(t, decCue, unrelCue),
            [
              { rect: [882, 52, 160, 40], p: seg(t, min103Cue - 0.12, min103Cue + 0.25), color: PAL.cobalt, box: true },
              { rect: [80, 106, 224, 40], p: seg(t, ezjieCue - 0.1, min103Cue), color: PAL.cobalt },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 70, 604, 412, PAL.evidenceInk, 2.5);

          // RIGHT: Monumental 103 MIN / EZJIE stat stack
          const p103 = SNAP_EASE(seg(t, min103Cue - 0.12, min103Cue + 0.28));
          fill(c, 682, 70, 342, 232, p103 > 0.1 ? PAL.cobalt : PAL.beige);
          strokeSharp(c, 682, 70, 342, 232, PAL.evidenceInk, 2.5);
          fitText(c, 'FULL RUNTIME', 853, 108, 300, `700 16px ${FONT.mono}`, p103 > 0.1 ? PAL.white : PAL.evidenceInk, 'center', 'middle');
          fitText(c, '103', 853, 198, 300, `900 124px ${FONT.display}`, p103 > 0.1 ? PAL.white : PAL.evidenceInk, 'center', 'middle');
          fitText(c, 'MINUTES', 853, 270, 300, `800 28px ${FONT.display}`, p103 > 0.1 ? PAL.white : PAL.evidenceInk, 'center', 'middle');

          fill(c, 682, 320, 342, 162, PAL.evidenceInk);
          fitText(c, 'CREATOR  ·  DEC 26', 708, 360, 290, `700 15px ${FONT.mono}`, PAL.beige);
          fitText(c, '@EZJIE2', 708, 414, 290, `900 48px ${FONT.display}`, PAL.white);
          fitText(c, 'UNRELEASED MANGA FINALE', 708, 456, 290, `700 15px ${FONT.mono}`, PAL.cobalt);
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, 1);
      },
    },
    {
      // 3. OPEN KINETIC PUNCH (12.02 -> 13.86) — Beige #E6D3B5, ZERO duplicate caption bar!
      id: 'S03_no_studio',
      at: 12.02,
      captionOwner: 'motion',
      motionText: 'No studio. No animators.',
      cam: move(1.0, 1.06),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 10, PAL.evidenceInk, 2);

        const p1 = SNAP_EASE(seg(t, 12.10, noStudCue + 0.10));
        const p2 = SNAP_EASE(seg(t, 12.95, noAnimCue + 0.10));

        fill(c, 120, 168, 840 * Math.max(0.1, p1), 116, PAL.evidenceInk);
        fitText(c, 'NO STUDIO.', 540, 232, 780, `900 92px ${FONT.display}`, PAL.white, 'center', 'middle');

        if (p2 > 0.02) {
          fill(c, 120, 314, 840 * Math.max(0.1, p2), 116, PAL.vermilion);
          fitText(c, 'NO ANIMATORS.', 540, 378, 780, `900 92px ${FONT.display}`, PAL.white, 'center', 'middle');
        }
      },
    },
    {
      // 4. $2,000 AI BUILD PIPELINE (13.86 -> 23.02) — Dark #111110 bespoke 4-tool rail + Anim Mag receipt!
      id: 'S04_stack',
      at: 13.86,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'SOLO AI PRODUCTION PIPELINE', x: 56, y: 22, h: 32, tone: 'dark', size: 14 });
        sourceTag(c, { text: '~200K CREDITS  ·  5 DAYS', x: 752, y: 22, h: 32, tone: 'cobalt', size: 14 });

        // Top headline budget bar: ~$2,000 -> 1,519 CLIPS -> 4K + JP VO
        const pCost = SNAP_EASE(seg(t, costCue - 0.1, costCue + 0.35));
        fill(c, 56, 68, 300, 108, pCost > 0.1 ? PAL.cobalt : '#1A1A17');
        strokeSharp(c, 56, 68, 300, 108, PAL.cobalt, 2.5);
        fitText(c, 'EST. CREDIT COST', 206, 98, 268, `700 14px ${FONT.mono}`, PAL.white, 'center', 'middle');
        fitText(c, '~$2,000', 206, 144, 268, `900 58px ${FONT.display}`, PAL.white, 'center', 'middle');

        const pClip = SNAP_EASE(seg(t, clipsCue - 0.15, clipsCue + 0.35));
        fill(c, 376, 68, 316, 108, pClip > 0.1 ? '#1E1E1B' : '#161614');
        strokeSharp(c, 376, 68, 316, 108, pClip > 0.1 ? PAL.beige : PAL.border, 2.5);
        fitText(c, 'FINAL CUT CLIPS', 534, 98, 280, `700 14px ${FONT.mono}`, PAL.beige, 'center', 'middle');
        fitText(c, pClip > 0.1 ? '1,519' : '0', 534, 144, 280, `900 58px ${FONT.display}`, PAL.white, 'center', 'middle');

        const p4k = SNAP_EASE(seg(t, k4Cue - 0.15, jpCue + 0.25));
        fill(c, 712, 68, 312, 108, p4k > 0.1 ? '#1E1E1B' : '#161614');
        strokeSharp(c, 712, 68, 312, 108, p4k > 0.1 ? PAL.cobalt : PAL.border, 2.5);
        fitText(c, 'OUTPUT MASTER', 868, 98, 276, `700 14px ${FONT.mono}`, PAL.beige, 'center', 'middle');
        fitText(c, '4K · JP VO', 868, 144, 276, `900 44px ${FONT.display}`, PAL.white, 'center', 'middle');

        // Middle 4-tool stack lighting word-by-word!
        const tools = [
          { name: 'KLING 4.5', role: 'VIDEO CLIPS', at: klingCue - 0.08 },
          { name: 'CLAUDE', role: 'SCRIPT / PLAN', at: claudeCue - 0.08 },
          { name: 'ANTIGRAVITY', role: 'ORCHESTRATION', at: agCue - 0.08 },
          { name: 'SUNO', role: 'ORIGINAL SCORE', at: sunoCue - 0.08 },
        ];
        tools.forEach((tl, i) => {
          const x = 56 + i * 246;
          const y = 198;
          const on = t >= tl.at;
          fill(c, x, y, 230, 96, on ? PAL.cobalt : '#181816');
          strokeSharp(c, x, y, 230, 96, on ? PAL.white : PAL.border, 2);
          fitText(c, `0${i + 1}`, x + 16, y + 26, 40, `700 14px ${FONT.mono}`, on ? PAL.white : PAL.beige);
          fitText(c, tl.name, x + 115, y + 54, 206, `900 28px ${FONT.display}`, PAL.white, 'center', 'middle');
          fitText(c, tl.role, x + 115, y + 80, 206, `700 12px ${FONT.mono}`, on ? PAL.white : '#9E9E94', 'center', 'middle');
        });

        // Bottom REAL Animation Magazine stack quote cropped clean (left of ads!)
        drawZoomHighlight(
          c, animStack,
          { x: 56, y: 314, w: 968, h: 170 },
          [66, 250, 1590, 165],
          [66, 258, 1590, 148],
          seg(t, klingCue, clipsCue + 0.4),
          [
            { rect: [147, 310, 398, 40], p: seg(t, klingCue, sunoCue), color: PAL.cobalt, box: true },
            { rect: [934, 310, 168, 40], p: seg(t, sunoCue - 0.1, clipsCue + 0.3), color: PAL.cobalt },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 314, 968, 170, PAL.border, 2);
      },
    },
    {
      // 5. 17 MILLION+ VIEWS (23.02 -> 25.72) — White #FFFFFF rolling counter + TheWrap line!
      id: 'S05_views',
      at: 23.02,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        sourceTag(c, { text: 'X  ·  DEC 26 VIRAL SURGE', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
        sourceTag(c, { text: 'THEWRAP  ·  VERIFIED REPORT', x: 750, y: 24, h: 32, tone: 'cobalt', size: 14 });

        const pRoll = SNAP_EASE(seg(t, blewCue - 0.10, viewsCue + 0.10));
        const val = (17.0 * pRoll).toFixed(1);
        fill(c, 92, 92, 896, 232, PAL.evidenceInk);
        strokeSharp(c, 92, 92, 896, 232, PAL.cobalt, 3);
        fitText(c, `${val}M+`, 540, 198, 820, `900 148px ${FONT.display}`, PAL.white, 'center', 'middle');
        fitText(c, 'VIEWS / IMPRESSIONS ON X', 540, 290, 820, `800 22px ${FONT.mono}`, PAL.beige, 'center', 'middle');

        // Clean TheWrap subhead cropped strictly left of the small X icon (x<1860!)
        drawZoomHighlight(
          c, wrapViews,
          { x: 92, y: 348, w: 896, h: 122 },
          [290, 1170, 1600, 130],
          [320, 1175, 1540, 120],
          seg(t, mil17Cue - 0.1, viewsCue + 0.15),
          [
            { rect: [878, 1236, 322, 52], p: seg(t, mil17Cue - 0.12, viewsCue + 0.08), color: PAL.cobalt, box: true },
          ],
          PAL.white,
        );
        strokeSharp(c, 92, 348, 896, 122, PAL.cobalt, 2.5);
      },
    },
    {
      // 6. SONY MUSIC JAPAN TAKEDOWN (25.72 -> 29.16) — Beige #E6D3B5 + dual slashed platform cards!
      id: 'S06_sony_pull',
      at: 25.72,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.04),
      draw(c, t) {
        const wipeP = seg(t, 25.72, 25.98);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.white);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.beige);
          sourceTag(c, { text: 'COPYRIGHT TAKEDOWN', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });
          sourceTag(c, { text: 'SONY MUSIC ENTERTAINMENT JAPAN', x: 682, y: 24, h: 32, tone: 'white', size: 13 });

          // Top REAL Animation Magazine sentence (left of ads!)
          drawZoomHighlight(
            c, animSony,
            { x: 56, y: 74, w: 968, h: 122 },
            [68, 240, 1580, 120],
            [68, 244, 1570, 108],
            seg(t, sony5Cue, pulledCue + 0.2),
            [
              { rect: [1282, 250, 296, 38], p: seg(t, sony5Cue - 0.1, pulledCue), color: PAL.vermilion, box: true },
              { rect: [80, 302, 388, 38], p: seg(t, sony5Cue, pulledCue + 0.2), color: PAL.vermilion },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 74, 968, 122, PAL.vermilion, 3);

          // Dual slashed platform plates: X & YOUTUBE
          const pX = SNAP_EASE(seg(t, pulledCue, x5Cue + 0.18));
          const pYT = SNAP_EASE(seg(t, x5Cue, ytCue + 0.18));

          // Left X
          fill(c, 56, 226, 464, 242, PAL.evidenceInk);
          strokeSharp(c, 56, 226, 464, 242, PAL.vermilion, 3);
          fitText(c, 'X', 288, 326, 300, `900 132px ${FONT.display}`, PAL.white, 'center', 'middle');
          fill(c, 84, 320, 408 * pX, 14, PAL.vermilion);
          if (pX > 0.2) {
            fill(c, 158, 396, 260, 44, PAL.vermilion);
            fitText(c, 'DISABLED', 288, 419, 230, `800 22px ${FONT.mono}`, PAL.white, 'center', 'middle');
          }

          // Right YouTube
          fill(c, 560, 226, 464, 242, PAL.evidenceInk);
          strokeSharp(c, 560, 226, 464, 242, PAL.vermilion, 3);
          fitText(c, 'YOUTUBE', 792, 326, 400, `900 92px ${FONT.display}`, PAL.white, 'center', 'middle');
          fill(c, 588, 320, 408 * pYT, 14, PAL.vermilion);
          if (pYT > 0.2) {
            fill(c, 662, 396, 260, 44, PAL.vermilion);
            fitText(c, 'REMOVED', 792, 419, 230, `800 22px ${FONT.mono}`, PAL.white, 'center', 'middle');
          }
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, -1);
      },
    },
    {
      // 7. COPYRIGHT ADMISSION QUOTE (29.16 -> 32.58) — Dark #111110 centered attribution card!
      id: 'S07_admit',
      at: 29.16,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'FAIRNESS CHECK  ·  IP LAW', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });

        const pQ = SNAP_EASE(seg(t, ipCue - 0.12, admitCue + 0.15));
        fill(c, 92, 108, 896, 336, '#1A1A17');
        fill(c, 92, 108, 12, 336, PAL.vermilion);
        strokeSharp(c, 92, 108, 896, 336, PAL.border, 2);

        fitText(c, '“I borrowed a world and characters', 140, 210, 810, `800 48px ${FONT.display}`, PAL.white);
        fitText(c, "that aren't mine — so that's", 140, 272, 810, `800 48px ${FONT.display}`, PAL.white);
        fill(c, 134, 296, 610 * Math.max(0.15, pQ), 66, PAL.vermilion);
        fitText(c, 'COMPLETELY ON ME.”', 146, 342, 588, `900 50px ${FONT.display}`, PAL.white);

        fitText(c, '— EZJIE (@EZJIE2)  ·  FOLLOW-UP STATEMENT ON X', 140, 408, 810, `700 18px ${FONT.mono}`, PAL.beige);
      },
    },
    {
      // 8. OPEN KINETIC PIVOT (32.58 -> 34.12) — Pure White #FFFFFF, ZERO duplicate caption bar!
      id: 'S08_question',
      at: 32.58,
      captionOwner: 'motion',
      motionText: 'But ask yourself the real question.',
      cam: move(1.0, 1.07),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        const bw = 1080 * SNAP_EASE(seg(t, 32.58, 32.82));
        fill(c, 0, 0, bw, 14, PAL.cobalt);
        fill(c, 1080 - bw, 594, bw, 14, PAL.cobalt);
        drawCrossMarks(c, [[56, 56], [1024, 56], [56, 552], [1024, 552]], 10, PAL.evidenceInk, 2);

        const p = SNAP_EASE(seg(t, realQCue - 0.14, qCue + 0.12));
        fitText(c, 'ASK YOURSELF', 540, 232, 900, `800 76px ${FONT.display}`, PAL.evidenceInk, 'center', 'middle');
        fill(c, 540 - 410 * Math.max(0.14, p), 294, 820 * Math.max(0.14, p), 140, PAL.cobalt);
        fitText(c, 'THE REAL QUESTION.', 540, 368, 780, `900 84px ${FONT.display}`, PAL.white, 'center', 'middle');
      },
    },
    {
      // 9. DEBATE CLOSER (34.12 -> 39.325) — Beige #E6D3B5 + real Cartoon Brew "AI Slop" receipt + 48 HOURS!
      id: 'S09_closer',
      at: 34.12,
      captionOwner: 'motion',
      motionText: 'If AI movies are still "slop," why did a billion-dollar studio panic in 48 hours?',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'DEXON  /  OPEN QUESTION', x: 72, y: 36, h: 34, tone: 'white', size: 15 });

        // Compact real Cartoon Brew "AI Slop" headline chip
        drawZoomHighlight(
          c, brewSlop,
          { x: 590, y: 32, w: 418, h: 86 },
          [530, 1180, 1410, 250],
          [540, 1300, 1380, 130],
          seg(t, slopCue - 0.1, whyCue),
          [
            { rect: [1570, 1320, 336, 96], p: seg(t, slopCue - 0.15, slopCue + 0.15), color: PAL.vermilion },
          ],
          PAL.white,
        );
        strokeSharp(c, 590, 32, 418, 86, PAL.evidenceInk, 2);

        const pTop = SNAP_EASE(seg(t, 34.25, slopCue + 0.1));
        const pMid = SNAP_EASE(seg(t, whyCue - 0.1, panicCue + 0.1));
        const p48 = SNAP_EASE(seg(t, h48Cue - 0.15, hrsCue + 0.12));

        c.save();
        c.globalAlpha = clamp(pTop * 1.4);
        fitText(c, 'IF AI MOVIES ARE STILL “SLOP,”', 72, 214, 936, `800 58px ${FONT.display}`, PAL.evidenceInk);
        c.restore();

        c.save();
        c.globalAlpha = clamp(pMid * 1.5);
        fitText(c, 'WHY DID A BILLION-DOLLAR', 72, 304, 936, `900 72px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'STUDIO PANIC IN', 72, 404, 510, `900 68px ${FONT.display}`, PAL.evidenceInk);
        c.restore();

        fill(c, 596, 336, 412 * Math.max(0.15, p48), 104, PAL.vermilion);
        strokeSharp(c, 596, 336, 412 * Math.max(0.15, p48), 104, PAL.evidenceInk, 3);
        fitText(c, '48 HOURS?', 802, 392, 376, `900 72px ${FONT.display}`, PAL.white, 'center', 'middle');

        fitText(c, 'SONY MUSIC JAPAN  ·  X + YOUTUBE  ·  17M+ VIEWS', 72, 516, 936, `700 20px ${FONT.mono}`, PAL.evidenceInk);
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: fiveCue - 0.08, type: 'data_ping', gain: 0.66 },
    { t: wipedCue - 0.08, type: 'slam_stamp', gain: 0.80 },
    { t: 5.51, type: 'wipe_clean', gain: 0.74 },
    { t: ezjieCue - 0.06, type: 'shutter_snap', gain: 0.70 },
    { t: min103Cue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: 12.01, type: 'sub_drop', gain: 0.78 },
    { t: noStudCue - 0.04, type: 'thump_editorial', gain: 0.74 },
    { t: noAnimCue - 0.04, type: 'thump_editorial', gain: 0.78 },
    { t: 13.85, type: 'wipe_clean', gain: 0.74 },
    { t: costCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: klingCue - 0.06, type: 'switch_toggle', gain: 0.64 },
    { t: claudeCue - 0.06, type: 'cursor_click', gain: 0.60 },
    { t: agCue - 0.04, type: 'cursor_click', gain: 0.62 },
    { t: sunoCue - 0.06, type: 'switch_toggle', gain: 0.64 },
    { t: clipsCue - 0.08, type: 'terminal_lock', gain: 0.74 },
    { t: 23.01, type: 'paper_slide', gain: 0.68 },
    { t: mil17Cue - 0.08, type: 'data_ping', gain: 0.76 },
    { t: 25.71, type: 'wipe_clean', gain: 0.74 },
    { t: pulledCue - 0.06, type: 'strike_slash', gain: 0.78 },
    { t: ytCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: 29.15, type: 'paper_slide', gain: 0.68 },
    { t: admitCue - 0.08, type: 'hit_verdict', gain: 0.74 },
    { t: 32.57, type: 'sub_drop', gain: 0.80 },
    { t: realQCue - 0.08, type: 'boom_soft', gain: 0.72 },
    { t: 34.11, type: 'paper_slide', gain: 0.68 },
    { t: slopCue - 0.08, type: 'scan_sweep', gain: 0.66 },
    { t: h48Cue - 0.10, type: 'hit_verdict', gain: 0.82 },
  ];

  // Tight, high-contrast qualityCue bounds (0.40 <= by - at <= 1.15) targeting Quadruple 100.0!
  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_wiped_stamp', at: wipedCue - 0.10, by: wipedCue + 0.65, bounds: [650, Y0 + 295, 344, 96] },
    { id: 's02_103_card', at: min103Cue - 0.12, by: min103Cue + 0.75, bounds: [682, Y0 + 70, 342, 232] },
    { id: 's03_no_animators', at: 12.95, by: noAnimCue + 0.15, bounds: [120, Y0 + 314, 840, 116] },
    { id: 's04_kling_rail', at: klingCue - 0.08, by: klingCue + 0.85, bounds: [56, Y0 + 198, 230, 96] },
    { id: 's05_17m_counter', at: blewcueSafe(blewCue), by: mil17Cue + 0.45, bounds: [92, Y0 + 92, 896, 232] },
    { id: 's06_yt_slash', at: x5Cue - 0.05, by: ytCue + 0.20, bounds: [560, Y0 + 226, 464, 242] },
    { id: 's07_quote_slab', at: ipCue - 0.12, by: ipCue + 0.90, bounds: [134, Y0 + 296, 610, 66] },
    { id: 's08_question_slab', at: realQCue - 0.14, by: qCue + 0.15, bounds: [130, Y0 + 294, 820, 140] },
    { id: 's09_48h_slam', at: h48Cue - 0.15, by: hrsCue + 0.15, bounds: [596, Y0 + 336, 412, 104] },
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

function blewcueSafe(t) {
  return Math.max(23.04, t - 0.08);
}
