import { PAL, FONT } from './theme.js';
import { clamp01, drawOffsetPlate, widgetEntrance } from './motion.js';

export function editorialField(ctx, { x, y, w, h }, { light = false } = {}) {
  ctx.save();
  ctx.strokeStyle = light ? PAL.ruleLight : PAL.ruleDark;
  ctx.fillStyle = light ? PAL.paper : PAL.matte;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.globalAlpha = light ? 0.65 : 0.42;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + h);
  ctx.lineTo(x + 20, y + 20);
  ctx.lineTo(x + w, y + 20);
  ctx.stroke();
  ctx.restore();
}

export function evidencePlate(ctx, rect, { label, text, note, light = true, active = false, size = 62 }) {
  const { x, y, w, h } = rect;
  const signal = light ? PAL.burnt : PAL.signal;
  ctx.recordEchoPanel?.(rect);
  drawOffsetPlate(ctx, x, y, w, h, light ? PAL.ivory : PAL.ink,
    active ? signal : (light ? PAL.ruleLight : PAL.ruleDark), light ? PAL.ruleLight : PAL.ink, 8);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `500 23px ${FONT.mono}`;
  ctx.fillStyle = signal;
  if (label) ctx.fillText(label, x + 30, y + 35, w - 60);
  ctx.fillStyle = light ? PAL.paperText : PAL.ivory;
  ctx.font = `900 ${size}px ${FONT.display}`;
  ctx.fillText(text, x + 30, y + h * 0.57, w - 60);
  if (note) {
    ctx.fillStyle = light ? PAL.mutedLight : PAL.mutedDark;
    ctx.font = `600 25px ${FONT.reading}`;
    ctx.fillText(note, x + 30, y + h - 26, w - 60);
  }
  ctx.restore();
}

export function evidenceStack(ctx, rect, { rows, progress = 0, selected = -1 }) {
  const gap = 12;
  const rowHeight = (rect.h - gap * (rows.length - 1)) / rows.length;
  rows.forEach((row, i) => {
    const box = { x: rect.x, y: rect.y + i * (rowHeight + gap), w: rect.w, h: rowHeight };
    const reject = row.filtered ? clamp01(progress * rows.length - i) : 0;
    ctx.save();
    ctx.globalAlpha = 1 - reject * 0.43;
    evidencePlate(ctx, box, { label: row.label, text: row.text, light: selected === i, active: selected === i, size: 34 });
    if (reject > 0) {
      ctx.fillStyle = PAL.signal;
      ctx.fillRect(box.x + 30, box.y + rowHeight * 0.57, (box.w - 60) * reject, 3);
    }
    ctx.restore();
  });
}

export function editorialPayoff(ctx, { rect, t, lead, first, final, accent = '', accentAt }) {
  const { x, y, w, h } = rect;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (t < first.at) {
    ctx.font = `800 76px ${FONT.display}`;
    ctx.fillStyle = PAL.ivory;
    ctx.fillText(lead, x + 30, y + h * 0.5, w - 60);
  } else {
    ctx.font = `800 70px ${FONT.display}`;
    ctx.fillStyle = PAL.ivory;
    ctx.fillText(first.text, x + 30, y + h * 0.25, w - 60);
    const plate = { x, y: y + h * 0.42, w, h: h * 0.55 };
    widgetEntrance(ctx, plate, (t - final.at) / 0.24, (c) => {
      c.fillStyle = PAL.ivory;
      c.fillRect(plate.x, plate.y, plate.w, plate.h);
      c.font = `900 96px ${FONT.display}`;
      const width = plate.w - 60;
      const full = c.measureText(final.text).width;
      if (accent && t >= accentAt && final.text.endsWith(accent)) {
        const prefixWidth = c.measureText(final.text.slice(0, -accent.length)).width;
        const scale = Math.min(1, width / full);
        c.fillStyle = PAL.signal;
        c.fillRect(plate.x + 30 + prefixWidth * scale, plate.y + plate.h * 0.23,
          (full - prefixWidth) * scale + 10, plate.h * 0.55);
      }
      c.fillStyle = PAL.paperText;
      c.fillText(final.text, plate.x + 30, plate.y + plate.h / 2, width);
    }, { axis: 'x' });
  }
  ctx.restore();
}
