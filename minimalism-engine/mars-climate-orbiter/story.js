import { bootEngine } from '../core/engine.js';
import { withCamera } from '../core/camera.js';
import { L, Wd } from '../core/timing.js';
import { PAL, FONT, rr, line, circle, poly, setPalette } from '../core/draw.js';
import {
  swissCanvas,
  drawTechnicalDepth,
  editorialCard,
  progressBar,
  trackedArtifactTransfer,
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

function pill(c, label, x, y, w, h, fill, border, textColor, size = 20) {
  box(c, x, y, w, h, h / 2, fill, border, 1.5);
  txt(c, label, x + w / 2, y + h / 2 + size * 0.35, size, textColor, true, 'center');
}

function stampBadge(c, label, x, y, color, p) {
  if (p <= 0) return;
  const s = 1.32 - 0.32 * ease(p);
  c.save();
  c.translate(x, y);
  c.rotate(-0.07);
  c.scale(s, s);
  c.globalAlpha = clamp(p * 2.5);
  box(c, -150, -32, 300, 64, 10, PAL.bgCard, color, 3.5);
  txt(c, label, 0, 10, 26, color, true, 'center');
  c.restore();
}

function drawOrbiter(c, x, y, scale = 1, opts = {}) {
  const { angle = 0, dark = false, thrust = 0, burn = 0, t = 0 } = opts;
  const ink = dark ? '#E2E8F0' : PAL.ink;
  const bodyFill = dark ? '#1E293B' : '#FFFFFF';
  const wingFill = dark ? '#0F172A' : '#E2E8F0';
  const accent = burn > 0.2 ? ROSE : BLUE;

  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);

  // Solar array wing (top-left extending)
  box(c, -170, -24, 118, 48, 4, wingFill, ink, 2.5);
  for (let gx = -142; gx <= -76; gx += 22) {
    line(c, [[gx, -24], [gx, 24]], ink, 1.5);
  }
  line(c, [[-170, 0], [-52, 0]], ink, 1.5);
  // Boom
  line(c, [[-52, 0], [-36, 0]], ink, 4);

  // Main spacecraft bus (octagonal-ish editorial box)
  box(c, -36, -34, 72, 68, 8, bodyFill, ink, 2.5);
  box(c, -22, -20, 44, 40, 4, accent + '22', accent, 1.5);
  txt(c, 'MCO', 0, 7, 16, ink, true, 'center');

  // High-gain parabolic dish on top
  c.beginPath();
  c.arc(0, -46, 30, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.stroke();
  line(c, [[0, -34], [0, -56]], ink, 2.5);
  circle(c, 0, -58, 4, accent, ink, 1.5);

  // Thruster nozzle (right/bottom)
  poly(c, [[36, -12], [58, -18], [58, 18], [36, 12]], wingFill, ink, 2.5);

  if (thrust > 0.05) {
    const fl = 28 + 18 * Math.sin(t * 28) * thrust;
    poly(c, [[58, -12], [58 + fl, 0], [58, 12]], AMBER + 'CC', ROSE, 1.5);
  }

  if (burn > 0.05) {
    // Thermal shockwave arc + debris
    c.beginPath();
    c.arc(8, 6, 74, -0.7, 1.6);
    c.strokeStyle = ROSE;
    c.lineWidth = 4 * burn;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const dx = 40 + i * 26 * burn + Math.sin(t * 14 + i) * 6;
      const dy = -26 + i * 15;
      circle(c, dx, dy, 4 + (i % 2) * 2, ROSE, ink, 1.2);
    }
  }

  c.restore();
}

