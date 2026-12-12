// Video 31 — The Man Who Rewrote His Bank's Fine Print (Neubrutalism Engine)
import { clamp, lerp, seg, ez, BRUTAL_POP } from '../core/math.js';
import { PAL, INK_W, FONT, rr, poly, line, brutalBox, comicStarburst, fitText, setPalette } from '../core/draw.js';
import { GROUND_Y, drawCityWorld } from '../core/world.js';
import { withCamera } from '../core/camera.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd, T } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

// ── Bespoke Story Entities (Thick 4.5px ink + hard offset shadows) ─────────────

registerEntity('contractDoc', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 760;
  const w = o.w ?? 560;
  const h = o.h ?? 680;
  const rot = o.rot ?? 0;
  const slashP = clamp(o.slashP ?? 0);
  const stampP = clamp(o.stampP ?? 0);
  const clauseHighlight = clamp(o.clauseHighlight ?? 0);
  const validFlip = clamp(o.validFlip ?? 0);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Paper body with brutal hard shadow (always dark ink #111111 on #FFFDF5 paper)
  const docInk = '#111111';
  brutalBox(ctx, -w / 2, -h / 2, w, h, 14, '#FFFDF5', { shadowX: 12, shadowY: 12, lw: INK_W, ink: docInk });

  // Header band
  const hdrCol = validFlip > 0.5 ? '#A6F750' : (o.headerColor || '#E8FF2A');
  const hdrH = Math.round(h * 0.115);
  rr(ctx, -w / 2 + 18, -h / 2 + 16, w - 36, hdrH, 8);
  ctx.fillStyle = hdrCol;
  ctx.fill();
  ctx.strokeStyle = docInk;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = docInk;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.max(18, Math.round(w * 0.045))}px ${FONT.display}`;
  ctx.fillText(o.title || 'TINKOFF CREDIT CONTRACT', -w / 2 + 32, -h / 2 + 16 + hdrH / 2);

  // Fine print rows (proportional vertical spacing so rateY & sigY never collide)
  const rowY0 = -h / 2 + 28 + hdrH;
  const rowStep = Math.round(h * 0.062);
  const rowH = Math.max(14, Math.round(rowStep * 0.58));
  for (let i = 0; i < 5; i++) {
    const ry = rowY0 + i * rowStep;
    ctx.fillStyle = i === 2 && clauseHighlight > 0.1 ? '#E8FF2A' : '#E5E1D6';
    rr(ctx, -w / 2 + 28, ry, w - 56, rowH, 5);
    ctx.fill();
    if (i === 2 && clauseHighlight > 0.1) {
      ctx.strokeStyle = docInk;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = docInk;
      ctx.font = `900 ${Math.max(14, Math.round(w * 0.032))}px ${FONT.mono}`;
      ctx.fillText(o.clauseText || '§14 CANCEL PENALTY: 6M RUB', -w / 2 + 38, ry + rowH / 2);
    }
  }

  // Rate box (45.9% -> slashed -> 0%)
  const rateY = rowY0 + 5 * rowStep + 10;
  const rateH = Math.round(h * 0.18);
  brutalBox(ctx, -w / 2 + 32, rateY, w - 64, rateH, 10, validFlip > 0.5 ? '#A6F750' : '#F3EFE4', { shadowX: 6, shadowY: 6, lw: 3.5, ink: docInk });
  ctx.fillStyle = docInk;
  ctx.font = `700 ${Math.max(14, Math.round(w * 0.034))}px ${FONT.mono}`;
  ctx.fillText('ANNUAL INTEREST RATE', -w / 2 + 48, rateY + Math.round(rateH * 0.28));
  ctx.font = `900 ${Math.max(28, Math.round(w * 0.078))}px ${FONT.display}`;
  ctx.fillStyle = slashP > 0.6 ? '#8A8478' : (o.rateText === '0.0% APR' ? '#0A5C36' : '#FF5E6C');
  ctx.fillText(o.rateText || '45.9% APR', -w / 2 + 48, rateY + Math.round(rateH * 0.68));

  if (slashP > 0.02) {
    ctx.strokeStyle = '#FF5E6C';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 44, rateY + Math.round(rateH * 0.80));
    ctx.lineTo(lerp(-w / 2 + 44, -w / 2 + Math.round(w * 0.58), slashP), lerp(rateY + Math.round(rateH * 0.80), rateY + Math.round(rateH * 0.48), slashP));
    ctx.stroke();
  }

  // Signature line at bottom
  const sigY = h / 2 - Math.round(h * 0.095);
  ctx.strokeStyle = docInk;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 36, sigY);
  ctx.lineTo(w / 2 - 36, sigY);
  ctx.stroke();
  ctx.fillStyle = '#5E5B54';
  ctx.font = `700 ${Math.max(13, Math.round(w * 0.030))}px ${FONT.mono}`;
  ctx.fillText('AUTHORIZED BANK SIGNATURE', -w / 2 + 36, sigY + 20);

  // Stamp overlay (0% or SIGNED UNREAD or VALID)
  if (stampP > 0.02) {
    const s = lerp(1.6, 1.0, ez.back(stampP));
    ctx.save();
    ctx.translate(o.stampX ?? 75, o.stampY ?? 90);
    ctx.rotate(o.stampRot ?? -0.18);
    ctx.scale(s, s);
    ctx.globalAlpha = clamp(stampP * 2);
    const sCol = o.stampColor || '#A6F750';
    brutalBox(ctx, -145, -42, 290, 84, 12, sCol, { shadowX: 8, shadowY: 8, lw: INK_W, ink: docInk });
    ctx.fillStyle = docInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 30px ${FONT.display}`;
    ctx.fillText(o.stampLabel || '0% INTEREST', 0, 0);
    ctx.restore();
  }

  ctx.restore();
});

