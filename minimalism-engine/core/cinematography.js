// Minimalism Engine — "Photos in Motion" Still-First Cinematography & Relighting
// Implements the 5-shot visual grammar (wide_establishing, closeup_face, object_insert, profile_action, top_down_map),
// atmospheric relighting (fog bands, radial spotlights, vignettes, motes), and foreground silhouettes.
import { clamp, lerp, rng, TAU } from './math.js';
import { PAL, FONT, rr, circle, ell, line, poly } from './draw.js';
import { W, H } from './camera.js';
import { technicalStage, mapDetails, drawAmbientDepth } from '../../shared/stage-details.js';

/**
 * Smooth Ken Burns camera preset for still-first shots ("photos in motion").
 */
export function kenBurns(mode = 'pushIn', opts = {}) {
  const cx = opts.x ?? W * 0.5;
  const cy = opts.y ?? H * 0.48;
  const dx = opts.dx ?? 28;
  const dy = opts.dy ?? -16;
  const z0 = opts.z0 ?? 1.03;
  const z1 = opts.z1 ?? 1.11;
  if (mode === 'pullOut') {
    return { from: { x: cx, y: cy, zoom: z1 }, to: { x: cx, y: cy, zoom: z0 }, drift: 0.25 };
  }
  if (mode === 'panRight') {
    return { from: { x: cx - dx, y: cy, zoom: z0 }, to: { x: cx + dx, y: cy, zoom: z0 + 0.03 }, drift: 0.25 };
  }
  if (mode === 'panLeft') {
    return { from: { x: cx + dx, y: cy, zoom: z0 }, to: { x: cx - dx, y: cy, zoom: z0 + 0.03 }, drift: 0.25 };
  }
  if (mode === 'tiltUp') {
    return { from: { x: cx, y: cy + Math.abs(dy) * 2, zoom: z0 }, to: { x: cx, y: cy - Math.abs(dy) * 2, zoom: z0 + 0.04 }, drift: 0.25 };
  }
  return { from: { x: cx, y: cy, zoom: z0 }, to: { x: cx, y: cy + dy * 0.5, zoom: z1 }, drift: 0.25 };
}

/**
 * Atmospheric relighting, depth fog, radial spotlight/torch cone, motes, and foreground framing silhouettes.
 */
