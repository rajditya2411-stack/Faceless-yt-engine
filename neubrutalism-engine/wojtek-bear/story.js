import { bootEngine } from '../core/engine.js';
import { clamp, ez } from '../core/math.js';
import { PAL, FONT, brutalBox, circle, fitText, line, poly, setPalette } from '../core/draw.js';
import { L, Wd } from '../core/timing.js';
import { withCamera } from '../core/camera.js';
import {
  brutalCanvas,
  progressBar,
  bezierConnector,
  tickerStrip,
  transition,
} from '../core/motion_graphics.js';

const GOLD = '#F59E0B';
const CORAL = '#FF5E6C';
const CYAN = '#19D3DA';
const LIME = '#A6F750';
const INK = '#111111';
const CREAM = '#FFFDF5';
const DARK = '#141625';
const BROWN = '#8B5A2B';

function txt(c, value, x, y, w, size, color = INK, align = 'left') {
  fitText(c, value, x, y, w, `900 ${size}px ${FONT.display}`, color, align);
}

function mono(c, value, x, y, w, size, color = INK, align = 'left') {
  fitText(c, value, x, y, w, `700 ${size}px ${FONT.mono}`, color, align);
}

function plate(c, x, y, w, h, color, sx = 8, sy = 8) {
  brutalBox(c, x, y, w, h, 14, color, { shadowX: sx, shadowY: sy, lw: 4.5 });
}

function stamp(c, label, x, y, bg, fg, p) {
  if (p <= 0.02) return;
  const s = 1.3 - 0.3 * ez.out3(clamp(p));
  c.save();
  c.translate(x, y);
  c.rotate(-0.07);
  c.scale(s, s);
  plate(c, -165, -36, 330, 72, bg, 6, 6);
  txt(c, label, 0, 12, 300, 32, fg, 'center');
  c.restore();
}

function drawBearEmblem(c, x, y, scale = 1, corporal = true) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  circle(c, -68, -72, 32, BROWN, INK, 4.5);
  circle(c, 68, -72, 32, BROWN, INK, 4.5);
  circle(c, -68, -72, 14, '#D97706', INK, 2.5);
  circle(c, 68, -72, 14, '#D97706', INK, 2.5);

  circle(c, 0, -16, 86, BROWN, INK, 4.5);
  brutalBox(c, -42, -8, 84, 54, 24, '#D6A87C', { shadowX: 0, shadowY: 0, lw: 3.5 });
  poly(c, [[-14, 2], [14, 2], [0, 20]], INK, INK, 2);
  circle(c, -30, -34, 8, INK, INK, 1);
  circle(c, 30, -34, 8, INK, INK, 1);

  if (corporal) {
    for (let i = 0; i < 2; i++) {
      const cy = 92 + i * 24;
      line(c, [[-44, cy + 16], [0, cy], [44, cy + 16]], GOLD, 8);
    }
  }
  c.restore();
}

function drawShellCrate(c, x, y, w, h) {
  c.save();
  c.translate(x, y);
  plate(c, 0, 0, w, h, '#92400E', 8, 8);
  line(c, [[0, h * 0.34], [w, h * 0.34]], INK, 4.5);
  line(c, [[0, h * 0.68], [w, h * 0.68]], INK, 4.5);
  for (let i = 0; i < 3; i++) {
    const sx = w * 0.25 + i * (w * 0.25);
    brutalBox(c, sx - 18, -36, 36, 36, 6, GOLD, { shadowX: 3, shadowY: 0, lw: 4 });
    poly(c, [[sx - 18, -36], [sx, -64], [sx + 18, -36]], CORAL, INK, 4);
  }
  plate(c, w * 0.16, h * 0.36, w * 0.68, 52, CREAM, 4, 4);
  txt(c, '100 LBS // AMMO', w * 0.5, h * 0.36 + 36, w * 0.6, 26, INK, 'center');
  c.restore();
}

