import { withCamera } from '../core/camera.js';
import { FONT, PAL } from '../core/draw.js';
import { bootEngine } from '../core/engine.js';
import { seg } from '../core/math.js';
import { drawScreenshot } from '../core/screenshots.js';
import { L, Wd } from '../core/timing.js';

const beats = [
  { id: 'repo', source: 'GitHub / astral-sh/uv', title: 'Who installs Python?', cue: 'manage', focus: [11, 38, 274, 29] },
  { id: 'blog', source: 'Astral / release blog', title: 'The install command', cue: 'command', focus: [181, 45, 173, 29] },
];

bootEngine(screenshot => {
  const shots = [];
  const qualityCues = [];
  for (const [index, beat] of beats.entries()) {
    const asset = screenshot(beat.id);
    const cue = Wd(beat.cue, index);
    const bounds = { x: 92, y: 623, w: 827, h: 438 };
    shots.push({
      id: beat.id,
      at: index ? L(index) : 0,
      cam: { x: 521, y: 940, zoom: 1.05, drift: 0 },
      draw(ctx, localTime, duration, time, camera) {
        withCamera(ctx, camera, 1, () => {
          ctx.fillStyle = PAL.ink;
          ctx.font = `800 64px ${FONT.display}`;
          ctx.fillText(beat.title, 92, 521);
          drawScreenshot(ctx, asset, bounds, {
            focus: beat.focus,
            progress: seg(time, cue, cue + 0.42),
            source: beat.source,
          });
        });
      },
    });
    qualityCues.push({
      id: `${beat.id}-source-detail`,
      at: cue,
      by: cue + 0.42,
      bounds: [70, 600, 875, 470],
    });
  }
  return { shots, cues: [], qualityCues };
}, { screenshots: true });
