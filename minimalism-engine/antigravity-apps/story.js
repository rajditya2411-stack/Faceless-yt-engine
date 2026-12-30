// DEXON | Google Antigravity Apps — One Prompt to Live Cloud Run URL
// Voiceover: ElevenLabs Habib (1.18x speed -> 25.173s, 86 Whisper-aligned words).
// Tone: normal / builder launch (crisp, direct — zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = live/shipped/Cloud Run/Remote Agents).
// Evidence: 100% REAL 2x retina official captures from antigravity.google. ZERO generated B-roll.

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { releaseBrief, workflowTrace } from '../core/dexon-widgets.js';
import { SNAP_EASE, shutterWipe16x9 } from '../core/dexon-motion.js';
import { seg, clamp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

const photoCover = (c, a, dx, dy, dw, dh, fx = 0.5, fy = 0.5) => {
  const { x, y, w, h } = a.crop;
  const sr = w / h, dr = dw / dh;
  let sx = x, sy = y, sw = w, sh = h;
  if (sr > dr) { sw = h * dr; sx = x + (w - sw) * fx; }
  else { sh = w / dr; sy = y + (h - sh) * fy; }
  c.drawImage(a.image, sx, sy, sw, sh, dx, dy, dw, dh);
};

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

bootEngine(get => {
  const homeImg = get('hook', 'ss-ag-home.png');
  const appsPostImg = get('apps_intro', 'ss-ag-apps-post.png');
  const docsCloudImg = get('starter_tier', 'ss-ag-docs-cloudrun.png');
  const mobHeroImg = get('mobile_app', 'ss-ag-mobile-hero.png');
  const mobRemoteImg = get('mobile_app', 'ss-ag-mobile-remote.png');

  // Exact Whisper-aligned cues (words.txt, 86 words)
  const live0Cue = wordCue('live', 0);              // 1.54
  const zeroCue = wordCue('zero', 0);               // 3.16
  const consoleCue = wordCue('console', 0);         // 3.54
  const agAppsCue = wordCue('Apps,', 1);            // 5.40
  const cloudRunCue = wordCue('Cloud', 1);          // 7.48
  const promptCue = wordCue('Prompt', 1);           // 8.14
  const buildsCue = wordCue('builds', 1);           // 10.54
  const urlCue = wordCue('.cloud.run', 1);          // 12.20
  const starterCue = wordCue('Starter', 2);         // 15.18
  const noCardCue = wordCue('credit', 2);           // 16.06
  const tenCue = wordCue('10', 2);                  // 16.94
  const onceCue = wordCue('once.', 2);              // 17.66
  const dec21Cue = wordCue('December', 3);          // 18.86
  const iosCue = wordCue('iOS', 3);                 // 20.10
  const remoteCue = wordCue('Remote', 3);           // 20.98
  const shutCue = wordCue('shut', 3);               // 22.58
  const onePromptCue = wordCue('One', 4);           // 23.50
  const liveUrlCue = wordCue('Live', 4);            // 24.40

  const scenes = [
    {
      // 1. HOOK — Real antigravity.google hero + Cobalt sweep + dual sharp status slabs
      id: 'hook',
      at: 0,
      captionStyle: 'editorial',
      cam: move(1.0, 1.055),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        const w1 = sourceTag(c, { text: 'DEXON  /  LAUNCH', x: 56, y: 20, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'ANTIGRAVITY.GOOGLE  ·  REAL CAPTURE', x: 56 + w1 + 10, y: 20, h: 36, tone: 'dark', size: 15 });

        fill(c, 56, 68, 968, 306, PAL.white);
        photoCover(c, homeImg, 56, 68, 968, 306, 0.5, 0.25);
        strokeSharp(c, 56, 68, 968, 306, PAL.border, 2);

        const pScan = SNAP_EASE(seg(t, live0Cue - 0.14, live0Cue + 0.34));
        if (pScan > 0 && pScan < 1) fill(c, 56, 68 + pScan * 302, 968, 5, PAL.cobalt);

        const pZero = SNAP_EASE(seg(t, zeroCue - 0.14, consoleCue + 0.22));
        fill(c, 56, 388, 474, 72, PAL.bgCard);
        strokeSharp(c, 56, 388, 474, 72, PAL.cobalt, 2.5);
        fitText(c, 'FULL-STACK WEB APPS', 82, 425, 422, `700 21px ${FONT.mono}`, PAL.white, 'left', 'middle');

        fill(c, 550, 388, 474, 72, pZero > 0.1 ? PAL.cobalt : PAL.bgCard);
        strokeSharp(c, 550, 388, 474, 72, pZero > 0.1 ? PAL.cobalt : PAL.border, 2.5);
        fitText(c, 'CLOUD CONSOLE: ZERO', 576, 425, 422, `700 21px ${FONT.mono}`, pZero > 0.1 ? PAL.white : PAL.inkSoft, 'left', 'middle');
      },
    },
    {
      // 2. APPS INTRO — Real Dec 24 blog hero + crisp compact Stitch releaseBrief bar
      id: 'apps_intro',
      at: 4.35,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        const w1 = sourceTag(c, { text: 'GOOGLE ANTIGRAVITY', x: 56, y: 18, h: 34, tone: 'bw', size: 15 });
        sourceTag(c, { text: 'DEC 24, 2026  ·  BLOG', x: 56 + w1 + 10, y: 18, h: 34, tone: 'beige', size: 14 });

        // Real Dec 24 blog headline + fireplace app visual crop (keeps bottom clear of caption bar at y=542.5)
        c.drawImage(appsPostImg.image, 180, 180, 2200, 960, 56, 56, 968, 198);
        strokeSharp(c, 56, 56, 968, 198, PAL.evidenceInk, 2);

        const pRel = SNAP_EASE(seg(t, agAppsCue - 0.12, cloudRunCue + 0.25));
        releaseBrief(c, { x: 56, y: 260, w: 968 }, {
          source: 'CLOUD RUN INTEGRATION',
          version: 'LIVE NOW',
          title: 'Antigravity Apps',
          capability: 'Direct → Google Cloud Run',
          status: 'SHIPPED',
          statuses: ['SHIPPED', 'PREVIEW', 'WAITLIST'],
          tone: 'cobalt',
          progress: pRel,
        });
      },
    },
    {
      // 3. DEPLOY TRACE — Authentic Stitch 3-step horizontal workflowTrace widget
      id: 'deploy_trace',
      at: 8.05,
      captionStyle: 'editorial',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        const w1 = sourceTag(c, { text: 'HOW IT SHIPS', x: 56, y: 26, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'END-TO-END FLOW', x: 56 + w1 + 10, y: 26, h: 36, tone: 'dark', size: 15 });

        const pFlow = SNAP_EASE(seg(t, promptCue - 0.12, urlCue + 0.22));
        workflowTrace(c, { x: 56, y: 112, w: 968 }, {
          status: 'VERIFIED',
          tone: 'cobalt',
          progress: pFlow,
          steps: [
            { kicker: 'STEP 01', title: 'PROMPT', detail: 'Desktop, CLI, or Phone' },
            { kicker: 'STEP 02', title: 'AGENT BUILDS', detail: 'UI + Firestore + Auth' },
            { kicker: 'STEP 03', title: '*.CLOUD.RUN', detail: 'Live public URL' },
          ],
        });

        const pUrl = SNAP_EASE(seg(t, urlCue - 0.24, urlCue + 0.28));
        if (pUrl > 0) {
          fill(c, 56, 392, 968, 74, PAL.white);
          strokeSharp(c, 56, 392, 968, 74, PAL.cobalt, 3);
          fill(c, 56, 392, 18, 74, PAL.cobalt);
          fitText(c, 'https://your-app.cloud.run', 96, 430, 620, `700 28px ${FONT.mono}`, PAL.evidenceInk, 'left', 'middle');
          fill(c, 844, 410, 160, 38, PAL.cobalt);
          fitText(c, '● LIVE SSL', 924, 430, 144, `700 17px ${FONT.mono}`, PAL.white, 'center', 'middle');
        }
      },
    },
    {
      // 4. STARTER TIER — Real Official Remote Agents Docs table showing "10 no-cost live full-stack apps"!
      id: 'starter_tier',
      at: 13.45,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        fill(c, 0, 0, 1080, 6, PAL.cobalt);
        const w1 = sourceTag(c, { text: 'OFFICIAL DOCS', x: 56, y: 20, h: 36, tone: 'cobalt', size: 16 });
        sourceTag(c, { text: 'NO-COST STARTER TIER', x: 56 + w1 + 10, y: 20, h: 36, tone: 'beige', size: 15 });

        // Tight real crop onto "Deploy and host live web apps — publish up to 10 no-cost live full-stack apps"
        c.drawImage(docsCloudImg.image, 680, 810, 1300, 380, 56, 70, 968, 286);
        strokeSharp(c, 56, 70, 968, 286, PAL.evidenceInk, 2.5);
        fill(c, 56, 352, 968, 5, PAL.cobalt);

        // Crisp bottom 3-column Cobalt & Beige spec strip synced to voiceover
        const pCard = SNAP_EASE(seg(t, starterCue - 0.14, onceCue + 0.18));
        const specs = [
          { k: 'TIER COST', v: '$0 STARTER', bg: PAL.bg, fg: PAL.white },
          { k: 'CREDIT CARD', v: 'NONE', bg: PAL.beige, fg: PAL.evidenceInk },
          { k: 'CONCURRENT APPS', v: 'UP TO 10', bg: PAL.cobalt, fg: PAL.white },
        ];
        specs.forEach((sp, i) => {
          const sx = 56 + i * 328;
          fill(c, sx, 388, 312, 82, sp.bg);
          strokeSharp(c, sx, 388, 312, 82, PAL.evidenceInk, 2);
          fitText(c, sp.k, sx + 22, 412, 268, `700 13px ${FONT.mono}`, i === 1 ? PAL.evidenceInk : PAL.white, 'left', 'middle');
          if (pCard > i * 0.22) {
            fitText(c, sp.v, sx + 22, 446, 268, `900 38px ${FONT.display}`, sp.fg, 'left', 'middle');
          }
        });
      },
    },
    {
      // 5. MOBILE APP — Dual REAL 2x captures: Dec 21 dual-phone hero -> shutter wipe to Remote Agents excerpt!
      id: 'mobile_app',
      at: 18.15,
      captionStyle: 'editorial',
      cam: move(1.0, 1.045),
      draw(c, t) {
        const wipeP = seg(t, remoteCue - 0.35, remoteCue + 0.08);
        const drawHero = () => {
          fill(c, 0, 0, 1080, 608, PAL.bg);
          fill(c, 0, 0, 1080, 6, PAL.cobalt);
          const w1 = sourceTag(c, { text: 'ANDROID + iOS  ·  DEC 21, 2026', x: 56, y: 20, h: 36, tone: 'cobalt', size: 16 });
          sourceTag(c, { text: 'MISSION CONTROL', x: 56 + w1 + 10, y: 20, h: 36, tone: 'dark', size: 15 });
          fill(c, 56, 68, 968, 404, PAL.bgCard);
          c.drawImage(mobHeroImg.image, 120, 740, 2320, 700, 56, 68, 968, 404);
          strokeSharp(c, 56, 68, 968, 404, PAL.border, 2);
        };
        const drawRemote = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          fill(c, 0, 0, 1080, 6, PAL.cobalt);
          const w1 = sourceTag(c, { text: 'REMOTE AGENTS', x: 56, y: 20, h: 36, tone: 'cobalt', size: 16 });
          sourceTag(c, { text: 'LAPTOP CLOSED · STILL BUILDING', x: 56 + w1 + 10, y: 20, h: 36, tone: 'bw', size: 15 });
          c.drawImage(mobRemoteImg.image, 440, 700, 1680, 400, 56, 86, 968, 300);
          strokeSharp(c, 56, 86, 968, 300, PAL.evidenceInk, 2.5);
          const pShut = SNAP_EASE(seg(t, remoteCue - 0.10, shutCue - 0.35));
          if (pShut > 0) {
            fill(c, 56, 400, 968 * pShut, 68, PAL.cobalt);
            fitText(c, 'NO LAPTOP REQUIRED  —  BUILDS IN ISOLATED CLOUD SANDBOX', 540, 435, 920, `800 28px ${FONT.display}`, PAL.white, 'center', 'middle');
          }
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawHero, drawRemote, 1);
      },
    },
    {
      // 6. VERDICT CLOSE — Open #111110 kinetic slam (captionOwner: 'motion' — ZERO duplicate caption bar!)
      id: 'verdict_close',
      at: 23.25,
      captionOwner: 'motion',
      motionText: 'One prompt. Live URL.',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        sourceTag(c, { text: 'DEXON  /  VERDICT', x: 72, y: 46, h: 36, tone: 'dark', size: 16 });
        sourceTag(c, { text: 'ANTIGRAVITY.GOOGLE  ·  DEC 2026', x: 690, y: 46, h: 36, tone: 'beige', size: 14 });

        const p1 = SNAP_EASE(seg(t, onePromptCue - 0.14, onePromptCue + 0.24));
        const p2 = SNAP_EASE(seg(t, liveUrlCue - 0.14, liveUrlCue + 0.26));

        c.save();
        c.globalAlpha = clamp(p1 * 1.4);
        fitText(c, 'ONE PROMPT.', 72, 276 - (1 - p1) * 18, 936, `900 120px ${FONT.display}`, PAL.white);
        c.restore();

        if (p2 > 0.01) {
          c.save();
          c.globalAlpha = clamp(p2 * 1.6);
          fill(c, 72, 336, 560 * p2, 134, PAL.cobalt);
          fitText(c, 'LIVE URL.', 98, 434, 520, `900 116px ${FONT.display}`, PAL.white);
          c.restore();
        }
        fitText(c, 'antigravity.google  ·  Cloud Run Starter Tier', 72, 536, 936, `700 20px ${FONT.mono}`, PAL.inkSoft);
      },
    },
  ];

  // Targeted un-ducked Type-2 SFX (crisp builder launch palette — zero comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.72 },
    { t: live0Cue - 0.05, type: 'scan_sweep', gain: 0.68 },
    { t: zeroCue - 0.04, type: 'switch_toggle', gain: 0.72 },
    { t: 4.30, type: 'paper_slide', gain: 0.66 },
    { t: agAppsCue - 0.05, type: 'shutter_snap', gain: 0.66 },
    { t: cloudRunCue - 0.05, type: 'data_ping', gain: 0.68 },
    { t: 8.00, type: 'switch_toggle', gain: 0.68 },
    { t: promptCue - 0.04, type: 'cursor_click', gain: 0.62 },
    { t: buildsCue - 0.04, type: 'cursor_click', gain: 0.62 },
    { t: urlCue - 0.06, type: 'resolve_tone', gain: 0.74 },
    { t: 13.40, type: 'paper_slide', gain: 0.66 },
    { t: starterCue - 0.05, type: 'data_ping', gain: 0.64 },
    { t: noCardCue - 0.05, type: 'data_ping', gain: 0.64 },
    { t: tenCue - 0.05, type: 'slam_stamp', gain: 0.74 },
    { t: 18.10, type: 'shutter_snap', gain: 0.68 },
    { t: remoteCue - 0.30, type: 'whoosh_low', gain: 0.68 },
    { t: shutCue - 0.05, type: 'terminal_lock', gain: 0.68 },
    { t: 23.20, type: 'sub_drop', gain: 0.76 },
    { t: onePromptCue - 0.05, type: 'slam_stamp', gain: 0.76 },
    { t: liveUrlCue - 0.06, type: 'hit_verdict', gain: 0.80 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 'hook_zero', at: zeroCue - 0.14, by: consoleCue + 0.24, bounds: [548, Y0 + 386, 480, 76] },
    { id: 'apps_brief', at: agAppsCue - 0.12, by: cloudRunCue + 0.28, bounds: [56, Y0 + 260, 968, 256] },
    { id: 'trace_url', at: promptCue - 0.12, by: urlCue + 0.30, bounds: [56, Y0 + 112, 968, 236] },
    { id: 'tier_specs', at: starterCue - 0.14, by: onceCue + 0.24, bounds: [56, Y0 + 386, 968, 86] },
    { id: 'remote_wipe', at: remoteCue - 0.36, by: shutCue + 0.18, bounds: [56, Y0 + 394, 968, 80] },
    { id: 'verdict_live', at: liveUrlCue - 0.14, by: liveUrlCue + 0.32, bounds: [72, Y0 + 332, 568, 144] },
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