registerEntity('bankMailbox', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 260;
  const y = o.y ?? 980;
  const openP = clamp(o.openP ?? 1);
  ctx.save();
  ctx.translate(x, y);
  // Post
  brutalBox(ctx, -22, 40, 44, 240, 8, '#6E7780', { shadowX: 8, shadowY: 8, lw: INK_W });
  // Mailbox body
  brutalBox(ctx, -110, -80, 220, 140, 22, PAL.cyan, { shadowX: 10, shadowY: 10, lw: INK_W });
  // Red flag popping up
  ctx.save();
  ctx.translate(84, -40);
  ctx.rotate(lerp(1.2, 0, ez.back(openP)));
  brutalBox(ctx, -8, -76, 16, 76, 4, PAL.coral, { shadowX: 4, shadowY: 4, lw: 3 });
  brutalBox(ctx, 4, -76, 42, 26, 4, PAL.coral, { shadowX: 4, shadowY: 4, lw: 3 });
  ctx.restore();
  // Door slot
  brutalBox(ctx, -88, -46, 126, 86, 8, '#111111', { shadowX: 0, shadowY: 0, lw: 3 });
  ctx.restore();
});

registerEntity('creditCardProp', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 700;
  const rot = o.rot ?? -0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  brutalBox(ctx, -180, -110, 360, 220, 18, o.color || PAL.yellow, { shadowX: 10, shadowY: 10, lw: INK_W });
  // Magnetic stripe / chip
  brutalBox(ctx, -142, -32, 64, 48, 8, '#FFFDF5', { shadowX: 4, shadowY: 4, lw: 3 });
  ctx.fillStyle = PAL.ink;
  ctx.font = `900 24px ${FONT.display}`;
  ctx.textAlign = 'left';
  ctx.fillText('TINKOFF CARD', -142, -68);
  ctx.font = `700 22px ${FONT.mono}`;
  ctx.fillText(o.sub || '2008 // OFFER', -142, 68);
  ctx.restore();
});