bootEngine(() => {
  const cUnit = Wd('unit', 0);
  const cDestroyed = Wd('destroyed', 0);
  const c125 = Wd('$125', 0);

  const cLaunched = Wd('launched', 1);
  const cMars1 = Wd('mars', 1);
  const cWeather = Wd('weather', 1);

  const cImperial = Wd('imperial', 2);
  const cMetric = Wd('metric', 2);

  const cNineMonth = Wd('nine-month', 3);
  const cCalc = Wd('calculations', 3);
  const cCourse = Wd('course', 3);

  const cDipped = Wd('dipped', 4);
  const cLow = Wd('low', 4);
  const cBurned = Wd('burned', 4);

  const cEngineers = Wd('engineers', 5);
  const cDoubleCheck = Wd('double-check', 5);
  const cMath = Wd('math', 5);

  const drawS01 = (c, lt, t) => {
    page(c, lt, 'The $125M Unit Mix-Up', 'MARS CLIMATE ORBITER  //  MCO-1999', false);
    const pVal = ease((t - c125) / 0.6);
    const pStamp = cueReveal(t, cDestroyed, 0.35);
    const pUnits = cueReveal(t, cUnit, 0.45);

    editorialCard(c, 76, 495, 856, 560, 1, {}, (d, w) => {
      txt(d, 'NASA / JPL  //  MISSION TELEMETRY', 36, 52, 21, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);

      // Hero Orbiter schematic
      drawOrbiter(d, w * 0.5, 215, 1.25, {
        angle: -0.06 + Math.sin(t * 1.4) * 0.02,
        thrust: 0.4,
        burn: pStamp * 0.5,
        t,
      });

      // Cost readout band
      box(d, 36, 355, w - 72, 165, 14, '#EEF2F7', PAL.border, 1.5);
      txt(d, 'SPACECRAFT LOSS', 62, 398, 20, PAL.inkMuted, true);
      const val = Math.round(125 * (0.2 + 0.8 * pVal));
      txt(d, `$${val},000,000`, 58, 466, 56, BLUE);
      stampBadge(d, 'MISSION LOST', w - 210, 438, ROSE, pStamp);
    });

    // Bottom split unit pills
    const pw = 412;
    box(c, 76, 1095, pw, 150, 16, PAL.bgCard, PAL.border, 1.5);
    box(c, 520, 1095, pw, 150, 16, PAL.bgCard, PAL.border, 1.5);
    c.save();
    c.globalAlpha = 0.25 + 0.75 * pUnits;
    txt(c, 'GROUND SOFTWARE', 106, 1142, 19, PAL.inkMuted, true);
    txt(c, 'lbf·s  (IMPERIAL)', 106, 1196, 32, ROSE);
    txt(c, 'NAVIGATION TEAM', 550, 1142, 19, PAL.inkMuted, true);
    txt(c, 'N·s  (METRIC)', 550, 1196, 32, TEAL);
    c.restore();
  };

  const drawS02 = (c, lt, t) => {
    page(c, lt, 'Launched Dec 1998', 'CAPE CANAVERAL  →  MARS ORBIT', false);
    const pLaunch = cueReveal(t, cLaunched, 2.2);
    const pMars = cueReveal(t, cMars1, 0.7);
    const pWeather = cueReveal(t, cWeather, 0.7);

    // Top spec strip
    editorialCard(c, 76, 490, 856, 148, 1, {}, (d, w) => {
      txt(d, 'DEC 11, 1998', 36, 52, 22, BLUE, true);
      txt(d, 'MISSION GOAL: CLIMATE & WEATHER MAPPING', 36, 104, 28, PAL.ink);
      pill(d, 'TRANSIT: 9 MO', w - 220, 32, 184, 44, '#EEF2F7', PAL.border, PAL.ink, 18);
    });

    // Orbital Transfer Map Card
    editorialCard(c, 76, 670, 856, 575, 1, {}, (d, w, h) => {
      txt(d, 'INTERPLANETARY TRANSFER TRAJECTORY', 36, 50, 20, PAL.inkMuted, true);
      line(d, [[36, 74], [w - 36, 74]], PAL.border, 1.5);

      // Dashed orbital arc Earth -> Mars
      const ex = 150, ey = 435;
      const mx = 695, my = 205;
      const cx1 = 280, cy1 = 160;

      d.save();
      d.setLineDash([10, 10]);
      d.beginPath();
      d.moveTo(ex, ey);
      d.quadraticCurveTo(cx1, cy1, mx, my);
      d.strokeStyle = PAL.border;
      d.lineWidth = 3;
      d.stroke();
      d.restore();

      // Active arc up to pLaunch
      const steps = 32;
      const maxS = Math.max(1, Math.floor(steps * pLaunch));
      d.beginPath();
      for (let i = 0; i <= maxS; i++) {
        const u = (i / steps) * pLaunch;
        const px = (1 - u) * (1 - u) * ex + 2 * (1 - u) * u * cx1 + u * u * mx;
        const py = (1 - u) * (1 - u) * ey + 2 * (1 - u) * u * cy1 + u * u * my;
        if (i === 0) d.moveTo(px, py);
        else d.lineTo(px, py);
      }
      d.strokeStyle = BLUE;
      d.lineWidth = 5;
      d.stroke();

      // Earth node
      circle(d, ex, ey, 34, BLUE, PAL.ink, 2.5);
      txt(d, 'EARTH', ex, ey + 64, 20, PAL.ink, true, 'center');

      // Mars node + weather ring
      if (pWeather > 0.05) {
        circle(d, mx, my, 68 + 14 * Math.sin(t * 4) * pWeather, null, AMBER + '66', 3);
      }
      circle(d, mx, my, 46 * (0.7 + 0.3 * pMars), ROSE, PAL.ink, 2.5);
      txt(d, 'MARS', mx, my + 78, 20, PAL.ink, true, 'center');
      if (pWeather > 0.2) {
        pill(d, 'WEATHER ORBIT', mx - 105, my - 115, 210, 40, '#FEF3C7', AMBER, PAL.ink, 17);
      }

      // Moving orbiter along curve
      const u = pLaunch;
      const ox = (1 - u) * (1 - u) * ex + 2 * (1 - u) * u * cx1 + u * u * mx;
      const oy = (1 - u) * (1 - u) * ey + 2 * (1 - u) * u * cy1 + u * u * my;
      drawOrbiter(d, ox, oy, 0.56, { angle: -0.35, thrust: pLaunch < 0.95 ? 0.6 : 0, t });
    });
  };

  const drawS03 = (c, lt, t) => {
    page(c, lt, 'The Unit Mismatch', 'IMPERIAL OUTPUT  vs  METRIC INPUT', true);
    const pImp = cueReveal(t, cImperial, 0.45);
    const pMet = cueReveal(t, cMetric, 0.45);
    const pTransfer = clamp((t - cImperial - 0.3) / Math.max(0.8, cMetric - cImperial));

    const leftRect = { x: 92, y: 500, w: 396, h: 520 };
    const rightRect = { x: 520, y: 500, w: 396, h: 520 };

    // Left: Lockheed Martin (Imperial)
    editorialCard(c, leftRect.x, leftRect.y, leftRect.w, leftRect.h, 1, {}, (d, w) => {
      txt(d, 'GROUND SW', 28, 46, 19, AMBER, true);
      txt(d, 'Lockheed', 28, 94, 36, PAL.ink);
      txt(d, 'Martin', 28, 134, 36, PAL.ink);
      line(d, [[28, 156], [w - 28, 156]], PAL.border, 1.5);
      txt(d, 'OUTPUTS IMPERIAL', 28, 250, 19, PAL.inkMuted, true);
      box(d, 28, 272, w - 56, 122, 12, '#1E293B', AMBER, 2);
      txt(d, '1.00 lbf·s', w / 2, 334, 34, AMBER, true, 'center');
      txt(d, 'POUND-FORCE SEC', w / 2, 370, 15, '#CBD5E1', true, 'center');
      if (pImp > 0.2) {
        pill(d, 'SENT AS RAW FLOAT', 28, 426, w - 56, 46, '#3F1D2B', ROSE, '#FDA4AF', 17);
      }
    });

    // Right: NASA Navigation (Metric)
    const arrived = pTransfer >= 0.95;
    editorialCard(c, rightRect.x, rightRect.y, rightRect.w, rightRect.h, 1, {}, (d, w) => {
      txt(d, 'NAVIGATION', 28, 46, 19, TEAL, true);
      txt(d, 'NASA JPL', 28, 94, 36, PAL.ink);
      txt(d, 'Orbiter Team', 28, 134, 32, PAL.inkMuted);
      line(d, [[28, 156], [w - 28, 156]], PAL.border, 1.5);
      txt(d, 'EXPECTS METRIC', 28, 250, 19, PAL.inkMuted, true);
      box(d, 28, 272, w - 56, 122, 12, '#1E293B', arrived ? ROSE : TEAL, 2);
      txt(d, arrived ? 'READS: 1.00 N·s' : 'WAIT: N·s', w / 2, 334, 28, arrived ? ROSE : TEAL, true, 'center');
      txt(d, arrived ? 'TRUE VALUE: 4.45 N·s' : 'NEWTON-SECONDS', w / 2, 370, 15, '#CBD5E1', true, 'center');
      if (arrived || pMet > 0.5) {
        pill(d, '4.45x ERROR', 28, 426, w - 56, 46, ROSE, ROSE, '#FFFFFF', 20);
      }
    });

    // Tracked packet handoff across the gap
    const fromSlot = { x: 240, y: 668, w: 116, h: 48 };
    const toSlot = { x: 652, y: 668, w: 116, h: 48 };
    trackedArtifactTransfer(
      c,
      fromSlot,
      toSlot,
      pTransfer,
      (ctx, b) => {
        box(ctx, b.x, b.y, b.w, b.h, 10, AMBER, '#0F172A', 2.5);
        txt(ctx, '1.00', b.x + b.w / 2, b.y + 32, 22, '#0F172A', true, 'center');
      },
      { bounds: STAGE_BOUNDS }
    );

    // Bottom conversion truth bar
    editorialCard(c, 76, 1060, 856, 160, 1, {}, (d, w) => {
      txt(d, 'CONVERSION GAP', 36, 48, 20, PAL.inkMuted, true);
      txt(d, '1 lbf·s  =  4.448 N·s  (MISSING x4.45)', 36, 112, 32, ROSE, true);
    });
  };

  const drawS04 = (c, lt, t) => {
    page(c, lt, '9 Months Off Course', 'JAN 1999  —  SEP 1999  //  CRUISE PHASE', false);
    const pCruise = cueReveal(t, cNineMonth, 1.4);
    const pDrift = cueReveal(t, cCalc, 1.6);
    const pCourse = cueReveal(t, cCourse, 0.6);

    // Top 9-month progress bar card
    editorialCard(c, 76, 490, 856, 150, 1, {}, (d, w) => {
      txt(d, 'NINE-MONTH JOURNEY', 36, 48, 20, PAL.inkMuted, true);
      txt(d, `${Math.round(pCruise * 9)} / 9 MONTHS`, w - 36, 48, 22, BLUE, true, 'right');
      progressBar(d, 36, 78, w - 72, 34, pCruise, { fill: BLUE });
    });

    // Trajectory divergence plot
    editorialCard(c, 76, 670, 856, 575, 1, {}, (d, w) => {
      txt(d, 'ALTITUDE TRAJECTORY DRIFT (KM)', 36, 50, 20, PAL.inkMuted, true);
      line(d, [[36, 74], [w - 36, 74]], PAL.border, 1.5);

      const gx = 90, gy = 140, gw = w - 140, gh = 290;
      // Horizontal reference lines
      for (let i = 0; i <= 3; i++) {
        const yy = gy + (gh / 3) * i;
        line(d, [[gx, yy], [gx + gw, yy]], PAL.border, 1);
      }

      // Planned trajectory (flat dashed teal at 150 km)
      d.save();
      d.setLineDash([12, 8]);
      line(d, [[gx, gy + 45], [gx + gw, gy + 45]], TEAL, 4);
      d.restore();
      txt(d, 'TARGET: 150 KM', gx + 12, gy + 32, 19, TEAL, true);

      // Actual drifting trajectory (rose curve dropping downward)
      const steps = 30;
      const drawSteps = Math.max(1, Math.floor(steps * pDrift));
      d.beginPath();
      for (let i = 0; i <= drawSteps; i++) {
        const u = (i / steps) * pDrift;
        const px = gx + gw * u;
        const py = gy + 45 + (gh - 65) * (u * u);
        if (i === 0) d.moveTo(px, py);
        else d.lineTo(px, py);
      }
      d.strokeStyle = ROSE;
      d.lineWidth = 6;
      d.stroke();

      const endX = gx + gw * pDrift;
      const endY = gy + 45 + (gh - 65) * (pDrift * pDrift);
      circle(d, endX, endY, 10, ROSE, PAL.ink, 2);

      // Bottom delta strip
      box(d, 36, 465, w - 72, 78, 12, '#FEF2F2', ROSE, 1.5);
      txt(d, 'CUMULATIVE ERROR:', 60, 514, 21, PAL.inkMuted, true);
      const errKm = Math.round(93 * (0.1 + 0.9 * pDrift));
      txt(d, `-${errKm} KM TOO LOW`, w - 60, 514, 28, ROSE, true, 'right');
      if (pCourse > 0.4) {
        pill(d, 'OFF COURSE', gx + gw - 170, gy + gh - 34, 170, 40, ROSE, ROSE, '#FFFFFF', 17);
      }
    });
  };

  const drawS05 = (c, lt, t) => {
    page(c, lt, 'Burned in Atmosphere', 'SEPTEMBER 23, 1999  //  09:04 UTC', true);
    const pDip = cueReveal(t, cDipped, 1.0);
    const pLow = cueReveal(t, cLow, 0.8);
    const pBurn = cueReveal(t, cBurned, 0.7);

    // Left: Vertical Altitude Ladder (400px)
    editorialCard(c, 76, 495, 400, 575, 1, {}, (d, w) => {
      txt(d, 'ALTITUDE', 28, 48, 20, PAL.inkMuted, true);
      line(d, [[28, 72], [w - 28, 72]], PAL.border, 1.5);

      const topY = 135, botY = 485;
      line(d, [[105, topY], [105, botY]], PAL.border, 4);

      // Ticks: 150 km, 80 km limit, 57 km actual
      const y150 = topY + 20;
      const y80 = topY + 205;
      const y57 = botY - 25;

      line(d, [[85, y150], [125, y150]], TEAL, 3);
      txt(d, '150 KM SAFE', 142, y150 + 8, 22, TEAL, true);

      line(d, [[85, y80], [125, y80]], AMBER, 3);
      txt(d, '80 KM LIMIT', 142, y80 + 8, 22, AMBER, true);

      line(d, [[85, y57], [125, y57]], ROSE, 3);
      txt(d, '57 KM ENTRY', 142, y57 + 8, 22, ROSE, true);

      // Moving probe altitude marker
      const curY = y150 + (y57 - y150) * clamp(pDip * 0.7 + pLow * 0.3);
      circle(d, 105, curY, 16, curY > y80 ? ROSE : TEAL, '#0F172A', 3);
    });

    // Right: Mars Atmosphere Burnup Hero (428px)
    editorialCard(c, 504, 495, 428, 575, 1, {}, (d, w, h) => {
      d.save();
      rr(d, 0, 0, w, h, 20);
      d.clip();
      txt(d, 'THERMAL ENTRY', 28, 48, 20, ROSE, true);
      line(d, [[28, 72], [w - 28, 72]], PAL.border, 1.5);

      // Mars curved limb at bottom-right
      d.beginPath();
      d.arc(w * 0.65, h + 150, 340, Math.PI, Math.PI * 1.85);
      d.fillStyle = '#7F1D1D';
      d.fill();
      d.lineWidth = 4;
      d.strokeStyle = ROSE;
      d.stroke();

      // Descending orbiter into atmosphere
      const px = w * 0.45 + 28 * pDip;
      const py = 210 + 115 * pDip;
      drawOrbiter(d, px, py, 0.92, {
        angle: 0.42,
        dark: true,
        burn: pBurn,
        t,
      });

      if (pBurn > 0.3) {
        stampBadge(d, 'DISINTEGRATED', w / 2, 485, ROSE, pBurn);
      }
      d.restore();
    });

    // Bottom signal lost strip
    editorialCard(c, 76, 1100, 856, 130, 1, {}, (d, w) => {
      txt(d, 'SIGNAL STATUS', 36, 48, 19, PAL.inkMuted, true);
      txt(d, pBurn > 0.2 ? 'CONTACT LOST  //  $125M DESTROYED' : 'APPROACHING MARS UPPER ATMOSPHERE', 36, 98, 26, pBurn > 0.2 ? ROSE : AMBER, true);
    });
  };

  const drawS06 = (c, lt, t) => {
    page(c, lt, 'Double-Check The Math', 'NASA JPL  //  POST-MORTEM PROTOCOL', false);
    const p1 = cueReveal(t, cEngineers, 0.35);
    const p2 = cueReveal(t, cDoubleCheck, 0.35);
    const p3 = cueReveal(t, cMath, 0.35);

    editorialCard(c, 76, 495, 856, 495, 1, {}, (d, w) => {
      txt(d, 'PRE-FLIGHT VERIFICATION CHECKLIST', 36, 52, 21, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);

      const rows = [
        { label: '01  UNIT STANDARD: METRIC (SI)', p: p1, badge: 'VERIFIED' },
        { label: '02  SOFTWARE HANDOFF: N·s ↔ N·s', p: p2, badge: 'VERIFIED' },
        { label: '03  INDEPENDENT MATH AUDIT', p: p3, badge: 'LOCKED' },
      ];
      rows.forEach((r, idx) => {
        const ry = 115 + idx * 120;
        box(d, 36, ry, w - 72, 92, 12, '#F8FAFC', r.p > 0.5 ? TEAL : PAL.border, 1.5);
        txt(d, r.label, 64, ry + 56, 25, PAL.ink);
        if (r.p > 0.3) {
          pill(d, r.badge, w - 210, ry + 24, 146, 44, '#CCFBF1', TEAL, TEAL, 17);
        }
      });
    });

    // Bottom loop bridge back to S01
    editorialCard(c, 76, 1030, 856, 185, 1, {}, (d, w) => {
      drawOrbiter(d, 130, 92, 0.52, { angle: -0.05, thrust: 0.3, t });
      txt(d, 'LESSON LOCKED', 250, 74, 20, TEAL, true);
      txt(d, 'ONE UNIT MIX-UP  →  $125M LESSON', 250, 122, 28, PAL.ink);
    });
  };

  return {
    sfx: [
      { t: cUnit, type: 'click' },
      { t: cDestroyed, type: 'thud' },
      { t: cLaunched, type: 'whoosh' },
      { t: cWeather, type: 'pop' },
      { t: cImperial, type: 'slide' },
      { t: cMetric, type: 'thud' },
      { t: cNineMonth, type: 'click' },
      { t: cCalc, type: 'riser' },
      { t: cDipped, type: 'whoosh' },
      { t: cBurned, type: 'boom' },
      { t: cDoubleCheck, type: 'pop' },
      { t: cMath, type: 'click' },
    ],
    qualityCues: [
      { shot: 'S01', t: cDestroyed, label: 'MISSION LOST stamp on orbiter loss', bounds: { x: 76, y: 495, w: 856, h: 560 } },
      { shot: 'S02', t: cLaunched, label: 'Orbiter launches along Earth-Mars arc', bounds: { x: 76, y: 670, w: 856, h: 575 } },
      { shot: 'S03', t: cMetric, label: 'Imperial lbf·s packet arrives as 1.00 N·s error', bounds: { x: 76, y: 500, w: 856, h: 520 } },
      { shot: 'S04', t: cCalc, label: 'Trajectory curve diverges -93 km from 150 km target', bounds: { x: 76, y: 670, w: 856, h: 575 } },
      { shot: 'S05', t: cBurned, label: 'Orbiter drops to 57 km and disintegrates', bounds: { x: 76, y: 495, w: 856, h: 575 } },
      { shot: 'S06', t: cDoubleCheck, label: 'Pre-flight unit audit checklist locks', bounds: { x: 76, y: 495, w: 856, h: 495 } },
    ],
    shots: [
      {
        id: 'S01',
        at: 0,
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.045, y: 895 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => drawS01(c, lt, t));
        },
      },
      {
        id: 'S02',
        at: L(1),
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.05, y: 895 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => {
            if (lt < 0.42) {
              sharedAxisCut(c, STAGE_BOUNDS, lt / 0.42, (ctx) => drawS01(ctx, 5.2, t), (ctx) => drawS02(ctx, lt, t), { axis: 'y', direction: -1 });
            } else {
              drawS02(c, lt, t);
            }
          });
        },
      },
      {
        id: 'S03',
        at: L(2),
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.04, y: 895 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => {
            if (lt < 0.4) {
              evidenceShutter(c, STAGE_BOUNDS, lt / 0.4, (ctx) => drawS02(ctx, 7.1, t), (ctx) => drawS03(ctx, lt, t), { axis: 'x' });
            } else {
              drawS03(c, lt, t);
            }
          });
        },
      },
      {
        id: 'S04',
        at: L(3),
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.05, y: 895 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => {
            if (lt < 0.4) {
              sharedAxisCut(c, STAGE_BOUNDS, lt / 0.4, (ctx) => drawS03(ctx, 8.0, t), (ctx) => drawS04(ctx, lt, t), { axis: 'x', direction: 1 });
            } else {
              drawS04(c, lt, t);
            }
          });
        },
      },
      {
        id: 'S05',
        at: L(4),
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.055, y: 900 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => {
            if (lt < 0.35) {
              evidenceShutter(c, STAGE_BOUNDS, lt / 0.35, (ctx) => drawS04(ctx, 6.7, t), (ctx) => drawS05(ctx, lt, t), { axis: 'y' });
            } else {
              drawS05(c, lt, t);
            }
          });
        },
      },
      {
        id: 'S06',
        at: L(5),
        cam: { x: 515, y: 880, zoom: 1, to: { zoom: 1.04, y: 890 } },
        draw(c, lt, dur, t, cam) {
          withCamera(c, cam, 1, () => {
            if (lt < 0.38) {
              sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS05(ctx, 7.5, t), (ctx) => drawS06(ctx, lt, t), { axis: 'y', direction: 1 });
            } else {
              drawS06(c, lt, t);
            }
          });
        },
      },
    ],
  };
});
