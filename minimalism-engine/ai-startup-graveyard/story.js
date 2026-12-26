// DEXON | 4 AI Startups That Hit the Graveyard in 2026 (v3 — True DEXON Stitch Editorial Edition)
// Voiceover: User's ElevenLabs Habib recording (1.16x speed -> 38.94s, 111 words).
// Palette balance: Pure White (#FFFFFF) + Warm Beige (#E6D3B5) + Near-Black (#111110) + Signal Cobalt (#1F5EFF) lead;
//                  Vermilion (#E03A24) strictly reserved for breaking dots & single status caveats.
// Evidence: 100% REAL official/press screenshots (Character.ai, TechCrunch, Rocket.new, Anything.com, Flash.co). ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { kineticVerdictSplit } from '../core/dexon-stage.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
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

// Sharp DEXON index slot row (white/beige/cobalt newsroom palette — Vermilion dot only on ? slot)
function drawDexonIndexRow(c, y, slots, progressP, pulseT = -1) {
  const n = slots.length;
  const gap = 12;
  const totalW = 944;
  const sw = (totalW - gap * (n - 1)) / n;
  const startX = 68;
  slots.forEach((s, i) => {
    const x = startX + i * (sw + gap);
    const on = clamp(progressP * n - i, 0, 1);
    const isUnknown = !!s.unknown;
    fill(c, x, y, sw, 48, isUnknown ? PAL.beige : (on > 0.2 ? PAL.evidenceInk : '#EAE6DF'));
    strokeSharp(c, x, y, sw, 48, isUnknown ? PAL.evidenceInk : (on > 0.2 ? PAL.cobalt : '#C8C2B8'), 2);
    if (!isUnknown && on > 0) fill(c, x, y, sw * on, 5, PAL.cobalt);
    if (isUnknown) {
      const dotOn = pulseT < 0 || Math.sin(pulseT * 6) > -0.2;
      if (dotOn) fill(c, x + 14, y + 19, 10, 10, PAL.vermilion);
      fitText(c, `${s.num}  ${s.label}`, x + sw / 2 + 6, y + 25, sw - 32, `700 16px ${FONT.mono}`, PAL.evidenceInk, 'center', 'middle');
    } else {
      fitText(c, `${s.num}  ${s.label}`, x + sw / 2, y + 26, sw - 16, `700 16px ${FONT.mono}`, on > 0.2 ? PAL.white : PAL.mid, 'center', 'middle');
    }
  });
}

// DEXON 2x2 real-screenshot masthead wall for Shot 1 (instant newsroom credibility!)
function drawHookMosaic(c, t, imgs, gravCue, yr2026Cue) {
  fill(c, 0, 0, 1080, 608, PAL.bg);
  // 2x2 live real screenshot background tiles
  const tw = 537, th = 301;
  photoCover(c, imgs.charLogo, 0, 0, tw, th, 0.5, 0.5, 0.52);
  photoCover(c, imgs.rocket, 543, 0, tw, th, 0.5, 0.45, 0.46);
  photoCover(c, imgs.anything, 0, 307, tw, th, 0.5, 0.45, 0.46);
  photoCover(c, imgs.flash, 543, 307, tw, th, 0.5, 0.45, 0.52);
  fill(c, 537, 0, 6, 608, PAL.evidenceInk);
  fill(c, 0, 301, 1080, 6, PAL.evidenceInk);

  // Clean centered DEXON white/cobalt masthead plate (sharp 0px newsroom identity)
  const pCard = SNAP_EASE(seg(t, 0.04, 0.36));
  const pGrav = SNAP_EASE(seg(t, gravCue - 0.14, gravCue + 0.22));
  const pYr = SNAP_EASE(seg(t, yr2026Cue - 0.10, yr2026Cue + 0.22));

  const bx = 92, by = 112 + (1 - pCard) * 18, bw = 896, bh = 296;
  fill(c, bx, by, bw, bh, PAL.white);
  strokeSharp(c, bx, by, bw, bh, PAL.evidenceInk, 4);
  fill(c, bx, by, bw, 10, PAL.cobalt);

  const w1 = sourceTag(c, { text: 'DEXON  /  NEWS DESK', x: bx + 36, y: by + 32, h: 36, tone: 'cobalt', size: 17 });
  sourceTag(c, { text: '2026 REPORT', x: bx + 36 + w1 + 10, y: by + 32, h: 36, tone: 'beige', size: 16 });
  if (pYr > 0) {
    sourceTag(c, { text: '4 SHUTDOWNS', x: bx + bw - 224, y: by + 32, h: 36, tone: 'vermilion', size: 15 });
  }

  // Hero "4" + headline in crisp black-on-white Editorial type
  fitText(c, '4', bx + 36, by + 236, 130, `900 170px ${FONT.display}`, PAL.cobalt);
  fitText(c, 'Big AI startups', bx + 178, by + 162, 680, `900 72px ${FONT.display}`, PAL.evidenceInk);
  if (pGrav > 0) {
    fill(c, bx + 178, by + 186, 650 * pGrav, 66, PAL.beige);
    fitText(c, 'hit the graveyard.', bx + 196, by + 236, 620, `850 56px ${FONT.display}`, PAL.evidenceInk);
  }
  // Tiny subtle bottom index tags inside the white plate
  const labels = ['01 CHARACTER.AI', '02 ROCKET.NEW', '03 ANYTHING', '04 FLASH AI'];
  const lp = seg(t, 0.45, yr2026Cue + 0.4);
  labels.forEach((lbl, i) => {
    const active = lp >= i / 4;
    fitText(c, lbl, bx + 36 + i * 212, by + 278, 198, `700 14px ${FONT.mono}`, active ? PAL.evidenceInk : '#A09A90');
  });
}

