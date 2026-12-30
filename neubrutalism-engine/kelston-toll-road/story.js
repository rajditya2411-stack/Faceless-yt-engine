// Video 33 — The Man Who Built His Own Private Toll Road (Neubrutalism Engine)
import { clamp, lerp, seg, ez } from '../core/math.js';
import { PAL, INK_W, FONT, rr, brutalBox, comicStarburst, setPalette } from '../core/draw.js';
import { withCamera } from '../core/camera.js';
import { GROUND_Y, drawCityWorld } from '../core/world.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

// ── Bespoke Story Entities ──────────────────────────────────────────────────

registerEntity('tollBoothGate', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 860;
  const openP = clamp(o.openP ?? 0);
  const docInk = '#111111';

  ctx.save();
  ctx.translate(x, y);

  // Farmland grass & gravel road strip
  brutalBox(ctx, -380, 95, 760, 120, 14, '#A6F750', { shadowX: 10, shadowY: 10, lw: INK_W, ink: docInk });
  brutalBox(ctx, -180, 95, 360, 120, 0, '#4A525A', { shadowX: 0, shadowY: 0, lw: 3, ink: docInk });

  // Toll booth kiosk
  brutalBox(ctx, -290, -145, 190, 240, 14, '#19D3DA', { shadowX: 10, shadowY: 10, lw: INK_W, ink: docInk });
  // Roof overhang
  brutalBox(ctx, -312, -180, 234, 46, 10, '#E8FF2A', { shadowX: 8, shadowY: 8, lw: INK_W, ink: docInk });
  // Window
  brutalBox(ctx, -262, -108, 134, 90, 8, '#FFFDF5', { shadowX: 0, shadowY: 0, lw: 3.5, ink: docInk });
  ctx.fillStyle = docInk;
  ctx.font = `900 32px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.price || '£2 TOLL', -195, -63);

  // Striped barrier arm lifting on openP
  ctx.save();
  ctx.translate(-90, 20);
  ctx.rotate(lerp(0, -0.78, ez.back(openP)));
  brutalBox(ctx, 0, -14, 340, 28, 6, '#FF5E6C', { shadowX: 6, shadowY: 6, lw: 3.5, ink: docInk });
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(34 + i * 76, -10, 32, 20);
  }
  ctx.restore();

  // Post
  brutalBox(ctx, -110, -20, 44, 115, 8, '#E8FF2A', { shadowX: 6, shadowY: 6, lw: 3.5, ink: docInk });

  ctx.restore();
});

registerEntity('landslideHazard', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 780;
  const hitP = clamp(o.hitP ?? 1);
  const dy = lerp(-180, 0, ez.in2(hitP));

  ctx.save();
  ctx.translate(x, y + dy);

  // Chunky boulders blocking road
  const rocks = [
    { rx: -110, ry: 20, r: 68, col: '#6E7780' },
    { rx: 10, ry: -10, r: 84, col: '#4A525A' },
    { rx: 120, ry: 25, r: 62, col: '#8A8478' },
  ];
  rocks.forEach((rk) => {
    ctx.beginPath();
    ctx.arc(rk.rx + 8, rk.ry + 8, rk.r, 0, Math.PI * 2);
    ctx.fillStyle = '#111111';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rk.rx, rk.ry, rk.r, 0, Math.PI * 2);
    ctx.fillStyle = rk.col;
    ctx.fill();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = INK_W;
    ctx.stroke();
  });

  // A431 CLOSED sign
  if (hitP > 0.4) {
    brutalBox(ctx, -165, -130, 330, 68, 12, '#FF5E6C', { shadowX: 8, shadowY: 8, lw: INK_W, ink: '#111111' });
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `900 32px ${FONT.display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A431 CLOSED', 0, -96);
  }

  ctx.restore();
});

