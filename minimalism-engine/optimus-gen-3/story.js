// DEXON | Tesla Optimus Gen 3 — Autonomous Demo or Missing Proof?
// Voiceover: ElevenLabs Habib (1.14x -> 35.132s, 101 Whisper words, ~172.5 WPM).
// Tone: serious (sober, anti-hype robotics reporting — zero jokes, zero comedy SFX).
// Showcases Stitch Project 13631307084182798015 (Sheet A widgets + Sheet B motions).
// ZERO generated AI B-roll. ZERO ads. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import {
  SNAP_EASE,
  shutterWipe16x9,
  clippedSlabReveal,
  strikeSlash,
  rollLockCounter,
  polarityCut,
  dualSourceSwap,
} from '../core/dexon-motion.js';
import {
  ssZoomFrame,
  docAuditStrip,
  versionRail,
  evidenceStamp,
  pressQuoteCard,
} from '../core/dexon-widgets.js';
import { seg, clamp } from '../core/math.js';

const DARK = PAL.bg;
const WHITE = PAL.white;
const BEIGE = PAL.beige;
const COBALT = PAL.cobalt;
const VERM = PAL.vermilion;
const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function drawCoverPhoto(c, asset, box, zoom = 1.0) {
  const sw = asset.image.naturalWidth;
  const sh = asset.image.naturalHeight;
  const tr = box.w / box.h;
  const sr = sw / sh;
  let cw = sw, ch = sh, cx = 0, cy = 0;
  if (sr > tr) { cw = sh * tr; cx = (sw - cw) * 0.5; }
  else { ch = sw / tr; cy = (sh - ch) * 0.5; }
  const zw = cw / zoom;
  const zh = ch / zoom;
  c.save();
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  c.clip();
  c.drawImage(asset.image, cx + (cw - zw) * 0.5, cy + (ch - zh) * 0.5, zw, zh, box.x, box.y, box.w, box.h);
  c.restore();
}

