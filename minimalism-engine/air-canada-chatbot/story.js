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
  box(c, -150, -32, 300, 64, 10, PAL.bgCard, color, 3.5);
  txt(c, label, 0, 10, 24, color, true, 'center');
  c.restore();
}

function drawChatbotIcon(c, x, y, scale = 1, rogue = false, dark = false) {
  const ink = dark ? '#E2E8F0' : PAL.ink;
  const fill = dark ? '#1E293B' : '#FFFFFF';
  const accent = rogue ? ROSE : BLUE;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  // Antenna
  line(c, [[0, -56], [0, -82]], ink, 3);
  circle(c, 0, -86, 8, accent, ink, 2);

  // Bot head
  box(c, -72, -56, 144, 104, 18, fill, ink, 2.5);
  // Screen visor
  box(c, -52, -36, 104, 52, 10, '#0F172A', accent, 2);
  // Eyes
  circle(c, -22, -10, 8, accent);
  circle(c, 22, -10, 8, accent);
  // Mouth bar
  box(c, -26, 26, 52, 8, 4, accent);

  c.restore();
}

bootEngine(() => {
  const cBot0 = Wd('chatbot', 0);
  const cIndep = Wd('independent', 0);
  const cJake = Wd('jake', 1);
  const cBot1 = Wd('chatbot', 1);
  const cBereav = Wd('bereavement', 1);
  const cHalluc = Wd('hallucinated', 2);
  const cRefund = Wd('refund', 2);
  const c90 = Wd('90', 2);
  const cRejected3 = Wd('rejected', 3);
  const cSeparate = Wd('separate', 3);
  const cTribunal = Wd('tribunal', 4);
  const cRejected4 = Wd('rejected', 4);
  const c812 = Wd('$812', 4);
  const cDisclaimers = Wd('disclaimers', 5);

  const drawS01 = (c, lt, t) => {
    page(c, lt, 'Rogue AI Chatbot', 'AIR CANADA  //  SUPPORT TERMINAL', false);
    const pBot = cueReveal(t, cBot0, 0.5);
    const pStamp = cueReveal(t, cIndep, 0.35);

    editorialCard(c, 92, 495, 824, 545, 1, {}, (d, w) => {
      txt(d, 'AIR CANADA  //  VIRTUAL AGENT', 36, 52, 20, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);

      drawChatbotIcon(d, w * 0.5, 220, 1.25, pStamp > 0.2, false);

      box(d, 36, 350, w - 72, 155, 14, '#EEF2F7', PAL.border, 1.5);
      txt(d, 'AIRLINE CLAIM', 60, 394, 19, PAL.inkMuted, true);
      txt(d, pBot > 0.2 ? 'SEPARATE LEGAL ENTITY' : 'AI ASSISTANT', 60, 456, 34, pStamp > 0.2 ? ROSE : BLUE);
      stampBadge(d, 'INDEPENDENT?', w - 195, 428, ROSE, pStamp);
    });

    box(c, 92, 1080, 400, 145, 16, PAL.bgCard, PAL.border, 1.5);
    box(c, 516, 1080, 400, 145, 16, PAL.bgCard, PAL.border, 1.5);
    txt(c, 'DEFENDANT', 120, 1126, 18, PAL.inkMuted, true);
    txt(c, 'AIR CANADA', 120, 1178, 28, PAL.ink);
    txt(c, 'DISPUTED AGENT', 544, 1126, 18, PAL.inkMuted, true);
    txt(c, 'SUPPORT CHATBOT', 544, 1178, 28, ROSE);
  };

  const drawS02 = (c, lt, t) => {
    page(c, lt, 'Bereavement Query', 'NOVEMBER 2022  //  JAKE MOFFATT', false);
    const pQuery = cueReveal(t, cJake, 0.9);
    const pBot = cueReveal(t, cBot1, 0.7);
    const pDisc = cueReveal(t, cBereav, 0.5);

    editorialCard(c, 92, 495, 824, 240, 1, {}, (d) => {
      txt(d, 'PASSENGER // JAKE MOFFATT', 36, 48, 19, BLUE, true);
      txt(d, '"Do bereavement fares apply?"', 36, 110, 34, PAL.ink);
      pill(d, 'NOV 2022 // GRANDMOTHER', 36, 160, 290, 42, '#EEF2F7', PAL.border, PAL.ink, 16);
    });

    bezierConnector(c, { x: 504, y: 735 }, { x: 504, y: 845 }, pQuery, {
      color: BLUE,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 92, 845, 824, 370, 1, {}, (d, w) => {
      txt(d, 'AIR CANADA SUPPORT BOT', 36, 48, 19, TEAL, true);
      drawChatbotIcon(d, 130, 215, 0.85, false, false);
      txt(d, pBot > 0.2 ? 'GENERATING POLICY...' : 'WAITING FOR INPUT', 240, 185, 32, PAL.ink);
      if (pDisc > 0.2) {
        pill(d, 'BEREAVEMENT DISCOUNT', 240, 235, 290, 44, '#CCFBF1', TEAL, TEAL, 16);
      }
    });
  };

  const drawS03 = (c, lt, t) => {
    page(c, lt, 'Hallucinated Fake Rule', 'PROMISED REFUND WITHIN 90 DAYS', true);
    const pHall = cueReveal(t, cHalluc, 0.6);
    const pRef = cueReveal(t, cRefund, 0.6);
    const p90 = cueReveal(t, c90, 0.7);

    editorialCard(c, 92, 495, 824, 355, 1, {}, (d, w) => {
      txt(d, 'CHATBOT OUTPUT  //  FABRICATED', 36, 48, 19, ROSE, true);
      line(d, [[36, 72], [w - 36, 72]], PAL.border, 1.5);
      box(d, 36, 108, w - 72, 145, 12, '#0F172A', pHall > 0.2 ? ROSE : TEAL, 2);
      txt(d, '"Pay full price now, then', 60, 168, 28, '#F8FAFC');
      txt(d, 'claim a refund within 90 days."', 60, 214, 28, AMBER);
      if (pHall > 0.2) {
        pill(d, 'FAKE RULE // HALLUCINATION', 36, 280, 340, 44, '#3F1D2B', ROSE, '#FDA4AF', 16);
      }
    });

    editorialCard(c, 92, 885, 824, 295, 1, {}, (d, w) => {
      txt(d, 'PROMISED REFUND WINDOW', 36, 48, 19, PAL.inkMuted, true);
      txt(d, `${Math.round(90 * clamp(pRef * 0.6 + p90 * 0.4))} / 90 DAYS`, w - 36, 48, 22, AMBER, true, 'right');
      progressBar(d, 36, 86, w - 72, 38, clamp(pRef * 0.6 + p90 * 0.4), { fill: AMBER });
      txt(d, 'CUSTOMER PAID FULL FARE BASED ON BOT', 36, 200, 26, '#F8FAFC');
    });
  };

  const drawS04 = (c, lt, t) => {
    page(c, lt, 'Separate Legal Entity?', 'CLAIM REJECTED  //  COURT DEFENSE', false);
    const pRej = cueReveal(t, cRejected3, 0.4);
    const pSep = cueReveal(t, cSeparate, 0.6);

    editorialCard(c, 92, 495, 376, 480, 1, {}, (d, w) => {
      txt(d, 'AIR CANADA', 28, 46, 18, BLUE, true);
      txt(d, 'Refund', 28, 96, 36, PAL.ink);
      txt(d, 'Claim', 28, 138, 36, PAL.ink);
      line(d, [[28, 165], [w - 28, 165]], PAL.border, 1.5);
      box(d, 28, 200, w - 56, 150, 12, '#FEF2F2', ROSE, 2);
      txt(d, 'STATUS:', 48, 250, 19, PAL.inkMuted, true);
      txt(d, 'DENIED', 48, 305, 34, ROSE);
      stampBadge(d, 'REJECTED', w * 0.5, 415, ROSE, pRej);
    });

    // Broken / severed connector between Air Canada and its own bot
    if (pSep < 0.3) {
      bezierConnector(c, { x: 468, y: 735 }, { x: 540, y: 735 }, 1, {
        color: BLUE,
        width: 5,
        arrow: true,
      });
    } else {
      line(c, [[468, 735], [492, 735]], ROSE, 5);
      line(c, [[516, 735], [540, 735]], ROSE, 5);
      txt(c, '×', 504, 745, 34, ROSE, true, 'center');
    }

    editorialCard(c, 540, 495, 376, 480, 1, {}, (d, w) => {
      txt(d, 'COURT ARGUMENT', 28, 46, 18, ROSE, true);
      drawChatbotIcon(d, w * 0.5, 195, 0.9, true, false);
      txt(d, 'SEPARATE', 28, 320, 32, PAL.ink);
      txt(d, 'ENTITY', 28, 362, 32, ROSE);
      pill(d, 'NOT OUR FAULT', 28, 405, w - 56, 44, '#FEE2E2', ROSE, ROSE, 16);
    });

    editorialCard(c, 92, 1010, 824, 175, 1, {}, (d) => {
      txt(d, 'AIRLINE DEFENSE', 36, 48, 19, PAL.inkMuted, true);
      txt(d, 'CLAIMED THE BOT WAS LEGALLY ON ITS OWN', 36, 108, 27, PAL.ink);
    });
  };

  const drawS05 = (c, lt, t) => {
    page(c, lt, 'Tribunal Orders $812', 'FEBRUARY 2024  //  BRITISH COLUMBIA', true);
    const pTrib = cueReveal(t, cTribunal, 0.6);
    const pRej = cueReveal(t, cRejected4, 0.4);
    const p812 = cueReveal(t, c812, 0.7);

    editorialCard(c, 92, 495, 824, 240, 1, {}, (d, w) => {
      txt(d, 'BC CIVIL RESOLUTION TRIBUNAL', 36, 48, 19, TEAL, true);
      txt(d, 'Excuse Rejected', 36, 110, 42, PAL.ink);
      stampBadge(d, 'LIABLE', w - 185, 120, ROSE, pRej);
    });

    bezierConnector(c, { x: 504, y: 735 }, { x: 504, y: 825 }, pTrib, {
      color: TEAL,
      width: 5,
      arrow: true,
    });

    editorialCard(c, 92, 825, 824, 370, 1, {}, (d, w) => {
      txt(d, 'RULING // FEBRUARY 2024', 36, 50, 20, TEAL, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);
      const val = Math.round(812 * (0.1 + 0.9 * p812));
      txt(d, 'ORDERED TO PAY:', 36, 145, 22, PAL.inkMuted, true);
      txt(d, `$${val}`, 36, 245, 92, TEAL);
      pill(d, 'AIRLINE RESPONSIBLE FOR ITS AI', 36, 285, 420, 48, '#0F172A', TEAL, TEAL, 17);
    });
  };

  const drawS06 = (c, lt, t) => {
    page(c, lt, 'Rewrite Disclaimers', 'CORPORATE LEGAL SCRAMBLE', false);
    const pDisc = cueReveal(t, cDisclaimers, 0.5);

    editorialCard(c, 92, 495, 824, 455, 1, {}, (d, w) => {
      txt(d, 'LEGAL PRECEDENT', 36, 50, 19, PAL.inkMuted, true);
      line(d, [[36, 76], [w - 36, 76]], PAL.border, 1.5);
      const rows = [
        { label: '01  AI CHATBOT PROMISE', tag: 'BINDING', p: 1 },
        { label: '02  SEPARATE ENTITY EXCUSE', tag: 'REJECTED', p: 1 },
        { label: '03  AI DISCLAIMERS', tag: 'REWRITTEN', p: pDisc },
      ];
      rows.forEach((r, idx) => {
        const ry = 108 + idx * 110;
        box(d, 36, ry, w - 72, 86, 12, '#F8FAFC', r.p > 0.3 ? TEAL : PAL.border, 1.5);
        txt(d, r.label, 60, ry + 54, 24, PAL.ink);
        if (r.p > 0.2) {
          pill(d, r.tag, w - 205, ry + 21, 145, 44, '#CCFBF1', TEAL, TEAL, 16);
        }
      });
    });

    editorialCard(c, 92, 985, 824, 205, 1, {}, (d) => {
      drawChatbotIcon(d, 150, 105, 0.75, true, false);
      txt(d, 'PRECEDENT SET', 310, 88, 19, ROSE, true);
      txt(d, 'LAWYERS SCRAMBLED AFTER...', 310, 138, 28, PAL.ink);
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
      { t: cIndep, type: 'thud' },
      { t: cJake, type: 'click' },
      { t: cBot1, type: 'pop' },
      { t: cHalluc, type: 'thud' },
      { t: c90, type: 'click' },
      { t: cRejected3, type: 'thud' },
      { t: cSeparate, type: 'slide' },
      { t: cTribunal, type: 'click' },
      { t: c812, type: 'pop' },
      { t: cDisclaimers, type: 'thud' },
    ],
    qualityCues: [
      { shot: 'S01', t: cIndep, label: 'INDEPENDENT? stamp lands on Air Canada chatbot', bounds: { x: 92, y: 495, w: 824, h: 545 } },
      { shot: 'S02', t: cBot1, label: 'Passenger bereavement query routes to chatbot', bounds: { x: 92, y: 845, w: 824, h: 370 } },
      { shot: 'S03', t: cHalluc, label: 'Hallucinated 90-day refund rule appears', bounds: { x: 92, y: 495, w: 824, h: 355 } },
      { shot: 'S04', t: cSeparate, label: 'Connector snaps between Air Canada and chatbot', bounds: { x: 92, y: 495, w: 824, h: 480 } },
      { shot: 'S05', t: c812, label: 'Tribunal orders $812 payout', bounds: { x: 92, y: 825, w: 824, h: 370 } },
      { shot: 'S06', t: cDisclaimers, label: 'Legal precedent checklist locks', bounds: { x: 92, y: 495, w: 824, h: 455 } },
    ],
    shots: [
      shot('S01', 0, 1.04, 890, (c, lt, dur, t) => drawS01(c, lt, t)),
      shot('S02', 1, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS01(ctx, 4.2, t), (ctx) => drawS02(ctx, lt, t), { axis: 'y', direction: -1 });
        } else {
          drawS02(c, lt, t);
        }
      }),
      shot('S03', 2, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS02(ctx, 8.2, t), (ctx) => drawS03(ctx, lt, t), { axis: 'x' });
        } else {
          drawS03(c, lt, t);
        }
      }),
      shot('S04', 3, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS03(ctx, 6.6, t), (ctx) => drawS04(ctx, lt, t), { axis: 'x', direction: 1 });
        } else {
          drawS04(c, lt, t);
        }
      }),
      shot('S05', 4, 1.045, 895, (c, lt, dur, t) => {
        if (lt < 0.38) {
          evidenceShutter(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS04(ctx, 6.5, t), (ctx) => drawS05(ctx, lt, t), { axis: 'y' });
        } else {
          drawS05(c, lt, t);
        }
      }),
      shot('S06', 5, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.38) {
          sharedAxisCut(c, STAGE_BOUNDS, lt / 0.38, (ctx) => drawS05(ctx, 9.2, t), (ctx) => drawS06(ctx, lt, t), { axis: 'y', direction: 1 });
        } else {
          drawS06(c, lt, t);
        }
      }),
    ],
  };
});
