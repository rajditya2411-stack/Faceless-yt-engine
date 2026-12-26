// DEXON | 4 AI Startups That Hit the Graveyard in 2026
// Voiceover: User's ElevenLabs Habib recording (1.16x speed -> ~38.94s, 111 words).
// Tone: serious — sober AI post-mortem & business-model realism (zero jokes).
// Design: Stitch Editorial System — #111110 / #FFFFFF / #E6D3B5 + Cobalt (#1F5EFF) / Vermilion (#E03A24), 0px sharp corners.
// Evidence: 100% REAL official/press screenshots (Character.ai, TechCrunch, Rocket.new, Anything.com, Flash.co). ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { beat, fill, sourceTag, newsLabel, wideCamera } from '../core/dexon-news.js';
import { kineticVerdictSplit } from '../core/dexon-stage.js';
import { SNAP_EASE } from '../core/dexon-motion.js';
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

function drawSlotRow(c, y, slots, progressP, pulseT = -1) {
  const n = slots.length;
  const gap = 14;
  const totalW = 936;
  const sw = (totalW - gap * (n - 1)) / n;
  const startX = 72;
  slots.forEach((s, i) => {
    const x = startX + i * (sw + gap);
    const on = clamp(progressP * n - i, 0, 1);
    const isUnknown = s.unknown;
    fill(c, x, y, sw, 46, isUnknown ? '#171716' : (on > 0.2 ? '#1A1A18' : '#141413'));
    c.strokeStyle = isUnknown ? PAL.vermilion : (on > 0.2 ? (s.color || PAL.vermilion) : '#2C2C2A');
    c.lineWidth = isUnknown || on > 0.2 ? 2 : 1;
    c.strokeRect(x, y, sw, 46);
    if (!isUnknown && on > 0) fill(c, x, y, sw * on, 4, s.color || PAL.vermilion);
    if (isUnknown && pulseT >= 0) {
      const a = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(pulseT * 6));
      c.save();
      c.globalAlpha = a;
      fitText(c, `${s.num}  ${s.label}`, x + sw / 2, y + 25, sw - 16, `700 16px ${FONT.mono}`, PAL.vermilion, 'center', 'middle');
      c.restore();
    } else {
      fitText(c, `${s.num}  ${s.label}`, x + sw / 2, y + 25, sw - 16, `700 16px ${FONT.mono}`, on > 0.2 ? PAL.ink : PAL.inkSoft, 'center', 'middle');
    }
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
      // 1. HOOK — OPEN KINETIC ("Four big AI startups hit the graveyard in 2026.")
      id: 'hook',
      at: 0,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        sourceTag(c, { text: 'DEXON  /  AI STARTUP GRAVEYARD', x: 72, y: 42, h: 36, tone: 'vermilion', size: 17 });
        const p4 = SNAP_EASE(seg(t, 0.04, 0.34));
        const pSub = SNAP_EASE(seg(t, 0.36, 0.85));
        const pGrav = SNAP_EASE(seg(t, gravCue - 0.14, gravCue + 0.24));
        const pYr = SNAP_EASE(seg(t, yr2026Cue - 0.12, yr2026Cue + 0.22));

        // Giant hero "4" + stacked headline
        c.save();
        c.translate(72, 268);
        const sc = 1.15 - 0.15 * p4;
        c.scale(sc, sc);
        fitText(c, '4', 0, 0, 150, `900 184px ${FONT.display}`, PAL.vermilion);
        c.restore();

        fitText(c, 'BIG AI STARTUPS', 210, 198 + (1 - pSub) * 18, 800, `900 66px ${FONT.display}`, PAL.ink);
        if (pGrav > 0) {
          fitText(c, 'hit the graveyard', 210, 272 + (1 - pGrav) * 20, 800, `800 58px ${FONT.display}`, PAL.beige);
          fill(c, 210, 290, 640 * pGrav, 5, PAL.vermilion);
        }
        if (pYr > 0) {
          sourceTag(c, { text: '2026  ·  FOUR CASUALTIES', x: 210, y: 312, h: 38, tone: 'dark', size: 17 });
        }

        // Bottom 4 index slots priming the 4 stories
        drawSlotRow(c, 424, [
          { num: '01', label: 'CHARACTER.AI', color: PAL.vermilion },
          { num: '02', label: 'ROCKET.NEW', color: PAL.vermilion },
          { num: '03', label: 'ANYTHING', color: PAL.vermilion },
          { num: '04', label: 'FLASH AI', color: PAL.vermilion },
        ], seg(t, 0.5, yr2026Cue + 0.5));
      },
    },
    {
      // 2. STARTUP #1 — REAL Character.ai logo + TechCrunch bankruptcy headline
      id: 's1_character',
      at: 4.15,
      captionStyle: 'editorial',
      cam: move(1.0, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: '01 / 04  ·  CHARACTER.AI', x: 68, y: 24, h: 36, tone: 'vermilion', size: 16 });
        sourceTag(c, { text: 'AI CHAT APP  /  OCT 2026', x: 68 + w1 + 10, y: 24, h: 36, tone: 'dark', size: 16 });

        // Top: Official stark black (character.ai) brand card
        fill(c, 68, 72, 944, 240, '#000000');
        photoContain(c, charLogo, 68, 72, 944, 240, 8);
        c.strokeStyle = t >= bankCue - 0.1 ? PAL.vermilion : '#2E2E2B';
        c.lineWidth = 2;
        c.strokeRect(68, 72, 944, 240);

        // Stamp BANKRUPT & -$8M/MO right-aligned on cue
        const pBank = SNAP_EASE(seg(t, bankCue - 0.12, bankCue + 0.22));
        if (pBank > 0) {
          c.save();
          c.globalAlpha = pBank;
          fill(c, 742, 94, 246, 54, PAL.vermilion);
          fitText(c, 'BANKRUPT', 865, 122, 224, `900 28px ${FONT.mono}`, PAL.white, 'center', 'middle');
          c.restore();
        }
        const pM8 = SNAP_EASE(seg(t, m8Cue - 0.10, m8Cue + 0.22));
        if (pM8 > 0) {
          fill(c, 68, 326, 944, 52, '#171716');
          fill(c, 68, 326, 944 * pM8, 4, PAL.vermilion);
          fitText(c, 'CHAPTER 11 FILING   ·   REPORTED LOSS: ~$8M / MONTH', 86, 353, 908, `700 18px ${FONT.mono}`, PAL.beige, 'left', 'middle');
        }

        // Bottom: Real TechCrunch headline strip sliding in on bankruptcy
        if (pBank > 0) {
          c.save();
          c.globalAlpha = clamp(pBank * 1.3, 0, 1);
          fill(c, 68, 388, 944, 80, PAL.white);
          photoContain(c, charHead, 68, 388, 944, 80, 4);
          c.strokeStyle = PAL.border;
          c.lineWidth = 1.5;
          c.strokeRect(68, 388, 944, 80);
          c.restore();
        }
      },
    },
    {
      // 3. STARTUP #2 — REAL Rocket.new homepage screenshot
      id: 's2_rocket',
      at: 9.42,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.07),
      draw(c, t) {
        photoCover(c, rocketImg, 0, 0, 1080, 608, 0.5, 0.42, 0.22);
        const w1 = sourceTag(c, { text: '02 / 04  ·  ROCKET.NEW', x: 68, y: 26, h: 38, tone: 'vermilion', size: 17 });
        sourceTag(c, { text: 'INDIA  ·  AI APP BUILDER', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });

        const pFail = SNAP_EASE(seg(t, fundFailCue - 0.14, fundFailCue + 0.22));
        if (pFail > 0) {
          sourceTag(c, { text: '$40–50M ROUND FAILED', x: 68, y: 318, h: 38, tone: 'beige', size: 16 });
        }

        newsLabel(c, {
          text: t >= dec31Cue - 0.15 ? 'Shuts down Dec 31' : 'India’s AI app builder',
          prefix: '02',
          statusTag: t >= shutsCue - 0.1 ? 'DEC 31' : 'SHUTDOWN',
          tone: 'vermilion',
          x: 68,
          y: 368,
          maxW: 944,
          p: beat(t, shutsCue - 0.18, 0.30),
        });
      },
    },
    {
      // 4. STARTUP #3 — REAL Anything.com homepage screenshot
      id: 's3_anything',
      at: 16.15,
      captionStyle: 'editorial',
      cam: move(1.07, 1.0),
      draw(c, t) {
        photoCover(c, anythingImg, 0, 0, 1080, 608, 0.5, 0.45, 0.20);
        const w1 = sourceTag(c, { text: '03 / 04  ·  ANYTHING.COM', x: 68, y: 26, h: 38, tone: 'vermilion', size: 17 });
        sourceTag(c, { text: 'EX-CREATE  ·  AI APP BUILDER', x: 68 + w1 + 10, y: 26, h: 38, tone: 'dark', size: 16 });

        const pDom = SNAP_EASE(seg(t, paid2Cue - 0.14, paid2Cue + 0.22));
        if (pDom > 0) {
          c.save();
          c.globalAlpha = pDom;
          fill(c, 742, 26, 270, 42, PAL.beige);
          c.strokeStyle = PAL.evidenceInk;
          c.lineWidth = 2;
          c.strokeRect(742, 26, 270, 42);
          fitText(c, 'DOMAIN: $2M PAID', 877, 48, 246, `700 17px ${FONT.mono}`, PAL.evidenceInk, 'center', 'middle');
          c.restore();
        }

        newsLabel(c, {
          text: 'AI app builder killed',
          prefix: '03',
          statusTag: 'JAN 4 OFF',
          tone: 'vermilion',
          x: 68,
          y: 368,
          maxW: 944,
          p: beat(t, shutAnyCue - 0.18, 0.30),
        });
      },
    },
    {
      // 5. STARTUP #4 — REAL Flash.co official "It's time to say goodbye" notice
      id: 's4_flash',
      at: 21.65,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.05),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: '04 / 04  ·  FLASH.CO', x: 68, y: 22, h: 36, tone: 'vermilion', size: 16 });
        sourceTag(c, { text: 'BENGALURU  ·  OFFICIAL NOTICE', x: 68 + w1 + 10, y: 22, h: 36, tone: 'dark', size: 16 });

        // Crisp real farewell page straight from flash.co
        fill(c, 68, 68, 944, 306, PAL.white);
        photoContain(c, flashImg, 68, 68, 944, 306, 6);
        c.strokeStyle = PAL.border;
        c.lineWidth = 2;
        c.strokeRect(68, 68, 944, 306);

        // Dual receipt strip along bottom (13M USERS | $12.5M RAISED)
        const p13 = SNAP_EASE(seg(t, u13Cue - 0.14, u13Cue + 0.25));
        const p125 = SNAP_EASE(seg(t, m125Cue - 0.14, m125Cue + 0.25));

        fill(c, 68, 386, 460, 82, '#171716');
        c.strokeStyle = p13 > 0.1 ? PAL.cobalt : '#2C2C2A';
        c.lineWidth = 2;
        c.strokeRect(68, 386, 460, 82);
        if (p13 > 0) fill(c, 68, 386, 460 * p13, 5, PAL.cobalt);
        fitText(c, '13M+', 90, 444, 210, `900 46px ${FONT.display}`, p13 > 0.1 ? PAL.cobalt : PAL.inkSoft);
        fitText(c, 'USERS SERVED', 250, 434, 260, `700 18px ${FONT.mono}`, PAL.ink, 'left', 'middle');

        fill(c, 552, 386, 460, 82, '#171716');
        c.strokeStyle = p125 > 0.1 ? PAL.vermilion : '#2C2C2A';
        c.lineWidth = 2;
        c.strokeRect(552, 386, 460, 82);
        if (p125 > 0) fill(c, 552, 386, 460 * p125, 5, PAL.vermilion);
        fitText(c, '$12.5M', 574, 444, 220, `900 46px ${FONT.display}`, p125 > 0.1 ? PAL.vermilion : PAL.inkSoft);
        fitText(c, 'TOTAL RAISED', 770, 434, 220, `700 18px ${FONT.mono}`, PAL.ink, 'left', 'middle');
      },
    },
    {
      // 6. OPEN KINETIC REHOOK — "But here's the real problem."
      id: 'real_problem',
      at: 28.75,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        kineticVerdictSplit(c, t, {
          x: 72,
          y: 256,
          w: 936,
          lead: "But here's",
          body: 'the real problem.',
          highlight: 'real',
          cueRule: 29.05,
          cueBody: realCue - 0.16,
          tone: 'vermilion',
        });
      },
    },
    {
      // 7. FREE vs PAY — Bespoke open #111110 horizontal contrast bars (zero card box)
      id: 'free_vs_pay',
      at: 30.88,
      captionStyle: 'editorial',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'THE HYPE GAP', x: 72, y: 34, h: 36, tone: 'beige', size: 16 });
        sourceTag(c, { text: 'ALL FOUR STARTUPS', x: 72 + w1 + 10, y: 34, h: 36, tone: 'dark', size: 16 });

        const pFree = SNAP_EASE(seg(t, milCue - 0.04, freeCue + 0.35));
        const pPay = SNAP_EASE(seg(t, nobCue - 0.10, payCue + 0.25));

        // Top bar: TRYING FREE AI
        fitText(c, 'TRYING FREE AI APPS', 72, 134, 600, `700 22px ${FONT.mono}`, PAL.cobalt);
        fitText(c, 'MILLIONS', 1008, 134, 300, `900 32px ${FONT.display}`, PAL.ink, 'right');
        fill(c, 72, 152, 936, 78, '#1B1B19');
        fill(c, 72, 152, 936 * pFree, 78, PAL.cobalt);

        // Divider hairline
        fill(c, 72, 266, 936, 2, '#2C2C2A');

        // Bottom bar: PAYING FOR THEM
        fitText(c, 'ACTUALLY PAYING FOR THEM', 72, 314, 640, `700 22px ${FONT.mono}`, PAL.vermilion);
        if (pPay > 0.05) {
          fitText(c, 'ALMOST NOBODY', 1008, 314, 360, `900 32px ${FONT.display}`, PAL.vermilion, 'right');
        }
        fill(c, 72, 332, 936, 78, '#1B1B19');
        fill(c, 72, 332, Math.max(4, 52 * pPay), 78, PAL.vermilion);
        if (pPay > 0.25) {
          fitText(c, '← RETENTION CLIFF', 142, 372, 420, `700 18px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');
        }
      },
    },
    {
      // 8. CLOSE — OPEN KINETIC ("Would you actually pay? Because if you won't, expect more names on this list.")
      id: 'close',
      at: 35.18,
      captionOwner: 'motion',
      cam: { drift: 0 },
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const p1 = SNAP_EASE(seg(t, wouldCue - 0.08, wouldCue + 0.30));
        const p2 = SNAP_EASE(seg(t, expectCue - 0.65, expectCue - 0.15));
        const p3 = SNAP_EASE(seg(t, expectCue - 0.12, expectCue + 0.30));

        fitText(c, 'Would you actually pay?', 72, 186 + (1 - p1) * 20, 936, `900 78px ${FONT.display}`, PAL.ink);
        fill(c, 72, 210, 780 * p1, 6, PAL.vermilion);

        if (p2 > 0) {
          fitText(c, "Because if you won't,", 72, 286 + (1 - p2) * 16, 936, `700 46px ${FONT.display}`, PAL.inkSoft);
        }
        if (p3 > 0) {
          fitText(c, 'expect more names on this list.', 72, 356 + (1 - p3) * 20, 936, `850 58px ${FONT.display}`, PAL.beige);
        }

        // 5-slot graveyard row closing the loop from Shot 1's 4 slots!
        drawSlotRow(c, 424, [
          { num: '01', label: 'CHAR.AI', color: PAL.vermilion },
          { num: '02', label: 'ROCKET', color: PAL.vermilion },
          { num: '03', label: 'ANYTHING', color: PAL.vermilion },
          { num: '04', label: 'FLASH', color: PAL.vermilion },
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
      ['hook_grav', gravCue - 0.10, 210, 860, 680, 120],
      ['char_bankrupt', bankCue - 0.08, 742, 748, 246, 62],
      ['char_m8', m8Cue - 0.08, 68, 980, 944, 56],
      ['rocket_shut', shutsCue - 0.12, 68, 1020, 944, 92],
      ['anything_2m', paid2Cue - 0.10, 742, 680, 270, 48],
      ['anything_kill', shutAnyCue - 0.12, 68, 1020, 944, 92],
      ['flash_13m', u13Cue - 0.10, 68, 1040, 460, 86],
      ['flash_125m', m125Cue - 0.10, 552, 1040, 460, 86],
      ['real_prob', realCue - 0.10, 72, 920, 936, 130],
      ['free_bar', milCue, 72, 806, 936, 86],
      ['pay_bar', nobCue - 0.06, 72, 986, 936, 86],
      ['close_ask', wouldCue - 0.04, 72, 800, 936, 86],
    ].map(([id, at, ...bounds]) => ({ id, at, by: at + 0.50, bounds })),
  };
}, { screenshots: true });
