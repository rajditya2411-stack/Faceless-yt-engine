import { bootEngine } from '../core/engine.js';
import { withCamera } from '../core/camera.js';
import { L, Wd } from '../core/timing.js';
import { PAL, FONT, rr, line, circle, poly, setPalette } from '../core/draw.js';
import {
  swissCanvas,
  drawTechnicalDepth,
  editorialCard,
  progressBar,
  bezierConnector,
  sharedAxisCut,
  evidenceShutter,
} from '../core/motion_graphics.js';
import { cueReveal } from '../../shared/evidence.js';

const BLUE = '#2563EB';
const TEAL = '#0F766E';
const ROSE = '#BE123C';
const AMBER = '#D97706';
const STAGE_BOUNDS = { x: 0, y: 0, w: 1080, h: 1920 };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - (1 - clamp(x)) ** 3;

function txt(c, value, x, y, size = 28, color = PAL.ink, mono = false, align = 'left') {
  c.save();
  c.textAlign = align;
  c.fillStyle = color;
  c.font = `800 ${size}px ${mono ? FONT.mono : FONT.display}`;
  c.fillText(value, x, y);
  c.restore();
}

function box(c, x, y, w, h, r, fill, stroke = null, lw = 1) {
  if (w <= 0 || h <= 0) return;
  rr(c, x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}

function page(c, t, heading, sub, dark = false) {
  setPalette(dark ? 'obsidianEmerald' : 'coolAlabaster');
  swissCanvas(c, t, { step: 78 });
  drawTechnicalDepth(c, t, { gridStep: 78, alpha: dark ? 0.08 : 0.05 });
  txt(c, heading, 96, 425, 48, PAL.ink);
  txt(c, sub, 98, 468, 20, PAL.inkMuted || PAL.ink, true);
}

function pill(c, label, x, y, w, h, fill, border, textColor, size = 18) {
  box(c, x, y, w, h, h / 2, fill, border, 1.5);
  txt(c, label, x + w / 2, y + h / 2 + size * 0.35, size, textColor, true, 'center');
}

function stampBadge(c, label, x, y, color, p) {
  if (p <= 0.02) return;
  const s = 1.3 - 0.3 * ease(p);
  c.save();
  c.translate(x, y);
  c.rotate(-0.07);
  c.scale(s, s);
  c.globalAlpha = clamp(p * 2.5);
  box(c, -145, -32, 290, 64, 10, PAL.bgCard, color, 3.5);
  txt(c, label, 0, 10, 26, color, true, 'center');
  c.restore();
}

function drawTrain(c, x, y, scale = 1, locked = false, dark = false) {
  const ink = dark ? '#E2E8F0' : PAL.ink;
  const body = dark ? '#1E293B' : '#FFFFFF';
  const cab = locked ? ROSE : BLUE;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  // Track line
  line(c, [[-210, 48], [210, 48]], PAL.border, 4);

  // Train body
  box(c, -180, -38, 350, 74, 14, body, ink, 2.5);
  // Nose bevel
  poly(c, [[150, -38], [195, 10], [195, 36], [150, 36]], cab, ink, 2.5);
  // Windows
  for (let wx = -150; wx <= 90; wx += 58) {
    box(c, wx, -18, 42, 28, 5, dark ? '#0F172A' : '#E2E8F0', ink, 1.5);
  }
  // Pantograph
  line(c, [[-40, -38], [-15, -62], [10, -38]], ink, 2.5);
  line(c, [[-30, -62], [0, -62]], ink, 3);
  // Wheels
  for (const bx of [-120, -50, 60, 130]) {
    circle(c, bx, 42, 11, ink, PAL.bgCard, 2);
  }
  c.restore();
}

bootEngine(() => {
  const cBrick = Wd('brick', 0);
  const cNewag = Wd('newag', 1);
  const cRefused = Wd('refused', 1);
  const cVisiting = Wd('visiting', 1);
  const cDragon = Wd('dragon', 2);
  const cRevEng = Wd('reverse-engineer', 2);
  const cCode = Wd('code', 2);
  const cGps = Wd('gps', 3);
  const cWorkshops = Wd('workshops', 3);
  const cDays = Wd('days', 3);
  const c25k = Wd('25,000', 4);
  const cExpose = Wd('exposé', 4);
  const cLawsuit = Wd('lawsuit', 4);
  const cScandal = Wd('scandal', 5);

  const drawS01 = (c, lt, t) => {
    page(c, lt, 'Self-Bricking Trains', 'NEWAG IMPULS  //  FIRMWARE LOCK', false);
    const pStamp = cueReveal(t, cBrick, 0.35);

    editorialCard(c, 92, 495, 824, 545, 1, {}, (d, w) => {
      txt(d, 'ONBOARD COMPUTER  //  UNIT 04', 36, 52, 20, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);

      drawTrain(d, w * 0.5, 225, 1.15, pStamp > 0.2, false);

      box(d, 36, 350, w - 72, 155, 14, '#EEF2F7', PAL.border, 1.5);
      txt(d, 'DIAGNOSTIC STATUS', 60, 394, 19, PAL.inkMuted, true);
      txt(d, pStamp > 0.2 ? 'SYSTEM DISABLED' : 'FIRMWARE ACTIVE', 60, 456, 38, pStamp > 0.2 ? ROSE : BLUE);
      stampBadge(d, 'BRICKED', w - 195, 428, ROSE, pStamp);
    });

    box(c, 92, 1080, 400, 145, 16, PAL.bgCard, PAL.border, 1.5);
    box(c, 516, 1080, 400, 145, 16, PAL.bgCard, PAL.border, 1.5);
    txt(c, 'MANUFACTURER', 120, 1126, 18, PAL.inkMuted, true);
    txt(c, 'NEWAG (POLAND)', 120, 1178, 28, PAL.ink);
    txt(c, 'LOCK MECHANISM', 544, 1126, 18, PAL.inkMuted, true);
    txt(c, 'HIDDEN CODE', 544, 1178, 28, ROSE);
  };

  const drawS02 = (c, lt, t) => {
    page(c, lt, 'Refused To Restart', 'POLAND REGIONAL RAIL  //  2022', false);
    const pRoute = cueReveal(t, cNewag, 2.5);
    const pRefuse = cueReveal(t, cRefused, 0.45);
    const pShop = cueReveal(t, cVisiting, 0.5);

    editorialCard(c, 92, 495, 824, 240, 1, {}, (d, w) => {
      txt(d, 'NODE 01 // BEFORE REPAIR', 36, 48, 19, TEAL, true);
      txt(d, 'Newag Regional Train', 36, 100, 36, PAL.ink);
      drawTrain(d, w * 0.72, 155, 0.65, false, false);
      pill(d, 'OPERATIONAL', 36, 160, 185, 42, '#CCFBF1', TEAL, TEAL, 17);
    });

    bezierConnector(c, { x: 504, y: 735 }, { x: 504, y: 845 }, pRoute, {
      color: pRefuse > 0.2 ? ROSE : BLUE,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 92, 845, 824, 370, 1, {}, (d, w) => {
      txt(d, 'NODE 02 // AFTER INDEPENDENT SHOP', 36, 48, 19, pRefuse > 0.2 ? ROSE : PAL.inkMuted, true);
      txt(d, pShop > 0.2 ? 'Independent Repair Shop' : 'Routing to Workshop...', 36, 102, 34, PAL.ink);
      line(d, [[36, 130], [w - 36, 130]], PAL.border, 1.5);
      box(d, 36, 165, w - 72, 160, 14, pRefuse > 0.2 ? '#FEF2F2' : '#F8FAFC', pRefuse > 0.2 ? ROSE : PAL.border, 2);
      txt(d, 'RESTART ATTEMPT', 60, 212, 19, PAL.inkMuted, true);
      txt(d, pRefuse > 0.2 ? 'ERROR: REFUSED TO START' : 'DIAGNOSTIC PENDING', 60, 274, 34, pRefuse > 0.2 ? ROSE : PAL.ink);
    });
  };

  const drawS03 = (c, lt, t) => {
    page(c, lt, 'Dragon Sector Hired', 'REVERSE-ENGINEERING ONBOARD CODE', true);
    const pLink = cueReveal(t, cDragon, 0.8);
    const pCode = cueReveal(t, cRevEng, 1.0);
    const pReveal = cueReveal(t, cCode, 0.5);

    editorialCard(c, 92, 500, 376, 470, 1, {}, (d, w) => {
      txt(d, 'REPAIR TEAM', 28, 46, 18, AMBER, true);
      txt(d, 'Stumped', 28, 96, 36, PAL.ink);
      txt(d, 'Mechanics', 28, 138, 36, PAL.ink);
      line(d, [[28, 165], [w - 28, 165]], PAL.border, 1.5);
      box(d, 28, 200, w - 56, 150, 12, '#1E293B', AMBER, 1.5);
      txt(d, 'HARDWARE: OK', 48, 255, 22, TEAL, true);
      txt(d, 'SOFTWARE: ???', 48, 305, 22, ROSE, true);
      pill(d, 'CALLED HACKERS', 28, 390, w - 56, 44, '#3F1D2B', ROSE, '#FDA4AF', 16);
    });

    bezierConnector(c, { x: 468, y: 735 }, { x: 540, y: 735 }, pLink, {
      color: TEAL,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 540, 500, 376, 470, 1, {}, (d, w) => {
      txt(d, 'SECURITY TEAM', 28, 46, 18, TEAL, true);
      txt(d, 'Dragon', 28, 96, 36, PAL.ink);
      txt(d, 'Sector', 28, 138, 36, PAL.ink);
      line(d, [[28, 165], [w - 28, 165]], PAL.border, 1.5);
      box(d, 28, 200, w - 56, 234, 12, '#0F172A', TEAL, 1.5);
      txt(d, '// FIRMWARE DUMP', 44, 240, 17, TEAL, true);
      if (pCode > 0.2) {
        txt(d, 'if (gps == RIVAL)', 44, 292, 20, '#F8FAFC', true);
      }
      if (pCode > 0.5 || pReveal > 0.2) {
        txt(d, '  brickTrain();', 44, 336, 22, ROSE, true);
        txt(d, '// HIDDEN LOCK!', 44, 392, 18, AMBER, true);
      }
    });

    editorialCard(c, 92, 1010, 824, 185, 1, {}, (d) => {
      txt(d, 'FINDING', 36, 50, 19, PAL.inkMuted, true);
      txt(d, 'DELIBERATE SOFTWARE LOCKOUT FOUND IN ECU', 36, 112, 28, PAL.ink);
    });
  };

  const drawS04 = (c, lt, t) => {
    page(c, lt, 'Hidden GPS Locks', 'GEOFENCE  +  10-DAY TIMER', false);
    const pGps = cueReveal(t, cGps, 0.7);
    const pShop = cueReveal(t, cWorkshops, 0.6);
    const pDays = cueReveal(t, cDays, 0.9);

    // Geofence radar map
    editorialCard(c, 92, 495, 824, 415, 1, {}, (d, w) => {
      txt(d, 'TRIGGER 01 // RIVAL WORKSHOP GEOFENCE', 36, 48, 19, PAL.inkMuted, true);
      line(d, [[36, 72], [w - 36, 72]], PAL.border, 1.5);

      const cx = w * 0.62, cy = 245;
      d.save();
      d.setLineDash([10, 8]);
      circle(d, cx, cy, 125 * pGps, '#FEE2E2', ROSE, 3);
      d.restore();
      txt(d, 'RIVAL SHOP ZONE', cx, cy + 95, 17, ROSE, true, 'center');

      const tx = 190 + 270 * pShop;
      drawTrain(d, tx, cy - 10, 0.6, pShop > 0.5, false);
      if (pShop > 0.5) {
        stampBadge(d, 'GPS LOCKED', 215, 225, ROSE, pShop);
      }
    });

    // 10-day timer bar
    editorialCard(c, 92, 945, 824, 260, 1, {}, (d, w) => {
      txt(d, 'TRIGGER 02 // IDLE STOP TIMER', 36, 48, 19, PAL.inkMuted, true);
      txt(d, `${Math.round(pDays * 10)} / 10 DAYS STOPPED`, w - 36, 48, 22, ROSE, true, 'right');
      progressBar(d, 36, 86, w - 72, 40, pDays, { fill: ROSE });
      txt(d, 'EITHER CONDITION BRICKS THE TRAIN', 36, 195, 26, PAL.ink);
    });
  };

  const drawS05 = (c, lt, t) => {
    page(c, lt, '€25,000 Per Unlock', 'DECEMBER 2023  //  EXPOSÉ & LAWSUIT', true);
    const pFee = cueReveal(t, c25k, 0.7);
    const pExp = cueReveal(t, cExpose, 0.5);
    const pLaw = cueReveal(t, cLawsuit, 0.5);

    editorialCard(c, 92, 495, 824, 250, 1, {}, (d) => {
      txt(d, 'NEWAG UNLOCK INVOICE', 36, 50, 19, AMBER, true);
      const val = Math.round(25000 * (0.2 + 0.8 * pFee));
      txt(d, `€${val.toLocaleString()}`, 36, 138, 68, AMBER);
      txt(d, 'CHARGED PER TRAIN UNLOCK', 36, 200, 24, PAL.inkMuted);
    });

    bezierConnector(c, { x: 504, y: 745 }, { x: 504, y: 835 }, pExp, {
      color: ROSE,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 92, 835, 824, 370, 1, {}, (d, w) => {
      txt(d, 'DECEMBER 2023', 36, 52, 20, TEAL, true);
      txt(d, 'Dragon Sector Exposé', 36, 112, 42, PAL.ink);
      line(d, [[36, 145], [w - 36, 145]], PAL.border, 1.5);
      box(d, 36, 180, w - 72, 140, 14, '#3F1D2B', ROSE, 2);
      txt(d, 'LEGAL FALLOUT', 60, 224, 19, '#FDA4AF', true);
      txt(d, pLaw > 0.2 ? 'MASSIVE LAWSUIT FILED' : 'PUBLIC REPORT RELEASED', 60, 282, 34, '#FFFFFF');
    });
  };

  const drawS06 = (c, lt, t) => {
    page(c, lt, 'Rail Industry Scandal', 'POLAND  //  RIGHT TO REPAIR', false);
    const pScan = cueReveal(t, cScandal, 0.5);

    editorialCard(c, 92, 495, 824, 460, 1, {}, (d, w) => {
      txt(d, 'EXPOSÉ SUMMARY', 36, 50, 20, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);
      const rows = [
        { label: '01  GPS WORKSHOP LOCK', tag: 'EXPOSED', p: 1 },
        { label: '02  10-DAY IDLE TIMER', tag: 'EXPOSED', p: 1 },
        { label: '03  €25,000 UNLOCK FEE', tag: 'LAWSUIT', p: pScan },
      ];
      rows.forEach((r, idx) => {
        const ry = 108 + idx * 112;
        box(d, 36, ry, w - 72, 86, 12, '#F8FAFC', r.p > 0.3 ? ROSE : PAL.border, 1.5);
        txt(d, r.label, 60, ry + 54, 24, PAL.ink);
        if (r.p > 0.2) {
          pill(d, r.tag, w - 205, ry + 21, 145, 44, '#FEE2E2', ROSE, ROSE, 16);
        }
      });
    });

    editorialCard(c, 92, 990, 824, 205, 1, {}, (d) => {
      drawTrain(d, 220, 105, 0.58, true, false);
      txt(d, 'SCANDAL ERUPTED', 440, 88, 19, ROSE, true);
      txt(d, 'CODED TO BRICK ITSELF', 440, 138, 28, PAL.ink);
    });
  };

  const shot = (id, lineIdx, zoom, yTo, drawFn) => ({
    id,
    at: lineIdx ? L(lineIdx) : 0,
    cam: { x: 515, y: 880, zoom: 1, to: { zoom, y: yTo } },
    draw(c, lt, dur, t, cam) {
      withCamera(c, cam, 1, () => drawFn(c, lt, dur, t));
    },
  });

  return {
    sfx: [
      { t: 0.1, type: 'click' },
      { t: cBrick, type: 'thud' },
      { t: cNewag, type: 'whoosh' },
      { t: cRefused, type: 'thud' },
      { t: cDragon, type: 'slide' },
      { t: cRevEng, type: 'click' },
      { t: cGps, type: 'pop' },
      { t: cWorkshops, type: 'thud' },
      { t: c25k, type: 'click' },
      { t: cLawsuit, type: 'boom' },
      { t: cScandal, type: 'thud' },
    ],
    qualityCues: [
      { shot: 'S01', t: cBrick, label: 'BRICKED stamp lands on Newag train', bounds: { x: 92, y: 495, w: 824, h: 545 } },
      { shot: 'S02', t: cRefused, label: 'Connector reaches workshop and triggers REFUSED TO START', bounds: { x: 92, y: 845, w: 824, h: 370 } },
      { shot: 'S03', t: cCode, label: 'Dragon Sector firmware dump reveals brickTrain()', bounds: { x: 540, y: 500, w: 376, h: 470 } },
      { shot: 'S04', t: cWorkshops, label: 'Train enters rival workshop geofence and locks', bounds: { x: 92, y: 495, w: 824, h: 415 } },
      { shot: 'S05', t: cLawsuit, label: 'MASSIVE LAWSUIT FILED after €25,000 unlock exposé', bounds: { x: 92, y: 835, w: 824, h: 370 } },
      { shot: 'S06', t: cScandal, label: 'Exposé summary locks 3-row verdict', bounds: { x: 92, y: 495, w: 824, h: 460 } },
    ],
    shots: [
      shot('S01', 0, 1.04, 890, (c, lt, dur, t) => drawS01(c, lt, t)),
      shot('S02', 1, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.4) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.4, (ctx) => drawS01(ctx, 3.8, t), (ctx) => drawS02(ctx, lt, t), { axis: 'y', direction: -1 });
        } else {
          drawS02(c, lt, t);
        }
      }),
      shot('S03', 2, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS02(ctx, 9.3, t), (ctx) => drawS03(ctx, lt, t), { axis: 'x' });
        } else {
          drawS03(c, lt, t);
        }
      }),
      shot('S04', 3, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS03(ctx, 5.7, t), (ctx) => drawS04(ctx, lt, t), { axis: 'x', direction: 1 });
        } else {
          drawS04(c, lt, t);
        }
      }),
      shot('S05', 4, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS04(ctx, 7.7, t), (ctx) => drawS05(ctx, lt, t), { axis: 'y' });
        } else {
          drawS05(c, lt, t);
        }
      }),
      shot('S06', 5, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS05(ctx, 9.0, t), (ctx) => drawS06(ctx, lt, t), { axis: 'y', direction: 1 });
        } else {
          drawS06(c, lt, t);
        }
      }),
    ],
  };
});
