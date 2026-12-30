import { bootEngine } from '../core/engine.js';
import { clamp, ez, lerp } from '../core/math.js';
import { PAL, FONT, brutalBox, fitText, line, rr, setPalette } from '../core/draw.js';
import { L, Wd } from '../core/timing.js';
import { withCamera } from '../core/camera.js';
import { brutalCanvas } from '../core/motion_graphics.js';

const AMBER = '#da881f';
const DARK = '#141625';
const PAPER = '#fff2cf';
const INK = '#15141a';
const WATER = '#54d9f3';

function text(c, value, x, y, width, size, color = INK, align = 'left') {
  fitText(c, value, x, y, width, `900 ${size}px ${FONT.display}`, color, align);
}

function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function plate(c, x, y, w, h, color) {
  brutalBox(c, x, y, w, h, 12, color, { shadowX: 9, shadowY: 9, lw: 5 });
}

function drum(c, x, y, w, h, level = 1, liquid = AMBER, cut = false) {
  c.save();
  c.translate(x, y);
  c.scale(w / 240, h / 320);
  plate(c, 10, 10, 220, 300, cut ? DARK : '#9c5941');
  c.save();
  rr(c, 22, 28, 196, 264, 15);
  c.clip();
  if (cut) {
    rect(c, 22, 292 - 264 * level, 196, 264 * level, liquid);
    if (level > 0.02) rect(c, 22, 292 - 264 * level, 196, 6, PAPER);
  } else {
    rect(c, 34, 28, 28, 264, '#bf7955');
    rect(c, 178, 28, 40, 264, '#733d34');
  }
  c.restore();
  for (const hoop of [56, 246]) {
    plate(c, 0, hoop, 240, 20, '#34343f');
  }
  plate(c, 89, 111, 62, 56, '#ffe344');
  text(c, '△', 120, 154, 52, 39, INK, 'center');
  c.restore();
}

function warehouse(c) {
  rect(c, 0, 280, 1080, 1010, '#20304a');
  for (const x of [84, 364, 644, 924]) {
    rect(c, x, 300, 14, 900, '#3d536f');
    line(c, [[x, 1190], [540 + (x - 540) * 2.2, 1770]], '#43566e', 5);
  }
  rect(c, 0, 1180, 1080, 18, '#121723');
}

function rack(c, marked = false) {
  for (const y of [470, 755]) {
    for (const x of [120, 345, 570, 795]) {
      if (!marked || x !== 570 || y !== 755) drum(c, x, y, 145, 220);
    }
    rect(c, 76, y + 220, 920, 27, '#090e1a');
    rect(c, 76, y + 220, 920, 6, '#7d8c9f');
  }
}

function field(c, dark = false) {
  setPalette(dark ? 'midnightArcade' : 'classicArcade');
  brutalCanvas(c, 0, { grid: 90 });
}

