import { bootEngine } from '../core/engine.js';
import { withCamera } from '../core/camera.js';
import { L, Wd } from '../core/timing.js';
import { PAL, FONT, rr, setPalette } from '../core/draw.js';
import { swissCanvas, editorialCard } from '../core/motion_graphics.js';

const teal = '#167966', blue = '#3971bb';
const ease = x => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3;
function label(c, value, x, y, size = 28, color = PAL.ink, mono = false) {
  c.textAlign = 'left';
  c.fillStyle = color;
  c.font = `800 ${size}px ${mono ? FONT.mono : FONT.display}`;
  c.fillText(value, x, y);
}
function fill(c, x, y, w, h, r, color) {
  if (w <= 0) return;
  rr(c, x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}
function card(c, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = blue;
  c.beginPath();
  c.moveTo(0, 0); c.lineTo(71, 0); c.lineTo(98, 27);
  c.lineTo(98, 123); c.lineTo(0, 123); c.closePath(); c.fill();
  for (let j = 0; j < 5; j++) fill(c, 13 + j * 15, 10, 8, 22, 2, '#bdf0e5');
  label(c, '4 GB', 10, 93, 26, '#fff', true);
  c.restore();
}
function bird(c, x, y, scale, wing, chip = true) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.beginPath();
  c.ellipse(-40, 18, 177, 70, -.21, 0, Math.PI * 2);
  c.fillStyle = '#75899e'; c.fill();
  c.beginPath();
  c.moveTo(-130, 18); c.lineTo(-241, 79); c.lineTo(-108, 65); c.fill();
  c.beginPath(); c.ellipse(82, -30, 52, 78, .35, 0, Math.PI * 2);
  c.fillStyle = '#446e75'; c.fill();
  c.beginPath(); c.arc(120, -79, 46, 0, Math.PI * 2);
  c.fillStyle = '#657b91'; c.fill();
  c.beginPath(); c.moveTo(154, -96); c.lineTo(200, -81);
  c.lineTo(156, -70); c.fillStyle = '#c27c5d'; c.fill();
  c.beginPath(); c.arc(132, -90, 7, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.arc(134, -90, 3.5, 0, Math.PI * 2); c.fillStyle = '#162238'; c.fill();
  c.save(); c.translate(-35, -4); c.rotate(wing);
  c.beginPath(); c.moveTo(54, -8);
  c.bezierCurveTo(20, -89, -56, -123, -201, -107);
  c.bezierCurveTo(-173, -59, -122, 11, -33, 38);
  c.quadraticCurveTo(28, 43, 54, -8);
  c.fillStyle = '#aab9c9'; c.fill();
  c.strokeStyle = '#dce5ed'; c.lineWidth = 3;
  for (let j = 0; j < 4; j++) {
    c.beginPath(); c.moveTo(-160 + j * 23, -96);
    c.quadraticCurveTo(-134 + j * 20, -42, -103 + j * 17, -16); c.stroke();
  }
  c.restore();
  c.strokeStyle = '#c27c5d'; c.lineWidth = 5;
  for (const px of [-42, 4]) {
    c.beginPath(); c.moveTo(px, 72); c.lineTo(px + 17, 98); c.lineTo(px + 35, 98); c.stroke();
  }
  if (chip) card(c, -18, 89, .27);
  c.restore();
}
function track(c, x, y, width, name, progress, color, status) {
  label(c, name, x, y, 25, PAL.ink, true);
  fill(c, x, y + 34, width, 27, 13, PAL.border);
  fill(c, x, y + 34, width * progress, 27, 13, color);
  label(c, status, x, y + 113, status.includes('%') ? 44 : 26, PAL.ink);
}
const route = [[180, 1010], [266, 955], [357, 982], [451, 895], [542, 808], [640, 834], [740, 738], [850, 706]];
function point(progress) {
  const i = Math.min(route.length - 2, Math.floor(progress * (route.length - 1)));
  const f = progress * (route.length - 1) - i;
  return route[i].map((v, j) => v + (route[i + 1][j] - v) * f);
}
function page(c, t, heading, sub, dark = false) {
  setPalette(dark ? 'obsidianEmerald' : 'coolAlabaster');
  swissCanvas(c, t, { step: 78 });
  label(c, heading, 104, 465, 67);
  label(c, sub, 107, 523, 24, PAL.inkMuted || PAL.ink, true);
}
function hero(c, t) {
  page(c, t, 'Pigeon vs. broadband', 'SOUTH AFRICA   /   SEPTEMBER 2009');
  editorialCard(c, 103, 590, 838, 516, 1, {}, (d, w) => {
    for (let i = 0; i < 6; i++) fill(d, 40 + i * 17, 95 + i * 50, w - 130 - i * 20, 2, 1, PAL.border);
    bird(d, 440, 259 - Math.sin(t * 4) * 19, 1.43, Math.sin(t * 8) * .18);
    label(d, 'WINSTON', 30, 456, 25, PAL.ink, true);
  });
  const p = ease(t / .55);
  label(c, '4 GB', 116, 1202, 76, teal);
  label(c, '4%', 590, 1202, 76, blue);
  fill(c, 116, 1225, 342 * p, 7, 3, teal);
  fill(c, 590, 1225, 342 * p, 7, 3, blue);
  label(c, 'CARD COPIED', 119, 1274, 23, PAL.ink, true);
  label(c, 'ONLINE TRANSFER', 593, 1274, 23, PAL.ink, true);
}
bootEngine(() => {
  const cues = [Wd('telkom', 1), Wd('memory', 2), Wd('released', 3), Wd('copied', 4), Wd('four', 4)];
  const shot = (id, line, zoom, draw) => ({
    id, at: line ? L(line) : 0, cam: { x: 505, y: 866, zoom: 1, to: {zoom, y: 905} },
    draw(c, lt, dur, t, cam) { withCamera(c, cam, 1, () => draw(c, lt, dur, t)); },
  });
  return { shots: [
    shot('S01', 0, 1.047, (c, lt) => hero(c, lt)),
    shot('S02', 1, 1.04, (c, lt, dur, t) => {
      page(c, lt, 'A slow connection', 'HOWICK  /  AN IT COMPANY WAITS');
      editorialCard(c, 103, 590, 838, 677, 1, {}, d => {
        label(d, 'HOWICK OFFICE', 52, 72, 25, PAL.ink, true);
        fill(d, 53, 129, 510, 270, 19, '#26374c');
        fill(d, 77, 151, 462, 220, 10, '#e6edf3');
        label(d, 'SENDING FILE', 109, 231, 30, '#26374c', true);
        for (let j = 0; j < 10; j++) fill(d, 109 + j * 37, 270, 26, 38, 5, j === Math.floor(lt * 2) % 10 ? blue : '#c7d5df');
        fill(d, 276, 402, 75, 55, 5, '#75899e');
        fill(d, 224, 452, 180, 16, 7, '#75899e');
        fill(d, 603, 285, 152, 79, 12, '#b9c8d5');
        for (let j = 0; j < 4; j++) fill(d, 625 + j * 31, 320, 9, 9, 4, j < 2 ? teal : '#edf3f6');
        fill(d, 565, 326, 38 * ease((t - cues[0]) / .4), 3, 1, blue);
        label(d, 'TELKOM ADSL', 52, 592, 32, PAL.ink, true);
      });
    }),
    shot('S03', 2, 1.06, (c, lt, dur, t) => {
      page(c, lt, 'Four gigabytes', 'A MEMORY CARD STRAPPED TO WINSTON');
      bird(c, 535, 821, 1.7, -.08 + Math.sin(lt * 4) * .06, false);
      const p = ease((t - cues[1]) / .7);
      card(c, 172 + 340 * p, 940 + 35 * p, 1.9 - 1.53 * p);
      fill(c, 117, 1170, 798, 2, 1, PAL.border);
      label(c, p > .94 ? 'CARD ATTACHED' : 'MEMORY CARD', 120, 1255, 33);
    }),
    shot('S04', 3, 1.042, (c, lt, dur, t) => {
      page(c, lt, 'Two routes. One file.', 'HOWICK → HILLCREST   /   ABOUT 50 MILES');
      editorialCard(c, 103, 572, 838, 526, 1, {}, d => {
        for (let j = 0; j < 11; j++) {
          fill(d, 26, 40 + j * 42, 785, 1, 0, PAL.border);
          fill(d, 30 + j * 75, 28, 1, 463, 0, PAL.border);
        }
      });
      const p = .05 + .95 * ease((t - cues[2]) / 3.8);
      for (const [fraction, shade, width] of [[1, '#a6b9cb', 3], [p, teal, 7]]) {
        c.beginPath(); c.moveTo(...route[0]);
        for (let j = 1; j < route.length && j / (route.length - 1) < fraction; j++) c.lineTo(...route[j]);
        c.lineTo(...point(fraction)); c.strokeStyle = shade; c.lineWidth = width; c.stroke();
      }
      const [x, y] = point(p);
      bird(c, x, y - 19, .26, Math.sin(lt * 14) * .32);
      label(c, 'HOWICK', 137, 1059, 20, PAL.ink, true);
      label(c, 'HILLCREST', 695, 657, 20, PAL.ink, true);
      track(c, 113, 1171, 812, 'ADSL TRANSFER STARTED', .025 * ease(lt / dur), blue, 'IN PROGRESS');
    }),
    shot('S05', 4, 1.045, (c, lt, dur, t) => {
      page(c, lt, 'The finish line', 'FLIGHT + COPYING TIME', true);
      label(c, '02:06:57', 106, 749, 146, '#b5ebdc', true);
      track(c, 109, 877, 796, 'WINSTON   /   MEMORY CARD', .72 + .28 * ease((t - cues[3]) / .52), '#78d7bf', t >= cues[3] + .4 ? '100%' : 'COPYING');
      track(c, 109, 1110, 796, 'TELKOM    /   BROADBAND', .025 + .015 * ease((t - cues[4]) / .38), '#82abff', t >= cues[4] ? '4%' : 'IN PROGRESS');
    }),
    shot('S06', 5, 1.025, (c, lt) => hero(c, lt + 1)),
  ], cues: [
    { t: .14, type: 'whoosh', gain: .45 },
    { t: cues[1], type: 'click', gain: .55 },
    { t: cues[2], type: 'whoosh', gain: .58 },
    { t: cues[3], type: 'bell', gain: .58 },
  ], qualityCues: [
    { id: 'card-seated', at: cues[1], by: cues[1] + .72, bounds: [150, 920, 500, 240] },
    { id: 'departure', at: cues[2], by: cues[2] + 1.2, bounds: [130, 700, 750, 360] },
    { id: 'copy-complete', at: cues[3], by: cues[3] + .54, bounds: [110, 880, 800, 150] },
  ] };
});