registerEntity('bypassRoadMap', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 610;
  const drawP = clamp(o.drawP ?? 1);
  const docInk = '#111111';

  ctx.save();
  ctx.translate(x, y);
  brutalBox(ctx, -410, -190, 820, 380, 16, '#FFFDF5', { shadowX: 10, shadowY: 10, lw: INK_W, ink: docInk });

  // Green farmland patch
  brutalBox(ctx, -370, -145, 740, 290, 12, '#A6F750', { shadowX: 0, shadowY: 0, lw: 3, ink: docInk });

  // Long 14-mile detour arc (coral dashed)
  ctx.save();
  ctx.strokeStyle = '#FF5E6C';
  ctx.lineWidth = 10;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.moveTo(-290, 60);
  ctx.bezierCurveTo(-240, -130, 240, -130, 290, 60);
  ctx.stroke();
  ctx.restore();

  // Short 365m private shortcut (cyan straight bar)
  const endX = lerp(-290, 290, ez.out3(drawP));
  ctx.strokeStyle = docInk;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-290, 60);
  ctx.lineTo(endX, 60);
  ctx.stroke();

  ctx.strokeStyle = '#19D3DA';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-290, 60);
  ctx.lineTo(endX, 60);
  ctx.stroke();

  // Labels
  brutalBox(ctx, -135, -125, 270, 50, 10, '#FF5E6C', { shadowX: 5, shadowY: 5, lw: 3, ink: docInk });
  ctx.fillStyle = '#FFFDF5';
  ctx.font = `900 22px ${FONT.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('14-MILE DETOUR', 0, -100);

  brutalBox(ctx, -155, 80, 310, 50, 10, '#E8FF2A', { shadowX: 5, shadowY: 5, lw: 3, ink: docInk });
  ctx.fillStyle = docInk;
  ctx.fillText('365M BYPASS · £150K', 0, 105);

  ctx.restore();
});

// ── Story Timeline ───────────────────────────────────────────────────────────

function buildStory() {
  const S = [];
  const CUES = [];
  const QC = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const qcue = (id, at, by, bounds) => QC.push({ id, at: +at.toFixed(3), by: +by.toFixed(3), bounds });
  const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));

  // SHOT 1 (0.00 - 3.47s): HOOK — Private Toll Road Across Farmland
  {
    const st = cut(0);
    const privAt = Wd('private', 0) - st;
    const farmAt = Wd('farmland', 0) - st;
    cue(st + 0.03, 'click', { gain: 0.75 });
    cue(st + privAt, 'slam', { gain: 0.95 });
    cue(st + farmAt, 'pop', { gain: 0.85 });
    qcue('s01_toll_gate', st + privAt, st + privAt + 0.45, [140, 620, 800, 480]);

    add({
      id: 'S01',
      at: st,
      cam: {
        from: { x: 540, y: 900, zoom: 1.03 },
        to: { x: 540, y: 930, zoom: 1.12 },
        drift: 0.45,
        punches: [{ at: privAt, zoom: 0.12, dur: 0.30 }],
        shakes: [{ at: privAt, trauma: 0.75, dur: 0.40, freq: 22 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 01 · PRIVATE TOLL' });

        MG.kineticSlam(ctx, [
          { text: 'HE BUILT HIS OWN', color: PAL.ink },
          { text: 'PRIVATE TOLL ROAD', color: PAL.ink, bg: PAL.yellow },
        ], 540, 415, seg(lt, 0.02, 0.42), { size: 54, mode: 'highlight' });

        const openP = seg(lt, privAt, privAt + 0.45);
        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'tollBoothGate', { x: 540, y: 880, openP, price: '£2 TOLL' }, t);
        });

        if (openP > 0.1) {
          comicStarburst(ctx, 815, 575, 98, 60, 12, PAL.coral, 0.12, INK_W);
          ctx.fillStyle = '#FFFDF5';
          ctx.font = `900 28px ${FONT.display}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('£2 / CAR', 815, 575);
        }
      },
    });
  }

  // SHOT 2 (3.47 - 12.05s): 2014 Bath Landslide & 14-Mile Detour
  {
    const st = cut(1);
    const slideAt = Wd('landslide', 1) - st;
    const detAt = Wd('14-mile', 1) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + slideAt, 'boom', { gain: 1.0 });
    cue(st + detAt, 'pop', { gain: 0.85 });
    qcue('s02_landslide', st + slideAt, st + slideAt + 0.50, [220, 620, 640, 420]);

    add({
      id: 'S02',
      at: st,
      cam: {
        from: { x: 500, y: 920, zoom: 0.98 },
        to: { x: 555, y: 950, zoom: 1.08 },
        drift: 0.45,
        punches: [{ at: slideAt, zoom: 0.10, dur: 0.30 }],
        shakes: [{ at: slideAt, trauma: 0.85, dur: 0.45, freq: 24 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        const wip = seg(lt, 0, 0.22);

        drawCityWorld(ctx, cam, t, {
          timeOfDay: lt > slideAt ? 'alert' : 'day',
          buildings: [
            { x: -80, w: 220, h: 700, style: 'grey', seed: 11 },
            { x: 165, w: 230, h: 830, style: 'cyan', seed: 22, sign: 'BATH' },
            { x: 420, w: 230, h: 660, style: 'yellow', seed: 33, sign: 'A431' },
            { x: 675, w: 230, h: 870, style: 'coral', seed: 44, sign: '2014' },
            { x: 925, w: 220, h: 720, style: 'grey', seed: 55 },
          ],
          cars: [{ startX: 120, speed: 150, dir: 1, y: GROUND_Y + 215, color: PAL.yellow }],
          onForeground() {
            const hitP = seg(lt, slideAt - 0.15, slideAt + 0.30);
            if (hitP > 0.02) {
              drawEntity(ctx, 'landslideHazard', { x: 540, y: 860, hitP }, t);
            }
          },
        });

        MG.hudHeader(ctx, 'BATH · FEB 2014', 'A431 LANDSLIDE', seg(lt, 0.1, 0.45), { tagBg: PAL.coral });
        MG.tickerStrip(ctx, 0, 1275, 1080, 60, t, ['A431 CLOSED', '14-MILE DETOUR', 'FEB 2014 LANDSLIDE'], { bg: PAL.ink, color: PAL.yellow });

        if (wip < 1) {
          MG.transition(ctx, 'shutterWipe', wip, null, null);
        }
      },
    });
  }

  // SHOT 3 (12.05 - 20.43s): £150,000 365-Meter Bypass Map + Split Compare
  {
    const st = cut(2);
    const spendAt = Wd('150,000', 2) - st;
    const bypassAt = Wd('bypass', 2) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + spendAt, 'click', { gain: 0.85 });
    cue(st + bypassAt, 'pop', { gain: 0.95 });
    qcue('s03_bypass_map', st + bypassAt, st + bypassAt + 0.55, [110, 420, 820, 420]);

    add({
      id: 'S03',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.0 },
        to: { x: 540, y: 940, zoom: 1.10 },
        drift: 0.45,
        punches: [{ at: bypassAt, zoom: 0.09, dur: 0.28 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 74, hudBar: true, tag: 'FILE // 02 · THE 365M BYPASS' });

        const buildP = seg(lt, spendAt, bypassAt + 0.6);

        withCamera(ctx, cam, 1.02, () => {
          drawEntity(ctx, 'bypassRoadMap', { x: 520, y: 590, drawP: buildP }, t);
        });

        withCamera(ctx, cam, 1.05, () => {
          MG.brutalWindow(ctx, 90, 830, 840, 430, seg(lt, 0.15, 0.5), {
            title: 'MIKE WATTS // BYPASS SPEC',
            headerCol: PAL.cyan,
            bg: '#FFFDF5',
          }, (c, bw) => {
            MG.splitCompare(c, 24, 18, bw - 48, 225, seg(lt, 0.25, 0.75), {
              left: { tag: 'COUNCIL DETOUR', big: '14 MI', sub: 'GRIDLOCKED', bg: PAL.coral, headerBg: PAL.yellow, valSize: 64 },
              right: { tag: 'FARM BYPASS', big: '365M', sub: '£150,000 BUILD', bg: PAL.lime, headerBg: PAL.cyan, valSize: 64 },
              mid: 'VS',
            });
            MG.progressBar(c, 28, 275, bw - 56, 40, buildP, {
              fill: PAL.cyan,
              label: `BYPASS BUILT ${Math.round(buildP * 100)}%`,
            });
          });
        });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 4 (20.43 - 26.62s): August 2014 Opening Without Council Permission (£2/car)
  {
    const st = cut(3);
    const permAt = Wd('permission', 3) - st;
    const twoAt = Wd('two', 3) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + permAt, 'slam', { gain: 0.95 });
    cue(st + twoAt, 'pop', { gain: 0.9 });
    qcue('s04_no_permit', st + twoAt, st + twoAt + 0.50, [110, 420, 820, 620]);

    add({
      id: 'S04',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.02 },
        to: { x: 540, y: 950, zoom: 1.11 },
        drift: 0.45,
        punches: [{ at: twoAt, zoom: 0.10, dur: 0.30 }],
        shakes: [{ at: permAt, trauma: 0.7, dur: 0.38, freq: 22 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 03 · AUG 2014 OPENING' });

        MG.kineticSlam(ctx, [
          { text: 'OPENED 24/7 · NO PERMIT', color: '#111111', bg: PAL.coral },
        ], 540, 405, seg(lt, 0.04, 0.42), { size: 50, mode: 'highlight' });

        withCamera(ctx, cam, 1.03, () => {
          drawEntity(ctx, 'tollBoothGate', { x: 520, y: 745, openP: seg(lt, twoAt - 0.2, twoAt + 0.4), price: '£2.00' }, t);
          if (lt > permAt) {
            comicStarburst(ctx, 800, 560, 96, 58, 11, PAL.yellow, -0.1, INK_W);
            ctx.fillStyle = '#111111';
            ctx.font = `900 24px ${FONT.display}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('24 / 7', 800, 560);
          }
        });

        MG.checklistGrid(ctx, 90, 1060, 840, 215, seg(lt, 0.15, 0.85), {
          title: 'AUGUST 2014 OPERATIONS',
          cols: 4,
          rows: 1,
          filled: lt > twoAt ? 1.0 : 0.5,
          activeColor: PAL.lime,
          headerBg: PAL.yellow,
        });
      },
    });
  }

  // SHOT 5 (26.62 - 32.67s): 100,000+ Drivers & Highway Reopened
  {
    const st = cut(4);
    const kAt = Wd('100,000', 4) - st;
    const toreAt = Wd('tore', 4) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + kAt, 'boing', { gain: 0.9 });
    cue(st + toreAt, 'slam', { gain: 0.95 });
    qcue('s05_100k_drivers', st + kAt, st + kAt + 0.55, [90, 440, 840, 680]);

    add({
      id: 'S05',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.03 },
        to: { x: 540, y: 950, zoom: 1.13 },
        drift: 0.45,
        punches: [{ at: kAt, zoom: 0.11, dur: 0.30 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 76, hudBar: true, tag: 'FILE // 04 · 100,000+ DRIVERS' });

        withCamera(ctx, cam, 1.04, () => {
          MG.miniTelemetry(ctx, 90, 505, 840, 420, seg(lt, 0.1, 0.7), {
            title: 'PRIVATE TOLL THROUGHPUT',
            label: 'TOTAL GRATEFUL DRIVERS',
            kpiText: '100,000+',
            badge: lt > toreAt ? 'TORN DOWN' : 'ACTIVE',
            accent: lt > toreAt ? PAL.coral : PAL.lime,
            bars: [0.3, 0.52, 0.74, 0.9, 1.0],
            donutPct: 1.0,
          });

          if (lt > toreAt - 0.15) {
            MG.alertBubble(ctx, 680, 1020, 'A431 REOPENED!', seg(lt, toreAt - 0.15, toreAt + 0.25), { bg: PAL.yellow });
          }
        });

        MG.tickerStrip(ctx, 0, 1220, 1080, 60, t, ['100,000+ CARS', '£2 PER TRIP', 'HIGHWAY REOPENED'], { bg: '#111111', color: PAL.lime });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 6 (32.67 - 35.69s): PAYOFF & LOOP — Commuters Happily Paid £2
  {
    const st = cut(5);
    const hapAt = Wd('happily', 5) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + hapAt, 'click', { gain: 0.9 });
    qcue('s06_payoff_loop', st + hapAt, st + hapAt + 0.45, [160, 460, 760, 600]);

    add({
      id: 'S06',
      at: st,
      cam: {
        from: { x: 540, y: 930, zoom: 1.08 },
        to: { x: 540, y: 905, zoom: 1.02 },
        drift: 0.45,
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 05 · WORTH EVERY PENNY' });

        MG.kineticSlam(ctx, [
          { text: '£2 TO SKIP', color: PAL.ink },
          { text: '14 MILES OF TRAFFIC', color: PAL.ink, bg: PAL.lime },
        ], 540, 415, seg(lt, 0.03, 0.42), { size: 52, mode: 'highlight' });

        withCamera(ctx, cam, 1.03, () => {
          drawEntity(ctx, 'tollBoothGate', { x: 540, y: 890, openP: 1, price: '£2 PAID' }, t);
        });

        MG.tickerStrip(ctx, 0, 1265, 1080, 60, t, ['100,000+ DRIVERS', '365M SHORTCUT', '£2 A TRIP'], { bg: PAL.ink, color: PAL.lime });
      },
    });
  }

  return {
    title: 'The Man Who Built His Own Private Toll Road',
    palette: 'classicArcade',
    shots: S,
    cues: CUES,
    qualityCues: QC,
  };
}

bootEngine(buildStory);
