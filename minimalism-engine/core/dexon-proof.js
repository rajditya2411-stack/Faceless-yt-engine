import { DEXON_STYLES } from './dexon-captions.js';
import { captionList } from './captions.js';
import { FONT, PAL } from './draw.js';

// Compare the same frame under each preset. Prefer the requested still times,
// then fall back to a spoken phrase if the only still was a motion title.
export function captionProof(times) {
  const pages = captionList();
  if (!pages.length) return null;
  const samples = times.filter(t => pages.some(page => page.s <= t && t < page.e));
  if (!samples.length) samples.push((pages[0].s + pages[0].e) / 2);
  const rows = samples.length <= 5 ? samples :
    [0, 1, 2, 3, 4].map(i => samples[Math.round(i * (samples.length - 1) / 4)]);
  const sheet = document.createElement('canvas');
  const canvas = document.getElementById('cv');
  const width = 480, height = 270, gap = 16;
  sheet.width = gap + DEXON_STYLES.length * (width + gap);
  sheet.height = 70 + rows.length * (height + gap);
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = PAL.bgCard;
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.imageSmoothingQuality = 'high';
  DEXON_STYLES.forEach((mode, col) => {
    const x = gap + col * (width + gap);
    ctx.fillStyle = PAL.accent;
    ctx.font = `700 23px ${FONT.mono}`;
    ctx.fillText(`0${col + 1}  /  ${mode.toUpperCase()}`, x, 44);
    rows.forEach((t, row) => {
      window.OP.previewCaptions(t, mode);
      const is16x9 = canvas.height > 1000 && Math.abs(window.OP.gatewayTrace?.().active_rect?.[1] ?? 0) > 100;
      if (is16x9) {
        ctx.drawImage(canvas, 0, 656.25, 1080, 607.5, x, 70 + row * (height + gap), width, height);
      } else {
        ctx.drawImage(canvas, 0, 1280, 1080, 320, x, 70 + row * (height + gap), width, height);
      }
    });
  });
  return sheet.toDataURL('image/png');
}
