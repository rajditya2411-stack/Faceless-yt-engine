// Neubrutalism Engine — "Photos in Motion" Still-First Cinematography & Relighting
// 5-shot visual grammar + comic halftone/vignette/spotlight relighting + foreground silhouettes.
import { clamp, rng, TAU } from './math.js';
import { PAL, INK_W, FONT, rr, circle, line, poly, dotGrid } from './draw.js';
import { W, H } from './camera.js';
import { technicalStage, mapDetails, drawAmbientDepth } from '../../shared/stage-details.js';

export function kenBurns(mode = 'pushIn', opts = {}) {
  const cx = opts.x ?? W * 0.5;
  const cy = opts.y ?? H * 0.48;
  const dx = opts.dx ?? 30;
  const dy = opts.dy ?? -16;
  const z0 = opts.z0 ?? 1.03;
  const z1 = opts.z1 ?? 1.12;
  if (mode === 'pullOut') return { from: { x: cx, y: cy, zoom: z1 }, to: { x: cx, y: cy, zoom: z0 }, drift: 0.25 };
  if (mode === 'panRight') return { from: { x: cx - dx, y: cy, zoom: z0 }, to: { x: cx + dx, y: cy, zoom: z0 + 0.03 }, drift: 0.25 };
  if (mode === 'panLeft') return { from: { x: cx + dx, y: cy, zoom: z0 }, to: { x: cx - dx, y: cy, zoom: z0 + 0.03 }, drift: 0.25 };
  if (mode === 'tiltUp') return { from: { x: cx, y: cy + Math.abs(dy) * 2, zoom: z0 }, to: { x: cx, y: cy - Math.abs(dy) * 2, zoom: z0 + 0.04 }, drift: 0.25 };
  return { from: { x: cx, y: cy, zoom: z0 }, to: { x: cx, y: cy + dy * 0.5, zoom: z1 }, drift: 0.25 };
}

