// Video 32 — The Worker Caught Skipping Work for Six Years (Minimalism Engine)
import { clamp, lerp, seg, ez } from '../core/math.js';
import { PAL, FONT, rr, line, setPalette } from '../core/draw.js';
import { withCamera } from '../core/camera.js';
import { GROUND_Y, drawCityWorld } from '../core/world.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

// ── Bespoke Story Entities (Swiss 2.5px ink + clean editorial geometry) ───────

registerEntity('emptyOfficeDesk', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 900;
  const w = o.w ?? 580;
  const h = o.h ?? 360;
  const alertP = clamp(o.alertP ?? 0);

  ctx.save();
  ctx.translate(x, y);

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(18, 20, 24, 0.08)';
  rr(ctx, -w / 2 + 16, h / 2 - 18, w - 32, 34, 17);
  ctx.fill();

  // Desk legs
  ctx.fillStyle = '#4A525A';
  ctx.fillRect(-w / 2 + 44, -20, 22, h / 2 + 12);
  ctx.fillRect(w / 2 - 66, -20, 22, h / 2 + 12);

  // Empty chair behind desk
  rr(ctx, -78, -148, 156, 130, 14);
  ctx.fillStyle = '#D6D0C4';
  ctx.fill();
  ctx.strokeStyle = '#232528';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Desk top
  rr(ctx, -w / 2, -46, w, 40, 8);
  ctx.fillStyle = '#FAF8F2';
  ctx.fill();
  ctx.stroke();

  // Dust / cobweb indicator + nameplate
  rr(ctx, -130, -92, 260, 44, 8);
  ctx.fillStyle = alertP > 0.4 ? '#E11D48' : '#232528';
  ctx.fill();
  ctx.fillStyle = '#FAF8F2';
  ctx.font = `700 18px ${FONT.mono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.plate || 'J. GARCÍA · DESK 04', 0, -70);

  // Dust motes floating above empty chair
  for (let i = 0; i < 4; i++) {
    const mx = -90 + i * 60 + Math.sin(t * 1.8 + i) * 10;
    const my = -170 + Math.cos(t * 1.4 + i * 2) * 8;
    ctx.fillStyle = 'rgba(74, 82, 90, 0.35)';
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
});

registerEntity('loyaltyMedal', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 620;
  const dropP = clamp(o.dropP ?? 1);
  const dy = lerp(-90, 0, ez.back(dropP));

  ctx.save();
  ctx.translate(x, y + dy);
  ctx.globalAlpha = clamp(dropP * 2);

  // Ribbon
  ctx.fillStyle = '#0047AB';
  ctx.beginPath();
  ctx.moveTo(-42, -120);
  ctx.lineTo(42, -120);
  ctx.lineTo(26, -34);
  ctx.lineTo(-26, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#232528';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Gold medallion
  ctx.beginPath();
  ctx.arc(0, 18, 64, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 18, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#232528';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 26px ${FONT.display}`;
  ctx.fillText('20 YR', 0, 12);
  ctx.font = `700 13px ${FONT.mono}`;
  ctx.fillText('LOYALTY', 0, 36);

  ctx.restore();
});

