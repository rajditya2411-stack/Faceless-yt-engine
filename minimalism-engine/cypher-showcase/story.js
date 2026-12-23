import { withCamera } from '../core/camera.js';
import { hostStage, kineticCaption } from '../core/dexon-stage.js';
import {
  beforeAfter, benchmarkComparison, releaseBrief, repoInspection, sourceVerdict, workflowTrace,
} from '../core/dexon-widgets.js';
import { FONT, PAL, fitText } from '../core/draw.js';
import { bootEngine } from '../core/engine.js';
import { seg } from '../core/math.js';
import { L, Wd, lineWords } from '../core/timing.js';

const body = { x: 104, y: 608, w: 790 };
const caption = { x: 106, y: 1300, w: 782 };

function heading(ctx, text, y = 518) {
  fitText(ctx, text, body.x, y, body.w, `800 64px ${FONT.display}`);
}

bootEngine(screenshot => {
  const repo = screenshot('repo');
  const hook = kineticCaption(lineWords(0));
  const checkAt = Wd('check', 4);
  const beats = [
    {
      id: 'opening',
      cue: 'Need',
      bounds: [100, 1210, 800, 150],
      captionOwner: 'motion',
      draw(ctx, time) {
        hostStage(ctx);
        hook(ctx, time, caption);
      },
    },
    {
      id: 'release',
      cue: 'added',
      trans: 'curtain',
      draw(ctx, time, progress) {
        heading(ctx, 'What changed', 543);
        releaseBrief(ctx, { ...body, y: 665 }, {
          source: 'Astral / 20 Aug 2024',
          title: 'Unified Python packaging',
          detail: 'Adds project tools and Python installs',
          progress,
        });
      },
    },
    {
      id: 'repo',
      cue: 'Python',
      bounds: [80, 580, 830, 480],
      draw(ctx, time, progress) {
        heading(ctx, 'Find it in the README');
        repoInspection(ctx, repo, { ...body, h: 410 }, {
          focus: [11, 38, 274, 29],
          progress,
          source: 'GitHub / astral-sh/uv',
        });
      },
    },
    {
      id: 'benchmark',
      cue: 'check',
      bounds: [80, 590, 830, 430],
      draw(ctx, time, progress) {
        heading(ctx, 'Read the setup first');
        benchmarkComparison(ctx, body, {
          unit: 'items/s',
          maximum: 50,
          vendor: { label: 'Vendor result (sample)', value: 40 },
          test: { label: 'DEXON test (sample)', value: 32 },
          caveat: 'Sample runs · different machines',
          progress,
        });
      },
    },
    {
      id: 'workflow',
      cue: 'Run',
      bounds: [80, 580, 830, 440],
      draw(ctx, time, progress) {
        heading(ctx, 'Example workflow');
        workflowTrace(ctx, body, {
          artifact: 'Project / Python 3.12',
          command: 'uv python install 3.12',
          result: 'Python 3.12 available',
          review: 'Project still needs to select that version',
          progress,
          reviewProgress: seg(time, checkAt, checkAt + 0.35),
        });
      },
    },
    {
      id: 'comparison',
      cue: 'After',
      draw(ctx, time, progress) {
        heading(ctx, 'Example project state', 551);
        beforeAfter(ctx, { ...body, y: 665 }, {
          before: '3.12 missing',
          after: '3.12 available',
          progress,
        });
      },
    },
    {
      id: 'verdict',
      cue: 'Use',
      trans: 'curtain',
      bounds: [90, 1060, 820, 240],
      draw(ctx, time, progress) {
        hostStage(ctx);
        sourceVerdict(ctx, { ...body, y: 1087 }, {
          source: 'DEXON verdict / Astral release',
          verdict: 'Use it to get another Python version.',
          caveat: 'Select that version for your project.',
          progress,
        });
      },
    },
  ];

  const qualityCues = [];
  const shots = beats.map((beat, index) => {
    const cue = Wd(beat.cue, index);
    const end = cue + (beat.id === 'workflow' ? 0.62 : 0.42);
    qualityCues.push({
      id: `${beat.id}-change`, at: cue, by: end, bounds: beat.bounds ?? [80, 640, 830, 270],
    });
    return {
      id: beat.id,
      at: index ? L(index) : 0,
      trans: beat.trans,
      transDur: 0.22,
      captionOwner: beat.captionOwner,
      cam: index === 0 || index === beats.length - 1
        ? { x: 508, y: 960, drift: 0 }
        : { x: 518, y: 934, zoom: 1.035, drift: 0 },
      draw(ctx, localTime, duration, time, camera) {
        ctx.fillStyle = PAL.bg;
        ctx.fillRect(0, 0, 1080, 1920);
        withCamera(ctx, camera, 1, () => beat.draw(ctx, time, seg(time, cue, end)));
      },
    };
  });
  qualityCues.push({ id: 'workflow-review', at: checkAt, by: checkAt + 0.35, bounds: [80, 910, 830, 100] });
  return { shots, cues: [], qualityCues };
}, { screenshots: true });
