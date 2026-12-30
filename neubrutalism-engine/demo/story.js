// Neubrutalism Engine Demo Story — Proves World, Characters, Camera, Crazy Open Events & Neubrutalist Motion Graphics
import { clamp, lerp, seg, ez, BRUTAL_POP } from '../core/math.js';
import { PAL, INK_W, FONT, rr, poly } from '../core/draw.js';
import { GROUND_Y, drawCityWorld } from '../core/world.js';
import { drawCharacter } from '../core/characters.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd, T } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

// Custom Open Entity Example in Neubrutalism Style (UFO with thick 4.5px black outline!)
registerEntity('ufo', (ctx, o = {}, t = 0) => {
  const hover = Math.sin(t * 6) * 10;
  ctx.save();
  ctx.translate(o.x ?? 540, (o.y ?? 480) + hover);
  ctx.beginPath();
  ctx.arc(0, -14, 38, Math.PI, Math.PI * 2);
  ctx.fillStyle = PAL.cyan;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();
  rr(ctx, -74, -16, 148, 34, 17);
  ctx.fillStyle = PAL.yellow;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
});

function buildStory() {
  const S = [];
  const CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));

  // SHOT 1: Opening Hook — Flaming Asteroid Blasts Main Street!
  {
    const st = cut(0);
    const blast = Wd('blasted', 0) - st;
    add({
      id: 'S01',
      at: st,
      note: 'Opening hook: flaming asteroid slams into Main Street with starburst & building tilt',
      cam: {
        from: { x: 540, y: 900, zoom: 1.04 },
        to: { x: 540, y: 960, zoom: 1.14 },
        shakes: [{ at: blast, trauma: 1.0, dur: 0.75 }],
        punches: [{ at: blast, zoom: 0.14, dur: 0.28 }],
      },
      draw(ctx, lt, d, t, cam) {
        const hitP = seg(lt, blast, blast + 0.48);
        const dropU = ez.in2(seg(lt, 0.02, blast));
        const mx = lerp(960, 550, dropU);
        const my = lerp(-120, GROUND_Y - 12, dropU);

        drawCityWorld(ctx, cam, t, {
          timeOfDay: hitP > 0.05 ? 'alert' : 'day',
          buildings: [
            { x: -100, w: 220, h: 680, style: 'grey', seed: 11, damage: hitP * 0.5 },
            { x: 135, w: 230, h: 860, style: 'cyan', seed: 22, damage: hitP * 0.8, tilt: -hitP * 0.025, sign: 'CAFE' },
            { x: 385, w: 205, h: 630, style: 'yellow', seed: 33, damage: hitP * 0.9 },
            { x: 615, w: 240, h: 900, style: 'grey', seed: 44, damage: hitP * 0.7, tilt: hitP * 0.022 },
            { x: 875, w: 225, h: 740, style: 'coral', seed: 55, damage: hitP * 0.4 },
          ],
          cracks: hitP > 0 ? [{ x: 550, y: GROUND_Y + 25, r: 155, progress: ez.out3(hitP) }] : [],
          cars: [{ startX: 160, speed: 150, dir: 1, y: GROUND_Y + 225, color: PAL.coral }],
          onStreet() {
            drawCharacter(ctx, {
              who: 'male',
              x: 270,
              y: GROUND_Y,
              h: 450,
              view: 'front',
              pose: hitP > 0.02 ? 'jump' : 'idle',
              mood: hitP > 0.02 ? 'shock' : 'happy',
              squash: ez.impulse(lt - blast, 7, 18) * 0.45,
              t,
            });
            drawCharacter(ctx, {
              who: 'female',
              x: 755,
              y: GROUND_Y,
              h: 440,
              view: 'front',
              pose: hitP > 0.02 ? 'panic' : 'crossed',
              mood: hitP > 0.02 ? 'shock' : 'smug',
              squash: ez.impulse(lt - blast, 7, 18) * 0.45,
              t,
            });
            if (lt < blast + 0.06) {
              drawEntity(ctx, 'meteor', { x: mx, y: my, r: 88, angle: 118, trailLen: 450 }, t);
            } else {
              drawEntity(ctx, 'meteor', { x: 550, y: GROUND_Y - 12, r: 84, heat: 0, trailLen: 0, spin: 0 }, t);
            }
            drawEntity(ctx, 'shockwave', { x: 550, y: GROUND_Y + 18, progress: seg(lt, blast, blast + 0.7), maxR: 540 }, t);
            drawEntity(ctx, 'debrisBurst', { x: 550, y: GROUND_Y + 10, dt: lt - blast, dur: 1.1, count: 22 }, t);
          },
        });
      },
    });
    cue(st + 0.05, 'riser', { dur: Math.max(0.4, blast - 0.08) });
    cue(st + blast, 'boom', { gain: 1.0 });
  }

  // SHOT 2: Pure Neubrutalism Motion Graphics — OS Browser Window + Alert Bubbles + Cursor Click!
  {
    const st = cut(1);
    const fl = Wd('flashed', 1) - st;
    add({
      id: 'S02',
      at: st,
      trans: 'shutterWipe',
      transDur: 0.3,
      note: 'Neubrutalist Motion Graphics: OS browser window, coral ! alert, yellow stickers',
      cam: { x: 540, y: 960, zoom: 1 },
      draw(ctx, lt, d, t) {
        MG.brutalCanvas(ctx, t, { bg: lt > fl ? '#FFE6E8' : PAL.bg, tag: 'SYSTEM // ALERT' });
        MG.kineticSlam(ctx, [
          { text: 'WARNING!', bg: PAL.coral, fg: PAL.ink, rot: -2.2, size: 70 },
          { text: 'CITY GRID OVERLOAD', bg: PAL.yellow, fg: PAL.ink, rot: 1.6, size: 46 },
        ], 500, 440, seg(lt, 0.05, 0.75));

        MG.brutalWindow(ctx, 72, 660, 860, 480, seg(lt, 0.15, 0.7), {
          title: 'ROBLOX_NEWS.EXE',
          headerCol: lt > fl ? PAL.coral : PAL.cyan,
        }, (c, cw) => {
          c.font = `900 44px ${FONT.display}`;
          c.fillStyle = PAL.ink;
          c.textAlign = 'left';
          c.fillText('IMPACT DETECTED', 36, 95);
          c.font = `800 28px ${FONT.body}`;
          c.fillText('CORE INTEGRITY DROPPING:', 36, 155);
          MG.progressBar(c, 36, 195, cw - 72, 48, seg(lt, 0.35, 1.3), { color: PAL.lime });
          MG.alertBubble(c, cw - 120, 360, '!', seg(lt, fl - 0.1, fl + 0.3), { bg: PAL.coral, size: 46 });
          MG.alertBubble(c, 160, 360, '?', seg(lt, fl + 0.1, fl + 0.5), { bg: PAL.cyan, size: 46 });
        });

        MG.cursor(ctx, lerp(240, 812, ez.out3(seg(lt, 0.3, 1.0))), lerp(1150, 1038, ez.out3(seg(lt, 0.3, 1.0))), seg(lt, fl, fl + 0.6));
      },
    });
    cue(st + 0.04, 'whoosh', { gain: 0.7 });
    cue(st + 0.15, 'slam');
    cue(st + fl, 'click');
    cue(st + fl + 0.05, 'pop', { f: 780 });
  }

  // SHOT 3: Giant Hand Drops From the Clouds!
  {
    const st = cut(2);
    const gh = Wd('giant', 2) - st;
    add({
      id: 'S03',
      at: st,
      trans: 'comicIris',
      transDur: 0.34,
      note: 'Giant cel-shaded hand drops from sky + UFO + running hero',
      cam: {
        from: { x: 540, y: 940, zoom: 1.06 },
        to: { x: 510, y: 880, zoom: 0.98 },
        shakes: [{ at: gh + 0.45, trauma: 0.85, dur: 0.55 }],
      },
      draw(ctx, lt, d, t, cam) {
        const reachU = ez.back(seg(lt, gh - 0.1, gh + 0.65), 1.3);
        const grabU = ez.inout3(seg(lt, gh + 0.6, gh + 1.3));
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'dusk',
          cracks: [{ x: 760, y: GROUND_Y + 30, r: 120, progress: 1 }],
          onStreet() {
            const lx = lerp(640, 310, ez.out2(seg(lt, 0, d)));
            drawCharacter(ctx, {
              who: 'male',
              x: lx,
              y: GROUND_Y,
              h: 455,
              view: 'side',
              dir: -1,
              pose: 'run',
              mood: 'shock',
              t,
            });
            MG.alertBubble(ctx, lx - 92, GROUND_Y - 475, '!', seg(lt, gh, gh + 0.35), { bg: PAL.coral });
            // UFO with subtle cyan scan beam
            ctx.save();
            ctx.globalAlpha = 0.28 + Math.sin(t * 8) * 0.08;
            poly(ctx, [[175, 760], [235, 760], [275, 1020], [135, 1020]], PAL.cyan, null);
            ctx.restore();
            drawEntity(ctx, 'ufo', { x: 205, y: 740 }, t);
            drawEntity(ctx, 'giantHand', {
              x: lerp(620, 495, reachU),
              y: lerp(-340, 620, reachU),
              scale: 1.88,
              angle: 178,
              grip: lerp(0.1, 0.8, grabU),
              sleeve: PAL.coral,
            }, t);
          },
        });
      },
    });
    cue(st + 0.05, 'whoosh', { gain: 0.7 });
    cue(st + gh, 'boing', { gain: 0.8 });
    cue(st + gh + 0.45, 'slam', { gain: 0.9 });
  }

  // SHOT 4: Towering Monster Crushes the Skyline!
  {
    const st = cut(3);
    const crAt = Wd('crushed', 3) - st;
    add({
      id: 'S04',
      at: st,
      trans: 'cut',
      note: 'Kaiju monster rises behind skyline at night & roars',
      cam: {
        from: { x: 540, y: 960, zoom: 1.0 },
        to: { x: 540, y: 910, zoom: 1.1 },
        shakes: [{ at: crAt, trauma: 1.0, dur: 0.9 }],
        punches: [{ at: crAt, zoom: 0.14, dur: 0.3 }],
      },
      draw(ctx, lt, d, t, cam) {
        const riseU = ez.out3(seg(lt, 0, 0.85));
        const roarP = seg(lt, crAt, crAt + 0.4) * (1 - seg(lt, crAt + 1.2, d));
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'night',
          onMid() {
            drawEntity(ctx, 'monster', {
              x: 540,
              y: lerp(1760, 1270, riseU),
              scale: 1.2,
              roar: roarP,
            }, t);
          },
          onStreet() {
            drawCharacter(ctx, { who: 'male', x: 325, y: GROUND_Y, h: 425, view: 'back', pose: 'panic', t });
            drawCharacter(ctx, { who: 'female', x: 705, y: GROUND_Y, h: 415, view: 'back', pose: 'panic', t });
          },
        });
      },
    });
    cue(st + 0.06, 'riser', { dur: 0.7 });
    cue(st + crAt, 'roar', { dur: 1.1, gain: 1.0 });
  }

  // SHOT 5: Motion Graphics Stat Slam ("DANGER 9000!") + Sprinting Leads!
  {
    const st = cut(4);
    add({
      id: 'S05',
      at: st,
      trans: 'slide',
      transDur: 0.3,
      note: 'Neubrutalist stat badge 9000+ & progress bar',
      cam: { x: 540, y: 960, zoom: 1 },
      draw(ctx, lt, d, t) {
        MG.brutalCanvas(ctx, t, { bg: PAL.cyan, tag: 'BOSS // METER', tagBg: PAL.yellow });
        MG.statBadge(ctx, 72, 415, 860, 290, seg(lt, 0.05, 0.7), {
          label: 'DANGER LEVEL',
          from: 100,
          to: 9001,
          suffix: '+',
          bg: PAL.yellow,
          rot: -1.8,
        });
        MG.brutalWindow(ctx, 72, 745, 860, 390, seg(lt, 0.2, 0.8), {
          title: 'ESCAPE_SPEED.BAT',
          headerCol: PAL.lime,
        }, (c, cw) => {
          c.font = `900 34px ${FONT.display}`;
          c.fillStyle = PAL.ink;
          c.textAlign = 'left';
          c.fillText('TURBO SPRINT ENGAGED', 36, 95);
          MG.progressBar(c, 36, 150, cw - 72, 54, seg(lt, 0.3, d - 0.15), { color: PAL.coral });
          // Live sprinting hero silhouettes inside UI monitor
          drawCharacter(c, { who: 'male', x: lerp(140, cw - 190, seg(lt, 0.25, d)), y: 315, h: 105, view: 'side', dir: 1, pose: 'run', shadow: false, t });
          drawCharacter(c, { who: 'female', x: lerp(210, cw - 110, seg(lt, 0.25, d)), y: 315, h: 102, view: 'side', dir: 1, pose: 'run', shadow: false, t });
        });
      },
    });
    cue(st + 0.05, 'slam');
    cue(st + 0.3, 'pop', { f: 860 });
  }

  // SHOT 6: Outro Dynamic Point/Jump Loop!
  {
    const st = cut(5);
    add({
      id: 'S06',
      at: st,
      trans: 'slide',
      transDur: 0.28,
      note: 'Outro loop back into Main Street',
      cam: { from: { x: 540, y: 960, zoom: 1.0 }, to: { x: 540, y: 900, zoom: 1.06 } },
      draw(ctx, lt, d, t, cam) {
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'day',
          cars: [{ startX: 250, speed: 180, dir: 1, y: GROUND_Y + 235, color: PAL.yellow }],
          onStreet() {
            drawCharacter(ctx, { who: 'male', x: 365, y: GROUND_Y, h: 455, view: 'front', pose: 'jump', mood: 'laugh', t });
            drawCharacter(ctx, { who: 'female', x: 645, y: GROUND_Y, h: 440, view: 'front', pose: 'point', mood: 'smug', t });
            MG.alertBubble(ctx, 645, GROUND_Y - 505, 'WATCH OUT!', seg(lt, 0.15, 0.5), { bg: PAL.yellow, size: 26 });
          },
        });
      },
    });
    cue(st + 0.15, 'boing', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}

bootEngine(buildStory);
