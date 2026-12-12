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
  radarScan,
  repeatCountMatrix,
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
  txt(c, label, 0, 10, 25, color, true, 'center');
  c.restore();
}

function drawHandcart(c, x, y, scale = 1, phoneFill = 1, t = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  // Stacked glowing phones inside cart
  const count = Math.round(6 * clamp(phoneFill));
  for (let i = 0; i < count; i++) {
    const px = -46 + (i % 3) * 32;
    const py = -52 - Math.floor(i / 3) * 20;
    box(c, px, py, 26, 42, 4, '#0F172A', PAL.ink, 2);
    box(c, px + 4, py + 5, 18, 28, 2, TEAL + '88');
  }

  // Red handcart tub
  poly(c, [[-75, -34], [75, -34], [58, 22], [-58, 22]], ROSE, PAL.ink, 2.5);
  // Pull handle
  line(c, [[75, -24], [122, -56], [136, -56]], PAL.ink, 4);
  // Wheels
  circle(c, -38, 32, 16, '#1E293B', PAL.ink, 2.5);
  circle(c, 38, 32, 16, '#1E293B', PAL.ink, 2.5);
  circle(c, -38, 32, 5, '#FFFFFF');
  circle(c, 38, 32, 5, '#FFFFFF');

  // Subtle GPS ping rings above cart
  const r = 18 + ((t * 36) % 34);
  const alpha = 1 - ((t * 36) % 34) / 34;
  c.save();
  c.globalAlpha = alpha * 0.7;
  circle(c, 0, -90, r, null, BLUE, 2.5);
  c.restore();

  c.restore();
}

function drawCar(c, x, y, angle = 0, color = BLUE) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  box(c, -22, -12, 44, 24, 6, color, PAL.ink, 2);
  box(c, -10, -8, 18, 16, 3, '#E2E8F0');
  c.restore();
}

