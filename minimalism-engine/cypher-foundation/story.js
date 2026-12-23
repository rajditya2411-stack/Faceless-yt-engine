import { FONT, PAL } from '../core/draw.js';
import { withCamera } from '../core/camera.js';
import { bootEngine } from '../core/engine.js';
import { seg } from '../core/math.js';
import { Wd } from '../core/timing.js';

bootEngine(() => {
  const revealAt = Wd('produce', 0);
  return {
    shots: [{
      id: 'foundation',
      at: 0,
      cam: { zoom: 1.06, drift: 0, punches: [{ at: revealAt, zoom: 0.015, dur: 0.24 }] },
      draw(ctx, time, duration, globalTime, camera) {
        withCamera(ctx, camera, 1, () => {
          ctx.fillStyle = PAL.evidenceSurface;
          ctx.fillRect(96, 552, 824, 490);

          ctx.fillStyle = PAL.evidenceInk;
          ctx.font = `700 28px ${FONT.mono}`;
          ctx.fillText('DEXON', 144, 641);
          ctx.font = `800 84px ${FONT.display}`;
          ctx.fillText('Show me', 144, 800);
          ctx.fillText('the output.', 144, 904);

          ctx.fillStyle = PAL.accent;
          ctx.fillRect(144, 933, 450 * seg(time, revealAt, revealAt + 0.24), 11);
        });
      },
    }],
    cues: [],
    qualityCues: [{ id: 'output-emphasis', at: revealAt, by: revealAt + 0.24, bounds: [110, 910, 510, 60] }],
  };
});
