// Minimalism Engine Demo Story — Proves World, Characters, Camera, Crazy Open Events & Swiss Motion Graphics
import { clamp, lerp, seg, ez, SWISS_EASE } from '../core/math.js';
import { PAL, FONT, rr } from '../core/draw.js';
import { GROUND_Y, drawCityWorld, drawInteriorRoom } from '../core/world.js';
import { drawCharacter } from '../core/characters.js';
import { drawEntity, registerEntity } from '../core/entities.js';
import * as MG from '../core/motion_graphics.js';
import { L, Wd, T } from '../core/timing.js';
import { bootEngine } from '../core/engine.js';

// Example of custom open-entity extension in Minimalism style (takes 12 lines!)
registerEntity('droneBeacon', (ctx, o = {}, t = 0) => {
  const hover = Math.sin(t * 5) * 8;
  ctx.save();
  ctx.translate(o.x ?? 540, (o.y ?? 500) + hover);
  rr(ctx, -32, -16, 64, 32, 10);
  ctx.fillStyle = PAL.slateDark;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fillStyle = PAL.terra;
  ctx.fill();
  ctx.restore();
});

function buildStory() {
  const S = [];
  const CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));

  // SHOT 1: Opening Hook — Meteor streaks down and SLAMS into downtown street!
  {
    const st = cut(0);
    const slam = Wd('slammed', 0) - st;
    add({
      id: 'S01',
      at: st,
      note: 'Opening hook: city street + meteor slam + shockwave + camera shake',
      cam: {
        from: { x: 540, y: 880, zoom: 1.06 },
        to: { x: 540, y: 980, zoom: 1.15 },
        shakes: [{ at: slam, trauma: 0.95, dur: 0.75 }],
        punches: [{ at: slam, zoom: 0.1, dur: 0.3 }],
      },
      draw(ctx, lt, d, t, cam) {
        const hitP = seg(lt, slam, slam + 0.5);
        const dropU = ez.in2(seg(lt, 0.04, slam));
        const mx = lerp(980, 560, dropU);
        const my = lerp(-120, GROUND_Y - 10, dropU);

        drawCityWorld(ctx, cam, t, {
          timeOfDay: hitP > 0.05 ? 'alert' : 'day',
          buildings: [
            { x: -100, w: 220, h: 700, style: 'concrete', seed: 11, damage: hitP * 0.4 },
            { x: 135, w: 230, h: 860, style: 'glass', seed: 22, damage: hitP * 0.7, tilt: -hitP * 0.015 },
            { x: 385, w: 205, h: 630, style: 'sage', seed: 33, damage: hitP * 0.9 },
            { x: 615, w: 245, h: 900, style: 'glass', seed: 44, damage: hitP * 0.6, tilt: hitP * 0.018 },
            { x: 880, w: 230, h: 740, style: 'terra', seed: 55, damage: hitP * 0.3 },
          ],
          cracks: hitP > 0 ? [{ x: 560, y: GROUND_Y + 25, r: 150, progress: ez.out3(hitP) }] : [],
          cars: [{ startX: 180, speed: 120, dir: 1, y: GROUND_Y + 120, color: PAL.slate }],
          onStreet() {
            // Characters react in real-time on the sidewalk
            drawCharacter(ctx, {
              who: 'male',
              x: 255,
              y: GROUND_Y,
              h: 450,
              view: 'side',
              dir: 1,
              pose: hitP > 0.02 ? 'panic' : 'walk',
              mood: hitP > 0.02 ? 'surprised' : 'neutral',
              squash: ez.impulse(lt - slam, 8, 16) * 0.4,
              t,
            });
            drawCharacter(ctx, {
              who: 'female',
              x: 785,
              y: GROUND_Y,
              h: 435,
              view: 'side',
              dir: -1,
              pose: hitP > 0.02 ? 'panic' : 'idle',
              mood: hitP > 0.02 ? 'surprised' : 'neutral',
              squash: ez.impulse(lt - slam, 8, 16) * 0.4,
              t,
            });

            if (lt < slam + 0.06) {
              drawEntity(ctx, 'meteor', { x: mx, y: my, r: 82, angle: 118, trailLen: 440 }, t);
            } else {
              drawEntity(ctx, 'meteor', { x: 560, y: GROUND_Y - 12, r: 78, heat: 0, trailLen: 0, spin: 0 }, t);
            }
            drawEntity(ctx, 'shockwave', { x: 560, y: GROUND_Y + 18, progress: seg(lt, slam, slam + 0.7), maxR: 520 }, t);
            drawEntity(ctx, 'debrisBurst', { x: 560, y: GROUND_Y + 10, dt: lt - slam, dur: 1.1, count: 22 }, t);
          },
        });
      },
    });
    cue(st + 0.08, 'riser', { dur: Math.max(0.4, slam - 0.1) });
    cue(st + slam, 'boom', { gain: 0.95 });
  }

  // SHOT 2: Interior Room — Maya sees meteor through the window + Phone Alert UI Toast
  {
    const st = cut(1);
    const al = Wd('alert', 1) - st;
    add({
      id: 'S02',
      at: st,
      trans: 'slide',
      transDur: 0.32,
      note: 'Interior room: Maya looking at phone + Minimalist Notification Toast',
      cam: {
        from: { x: 540, y: 980, zoom: 1.0 },
        to: { x: 510, y: 920, zoom: 1.08 },
      },
      draw(ctx, lt, d, t, cam) {
        drawInteriorRoom(ctx, cam, t, {
          timeOfDay: 'day',
          onWindow(c, win) {
            // Live meteor streak visible outside window!
            const streakU = seg(lt, 0.15, 0.9);
            drawEntity(c, 'meteor', {
              x: lerp(win.x + win.w + 40, win.x + 110, streakU),
              y: lerp(win.y - 20, win.y + win.h - 40, streakU),
              r: 26,
              angle: 132,
              trailLen: 150,
            }, t);
          },
          onRoom() {
            // Animated live telemetry inside the desk monitor (x:740, y:870, w:190, h:115)
            ctx.save();
            ctx.beginPath();
            ctx.rect(744, 874, 182, 107);
            ctx.clip();
            ctx.strokeStyle = lt > al ? PAL.terra : PAL.sageDark;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let gx = 0; gx <= 180; gx += 6) {
              const amp = lt > al ? 26 : 12;
              const gy = 930 + Math.sin(gx * 0.12 - t * 10) * amp * Math.sin(gx * 0.03 + t * 3);
              if (gx === 0) ctx.moveTo(744 + gx, gy);
              else ctx.lineTo(744 + gx, gy);
            }
            ctx.stroke();
            ctx.font = `700 14px ${FONT.mono}`;
            ctx.fillStyle = lt > al ? PAL.terra : PAL.slateDark;
            ctx.textAlign = 'left';
            ctx.fillText(lt > al ? 'SEISMIC // ALERT' : 'GRID // LIVE', 754, 894);
            ctx.restore();

            drawCharacter(ctx, {
              who: 'female',
              x: 420,
              y: 1470,
              h: 530,
              view: 'front',
              mood: lt > al ? 'surprised' : 'thinking',
              look: [0.3, 0.4],
              arms: { L: [-8, 12], R: [55, 62] },
              hold: (hx, hy) => {
                drawEntity(ctx, 'prop', { kind: 'phone', x: hx + 12, y: hy - 26, scale: 1.25, lit: lt > al });
                // Subtle incoming ping ring
                const ping = (lt * 1.4) % 1;
                ctx.save();
                ctx.globalAlpha = (1 - ping) * 0.65;
                ctx.strokeStyle = PAL.terra;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(hx + 12, hy - 26, 26 + ping * 34, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              },
              t,
            });
          },
        });
        // Diegetic Swiss notification toast
        if (lt >= al - 0.05) {
          MG.notificationToast(ctx, 505, 520, 760, seg(lt, al - 0.05, al + 0.35), {
            icon: '!',
            badgeCol: PAL.terra,
            title: 'CITY SEISMIC ALERT',
            body: 'Meteor impact detected 0.4 km away',
            time: '08:42',
          });
        }
      },
    });
    cue(st + 0.05, 'whoosh', { gain: 0.6 });
    cue(st + al, 'pop', { f: 620 });
  }

  // SHOT 3: Pure Minimalism Motion Graphics Beat — Seismic Data Card + Bar Chart
  {
    const st = cut(2);
    const sp = Wd('nine', 2) - st;
    add({
      id: 'S03',
      at: st,
      trans: 'curtain',
      transDur: 0.35,
      note: 'Motion graphics beat: Swiss telemetry grid + 900% counter + bar chart',
      cam: { x: 540, y: 960, zoom: 1 },
      draw(ctx, lt, d, t) {
        MG.swissCanvas(ctx, t, { tag: '01 // TELEMETRY', code: 'GRID_NYC_04' });
        MG.kineticHeadline(ctx, ['SEISMIC', 'SPIKE DETECTED'], 72, 345, seg(lt, 0.05, 0.7), {
          size: 68,
          accentLine: 1,
          accentColor: PAL.terra,
        });
        MG.statCard(ctx, 72, 525, 860, 250, seg(lt, 0.25, 1.15), {
          label: 'MAGNITUDE SURGE',
          from: 100,
          to: 940,
          suffix: '%',
          note: 'CRITICAL THRESHOLD EXCEEDED',
          noteColor: PAL.terra,
        });
        MG.barChart(ctx, 72, 810, 860, 440, [
          { label: '08:30', value: 14, color: PAL.sageLight },
          { label: '08:35', value: 22, color: PAL.sage },
          { label: '08:40', value: 38, color: PAL.slate },
          { label: '08:42', value: 94, color: PAL.terra },
        ], seg(lt, 0.35, sp + 0.6));
        // Cursor hovering onto peak bar
        MG.cursor(ctx, lerp(280, 775, SWISS_EASE(seg(lt, 0.4, 1.2))), lerp(1120, 940, SWISS_EASE(seg(lt, 0.4, 1.2))), seg(lt, 1.25, 1.8));
      },
    });
    cue(st + 0.06, 'slide', { gain: 0.65 });
    cue(st + 0.3, 'click');
    cue(st + sp, 'thud', { gain: 0.6 });
  }

  // SHOT 4: Crazy Event — Giant Hand Reaches Down Through the Clouds!
  {
    const st = cut(3);
    const gh = Wd('giant', 3) - st;
    add({
      id: 'S04',
      at: st,
      trans: 'iris',
      transDur: 0.36,
      note: 'Giant hand descends from sky toward Leo running in street',
      cam: {
        from: { x: 540, y: 920, zoom: 1.08 },
        to: { x: 500, y: 840, zoom: 0.96 },
        shakes: [{ at: gh + 0.4, trauma: 0.6, dur: 0.5 }],
      },
      draw(ctx, lt, d, t, cam) {
        const reachU = ez.out3(seg(lt, gh - 0.1, gh + 0.75));
        const grabU = ez.inout3(seg(lt, gh + 0.7, gh + 1.4));
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'dusk',
          cracks: [{ x: 760, y: GROUND_Y + 30, r: 110, progress: 1 }],
          onStreet() {
            // Leo running left away from crater
            const lx = lerp(650, 320, ez.out2(seg(lt, 0, d)));
            drawCharacter(ctx, {
              who: 'male',
              x: lx,
              y: GROUND_Y,
              h: 450,
              view: 'side',
              dir: -1,
              pose: 'run',
              mood: 'surprised',
              talk: true,
              t,
            });
            drawEntity(ctx, 'droneBeacon', { x: 210, y: 910 }, t);
            // Giant articulated hand reaching down from top!
            drawEntity(ctx, 'giantHand', {
              x: lerp(620, 490, reachU),
              y: lerp(-320, 620, reachU),
              scale: 1.85,
              angle: 178,
              grip: lerp(0.12, 0.76, grabU),
              sleeve: PAL.slateDark,
            }, t);
          },
        });
      },
    });
    cue(st + 0.05, 'whoosh', { gain: 0.7 });
    cue(st + gh, 'riser', { dur: 0.65 });
    cue(st + gh + 0.4, 'thud', { gain: 0.8 });
  }

  // SHOT 5: Towering Kaiju Monster Rises Behind Skyline & Roars!
  {
    const st = cut(4);
    const roarAt = Wd('roared', 4) - st;
    add({
      id: 'S05',
      at: st,
      trans: 'cut',
      note: 'Towering monster emerges behind skyline and roars with camera shake',
      cam: {
        from: { x: 540, y: 960, zoom: 1.0 },
        to: { x: 540, y: 920, zoom: 1.09 },
        shakes: [{ at: roarAt, trauma: 0.9, dur: 0.9 }],
        punches: [{ at: roarAt, zoom: 0.12, dur: 0.32 }],
      },
      draw(ctx, lt, d, t, cam) {
        const riseU = ez.out3(seg(lt, 0.0, 0.9));
        const roarP = seg(lt, roarAt, roarAt + 0.45) * (1 - seg(lt, roarAt + 1.2, d));
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'night',
          // Monster stands in the midground layer BEHIND foreground buildings, showing true world depth!
          onMid() {
            drawEntity(ctx, 'monster', {
              x: 540,
              y: lerp(1760, 1270, riseU),
              scale: 1.18,
              roar: roarP,
            }, t);
          },
          onStreet() {
            drawCharacter(ctx, {
              who: 'male',
              x: 340,
              y: GROUND_Y,
              h: 420,
              view: 'back',
              pose: 'panic',
              t,
            });
            drawCharacter(ctx, {
              who: 'female',
              x: 700,
              y: GROUND_Y,
              h: 405,
              view: 'back',
              pose: 'panic',
              t,
            });
          },
        });
      },
    });
    cue(st + 0.08, 'riser', { dur: 0.7 });
    cue(st + roarAt, 'roar', { dur: 1.15, gain: 0.95 });
  }

  // SHOT 6: Motion Graphics Escape Route Map Widget (Minimalism UI)
  {
    const st = cut(5);
    add({
      id: 'S06',
      at: st,
      trans: 'gridWipe',
      transDur: 0.36,
      note: 'Motion graphics beat: Swiss map route & pin drop + progress bar',
      cam: { x: 540, y: 960, zoom: 1 },
      draw(ctx, lt, d, t) {
        MG.swissCanvas(ctx, t, { tag: '02 // NAVIGATION', code: 'SAFE_ZONE_B' });
        MG.kineticHeadline(ctx, ['REROUTING', 'TO SAFE ZONE'], 72, 345, seg(lt, 0.05, 0.6), {
          size: 64,
          accentLine: 1,
          accentColor: PAL.sageDark,
        });
        MG.mapRouteWidget(ctx, 72, 520, 860, 520, seg(lt, 0.15, Math.min(1.6, d - 0.25)));
        MG.editorialCard(ctx, 72, 1080, 860, 165, seg(lt, 0.2, 0.7), { accent: PAL.sage }, (c, cw) => {
          c.font = `800 28px ${FONT.display}`;
          c.fillStyle = PAL.ink;
          c.textAlign = 'left';
          c.fillText('EVACUATION CORRIDOR', 36, 54);
          MG.progressBar(c, 36, 86, cw - 72, seg(lt, 0.35, d - 0.15), { color: PAL.sage });
        });
      },
    });
    cue(st + 0.06, 'whoosh', { gain: 0.55 });
    cue(st + 1.1, 'pop', { f: 560 });
  }

  // SHOT 7: Seamless Loop Outro back to downtown morning!
  {
    const st = cut(6);
    add({
      id: 'S07',
      at: st,
      trans: 'slide',
      transDur: 0.32,
      note: 'Outro loop back into Tuesday morning street',
      cam: {
        from: { x: 540, y: 980, zoom: 1.02 },
        to: { x: 540, y: 880, zoom: 1.06 },
      },
      draw(ctx, lt, d, t, cam) {
        drawCityWorld(ctx, cam, t, {
          timeOfDay: 'day',
          cars: [{ startX: 250, speed: 150, dir: 1, y: GROUND_Y + 235, color: PAL.terra, scale: 1.4 }],
          onStreet() {
            drawCharacter(ctx, {
              who: 'male',
              x: 410,
              y: GROUND_Y,
              h: 455,
              view: 'front',
              pose: 'thinking',
              mood: 'annoyed',
              t,
            });
            drawCharacter(ctx, {
              who: 'female',
              x: 650,
              y: GROUND_Y,
              h: 440,
              view: 'front',
              pose: 'wave',
              mood: 'happy',
              t,
            });
            MG.speechBubble(ctx, 690, GROUND_Y - 465, 'Seriously?!', seg(lt, 0.15, 0.55), { bg: PAL.sage });
          },
        });
      },
    });
    cue(st + 0.2, 'pop', { f: 480 });
  }

  return { shots: S, cues: CUES };
}

bootEngine(buildStory);