bootEngine(() => {
  const cue = {
    million: Wd('million', 0), share: Wd('percent', 1), reserve: Wd('reserve', 1),
    move: Wd('snuck', 2), shack: Wd('shack', 2), drain: Wd('siphoned', 3),
    barrels: Wd('barrels', 3), water: Wd('water', 3), back: Wd('stacked', 3), weight: Wd('weight', 4),
    arrests: Wd('arrests', 4), canada: Wd('Canada', 4), usa: Wd('United', 4),
  };
  const progress = (t, at, duration) => ez.out3(clamp((t - at) / duration, 0, 1));
  const framing = {
    S02_Reserve: { from: { y: 900, zoom: 1.11 }, to: { zoom: 1 } },
    S03_Transfer: { from: { x: 505, zoom: 1.06 }, to: { x: 575, zoom: 1.06 } },
    S04_Cutaway: { from: { zoom: 1 }, to: { y: 925, zoom: 1.09 } },
    S06_Inspection: { from: { zoom: 1 }, to: { y: 945, zoom: 1.08 } },
  };
  return {
    shots: [
      { id: 'S01_Hook', at: 0, draw(c, lt, dur, t) {
        field(c);
        text(c, 'THE MAPLE SYRUP HEIST', 100, 425, 870, 66);
        text(c, '$18.7 MILLION', 100, 565, 870, 116, '#ab382c');
        const open = progress(t, cue.million, 0.7);
        drum(c, 310, 620, 460, 640, 0.8 - 0.18 * open, AMBER, true);
        if (open > 0) plate(c, 650, 1050, 260, 94, '#ffe344');
        if (open > 0.3) text(c, 'STOLEN', 780, 1118, 225, 54, INK, 'center');
      }},
      { id: 'S02_Reserve', at: L(1), trans: 'slide', transDur: 0.32, draw(c, lt, dur, t) {
        warehouse(c);
        rack(c);
        const share = progress(t, cue.share, 0.6);
        plate(c, 110, 340, 424, 110, '#ffe344');
        text(c, share > 0.3 ? 'OVER 70%' : 'QUEBEC', 144, 415, 350, 78);
        if (t >= cue.reserve - 1.2) {
          const close = progress(t, cue.reserve - 1.2, 0.65);
          rect(c, 0, 1030, 1080, 230 * close, '#111a2b');
          text(c, 'STRATEGIC RESERVE', 540, 1176, 860, 75, PAPER, 'center');
        }
      }},
      { id: 'S03_Transfer', at: L(2), draw(c, lt, dur, t) {
        rect(c, 0, 515, 1080, 490, '#c6e0ce');
        rect(c, 0, 993, 1080, 126, '#5c7180');
        for (let i = 0; i < 16; i++) {
          const x = i * 74;
          const y = 598 + (i % 4) * 38;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x - 42, 980); c.lineTo(x + 54, 980);
          c.closePath(); c.fillStyle = i % 2 ? '#72938b' : '#52796e'; c.fill();
        }
        plate(c, 88, 673, 258, 312, '#33445c');
        rect(c, 145, 780, 136, 210, DARK);
        plate(c, 750, 763, 227, 221, '#8e5440');
        line(c, [[727, 767], [863, 690], [1000, 767]], INK, 18);
        text(c, 'WAREHOUSE', 86, 471, 430, 58);
        if (t >= cue.shack - 0.7) text(c, 'SUGAR SHACK', 990, 694, 350, 50, INK, 'right');
        const transfer = ez.inout3(clamp((t - cue.move) / Math.max(1, cue.shack - cue.move + 0.4), 0, 1));
        const x = lerp(163, 799, transfer);
        rect(c, x - 10, 1054, 150, 19, INK);
        drum(c, x, 854, 130, 194);
      }},
      { id: 'S04_Cutaway', at: L(3), draw(c, lt, dur, t) {
        const draining = progress(t, cue.drain, 2.4);
        const filling = progress(t, cue.water, 0.78);
        const wet = t >= cue.water;
        const level = wet ? 0.06 + 0.83 * filling : 0.9 - 0.84 * draining;
        drum(c, 287, 540, 506, 714, level, wet ? WATER : AMBER, true);
        text(c, wet ? 'WATER IN' : 'SYRUP OUT', 540, 434, 895, 112, wet ? WATER : '#ffd072', 'center');
        if (t >= 22.1 && !wet) {
          const scale = t < cue.barrels ? 'NEARLY 3,000 TONS' : '9,571 BARRELS';
          text(c, scale, 540, 512, 850, 52, PAPER, 'center');
        }
        if (wet) text(c, 'SAME BARREL', 540, 508, 850, 56, PAPER, 'center');
        if (!wet && draining > 0.1 && draining < 0.98) {
          rect(c, 545, 1220, 15, 83, AMBER);
          plate(c, 386, 1294, 342, 28, AMBER);
        }
      }},
      { id: 'S05_Return', at: cue.back - 0.12, trans: 'shutterWipe', transDur: 0.28, draw(c, lt, dur, t) {
        field(c, true);
        warehouse(c);
        rack(c, true);
        const slot = progress(t, cue.back, 0.7);
        drum(c, lerp(425, 570, slot), lerp(1010, 755, slot), lerp(210, 145, slot), lerp(285, 220, slot));
        plate(c, 135, 346, 550, 105, PAPER);
        text(c, 'BACK IN THE RESERVE', 168, 420, 480, 54);
      }},
      { id: 'S06_Inspection', at: L(4), draw(c, lt, dur, t) {
        text(c, 'JULY 2012', 108, 446, 830, 76);
        const tilt = progress(t, cue.weight, 0.65);
        const left = 900 + 81 * tilt;
        const right = 900 - 81 * tilt;
        plate(c, 453, 905, 164, 253, '#46516b');
        line(c, [[304, left + 8], [776, right + 8]], INK, 20);
        drum(c, 191, left - 330, 226, 330, 0.88, AMBER, true);
        drum(c, 663, right - 330, 226, 330, 0.88, WATER, true);
        text(c, 'SYRUP', 304, 1039, 280, 58, INK, 'center');
        text(c, 'WATER', 776, 1039, 280, 58, INK, 'center');
        if (tilt > 0.2) {
          plate(c, 177, 1170, 718, 105, '#ff786e');
          text(c, 'WEIGHT MISMATCH', 536, 1244, 655, 66, INK, 'center');
        }
      }},
      { id: 'S07_Arrests', at: cue.arrests - 0.1, trans: 'comicIris', transDur: 0.29, draw(c, lt, dur, t) {
        field(c, true);
        text(c, 'ARRESTS', 105, 566, 880, 152, PAPER);
        line(c, [[205, 740], [205, 1120]], '#a0b2cc', 10);
        for (const [label, start, y] of [['CANADA', cue.canada, 752], ['UNITED STATES', cue.usa, 1010]]) {
          const p = progress(t, start, 0.35);
          plate(c, 158, y, 98, 98, p > 0.2 ? '#ffe344' : '#495674');
          text(c, label, 305, y + 78, 650, 88, p > 0.2 ? PAPER : '#9caac5');
        }
      }},
      { id: 'S08_Loop', at: L(5), draw(c, lt, dur, t) {
        field(c);
        text(c, 'THE MAPLE SYRUP HEIST', 100, 425, 870, 66);
        text(c, '$18.7 MILLION', 100, 565, 870, 116, '#ab382c');
        drum(c, 310, 620, 460, 640, 0.05 + 0.75 * clamp(lt / Math.max(0.1, dur - 0.25), 0, 1), AMBER, true);
      }},
    ].map(shot => {
      const cam = framing[shot.id];
      if (!cam) return shot;
      return {
        ...shot,
        cam,
        draw(c, lt, dur, t, view) {
          field(c, shot.id === 'S02_Reserve' || shot.id === 'S04_Cutaway');
          withCamera(c, view, 1, () => shot.draw(c, lt, dur, t));
        },
      };
    }),
    cues: [
      { t: cue.million, type: 'slam', gain: 0.5 },
      { t: cue.move, type: 'whoosh', gain: 0.28 },
      { t: cue.drain, type: 'click', gain: 0.32 },
      { t: cue.water, type: 'pop', gain: 0.48 },
      { t: cue.back, type: 'slam', gain: 0.42 },
      { t: cue.weight, type: 'thump', gain: 0.46 },
      { t: cue.canada, type: 'click', gain: 0.38 },
      { t: cue.usa, type: 'click', gain: 0.38 },
    ],
    qualityCues: [
      { id: 'drain', at: cue.drain, by: cue.drain + 1.3, bounds: [300, 540, 480, 710] },
      { id: 'refill', at: cue.water, by: cue.water + 0.66, bounds: [300, 540, 480, 710] },
      { id: 'return', at: cue.back, by: cue.back + 0.66, bounds: [425, 755, 330, 540] },
      { id: 'weigh', at: cue.weight, by: cue.weight + 0.64, bounds: [130, 530, 805, 745] },
    ],
  };
});