export function drawAtmosphere(ctx, opts = {}, t = 0) {
  ctx.save();
  if (opts.spotlight) {
    const sx = opts.spotlight.x ?? W * 0.5;
    const sy = opts.spotlight.y ?? H * 0.48;
    const r = opts.spotlight.r ?? 540;
    const dark = clamp(opts.spotlight.darkness ?? 0.52, 0, 0.9);
    const vg = ctx.createRadialGradient(sx, sy, r * 0.42, sx, sy, Math.max(W, H) * 0.82);
    vg.addColorStop(0, 'rgba(17, 17, 17, 0)');
    vg.addColorStop(1, `rgba(17, 17, 17, ${dark})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
  if (opts.vignette) {
    const a = clamp(typeof opts.vignette === 'number' ? opts.vignette : 0.22, 0, 0.75);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.46, 340, W * 0.5, H * 0.5, 1180);
    g.addColorStop(0, 'rgba(17, 17, 17, 0)');
    g.addColorStop(1, `rgba(17, 17, 17, ${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (opts.motes) {
    const count = opts.motes.count ?? 22;
    const col = opts.motes.color ?? PAL.yellow;
    const rnd = rng(opts.motes.seed ?? 404);
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const bx = rnd() * W;
      const by = rnd() * H;
      const sp = 16 + rnd() * 28;
      const r = 3 + rnd() * 4;
      const mx = (bx + Math.sin(t * 0.9 + i) * 28 + W) % W;
      const my = (by + t * sp * (opts.motes.dir ?? 1) + H) % H;
      circle(ctx, mx, my, r, col, PAL.ink, 1.5);
    }
  }
  if (opts.foreground) {
    const silCol = opts.foregroundColor ?? PAL.ink;
    ctx.fillStyle = silCol;
    if (opts.foreground === 'railing') {
      ctx.fillRect(0, 1480, W, 32);
      for (let rx = 40; rx < W; rx += 180) ctx.fillRect(rx, 1480, 24, 440);
    } else if (opts.foreground === 'pillars') {
      ctx.fillRect(0, 0, 72, H);
      ctx.fillRect(W - 72, 0, 72, H);
    }
  }
  ctx.restore();
}

export function drawCloseUpStage(ctx, opts = {}, drawSubjectFn, t = 0) {
  ctx.save();
  ctx.fillStyle = opts.bg ?? PAL.bg;
  ctx.fillRect(0, 0, W, H);
  dotGrid(ctx, 0, 0, W, H, 36, opts.gridColor ?? 'rgba(17,17,17,0.08)', 2.5);
  ctx.fillStyle = opts.shapeColor ?? 'rgba(25, 211, 218, 0.12)';
  ctx.fillRect(80, 200, 240, 1200);
  ctx.fillRect(380, 120, 320, 1280);
  ctx.fillRect(740, 260, 260, 1140);
  technicalStage(ctx, opts);
  if (opts.ambient !== false) {
    drawAmbientDepth(ctx, t, { dark: !!opts.dark, accent: opts.dark ? PAL.cyan : PAL.yellow, secondary: PAL.coral, motes: 10 });
  }
  if (drawSubjectFn) drawSubjectFn(ctx, t);
  drawAtmosphere(ctx, { vignette: opts.vignette ?? 0.2, spotlight: opts.spotlight, motes: opts.motes }, t);
  ctx.restore();
}

export function drawObjectInsertStage(ctx, opts = {}, drawObjectFn, t = 0) {
  ctx.save();
  ctx.fillStyle = opts.surface ?? PAL.bg;
  ctx.fillRect(0, 0, W, H);
  dotGrid(ctx, 0, 0, W, H, 36, 'rgba(17,17,17,0.08)', 2.5);
  if (opts.workbench !== false) {
    // Subtle drafting-mat rule lines & registration frame so macro stages never feel empty
    ctx.strokeStyle = 'rgba(17,17,17,0.09)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 210, 908, 1280);
    line(ctx, [[42, 300], [950, 300]], 'rgba(17,17,17,0.07)', 2);
    line(ctx, [[42, 1370], [950, 1370]], 'rgba(17,17,17,0.07)', 2);
  }
  technicalStage(ctx, opts);
  if (opts.ambient !== false) {
    drawAmbientDepth(ctx, t, { dark: !!opts.dark, accent: opts.dark ? PAL.cyan : PAL.yellow, secondary: PAL.coral, motes: 10 });
  }
  if (drawObjectFn) drawObjectFn(ctx, t);
  drawAtmosphere(ctx, { spotlight: opts.spotlight ?? { x: W * 0.5, y: H * 0.45, r: 620, darkness: 0.34 } }, t);
  ctx.restore();
}

export function drawIllustratedMap(ctx, optsOrX = {}, tOrY = 0, boxW, boxH, boxOpts = {}, boxT = 0) {
  const isBoxed = typeof optsOrX === 'number' && typeof tOrY === 'number' && Number.isFinite(boxW) && Number.isFinite(boxH);
  if (isBoxed) {
    const x = optsOrX, y = tOrY, w = boxW, h = boxH;
    const rawOpts = (boxOpts && typeof boxOpts === 'object') ? { ...boxOpts } : {};
    if (Array.isArray(rawOpts.route) && rawOpts.route.length >= 2 && Array.isArray(rawOpts.route[0])) {
      const f = rawOpts.route[0], last = rawOpts.route[rawOpts.route.length - 1];
      rawOpts.route = {
        from: [f[0] <= 1 ? f[0] * W : f[0], f[1] <= 1 ? f[1] * H : f[1]],
        to: [last[0] <= 1 ? last[0] * W : last[0], last[1] <= 1 ? last[1] * H : last[1]],
      };
    }
    ctx.save();
    rr(ctx, x + 8, y + 8, w, h, 14);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
    ctx.beginPath();
    rr(ctx, x, y, w, h, 14);
    ctx.save();
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(w / W, h / H);
    drawIllustratedMap(ctx, { vignette: 0.12, ...rawOpts }, Number.isFinite(+boxT) ? +boxT : 0);
    ctx.restore();
    rr(ctx, x, y, w, h, 14);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.stroke();
    ctx.restore();
    return;
  }
  const opts = (optsOrX && typeof optsOrX === 'object') ? optsOrX : {};
  const t = Number.isFinite(+tOrY) ? +tOrY : 0;
  ctx.save();
  ctx.fillStyle = opts.land ?? '#EFECE0';
  ctx.fillRect(0, 0, W, H);
  dotGrid(ctx, 0, 0, W, H, 44, 'rgba(17,17,17,0.08)', 2.2);

  if (opts.mode === 'cityGrid') {
    const blocks = opts.blocks || [
      [30, 180, 270, 260, '#E3DEC8'],
      [350, 180, 310, 260, '#D9E8CE'],
      [710, 180, 340, 260, '#E3DEC8'],
      [30, 500, 270, 330, '#E3DEC8'],
      [350, 500, 310, 330, '#E7E3D2'],
      [710, 500, 340, 330, '#D9E8CE'],
      [30, 890, 270, 340, '#E7E3D2'],
      [350, 890, 310, 340, '#E3DEC8'],
      [710, 890, 340, 340, '#E7E3D2'],
      [30, 1290, 270, 360, '#D9E8CE'],
      [350, 1290, 310, 360, '#E3DEC8'],
      [710, 1290, 340, 360, '#E3DEC8'],
    ];
    for (const [bx, by, bw, bh, col] of blocks) {
      rr(ctx, bx, by, bw, bh, 14);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = 'rgba(17,17,17,0.22)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Footprint building silhouettes inside each city block
      ctx.fillStyle = 'rgba(17,17,17,0.08)';
      ctx.fillRect(bx + 24, by + 24, bw * 0.42, bh * 0.36);
      ctx.fillRect(bx + bw * 0.56, by + 28, bw * 0.34, bh * 0.44);
      ctx.fillRect(bx + 24, by + bh * 0.56, bw * 0.66, bh * 0.30);
    }

    // Road and park layers are drawn together below for consistent compositing.
  }

  mapDetails(ctx, opts, t, 'neubrutalism');
  if (opts.river !== false) {
    ctx.beginPath();
    ctx.moveTo(-40, opts.riverY ?? 880);
    ctx.bezierCurveTo(320, (opts.riverY ?? 880) - 110, 740, (opts.riverY ?? 880) + 120, W + 40, (opts.riverY ?? 880) - 30);
    ctx.strokeStyle = PAL.cyan;
    ctx.lineWidth = opts.riverWidth ?? 130;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.stroke();
  }
  if (opts.route) {
    const { from, to } = opts.route;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.quadraticCurveTo((from[0] + to[0]) * 0.5, Math.min(from[1], to[1]) - 150, to[0], to[1]);
    ctx.strokeStyle = PAL.coral;
    ctx.lineWidth = 9;
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -((t * (opts.route.speed ?? 54)) % 32);
    ctx.stroke();
    ctx.restore();
    for (const pt of [from, to]) {
      circle(ctx, pt[0], pt[1], 20, PAL.yellow, PAL.ink, INK_W);
    }
  }
  drawAtmosphere(ctx, { vignette: opts.vignette ?? 0.2 }, t);
  ctx.restore();
}