registerEntity('courtFineDoc', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 650;
  const w = o.w ?? 520;
  const h = o.h ?? 380;
  const stampP = clamp(o.stampP ?? 0);

  ctx.save();
  ctx.translate(x, y);

  // White card on dark obsidian stage
  rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = '#FAF8F2';
  ctx.fill();
  ctx.strokeStyle = '#2DD4A1';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#121418';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 18px ${FONT.mono}`;
  ctx.fillText('FEB 2016 // CÁDIZ COURT ORDER', -w / 2 + 28, -h / 2 + 36);

  ctx.strokeStyle = '#D6D0C4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 28, -h / 2 + 62);
  ctx.lineTo(w / 2 - 28, -h / 2 + 62);
  ctx.stroke();

  ctx.font = `900 54px ${FONT.display}`;
  ctx.fillStyle = '#E11D48';
  ctx.fillText('€27,000', -w / 2 + 28, -h / 2 + 126);

  ctx.font = `700 22px ${FONT.body}`;
  ctx.fillStyle = '#4A525A';
  ctx.fillText('MAXIMUM PENALTY ALLOWED BY LAW', -w / 2 + 28, -h / 2 + 178);

  if (stampP > 0.05) {
    const s = lerp(1.4, 1.0, ez.back(stampP));
    ctx.save();
    ctx.translate(90, 80);
    ctx.rotate(-0.14);
    ctx.scale(s, s);
    rr(ctx, -110, -30, 220, 60, 10);
    ctx.fillStyle = '#2DD4A1';
    ctx.fill();
    ctx.strokeStyle = '#090D0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#090D0B';
    ctx.textAlign = 'center';
    ctx.font = `900 24px ${FONT.display}`;
    ctx.fillText('FINED', 0, 0);
    ctx.restore();
  }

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

  // SHOT 1 (0.00 - 3.50s): HOOK — Empty Desk + 20-Year Loyalty Award
  {
    const st = cut(0);
    const skipAt = Wd('skipped', 0) - st;
    const awardAt = Wd('award', 0) - st;
    cue(st + 0.03, 'whoosh', { gain: 0.7 });
    cue(st + skipAt, 'click', { gain: 0.8 });
    cue(st + awardAt, 'pop', { gain: 0.95 });
    qcue('s01_award_drop', st + awardAt - 0.1, st + awardAt + 0.35, [240, 480, 600, 620]);

    add({
      id: 'S01',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.02 },
        to: { x: 540, y: 940, zoom: 1.10 },
        drift: 0.35,
        punches: [{ at: awardAt, zoom: 0.08, dur: 0.32 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('coolAlabaster');
        MG.swissCanvas(ctx, t, { step: 78, tag: '01 // PAYROLL ANOMALY' });

        MG.kineticHeadline(ctx, ['SKIPPED 6 YEARS', 'WON AN AWARD'], 100, 395, seg(lt, 0.02, 0.48), {
          size: 54,
          highlightIndex: 1,
          highlighter: true,
        });

        withCamera(ctx, cam, 1.02, () => {
          drawEntity(ctx, 'emptyOfficeDesk', { x: 540, y: 960, plate: '6 YEARS · 0 DAYS' }, t);
          drawEntity(ctx, 'loyaltyMedal', { x: 540, y: 690, dropP: seg(lt, 0.45, 1.05) }, t);
        });
      },
    });
  }

  // SHOT 2 (3.50 - 11.09s): Cádiz Water Plant + €37,000/yr Payroll
  {
    const st = cut(1);
    const payAt = Wd('37,000', 1) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.7 });
    cue(st + payAt, 'pop', { gain: 0.9 });
    qcue('s02_payroll_bars', st + payAt, st + payAt + 0.55, [110, 680, 820, 460]);

    add({
      id: 'S02',
      at: st,
      cam: {
        from: { x: 510, y: 930, zoom: 0.98 },
        to: { x: 555, y: 950, zoom: 1.07 },
        drift: 0.35,
        punches: [{ at: payAt, zoom: 0.06, dur: 0.30 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('coolAlabaster');
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'day',
          buildings: [
            { x: -80, w: 220, h: 700, style: 'slate', seed: 10 },
            { x: 160, w: 240, h: 820, style: 'glass', seed: 20, sign: 'CÁDIZ' },
            { x: 420, w: 220, h: 640, style: 'cream', seed: 30 },
            { x: 660, w: 240, h: 860, style: 'glass', seed: 40, sign: 'WATER' },
            { x: 920, w: 220, h: 720, style: 'slate', seed: 50 },
          ],
          cars: [{ startX: 140, speed: 130, dir: 1, y: GROUND_Y + 210 }],
        });

        withCamera(ctx, cam, 1.04, () => {
          MG.hatchedBarCard(ctx, 110, 720, 820, 420, seg(lt, 0.2, 0.85), {
            title: 'CITY PAYROLL // CÁDIZ',
            kpi: '€37,000 / YR',
            badge: 'NO ATTENDANCE',
            bars: [
              { label: 'Y1', val: 1.0 },
              { label: 'Y2', val: 1.0 },
              { label: 'Y3', val: 1.0 },
              { label: 'Y4', val: 1.0 },
              { label: 'Y5', val: 1.0 },
              { label: 'Y6', val: 1.0 },
            ],
          });
        });

        MG.swissTickerStrip(ctx, 0, 1265, 1080, 56, t, ['JOAQUÍN GARCÍA', 'WATER-PLANT SUPERVISOR', '€37,000 / YEAR']);
      },
    });
  }

  // SHOT 3 (11.09 - 17.09s): Two Departments Oversight Blindspot (Dark Obsidian)
  {
    const st = cut(2);
    const assumeAt = Wd('assumed', 2) - st;
    const nobodyAt = Wd('nobody', 2) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.7 });
    cue(st + assumeAt, 'tap', { gain: 0.85 });
    cue(st + nobodyAt, 'click', { gain: 0.9 });
    qcue('s03_dept_gap', st + nobodyAt, st + nobodyAt + 0.55, [110, 520, 820, 560]);

    add({
      id: 'S03',
      at: st,
      cam: {
        from: { x: 540, y: 940, zoom: 1.0 },
        to: { x: 540, y: 920, zoom: 1.10 },
        drift: 0.35,
        punches: [{ at: nobodyAt, zoom: 0.07, dur: 0.30 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('obsidianEmerald');
        MG.swissCanvas(ctx, t, { dark: true, step: 78, tag: '03 // OVERSIGHT BLINDSPOT' });

        MG.kineticHeadline(ctx, ['TWO DEPARTMENTS', 'ZERO SUPERVISION'], 100, 395, seg(lt, 0.03, 0.45), {
          size: 48,
          highlightIndex: 1,
          highlighter: true,
        });

        withCamera(ctx, cam, 1.04, () => {
          MG.nodeGraph(ctx, 540, 740, 200, ['CITY', 'WATER', 'HR', 'PAY'], seg(lt, 0.15, 0.85), {
            hubLabel: 'GARCÍA',
            hubColor: '#2DD4A1',
            hubFg: '#090D0B',
          });

          MG.progressBar(ctx, 130, 1025, 780, 38, seg(lt, 0.25, 1.0) * 0.02, {
            color: '#E11D48',
            label: 'ACTUAL OVERSIGHT: 0%',
          });
        });

        setPalette('coolAlabaster');
      },
    });
  }

  // SHOT 4 (17.09 - 24.38s): 2010 Medal Attempt -> Empty Office Discovered
  {
    const st = cut(3);
    const medalAt = Wd('medal', 3) - st;
    const emptyAt = Wd('empty', 3) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.7 });
    cue(st + medalAt, 'pop', { gain: 0.85 });
    cue(st + emptyAt, 'thud', { gain: 0.95 });
    qcue('s04_empty_office', st + emptyAt, st + emptyAt + 0.50, [130, 480, 780, 620]);

    add({
      id: 'S04',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.02 },
        to: { x: 540, y: 950, zoom: 1.12 },
        drift: 0.35,
        punches: [{ at: emptyAt, zoom: 0.10, dur: 0.32 }],
        shakes: [{ at: emptyAt, trauma: 0.65, dur: 0.38, freq: 20 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('coolAlabaster');
        MG.swissCanvas(ctx, t, { step: 78, tag: '04 // 2010 DISCOVERY' });

        const alertP = seg(lt, emptyAt, emptyAt + 0.35);

        withCamera(ctx, cam, 1.03, () => {
          drawEntity(ctx, 'loyaltyMedal', { x: 280, y: 540, dropP: seg(lt, 0.1, 0.5) }, t);
          MG.bezierConnector(ctx, [360, 540], [560, 620], seg(lt, medalAt, emptyAt), {
            color: alertP > 0.4 ? '#E11D48' : '#232528',
            lw: 4,
            arrow: true,
          });
          drawEntity(ctx, 'emptyOfficeDesk', { x: 540, y: 780, w: 500, h: 300, alertP, plate: 'OFFICE EMPTY' }, t);
        });

        MG.checklistGrid(ctx, 110, 1020, 820, 220, seg(lt, 0.2, 0.9), {
          title: '2010 AWARD AUDIT',
          cols: 4,
          rows: 1,
          filled: alertP > 0.4 ? 0.25 : 0.75,
        });
      },
    });
  }

  // SHOT 5 (24.38 - 33.01s): Feb 2016 Court Fine €27,000 (Dark Obsidian)
  {
    const st = cut(4);
    const finedAt = Wd('fined', 4) - st;
    const amtAt = Wd('27,000', 4) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.7 });
    cue(st + finedAt, 'boom', { gain: 0.95 });
    cue(st + amtAt, 'click', { gain: 0.85 });
    qcue('s05_court_fine', st + finedAt, st + finedAt + 0.55, [110, 440, 820, 780]);

    add({
      id: 'S05',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.02 },
        to: { x: 540, y: 950, zoom: 1.12 },
        drift: 0.35,
        punches: [{ at: finedAt, zoom: 0.10, dur: 0.32 }],
        shakes: [{ at: finedAt, trauma: 0.7, dur: 0.4, freq: 20 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('obsidianEmerald');
        MG.swissCanvas(ctx, t, { dark: true, step: 78, tag: '05 // FEB 2016 RULING' });

        withCamera(ctx, cam, 1.02, () => {
          drawEntity(ctx, 'courtFineDoc', {
            x: 540,
            y: 610,
            w: 620,
            h: 350,
            stampP: seg(lt, finedAt, finedAt + 0.35),
          }, t);
        });

        withCamera(ctx, cam, 1.06, () => {
          MG.miniTelemetry(ctx, 110, 860, 820, 340, seg(lt, 0.15, 0.85), {
            title: 'STATUTORY MAXIMUM FINE',
            label: 'COURT PENALTY',
            kpiText: '€27,000',
            badge: 'MAX FINE',
            bars: [0.25, 0.45, 0.65, 0.85, 1.0],
          });
        });

        setPalette('coolAlabaster');
      },
    });
  }

  // SHOT 6 (33.01 - 36.44s): PAYOFF & LOOP — Red-Faced Officials Explaining
  {
    const st = cut(5);
    const expAt = Wd('explain', 5) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.7 });
    cue(st + expAt, 'click', { gain: 0.85 });
    qcue('s06_officials_audit', st + expAt, st + expAt + 0.45, [120, 460, 800, 620]);

    add({
      id: 'S06',
      at: st,
      cam: {
        from: { x: 540, y: 940, zoom: 1.08 },
        to: { x: 540, y: 910, zoom: 1.00 },
        drift: 0.35,
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('coolAlabaster');
        MG.swissCanvas(ctx, t, { step: 78, tag: '06 // CITY AUDIT' });

        MG.kineticHeadline(ctx, ['6 YEARS ABSENT', 'FULL PAYROLL'], 100, 395, seg(lt, 0.03, 0.42), {
          size: 52,
          highlightIndex: 1,
          highlighter: true,
        });

        withCamera(ctx, cam, 1.03, () => {
          MG.editorialCard(ctx, 120, 560, 800, 540, seg(lt, 0.08, 0.48), {
            title: 'CÁDIZ CITY HALL // FINAL AUDIT',
          }, (c, cw, ch) => {
            drawEntity(c, 'emptyOfficeDesk', { x: cw / 2, y: ch * 0.58, w: 500, h: 270, plate: '0 DAYS WORKED' }, t);
          });
        });

        MG.swissTickerStrip(ctx, 0, 1265, 1080, 56, t, ['6 YEARS ABSENT', '20-YEAR LOYALTY AWARD', '€27,000 COURT FINE']);
      },
    });
  }

  return {
    title: 'The Worker Caught Skipping Work for Six Years',
    palette: 'coolAlabaster',
    shots: S,
    cues: CUES,
    qualityCues: QC,
  };
}

bootEngine(buildStory);
