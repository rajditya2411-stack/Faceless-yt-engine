import { bootEngine } from '../core/engine.js';
import { withCamera } from '../core/camera.js';
import { L, Wd } from '../core/timing.js';
import { PAL, FONT, rr, line, setPalette } from '../core/draw.js';
import { swissCanvas, editorialCard } from '../core/motion_graphics.js';

const blue = '#2563EB';
const teal = '#0F766E';
const rose = '#BE123C';
const ease = (x) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3;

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
  txt(c, heading, 96, 425, 60, PAL.ink);
  txt(c, sub, 98, 476, 22, PAL.inkMuted || PAL.ink, true);
}

function stampBadge(c, label, x, y, color, p) {
  if (p <= 0) return;
  const s = 1.35 - 0.35 * ease(p);
  c.save();
  c.translate(x, y);
  c.rotate(-0.08);
  c.scale(s, s);
  c.globalAlpha = Math.min(1, p * 2.5);
  box(c, -155, -34, 310, 68, 10, '#FAF8F2', color, 4);
  txt(c, label, 0, 11, 28, color, true, 'center');
  c.restore();
}

bootEngine(() => {
  const c122 = Wd('122', 0);
  const cQuanta = Wd('quanta', 1);
  const cSpoofed = Wd('spoofed', 2);
  const cWire = Wd('wire', 3);
  const c99 = Wd('99', 4);
  const cCaught = Wd('caught', 4);

  const shot = (id, lineIdx, zoom, yTo, drawFn) => ({
    id,
    at: lineIdx ? L(lineIdx) : 0,
    cam: { x: 540, y: 880, zoom: 1, to: { zoom, y: yTo } },
    draw(c, lt, dur, t, cam) {
      withCamera(c, cam, 1, () => drawFn(c, lt, dur, t));
    },
  });

  return {
    shots: [
      shot('S01', 0, 1.05, 905, (c, lt, dur, t) => {
        page(c, lt, 'The $122M Invoice', 'ACCOUNTS PAYABLE  /  2013 - 2015');
        const pTotal = ease((t - 0.35) / 0.55);
        const pStamp = ease((t - c122) / 0.35);
        editorialCard(c, 88, 540, 844, 520, 1, {}, (d, w) => {
          txt(d, 'INVOICE // QC-88412', 36, 56, 24, PAL.inkMuted, true);
          txt(d, 'ISSUER: QUANTA COMPUTER', 36, 106, 30, PAL.ink);
          box(d, 36, 134, w - 72, 2, 0, PAL.border);
          txt(d, 'SERVER RACKS & HARDWARE', 36, 194, 26, PAL.inkMuted);
          txt(d, 'BILLED TO: GOOGLE + FACEBOOK', 36, 240, 26, PAL.inkMuted);
          box(d, 36, 284, w - 72, 130, 14, '#EEF2F7', PAL.border, 1.5);
          txt(d, 'AMOUNT DUE', 62, 326, 20, PAL.inkMuted, true);
          const val = Math.round(122 * pTotal);
          txt(d, `$${val},000,000`, 54, 390, 52, blue);
          stampBadge(d, 'BILLED', 666, 350, rose, pStamp);
        });
        const pTargets = ease((t - 1.1) / 0.45);
        box(c, 88, 1105, 404 * pTargets, 136, 16, PAL.bgCard, PAL.border, 1.5);
        box(c, 528, 1105, 404 * pTargets, 136, 16, PAL.bgCard, PAL.border, 1.5);
        if (pTargets > 0.3) {
          txt(c, 'GOOGLE', 120, 1158, 22, PAL.inkMuted, true);
          txt(c, '$23M WIRED', 120, 1210, 34, teal);
          txt(c, 'FACEBOOK', 560, 1158, 22, PAL.inkMuted, true);
          txt(c, '$99M WIRED', 560, 1210, 34, blue);
        }
      }),

      shot('S02', 1, 1.06, 910, (c, lt, dur, t) => {
        page(c, lt, 'One shared supplier', 'EVALDAS RIMASAUSKAS  /  RECONNAISSANCE');
        const pLink = ease((t - cQuanta) / 0.55);
        // Left: Taiwan Quanta node
        editorialCard(c, 96, 540, 360, 420, 1, {}, (d) => {
          txt(d, 'TAIWAN // REAL', 28, 52, 20, teal, true);
          txt(d, 'Quanta', 28, 114, 44, PAL.ink);
          txt(d, 'Computer', 28, 162, 44, PAL.ink);
          box(d, 28, 210, 324, 2, 0, PAL.border);
          txt(d, 'HARDWARE VENDOR', 28, 260, 22, PAL.inkMuted, true);
          txt(d, 'VERIFIED SUPPLIER', 28, 304, 22, teal, true);
        });
        // Connectors
        line(c, [[456, 660], [456 + 68 * pLink, 620]], blue, 4);
        line(c, [[456, 820], [456 + 68 * pLink, 860]], blue, 4);
        // Right: Dual buyer cards
        editorialCard(c, 524, 540, 408, 194, 1, {}, (d) => {
          txt(d, 'BUYER 01', 28, 46, 20, PAL.inkMuted, true);
          txt(d, 'Google', 28, 102, 40, PAL.ink);
          txt(d, 'ACTIVE VENDOR ACCOUNT', 28, 152, 20, blue, true);
        });
        editorialCard(c, 524, 766, 408, 194, 1, {}, (d) => {
          txt(d, 'BUYER 02', 28, 46, 20, PAL.inkMuted, true);
          txt(d, 'Facebook', 28, 102, 40, PAL.ink);
          txt(d, 'ACTIVE VENDOR ACCOUNT', 28, 152, 20, blue, true);
        });
        // Bottom pattern bar
        box(c, 76, 1010, 856, 180, 18, '#1E293B', PAL.border, 1.5);
        txt(c, 'TARGET INSIGHT', 112, 1064, 22, '#94A3B8', true);
        txt(c, pLink > 0.5 ? 'BOTH GIANTS EXPECT QUANTA INVOICES' : 'SCANNING PUBLIC VENDOR LISTS...', 112, 1126, 32, '#F8FAFC');
      }),

      shot('S03', 2, 1.05, 895, (c, lt, dur, t) => {
        page(c, lt, 'Exact-name shell', 'LATVIA REGISTRY  +  SPOOFED HEADERS', true);
        const pSpoof = ease((t - cSpoofed) / 0.5);
        // Top-left shell registry
        box(c, 80, 520, 410, 390, 18, '#1B2824', '#2F4A41', 1.5);
        txt(c, 'LATVIA CORP REGISTRY', 110, 574, 20, '#6EE7B7', true);
        txt(c, 'Quanta', 110, 646, 46, '#F8FAFC');
        txt(c, 'Computer', 110, 700, 46, '#F8FAFC');
        box(c, 110, 748, 340, 96, 12, '#111C19', '#34D399', 1.5);
        txt(c, 'STATUS: REGISTERED', 132, 788, 22, '#34D399', true);
        txt(c, 'IDENTICAL LEGAL NAME', 132, 822, 20, '#CBD5E1', true);

        // Top-right email spoof diff
        box(c, 520, 520, 412, 390, 18, '#1B2824', '#2F4A41', 1.5);
        txt(c, 'EMAIL SENDER CHECK', 550, 574, 20, '#94A3B8', true);
        txt(c, 'REAL: @quanta.com.tw', 550, 640, 24, '#CBD5E1', true);
        box(c, 550, 686, 352, 110, 12, pSpoof > 0.4 ? '#3B1522' : '#111C19', pSpoof > 0.4 ? '#FB7185' : '#2F4A41', 2);
        txt(c, 'SPOOFED HEADER', 572, 728, 20, '#FB7185', true);
        txt(c, 'billing@quanta-lv.eu', 572, 768, 22, '#F8FAFC', true);

        // Bottom stamp strip
        box(c, 80, 954, 852, 230, 18, '#14201C', '#2F4A41', 1.5);
        txt(c, 'SECURITY BYPASS', 114, 1010, 22, '#6EE7B7', true);
        txt(c, pSpoof > 0.5 ? 'LOOKALIKE DOMAINS PASSED AS OFFICIAL' : 'PREPARING SUPPLIER IDENTITY...', 114, 1084, 34, '#F8FAFC');
      }),

      shot('S04', 3, 1.06, 915, (c, lt, dur, t) => {
        page(c, lt, 'Forged wire route', 'ROUTINE APPROVAL  ->  OFFSHORE BANK');
        const pWire = ease((t - cWire) / 0.65);
        // Left tall forged invoice
        editorialCard(c, 96, 540, 450, 680, 1, {}, (d) => {
          txt(d, 'FORGED INVOICE #409', 30, 52, 22, rose, true);
          txt(d, 'Quanta Computer', 30, 110, 36, PAL.ink);
          box(d, 30, 140, 410, 2, 0, PAL.border);
          txt(d, 'ITEM: DATA CENTER', 30, 200, 24, PAL.inkMuted);
          txt(d, 'TERM: NET-30 WIRE', 30, 248, 24, PAL.inkMuted);
          box(d, 30, 310, 410, 150, 14, '#FFF1F2', '#FECDD3', 2);
          txt(d, 'REVISED BANK ACCT', 52, 356, 20, rose, true);
          txt(d, 'LATVIA / CYPRUS', 52, 410, 30, PAL.ink);
          txt(d, pWire > 0.45 ? 'APPROVED BY ACCOUNTING' : 'AWAITING SIGNATURE', 30, 548, 24, pWire > 0.45 ? teal : PAL.inkMuted, true);
          stampBadge(d, 'FORGED', 240, 616, rose, pWire);
        });
        // Right wire rail
        box(c, 580, 540, 352, 680, 18, PAL.bgCard, PAL.border, 1.5);
        txt(c, 'WIRE ROUTING', 610, 594, 22, PAL.inkMuted, true);
        box(c, 610, 640, 292, 110, 14, '#EEF2F7', PAL.border, 1);
        txt(c, 'ORIGIN', 632, 680, 18, PAL.inkMuted, true);
        txt(c, 'US TECH CORP', 632, 722, 24, PAL.ink);
        line(c, [[756, 750], [756, 750 + 180 * pWire]], rose, 6);
        box(c, 610, 930, 292, 130, 14, pWire > 0.5 ? '#FFF1F2' : '#EEF2F7', pWire > 0.5 ? rose : PAL.border, 2);
        txt(c, 'DESTINATION', 632, 974, 18, rose, true);
        txt(c, pWire > 0.5 ? 'OFFSHORE SHELL' : 'ROUTING...', 632, 1022, 24, PAL.ink);
      }),

      shot('S05', 4, 1.05, 900, (c, lt, dur, t) => {
        page(c, lt, '$122M wired. Caught.', 'PAYOUT LEDGER  +  SENTENCING', true);
        const pBars = ease((t - c99) / 0.55);
        const pArrest = ease((t - cCaught) / 0.45);
        box(c, 80, 580, 852, 450, 18, '#1B2824', '#2F4A41', 1.5);
        txt(c, 'CONFIRMED WIRE TRANSFERS', 114, 636, 22, '#6EE7B7', true);
        // Google bar
        txt(c, 'GOOGLE', 114, 712, 26, '#F8FAFC', true);
        box(c, 114, 734, 780, 34, 10, '#111C19');
        box(c, 114, 734, 220 * Math.max(0.15, pBars), 34, 10, '#34D399');
        txt(c, '$23M', 894, 712, 32, '#34D399', true, 'right');
        // Facebook bar
        txt(c, 'FACEBOOK', 114, 838, 26, '#F8FAFC', true);
        box(c, 114, 860, 780, 34, 10, '#111C19');
        box(c, 114, 860, 760 * Math.max(0.15, pBars), 34, 10, '#60A5FA');
        txt(c, '$99M', 894, 838, 32, '#60A5FA', true, 'right');
        txt(c, `TOTAL: $${Math.round(122 * Math.max(0.15, pBars))} MILLION`, 114, 976, 44, '#F8FAFC');
        // Arrest bar below
        box(c, 80, 1070, 852, 160, 18, pArrest > 0.3 ? '#3B1522' : '#14201C', pArrest > 0.3 ? '#FB7185' : '#2F4A41', 2);
        txt(c, 'US FEDERAL SENTENCE', 114, 1126, 22, '#FB7185', true);
        txt(c, pArrest > 0.3 ? 'CAUGHT: 5 YEARS IN PRISON' : 'AUTHORITIES CLOSING IN...', 114, 1188, 38, '#F8FAFC');
      }),

      shot('S06', 5, 1.04, 915, (c, lt) => {
        page(c, lt, 'Zero malware used.', 'SOCIAL ENGINEERING  /  LOOP');
        const p = ease(lt / 0.55);
        editorialCard(c, 104, 720, 812, 460, 1, {}, (d, w) => {
          txt(d, 'POST-INCIDENT AUDIT', 38, 60, 22, PAL.inkMuted, true);
          box(d, 38, 92, w - 76, 2, 0, PAL.border);
          txt(d, '0', 54, 212, 92, teal);
          txt(d, 'EXPLOITS', 54, 262, 24, PAL.inkMuted, true);
          txt(d, '1', 340, 212, 92, blue);
          txt(d, 'SHELL CORP', 340, 262, 24, PAL.inkMuted, true);
          txt(d, '$122M', 600, 212, 76, rose);
          txt(d, 'WIRED', 600, 262, 24, PAL.inkMuted, true);
          box(d, 38, 320, (w - 76) * p, 10, 5, blue);
          txt(d, 'DISCOVERING HOW...', 38, 392, 26, PAL.ink, true);
        });
      }),
    ],
    cues: [
      { t: 0.14, type: 'whoosh', gain: 0.45 },
      { t: c122, type: 'stamp', gain: 0.55 },
      { t: cQuanta, type: 'click', gain: 0.5 },
      { t: cSpoofed, type: 'type', gain: 0.5 },
      { t: cWire, type: 'whoosh', gain: 0.55 },
      { t: c99, type: 'cash', gain: 0.55 },
      { t: cCaught, type: 'stamp', gain: 0.6 },
    ],
    qualityCues: [
      { id: 'invoice-billed', at: c122, by: c122 + 0.5, bounds: [500, 780, 420, 240] },
      { id: 'supplier-link', at: cQuanta, by: cQuanta + 0.65, bounds: [100, 990, 820, 200] },
      { id: 'spoof-check', at: cSpoofed, by: cSpoofed + 0.6, bounds: [530, 670, 390, 200] },
      { id: 'wire-redirect', at: cWire, by: cWire + 0.7, bounds: [580, 740, 350, 340] },
      { id: 'payout-caught', at: cCaught, by: cCaught + 0.6, bounds: [80, 1060, 850, 180] },
    ],
  };
});