export function drawAtmosphere(ctx, opts = {}, t = 0) {
  ctx.save();

  // 1. Horizontal depth fog bands
  if (opts.fog) {
    const fogCol = opts.fogColor ?? 'rgba(244, 241, 234, 0.34)';
    const yBase = opts.fogY ?? 1120;
    for (let i = 0; i < 3; i++) {
      const fy = yBase + i * 70 + Math.sin(t * 0.8 + i) * 8;
      const g = ctx.createLinearGradient(0, fy - 90, 0, fy + 90);
      g.addColorStop(0, 'rgba(244,241,234,0)');
      g.addColorStop(0.5, fogCol);
      g.addColorStop(1, 'rgba(244,241,234,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, fy - 90, W, 180);
    }
  }

  // 2. Radial spotlight / desk lamp / emergency corner glow
  if (opts.spotlight) {
    const sx = opts.spotlight.x ?? W * 0.5;
    const sy = opts.spotlight.y ?? H * 0.48;
    const r = opts.spotlight.r ?? 540;
    const dark = clamp(opts.spotlight.darkness ?? 0.52, 0, 0.9);
    const warm = opts.spotlight.warm ?? 'rgba(255, 224, 175, 0.14)';

    const wg = ctx.createRadialGradient(sx, sy, 20, sx, sy, r);
    wg.addColorStop(0, warm);
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);

    const vg = ctx.createRadialGradient(sx, sy, r * 0.42, sx, sy, Math.max(W, H) * 0.82);
    vg.addColorStop(0, 'rgba(18, 22, 28, 0)');
    vg.addColorStop(1, `rgba(18, 22, 28, ${dark})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Soft editorial edge vignette
  if (opts.vignette) {
    const a = clamp(typeof opts.vignette === 'number' ? opts.vignette : 0.24, 0, 0.75);
    const g = ctx.createRadialGradient(W * 0.5, H * 0.46, 320, W * 0.5, H * 0.5, 1180);
    g.addColorStop(0, 'rgba(20, 22, 26, 0)');
    g.addColorStop(1, `rgba(20, 22, 26, ${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 4. Drifting dust / snow / ember motes
  if (opts.motes) {
    const count = opts.motes.count ?? 22;
    const col = opts.motes.color ?? 'rgba(250, 248, 242, 0.45)';
    const rnd = rng(opts.motes.seed ?? 404);
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const bx = rnd() * W;
      const by = rnd() * H;
      const sp = 14 + rnd() * 26;
      const r = 2 + rnd() * 3.5;
      const mx = (bx + Math.sin(t * 0.9 + i) * 26 + W) % W;
      const my = (by + t * sp * (opts.motes.dir ?? 1) + H) % H;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, TAU);
      ctx.fill();
    }
  }

  // 5. Foreground edge silhouette framing (adds immediate 3D depth to stills)
  if (opts.foreground) {
    const silCol = opts.foregroundColor ?? '#1C2026';
    ctx.fillStyle = silCol;
    if (opts.foreground === 'railing') {
      // Dark bridge railing post & rail on bottom-left/right foreground
      ctx.fillRect(0, 1480, W, 28);
      for (let rx = 40; rx < W; rx += 180) {
        ctx.fillRect(rx, 1480, 22, 440);
      }
    } else if (opts.foreground === 'pillars') {
      ctx.fillRect(0, 0, 74, H);
      ctx.fillRect(W - 74, 0, 74, H);
    } else if (opts.foreground === 'trees') {
      poly(ctx, [[0, 1920], [0, 920], [115, 1180], [65, 1920]], silCol);
      poly(ctx, [[W, 1920], [W, 960], [W - 105, 1220], [W - 58, 1920]], silCol);
    }
  }

  ctx.restore();
}

/**
 * Tight Head-and-Shoulders Close-Up Stage against a softly muted architectural backdrop.
 * Ideal for emotional beats (shock, anger, realization, disbelief) with minimal motion.
 */
export function drawCloseUpStage(ctx, opts = {}, drawSubjectFn, t = 0) {
  const bgTop = opts.bgTop ?? '#D8D4CA';
  const bgBot = opts.bgBot ?? '#EAE5DA';
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Soft muted background architecture shapes (low contrast so character face pops)
  ctx.fillStyle = opts.shapeColor ?? 'rgba(35, 37, 40, 0.06)';
  ctx.fillRect(70, 220, 240, 1150);
  ctx.fillRect(360, 140, 320, 1230);
  ctx.fillRect(740, 290, 260, 1080);

  // Subtle horizontal wall trim
  line(ctx, [[0, 1220], [W, 1220]], 'rgba(35, 37, 40, 0.14)', 3);

  technicalStage(ctx, opts);
  if (opts.ambient !== false) {
    drawAmbientDepth(ctx, t, { dark: opts.dark ?? (PAL.mode === 'dark'), accent: PAL.accent || PAL.terra, secondary: PAL.secondary || PAL.sage, motes: 10 });
  }
  if (drawSubjectFn) drawSubjectFn(ctx, t);
  drawAtmosphere(ctx, { vignette: opts.vignette ?? 0.25, spotlight: opts.spotlight, motes: opts.motes }, t);
  ctx.restore();
}

/**
 * Macro Object Insert Stage (letter, document, sign, envelope, mechanism) with directional shadow.
 */
export function drawObjectInsertStage(ctx, opts = {}, drawObjectFn, t = 0) {
  ctx.save();
  ctx.fillStyle = opts.surface ?? '#E7E1D5';
  ctx.fillRect(0, 0, W, H);

  // Subtle wood / desk grain hairlines
  ctx.strokeStyle = 'rgba(35, 37, 40, 0.05)';
  ctx.lineWidth = 2;
  for (let y = 140; y < H; y += 140) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  technicalStage(ctx, opts);
  if (opts.ambient !== false) {
    drawAmbientDepth(ctx, t, { dark: opts.dark ?? (PAL.mode === 'dark'), accent: PAL.accent || PAL.terra, secondary: PAL.secondary || PAL.sage, motes: 10 });
  }
  if (drawObjectFn) drawObjectFn(ctx, t);
  drawAtmosphere(ctx, {
    spotlight: opts.spotlight ?? { x: W * 0.48, y: H * 0.44, r: 620, darkness: 0.36 },
    motes: opts.motes,
  }, t);
  ctx.restore();
}

/**
 * Pure Illustrated Top-Down World Map (river, roads, bridge gap, pins — NOT a UI dashboard widget).
 */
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
    ctx.beginPath();
    rr(ctx, x, y, w, h, 14);
    ctx.save();
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(w / W, h / H);
    drawIllustratedMap(ctx, { vignette: 0.12, ...rawOpts }, Number.isFinite(+boxT) ? +boxT : 0);
    ctx.restore();
    rr(ctx, x, y, w, h, 14);
    ctx.strokeStyle = PAL.border || PAL.gridLine || PAL.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    return;
  }
  const opts = (optsOrX && typeof optsOrX === 'object') ? optsOrX : {};
  const t = Number.isFinite(+tOrY) ? +tOrY : 0;
  ctx.save();
  ctx.fillStyle = opts.land ?? '#EDE7DA';
  ctx.fillRect(0, 0, W, H);

  // Faint cartographic lat/lon lines
  ctx.strokeStyle = 'rgba(74, 82, 90, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 90; x < W; x += 180) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 120; y < H; y += 180) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Winding river if requested
  mapDetails(ctx, opts, t, 'minimalism');
  if (opts.river !== false) {
    ctx.beginPath();
    ctx.moveTo(-40, opts.riverY ?? 880);
    ctx.bezierCurveTo(320, (opts.riverY ?? 880) - 110, 740, (opts.riverY ?? 880) + 120, W + 40, (opts.riverY ?? 880) - 30);
    ctx.strokeStyle = opts.riverColor ?? '#8AA3AE';
    ctx.lineWidth = opts.riverWidth ?? 130;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Dashed route path between two map pins
  if (opts.route) {
    const { from, to, progress = 1 } = opts.route;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.quadraticCurveTo((from[0] + to[0]) * 0.5, Math.min(from[1], to[1]) - 150, to[0], to[1]);
    ctx.strokeStyle = PAL.terra;
    ctx.lineWidth = 7;
    ctx.setLineDash([16, 14]);
    ctx.lineDashOffset = -((t * (opts.route.speed ?? 48)) % 30);
    ctx.stroke();
    ctx.restore();

    for (const pt of [from, to]) {
      circle(ctx, pt[0], pt[1], 18, PAL.terra, PAL.ink, 3);
      circle(ctx, pt[0], pt[1], 6, PAL.bgCard);
    }
    if (progress > 0 && opts.route.fromLabel) {
      ctx.font = `800 30px ${FONT.mono}`;
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'center';
      ctx.fillText(opts.route.fromLabel, from[0], from[1] + 46);
    }
    if (progress > 0.3 && opts.route.toLabel) {
      ctx.font = `800 30px ${FONT.mono}`;
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'center';
      ctx.fillText(opts.route.toLabel, to[0], to[1] + 46);
    }
  }

  drawAtmosphere(ctx, { vignette: 0.22 }, t);
  ctx.restore();
}