bootEngine(() => {
  const c99_0 = Wd('99', 0);
  const cFake = Wd('faked', 0);
  const cSimon = Wd('simon', 1);
  const c99_1 = Wd('99', 1);
  const cMaps = Wd('maps', 1);
  const cCart = Wd('handcart', 2);
  const cWalked = Wd('walked', 2);
  const cCluster = Wd('cluster', 3);
  const cGridlock = Wd('gridlock', 3);
  const cRed = Wd('red', 3);
  const cRerouted = Wd('rerouted', 4);
  const cGoogle4 = Wd("google's", 4);
  const cDetoured = Wd('detoured', 5);

  const drawS01 = (c, lt, t) => {
    page(c, lt, '99-Phone Traffic Jam', 'BERLIN  //  SIMON WECKERT', false);
    const pMat = cueReveal(t, 0.2, 2.4);
    const pStamp = cueReveal(t, c99_0, 0.35);

    repeatCountMatrix(c, { x: 92, y: 495, w: 824, h: 420 }, {
      progress: pMat,
      total: 99,
      cols: 11,
      rows: 9,
      title: 'ACTIVE SMARTPHONE CLUSTER',
      value: `${Math.round(99 * pMat)} / 99 PHONES`,
      highlight: 9,
    });

    editorialCard(c, 92, 945, 824, 260, 1, {}, (d, w) => {
      txt(d, 'GOOGLE MAPS STATUS', 36, 48, 19, PAL.inkMuted, true);
      txt(d, pMat > 0.5 ? 'GRIDLOCK DETECTED' : 'TRAFFIC NORMAL', 36, 114, 40, pMat > 0.5 ? ROSE : TEAL);
      txt(d, '0 ACTUAL CARS ON STREET', 36, 178, 24, PAL.inkMuted);
      stampBadge(d, 'FAKED', w - 185, 130, ROSE, pStamp);
    });
  };

  const drawS02 = (c, lt, t) => {
    page(c, lt, '99 Secondhand Phones', 'FEBRUARY 2020  //  GOOGLE MAPS OPEN', false);
    const pCount = cueReveal(t, cSimon, 1.8);
    const pMaps = cueReveal(t, cMaps, 0.7);
    const pLink = cueReveal(t, c99_1, 0.9);

    editorialCard(c, 92, 495, 380, 480, 1, {}, (d, w) => {
      txt(d, 'DEVICE POOL', 28, 46, 18, BLUE, true);
      txt(d, `${Math.round(99 * pCount)}`, 28, 135, 84, BLUE);
      txt(d, 'SMARTPHONES', 28, 185, 22, PAL.inkMuted, true);
      line(d, [[28, 215], [w - 28, 215]], PAL.border, 1.5);
      txt(d, 'SIMON WECKERT', 28, 270, 26, PAL.ink);
      pill(d, 'MAPS ACTIVE', 28, 370, w - 56, 48, '#CCFBF1', TEAL, TEAL, 17);
    });

    bezierConnector(c, { x: 472, y: 735 }, { x: 540, y: 735 }, pLink, {
      color: TEAL,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 540, 495, 376, 480, 1, {}, (d, w) => {
      txt(d, 'GPS RADAR', 28, 46, 18, TEAL, true);
      radarScan(d, w * 0.5, 250, 128, t, { color: pMaps > 0.2 ? TEAL : BLUE });
      txt(d, pMaps > 0.2 ? '99 PINS LIVE' : 'BOOTING...', w * 0.5, 430, 24, PAL.ink, true, 'center');
    });

    editorialCard(c, 92, 1005, 824, 175, 1, {}, (d) => {
      txt(d, 'EXPERIMENT SETUP', 36, 48, 19, PAL.inkMuted, true);
      txt(d, 'EVERY SCREEN RUNNING LIVE NAVIGATION', 36, 108, 28, PAL.ink);
    });
  };

  const drawS03 = (c, lt, t) => {
    page(c, lt, 'Small Red Handcart', 'WALKING DOWN EMPTY BERLIN STREETS', true);
    const pWalk = cueReveal(t, cCart, 3.2);
    const pEmpty = cueReveal(t, cWalked, 1.0);

    editorialCard(c, 92, 495, 824, 480, 1, {}, (d, w) => {
      txt(d, 'BERLIN STREET  //  LIVE WALK', 36, 48, 19, TEAL, true);
      line(d, [[36, 72], [w - 36, 72]], PAL.border, 1.5);

      // Empty asphalt road
      box(d, 36, 260, w - 72, 145, 12, '#0F172A', PAL.border, 1.5);
      d.save();
      d.setLineDash([24, 18]);
      line(d, [[56, 332], [w - 56, 332]], '#475569', 4);
      d.restore();

      // Rolling red handcart
      const cx = 145 + (w - 310) * ease(pWalk);
      drawHandcart(d, cx, 290, 0.85, 1, t);

      if (pEmpty > 0.2) {
        pill(d, 'SPEED: 2.1 KM/H', 36, 110, 220, 40, '#1E293B', AMBER, AMBER, 16);
      }
    });

    editorialCard(c, 92, 1005, 824, 185, 1, {}, (d) => {
      txt(d, 'STREET TRAFFIC', 36, 48, 19, PAL.inkMuted, true);
      txt(d, '0 VEHICLES  //  99 CRAWLING PHONES', 36, 112, 30, '#F8FAFC');
    });
  };

  const drawS04 = (c, lt, t) => {
    page(c, lt, 'Green Turned Dark Red', 'GOOGLE SERVERS MISTOOK THE CLUSTER', false);
    const pCluster = cueReveal(t, cCluster, 1.0);
    const pRed = cueReveal(t, cRed, 0.8);

    // Server ingestion card
    editorialCard(c, 92, 495, 824, 215, 1, {}, (d, w) => {
      txt(d, 'SERVER INGESTION  //  CLUSTER DENSITY', 36, 46, 19, PAL.inkMuted, true);
      txt(d, pRed > 0.3 ? 'GRIDLOCK' : 'ANALYZING', w - 36, 46, 20, pRed > 0.3 ? ROSE : BLUE, true, 'right');
      progressBar(d, 36, 82, w - 72, 38, clamp(pCluster * 0.6 + pRed * 0.4), {
        fill: pRed > 0.3 ? ROSE : TEAL,
      });
      txt(d, '99 DEVICES MOVING AT 2 KM/H = TRAFFIC JAM', 36, 170, 23, PAL.ink);
    });

    bezierConnector(c, { x: 504, y: 710 }, { x: 504, y: 790 }, pCluster, {
      color: pRed > 0.2 ? ROSE : TEAL,
      width: 5,
      arrow: true,
    });

    // Arterial road color morph card
    editorialCard(c, 92, 790, 824, 405, 1, {}, (d, w) => {
      txt(d, 'MAP ARTERY COLOR STATE', 36, 48, 19, PAL.inkMuted, true);
      line(d, [[36, 72], [w - 36, 72]], PAL.border, 1.5);

      // Green road morphing to dark red
      const roadY = 215;
      line(d, [[60, roadY], [w - 60, roadY]], TEAL, 28);
      if (pRed > 0.02) {
        line(d, [[60, roadY], [60 + (w - 120) * ease(pRed), roadY]], ROSE, 28);
      }
      txt(d, 'CLEAR (GREEN)', 60, 155, 20, TEAL, true);
      txt(d, 'GRIDLOCK (DARK RED)', w - 60, 155, 20, ROSE, true, 'right');

      pill(
        d,
        pRed > 0.4 ? 'STATUS: DARK RED JAM' : 'STATUS: CLEAR GREEN',
        36,
        305,
        w - 72,
        54,
        pRed > 0.4 ? '#FEE2E2' : '#CCFBF1',
        pRed > 0.4 ? ROSE : TEAL,
        pRed > 0.4 ? ROSE : TEAL,
        20
      );
    });
  };

  const drawS05 = (c, lt, t) => {
    page(c, lt, 'Real Drivers Rerouted', 'EMPTY BRIDGE OUTSIDE GOOGLE BERLIN HQ', true);
    const pReroute = cueReveal(t, cRerouted, 2.2);
    const pHq = cueReveal(t, cGoogle4, 0.5);

    editorialCard(c, 92, 495, 824, 520, 1, {}, (d, w) => {
      txt(d, 'LIVE DETOUR ROUTING  //  BERLIN', 36, 48, 19, TEAL, true);
      line(d, [[36, 72], [w - 36, 72]], PAL.border, 1.5);

      // Fake dark-red bridge (center-left to right)
      line(d, [[80, 260], [w - 80, 260]], ROSE, 20);
      txt(d, 'EMPTY BRIDGE (MARKED DARK RED)', w * 0.5, 230, 18, ROSE, true, 'center');

      // Detour bezier route curving below
      d.save();
      d.setLineDash([12, 10]);
      d.beginPath();
      d.moveTo(130, 260);
      d.quadraticCurveTo(w * 0.5, 455, w - 110, 360);
      d.strokeStyle = TEAL;
      d.lineWidth = 5;
      d.stroke();
      d.restore();
      txt(d, 'AUTO-REROUTE DETOUR', w * 0.5, 440, 18, TEAL, true, 'center');

      // Animated cars taking the detour
      for (let i = 0; i < 3; i++) {
        const u = clamp(pReroute * 1.1 - i * 0.22);
        if (u > 0.02) {
          const x0 = 130, y0 = 260, cx = w * 0.5, cy = 455, x1 = w - 110, y1 = 360;
          const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
          const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
          drawCar(d, px, py, 0.15, i === 0 ? AMBER : BLUE);
        }
      }

      if (pHq > 0.2) {
        pill(d, 'GOOGLE BERLIN HQ', w - 290, 110, 250, 44, '#1E293B', AMBER, AMBER, 16);
      }
    });

    editorialCard(c, 92, 1045, 824, 155, 1, {}, (d) => {
      txt(d, 'REAL-WORLD IMPACT', 36, 48, 19, PAL.inkMuted, true);
      txt(d, 'DRIVERS AVOIDED COMPLETELY EMPTY STREETS', 36, 106, 27, '#F8FAFC');
    });
  };

  const drawS06 = (c, lt, t) => {
    page(c, lt, 'Citywide Detour Illusion', '99 PHONES  //  ZERO CARS', false);
    const pDet = cueReveal(t, cDetoured, 0.5);

    editorialCard(c, 92, 495, 824, 455, 1, {}, (d, w) => {
      txt(d, 'ILLUSION VERIFICATION', 36, 50, 19, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);
      const rows = [
        { label: '01  99 PHONES IN HANDCART', tag: 'ACTIVE', p: 1 },
        { label: '02  EMPTY BERLIN BRIDGE', tag: '0 CARS', p: 1 },
        { label: '03  COMMUTERS DETOURED', tag: 'FOOLED', p: pDet },
      ];
      rows.forEach((r, idx) => {
        const ry = 108 + idx * 110;
        box(d, 36, ry, w - 72, 86, 12, '#F8FAFC', r.p > 0.3 ? ROSE : PAL.border, 1.5);
        txt(d, r.label, 60, ry + 54, 24, PAL.ink);
        if (r.p > 0.2) {
          pill(d, r.tag, w - 200, ry + 21, 140, 44, '#FEE2E2', ROSE, ROSE, 16);
        }
      });
    });

    editorialCard(c, 92, 985, 824, 205, 1, {}, (d) => {
      drawHandcart(d, 210, 120, 0.7, 1, t);
      txt(d, 'LOOPING BACK', 400, 88, 19, TEAL, true);
      txt(d, 'WHY THEY DETOURED WHEN...', 400, 138, 28, PAL.ink);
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
      { t: cFake, type: 'pop' },
      { t: c99_0, type: 'thud' },
      { t: cSimon, type: 'click' },
      { t: cMaps, type: 'pop' },
      { t: cCart, type: 'whoosh' },
      { t: cCluster, type: 'click' },
      { t: cRed, type: 'thud' },
      { t: cRerouted, type: 'slide' },
      { t: cDetoured, type: 'pop' },
    ],
    qualityCues: [
      { shot: 'S01', t: c99_0, label: '99-phone matrix hits 99 and stamps FAKED', bounds: { x: 92, y: 495, w: 824, h: 420 } },
      { shot: 'S02', t: cMaps, label: '99 smartphones link to live GPS radar', bounds: { x: 540, y: 495, w: 376, h: 480 } },
      { shot: 'S03', t: cCart, label: 'Red handcart rolls down empty Berlin street', bounds: { x: 92, y: 495, w: 824, h: 480 } },
      { shot: 'S04', t: cRed, label: 'Road artery morphs from clear green to dark red gridlock', bounds: { x: 92, y: 790, w: 824, h: 405 } },
      { shot: 'S05', t: cRerouted, label: 'Cars divert around empty bridge outside Google Berlin HQ', bounds: { x: 92, y: 495, w: 824, h: 520 } },
      { shot: 'S06', t: cDetoured, label: 'Illusion summary locks 3-row verdict', bounds: { x: 92, y: 495, w: 824, h: 455 } },
    ],
    shots: [
      shot('S01', 0, 1.04, 890, (c, lt, dur, t) => drawS01(c, lt, t)),
      shot('S02', 1, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS01(ctx, 3.9, t), (ctx) => drawS02(ctx, lt, t), { axis: 'y', direction: -1 });
        } else {
          drawS02(c, lt, t);
        }
      }),
      shot('S03', 2, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS02(ctx, 9.0, t), (ctx) => drawS03(ctx, lt, t), { axis: 'x' });
        } else {
          drawS03(c, lt, t);
        }
      }),
      shot('S04', 3, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS03(ctx, 6.3, t), (ctx) => drawS04(ctx, lt, t), { axis: 'x', direction: 1 });
        } else {
          drawS04(c, lt, t);
        }
      }),
      shot('S05', 4, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS04(ctx, 6.6, t), (ctx) => drawS05(ctx, lt, t), { axis: 'y' });
        } else {
          drawS05(c, lt, t);
        }
      }),
      shot('S06', 5, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS05(ctx, 7.6, t), (ctx) => drawS06(ctx, lt, t), { axis: 'y', direction: 1 });
        } else {
          drawS06(c, lt, t);
        }
      }),
    ],
  };
});