function page(c, t, title, sub, dark = false) {
  setPalette(dark ? 'midnightArcade' : 'classicArcade');
  brutalCanvas(c, t, { grid: true });
  plate(c, 92, 330, 840, 128, dark ? '#1E293B' : CREAM, 8, 8);
  txt(c, title, 122, 396, 780, 44, dark ? CREAM : INK);
  mono(c, sub, 122, 434, 780, 20, dark ? CYAN : '#475569');
}

bootEngine(() => {
  const cCorporal = Wd('corporal', 0);
  const cAdopted = Wd('adopted', 1);
  const cWojtek = Wd('wojtek', 1);
  const cEnlisted = Wd('enlisted', 2);
  const cSerial = Wd('serial', 2);
  const cHauled = Wd('hauled', 3);
  const cDropping = Wd('dropping', 3);
  const cEmblem = Wd('emblem', 4);
  const cZoo = Wd('zoo', 4);
  const cEyes = Wd('eyes', 5);

  const drawS01 = (c, lt, t) => {
    page(c, lt, 'CORPORAL WOJTEK', 'WWII // POLISH 2ND CORPS', false);
    const pStamp = clamp((t - cCorporal) / 0.35);

    plate(c, 92, 490, 840, 560, GOLD);
    plate(c, 124, 522, 776, 496, CREAM, 6, 6);
    drawBearEmblem(c, 512, 700, 1.35, true);
    txt(c, 'OFFICIAL WWII CORPORAL', 512, 925, 700, 38, INK, 'center');
    stamp(c, 'ENLISTED 1942', 705, 610, CORAL, CREAM, pStamp);

    tickerStrip(c, lt, ['SYRIAN BROWN BEAR', '22ND ARTILLERY', 'OFFICIAL CORPORAL'], {
      y: 1095,
      h: 95,
      bg: INK,
      fg: LIME,
    });
  };

  const drawS02 = (c, lt, t) => {
    page(c, lt, 'APRIL 1942 // IRAN', 'RESCUED & ADOPTED CUB', true);
    const pRoute = clamp((t - cAdopted) / 1.1);
    const pName = clamp((t - cWojtek) / 0.35);

    // Source node: Hamadan, Iran
    plate(c, 92, 490, 840, 210, '#1E293B');
    mono(c, 'NODE 01 // HAMADAN, IRAN', 124, 538, 760, 20, CYAN);
    txt(c, 'ORPHANED BROWN BEAR CUB', 124, 608, 760, 40, CREAM);
    txt(c, 'FOUND BY POLISH SOLDIERS', 124, 662, 760, 28, GOLD);

    // Inked vertical connector from Iran -> 22nd Artillery
    bezierConnector(c, { x: 512, y: 700 }, { x: 512, y: 790 }, pRoute, {
      color: GOLD,
      width: 6,
      arrow: true,
    });

    // Destination node: 22nd Artillery
    const arrived = pRoute >= 0.85;
    plate(c, 92, 790, 840, 430, arrived ? GOLD : '#1E293B');
    drawBearEmblem(c, 265, 1005, 0.95, false);
    txt(c, 'NODE 02 // ADOPTED', 430, 880, 460, 28, arrived ? INK : CYAN);
    txt(c, '22ND ARTILLERY', 430, 945, 460, 42, arrived ? INK : CREAM);
    stamp(c, 'NAME: WOJTEK', 660, 1105, CORAL, CREAM, pName);
  };

  const drawS03 = (c, lt, t) => {
    page(c, lt, 'NO PETS ON SHIPS', 'SOLUTION: ENLIST THE BEAR', false);
    const pTransfer = clamp((lt - 1.2) / 1.4);
    const pEnlist = clamp((t - cEnlisted) / 0.35);
    const pSerial = clamp((t - cSerial) / 0.35);

    // Left: Ship ban
    plate(c, 92, 490, 380, 560, '#FEE2E2');
    txt(c, 'NAVY RULE', 120, 556, 320, 30, CORAL);
    txt(c, 'PETS', 120, 650, 320, 58, INK);
    txt(c, 'BANNED', 120, 720, 320, 58, CORAL);
    stamp(c, 'DENIED', 282, 920, INK, CORAL, 1);

    // Right: Army enlistment
    const arrived = pTransfer >= 0.9;
    plate(c, 552, 490, 380, 560, arrived ? LIME : CREAM);
    txt(c, 'ARMY RECORD', 580, 556, 320, 30, INK);
    txt(c, 'PRIVATE', 580, 650, 320, 46, INK);
    txt(c, 'WOJTEK', 580, 710, 320, 50, INK);
    if (pSerial > 0.15) {
      plate(c, 580, 770, 320, 86, CREAM, 4, 4);
      mono(c, 'SERIAL #0042-PL', 740, 822, 290, 22, INK, 'center');
    }
    stamp(c, 'APPROVED', 742, 950, INK, LIME, pEnlist);

    // Inked connector + moving WOJTEK pass across the split
    bezierConnector(c, { x: 472, y: 690 }, { x: 552, y: 690 }, pTransfer, {
      color: INK,
      width: 6,
      arrow: true,
    });
    if (pTransfer > 0.05 && pTransfer < 0.95) {
      const px = 410 + 170 * ez.out3(pTransfer);
      plate(c, px, 645, 130, 52, GOLD, 4, 4);
      mono(c, 'ENLIST', px + 65, 678, 110, 20, INK, 'center');
    }

    plate(c, 92, 1085, 840, 145, INK);
    txt(c, 'OFFICIAL PAY, RANK & RATIONS', 512, 1172, 760, 34, GOLD, 'center');
  };

  const drawS04 = (c, lt, t) => {
    page(c, lt, 'MONTE CASSINO 1944', 'HEAVY ARTILLERY RESUPPLY', true);
    const pHaul = clamp((t - cHauled) / 1.1);
    const pDrop = clamp((t - cDropping) / 0.35);

    // Top: Supply chain connector (DEPOT -> WOJTEK -> BATTERY)
    plate(c, 92, 490, 250, 120, GOLD, 6, 6);
    txt(c, 'AMMO DEPOT', 217, 560, 220, 26, INK, 'center');

    bezierConnector(c, { x: 342, y: 550 }, { x: 412, y: 550 }, clamp(pHaul * 2), {
      color: LIME,
      width: 6,
      arrow: true,
    });

    plate(c, 412, 490, 220, 120, pHaul > 0.3 ? LIME : '#1E293B', 6, 6);
    txt(c, 'WOJTEK', 522, 560, 190, 28, pHaul > 0.3 ? INK : CREAM, 'center');

    bezierConnector(c, { x: 632, y: 550 }, { x: 702, y: 550 }, clamp((pHaul - 0.3) * 2), {
      color: LIME,
      width: 6,
      arrow: true,
    });

    plate(c, 702, 490, 230, 120, pDrop > 0.2 ? CYAN : '#1E293B', 6, 6);
    txt(c, 'GUN LINE', 817, 560, 200, 28, pDrop > 0.2 ? INK : CREAM, 'center');

    // Center: 100 LB crate + progress bar
    plate(c, 92, 645, 840, 405, '#1E293B');
    drawShellCrate(c, 282, 735, 460, 190);
    progressBar(c, 132, 975, 760, 42, pHaul, { fill: LIME });

    plate(c, 92, 1085, 840, 145, pDrop > 0.3 ? LIME : GOLD);
    txt(
      c,
      pDrop > 0.3 ? 'ZERO CRATES DROPPED' : `HAULING ${Math.round(pHaul * 100)} LB SHELLS`,
      512,
      1172,
      760,
      38,
      INK,
      'center'
    );
  };

  const drawS05 = (c, lt, t) => {
    page(c, lt, 'PROMOTED CORPORAL', 'OFFICIAL UNIT EMBLEM -> ZOO', false);
    const pEmb = clamp((t - cEmblem) / 0.4);
    const pZoo = clamp((t - cZoo) / 0.45);

    plate(c, 92, 490, 840, 340, GOLD);
    drawBearEmblem(c, 265, 660, 1.0, true);
    txt(c, '22ND ARTILLERY', 430, 600, 460, 44, INK);
    txt(c, 'OFFICIAL EMBLEM', 430, 665, 460, 40, CORAL);
    if (pEmb > 0.2) {
      plate(c, 430, 710, 440, 72, INK, 4, 4);
      txt(c, 'RANK: CORPORAL ^^', 650, 756, 400, 28, LIME, 'center');
    }

    // Timeline connector from 1944 Emblem -> Edinburgh Zoo
    bezierConnector(c, { x: 512, y: 830 }, { x: 512, y: 920 }, pZoo, {
      color: INK,
      width: 6,
      arrow: true,
    });

    plate(c, 92, 920, 840, 300, pZoo > 0.4 ? CYAN : CREAM);
    mono(c, 'POST-WAR RETIREMENT', 130, 980, 760, 22, INK);
    txt(c, 'EDINBURGH ZOO', 130, 1065, 760, 56, INK);
    txt(c, 'SCOTLAND // HERO WELCOME', 130, 1140, 760, 32, '#1E293B');
  };

  const drawS06 = (c, lt, t) => {
    page(c, lt, 'AT THE FRONT LINES', 'NOBODY BELIEVED THEIR EYES', true);
    const pEyes = clamp((t - cEyes) / 0.35);

    plate(c, 92, 490, 840, 740, GOLD);
    plate(c, 124, 522, 776, 676, DARK, 6, 6);
    drawBearEmblem(c, 512, 765, 1.45, true);
    stamp(c, 'CPL. WOJTEK', 512, 1075, CORAL, CREAM, pEyes);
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
      { t: 0.1, type: 'slam' },
      { t: cCorporal, type: 'pop' },
      { t: cAdopted, type: 'click' },
      { t: cWojtek, type: 'slam' },
      { t: cEnlisted, type: 'slam' },
      { t: cHauled, type: 'whoosh' },
      { t: cDropping, type: 'pop' },
      { t: cEmblem, type: 'slam' },
      { t: cEyes, type: 'boom' },
    ],
    shots: [
      shot('S01', 0, 1.045, 890, (c, lt, dur, t) => drawS01(c, lt, t)),
      shot('S02', 1, 1.045, 890, (c, lt, dur, t) => {
        if (lt < 0.32) {
          transition(c, 'shutterWipe', lt / 0.32, (ctx) => drawS01(ctx, 3.6, t), (ctx) => drawS02(ctx, lt, t));
        } else {
          drawS02(c, lt, t);
        }
      }),
      shot('S03', 2, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.32) {
          transition(c, 'slide', lt / 0.32, (ctx) => drawS02(ctx, 7.0, t), (ctx) => drawS03(ctx, lt, t));
        } else {
          drawS03(c, lt, t);
        }
      }),
      shot('S04', 3, 1.045, 890, (c, lt, dur, t) => {
        if (lt < 0.32) {
          transition(c, 'shutterWipe', lt / 0.32, (ctx) => drawS03(ctx, 6.3, t), (ctx) => drawS04(ctx, lt, t));
        } else {
          drawS04(c, lt, t);
        }
      }),
      shot('S05', 4, 1.04, 890, (c, lt, dur, t) => {
        if (lt < 0.32) {
          transition(c, 'slide', lt / 0.32, (ctx) => drawS04(ctx, 7.5, t), (ctx) => drawS05(ctx, lt, t));
        } else {
          drawS05(c, lt, t);
        }
      }),
      shot('S06', 5, 1.05, 890, (c, lt, dur, t) => {
        if (lt < 0.3) {
          transition(c, 'comicIris', lt / 0.3, (ctx) => drawS05(ctx, 5.6, t), (ctx) => drawS06(ctx, lt, t));
        } else {
          drawS06(c, lt, t);
        }
      }),
    ],
  };
});