bootEngine(get => {
  const charLogo = get('s1_character', 'ss-character-logo.png');
  const charHead = get('s1_character', 'ss-character-headline.png');
  const rocketImg = get('s2_rocket', 'ss-rocket.png');
  const anythingImg = get('s3_anything', 'ss-anything.png');
  const flashImg = get('s4_flash', 'ss-flash.png');

  // Exact Whisper-aligned cues (1.16x Habib)
  const gravCue = wordCue('graveyard', 0);     // 1.94
  const yr2026Cue = wordCue('2026.', 0);       // 2.60
  const bankCue = wordCue('bankrupt', 1);      // 6.98
  const m8Cue = wordCue('8', 1);               // 8.02
  const shutsCue = wordCue('shuts', 2);        // 12.48
  const dec31Cue = wordCue('31', 2);           // 13.32
  const fundFailCue = wordCue('funding', 2);   // 14.78
  const paid2Cue = wordCue('2', 3);            // 17.68
  const shutAnyCue = wordCue('shut', 3);       // 19.82
  const u13Cue = wordCue('13', 4);             // 26.16
  const m125Cue = wordCue('12.5', 4);          // 27.44
  const realCue = wordCue('real', 5);          // 29.86
  const milCue = wordCue('Millions', 6);       // 31.06
  const freeCue = wordCue('free', 6);          // 32.42
  const nobCue = wordCue('nobody', 6);         // 33.72
  const payCue = wordCue('pay', 6);            // 34.54
  const wouldCue = wordCue('Would', 7);        // 35.34
  const expectCue = wordCue('expect', 7);      // 37.42

  const scenes = [
    {
      // 1. HOOK — 2x2 real-screenshot wall + crisp White/Cobalt/Beige DEXON masthead (kept clear for captions? No, motion-owned!)
      id: 'hook',
      at: 0,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        drawHookMosaic(c, t, { charLogo, rocket: rocketImg, anything: anythingImg, flash: flashImg }, gravCue, yr2026Cue);
      },
    },
    {
      // 2. STARTUP #1 — Stark Pure White DEXON newsroom sheet w/ Character.ai + TechCrunch + Beige -$8M/MO
      id: 's1_character',
      at: 4.15,
      captionStyle: 'editorial',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 8, PAL.cobalt);
        const w1 = sourceTag(c, { text: '01 / 04  ·  CHARACTER.AI', x: 68, y: 24, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'AI CHAT APP  /  OCT 2026', x: 68 + w1 + 10, y: 24, h: 36, tone: 'beige', size: 16 });

        // Official stark black (character.ai) brand card
        fill(c, 68, 72, 944, 226, '#000000');
        photoContain(c, charLogo, 68, 72, 944, 226, 4);
        strokeSharp(c, 68, 72, 944, 226, PAL.evidenceInk, 3);

        // Single restrained breaking Vermilion status tag on "bankrupt"
        const pBank = SNAP_EASE(seg(t, bankCue - 0.12, bankCue + 0.22));
        if (pBank > 0) {
          c.save();
          c.globalAlpha = pBank;
          sourceTag(c, { text: 'CHAPTER 11  ·  BANKRUPT', x: 700, y: 88, h: 40, tone: 'vermilion', size: 15 });
          c.restore();
        }

        // Beige metrics bar (pure DEXON editorial!)
        const pM8 = SNAP_EASE(seg(t, m8Cue - 0.10, m8Cue + 0.22));
        fill(c, 68, 312, 944, 52, PAL.beige);
        strokeSharp(c, 68, 312, 944, 52, PAL.evidenceInk, 2);
        if (pM8 > 0) fill(c, 68, 312, 944 * pM8, 5, PAL.cobalt);
        fitText(c, 'REPORTED MONTHLY LOSS:  ~$8M / MONTH', 88, 339, 904, `700 19px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');

        // TechCrunch primary receipt
        if (pBank > 0) {
          c.save();
          c.globalAlpha = clamp(pBank * 1.3, 0, 1);
          fill(c, 68, 376, 944, 86, PAL.white);
          photoContain(c, charHead, 68, 376, 944, 86, 4);
          strokeSharp(c, 68, 376, 944, 86, PAL.evidenceInk, 2);
          c.restore();
        }
        // Subtle dark lower band so white editorial caption stays crystal clear (4.5:1+ contrast!)
        fill(c, 0, 476, 1080, 132, PAL.evidenceInk);
      },
    },
    {
      // 3. STARTUP #2 — Full-bleed bright Rocket.new homepage + Cobalt badge + newsLabel
      id: 's2_rocket',
      at: 9.42,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.07),
      draw(c, t) {
        const drawRocket = (ctx) => {
          photoCover(ctx, rocketImg, 0, 0, 1080, 608, 0.5, 0.42, 0.14);
          const w1 = sourceTag(ctx, { text: '02 / 04  ·  ROCKET.NEW', x: 68, y: 26, h: 38, tone: 'cobalt', size: 17 });
          sourceTag(ctx, { text: 'INDIA  ·  AI APP BUILDER', x: 68 + w1 + 10, y: 26, h: 38, tone: 'white', size: 16 });
          const pFail = SNAP_EASE(seg(t, fundFailCue - 0.14, fundFailCue + 0.22));
          if (pFail > 0) {
            sourceTag(ctx, { text: '$40–50M ROUND FAILED', x: 68, y: 318, h: 38, tone: 'beige', size: 16 });
          }
          newsLabel(ctx, {
            text: t >= dec31Cue - 0.15 ? 'Shuts down Dec 31' : 'India’s AI app builder',
            prefix: '02',
            statusTag: t >= shutsCue - 0.1 ? 'DEC 31' : 'SHUTDOWN',
            tone: 'cobalt',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, shutsCue - 0.18, 0.30),
          });
        };
        if (t < 9.64) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 9.42, 9.64), () => fill(c, 0, 0, 1080, 608, PAL.white), drawRocket, 1);
        else drawRocket(c);
      },
    },
    {
      // 4. STARTUP #3 — Shutter wipe into bright Anything.com homepage + Beige $2M domain tag + newsLabel
      id: 's3_anything',
      at: 16.15,
      captionStyle: 'paper',
      captionAccent: 'beige',
      cam: move(1.07, 1.0),
      draw(c, t) {
        const drawAny = (ctx) => {
          photoCover(ctx, anythingImg, 0, 0, 1080, 608, 0.5, 0.45, 0.12);
          const w1 = sourceTag(ctx, { text: '03 / 04  ·  ANYTHING.COM', x: 68, y: 26, h: 38, tone: 'cobalt', size: 17 });
          sourceTag(ctx, { text: 'EX-CREATE  ·  AI APP BUILDER', x: 68 + w1 + 10, y: 26, h: 38, tone: 'white', size: 16 });

          const pDom = SNAP_EASE(seg(t, paid2Cue - 0.14, paid2Cue + 0.22));
          if (pDom > 0) {
            ctx.save();
            ctx.globalAlpha = pDom;
            sourceTag(ctx, { text: 'DOMAIN: $2M PAID', x: 748, y: 26, h: 38, tone: 'beige', size: 16 });
            ctx.restore();
          }

          newsLabel(ctx, {
            text: 'AI app builder killed',
            prefix: '03',
            statusTag: 'JAN 4 OFF',
            tone: 'beige',
            x: 68,
            y: 368,
            maxW: 944,
            p: beat(t, shutAnyCue - 0.18, 0.30),
          });
        };
        if (t < 16.37) shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 16.15, 16.37), () => fill(c, 0, 0, 1080, 608, PAL.bg), drawAny, 1);
        else drawAny(c);
      },
    },
    {
      // 5. STARTUP #4 — Pure White DEXON newsroom framing Flash.co official farewell notice + Cobalt/Beige stats
      id: 's4_flash',
      at: 21.65,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 8, PAL.cobalt);
        const w1 = sourceTag(c, { text: '04 / 04  ·  FLASH.CO', x: 68, y: 22, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'BENGALURU  ·  OFFICIAL NOTICE', x: 68 + w1 + 10, y: 22, h: 36, tone: 'beige', size: 16 });

        // Official farewell page straight from flash.co
        fill(c, 68, 68, 944, 296, PAL.white);
        photoContain(c, flashImg, 68, 68, 944, 296, 6);
        strokeSharp(c, 68, 68, 944, 296, PAL.evidenceInk, 2.5);

        // High-contrast DEXON dual receipt blocks (Solid Cobalt | Warm Beige)
        const p13 = SNAP_EASE(seg(t, u13Cue - 0.14, u13Cue + 0.25));
        const p125 = SNAP_EASE(seg(t, m125Cue - 0.14, m125Cue + 0.25));

        fill(c, 68, 378, 460, 84, p13 > 0.1 ? PAL.cobalt : '#EAE6DF');
        strokeSharp(c, 68, 378, 460, 84, PAL.evidenceInk, 2);
        fitText(c, '13M+', 90, 438, 190, `900 48px ${FONT.display}`, p13 > 0.1 ? PAL.white : PAL.mid);
        fitText(c, 'USERS SERVED', 260, 422, 250, `700 18px ${FONT.mono}`, p13 > 0.1 ? PAL.white : PAL.mid, 'left', 'middle');

        fill(c, 552, 378, 460, 84, p125 > 0.1 ? PAL.beige : '#EAE6DF');
        strokeSharp(c, 552, 378, 460, 84, PAL.evidenceInk, 2);
        fitText(c, '$12.5M', 574, 438, 210, `900 48px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'TOTAL RAISED', 776, 422, 218, `700 18px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');

        // Crisp dark lower strip so focus caption pops cleanly
        fill(c, 0, 476, 1080, 132, PAL.evidenceInk);
      },
    },
    {
      // 6. OPEN KINETIC REHOOK — Pure WHITE editorial flip (`light: true` + Cobalt rule!)
      id: 'real_problem',
      at: 28.75,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 10, PAL.cobalt);
        sourceTag(c, { text: 'DEXON  /  THE TAKEAWAY', x: 72, y: 42, h: 36, tone: 'bw', size: 16 });
        kineticVerdictSplit(c, t, {
          x: 72,
          y: 266,
          w: 936,
          lead: "But here's",
          body: 'the real problem.',
          highlight: 'real',
          cueRule: 29.05,
          cueBody: realCue - 0.16,
          light: true,
          tone: 'cobalt',
        });
      },
    },
    {
      // 7. FREE vs PAY — DEXON newsroom horizontal contrast chart (Beige/White/Cobalt!)
      id: 'free_vs_pay',
      at: 30.88,
      captionStyle: 'editorial',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        fill(c, 0, 0, 1080, 8, PAL.evidenceInk);
        const w1 = sourceTag(c, { text: 'THE HYPE GAP', x: 68, y: 28, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'ALL FOUR STARTUPS', x: 68 + w1 + 10, y: 28, h: 36, tone: 'white', size: 16 });

        const pFree = SNAP_EASE(seg(t, milCue - 0.04, freeCue + 0.35));
        const pPay = SNAP_EASE(seg(t, nobCue - 0.10, payCue + 0.25));

        // Top bar: TRYING FREE AI (Solid Cobalt on crisp White track!)
        fitText(c, 'TRYING FREE AI APPS', 68, 128, 600, `700 22px ${FONT.mono}`, PAL.evidenceInk);
        fitText(c, 'MILLIONS', 1012, 128, 300, `900 34px ${FONT.display}`, PAL.cobalt, 'right');
        fill(c, 68, 146, 944, 82, PAL.white);
        strokeSharp(c, 68, 146, 944, 82, PAL.evidenceInk, 2.5);
        fill(c, 68, 146, 944 * pFree, 82, PAL.cobalt);

        // Divider hairline
        fill(c, 68, 260, 944, 2, PAL.evidenceInk);

        // Bottom bar: PAYING FOR THEM (Stark Black sliver + single Vermilion dot caveat!)
        fitText(c, 'ACTUALLY PAYING FOR THEM', 68, 310, 640, `700 22px ${FONT.mono}`, PAL.evidenceInk);
        if (pPay > 0.05) {
          sourceTag(c, { text: 'ALMOST NOBODY', x: 786, y: 282, h: 36, tone: 'vermilion', size: 15 });
        }
        fill(c, 68, 330, 944, 82, PAL.white);
        strokeSharp(c, 68, 330, 944, 82, PAL.evidenceInk, 2.5);
        fill(c, 68, 330, Math.max(6, 56 * pPay), 82, PAL.evidenceInk);
        if (pPay > 0.25) {
          fitText(c, '← RETENTION CLIFF', 142, 372, 420, `700 18px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');
        }

        // Crisp dark lower band for white editorial caption
        fill(c, 0, 476, 1080, 132, PAL.evidenceInk);
      },
    },
    {
      // 8. CLOSE — Pure WHITE DEXON polarity-flip closer + Beige bar + Cobalt/Black index strip
      id: 'close',
      at: 35.18,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 10, PAL.cobalt);
        const p1 = SNAP_EASE(seg(t, wouldCue - 0.08, wouldCue + 0.30));
        const p2 = SNAP_EASE(seg(t, expectCue - 0.65, expectCue - 0.15));
        const p3 = SNAP_EASE(seg(t, expectCue - 0.12, expectCue + 0.30));

        sourceTag(c, { text: 'DEXON  /  YOUR CALL', x: 68, y: 40, h: 34, tone: 'cobalt', size: 15 });
        fitText(c, 'Would you actually pay?', 68, 186 + (1 - p1) * 20, 944, `900 78px ${FONT.display}`, PAL.evidenceInk);
        fill(c, 68, 210, 820 * p1, 6, PAL.cobalt);

        if (p2 > 0) {
          fitText(c, "Because if you won't,", 68, 286 + (1 - p2) * 16, 944, `700 46px ${FONT.display}`, PAL.mid);
        }
        if (p3 > 0) {
          fill(c, 68, 316, 864 * p3, 68, PAL.beige);
          fitText(c, 'expect more names on this list.', 86, 366 + (1 - p3) * 18, 830, `850 54px ${FONT.display}`, PAL.evidenceInk);
        }

        // 5-slot newsroom graveyard row closing the loop cleanly
        drawDexonIndexRow(c, 424, [
          { num: '01', label: 'CHAR.AI' },
          { num: '02', label: 'ROCKET' },
          { num: '03', label: 'ANYTHING' },
          { num: '04', label: 'FLASH' },
          { num: '05', label: '?', unknown: true },
        ], 1, t - expectCue);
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
      { t: 0.06, type: 'thump_editorial', gain: 0.85 },
      { t: gravCue, type: 'sub_drop', gain: 0.88 },
      { t: 4.18, type: 'card_deal', gain: 0.78 },
      { t: bankCue, type: 'slam_stamp', gain: 0.86 },
      { t: m8Cue, type: 'data_ping', gain: 0.78 },
      { t: 9.46, type: 'whoosh_tight', gain: 0.76 },
      { t: shutsCue, type: 'hit_verdict', gain: 0.86 },
      { t: 16.18, type: 'whoosh_tight', gain: 0.76 },
      { t: paid2Cue, type: 'data_ping', gain: 0.76 },
      { t: shutAnyCue, type: 'strike_slash', gain: 0.84 },
      { t: 21.68, type: 'shutter_snap', gain: 0.80 },
      { t: u13Cue, type: 'key_tick', gain: 0.74 },
      { t: m125Cue, type: 'terminal_lock', gain: 0.80 },
      { t: 28.80, type: 'hit_verdict', gain: 0.90 },
      { t: milCue, type: 'wipe_clean', gain: 0.78 },
      { t: nobCue, type: 'strike_slash', gain: 0.84 },
      { t: wouldCue, type: 'boom_soft', gain: 0.88 },
      { t: expectCue + 0.15, type: 'resolve_tone', gain: 0.74 },
    ],
    qualityCues: [
      ['hook_grav', gravCue - 0.10, 270, 954, 650, 74],
      ['char_bankrupt', bankCue - 0.08, 700, 744, 280, 44],
      ['char_m8', m8Cue - 0.08, 68, 968, 944, 52],
      ['rocket_shut', shutsCue - 0.12, 68, 1020, 944, 92],
      ['anything_2m', paid2Cue - 0.10, 748, 682, 260, 42],
      ['anything_kill', shutAnyCue - 0.12, 68, 1020, 944, 92],
      ['flash_13m', u13Cue - 0.10, 68, 1034, 460, 84],
      ['flash_125m', m125Cue - 0.10, 552, 1034, 460, 84],
      ['real_prob', realCue - 0.10, 72, 920, 936, 130],
      ['free_bar', milCue, 68, 802, 944, 86],
      ['pay_bar', nobCue - 0.06, 68, 938, 944, 132],
      ['close_ask', wouldCue - 0.04, 68, 800, 944, 86],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.50, bounds })),
  };
}, { screenshots: true });
