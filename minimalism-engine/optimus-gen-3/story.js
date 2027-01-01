// DEXON | Tesla Optimus Gen 3 — Full-Bleed 9:16 Rebuild (dexon-vertical-v1, 1080x1920, ZERO black bars!)
// Voiceover: 2-part spliced Habib master (Hook v2 @ 1.18x [0.000->4.433s] + Body v1 @ 1.14x [4.433->33.965s]).
// Blueprint: Stitch 13228698327301296925 (Frames 01-06) + Stitch 13631307084182798015 + 2027-01-01 Reel-2 kit.
// WCAG AA surface-locked colors, 2 deliberate BGM-dip micro-pauses, 5 new bgm-engine SFX, 0 AI B-roll, 0px corners.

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
  dualSourceSwap,
  blueprintGrid,
  accentFlashWord,
  cropMarqueeZoom,
  pauseBarsOverlay,
  splitEquation,
  radialOrbitWheel,
  waveformTriad,
} from '../core/dexon-motion.js';
import {
  ssZoomFrame,
  evidenceStamp,
  pressQuoteCard,
  pushToNextBar,
} from '../core/dexon-widgets.js';
import { seg, clamp } from '../core/math.js';

const W = 1080;
const H = 1920;
const DARK = PAL.bg;
const WHITE = PAL.white;
const BEIGE = PAL.beige;
const COBALT = PAL.cobalt;
const VERM = PAL.vermilion;
const COBALT_DARK = accentOn('cobalt', 'dark');     // #6B9BFF (6.98:1)
const COBALT_BEIGE = accentOn('cobalt', 'beige');   // #1443C4 (5.46:1)
const VERM_DARK = accentOn('vermilion', 'dark');    // #FF644D (6.46:1)
const VERM_WHITE = accentOn('vermilion', 'white');  // #C92A15 (5.49:1)

const SX = VERTICAL_SAFE.x;       // 48
const SW = VERTICAL_SAFE.w;       // 902 (right edge 950 clears Shorts icons!)
const CX = VERTICAL_SAFE.capX;    // 495

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });
const outCubic = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1)));
const snapHook = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3.6);

function drawCoverFocus(ctx, asset, box, fx = 0.5, fy = 0.5, zoom = 1.0) {
  const img = asset.image;
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  const tr = box.w / box.h;
  const sr = sw / sh;
  let cw = sw;
  let ch = sh;
  if (sr > tr) cw = sh * tr;
  else ch = sw / tr;
  const zw = cw / zoom;
  const zh = ch / zoom;
  const cx = clamp(fx * sw - zw * 0.5, 0, Math.max(0, sw - zw));
  const cy = clamp(fy * sh - zh * 0.5, 0, Math.max(0, sh - zh));
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.drawImage(img, cx, cy, zw, zh, box.x, box.y, box.w, box.h);
  ctx.restore();
}

function drawKeyedCard(ctx, x, y, w, h, bg, border = DARK, lw = 2) {
  fill(ctx, x, y, w, h, bg);
  ctx.strokeStyle = border;
  ctx.lineWidth = lw;
  ctx.strokeRect(x + lw / 2, y + lw / 2, Math.max(0, w - lw), Math.max(0, h - lw));
}

function drawTallHeader(ctx, { left, right = '', dark = true, y = 232, tone = 'cobalt' }) {
  const barCol = accentOn(tone, dark ? 'dark' : 'white');
  fill(ctx, SX, y, 6, 30, barCol);
  fitText(ctx, left.toUpperCase(), SX + 18, y + 16, SW * 0.68, `700 20px ${FONT.mono}`, dark ? WHITE : DARK, 'left', 'middle');
  if (right) {
    fitText(ctx, right.toUpperCase(), SX + SW, y + 16, SW * 0.34, `700 17px ${FONT.mono}`, dark ? PAL.inkSoft : PAL.border, 'right', 'middle');
  }
}

