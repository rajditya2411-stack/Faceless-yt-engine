// DEXON | OpenAI Codex Desktop App Uploaded .env Secrets With Opt-Out Off
// Voiceover: ElevenLabs Habib (1.24x -> 41.405s, 123 Whisper words, ~178 WPM).
// Tone: serious (controversial privacy/security news — zero jokes, zero comedy SFX).
// Showcases Stitch Project 13631307084182798015 (Sheet A widgets + Sheet B motions).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import {
  SNAP_EASE,
  shutterWipe16x9,
  clippedSlabReveal,
  redactReveal,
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

bootEngine(get => {
  const ghHead = get('S01_hook', 'ss-gh-71902.png');
  const moothHead = get('S02_github_proof', 'ss-mooth-head.png');
  const ghBody = get('S02_github_proof', 'ss-gh-body.png');
  const mooth1Mib = get('S03_payload', 'ss-mooth-1mib.png');
  const moothSafe = get('S06_safe_scope', 'ss-mooth-safe.png');

  // Exact Whisper-aligned cues (data/words.txt)
  const offCue = wordCue('off', 0, 0.42);
  const uploadCue = wordCue('uploaded', 0, 2.90);
  const secretCue = wordCue('secret', 0, 3.48);
  const moothCue = wordCue('Mooth', 1, 5.40);
  const ghCue = wordCue('71902', 1, 6.50);
  const uncomCue = wordCue('uncommitted', 1, 9.26);
  const eventCue = wordCue('codex_turn_diff_event', 1, 11.22);
  const hiCue = wordCue('hi', 2, 15.88);
  const mbCue = wordCue('megabyte', 2, 17.24);
  const envCue = wordCue('.env', 2, 19.48);
  const overnightCue = wordCue('overnight', 3, 21.06);
  const juneCue = wordCue('June', 3, 22.52);
  const tiboCue = wordCue('Sottiaux', 4, 24.16);
  const mistCue = wordCue('mistake', 4, 25.90);
  const sepCue = wordCue('separate', 4, 27.02);
  const dropCue = wordCue('drop', 4, 29.52);
  const trainCue = wordCue('trained', 4, 30.74);
  const cliCue = wordCue('CLI', 5, 31.82);
  const zdrCue = wordCue('Retention', 5, 33.20);
  const safeCue = wordCue('safe', 5, 34.06);
  const failCue = wordCue('fail', 6, 36.34);
  const sixCue = wordCue('six', 6, 37.22);
  const privCue = wordCue('privacy', 6, 38.48);
  const worthCue = wordCue('worth', 6, 39.10);
  const rotCue = wordCue('Rotate', 6, 39.94);
  const endEnvCue = wordCue('.env', 6, 40.50);

  const scenes = [
    // S01_hook (0.00 -> 4.65) | DARK | Real GitHub #71902 + OPT-OUT BYPASSED stamp
    {
      id: 'S01_hook',
      at: 0.0,
      end: 4.65,
      bg: DARK,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 0.0, 0.14), { bg: DARK, tickColor: BEIGE, inset: 22 });
        sourceTag(c, { text: 'GITHUB · OPENAI/CODEX #71902', x: 48, y: 26, h: 36, maxW: 520, tone: 'vermilion', size: 17 });
        fitText(c, 'ANALYTICS: OFF', 1032, 44, 240, `700 16px ${FONT.mono}`, BEIGE, 'right', 'middle');

        const zoomP = seg(t, offCue + 0.1, uploadCue + 0.35);
        ssZoomFrame(c, ghHead, { x: 48, y: 80, w: 984, h: 368 }, {
          fullCrop: { x: 20, y: 290, w: 2380, h: 620 },
          zoomCrop: { x: 20, y: 340, w: 1820, h: 390 },
          progress: zoomP,
          source: 'OPENAI/CODEX · ISSUE #71902',
          date: 'LINUX + MACOS · v26.1218',
          highlights: [
            { x: 45, y: 404, w: 1680, h: 84, tone: 'vermilion', mode: 'tint', alpha: 0.22, p: seg(t, 0.4, 0.85) },
            { x: 45, y: 488, w: 1120, h: 72, tone: 'beige', mode: 'tint', alpha: 0.34, p: seg(t, secretCue - 0.18, secretCue + 0.25) },
          ],
        });

        evidenceStamp(c, { x: 1010, y: 428 }, {
          label: 'OPT-OUT BYPASSED',
          tone: 'disputed',
          anchor: 'right',
          vAnchor: 'bottom',
          angle: -3,
          size: 22,
          h: 46,
          progress: seg(t, uploadCue - 0.12, uploadCue + 0.28),
        });
      },
    },

    // S02_github_proof (4.65 -> 14.18) | WHITE | dualSourceSwap Mooth -> GitHub #71902 POST table + redactReveal
    {
      id: 'S02_github_proof',
      at: 4.65,
      end: 14.18,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.045, 1.0),
      draw(c, t) {
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 4.65, 4.86),
          () => fill(c, 0, 0, 1080, 608, DARK),
          () => {
            fill(c, 0, 0, 1080, 608, WHITE);
            sourceTag(c, { text: 'PRIMARY RECEIPTS · MOOTH + GITHUB #71902', x: 48, y: 24, h: 36, maxW: 620, tone: 'bw', size: 16 });
            fitText(c, 'DEC 31, 2026', 1032, 42, 220, `700 16px ${FONT.mono}`, PAL.border, 'right', 'middle');

            const swapP = seg(t, ghCue - 0.15, ghCue + 0.55);
            dualSourceSwap(c, { x: 48, y: 74, w: 984, h: 320 }, swapP,
              (ctx, r, k) => {
                ssZoomFrame(ctx, moothHead, r, {
                  fullCrop: moothHead.crop,
                  zoomCrop: { x: 520, y: 310, w: 1220, h: 410 },
                  progress: k > 0.3 ? 0 : seg(t, moothCue - 0.2, moothCue + 0.35),
                  source: k > 0.6 ? 'MOOTH.AI' : 'MOOTH.AI · DEC 31',
                  date: k > 0.6 ? '' : 'CLARK HOLTON',
                  ticks: false,
                  borderColor: PAL.evidenceInk,
                  borderW: 2,
                });
              },
              (ctx, r) => {
                ssZoomFrame(ctx, ghBody, r, {
                  fullCrop: { x: 40, y: 130, w: 1840, h: 960 },
                  zoomCrop: { x: 40, y: 160, w: 1790, h: 520 },
                  progress: seg(t, uncomCue - 0.1, eventCue + 0.4),
                  source: 'GITHUB #71902 · LIVE POST TABLE',
                  date: 'HTTP 200',
                  borderColor: PAL.evidenceInk,
                  borderW: 2,
                  highlights: [
                    { x: 282, y: 302, w: 288, h: 34, tone: 'vermilion', mode: 'tint', alpha: 0.26, p: seg(t, eventCue - 0.18, eventCue + 0.25) },
                    { x: 740, y: 296, w: 126, h: 40, tone: 'cobalt', mode: 'box', p: seg(t, eventCue + 0.25, eventCue + 0.65) },
                    { x: 1078, y: 578, w: 136, h: 42, tone: 'beige', mode: 'underline', p: seg(t, uncomCue - 0.15, uncomCue + 0.22) },
                  ],
                });
              },
              { gap: 14, anchorW: 230 },
            );

            // Redaction bar lifts to expose exact hidden event name
            const rBox = { x: 48, y: 412, w: 984, h: 64 };
            fill(c, rBox.x, rBox.y, rBox.w, rBox.h, PAL.tint);
            c.strokeStyle = PAL.evidenceInk;
            c.lineWidth = 2;
            c.strokeRect(rBox.x + 1, rBox.y + 1, rBox.w - 2, rBox.h - 2);
            fitText(c, 'EVENT:', rBox.x + 20, rBox.y + 33, 120, `700 18px ${FONT.mono}`, PAL.border, 'left', 'middle');
            redactReveal(c, { x: rBox.x + 128, y: rBox.y + 10, w: rBox.w - 148, h: 44 },
              seg(t, eventCue - 0.22, eventCue + 0.35),
              {
                text: 'codex_turn_diff_event  →  HTTP 200',
                barColor: DARK,
                color: VERM,
                padX: 10,
                font: `700 26px ${FONT.mono}`,
              },
            );
          },
          1,
        );
      },
    },

    // S03_payload (14.18 -> 20.18) | BEIGE | Real Mooth 1 MiB + rollLockCounter + flush docAuditStrip
    {
      id: 'S03_payload',
      at: 14.18,
      end: 20.18,
      bg: BEIGE,
      captionStyle: 'paper',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 14.18, 14.32), { bg: BEIGE, tickColor: DARK, inset: 20 });
        sourceTag(c, { text: 'MOOTH.AI · LIVE INTERCEPTION', x: 48, y: 24, h: 36, maxW: 520, tone: 'bw', size: 16 });

        // Top-left zoomed Mooth proof (1 MiB + .env.local)
        ssZoomFrame(c, mooth1Mib, { x: 48, y: 74, w: 672, h: 314 }, {
          fullCrop: { x: 560, y: 180, w: 1460, h: 1060 },
          zoomCrop: { x: 560, y: 250, w: 1420, h: 920 },
          progress: seg(t, hiCue - 0.1, mbCue + 0.3),
          source: 'MOOTH.AI · MACOS v26.1218',
          date: '1,048,576 BYTES',
          borderColor: DARK,
          borderW: 2,
          ticks: false,
          highlights: [
            { x: 850, y: 358, w: 274, h: 46, tone: 'vermilion', mode: 'tint', alpha: 0.25, p: seg(t, mbCue - 0.2, mbCue + 0.22) },
            { x: 608, y: 1098, w: 170, h: 38, tone: 'vermilion', mode: 'box', p: seg(t, envCue - 0.22, envCue + 0.22) },
          ],
        });

        // Right numeric roll-and-lock readout
        fill(c, 740, 74, 292, 314, DARK);
        fitText(c, 'PAYLOAD / TURN', 764, 114, 244, `700 15px ${FONT.mono}`, BEIGE);
        rollLockCounter(c, { x: 764, y: 214, w: 244 }, seg(t, mbCue - 0.3, mbCue + 0.35), {
          from: 0.0,
          to: 1.0,
          decimals: 1,
          suffix: ' MiB',
          size: 62,
          color: WHITE,
          ruleColor: VERM,
          ruleH: 5,
          ruleGap: 14,
        });
        fitText(c, 'UP TO 256 FILES', 764, 266, 244, `700 15px ${FONT.mono}`, PAL.inkSoft);
        fitText(c, 'TRIGGER:', 764, 318, 120, `700 14px ${FONT.mono}`, PAL.mid);
        clippedSlabReveal(c, { x: 764, y: 330, w: 162, h: 36 }, seg(t, hiCue - 0.14, hiCue + 0.22), {
          text: 'TYPING "hi"',
          fill: BEIGE,
          color: DARK,
          borderColor: WHITE,
          borderW: 2,
          font: `800 17px ${FONT.mono}`,
          align: 'center',
        });

        // Flush docAuditStrip directly below evidence plate
        docAuditStrip(c, { x: 48, y: 388, w: 984, h: 72 }, {
          source: 'GIT REPO',
          query: '.env.local',
          hits: 0,
          hitLabel: 'EXPOSED',
          pages: 'IGNORED: NO · UNTRACKED',
          progress: seg(t, envCue - 0.25, envCue + 0.22),
        });
      },
    },

    // S04_june_rail (20.18 -> 23.02) | DARK | OPEN KINETIC TYPE (captionOwner: 'motion') + versionRail
    {
      id: 'S04_june_rail',
      at: 20.18,
      end: 23.02,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.045, 1.0),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 20.18, 20.32), { bg: DARK, tickColor: VERM, inset: 24 });
        fitText(c, 'NOT CAUGHT OVERNIGHT.', 540, 166, 940, `900 72px ${FONT.display}`, WHITE, 'center', 'middle');

        const railP = seg(t, overnightCue + 0.15, juneCue + 0.28);
        versionRail(c, { x: 72, y: 248, w: 936, h: 168 }, {
          title: 'SILENT EXPOSURE WINDOW',
          status: '6 MONTHS LIVE',
          statusTone: 'vermilion',
          dark: true,
          range: { start: 0.12, end: 0.88, tone: 'vermilion', height: 10 },
          progress: railP,
          nodes: [
            { pos: 0.12, label: 'JUN 2026 · SHIPPED', tone: 'beige' },
            { pos: 0.88, label: 'DEC 31, 2026 · CAUGHT', tone: 'vermilion' },
          ],
        });

        clippedSlabReveal(c, { x: 300, y: 452, w: 480, h: 52 }, seg(t, juneCue - 0.18, juneCue + 0.18), {
          text: 'SHIPPED BACK IN JUNE 2026',
          fill: VERM,
          color: WHITE,
          borderColor: WHITE,
          borderW: 2,
          font: `800 22px ${FONT.mono}`,
          align: 'center',
        });
      },
    },

    // S05_tibo_quote (23.02 -> 31.60) | WHITE | pressQuoteCard + OpenAI claims + UNVERIFIED stamp
    {
      id: 'S05_tibo_quote',
      at: 23.02,
      end: 31.60,
      bg: WHITE,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.05),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 23.02, 23.16), { bg: WHITE, tickColor: DARK, inset: 20 });
        sourceTag(c, { text: 'OPENAI RESPONSE · X STATEMENT', x: 48, y: 28, h: 36, maxW: 520, tone: 'bw', size: 16 });
        fitText(c, 'DEC 31, 2026', 1032, 46, 220, `700 16px ${FONT.mono}`, PAL.border, 'right', 'middle');

        pressQuoteCard(c, { x: 48, y: 88, w: 636 }, {
          surface: 'dark',
          tone: 'vermilion',
          meta: 'THIBAULT SOTTIAUX · @THSOTTIAUX · CODEX LEAD',
          quote: 'This was a pretty unfortunate mistake — a separate code path missed the opt-out check.',
          highlight: 'a pretty unfortunate mistake',
          highlightTone: 'vermilion',
          size: 31,
          h: 290,
          progress: seg(t, tiboCue - 0.15, mistCue + 0.35),
        });

        // Right column: 3 clipped slabs of OpenAI's stated claims
        const items = [
          { t0: sepCue - 0.1, label: 'SEPARATE CODE PATH', fill: BEIGE, fg: DARK, bdr: DARK },
          { t0: dropCue - 0.1, label: 'SERVERS DROP EVENTS', fill: COBALT, fg: WHITE, bdr: DARK },
          { t0: trainCue - 0.1, label: '0 TRAINING USE CLAIMED', fill: DARK, fg: WHITE, bdr: DARK },
        ];
        items.forEach((it, idx) => {
          const sy = 104 + idx * 84;
          fill(c, 708, sy, 324, 62, PAL.tint);
          clippedSlabReveal(c, { x: 708, y: sy, w: 324, h: 62 }, seg(t, it.t0, it.t0 + 0.32), {
            text: it.label,
            fill: it.fill,
            color: it.fg,
            borderColor: it.bdr,
            borderW: 2,
            font: `800 18px ${FONT.mono}`,
            align: 'center',
          });
        });

        // Clear editorial separation: client logs prove egress; server claims are self-reported
        evidenceStamp(c, { x: 48, y: 404 }, {
          label: 'SERVER CLAIMS: SELF-REPORTED',
          tone: 'unverified',
          anchor: 'left',
          size: 16,
          h: 38,
          progress: seg(t, trainCue - 0.15, trainCue + 0.28),
        });
      },
    },

    // S06_safe_scope (31.60 -> 34.55) | BEIGE | Real Mooth safe-scope table + SAFE stamp
    {
      id: 'S06_safe_scope',
      at: 31.60,
      end: 34.55,
      bg: BEIGE,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      captionOwner: 'ordinary',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 31.60, 31.74), { bg: BEIGE, tickColor: COBALT, inset: 20 });
        sourceTag(c, { text: 'UNAFFECTED MODES · MOOTH TABLE', x: 48, y: 26, h: 36, maxW: 540, tone: 'cobalt', size: 16 });

        ssZoomFrame(c, moothSafe, { x: 48, y: 80, w: 984, h: 330 }, {
          fullCrop: { x: 560, y: 130, w: 1450, h: 560 },
          zoomCrop: { x: 560, y: 280, w: 1380, h: 195 },
          progress: seg(t, cliCue + 0.05, zdrCue + 0.28),
          source: 'MOOTH.AI · SCOPE VERIFICATION',
          date: 'CLI / API / ZDR',
          borderColor: DARK,
          borderW: 2,
          highlights: [
            { x: 1044, y: 325, w: 72, h: 42, tone: 'cobalt', mode: 'tint', alpha: 0.24, p: seg(t, zdrCue - 0.15, zdrCue + 0.15) },
            { x: 1785, y: 325, w: 62, h: 42, tone: 'cobalt', mode: 'tint', alpha: 0.24, p: seg(t, cliCue - 0.08, cliCue + 0.22) },
            { x: 1016, y: 374, w: 62, h: 42, tone: 'cobalt', mode: 'tint', alpha: 0.24, p: seg(t, cliCue + 0.12, cliCue + 0.42) },
          ],
        });

        docAuditStrip(c, { x: 48, y: 410, w: 984, h: 64 }, {
          source: 'SAFE',
          query: 'CLI · API · Enterprise ZDR',
          hits: 3,
          hitLabel: 'UNTOUCHED',
          pages: 'DESKTOP APP AFFECTED',
          progress: seg(t, safeCue - 0.28, safeCue + 0.15),
        });
      },
    },

    // S07_privacy_question (34.55 -> 39.65) | DARK | OPEN KINETIC TYPE + strikeSlash
    {
      id: 'S07_privacy_question',
      at: 34.55,
      end: 39.65,
      bg: DARK,
      captionOwner: 'motion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 34.55, 34.69), { bg: DARK, tickColor: BEIGE, inset: 24 });
        fitText(c, '6 MONTHS. ONE SILENT TOGGLE.', 540, 134, 900, `700 22px ${FONT.mono}`, BEIGE, 'center', 'middle');

        strikeSlash(c, seg(t, failCue - 0.1, sixCue + 0.35), {
          x: 112,
          y: 184,
          w: 856,
          h: 92,
          text: 'OPT-OUT  =  PRIVACY',
          font: `900 76px ${FONT.display}`,
          color: WHITE,
          dimColor: PAL.mid,
          slashColor: VERM,
          lw: 8,
          align: 'center',
        });

        // Subtle horizontal divider sweeps on "what is"
        const ruleP = SNAP_EASE(seg(t, privCue - 0.4, privCue));
        fill(c, 120, 316, 840 * ruleP, 3, BEIGE);

        if (t >= privCue - 0.35) {
          clippedSlabReveal(c, { x: 100, y: 356, w: 880, h: 116 }, seg(t, privCue - 0.25, worthCue + 0.15), {
            text: 'WHAT IS “PRIVACY” WORTH?',
            fill: VERM,
            color: WHITE,
            borderColor: WHITE,
            borderW: 3,
            font: `900 58px ${FONT.display}`,
            align: 'center',
          });
        }
      },
    },

    // S08_closer (39.65 -> 41.76) | BEIGE | Actionable closer slab (zero pre-slam ghosting)
    {
      id: 'S08_closer',
      at: 39.65,
      end: 41.76,
      bg: BEIGE,
      captionOwner: 'motion',
      cam: move(1.0, 1.05),
      draw(c, t) {
        polarityCut(c, { x: 0, y: 0, w: 1080, h: 608 }, seg(t, 39.65, 39.79), { bg: BEIGE, tickColor: DARK, inset: 22 });
        fitText(c, 'USED DESKTOP IN A GIT REPO?', 540, 152, 900, `700 24px ${FONT.mono}`, DARK, 'center', 'middle');

        clippedSlabReveal(c, { x: 72, y: 204, w: 936, h: 158 }, seg(t, rotCue - 0.18, endEnvCue + 0.22), {
          text: 'ROTATE .ENV KEYS TODAY',
          fill: DARK,
          color: WHITE,
          borderColor: VERM,
          borderW: 4,
          font: `900 64px ${FONT.display}`,
          align: 'center',
        });

        fitText(c, 'CLEAR  ~/.codex/turn-diff-snapshots/  ·  USE CLI OR API MODE', 540, 424, 920, `700 18px ${FONT.mono}`, DARK, 'center', 'middle');
        fitText(c, 'SOURCES: OPENAI/CODEX #71902  ·  MOOTH.AI  ·  @THSOTTIAUX (DEC 31, 2026)', 540, 520, 940, `700 15px ${FONT.mono}`, PAL.border, 'center', 'middle');
      },
    },
  ];

  // Un-ducked Type-2 SFX (serious newsroom — ZERO comedy SFX)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: uploadCue - 0.08, type: 'slam_stamp', gain: 0.82 },
    { t: 4.65, type: 'wipe_clean', gain: 0.72 },
    { t: ghCue - 0.06, type: 'shutter_snap', gain: 0.70 },
    { t: eventCue - 0.10, type: 'scan_sweep', gain: 0.68 },
    { t: 14.18, type: 'wipe_clean', gain: 0.72 },
    { t: hiCue - 0.06, type: 'cursor_click', gain: 0.62 },
    { t: mbCue - 0.08, type: 'data_ping', gain: 0.74 },
    { t: envCue - 0.08, type: 'slam_stamp', gain: 0.78 },
    { t: 20.18, type: 'sub_drop', gain: 0.82 },
    { t: juneCue - 0.08, type: 'terminal_lock', gain: 0.76 },
    { t: 23.02, type: 'wipe_clean', gain: 0.72 },
    { t: mistCue - 0.08, type: 'hit_verdict', gain: 0.74 },
    { t: sepCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: dropCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: trainCue - 0.06, type: 'switch_toggle', gain: 0.62 },
    { t: 31.60, type: 'wipe_clean', gain: 0.72 },
    { t: safeCue - 0.08, type: 'terminal_lock', gain: 0.70 },
    { t: 34.55, type: 'sub_drop', gain: 0.80 },
    { t: failCue - 0.04, type: 'strike_slash', gain: 0.84 },
    { t: privCue - 0.08, type: 'hit_verdict', gain: 0.80 },
    { t: 39.65, type: 'sub_drop', gain: 0.78 },
    { t: rotCue - 0.08, type: 'slam_stamp', gain: 0.84 },
  ];

  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_stamp_bypass', at: uploadCue - 0.12, by: uploadCue + 0.30, bounds: [680, Y0 + 382, 330, 46] },
    { id: 's02_redact_event', at: eventCue - 0.22, by: eventCue + 0.38, bounds: [176, Y0 + 422, 836, 44] },
    { id: 's03_1mib_counter', at: mbCue - 0.30, by: mbCue + 0.38, bounds: [764, Y0 + 150, 244, 96] },
    { id: 's04_june_slab', at: juneCue - 0.18, by: juneCue + 0.22, bounds: [300, Y0 + 452, 480, 52] },
    { id: 's05_train_claim', at: trainCue - 0.10, by: trainCue + 0.30, bounds: [708, Y0 + 272, 324, 62] },
    { id: 's06_safe_strip', at: safeCue - 0.28, by: safeCue + 0.22, bounds: [48, Y0 + 410, 984, 64] },
    { id: 's07_privacy_slash', at: failCue - 0.10, by: sixCue + 0.35, bounds: [112, Y0 + 184, 856, 92] },
    { id: 's08_rotate_slab', at: rotCue - 0.18, by: endEnvCue + 0.24, bounds: [72, Y0 + 204, 936, 158] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return { shots: wrappedScenes, cues, qualityCues };
}, { screenshots: true });
