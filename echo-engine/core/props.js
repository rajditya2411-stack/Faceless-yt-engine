import { PAL, FONT } from './theme.js';
import { clamp01, drawOffsetPlate } from './motion.js';

function drawProp(ctx, rect, draw) {
  ctx.save();
  try {
    ctx.translate(rect.x, rect.y);
    ctx.scale(rect.w / 320, rect.h / 320);
    draw(ctx);
  } finally {
    ctx.restore();
  }
}

function write(ctx, text, x, y, size = 22, color = PAL.ivory, width = 255) {
  if (!text) return;
  ctx.font = `600 ${size}px ${FONT.reading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, width);
}

export function createPhoneProp(defaults = {}) {
  return (ctx, rect, state = defaults) => drawProp(ctx, rect, (c) => {
    const { message = 'Hey, free later?', status = 'delivered', timestamp = '2:14 PM', evidenceId = '' } = {...defaults, ...state};
    drawOffsetPlate(c, 3, 3, 308, 308, PAL.ink, PAL.ivory, PAL.burnt, 6);
    c.fillStyle = PAL.matte;
    c.fillRect(17, 45, 280, 240);
    c.fillStyle = PAL.ruleDark;
    c.fillRect(132, 23, 54, 5);
    c.fillStyle = PAL.ivory;
    c.fillRect(32, 92, 250, 82);
    write(c, evidenceId, 32, 68, 14, PAL.mutedDark);
    write(c, message, 48, 132, 24, PAL.paperText, 218);
    write(c, timestamp, 33, 210, 18, PAL.ivory);
    write(c, status.toUpperCase(), 33, 250, 15, PAL.signal);
  });
}

export function createBrainProp(defaults = {}) {
  const outline = new Path2D('M157 76 C129 41 82 55 70 82 C35 83 24 123 39 145 C14 176 39 210 64 213 C68 253 116 265 157 237 C189 266 241 254 247 222 C284 224 301 188 280 159 C301 130 271 93 250 91 C228 53 190 49 157 76 Z');
  const folds = new Path2D('M72 104 Q100 77 120 105 T117 143 Q150 154 137 183 M64 184 Q87 158 107 179 T101 218 M193 96 Q182 133 221 126 T258 144 M173 173 Q209 141 219 181 T250 201 M180 202 Q198 227 215 213');
  return (ctx, rect, state = defaults) => drawProp(ctx, rect, (c) => {
    const { cueState = 'enter', activeMarker = 0 } = {...defaults, ...state};
    c.save();
    c.translate(8, 9);
    c.fillStyle = PAL.burnt;
    c.fill(outline);
    c.restore();
    c.fillStyle = PAL.ivory;
    c.fill(outline);
    c.strokeStyle = PAL.ink;
    c.lineWidth = 5;
    c.stroke(outline);
    c.stroke(folds);
    c.fillStyle = PAL.ink;
    c.fillRect(154, 85, 5, 141);
    [[93,139], [215,106], [193,195]].forEach(([x,y], i) => {
      c.fillStyle = i === activeMarker && cueState !== 'dim' ? PAL.burnt : PAL.mutedDark;
      c.fillRect(x - 6, y - 6, 12, 12);
    });
  });
}

export function createClockProp(defaults = {}) {
  return (ctx, rect, state = defaults) => drawProp(ctx, rect, (c) => {
    const { minutes = 0 } = {...defaults, ...state};
    c.lineWidth = 5;
    c.strokeStyle = PAL.ivory;
    c.beginPath();
    c.arc(160, 160, 142, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = PAL.mutedDark;
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      c.beginPath();
      c.moveTo(160 + Math.cos(angle) * 117, 160 + Math.sin(angle) * 117);
      c.lineTo(160 + Math.cos(angle) * 132, 160 + Math.sin(angle) * 132);
      c.stroke();
    }
    const a = minutes / 60 * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = PAL.signal;
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(160, 160);
    c.lineTo(160 + 104 * Math.cos(a), 160 + 104 * Math.sin(a));
    c.stroke();
  });
}

export function createPaperKitProp() {
  return (ctx, rect) => drawProp(ctx, rect, (c) => {
    drawOffsetPlate(c, 18, 22, 265, 260, PAL.ivory, PAL.ink, PAL.burnt, 16);
    c.fillStyle = PAL.ruleLight;
    for (let y = 95; y < 240; y += 34) c.fillRect(40, y, 190, 4);
  });
}

export function createStampProp(defaults = {}) {
  return (ctx, rect, state = defaults) => drawProp(ctx, rect, (c) => {
    const { progress = 0 } = {...defaults, ...state};
    const y = 54 + 42 * clamp01(progress);
    drawOffsetPlate(c, 104, y, 112, 103, PAL.signal, PAL.ink, PAL.matte, 8);
    drawOffsetPlate(c, 47, y + 88, 225, 62, PAL.ivory, PAL.ink, PAL.burnt, 8);
  });
}

export function createMagnifierProp() {
  return (ctx, rect) => drawProp(ctx, rect, (c) => {
    c.strokeStyle = PAL.signal;
    c.lineWidth = 14;
    c.beginPath();
    c.arc(125, 122, 86, 0, Math.PI * 2);
    c.moveTo(184, 186);
    c.lineTo(291, 290);
    c.stroke();
  });
}

export function createNotificationLightProp(defaults = {}) {
  return (ctx, rect, state = defaults) => drawProp(ctx, rect, (c) => {
    const { active = false } = {...defaults, ...state};
    drawOffsetPlate(c, 26, 78, 250, 150, PAL.matte, PAL.mutedDark, PAL.ink, 8);
    c.fillStyle = active ? PAL.signal : PAL.ruleDark;
    c.fillRect(55, 108, 52, 52);
    write(c, active ? 'NEW' : 'IDLE', 135, 135, 38);
  });
}