registerEntity('flatbedScanner', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 300;
  const y = o.y ?? 620;
  const scanP = clamp(o.scanP ?? 0);
  ctx.save();
  ctx.translate(x, y);
  brutalBox(ctx, -190, -180, 380, 360, 16, '#232528', { shadowX: 10, shadowY: 10, lw: INK_W });
  // Glass bed
  brutalBox(ctx, -162, -146, 324, 292, 10, '#FFFDF5', { shadowX: 0, shadowY: 0, lw: 3.5 });
  // Mini contract lines inside scanner
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 3 ? PAL.lime : '#D6D0C4';
    ctx.fillRect(-136, -112 + i * 38, 272, 18);
  }
  // Glowing cyan scan bar
  const beamY = lerp(-138, 134, (scanP * 1.4) % 1);
  ctx.fillStyle = PAL.cyan;
  ctx.fillRect(-158, beamY - 8, 316, 16);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(-158, beamY - 8, 316, 16);
  ctx.restore();
});

registerEntity('rubberStamp', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 720;
  const y = o.y ?? 580;
  const pressP = clamp(o.pressP ?? 0);
  const dy = lerp(-120, 0, ez.back(pressP));
  ctx.save();
  ctx.translate(x, y + dy);
  ctx.rotate(lerp(0.18, -0.05, pressP));
  // Wooden handle
  brutalBox(ctx, -36, -130, 72, 76, 22, PAL.coral, { shadowX: 8, shadowY: 8, lw: INK_W });
  brutalBox(ctx, -84, -56, 168, 46, 10, PAL.yellow, { shadowX: 8, shadowY: 8, lw: INK_W });
  brutalBox(ctx, -74, -12, 148, 22, 4, PAL.ink, { shadowX: 0, shadowY: 0, lw: 2 });
  ctx.restore();
});

registerEntity('courtGavel', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 580;
  const hitP = clamp(o.hitP ?? 0);
  const swing = hitP < 0.7 ? lerp(-0.85, 0.06, ez.in2(hitP / 0.7)) : lerp(0.06, -0.04, (hitP - 0.7) / 0.3);
  ctx.save();
  ctx.translate(x, y);
  // Sounding block
  brutalBox(ctx, -120, 56, 240, 44, 10, PAL.coral, { shadowX: 8, shadowY: 8, lw: INK_W });
  // Pivoted gavel
  ctx.save();
  ctx.translate(90, 26);
  ctx.rotate(swing);
  brutalBox(ctx, -190, -14, 190, 28, 8, PAL.yellow, { shadowX: 6, shadowY: 6, lw: INK_W });
  brutalBox(ctx, -230, -58, 86, 116, 14, PAL.cyan, { shadowX: 8, shadowY: 8, lw: INK_W });
  ctx.restore();
  ctx.restore();
});