bootEngine(get => {
  const tesHead = get('S01_hook', 'ss-teslarati-head.png');
  const heroGoal = get('S01_hook', 'photo-teslarati_head-0.jpg');
  const soccerPhoto = get('S02_demos', 'photo-humanoids_head-3.webp');
  const couchPhoto = get('S02_demos', 'photo-teslarati_head-2.jpg');
  const hdTasks = get('S03_recovery', 'ss-humanoids-tasks.png');
  const goalPhoto = get('S03_recovery', 'photo-teslarati_head-0.jpg');
  const tesFremont = get('S06_fremont_rail', 'ss-teslarati-fremont.png');

  // Exact Whisper-aligned cues (data/words.txt)
  const twoMinCue = wordCue('two-minute', 0, 0.92);
  const gen3Cue = wordCue('3', 0, 2.88);
  const zeroRemoteCue = wordCue('zero', 0, 4.06);
  const soccerCue = wordCue('soccer', 1, 6.82);
  const couchCue = wordCue('couch', 1, 9.38);
  const grocCue = wordCue('groceries', 1, 10.14);
  const mistakeCue = wordCue('mistake', 2, 11.86);
  const missCue = wordCue('misses', 2, 12.92);
  const pickCue = wordCue('picks', 2, 14.38);
  const jumpCue = wordCue('jump', 3, 15.80);
  const nowCue = wordCue('Now', 3, 17.64);
  const leftOutCue = wordCue('left', 3, 18.84);
  const unvCue = wordCue('verification', 4, 20.46);
  const batCue = wordCue('battery', 4, 23.02);
  const payCue = wordCue('payload', 4, 24.14);
  const errCue = wordCue('error', 4, 25.32);
  const fremCue = wordCue('Fremont', 5, 27.24);
  const y2027Cue = wordCue('2027', 5, 29.50);
  const leaseCue = wordCue('leased', 5, 30.80);
  const impCue = wordCue('Impressive', 6, 31.94);
  const stillCue = wordCue('Still', 6, 33.06);
  const outCue = wordCue('outsiders', 6, 33.94);

  const scenes = [
    // S01_hook (0.00 -> 5.42) | DARK | Real Teslarati headline + Optimus soccer goal + 2:39 + NO TELEOP?
    {
      id: 'S01_hook',
      at: 0.0,
      end: 5.42,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'beige',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 0.0, 0.14), { bg: DARK, tickColor: BEIGE, inset: 22 });
        sourceTag(c, { text: 'TESLARATI · DEC 31, 2026', x: 48, y: 24, h: 36, maxW: 480, tone: 'beige', size: 17 });

        // Top-right runtime lock pill
        fill(c, 846, 22, 186, 40, PAL.bgCard);
        c.strokeStyle = PAL.border;
        c.lineWidth = 1;
        c.strokeRect(846.5, 22.5, 185, 39);
        const secNow = Math.round(SNAP_EASE(seg(t, twoMinCue - 0.1, gen3Cue + 0.1)) * 159);
        const mm = Math.floor(secNow / 60);
        const ss = String(secNow % 60).padStart(2, '0');
        fitText(c, `VIDEO  ${mm}:${ss}`, 939, 43, 166, `700 18px ${FONT.mono}`, WHITE, 'center', 'middle');

        ssZoomFrame(c, tesHead, { x: 48, y: 74, w: 984, h: 178 }, {
          fullCrop: { x: 40, y: 140, w: 1955, h: 445 },
          zoomCrop: { x: 40, y: 215, w: 1915, h: 350 },
          progress: seg(t, gen3Cue - 0.18, gen3Cue + 0.45) * 0.55,
          source: 'TESLARATI · OPTIMUS GEN 3 REVEAL',
          date: '159 SEC ON X',
          ticks: false,
          highlights: [
            { x: 74, y: 240, w: 1850, h: 108, tone: 'beige', mode: 'tint', alpha: 0.36, p: seg(t, 0.35, 0.95) },
          ],
        });

        drawCoverPhoto(c, heroGoal, { x: 48, y: 254, w: 984, h: 208 }, 1.0 + seg(t, 0.0, 5.4) * 0.05);
        c.strokeStyle = WHITE;
        c.lineWidth = 2;
        c.strokeRect(49, 255, 982, 206);
        fill(c, 48, 432, 310, 30, 'rgba(17,17,16,0.90)');
        fitText(c, 'STILL: TESLA / X (DEC 31, 2026)', 60, 448, 286, `700 13px ${FONT.mono}`, BEIGE, 'left', 'middle');

        evidenceStamp(c, { x: 1012, y: 444 }, {
          label: 'NO TELEOP?',
          tone: 'unverified',
          anchor: 'right',
          vAnchor: 'bottom',
          angle: -3,
          size: 24,
          h: 48,
          progress: seg(t, zeroRemoteCue - 0.12, zeroRemoteCue + 0.28),
        });
      },
    },

    // S02_demos (5.42 -> 10.86) | WHITE | Real 1080p Tesla photos via dualSourceSwap (Soccer -> Couch!)
    {
      id: 'S02_demos',
      at: 5.42,
      end: 10.86,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 5.42, 5.62),
          () => fill(c, 0, 0, 1080, 608, DARK),
          () => {
            fill(c, 0, 0, 1080, 608, WHITE);
            sourceTag(c, { text: 'OFFICIAL FOOTAGE STILLS · CREDIT: TESLA / X', x: 48, y: 24, h: 36, maxW: 640, tone: 'bw', size: 16 });
            fitText(c, 'PALO ALTO + FREMONT', 1032, 42, 260, `700 15px ${FONT.mono}`, PAL.border, 'right', 'middle');

            const swapP = seg(t, couchCue - 0.55, couchCue + 0.15);
            dualSourceSwap(c, { x: 48, y: 74, w: 984, h: 342 }, swapP,
              (ctx, r, k) => {
                drawCoverPhoto(ctx, soccerPhoto, r, 1.0 + seg(t, soccerCue - 0.3, soccerCue + 1.2) * 0.06);
                ctx.strokeStyle = DARK; ctx.lineWidth = 2;
                ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), r.h - 2);
                fill(ctx, r.x, r.y + r.h - 32, r.w, 32, DARK);
                fitText(ctx, k > 0.55 ? '1V1 SOCCER' : '1-ON-1 SOCCER · ONBOARD CAMERAS', r.x + 12, r.y + r.h - 16, Math.max(10, r.w - 24), `700 14px ${FONT.mono}`, BEIGE, 'left', 'middle');
              },
              (ctx, r) => {
                drawCoverPhoto(ctx, couchPhoto, r, 1.0 + seg(t, couchCue - 0.1, grocCue + 0.6) * 0.05);
                ctx.strokeStyle = DARK; ctx.lineWidth = 2;
                ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), r.h - 2);
                fill(ctx, r.x, r.y + r.h - 32, r.w, 32, COBALT);
                fitText(ctx, 'COUCH CARRY · FREMONT FLOOR', r.x + 12, r.y + r.h - 16, Math.max(10, r.w - 24), `700 14px ${FONT.mono}`, WHITE, 'left', 'middle');
              },
              { gap: 14, anchorW: 256 },
            );

            // Bottom 4-task chip bar synced to voice
            const tasks = [
              { label: '01 · SOCCER', at: soccerCue - 0.25 },
              { label: '02 · SLOPES', at: soccerCue + 1.15 },
              { label: '03 · COUCH', at: couchCue - 0.20 },
              { label: '04 · GROCERIES', at: grocCue - 0.18 },
            ];
            tasks.forEach((tk, i) => {
              const tx = 48 + i * 249;
              const active = t >= tk.at;
              fill(c, tx, 430, 237, 42, active ? DARK : PAL.tint);
              fitText(c, tk.label, tx + 118.5, 452, 220, `700 16px ${FONT.mono}`, active ? BEIGE : PAL.border, 'center', 'middle');
            });
          },
          1,
        );
      },
    },

    // S03_recovery (10.86 -> 15.05) | BEIGE | Humanoids Daily text proof + soccer goal photo + SELF-RECOVERY stamp
    {
      id: 'S03_recovery',
      at: 10.86,
      end: 15.05,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 10.86, 11.00), { bg: BEIGE, tickColor: DARK, inset: 20 });
        sourceTag(c, { text: 'HUMANOIDS DAILY · FAILURE & RECOVERY', x: 48, y: 24, h: 36, maxW: 580, tone: 'bw', size: 16 });

        // Top: real un-faded Humanoids Daily confirmation strip (all 3 lines intact)
        ssZoomFrame(c, hdTasks, { x: 48, y: 72, w: 984, h: 180 }, {
          fullCrop: { x: 220, y: 290, w: 1340, h: 270 },
          zoomCrop: { x: 220, y: 290, w: 1340, h: 270 },
          progress: seg(t, mistakeCue - 0.1, missCue + 0.35),
          source: 'HUMANOIDSDAILY.COM',
          date: 'DEC 31, 2026',
          borderColor: DARK,
          borderW: 2,
          ticks: false,
          highlights: [
            { x: 1122, y: 368, w: 114, h: 46, tone: 'cobalt', mode: 'tint', alpha: 0.22, p: seg(t, 11.2, 11.6) },
            { x: 492, y: 432, w: 80, h: 46, tone: 'cobalt', mode: 'tint', alpha: 0.22, p: seg(t, 11.6, 12.0) },
            { x: 1184, y: 432, w: 160, h: 46, tone: 'beige', mode: 'underline', p: seg(t, mistakeCue - 0.1, pickCue + 0.15) },
          ],
        });

        // Bottom: real Optimus goal frame + 3-step recovery rail
        drawCoverPhoto(c, goalPhoto, { x: 48, y: 264, w: 500, h: 196 }, 1.04);
        c.strokeStyle = DARK; c.lineWidth = 2; c.strokeRect(49, 265, 498, 194);

        const steps = [
          { t0: missCue - 0.15, lbl: '01 · MISSES BALL', bg: VERM, fg: WHITE },
          { t0: missCue + 0.72, lbl: '02 · ADJUSTS POSTURE', bg: DARK, fg: BEIGE },
          { t0: pickCue - 0.18, lbl: '03 · PICKS IT UP', bg: COBALT, fg: WHITE },
        ];
        steps.forEach((st, idx) => {
          const sy = 264 + idx * 68;
          fill(c, 568, sy, 464, 56, PAL.white);
          clippedSlabReveal(c, { x: 568, y: sy, w: 464, h: 56 }, seg(t, st.t0, st.t0 + 0.30), {
            text: st.lbl,
            fill: st.bg,
            color: st.fg,
            borderColor: DARK,
            borderW: 2,
            font: `800 22px ${FONT.mono}`,
            align: 'left',
            padX: 20,
          });
        });

        evidenceStamp(c, { x: 66, y: 444 }, {
          label: 'SELF-RECOVERY',
          tone: 'verified',
          anchor: 'left',
          vAnchor: 'bottom',
          size: 16,
          h: 34,
          progress: seg(t, pickCue - 0.18, pickCue + 0.22),
        });
      },
    },

    // S04_rehook (15.05 -> 19.60) | DARK | OPEN KINETIC TYPE (captionOwner: 'motion')
    {
      id: 'S04_rehook',
      at: 15.05,
      end: 19.60,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 15.05, 15.19), { bg: DARK, tickColor: BEIGE, inset: 24 });
        if (t < nowCue - 0.18) {
          fitText(c, 'HUGE JUMP IN', 540, 224, 920, `800 58px ${FONT.display}`, BEIGE, 'center', 'middle');
          clippedSlabReveal(c, { x: 100, y: 276, w: 880, h: 120 }, seg(t, jumpCue - 0.16, jumpCue + 0.28), {
            text: 'BALANCE & RECOVERY.',
            fill: COBALT,
            color: WHITE,
            borderColor: WHITE,
            borderW: 3,
            font: `900 62px ${FONT.display}`,
            align: 'center',
          });
        } else {
          fitText(c, 'NOW —', 540, 198, 900, `700 28px ${FONT.mono}`, BEIGE, 'center', 'middle');
          clippedSlabReveal(c, { x: 76, y: 244, w: 928, h: 138 }, seg(t, leftOutCue - 0.35, leftOutCue + 0.22), {
            text: 'WHAT TESLA LEFT OUT.',
            fill: VERM,
            color: WHITE,
            borderColor: WHITE,
            borderW: 3,
            font: `900 66px ${FONT.display}`,
            align: 'center',
          });
        }
      },
    },

    // S05_missing_specs (19.60 -> 25.82) | WHITE | pressQuoteCard (@Tesla claim) + 3x docAuditStrip (0 PUBLISHED!)
    {
      id: 'S05_missing_specs',
      at: 19.60,
      end: 25.82,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.05),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 19.60, 19.74), { bg: WHITE, tickColor: DARK, inset: 20 });

        pressQuoteCard(c, { x: 48, y: 40, w: 984 }, {
          surface: 'dark',
          tone: 'beige',
          meta: '@TESLA · X POST · DEC 31, 2026',
          quote: 'Everything you see is autonomous & no teleop, running fully based on the cameras & the AI compute on the bot itself.',
          highlight: 'autonomous & no teleop',
          highlightTone: 'beige',
          size: 26,
          h: 152,
          progress: seg(t, 19.65, 20.1),
        });

        evidenceStamp(c, { x: 1012, y: 50 }, {
          label: 'UNVERIFIED',
          tone: 'unverified',
          anchor: 'right',
          angle: 0,
          size: 13,
          h: 26,
          progress: seg(t, unvCue - 0.14, unvCue + 0.25),
        });

        // 3 surgical docAuditStrip rows slamming right on each spoken line
        const audits = [
          { y: 214, src: 'SPEC 01', q: 'Battery life', note: 'MISSING IN VIDEO', at: batCue - 0.18 },
          { y: 298, src: 'SPEC 02', q: 'Payload rating', note: 'MISSING IN VIDEO', at: payCue - 0.18 },
          { y: 382, src: 'SPEC 03', q: 'Real error rate', note: 'MISSING IN VIDEO', at: errCue - 0.18 },
        ];
        audits.forEach((au) => {
          docAuditStrip(c, { x: 48, y: au.y, w: 984, h: 72 }, {
            source: au.src,
            query: au.q,
            hits: 0,
            hitLabel: '0 PUBLISHED',
            pages: au.note,
            progress: seg(t, au.at, au.at + 0.30),
          });
        });
      },
    },

    // S06_fremont_rail (25.82 -> 31.70) | BEIGE | Real Teslarati Fremont paragraph (0 ads!) + versionRail
    {
      id: 'S06_fremont_rail',
      at: 25.82,
      end: 31.70,
      bg: BEIGE,
      captionStyle: 'focus',
      captionAccent: 'beige',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 25.82, 25.96), { bg: BEIGE, tickColor: DARK, inset: 20 });
        sourceTag(c, { text: 'TESLARATI · PRODUCTION & TIMELINE', x: 48, y: 24, h: 36, maxW: 540, tone: 'bw', size: 16 });

        ssZoomFrame(c, tesFremont, { x: 48, y: 74, w: 984, h: 214 }, {
          fullCrop: { x: 210, y: 425, w: 1495, h: 315 },
          zoomCrop: { x: 210, y: 435, w: 1480, h: 290 },
          progress: seg(t, fremCue - 0.1, y2027Cue + 0.25),
          source: 'TESLARATI.COM · DEC 31, 2026',
          date: 'NOT FOR SALE YET',
          borderColor: DARK,
          borderW: 2,
          ticks: false,
          highlights: [
            { x: 1232, y: 443, w: 142, h: 48, tone: 'beige', mode: 'tint', alpha: 0.45, p: seg(t, fremCue - 0.16, fremCue + 0.20) },
            { x: 1018, y: 606, w: 148, h: 48, tone: 'vermilion', mode: 'tint', alpha: 0.24, p: seg(t, y2027Cue - 0.18, y2027Cue + 0.22) },
            { x: 1120, y: 660, w: 485, h: 48, tone: 'vermilion', mode: 'underline', p: seg(t, leaseCue - 0.18, leaseCue + 0.22) },
          ],
        });

        versionRail(c, { x: 48, y: 310, w: 984, h: 152 }, {
          title: 'OPTIMUS GEN 3 ROLLOUT',
          status: 'LIKELY LEASED FIRST',
          statusTone: 'vermilion',
          dark: true,
          range: { start: 0.10, end: 0.90, tone: 'beige', height: 6 },
          progress: seg(t, fremCue - 0.15, leaseCue + 0.25),
          nodes: [
            { pos: 0.10, label: 'NOW · FREMONT RAMP', tone: 'beige' },
            { pos: 0.50, label: 'MID-2027 · AI5 CHIP', tone: 'cobalt' },
            { pos: 0.90, label: 'LATE 2027 · ENTERPRISE', tone: 'vermilion' },
          ],
        });
      },
    },

    // S07_verdict (31.70 -> 35.48) | DARK | OPEN KINETIC TYPE + strikeSlash + clippedSlabReveal
    {
      id: 'S07_verdict',
      at: 31.70,
      end: 35.48,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.0, 1.05),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 31.70, 31.84), { bg: DARK, tickColor: BEIGE, inset: 24 });
        fitText(c, 'IMPRESSIVE DEMO.', 540, 146, 900, `800 58px ${FONT.display}`, WHITE, 'center', 'middle');

        strikeSlash(c, seg(t, impCue + 0.45, stillCue + 0.45), {
          x: 150,
          y: 204,
          w: 780,
          h: 64,
          text: 'SHIPPED PRODUCT',
          font: `800 44px ${FONT.mono}`,
          color: BEIGE,
          dimColor: PAL.mid,
          slashColor: VERM,
          lw: 6,
          align: 'center',
        });

        clippedSlabReveal(c, { x: 96, y: 310, w: 888, h: 132 }, seg(t, stillCue - 0.12, outCue + 0.25), {
          text: 'STILL A DEMO.',
          fill: VERM,
          color: WHITE,
          borderColor: WHITE,
          borderW: 3,
          font: `900 76px ${FONT.display}`,
          align: 'center',
        });

        fitText(c, 'UNTIL OUTSIDERS TEST IT  ·  TESLARATI & HUMANOIDS DAILY (DEC 31, 2026)', 540, 520, 940, `700 15px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom — ZERO comedy SFX)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: gen3Cue - 0.06, type: 'data_ping', gain: 0.68 },
    { t: zeroRemoteCue - 0.08, type: 'slam_stamp', gain: 0.80 },
    { t: 5.42, type: 'wipe_clean', gain: 0.72 },
    { t: soccerCue - 0.08, type: 'shutter_snap', gain: 0.68 },
    { t: couchCue - 0.12, type: 'paper_slide', gain: 0.70 },
    { t: grocCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: 10.86, type: 'wipe_clean', gain: 0.72 },
    { t: missCue - 0.08, type: 'switch_toggle', gain: 0.64 },
    { t: pickCue - 0.08, type: 'terminal_lock', gain: 0.72 },
    { t: 15.05, type: 'sub_drop', gain: 0.78 },
    { t: nowCue - 0.06, type: 'sub_drop', gain: 0.82 },
    { t: leftOutCue - 0.08, type: 'slam_stamp', gain: 0.82 },
    { t: 19.60, type: 'wipe_clean', gain: 0.72 },
    { t: unvCue - 0.08, type: 'slam_stamp', gain: 0.76 },
    { t: batCue - 0.08, type: 'hit_verdict', gain: 0.74 },
    { t: payCue - 0.08, type: 'hit_verdict', gain: 0.74 },
    { t: errCue - 0.08, type: 'hit_verdict', gain: 0.78 },
    { t: 25.82, type: 'wipe_clean', gain: 0.72 },
    { t: fremCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: y2027Cue - 0.08, type: 'terminal_lock', gain: 0.74 },
    { t: 31.70, type: 'sub_drop', gain: 0.80 },
    { t: stillCue - 0.06, type: 'strike_slash', gain: 0.82 },
    { t: outCue - 0.08, type: 'slam_stamp', gain: 0.84 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_no_teleop', at: zeroRemoteCue - 0.12, by: zeroRemoteCue + 0.30, bounds: [760, Y0 + 390, 252, 48] },
    { id: 's02_couch_swap', at: couchCue - 0.55, by: couchCue + 0.20, bounds: [300, Y0 + 74, 732, 342] },
    { id: 's03_picks_up', at: pickCue - 0.18, by: pickCue + 0.30, bounds: [568, Y0 + 400, 464, 56] },
    { id: 's04_left_out_slab', at: leftOutCue - 0.35, by: leftOutCue + 0.22, bounds: [76, Y0 + 244, 928, 138] },
    { id: 's05_err_audit', at: errCue - 0.18, by: errCue + 0.32, bounds: [48, Y0 + 382, 984, 72] },
    { id: 's06_rollout_rail', at: fremCue - 0.15, by: fremCue + 0.65, bounds: [48, Y0 + 310, 984, 152] },
    { id: 's07_demo_slab', at: stillCue - 0.12, by: outCue + 0.25, bounds: [96, Y0 + 310, 888, 132] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return { shots: wrappedScenes, cues, qualityCues };
}, { screenshots: true });