bootEngine((get) => {
  const hookSoccer = get('S01_hook', 'photo-humanoids_head-3.webp');
  const hookCouch = get('S01_hook', 'photo-teslarati_head-2.jpg');
  const orbitSoccer = get('S02_tasks_orbit', 'photo-humanoids_head-3.webp');
  const orbitCouch = get('S02_tasks_orbit', 'photo-teslarati_head-2.jpg');
  const hdTasks = get('S03_recovery', 'ss-humanoids-tasks.png');
  const goalPhoto = get('S03_recovery', 'photo-teslarati_head-0.jpg');
  const tesHead = get('S05_quote_audit', 'ss-teslarati-head.png');
  const tesFremont = get('S07_fremont_2027', 'ss-teslarati-fremont.png');

  // Exact Whisper-aligned timestamps from spliced assets/audio/optimus-v3-vo-master.wav (98 words, 33.965s)
  const theyCue = wordCue('they', 0, 2.44);
  const autoCue = wordCue('autonomous', 0, 3.68);
  const twoCue = wordCue('Two', 1, 4.54);
  const soccerCue = wordCue('soccer', 1, 5.64);
  const slopesCue = wordCue('slopes', 1, 7.18);
  const couchCue = wordCue('couch', 1, 8.22);
  const grocCue = wordCue('groceries', 1, 8.98);
  const mistakeCue = wordCue('mistake', 2, 10.68);
  const missCue = wordCue('misses', 2, 11.74);
  const adjCue = wordCue('adjusts', 2, 12.48);
  const pickCue = wordCue('picks', 2, 13.24);
  const jumpCue = wordCue('jump', 3, 14.62);
  const recovCue = wordCue('recovery', 3, 15.54);
  const nowCue = wordCue('Now', 3, 16.46);
  const leftOutCue = wordCue('left', 3, 17.68);
  const verifCue = wordCue('verification', 4, 19.30);
  const teleopCue = wordCue('teleop', 4, 20.64);
  const batCue = wordCue('battery', 4, 21.84);
  const payCue = wordCue('payload', 4, 22.96);
  const errCue = wordCue('error', 4, 24.16);
  const fremCue = wordCue('Fremont', 5, 26.08);
  const entCue = wordCue('enterprise', 5, 26.72);
  const y2027Cue = wordCue('2027', 5, 28.32);
  const leaseCue = wordCue('leased', 5, 29.66);
  const impCue = wordCue('Impressive', 6, 30.78);
  const stillCue = wordCue('Still', 6, 31.92);
  const outCue = wordCue('outsiders', 6, 32.78);

  const scenes = [
    // S01_hook (0.00 -> 4.433) | Stitch 01: Exact v2 Split-Vertical Hero Hook (ZERO black bars, 20.2% dark)
    {
      id: 'S01_hook',
      at: 0.0,
      end: 4.433,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'beige',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        const dur = 4.433;
        fill(c, 0, 0, W, H, DARK);

        const topZoom = 1.0 + 0.075 * outCubic(t / dur);
        const botZoom = 1.075 - 0.065 * outCubic(t / dur);
        const pivotKick = t >= theyCue ? Math.exp(-Math.pow((t - theyCue) * 10, 2)) * 0.018 : 0;
        const kickT = t - autoCue;
        const shakeX = kickT >= 0 && kickT < 0.16 ? Math.sin(kickT * 110) * (1 - kickT / 0.16) * 5 : 0;
        const shakeY = kickT >= 0 && kickT < 0.16 ? Math.cos(kickT * 95) * (1 - kickT / 0.16) * 4 : 0;

        c.save();
        c.translate(shakeX, shakeY);

        // TOP HALF: Real 1v1 Soccer Duel (lifted so full ball clears Beige slab)
        c.save();
        c.beginPath();
        c.rect(0, 0, W, 956);
        c.clip();
        drawCoverFocus(c, hookSoccer, { x: 0, y: -120, w: W, h: 1016 }, 0.545, 0.56, topZoom + pivotKick);
        c.restore();

        const topScrim = c.createLinearGradient(0, 0, 0, 250);
        topScrim.addColorStop(0, 'rgba(17,17,16,0.62)');
        topScrim.addColorStop(1, 'rgba(17,17,16,0.0)');
        fill(c, 0, 0, W, 250, topScrim);

        // BOTTOM HALF: Real Blue Couch Carry in Fremont
        drawCoverFocus(c, hookCouch, { x: 0, y: 964, w: W, h: 956 }, 0.435, 0.46, botZoom + pivotKick * 0.6);

        const botScrim = c.createLinearGradient(0, 1270, 0, 1920);
        botScrim.addColorStop(0, 'rgba(17,17,16,0.0)');
        botScrim.addColorStop(0.55, 'rgba(17,17,16,0.34)');
        botScrim.addColorStop(1, 'rgba(17,17,16,0.60)');
        fill(c, 0, 1270, W, 650, botScrim);

        const midScrim = c.createLinearGradient(0, 820, 0, 1080);
        midScrim.addColorStop(0, 'rgba(17,17,16,0.0)');
        midScrim.addColorStop(0.5, 'rgba(17,17,16,0.34)');
        midScrim.addColorStop(1, 'rgba(17,17,16,0.0)');
        fill(c, 0, 820, W, 260, midScrim);

        // Razor 8px split divider
        fill(c, 0, 956, W, 8, DARK);

        // Top source tags (clear below Shorts header bar)
        fill(c, 42, 118, 434, 46, DARK);
        c.strokeStyle = BEIGE; c.lineWidth = 2; c.strokeRect(43, 119, 432, 44);
        fill(c, 42, 118, 8, 46, BEIGE);
        fitText(c, 'TESLA · OPTIMUS GEN 3 · DEC 31', 64, 142, 396, `700 20px ${FONT.mono}`, WHITE, 'left', 'middle');

        fill(c, 838, 118, 200, 46, 'rgba(17,17,16,0.88)');
        c.strokeStyle = 'rgba(255,255,255,0.48)'; c.lineWidth = 1.5; c.strokeRect(839, 119, 198, 44);
        fitText(c, 'STILLS: TESLA/X', 938, 142, 180, `700 18px ${FONT.mono}`, WHITE, 'center', 'middle');

        // Centered Warm Beige hero slab — 100% VISIBLE AT t = 0.000 s!
        const slabP = snapHook(seg(t, 0.0, 0.16));
        const slabScale = 1.045 - 0.045 * slabP;
        const slW = 952;
        const slH = 154;
        const slX = W * 0.5;
        const slY = 960;
        c.save();
        c.translate(slX, slY);
        c.scale(slabScale, slabScale);
        fill(c, -slW * 0.5 + 8, -slH * 0.5 + 8, slW, slH, DARK);
        fill(c, -slW * 0.5, -slH * 0.5, slW, slH, BEIGE);
        c.strokeStyle = DARK; c.lineWidth = 5;
        c.strokeRect(-slW * 0.5 + 2.5, -slH * 0.5 + 2.5, slW - 5, slH - 5);
        fitText(c, 'REAL OR DEMO?', 0, 4, slW - 44, `900 104px ${FONT.display}`, DARK, 'center', 'middle');
        c.restore();

        // Corner registration tick flash on Frame 0 & "they" pivot
        const t0A = 1.0 - seg(t, 0.05, 0.32);
        const tpA = t >= theyCue ? 1.0 - seg(t, theyCue + 0.04, theyCue + 0.34) : 0;
        registrationTicks(c, { x: slX - slW * 0.5 - 18, y: slY - slH * 0.5 - 18, w: slW + 36, h: slH + 36 }, {
          size: 26, lw: 4, color: WHITE, alpha: Math.max(t0A * 0.85, tpA),
        });

        // Boxed Vermilion UNVERIFIED stamp slamming on "autonomous." (WCAG 5.49:1 on #FFFFFF)
        const stP = seg(t, autoCue - 0.08, autoCue + 0.14);
        if (stP > 0.01) {
          const eased = outExpo(stP);
          const sc = 1.48 - 0.48 * eased;
          c.save();
          c.translate(874, 1054);
          c.rotate((-3.2 * Math.PI) / 180);
          c.scale(sc, sc);
          c.globalAlpha = clamp(stP * 2.2);
          const uw = 236;
          const uh = 54;
          fill(c, -uw * 0.5 + 4, -uh * 0.5 + 4, uw, uh, DARK);
          fill(c, -uw * 0.5, -uh * 0.5, uw, uh, WHITE);
          c.strokeStyle = VERM; c.lineWidth = 4;
          c.strokeRect(-uw * 0.5 + 2, -uh * 0.5 + 2, uw - 4, uh - 4);
          fill(c, -uw * 0.5 + 16, -7, 14, 14, VERM);
          fitText(c, 'UNVERIFIED', -uw * 0.5 + 42, 1, uw - 54, `700 24px ${FONT.mono}`, VERM_WHITE, 'left', 'middle');
          c.restore();
        }

        // Photo 2 label cleanly below slab shadow
        fill(c, 64, 1062, 236, 36, 'rgba(17,17,16,0.92)');
        c.strokeStyle = 'rgba(230,211,181,0.55)'; c.lineWidth = 1.5;
        c.strokeRect(64.75, 1062.75, 234.5, 34.5);
        fitText(c, 'FREMONT · COUCH CARRY', 78, 1081, 212, `700 15px ${FONT.mono}`, BEIGE, 'left', 'middle');

        c.restore();

        // Top Beige progress bar across hook duration
        fill(c, 0, 0, W, 6, 'rgba(255,255,255,0.22)');
        fill(c, 0, 0, Math.round(W * clamp(t / dur)), 6, BEIGE);
      },
    },

    // S02_tasks_orbit (4.433 -> 9.62) | Stitch 04: WHITE | Radial Orbit Wheel + Real 16:9 Soccer/Couch Swap
    {
      id: 'S02_tasks_orbit',
      at: 4.433,
      end: 9.62,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 4.433, 4.64),
          () => fill(c, 0, 0, W, H, DARK),
          () => {
            fill(c, 0, 0, W, H, WHITE);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: false, step: 64, alpha: 0.065 });
            drawTallHeader(c, { left: '01 · Onboard Tasks Shown', right: 'Tesla / X · 2:39', dark: false, y: 232, tone: 'cobalt' });

            // Radial Orbit Wheel (Stitch Frame 04, synced to gear_click!)
            const orbitP = seg(t, twoCue - 0.1, grocCue + 0.35);
            radialOrbitWheel(c, { x: CX, y: 552 }, 156, [
              { label: '01 SOCCER', angle: -Math.PI * 0.78, w: 196, h: 46 },
              { label: '02 SLOPES', angle: -Math.PI * 0.22, w: 196, h: 46 },
              { label: '03 COUCH', angle: Math.PI * 0.78, w: 196, h: 46 },
              { label: '04 GROCERIES', angle: Math.PI * 0.22, w: 206, h: 46 },
            ], Math.max(0.18, orbitP), {
              dark: false,
              spoke: 102,
              hubRadius: 96,
              drawHub(ctx, hx, hy, hr) {
                drawCoverFocus(ctx, orbitSoccer, { x: hx - hr, y: hy - hr, w: hr * 2, h: hr * 2 }, 0.55, 0.50, 1.15);
              },
            });

            // Clean micro status line below orbit
            fitText(c, 'PALO ALTO TURF  ·  FREMONT FACTORY FLOOR', CX, 782, SW, `700 16px ${FONT.mono}`, PAL.border, 'center', 'middle');

            // Native full-width 16:9 dualSourceSwap below orbit (y: 816..1323, zero distortion!)
            const swapP = seg(t, couchCue - 0.45, couchCue + 0.18);
            dualSourceSwap(c, { x: SX, y: 816, w: SW, h: 507 }, swapP,
              (ctx, r, k) => {
                drawCoverFocus(ctx, orbitSoccer, r, 0.54, 0.52, 1.0 + seg(t, soccerCue - 0.2, slopesCue + 0.6) * 0.06);
                ctx.strokeStyle = DARK; ctx.lineWidth = 2;
                ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), r.h - 2);
                fill(ctx, r.x, r.y + r.h - 42, r.w, 42, DARK);
                fitText(ctx, k > 0.55 ? '1V1 SOCCER' : '1-ON-1 SOCCER · ONBOARD CAMERAS', r.x + 16, r.y + r.h - 21, Math.max(10, r.w - 32), `700 16px ${FONT.mono}`, BEIGE, 'left', 'middle');
              },
              (ctx, r) => {
                drawCoverFocus(ctx, orbitCouch, r, 0.45, 0.46, 1.0 + seg(t, couchCue - 0.1, grocCue + 0.5) * 0.05);
                ctx.strokeStyle = DARK; ctx.lineWidth = 2;
                ctx.strokeRect(r.x + 1, r.y + 1, Math.max(0, r.w - 2), r.h - 2);
                fill(ctx, r.x, r.y + r.h - 42, r.w, 42, COBALT);
                fitText(ctx, 'COUCH CARRY · FREMONT FLOOR', r.x + 16, r.y + r.h - 21, Math.max(10, r.w - 32), `700 16px ${FONT.mono}`, WHITE, 'left', 'middle');
              },
              { gap: 14, anchorW: 230 },
            );
          },
          1,
        );
      },
    },

    // S03_recovery (9.62 -> 13.86) | Stitch 02 Variant: BEIGE | Humanoids Daily SS + Goal Photo + 3-Step Recovery
    {
      id: 'S03_recovery',
      at: 9.62,
      end: 13.86,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 9.62, 9.78), { bg: BEIGE, tickColor: DARK, inset: 26 });
        sourceTag(c, { text: 'HUMANOIDS DAILY · FAILURE & RECOVERY', x: SX, y: 230, h: 42, maxW: 620, tone: 'bw', size: 17 });
        fitText(c, 'DEC 31, 2026', SX + SW, 251, 220, `700 16px ${FONT.mono}`, DARK, 'right', 'middle');

        // Ad-free Humanoids Daily confirmation strip (all 3 lines intact)
        ssZoomFrame(c, hdTasks, { x: SX, y: 294, w: SW, h: 256 }, {
          fullCrop: { x: 220, y: 290, w: 1340, h: 270 },
          zoomCrop: { x: 220, y: 290, w: 1340, h: 270 },
          progress: seg(t, mistakeCue - 0.1, pickCue + 0.2),
          source: 'HUMANOIDSDAILY.COM',
          date: 'PRIMARY REPORT',
          borderColor: DARK,
          borderW: 2,
          ticks: true,
          tickColor: DARK,
          highlights: [
            { x: 1122, y: 368, w: 114, h: 46, tone: 'cobalt', mode: 'tint', alpha: 0.22, p: seg(t, 9.9, 10.3) },
            { x: 492, y: 432, w: 80, h: 46, tone: 'cobalt', mode: 'tint', alpha: 0.22, p: seg(t, 10.3, 10.7) },
            { x: 1184, y: 432, w: 160, h: 46, tone: 'beige', mode: 'underline', p: seg(t, mistakeCue, pickCue) },
          ],
        });

        // Crop-marquee lock accentuating the confirmation clip
        cropMarqueeZoom(c, { x: SX + 14, y: 326, w: SW - 28, h: 212 }, seg(t, mistakeCue - 0.15, mistakeCue + 0.45), {
          color: COBALT_BEIGE, lw: 3,
        });

        // Real Tesla outdoor soccer goal photo
        const photoBox = { x: SX, y: 582, w: SW, h: 382 };
        drawCoverFocus(c, goalPhoto, photoBox, 0.56, 0.58, 1.03 + seg(t, 9.62, 13.86) * 0.05);
        c.strokeStyle = DARK; c.lineWidth = 2;
        c.strokeRect(photoBox.x + 1, photoBox.y + 1, photoBox.w - 2, photoBox.h - 2);
        fill(c, photoBox.x, photoBox.y + photoBox.h - 34, 340, 34, 'rgba(17,17,16,0.92)');
        fitText(c, 'STILL: TESLA / X · OUTDOOR GOAL', photoBox.x + 14, photoBox.y + photoBox.h - 17, 314, `700 14px ${FONT.mono}`, BEIGE, 'left', 'middle');

        evidenceStamp(c, { x: SX + SW - 18, y: photoBox.y + photoBox.h - 18 }, {
          label: 'SELF-RECOVERY',
          tone: 'verified',
          anchor: 'right',
          vAnchor: 'bottom',
          size: 18,
          h: 38,
          progress: seg(t, pickCue - 0.16, pickCue + 0.24),
        });

        // 3-step vertical recovery slab stack (zero raw Vermilion on Beige — boxed WHITE/DARK!)
        const steps = [
          { y: 998, t0: missCue - 0.15, lbl: '01 · MISSES BALL', bg: WHITE, fg: VERM_WHITE, border: VERM },
          { y: 1094, t0: adjCue - 0.15, lbl: '02 · ADJUSTS POSTURE', bg: DARK, fg: BEIGE, border: DARK },
          { y: 1190, t0: pickCue - 0.15, lbl: '03 · PICKS IT UP', bg: COBALT, fg: WHITE, border: DARK },
        ];
        steps.forEach((st) => {
          drawKeyedCard(c, SX, st.y, SW, 78, WHITE, DARK, 2);
          clippedSlabReveal(c, { x: SX, y: st.y, w: SW, h: 78 }, seg(t, st.t0, st.t0 + 0.28), {
            text: st.lbl,
            fill: st.bg,
            color: st.fg,
            borderColor: st.border,
            borderW: 3,
            font: `800 30px ${FONT.mono}`,
            align: 'left',
            padX: 28,
          });
        });
      },
    },

    // S04_rehook (13.86 -> 18.42) | DARK | OPEN KINETIC TYPE (captionOwner: 'motion') + DRAMATIC | | PAUSE #1!
    {
      id: 'S04_rehook',
      at: 13.86,
      end: 18.42,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 13.86, 14.02), { bg: DARK, tickColor: BEIGE, inset: 28 });
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.085 });

        if (t < nowCue - 0.02) {
          // Beat A: "That's a huge jump in balance and recovery."
          fitText(c, 'THAT’S A', CX, 610, SW, `700 30px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
          accentFlashWord(c, 'HUGE JUMP IN', CX, 706, seg(t, jumpCue - 0.22, jumpCue + 0.14), {
            font: `900 84px ${FONT.display}`,
            color: BEIGE,
            flashColor: COBALT_DARK,
            maxW: SW,
          });
          clippedSlabReveal(c, { x: SX, y: 786, w: SW, h: 170 }, seg(t, jumpCue + 0.18, recovCue + 0.12), {
            text: 'BALANCE & RECOVERY.',
            fill: COBALT,
            color: WHITE,
            borderColor: WHITE,
            borderW: 3,
            font: `900 72px ${FONT.display}`,
            align: 'center',
          });

          // Crisp dramatic '| |' pause bars appearing right during the 560ms BGM silence dip (15.86 -> 16.42s)!
          if (t >= 15.82) {
            pauseBarsOverlay(c, { x: CX, y: 1090 }, seg(t, 15.84, 16.05), {
              h: 54, barW: 12, gap: 14, color: VERM_DARK,
            });
          } else {
            // Subtle telemetry ruler tick strip
            const rp = seg(t, 14.1, recovCue + 0.2);
            fill(c, SX + 140, 1080, (SW - 280) * rp, 3, COBALT_DARK);
            for (let i = 0; i <= 8; i++) {
              const tx = SX + 140 + ((SW - 280) * i) / 8;
              fill(c, tx - 1, 1068, 2, i % 4 === 0 ? 28 : 16, PAL.border);
            }
          }
        } else {
          // Beat B: "Now — here's what Tesla left out."
          pauseBarsOverlay(c, { x: CX, y: 548 }, 1.0 - seg(t, nowCue + 0.12, nowCue + 0.34), {
            h: 42, barW: 10, gap: 12, color: VERM_DARK,
          });
          accentFlashWord(c, 'NOW — HERE’S WHAT', CX, 680, seg(t, nowCue - 0.02, nowCue + 0.28), {
            font: `700 36px ${FONT.mono}`,
            color: BEIGE,
            flashColor: VERM_DARK,
            maxW: SW,
          });
          clippedSlabReveal(c, { x: SX, y: 760, w: SW, h: 196 }, seg(t, leftOutCue - 0.42, leftOutCue + 0.18), {
            text: 'TESLA LEFT OUT.',
            fill: VERM,
            color: WHITE,
            borderColor: WHITE,
            borderW: 3,
            font: `900 88px ${FONT.display}`,
            align: 'center',
          });
          fill(c, SX + 160, 1018, (SW - 320) * seg(t, leftOutCue - 0.1, leftOutCue + 0.35), 4, VERM_DARK);
          fitText(c, '03 MISSING SPECS · 00 THIRD-PARTY TESTS', CX, 1066, SW, `700 18px ${FONT.mono}`, PAL.inkSoft, 'center', 'middle');
        }
      },
    },

    // S05_quote_audit (18.42 -> 21.48) | Stitch 02: WHITE | Tall Evidence Stack + Verbatim @Tesla Quote
    {
      id: 'S05_quote_audit',
      at: 18.42,
      end: 21.48,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 18.42, 18.58), { bg: WHITE, tickColor: DARK, inset: 24 });
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: false, step: 64, alpha: 0.06 });
        sourceTag(c, { text: 'PRIMARY SOURCE · TESLARATI · DEC 31', x: SX, y: 230, h: 42, maxW: 640, tone: 'bw', size: 17 });

        // Top: real Teslarati Dec 31 headline & deck (zooming onto autonomous claim with glass_shine sweep!)
        ssZoomFrame(c, tesHead, { x: SX, y: 298, w: SW, h: 420 }, {
          fullCrop: { x: 40, y: 226, w: 1955, h: 345 },
          zoomCrop: { x: 40, y: 232, w: 1955, h: 332 },
          progress: seg(t, 18.55, teleopCue + 0.25) * 0.65,
          source: 'TESLARATI.COM/TESLA-OPTIMUS-GEN-3-AUTONOMOUS',
          date: 'DEC 31, 2026',
          borderColor: DARK,
          borderW: 2,
          ticks: true,
          tickColor: VERM,
          highlights: [
            { x: 74, y: 248, w: 1850, h: 98, tone: 'beige', mode: 'tint', alpha: 0.36, p: seg(t, 18.6, 19.2) },
            { x: 74, y: 472, w: 1525, h: 52, tone: 'vermilion', mode: 'underline', p: seg(t, teleopCue - 0.15, teleopCue + 0.30) },
          ],
        });

        // Subtle crystalline sheen sweep synced to glass_shine SFX
        const sheenP = seg(t, verifCue - 0.1, verifCue + 0.45);
        if (sheenP > 0.01 && sheenP < 0.99) {
          c.save();
          c.beginPath();
          c.rect(SX, 326, SW, 392);
          c.clip();
          const sxp = SX - 180 + (SW + 360) * SHUTTER_EASE(sheenP);
          const sg = c.createLinearGradient(sxp, 326, sxp + 120, 326);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, 'rgba(255,255,255,0.28)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          fill(c, sxp, 326, 120, 392, sg);
          c.restore();
        }

        // Bottom: Verbatim @Tesla quote card (explicit surface: 'white' per repo note!)
        pressQuoteCard(c, { x: SX, y: 760, w: SW }, {
          surface: 'white',
          tone: 'vermilion',
          meta: '@TESLA · OFFICIAL X POST · DEC 31, 2026',
          quote: 'Everything you see is autonomous & no teleop, running fully based on the cameras & the AI compute on the bot itself.',
          highlight: 'autonomous & no teleop',
          highlightTone: 'beige',
          size: 34,
          h: 294,
          progress: seg(t, 18.7, 19.25),
        });

        evidenceStamp(c, { x: SX + SW - 20, y: 1032 }, {
          label: 'UNVERIFIED',
          tone: 'unverified',
          anchor: 'right',
          vAnchor: 'bottom',
          angle: -2,
          size: 20,
          h: 44,
          progress: seg(t, verifCue - 0.14, verifCue + 0.24),
        });

        // Crisp fact note beneath quote card
        drawKeyedCard(c, SX, 1094, SW, 118, PAL.bg, DARK, 2);
        fill(c, SX, 1094, 8, 118, VERM);
        fitText(c, 'ZERO THIRD-PARTY AUDIT', SX + 28, 1134, SW - 56, `700 22px ${FONT.mono}`, VERM_DARK, 'left', 'middle');
        fitText(c, 'Self-reported claim only — no independent tester on site.', SX + 28, 1176, SW - 56, `600 26px ${FONT.display}`, WHITE, 'left', 'middle');
      },
    },

    // S06_split_eq (21.48 -> 24.88) | Stitch 03: DARK | Vertical X != Y Split Equation (WCAG #FF644D)
    {
      id: 'S06_split_eq',
      at: 21.48,
      end: 24.88,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe(c, { x: 0, y: 0, w: W, h: H }, seg(t, 21.48, 21.66),
          () => fill(c, 0, 0, W, H, WHITE),
          () => {
            fill(c, 0, 0, W, H, DARK);
            blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.085 });
            drawTallHeader(c, { left: 'Claim vs. Published Proof', right: 'SPEC AUDIT', dark: true, y: 236, tone: 'vermilion' });

            const eqP = seg(t, 21.52, errCue + 0.35);
            const flipP = seg(t, batCue - 0.22, batCue + 0.16);
            const rows = [
              { left: '01  BATTERY LIFE', right: t >= batCue - 0.18 ? 'NONE PUBLISHED' : 'CHECKING...' },
              { left: '02  PAYLOAD RATING', right: t >= payCue - 0.18 ? 'NONE PUBLISHED' : 'CHECKING...' },
              { left: '03  ERROR RATE', right: t >= errCue - 0.18 ? 'NONE PUBLISHED' : 'CHECKING...' },
            ];
            splitEquation(c, { x: SX, y: 316, w: SW }, eqP, {
              dark: true,
              topH: 230,
              gapH: 146,
              botH: 396,
              flipProgress: flipP,
              topEyebrow: '2:39 DEMO FOOTAGE · MONOCHROME CUTS',
              topBlocks: ['SOCCER', 'SLOPES', 'COUCH', 'GROCERIES'],
              rows,
            });

            // Pause accent tag at bottom-right of lower panel corner (Stitch 03)
            fitText(c, 'EDITED FOOTAGE ≠ BENCHMARK DATA', CX, 1170, SW, `700 22px ${FONT.mono}`, BEIGE, 'center', 'middle');
            fill(c, SX + 180, 1206, (SW - 360) * seg(t, payCue, errCue + 0.3), 4, VERM_DARK);

            // Live 0/3 counter bar
            const missingCount = (t >= batCue - 0.18 ? 1 : 0) + (t >= payCue - 0.18 ? 1 : 0) + (t >= errCue - 0.18 ? 1 : 0);
            drawKeyedCard(c, SX, 1244, SW, 72, PAL.bgCard, missingCount === 3 ? VERM : PAL.border, 2);
            fitText(c, 'SPECS DISCLOSED IN RELEASE', SX + 26, 1280, SW * 0.65, `700 19px ${FONT.mono}`, PAL.inkSoft, 'left', 'middle');
            fitText(c, `0 / ${Math.max(1, missingCount)} PUBLISHED`, SX + SW - 26, 1280, SW * 0.35, `700 22px ${FONT.mono}`, VERM_DARK, 'right', 'middle');
          },
          -1,
        );
      },
    },

    // S07_fremont_2027 (24.88 -> 30.56) | Stitch 05: DARK | Waveform Triad + 2027 Counter + Tall Rollout Rail
    {
      id: 'S07_fremont_2027',
      at: 24.88,
      end: 30.56,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 24.88, 25.04), { bg: DARK, tickColor: COBALT_DARK, inset: 24 });
        blueprintGrid(c, { x: 0, y: 0, w: W, h: H }, { dark: true, step: 64, alpha: 0.08 });

        fitText(c, 'TARGETED ENTERPRISE DELIVERY', CX, 258, SW, `700 20px ${FONT.mono}`, COBALT_DARK, 'center', 'middle');

        // Flanking waveformTriad + rolling 2027 counter (Stitch Frame 05)
        waveformTriad(c, { x: CX, y: 368 }, seg(t, 25.0, 29.8), {
          halfGap: 185, bars: 9, maxH: 82, barW: 7, step: 14, color: COBALT_DARK, phase: t * 5.2,
        });
        rollLockCounter(c, { x: CX, y: 372 }, seg(t, fremCue - 0.1, y2027Cue + 0.15), {
          from: 2025,
          to: 2027,
          decimals: 0,
          font: `900 132px ${FONT.display}`,
          color: WHITE,
          align: 'center',
          vAlign: 'middle',
          maxW: 360,
        });

        // Clean ad-free Teslarati Fremont paragraph (zero Lemonade ad & zero Compare Cars pill sliver!)
        ssZoomFrame(c, tesFremont, { x: SX, y: 478, w: SW, h: 278 }, {
          fullCrop: { x: 210, y: 425, w: 1555, h: 294 },
          zoomCrop: { x: 210, y: 430, w: 1545, h: 288 },
          progress: seg(t, fremCue - 0.1, y2027Cue + 0.25),
          source: 'TESLARATI.COM · DEC 31, 2026',
          date: 'NOT FOR SALE YET',
          borderColor: WHITE,
          borderW: 2,
          ticks: false,
          highlights: [
            { x: 1232, y: 443, w: 142, h: 48, tone: 'beige', mode: 'tint', alpha: 0.45, p: seg(t, fremCue - 0.16, fremCue + 0.20) },
            { x: 1018, y: 606, w: 148, h: 48, tone: 'vermilion', mode: 'tint', alpha: 0.24, p: seg(t, y2027Cue - 0.18, y2027Cue + 0.22) },
            { x: 1120, y: 660, w: 485, h: 48, tone: 'vermilion', mode: 'underline', p: seg(t, leaseCue - 0.18, leaseCue + 0.22) },
          ],
        });

        // Tall 3-tier vertical rollout rail (Stitch Frame 05 exact anatomy!)
        const railX = SX + 18;
        const tiers = [
          { y: 806, eyebrow: 'NOW · FREMONT', title: 'Early pilot line starting', col: COBALT_DARK, at: fremCue - 0.25 },
          { y: 970, eyebrow: 'LATE 2027', title: 'Enterprise deliveries targeted', col: BEIGE, at: entCue - 0.1 },
          { y: 1134, eyebrow: 'MODEL · UNCONFIRMED', title: 'Likely leased first', col: VERM_DARK, at: leaseCue - 0.2 },
        ];
        fill(c, railX, 854, 3, 340, PAL.border);
        const lineP = seg(t, fremCue - 0.25, leaseCue + 0.25);
        fill(c, railX, 854, 3, Math.round(340 * lineP), COBALT_DARK);

        tiers.forEach((tr) => {
          const active = t >= tr.at;
          const tp = SNAP_EASE(seg(t, tr.at, tr.at + 0.30));
          const cardX = SX + 48;
          const cardW = SW - 48;
          const cardH = 132;
          // 14x14 square node
          fill(c, railX - 6, tr.y + 52, 15, 15, active ? tr.col : PAL.border);
          // Card
          drawKeyedCard(c, cardX, tr.y, cardW, cardH, active ? PAL.bgCard : DARK, active ? tr.col : PAL.border, active ? 3 : 2);
          fill(c, cardX, tr.y, 6, cardH * tp, tr.col);
          fitText(c, tr.eyebrow, cardX + 28, tr.y + 42, cardW - 56, `700 18px ${FONT.mono}`, active ? tr.col : PAL.inkSoft, 'left', 'middle');
          fitText(c, tr.title, cardX + 28, tr.y + 88, cardW - 56, `800 38px ${FONT.display}`, active ? WHITE : PAL.inkSoft, 'left', 'middle');
        });
      },
    },

    // S08_verdict (30.56 -> 33.965) | Stitch 06: WARM BEIGE | Climax Verdict + PAUSE #2 + TRAP "P" Push-to-Next!
    {
      id: 'S08_verdict',
      at: 30.56,
      end: 33.965,
      bg: BEIGE,
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: W, h: H }, seg(t, 30.56, 30.72), { bg: BEIGE, tickColor: DARK, inset: 28 });

        // Editorial masthead strip (Stitch Frame 06)
        fitText(c, 'DEXON · EDITORIAL VERDICT', SX, 260, SW * 0.65, `700 19px ${FONT.mono}`, DARK, 'left', 'middle');
        fitText(c, 'AUDIT #042', SX + SW, 260, SW * 0.3, `700 19px ${FONT.mono}`, DARK, 'right', 'middle');
        fill(c, SX, 290, SW, 3, DARK);

        // Beat A: "Impressive demo." + struck-through "SHIPPED PRODUCT"
        accentFlashWord(c, 'Impressive demo.', SX, 420, seg(t, impCue - 0.14, impCue + 0.24), {
          font: `900 72px ${FONT.display}`,
          color: DARK,
          flashColor: COBALT_BEIGE,
          align: 'left',
          maxW: SW,
        });

        strikeSlash(c, seg(t, impCue + 0.28, stillCue - 0.10), {
          x: SX,
          y: 492,
          w: 392,
          h: 64,
          text: 'SHIPPED PRODUCT',
          font: `800 40px ${FONT.mono}`,
          color: DARK,
          dimColor: '#5B5347',
          slashColor: VERM_WHITE,
          lw: 6,
          align: 'left',
        });

        // Pause #2 ('| |' during the 460ms BGM dip 31.42 -> 31.88s!)
        if (t >= 31.40 && t < stillCue + 0.06) {
          pauseBarsOverlay(c, { x: CX, y: 632 }, seg(t, 31.42, 31.60), {
            h: 46, barW: 11, gap: 14, color: DARK,
          });
        }

        // Beat B: HUGE Dark #111110 slab "STILL A DEMO." + #FFFFFF-backed Vermilion stamp ("UNTIL OUTSIDERS TEST IT.")
        clippedSlabReveal(c, { x: SX, y: 690, w: SW, h: 210 }, seg(t, stillCue - 0.10, stillCue + 0.28), {
          text: 'STILL A DEMO.',
          fill: DARK,
          color: WHITE,
          borderColor: DARK,
          borderW: 4,
          font: `900 108px ${FONT.display}`,
          align: 'center',
        });

        // Boxed white Vermilion stamp (WCAG 5.49:1 on #FFFFFF — zero raw Vermilion on Beige!)
        evidenceStamp(c, { x: SX + SW - 18, y: 928 }, {
          label: 'UNTIL OUTSIDERS TEST IT.',
          tone: 'disputed',
          anchor: 'right',
          vAnchor: 'top',
          angle: 0,
          size: 24,
          h: 58,
          progress: seg(t, outCue - 0.34, outCue + 0.24),
        });

        // Bottom TRAP "P" Push-to-Next teaser strip (Stitch Frame 06 exact closer!)
        pushToNextBar(c, { x: SX, y: 1212, w: SW }, {
          h: 116,
          surface: 'beige',
          eyebrow: 'NEXT CLAIM TO AUDIT',
          title: 'OpenAI Codex Leak',
          progress: seg(t, outCue - 0.05, outCue + 0.48),
        });
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom + 4 of the 5 NEW bgm-engine SFX on real synch points; ZERO comedy!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: 0.06, type: 'shutter_snap', gain: 0.62 },
    { t: theyCue, type: 'data_ping', gain: 0.64 },
    { t: autoCue - 0.06, type: 'slam_stamp', gain: 0.82 },
    { t: 4.433, type: 'inertia_ramp', gain: 0.72 },
    { t: soccerCue - 0.08, type: 'gear_click', gain: 0.72 },
    { t: slopesCue - 0.06, type: 'gear_click', gain: 0.60 },
    { t: couchCue - 0.14, type: 'paper_slide', gain: 0.70 },
    { t: grocCue - 0.06, type: 'gear_click', gain: 0.62 },
    { t: 9.62, type: 'wipe_clean', gain: 0.70 },
    { t: missCue - 0.08, type: 'switch_toggle', gain: 0.66 },
    { t: adjCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: pickCue - 0.08, type: 'terminal_lock', gain: 0.74 },
    { t: 13.86, type: 'sub_drop', gain: 0.76 },
    { t: 15.86, type: 'low_rise', gain: 0.70 },       // builds cleanly across Pause #1 silence dip!
    { t: nowCue - 0.04, type: 'sub_drop', gain: 0.82 },
    { t: leftOutCue - 0.08, type: 'slam_stamp', gain: 0.82 },
    { t: 18.42, type: 'wipe_clean', gain: 0.70 },
    { t: verifCue - 0.10, type: 'glass_shine', gain: 0.70 },
    { t: verifCue - 0.06, type: 'slam_stamp', gain: 0.76 },
    { t: 21.48, type: 'inertia_ramp', gain: 0.74 },
    { t: batCue - 0.08, type: 'hit_verdict', gain: 0.76 },
    { t: payCue - 0.08, type: 'hit_verdict', gain: 0.76 },
    { t: errCue - 0.08, type: 'hit_verdict', gain: 0.80 },
    { t: 24.88, type: 'wipe_clean', gain: 0.72 },
    { t: fremCue - 0.08, type: 'data_ping', gain: 0.68 },
    { t: y2027Cue - 0.08, type: 'terminal_lock', gain: 0.76 },
    { t: leaseCue - 0.08, type: 'switch_toggle', gain: 0.68 },
    { t: 30.56, type: 'sub_drop', gain: 0.78 },
    { t: impCue + 0.30, type: 'strike_slash', gain: 0.80 },
    { t: 31.42, type: 'low_rise', gain: 0.68 },       // builds cleanly across Pause #2 silence dip!
    { t: stillCue - 0.06, type: 'slam_stamp', gain: 0.86 },
    { t: outCue - 0.08, type: 'resolve_tone', gain: 0.68 },
  ];

  // Full-bleed 9:16 output coordinates (NO +656.25 offset!)
  const qualityCues = [
    { id: 's01_unverified_stamp', at: autoCue - 0.08, by: autoCue + 0.24, bounds: [740, 1018, 260, 74] },
    { id: 's02_couch_swap', at: couchCue - 0.45, by: couchCue + 0.22, bounds: [SX + 220, 816, SW - 220, 507] },
    { id: 's03_picks_up', at: pickCue - 0.15, by: pickCue + 0.28, bounds: [SX, 1190, SW, 78] },
    { id: 's04_left_out_slab', at: leftOutCue - 0.42, by: leftOutCue + 0.22, bounds: [SX, 760, SW, 196] },
    { id: 's05_quote_stamp', at: verifCue - 0.14, by: verifCue + 0.28, bounds: [SX + SW - 220, 980, 220, 62] },
    { id: 's06_err_row', at: errCue - 0.18, by: errCue + 0.28, bounds: [SX, 956, SW, 132] },
    { id: 's07_rollout_lease', at: leaseCue - 0.20, by: leaseCue + 0.30, bounds: [SX + 48, 1134, SW - 48, 132] },
    { id: 's08_demo_slab', at: stillCue - 0.10, by: outCue + 0.24, bounds: [SX, 690, SW, 210] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return { shots: wrappedScenes, cues, qualityCues };
}, { screenshots: true });