registerEntity('magnifyingGlass', (ctx, o = {}, t = 0) => {
  const x = o.x ?? 540;
  const y = o.y ?? 640;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot ?? -0.25);
  // Handle
  brutalBox(ctx, -22, 95, 44, 155, 14, PAL.coral, { shadowX: 8, shadowY: 8, lw: INK_W });
  // Rim
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, Math.PI * 2);
  ctx.fillStyle = PAL.yellow;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();
  // Lens
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.fillStyle = PAL.cyan;
  ctx.fill();
  ctx.stroke();
  // Glint
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(-32, -32, 22, 0, Math.PI * 2);
  ctx.fill();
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

  // SHOT 1 (0.00 - 3.30s): HOOK — Contract Slash & 0% Interest Stamp Slam
  {
    const st = cut(0);
    const slashAt = Wd('rewrote', 0) - st;
    const zeroAt = Wd('zero', 0) - st;
    cue(st + 0.04, 'click', { gain: 0.75 });
    cue(st + slashAt, 'whoosh', { gain: 0.85 });
    cue(st + zeroAt, 'slam', { gain: 1.0 });
    cue(st + zeroAt + 0.05, 'boom', { gain: 0.8 });
    qcue('s01_zero_stamp', st + zeroAt, st + zeroAt + 0.45, [220, 440, 640, 560]);

    add({
      id: 'S01',
      at: st,
      cam: {
        from: { x: 540, y: 880, zoom: 1.04 },
        to: { x: 540, y: 920, zoom: 1.14 },
        drift: 0.45,
        punches: [{ at: zeroAt, zoom: 0.14, dur: 0.30 }],
        shakes: [{ at: zeroAt, trauma: 0.85, dur: 0.45, freq: 24 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 01 · CONTRACT HACK' });

        MG.kineticSlam(ctx, [
          { text: 'HE REWROTE HIS BANK', color: PAL.ink },
          { text: 'TO 0% INTEREST', color: PAL.ink, bg: PAL.yellow },
        ], 540, 415, seg(lt, 0.02, 0.45), { size: 54, mode: 'highlight' });

        const slashP = seg(lt, slashAt, slashAt + 0.42);
        const stampP = seg(lt, zeroAt, zeroAt + 0.32);

        withCamera(ctx, cam, 1.05, () => {
          drawEntity(ctx, 'contractDoc', {
            x: 525,
            y: 940,
            w: 580,
            h: 630,
            rot: -0.025,
            slashP,
            stampP,
            stampLabel: '0% INTEREST',
            stampColor: PAL.lime,
            stampX: 90,
            stampY: 110,
          }, t);
        });

        if (stampP > 0.1) {
          comicStarburst(ctx, 820, 650, 108, 66, 12, PAL.coral, 0.15, INK_W);
          ctx.fillStyle = '#FFFDF5';
          ctx.font = `900 25px ${FONT.display}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('0% APR', 820, 650);
        }
      },
    });
  }

  // SHOT 2 (3.30 - 10.13s): 2008 Voronezh City World + Mailbox Arrival
  {
    const st = cut(1);
    const mailAt = Wd('received', 1) - st;
    const cardAt = Wd('credit', 1) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + mailAt, 'pop', { gain: 0.85 });
    cue(st + cardAt, 'click', { gain: 0.9 });
    qcue('s02_card_arrival', st + cardAt, st + cardAt + 0.55, [280, 560, 620, 420]);

    add({
      id: 'S02',
      at: st,
      cam: {
        from: { x: 500, y: 920, zoom: 0.98 },
        to: { x: 560, y: 950, zoom: 1.08 },
        drift: 0.5,
        punches: [{ at: cardAt, zoom: 0.09, dur: 0.28 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        const wip = seg(lt, 0, 0.22);

        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'day',
          buildings: [
            { x: -90, w: 230, h: 720, style: 'cyan', seed: 12, sign: 'BANK' },
            { x: 165, w: 220, h: 860, style: 'yellow', seed: 24, sign: '2008' },
            { x: 410, w: 240, h: 660, style: 'grey', seed: 36 },
            { x: 675, w: 230, h: 890, style: 'coral', seed: 48, sign: 'MAIL' },
            { x: 925, w: 220, h: 710, style: 'grey', seed: 60 },
          ],
          cars: [
            { startX: 120, speed: 170, dir: 1, y: GROUND_Y + 210, color: PAL.coral },
            { startX: 880, speed: 140, dir: -1, y: GROUND_Y + 280, color: PAL.cyan },
          ],
          onForeground() {
            const openP = seg(lt, mailAt - 0.25, mailAt + 0.35);
            drawEntity(ctx, 'bankMailbox', { x: 250, y: 1020, openP }, t);

            const flyP = ez.back(seg(lt, cardAt, cardAt + 0.55));
            const cx = lerp(280, 660, flyP);
            const cy = lerp(960, 720, flyP);
            if (flyP > 0.02) {
              MG.bezierConnector(ctx, [300, 960], [cx - 120, cy], flyP, { color: PAL.ink, lw: 6, arrow: true });
              drawEntity(ctx, 'creditCardProp', {
                x: cx,
                y: cy,
                rot: lerp(-0.35, -0.06, flyP),
                color: PAL.yellow,
                sub: 'TINKOFF // 2008',
              }, t);
            }
          },
        });

        MG.hudHeader(ctx, 'VORONEZH · 2008', 'DMITRY AGARKOV', seg(lt, 0.1, 0.45), { tagBg: PAL.yellow });
        MG.tickerStrip(ctx, 0, 1275, 1080, 62, t, ['UNSOLICITED OFFER', '2008 MAIL', 'TINKOFF CREDIT SYSTEMS'], { bg: PAL.ink, color: PAL.yellow });

        if (wip < 1) {
          MG.transition(ctx, 'shutterWipe', wip, null, null);
        }
      },
    });
  }

  // SHOT 3 (10.13 - 15.42s): MACRO SCANNER SURGERY + LIVE SPLIT COMPARE
  {
    const st = cut(2);
    const scanAt = Wd('scanned', 2) - st;
    const zeroAt = Wd('zero', 2) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + scanAt, 'type', { gain: 0.85 });
    cue(st + zeroAt, 'pop', { gain: 0.95 });
    qcue('s03_terms_flip', st + zeroAt, st + zeroAt + 0.55, [120, 820, 800, 440]);

    add({
      id: 'S03',
      at: st,
      cam: {
        from: { x: 540, y: 940, zoom: 1.0 },
        to: { x: 540, y: 920, zoom: 1.13 },
        drift: 0.45,
        punches: [{ at: zeroAt, zoom: 0.10, dur: 0.28 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { grid: true, step: 72, hudBar: true, tag: 'FILE // 02 · FONT FORGERY' });

        const scanP = seg(lt, scanAt, zeroAt + 0.4);
        const flipP = seg(lt, zeroAt, zeroAt + 0.45);

        withCamera(ctx, cam, 1.0, () => {
          drawEntity(ctx, 'flatbedScanner', { x: 310, y: 580, scanP }, t);
          MG.bezierConnector(ctx, { x: 500, y: 580 }, { x: 640, y: 780 }, seg(lt, scanAt + 0.2, scanAt + 0.9), {
            color: flipP > 0.5 ? PAL.lime : PAL.cyan,
            lw: 6,
            arrow: true,
          });
          MG.statBadge(ctx, 560, 410, 340, 140, seg(lt, 0.2, 0.6), {
            label: 'FONT MATCH',
            val: 100,
            suffix: '%',
            sub: 'IDENTICAL',
            bg: PAL.yellow,
          });
        });

        withCamera(ctx, cam, 1.06, () => {
          MG.brutalWindow(ctx, 90, 775, 840, 480, seg(lt, 0.1, 0.45), {
            title: 'FINE_PRINT_EDITOR.EXE',
            headerCol: PAL.cyan,
            bg: '#FFFDF5',
          }, (c, bw, bh) => {
            MG.splitCompare(c, 24, 20, bw - 48, 250, seg(lt, 0.2, 0.7), {
              left: { tag: 'BANK ORIGINAL', big: '45.9%', sub: '590 RUB FEE', bg: PAL.coral, headerBg: PAL.yellow, valSize: 66 },
              right: {
                tag: 'AGARKOV EDIT',
                big: flipP > 0.3 ? '0.0%' : 'EDIT',
                sub: flipP > 0.3 ? '0 RUB FEES' : 'MATCHING...',
                bg: flipP > 0.3 ? PAL.lime : PAL.yellow,
                headerBg: PAL.cyan,
                valSize: 66,
              },
              mid: '→',
            });

            MG.progressBar(c, 28, 315, bw - 56, 44, scanP, {
              fill: PAL.cyan,
              label: `FONT CLONE ${Math.round(scanP * 100)}%`,
            });
          });
        });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 4 (15.42 - 20.90s): 6M RUBLE PENALTY + BLIND BANK STAMP
  {
    const st = cut(3);
    const trapAt = Wd('six', 3) - st;
    const signAt = Wd('signed', 3) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + trapAt, 'click', { gain: 0.85 });
    cue(st + signAt, 'slam', { gain: 1.0 });
    cue(st + signAt + 0.05, 'boom', { gain: 0.85 });
    qcue('s04_blind_sign', st + signAt, st + signAt + 0.50, [140, 460, 780, 620]);

    add({
      id: 'S04',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.02 },
        to: { x: 540, y: 950, zoom: 1.12 },
        drift: 0.45,
        punches: [{ at: signAt, zoom: 0.14, dur: 0.30 }],
        shakes: [{ at: signAt, trauma: 0.9, dur: 0.45, freq: 25 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 03 · THE 6M RUB TRAP' });

        const clauseP = seg(lt, trapAt, trapAt + 0.45);
        const signP = seg(lt, signAt, signAt + 0.32);

        MG.kineticSlam(ctx, [
          { text: '6,000,000 ₽ PENALTY', color: '#111111', bg: PAL.coral },
        ], 540, 405, seg(lt, 0.04, 0.38), { size: 52, mode: 'highlight' });

        withCamera(ctx, cam, 1.05, () => {
          drawEntity(ctx, 'contractDoc', {
            x: 340,
            y: 770,
            w: 420,
            h: 470,
            rot: -0.03,
            slashP: 0,
            clauseHighlight: clauseP,
            clauseText: '§14 CANCEL: 6,000,000 RUB',
            rateText: '0.0% APR',
            stampP: signP,
            stampLabel: 'SIGNED UNREAD',
            stampColor: PAL.yellow,
            stampX: 20,
            stampY: 95,
          }, t);

          MG.bezierConnector(ctx, [550, 730], [740, 690], seg(lt, trapAt + 0.2, signAt), {
            color: PAL.coral,
            lw: 6,
            arrow: true,
          });

          drawEntity(ctx, 'rubberStamp', { x: 750, y: 690, pressP: signP }, t);

          if (signP > 0.2) {
            comicStarburst(ctx, 760, 860, 108, 66, 11, PAL.coral, -0.1, INK_W);
            ctx.fillStyle = '#FFFDF5';
            ctx.font = `900 28px ${FONT.display}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('NO READ!', 760, 860);
          }
        });

        MG.checklistGrid(ctx, 90, 1070, 840, 215, seg(lt, 0.15, 0.85), {
          title: 'CONTRACT CLAUSE CHECKLIST',
          cols: 4,
          rows: 1,
          filled: signP > 0.5 ? 1.0 : 0.75,
          activeColor: PAL.lime,
          headerBg: PAL.yellow,
        });
      },
    });
  }

  // SHOT 5 (20.90 - 27.50s): 2013 COURTROOM RULING & TELEMETRY VERDICT
  {
    const st = cut(4);
    const ruledAt = Wd('ruled', 4) - st;
    const settleAt = Wd('settlement', 4) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + ruledAt, 'slam', { gain: 1.0 });
    cue(st + settleAt, 'boing', { gain: 0.85 });
    qcue('s05_court_gavel', st + ruledAt, st + ruledAt + 0.55, [140, 420, 780, 680]);

    add({
      id: 'S05',
      at: st,
      cam: {
        from: { x: 540, y: 920, zoom: 1.04 },
        to: { x: 540, y: 950, zoom: 1.15 },
        drift: 0.5,
        punches: [{ at: ruledAt, zoom: 0.15, dur: 0.32 }],
        shakes: [{ at: ruledAt, trauma: 0.95, dur: 0.50, freq: 24 }],
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('midnightArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 76, hudBar: true, tag: 'FILE // 04 · 2013 COURT RULING' });

        const hitP = seg(lt, ruledAt - 0.15, ruledAt + 0.35);

        withCamera(ctx, cam, 1.0, () => {
          drawEntity(ctx, 'courtGavel', { x: 710, y: 620, hitP }, t);
          if (hitP > 0.55) {
            comicStarburst(ctx, 710, 490, 92, 56, 12, PAL.lime, 0.1, INK_W);
            ctx.fillStyle = '#111111';
            ctx.font = `900 30px ${FONT.display}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('VALID!', 710, 490);
          }

          drawEntity(ctx, 'contractDoc', {
            x: 310,
            y: 720,
            w: 390,
            h: 470,
            rot: -0.04,
            slashP: 0,
            clauseHighlight: 1,
            validFlip: hitP > 0.55 ? 1 : 0,
            rateText: '0.0% APR',
            stampP: seg(lt, ruledAt, ruledAt + 0.35),
            stampLabel: 'LEGALLY VALID',
            stampColor: PAL.lime,
            stampX: 10,
            stampY: 80,
          }, t);
        });

        withCamera(ctx, cam, 1.06, () => {
          MG.miniTelemetry(ctx, 90, 995, 840, 310, seg(lt, 0.08, 0.65), {
            title: '2013 RUSSIAN COURT VERDICT',
            label: 'PENALTY AWARDED',
            kpiText: '6.0M ₽',
            badge: hitP > 0.55 ? 'SETTLED' : 'PENDING',
            accent: hitP > 0.55 ? PAL.lime : PAL.yellow,
            bars: [0.35, 0.55, 0.72, 0.88, 1.0],
            donutPct: hitP > 0.55 ? 1.0 : 0.65,
          });

          if (lt > settleAt - 0.2) {
            MG.alertBubble(ctx, 730, 825, 'SETTLED!', seg(lt, settleAt - 0.2, settleAt + 0.25), { bg: PAL.yellow });
          }
        });

        setPalette('classicArcade');
      },
    });
  }

  // SHOT 6 (27.50 - 31.00s): PAYOFF & LOOP — Bank Execs Reading Their Own Mail
  {
    const st = cut(5);
    const readAt = Wd('reading', 5) - st;
    cue(st + 0.02, 'whoosh', { gain: 0.75 });
    cue(st + readAt, 'click', { gain: 0.9 });
    qcue('s06_read_mail', st + readAt, st + readAt + 0.45, [220, 460, 620, 560]);

    add({
      id: 'S06',
      at: st,
      cam: {
        from: { x: 540, y: 930, zoom: 1.10 },
        to: { x: 540, y: 900, zoom: 1.02 },
        drift: 0.4,
      },
      draw(ctx, lt, d, t, cam) {
        setPalette('classicArcade');
        MG.brutalCanvas(ctx, t, { gridLines: true, step: 78, hudBar: true, tag: 'FILE // 05 · FINE PRINT CHECK' });

        withCamera(ctx, cam, 0.92, () => {
          MG.kineticSlam(ctx, [
            { text: 'READ YOUR OWN', color: PAL.ink },
            { text: 'FINE PRINT', color: PAL.ink, bg: PAL.lime },
          ], 540, 385, seg(lt, 0.04, 0.45), { size: 58, mode: 'highlight' });
        });

        const magX = lerp(340, 660, ez.inout3(seg(lt, 0.2, 1.8)));
        const magY = 790 + Math.sin(t * 4) * 14;

        withCamera(ctx, cam, 1.04, () => {
          drawEntity(ctx, 'contractDoc', {
            x: 525,
            y: 860,
            w: 540,
            h: 580,
            rot: 0.02,
            slashP: 0,
            clauseHighlight: 1,
            validFlip: 1,
            rateText: '0.0% APR',
            stampP: 1,
            stampLabel: '100% READ',
            stampColor: PAL.cyan,
            stampX: 70,
            stampY: 90,
          }, t);

          drawEntity(ctx, 'magnifyingGlass', { x: magX, y: magY, rot: -0.25 }, t);
        });

        MG.tickerStrip(ctx, 0, 1265, 1080, 62, t, ['ALWAYS READ FINE PRINT', '0% INTEREST', '6M RUB PENALTY'], { bg: PAL.ink, color: PAL.lime });
      },
    });
  }

  return {
    title: "The Man Who Rewrote His Bank's Fine Print",
    palette: 'classicArcade',
    shots: S,
    cues: CUES,
    qualityCues: QC,
  };
}

bootEngine(buildStory);
