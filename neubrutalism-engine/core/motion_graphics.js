// Neubrutalism Engine — Style-Native Motion Graphics & UI Widgets
// Faithful to Neubrutalism Design Sheet:
// Thick 4.5px black outlines, zero-blur hard offset shadows (+10,+10), browser windows (- □ ×),
// tilted sticker headlines, coral '!' & cyan '?' bubbles, lime/cyan pill progress bars, arrow cursor + starburst click.
import { clamp, lerp, ez, BRUTAL_POP, TAU, DEG } from './math.js';
import { PAL, INK_W, FONT, rr, circle, poly, line, dotGrid, brutalBox, comicStarburst, fitText, setPalette } from './draw.js';
import { W, H } from './camera.js';
import { technicalStage, drawAmbientDepth, lerpColor, rgba, cubicPoint } from '../../shared/stage-details.js';

let _canvasDark = false;

export function resetCanvasTheme() {
  _canvasDark = PAL.mode === 'dark';
}

export function brutalCanvas(ctx, t = 0, opts = {}) {
  const time = Number.isFinite(+t) ? +t : 0;
  if (opts.palette) setPalette(opts.palette);
  const isDark = opts.theme === 'dark' || PAL.mode === 'dark';
  _canvasDark = isDark;
  const bg = opts.bg || (PAL.mode === 'dark' ? PAL.bg : (isDark ? '#151822' : PAL.bg));
  ctx.fillStyle = bg;
  ctx.fillRect(-100, -100, W + 200, H + 200);

  const gridStep = (typeof opts.grid === 'number' && opts.grid > 1) ? opts.grid : (opts.step || 54);
  const dotCol = opts.dotColor || (isDark ? 'rgba(255,253,245,0.11)' : 'rgba(17,17,17,0.11)');
  const showGridLines = opts.gridLines !== undefined ? !!opts.gridLines : !!opts.grid;

  if (showGridLines) {
    ctx.save();
    ctx.strokeStyle = opts.gridLineColor || (isDark ? 'rgba(25,211,218,0.10)' : 'rgba(17,17,17,0.06)');
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += gridStep * 2) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += gridStep * 2) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
  }

  dotGrid(ctx, 0, 0, W, H, gridStep, dotCol, 2.4);
  technicalStage(ctx, opts, isDark);
  drawAmbientDepth(ctx, time, {
    ambient: opts.ambient,
    dark: isDark,
    accent: opts.ambientAccent || (isDark ? PAL.cyan : PAL.yellow),
    secondary: opts.ambientSecondary || PAL.coral,
    motes: opts.motes,
    width: W,
    height: H,
  });

  // Subtle architectural / tactical skyline silhouette in lower background to ground characterless worlds
  if (opts.skyline) {
    const silCol = opts.skylineColor || (isDark ? 'rgba(255,253,245,0.05)' : 'rgba(17,17,17,0.05)');
    const baseY = opts.skylineY ?? 1500;
    const heights = [180, 290, 220, 360, 250, 310, 195, 275, 230];
    ctx.save();
    ctx.fillStyle = silCol;
    const bw = Math.ceil(W / heights.length);
    heights.forEach((bh, idx) => {
      ctx.fillRect(idx * bw, baseY - bh, bw - 8, bh + 450);
    });
    ctx.restore();
  }

  // Corner registration brackets inside safe frame
  if (opts.brackets) {
    const bCol = isDark ? 'rgba(232,255,42,0.45)' : 'rgba(17,17,17,0.22)';
    const bx0 = 36, bx1 = 948, by0 = 204, by1 = 1480, bl = 26;
    line(ctx, [[bx0, by0 + bl], [bx0, by0], [bx0 + bl, by0]], bCol, 3.5);
    line(ctx, [[bx1 - bl, by0], [bx1, by0], [bx1, by0 + bl]], bCol, 3.5);
    line(ctx, [[bx0, by1 - bl], [bx0, by1], [bx0 + bl, by1]], bCol, 3.5);
    line(ctx, [[bx1 - bl, by1], [bx1, by1], [bx1, by1 - bl]], bCol, 3.5);
  }

  if (opts.hudBar) {
    const barBg = opts.barBg || (isDark ? PAL.bgCard : PAL.white);
    hudHeader(ctx, opts.tag || 'SYSTEM', opts.code || 'LIVE', 1, {
      y: opts.hudY ?? 296,
      tagBg: opts.tagBg || opts.accent || PAL.yellow,
      barBg,
      fg: isDark ? PAL.white : PAL.ink,
      dotCol: opts.dotColorHud || PAL.coral,
    });
  } else if (opts.tag) {
    ctx.save();
    ctx.font = `900 26px ${FONT.mono}`;
    const tw = ctx.measureText(opts.tag).width;
    const pw = clamp(tw + 48, 220, 620);
    brutalBox(ctx, 56, 296, pw, 56, 12, opts.tagBg || opts.accent || PAL.yellow, { shadowX: 6, shadowY: 6 });
    fitText(ctx, opts.tag, 56 + pw * 0.5, 325, pw - 28, `900 26px ${FONT.mono}`, PAL.ink, 'center', 'middle');
    ctx.restore();
  }
}

/**
 * Full-width top HUD strip (x: 56..940, y: 296..362) inside 9:16 safe zone.
 */
export function hudHeader(ctx, tag, code = '', p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  const x = opts.x ?? 56;
  const y = opts.y ?? 296;
  const w = opts.w ?? 884;
  const h = opts.h ?? 66;
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.scale(u, u);
  ctx.translate(-w * 0.5, -h * 0.5);

  brutalBox(ctx, 0, 0, w, h, 14, opts.barBg || PAL.white, { shadowX: 7, shadowY: 7 });

  // Auto-sized left tag pill
  ctx.font = `900 25px ${FONT.mono}`;
  const tw = ctx.measureText(String(tag)).width;
  const pw = clamp(tw + 40, 160, w * 0.56);
  brutalBox(ctx, 8, 8, pw, h - 16, 10, opts.tagBg || opts.accent || PAL.yellow, { shadowX: 0, shadowY: 0, lw: 3.5 });
  fitText(ctx, String(tag), 8 + pw * 0.5, h * 0.5 + 1, pw - 20, `900 25px ${FONT.mono}`, PAL.cardText || PAL.ink, 'center', 'middle');

  // Right live dot + mono code
  if (code) {
    circle(ctx, w - 30, h * 0.5, 10, opts.dotCol || PAL.coral, PAL.ink, 3);
    fitText(ctx, String(code), w - 52, h * 0.5 + 1, w - pw - 84, `900 25px ${FONT.mono}`, opts.fg || PAL.ink, 'right', 'middle');
  }
  ctx.restore();
}

/**
 * Tilted Neubrutalist Sticker Slam Headlines (plus optional Reel-2 highlighter bar + thick underline mode).
 */
export function kineticSlam(ctx, items, x, y, p, opts = {}) {
  const lineH = opts.lineH || 104;
  if (opts.mode === 'highlight') {
    const hiIdx = opts.highlightLine ?? Math.max(0, items.length - 1);
    const sz = opts.size || 66;
    const align = opts.align || 'center';
    const isDark = opts.dark ?? _canvasDark;
    const defaultFg = opts.fg || opts.color || (isDark ? PAL.white : PAL.ink);
    items.forEach((it, i) => {
      const txt = typeof it === 'string' ? it : (it?.text ?? '');
      const obj = typeof it === 'string' ? { text: it } : (it || { text: '' });
      const lp = BRUTAL_POP(clamp((p - i * 0.12) / 0.42));
      if (lp <= 0.01) return;
      const isHi = obj.highlight ?? (i === hiIdx);
      const ly = y + i * lineH;
      ctx.save();
      ctx.font = `900 ${sz}px ${FONT.display}`;
      const mw = Math.min(W - 160, ctx.measureText(txt).width);
      if (isHi) {
        const bw = mw + 44;
        const bh = sz + 18;
        const bx = align === 'center' ? x - bw * 0.5 : align === 'right' ? x - bw + 22 : x - 22;
        const by = ly - bh * 0.5;
        brutalBox(ctx, bx, by, bw * clamp(lp), bh, 12, obj.bg || PAL.yellow, { shadowX: 6, shadowY: 6, lw: 3.5 });
        const uy = by + bh + 12;
        line(ctx, [[bx - 8, uy], [bx - 8 + (bw + 16) * clamp(lp), uy]], opts.underlineColor || (isDark ? PAL.yellow : PAL.ink), 6);
      }
      const hiAutoFg = isHi && obj.bg && PAL.coral && obj.bg === PAL.coral ? '#FFFDF5' : PAL.ink;
      const fgCol = obj.fg || obj.color || (isHi ? hiAutoFg : defaultFg);
      fitText(ctx, txt, x, ly + 2, W - 160, `900 ${sz}px ${FONT.display}`, fgCol, align, 'middle');
      ctx.restore();
    });
    return;
  }

  items.forEach((it, i) => {
    const obj = typeof it === 'string' ? { text: it } : (it || { text: '' });
    const lp = BRUTAL_POP(clamp((p - i * 0.12) / 0.42));
    if (lp <= 0.01) return;
    const rot = (obj.rot ?? (i % 2 ? 1.8 : -2.2)) * DEG;
    const bg = obj.bg || (i % 2 ? PAL.yellow : PAL.cyan);
    const sz = obj.size || opts.size || 62;

    ctx.save();
    ctx.font = `900 ${sz}px ${FONT.display}`;
    const tw = ctx.measureText(obj.text).width;
    const bw = Math.min(W - 180, tw + 56);
    const bh = sz + 30;
    ctx.translate(x, y + i * lineH);
    ctx.rotate(rot);
    ctx.scale(lp, lp);
    brutalBox(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 14, bg, { shadowX: 9, shadowY: 9 });
    fitText(ctx, obj.text, 0, 3, bw - 36, `900 ${sz}px ${FONT.display}`, obj.fg || obj.color || PAL.ink, 'center', 'middle');
    ctx.restore();
  });
}

/**
 * Iconic Neubrutalist OS/Browser Window (supports Z-tilt and straddling cornerBadge).
 */
export function brutalWindow(ctx, x, y, w, h, p = 1, opts = {}, contentFn = null) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  if (opts.rot) ctx.rotate(opts.rot * DEG);
  ctx.scale(u, u);
  ctx.translate(-w * 0.5, -h * 0.5);

  brutalBox(ctx, 0, 0, w, h, 14, opts.bg || PAL.white, { shadowX: 11, shadowY: 11 });

  // Title bar
  const th = 58;
  rr(ctx, 0, 0, w, th, [14, 14, 0, 0]);
  ctx.fillStyle = opts.headerCol || PAL.coral;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  if (opts.title) {
    fitText(ctx, opts.title, 22, th * 0.52, w - 160, `900 25px ${FONT.display}`, PAL.cardText || PAL.ink, 'left', 'middle');
  }

  // Window control dots / icons (- □ ×)
  for (let i = 0; i < 3; i++) {
    const bx = w - 34 - i * 38;
    circle(ctx, bx, th * 0.5, 11, i === 0 ? PAL.yellow : i === 1 ? PAL.lime : PAL.white, PAL.ink, 3);
  }

  if (contentFn) {
    ctx.save();
    ctx.translate(0, th);
    contentFn(ctx, w, h - th, u);
    ctx.restore();
  }

  if (opts.cornerBadge) {
    const b = typeof opts.cornerBadge === 'string' ? { text: opts.cornerBadge } : opts.cornerBadge;
    cornerPillBadge(ctx, 0, 0, w, b.text, p, { ...b, cardH: h });
  }
  ctx.restore();
}

/**
 * Chunky Stat Badge with hard shadow + animated count-up.
 */
export function statBadge(ctx, x, y, w, h, p, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.rotate((opts.rot ?? -1.6) * DEG);
  ctx.scale(u, u);
  ctx.translate(-w * 0.5, -h * 0.5);
  brutalBox(ctx, 0, 0, w, h, 16, opts.bg || PAL.yellow, { shadowX: 10, shadowY: 10 });

  const lblSz = opts.labelSize || 27;
  ctx.font = `900 24px ${FONT.mono}`;
  const pillW = opts.pill ? Math.min(w*.42,Math.max(130,ctx.measureText(String(opts.pill)).width+36)) : 0;
  fitText(
    ctx,
    String(opts.label || 'STAT').toUpperCase(),
    28,
    38,
    w - 56 - (pillW ? pillW + 16 : 0),
    `900 ${lblSz}px ${FONT.mono}`,
    PAL.ink,
    'left',
    'middle'
  );

  if (opts.pill) {
    ctx.save();
    ctx.font = `900 24px ${FONT.mono}`;
    const pw = pillW;
    brutalBox(ctx, w - pw - 22, 18, pw, 44, 10, opts.pillBg || PAL.white, { shadowX: 4, shadowY: 4, lw: 3.5 });
    fitText(ctx, String(opts.pill), w - pw * 0.5 - 22, 41, pw - 16, `900 23px ${FONT.mono}`, PAL.ink, 'center', 'middle');
    ctx.restore();
  }

  const rawVal = opts.valueText ?? opts.value ?? opts.text ?? opts.kpiText;
  let txt;
  if (rawVal !== undefined && typeof rawVal !== 'number') {
    txt = String(rawVal);
  } else {
    const target = typeof rawVal === 'number' ? rawVal : (opts.to ?? 100);
    const val = Math.round(lerp(opts.from ?? 0, target, ez.out3(clamp(p))));
    txt = `${opts.prefix || ''}${val.toLocaleString()}${opts.suffix || ''}`;
  }
  const valueTop=38+lblSz*.5+24;
  const valueSize=Math.max(1,Math.min(opts.valSize||92,h-(opts.sub?62:24)-valueTop));
  fitText(ctx, txt, 28, valueTop, w - 56, `900 ${valueSize}px ${FONT.punch}`, PAL.ink, 'left', 'top');

  if (opts.sub) {
    fitText(ctx, String(opts.sub), 28, h - 28, w - 56, `800 26px ${FONT.display}`, PAL.ink, 'left', 'middle');
  }
  ctx.restore();
}

/**
 * Compact Bento Metric Card for 2-col or 3-col dense data rows.
 */
export function bentoStat(ctx, x, y, w, h, p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.rotate((opts.rot ?? 0) * DEG);
  ctx.scale(u, u);
  ctx.translate(-w * 0.5, -h * 0.5);
  brutalBox(ctx, 0, 0, w, h, 16, opts.bg || PAL.white, { shadowX: 9, shadowY: 9 });

  // Top accent strip
  const th = 50;
  rr(ctx, 0, 0, w, th, [16, 16, 0, 0]);
  ctx.fillStyle = opts.headerBg || PAL.yellow;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = INK_W;
  ctx.stroke();

  fitText(ctx, String(opts.label || 'METRIC').toUpperCase(), opts.labelX ?? 20, th * 0.52, w - (opts.labelX ?? 20) - 20, `900 24px ${FONT.mono}`, PAL.cardText || PAL.ink, 'left', 'middle');

  const rawVal = opts.valueText ?? opts.value ?? opts.text ?? opts.kpiText;
  let valTxt;
  if (rawVal !== undefined && typeof rawVal !== 'number') {
    valTxt = String(rawVal);
  } else {
    const target = typeof rawVal === 'number' ? rawVal : (opts.to ?? 100);
    valTxt = `${opts.prefix || ''}${Math.round(lerp(opts.from ?? 0, target, ez.out3(clamp(p)))).toLocaleString()}${opts.suffix || ''}`;
  }

  const valueTop=th+24;
  const valueSize=Math.max(1,Math.min(opts.valSize||86,h-(opts.sub?62:20)-valueTop));
  fitText(ctx, valTxt, 22, valueTop, w - 44, `900 ${valueSize}px ${FONT.punch}`, opts.valCol || PAL.cardText || PAL.ink, 'left', 'top');

  if (opts.sub) {
    fitText(ctx, String(opts.sub), 22, h - 30, w - 44, `800 26px ${FONT.display}`, opts.subCol || PAL.greyDark, 'left', 'middle');
  }
  if (opts.cornerBadge) {
    const b = typeof opts.cornerBadge === 'string' ? { text: opts.cornerBadge } : opts.cornerBadge;
    cornerPillBadge(ctx, 0, 0, w, b.text, p, { ...b, cardH: h });
  }
  ctx.restore();
}

/**
 * High-contrast Split Comparison Card (e.g., REALITY vs SYSTEM).
 */
export function splitCompare(ctx, x, y, w, h, p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  const gap = 30;
  const colW = (w - gap) * 0.5;
  const left = opts.left || { tag: 'BEFORE', big: '0', sub: 'REALITY', bg: PAL.white };
  const right = opts.right || { tag: 'AFTER', big: '99', sub: 'DETECTED', bg: PAL.coral };

  bentoStat(ctx, x, y, colW, h, p, {
    label: left.tag,
    valueText: left.big,
    sub: left.sub,
    bg: left.bg || PAL.white,
    headerBg: left.headerBg || PAL.cyan,
    valSize: left.valSize || 84,
    valCol: left.valCol || PAL.ink,
  });
  bentoStat(ctx, x + colW + gap, y, colW, h, p, {
    label: right.tag,
    labelX: 30,
    valueText: right.big,
    sub: right.sub,
    bg: right.bg || PAL.coral,
    headerBg: right.headerBg || PAL.yellow,
    valSize: right.valSize || 84,
    valCol: right.valCol || PAL.ink,
  });

  // Center VS / Arrow pill bridging the top header divider so it never overlaps large KPI text
  ctx.save();
  ctx.translate(x + w * 0.5, y + 25);
  ctx.scale(u, u);
  brutalBox(ctx, -34, -26, 68, 52, 12, PAL.ink, { shadowX: 4, shadowY: 4 });
  fitText(ctx, opts.mid || '→', 0, 1, 50, `900 30px ${FONT.display}`, PAL.yellow, 'center', 'middle');
  ctx.restore();
}

/**
 * Scrolling / Stepped Telemetry Ticker Bar.
 * Supports both (ctx, x, y, w, h, t, items, opts) and shorthand (ctx, t, items, opts).
 */
export function tickerStrip(ctx, a1, a2, a3, a4, a5, a6 = [], a7 = {}) {
  let x, y, w, h, t, items, opts;
  if (Array.isArray(a2)) {
    t = Number.isFinite(+a1) ? +a1 : 0;
    items = a2;
    opts = (a3 && typeof a3 === 'object') ? a3 : {};
    x = opts.x ?? 0;
    y = opts.y ?? 1095;
    w = opts.w ?? W;
    h = opts.h ?? 64;
  } else {
    x = a1;
    y = a2;
    w = a3;
    h = a4;
    t = Number.isFinite(+a5) ? +a5 : 0;
    items = Array.isArray(a6) ? a6 : [];
    opts = a7 || {};
  }
  brutalBox(ctx, x, y, w, h, 12, opts.bg || PAL.ink, { shadowX: 6, shadowY: 6 });
  ctx.save();
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 9);
  ctx.clip();
  const str = (items.length ? items.join('  ///  ') : 'LIVE TELEMETRY') + '  ///  ';
  ctx.font = `900 ${opts.size || 26}px ${FONT.mono}`;
  const tw = Math.max(200, ctx.measureText(str).width);
  const off = (t * (opts.speed ?? 110)) % tw;
  ctx.fillStyle = opts.fg || PAL.yellow;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let gx = x - off; gx < x + w + tw; gx += tw) {
    ctx.fillText(str, gx, y + h * 0.52);
  }
  ctx.restore();
}

/**
 * Animated Concentric Radar / GPS Signal Ping.
 */
export function radarPing(ctx, x, y, maxR = 64, t = 0, opts = {}) {
  ctx.save();
  const rings = opts.rings ?? 3;
  const col = opts.color || PAL.coral;
  for (let i = 0; i < rings; i++) {
    const phase = (t * (opts.speed ?? 0.9) + i / rings) % 1;
    const r = lerp(10, maxR, phase);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = col;
    ctx.globalAlpha = (1 - phase) * 0.85;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  circle(ctx, x, y, opts.dotR ?? 11, opts.dotCol || PAL.yellow, PAL.ink, 3.5);
  ctx.restore();
}

/**
 * Coral '!' / Cyan '?' / Custom Speech & Alert Bubble (matching sheet bottom-right!).
 */
export function alertBubble(ctx, x, y, text, p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  ctx.save();
  ctx.font = `900 ${opts.size || 34}px ${FONT.display}`;
  const tw = ctx.measureText(text).width;
  const bw = Math.max(96, tw + 56);
  const bh = 78;
  ctx.translate(x, y);
  ctx.scale(u, u);
  brutalBox(ctx, -bw * 0.5, -bh, bw, bh, 18, opts.bg || PAL.coral, { shadowX: 7, shadowY: 7 });
  poly(ctx, [[-14, -2], [0, 20], [16, -2]], opts.bg || PAL.coral, PAL.ink, INK_W, false);
  ctx.fillStyle = opts.fg || PAL.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, -bh * 0.5 + 2);
  ctx.restore();
}

/**
 * Thick-Outlined Pill Progress Bar (Lime Green / Cyan matching sheet!).
 * Supports both (ctx, x, y, w, h, pct, opts) and 5-arg (ctx, x, y, w, pct, opts).
 */
export function progressBar(ctx, x, y, w, hOrPct, pctOrOpts, maybeOpts = {}) {
  let h, pct, opts;
  if ((hOrPct <= 1.5 || !Number.isFinite(+hOrPct)) && (pctOrOpts === undefined || (typeof pctOrOpts === 'object' && pctOrOpts !== null))) {
    opts = pctOrOpts || {};
    h = opts.h ?? 44;
    pct = hOrPct;
  } else {
    h = Number.isFinite(+hOrPct) ? +hOrPct : 44;
    pct = pctOrOpts;
    opts = maybeOpts || {};
  }
  const p = clamp(pct);
  const barCol = opts.color || opts.fill || PAL.lime;
  brutalBox(ctx, x, y, w, h, h * 0.5, PAL.white, { shadowX: 6, shadowY: 6 });
  if (p > 0.02) {
    const fw = Math.min(w - 8, Math.max(h - 6, (w - 8) * p));
    rr(ctx, x + 4, y + 4, fw, h - 8, (h - 8) * 0.5);
    ctx.fillStyle = barCol;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // Glossy highlight stripe
    rr(ctx, x + 14, y + 8, Math.max(10, fw - 24), 6, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fill();
  }
  if (opts.label) {
    fitText(ctx, String(opts.label).toUpperCase(), x + w * 0.5, y + h * 0.52, w - 36, `900 ${Math.min(22, Math.max(14, Math.round(h * 0.44)))}px ${FONT.mono}`, PAL.ink, 'center', 'middle');
  }
}

/**
 * Thick-Outlined Neubrutalist Cursor + Comic Starburst Click!
 */
export function cursor(ctx, x, y, clickP = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (clickP > 0 && clickP < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - clickP;
    comicStarburst(ctx, 0, 0, lerp(20, 68, ez.out3(clickP)), lerp(10, 34, ez.out3(clickP)), 8, PAL.yellow, clickP);
    ctx.restore();
  }
  const sc = clickP > 0 && clickP < 0.25 ? 0.85 : 1;
  ctx.scale(sc, sc);
  poly(ctx, [[5, 5], [5, 48], [18, 36], [28, 56], [37, 51], [27, 31], [43, 29]], PAL.ink, null);
  poly(ctx, [[0, 0], [0, 44], [13, 32], [23, 52], [32, 47], [22, 27], [38, 25]], PAL.white, PAL.ink, 3.8);
  ctx.restore();
}

let TRANS_BUF = null;
const isNoopFn = (fn) => typeof fn !== 'function' || /^\s*(?:\(\s*(?:[^)]*)\)\s*=>\s*\{\s*\}|function\s*(?:\w*\s*)?\([^)]*\)\s*\{\s*\})\s*$/.test(String(fn));

export function transition(ctx, type, p, drawFrom, drawTo) {
  if (isNoopFn(drawFrom) && isNoopFn(drawTo)) return;
  const u = ez.inout3(clamp(p));
  if (u <= 0) { if (typeof drawFrom === 'function') drawFrom(ctx); return; }
  if (u >= 1 || isNoopFn(drawTo)) {
    if (u >= 1 && typeof drawTo === 'function' && !isNoopFn(drawTo)) drawTo(ctx);
    else if (typeof drawFrom === 'function') drawFrom(ctx);
    return;
  }

  if (!TRANS_BUF) {
    TRANS_BUF = document.createElement('canvas');
    TRANS_BUF.width = W;
    TRANS_BUF.height = H;
  }
  const bc = TRANS_BUF.getContext('2d');
  bc.setTransform(1, 0, 0, 1, 0, 0);
  bc.clearRect(0, 0, W, H);
  drawTo(bc);

  if (typeof drawFrom === 'function') drawFrom(ctx);

  if (type === 'comicIris') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, u * 1260, 0, TAU);
    ctx.clip();
    ctx.drawImage(TRANS_BUF, 0, 0);
    ctx.strokeStyle = PAL.yellow;
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  } else if (type === 'shutterWipe') {
    const bars = 6;
    const bh = H / bars;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < bars; i++) {
      const lu = clamp((u - i * 0.06) / 0.65);
      if (lu > 0) ctx.rect(i % 2 ? W * (1 - lu) : 0, i * bh, W * lu + 2, bh + 2);
    }
    ctx.clip();
    ctx.drawImage(TRANS_BUF, 0, 0);
    ctx.restore();
  } else {
    // 'slide' with hard black edge bar
    ctx.save();
    ctx.drawImage(TRANS_BUF, (1 - u) * W, 0);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect((1 - u) * W - 12, 0, 14, H);
    ctx.restore();
  }
}

/**
 * Multi-layer Z-stacking helper (Reel 3): renders background tilted node clusters / OS windows
 * subtly scaled back and dimmed behind foreground Neubrutalist windows.
 */
export function dimBackgroundLayer(ctx, opts = {}, drawFn) {
  if (!drawFn) return;
  const scale = opts.scale ?? 0.96;
  const alpha = opts.alpha ?? 0.88;
  const dim = opts.dim ?? 0.24;
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(scale, scale);
  ctx.translate(-W * 0.5, -H * 0.5);
  ctx.globalAlpha *= alpha;
  drawFn(ctx);
  ctx.restore();
  if (dim > 0) {
    ctx.save();
    ctx.fillStyle = rgba(opts.dimColor || (opts.dark ? PAL.nightSky : PAL.bg), dim);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/**
 * Neubrutalist Straddling Corner Pill or Circular Index Badge (`SHIPPED`, `LIVE`, `4`).
 */
export function cornerPillBadge(ctx, cardX, cardY, cardW, text, p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  const corner = opts.corner || (opts.shape === 'circle' ? 'tl' : 'tr');
  const cardH = opts.cardH ?? 0;
  const bg = opts.bg || PAL.lime;
  const fg = opts.fg || PAL.ink;
  const rot = (opts.rot ?? (corner === 'tr' ? -2.2 : 0)) * DEG;

  ctx.save();
  let ax = corner.endsWith('r') ? cardX + cardW - (opts.insetX ?? 16) : cardX + (opts.insetX ?? 34);
  let ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : cardY + (opts.offsetY ?? 0);

  if (opts.shape === 'circle') {
    const r = opts.r ?? 32;
    const inset = !!opts.inset;
    ax = corner.endsWith('r') ? cardX + cardW - (inset ? r + 18 : 8) : cardX + (inset ? r + 24 : 8);
    ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : (inset ? cardY + r + 22 : cardY + 6);
    ctx.translate(ax, ay);
    ctx.scale(u, u);
    circle(ctx, 5, 5, r, PAL.ink, null);
    circle(ctx, 0, 0, r, bg, PAL.ink, opts.lw ?? INK_W);
    fitText(ctx, String(text), 0, 2, r * 1.45, `900 ${opts.fontSize ?? Math.round(r * 1.05)}px ${FONT.punch}`, fg, 'center', 'middle');
  } else {
    const sz = opts.fontSize ?? 22;
    ctx.font = `900 ${sz}px ${FONT.mono}`;
    const tw = ctx.measureText(String(text)).width;
    const pw = opts.w ?? clamp(tw + 38, 114, Math.max(120, cardW * 0.52));
    const ph = opts.h ?? 44;
    ax = corner.endsWith('r') ? cardX + cardW - (opts.insetX ?? 14) : cardX + (opts.insetX ?? 20);
    ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : cardY + (opts.offsetY ?? -4);
    ctx.translate(ax, ay);
    ctx.rotate(rot);
    ctx.scale(u, u);
    const ox = corner.endsWith('r') ? -pw : 0;
    const oy = -ph * 0.5;
    brutalBox(ctx, ox, oy, pw, ph, ph * 0.5, bg, { shadowX: 5, shadowY: 5, lw: opts.lw ?? 3.8 });
    fitText(ctx, String(text), ox + pw * 0.5, 1, pw - 22, `900 ${sz}px ${FONT.mono}`, fg, 'center', 'middle');
  }
  ctx.restore();
}

function toPoint(pt) {
  if (Array.isArray(pt) && pt.length >= 2 && Number.isFinite(+pt[0]) && Number.isFinite(+pt[1])) {
    return [+pt[0], +pt[1]];
  }
  if (pt && typeof pt === 'object' && Number.isFinite(+pt.x) && Number.isFinite(+pt.y)) {
    return [+pt.x, +pt.y];
  }
  return null;
}

/**
 * Thick-Inked Animated Bezier Node-Noodle Connector with Chaos -> Resolved color flip (Reel 3).
 * Accepts both [x, y] tuples and { x, y } point objects.
 */
export function bezierConnector(ctx, from, to, p = 1, opts = {}) {
  const pFrom = toPoint(from);
  const pTo = toPoint(to);
  const u = ez.out3(clamp(p));
  if (u <= 0.005 || !pFrom || !pTo) return;
  const dx = pTo[0] - pFrom[0];
  const dy = pTo[1] - pFrom[1];
  const bend = opts.bend ?? 0.38;
  const vertical = Math.abs(dy) >= Math.abs(dx);
  const c1 = toPoint(opts.c1) || (vertical ? [pFrom[0], pFrom[1] + dy * bend] : [pFrom[0] + dx * bend, pFrom[1]]);
  const c2 = toPoint(opts.c2) || (vertical ? [pTo[0], pTo[1] - dy * bend] : [pTo[0] - dx * bend, pTo[1]]);

  const chaosCol = opts.chaosColor || PAL.coral;
  const resolvedCol = opts.resolvedColor || PAL.lime;
  const col = opts.color
    ? opts.color
    : opts.stateProgress !== undefined
      ? lerpColor(chaosCol, resolvedCol, clamp(opts.stateProgress))
      : opts.state === 'chaos'
        ? chaosCol
        : opts.state === 'resolved'
          ? resolvedCol
          : PAL.cyan;

  const steps = 36;
  const maxStep = Math.max(1, Math.floor(steps * u));
  const pts = [];
  for (let i = 0; i <= maxStep; i++) {
    pts.push(cubicPoint(pFrom, c1, c2, pTo, i / steps));
  }
  if (u < 1) pts.push(cubicPoint(pFrom, c1, c2, pTo, u));

  const lw = opts.lw ?? opts.width ?? 6;
  ctx.save();
  // Ink casing for authentic Neubrutalist legibility
  if (opts.outline !== false) line(ctx, pts, PAL.ink, lw + 5, opts.dash);
  line(ctx, pts, col, lw, opts.dash);

  circle(ctx, pFrom[0], pFrom[1], opts.dotR ?? 8, col, PAL.ink, 3.2);
  if (u > 0.96) {
    if (opts.arrow && pts.length >= 2) {
      const tip = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
      const sz = opts.arrowSize ?? 16;
      poly(ctx, [
        tip,
        [tip[0] - Math.cos(ang - 0.5) * sz, tip[1] - Math.sin(ang - 0.5) * sz],
        [tip[0] - Math.cos(ang + 0.5) * sz, tip[1] - Math.sin(ang + 0.5) * sz],
      ], col, PAL.ink, 3);
    } else {
      circle(ctx, pTo[0], pTo[1], opts.dotR ?? 8, col, PAL.ink, 3.2);
    }
  }

  if (opts.pulseT !== undefined && u > 0.2) {
    const ptPos = ((opts.pulseT % 1) + 1) % 1;
    if (ptPos <= u) {
      const [px, py] = cubicPoint(from, c1, c2, to, ptPos);
      circle(ctx, px, py, opts.pulseR ?? 9, PAL.white, PAL.ink, 3.2);
    }
  }
  ctx.restore();
}

/**
 * Neubrutalist Sequential Checklist / Dot-Matrix Grid (Reel 1 & Reel 3 rhythm inside brutalBox).
 */
export function checklistGrid(ctx, x, y, w, h, p = 1, opts = {}) {
  const cols = Math.max(1, opts.cols ?? 5);
  const rows = Math.max(1, opts.rows ?? 4);
  const total = cols * rows;
  const variant = opts.variant || 'check';
  const filledRatio = clamp(opts.filled ?? p);
  const activeCount = Math.round(total * filledRatio);
  const activeCol = opts.activeColor || PAL.lime;

  const u = opts.card === false ? clamp(p) : BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;

  ctx.save();
  if (opts.card !== false) {
    ctx.translate(x + w * 0.5, y + h * 0.5);
    if (opts.rot) ctx.rotate(opts.rot * DEG);
    ctx.scale(u, u);
    ctx.translate(-w * 0.5, -h * 0.5);
    brutalBox(ctx, 0, 0, w, h, 16, opts.bg || PAL.white, { shadowX: 10, shadowY: 10 });
  } else {
    ctx.translate(x, y);
  }

  const padX = opts.card === false ? 0 : 28;
  const headH = opts.title ? 62 : (opts.card === false ? 0 : 24);
  if (opts.title) {
    const hasTlCircle = opts.cornerBadge && typeof opts.cornerBadge === 'object' && opts.cornerBadge.shape === 'circle' && (opts.cornerBadge.corner ?? 'tl') === 'tl';
    const titleX = padX + (hasTlCircle ? (opts.cornerBadge.inset ? 66 : 40) : 0);
    rr(ctx, 0, 0, w, 54, [16, 16, 0, 0]);
    ctx.fillStyle = opts.headerBg || PAL.yellow;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = INK_W;
    ctx.stroke();
    fitText(ctx, String(opts.title).toUpperCase(), titleX, 28, w - titleX - padX - 84, `900 22px ${FONT.mono}`, PAL.ink, 'left', 'middle');
    fitText(ctx, `${activeCount}/${total}`, w - padX, 28, 80, `900 22px ${FONT.mono}`, PAL.ink, 'right', 'middle');
  }

  const availW = w - padX * 2;
  const availH = h - headH - (opts.card === false ? 0 : 24);
  const gap = opts.gap ?? 12;
  const cellSize = Math.max(14, Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows));
  const gridW = cols * cellSize + (cols - 1) * gap;
  const gridH = rows * cellSize + (rows - 1) * gap;
  const ox = (w - gridW) * 0.5;
  const oy = headH + (availH - gridH) * 0.5;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const idx = r * cols + col;
      const cx = ox + col * (cellSize + gap);
      const cy = oy + r * (cellSize + gap);
      const cellP = clamp((filledRatio - idx / total) / Math.max(0.06, 1 / total));
      const isLit = cellP > 0.05;

      if (variant === 'dot') {
        const rad = cellSize * 0.36;
        circle(ctx, cx + cellSize * 0.5, cy + cellSize * 0.5, rad, PAL.bgWarm, PAL.ink, 3);
        if (isLit) {
          const sp = BRUTAL_POP(cellP);
          circle(ctx, cx + cellSize * 0.5, cy + cellSize * 0.5, rad * sp, activeCol, PAL.ink, 3.2);
        }
      } else {
        rr(ctx, cx, cy, cellSize, cellSize, Math.min(10, cellSize * 0.22));
        ctx.fillStyle = PAL.bgWarm;
        ctx.fill();
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 3;
        ctx.stroke();

        if (isLit) {
          const sp = BRUTAL_POP(cellP);
          ctx.save();
          ctx.translate(cx + cellSize * 0.5, cy + cellSize * 0.5);
          ctx.scale(sp, sp);
          brutalBox(ctx, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize, Math.min(10, cellSize * 0.22), activeCol, { shadowX: 3, shadowY: 3, lw: 3.2 });
          const s = cellSize * 0.24;
          line(ctx, [[-s, 0], [-s * 0.2, s * 0.78], [s, -s * 0.72]], PAL.ink, Math.max(3.5, cellSize * 0.1));
          ctx.restore();
        }
      }
    }
  }

  if (opts.cornerBadge) {
    const b = typeof opts.cornerBadge === 'string' ? { text: opts.cornerBadge } : opts.cornerBadge;
    cornerPillBadge(ctx, 0, 0, w, b.text, p, { ...b, cardH: h });
  }
  ctx.restore();
}

/**
 * Neubrutalist Live Telemetry Window (Reel 3 ACME LIVE OPS structure, styled in chunky ink + offset shadow).
 */
export function miniTelemetry(ctx, x, y, w, h, p = 1, opts = {}) {
  const accentCol = opts.accent || PAL.lime;
  const cardInk = PAL.cardText || PAL.ink;
  brutalWindow(ctx, x, y, w, h, p, {
    title: opts.title || 'LIVE TELEMETRY',
    headerCol: opts.headerCol || PAL.yellow,
    bg: opts.bg || PAL.white,
    rot: opts.rot,
    cornerBadge: opts.badge ? { text: opts.badge, bg: accentCol, fg: cardInk } : opts.cornerBadge,
  }, (c, cw, bodyH, u) => {
    const padX = 26;
    fitText(c, String(opts.label || 'COMPLETION RATE').toUpperCase(), padX, 20, cw - padX * 2, `900 20px ${FONT.mono}`, PAL.greyDark, 'left', 'top');

    const valNum = lerp(opts.from ?? 0, opts.kpi ?? 97.1, ez.out3(u));
    const dec = opts.decimals ?? 1;
    const formatted = dec === 0 ? Math.round(valNum).toLocaleString() : valNum.toFixed(dec);
    const kpiStr = opts.kpiText ?? `${opts.prefix || ''}${formatted}${opts.suffix ?? '%'}`;
    fitText(c, kpiStr, padX, 48, cw * 0.55, `900 ${opts.kpiSize || 58}px ${FONT.punch}`, opts.kpiColor || cardInk, 'left', 'top');

    const bars = opts.bars || [0.42, 0.58, 0.52, 0.78, 0.88, 1.0];
    const barAreaX = padX;
    const barAreaW = cw * 0.54 - padX;
    const barAreaY = 122;
    const barAreaH = Math.max(52, bodyH - barAreaY - 24);
    const bw = (barAreaW - (bars.length - 1) * 10) / bars.length;

    bars.forEach((v, i) => {
      const bp = BRUTAL_POP(clamp((u - i * 0.06) / 0.55));
      const bh = Math.max(8, barAreaH * clamp(v) * bp);
      const bx = barAreaX + i * (bw + 10);
      const by = barAreaY + barAreaH - bh;
      rr(c, bx, by, bw, bh, [6, 6, 0, 0]);
      c.fillStyle = i === bars.length - 1 ? accentCol : (opts.barColor || PAL.cyan);
      c.fill();
      c.strokeStyle = cardInk;
      c.lineWidth = 3.2;
      c.stroke();
    });

    const donutPct = clamp(opts.donutPct ?? 0.78);
    const dr = Math.max(22, Math.min(cw * 0.145, barAreaH * 0.40));
    const dcx = cw - padX - dr - 8;
    const dcy = barAreaY + barAreaH * 0.5;
    const ringW = Math.max(12, dr * 0.36);

    c.beginPath();
    c.arc(dcx, dcy, dr, 0, TAU);
    c.strokeStyle = PAL.greyLight;
    c.lineWidth = ringW;
    c.stroke();
    c.beginPath();
    c.arc(dcx, dcy, dr + ringW * 0.5, 0, TAU);
    c.strokeStyle = cardInk;
    c.lineWidth = 3;
    c.stroke();

    const sweep = TAU * donutPct * ez.out3(u);
    if (sweep > 0.02) {
      c.beginPath();
      c.arc(dcx, dcy, dr, -Math.PI * 0.5, -Math.PI * 0.5 + sweep);
      c.strokeStyle = accentCol;
      c.lineWidth = ringW - 3;
      c.lineCap = 'round';
      c.stroke();
    }
    fitText(c, opts.donutLabel ?? `${Math.round(donutPct * 100)}%`, dcx, dcy + 2, dr * 1.1, `900 22px ${FONT.mono}`, cardInk, 'center', 'middle');
  });
}

/**
 * Neubrutalist Radial Hub-and-Spoke Node Graph (Reel 2 structure with chunky ink + hard shadows).
 */
export function nodeGraph(ctx, cx, cy, r = 240, nodes = ['1', '2', '3', '4', '5', '6'], p = 1, opts = {}) {
  const u = ez.out3(clamp(p));
  if (u <= 0.01) return;
  const isDark = opts.dark ?? _canvasDark;
  const hubR = opts.hubR ?? 66;
  const nodeR = opts.nodeR ?? 40;
  const hubCol = opts.hubColor || PAL.yellow;
  const nodeCol = opts.nodeColor || (isDark ? PAL.white : PAL.ink);
  const nodeFg = opts.nodeFg || (isDark ? PAL.ink : PAL.yellow);
  const strokeCol = opts.strokeColor || (isDark ? PAL.yellow : PAL.ink);

  ctx.save();
  const positions = nodes.map((nd, i) => {
    const angle = (opts.startAngle ?? -Math.PI * 0.42) + (i / Math.max(1, nodes.length)) * TAU;
    const dist = (typeof nd === 'object' && nd.dist) ? nd.dist : r;
    return [cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist];
  });

  for (const [a, b] of (opts.links || [])) {
    if (!positions[a] || !positions[b]) continue;
    const lp = clamp((u - 0.35) / 0.5);
    if (lp > 0.01) {
      const pa = positions[a];
      const pb = [lerp(pa[0], positions[b][0], lp), lerp(pa[1], positions[b][1], lp)];
      line(ctx, [pa, pb], strokeCol, opts.linkW ?? 4.5);
    }
  }

  positions.forEach((pos, i) => {
    const sp = ez.out3(clamp((u - i * 0.06) / 0.45));
    if (sp <= 0.01) return;
    line(ctx, [[cx, cy], [lerp(cx, pos[0], sp), lerp(cy, pos[1], sp)]], opts.spokeColor || strokeCol, opts.spokeW ?? 5);
  });

  positions.forEach((pos, i) => {
    const np = BRUTAL_POP(clamp((u - 0.18 - i * 0.06) / 0.42));
    if (np <= 0.01) return;
    const item = nodes[i];
    const lbl = typeof item === 'object' ? (item.label ?? String(i + 1)) : String(item);
    const nBg = typeof item === 'object' && item.bg ? item.bg : nodeCol;
    const nFg = typeof item === 'object' && item.fg ? item.fg : nodeFg;
    ctx.save();
    ctx.translate(pos[0], pos[1]);
    ctx.scale(np, np);
    circle(ctx, 6, 6, nodeR, PAL.ink, null);
    circle(ctx, 0, 0, nodeR, nBg, isDark ? PAL.yellow : PAL.ink, INK_W);
    fitText(ctx, lbl, 0, 2, nodeR * 1.45, `900 ${opts.nodeFontSize ?? 30}px ${FONT.punch}`, nFg, 'center', 'middle');
    ctx.restore();
  });

  const hp = BRUTAL_POP(clamp(u / 0.45));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(hp, hp);
  circle(ctx, 7, 7, hubR, PAL.ink, null);
  circle(ctx, 0, 0, hubR, hubCol, PAL.ink, INK_W);
  const hubText = opts.centerLabel ?? opts.hubLabel ?? opts.hubText ?? opts.hub ?? opts.center ?? opts.title ?? 'YOU';
  fitText(ctx, String(hubText), 0, 2, hubR * 1.5, `900 ${opts.hubFontSize ?? 38}px ${FONT.punch}`, opts.hubFg || PAL.cardText || PAL.ink, 'center', 'middle');
  ctx.restore();

  ctx.restore();
}

/**
 * Solid Black/Ink Rectangular Micro-Tag Pill (`GUIDE`, `NEWS`, `OPINION`, `2600 HZ`).
 */
export function microTagPill(ctx, x, y, text, opts = {}) {
  const sz = opts.size ?? 19;
  const h = opts.h ?? 36;
  ctx.save();
  ctx.font = `900 ${sz}px ${FONT.mono}`;
  const tw = ctx.measureText(String(text)).width;
  const w = opts.w ?? Math.max(74, tw + 24);
  rr(ctx, x, y, w, h, opts.r ?? 4);
  ctx.fillStyle = opts.bg || PAL.tagBg || PAL.ink;
  ctx.fill();
  fitText(ctx, String(text).toUpperCase(), x + w * 0.5, y + h * 0.5 + 1, w - 12, `900 ${sz}px ${FONT.mono}`, opts.fg || PAL.tagInk || PAL.white, 'center', 'middle');
  ctx.restore();
  return w;
}

/**
 * Stitch Neubrutalism Stacked Color-Blocked Feed / List Cards (uistyleguide.com reference match).
 */
export function stackedBannerList(ctx, x, y, w, h, p = 1, opts = {}) {
  const items = opts.items || [
    { tag: 'GUIDE', title: 'Primary Beat Headline', bg: PAL.secondary },
    { tag: 'NEWS', title: 'Secondary Escalation', bg: PAL.tertiary },
    { tag: 'FACT', title: 'Climax Resolution', bg: PAL.extra },
  ];
  const gap = opts.gap ?? 18;
  const rowH = Math.max(76, (h - (items.length - 1) * gap) / Math.max(1, items.length));
  const rowCols = [PAL.secondary || '#00D66B', PAL.tertiary || '#FF7A00', PAL.extra || '#B37CFF'];

  items.forEach((it, i) => {
    const rp = BRUTAL_POP(clamp((p - i * 0.12) / 0.45));
    if (rp <= 0.01) return;
    const ry = y + i * (rowH + gap);
    const bg = it.bg || rowCols[i % rowCols.length];
    const fg = it.fg || PAL.cardText || '#000000';

    ctx.save();
    ctx.translate(x + w * 0.5, ry + rowH * 0.5);
    ctx.scale(rp, rp);
    ctx.translate(-w * 0.5, -rowH * 0.5);

    brutalBox(ctx, 0, 0, w, rowH, opts.r ?? 6, bg, { shadowX: 6, shadowY: 6, lw: 3.8 });
    const tagW = microTagPill(ctx, 22, (rowH - 38) * 0.5, it.tag || 'INFO', { h: 38, size: 18 });
    fitText(ctx, it.title || '', 22 + tagW + 20, rowH * 0.5 + 1, w - tagW - 110, `900 ${opts.fontSize ?? 28}px ${FONT.display}`, fg, 'left', 'middle');
    fitText(ctx, it.arrow ?? '→', w - 28, rowH * 0.5 + 1, 36, `900 30px ${FONT.display}`, fg, 'right', 'middle');
    ctx.restore();
  });
}

/**
 * Stitch Neubrutalism Action Banner Strip (full-bleed vivid accent band + solid black CTA).
 */
export function actionBannerStrip(ctx, x, y, w, h, p = 1, opts = {}) {
  const u = BRUTAL_POP(clamp(p));
  if (u <= 0.01) return;
  const bg = opts.bg || PAL.primary || PAL.yellow;
  const fg = opts.fg || PAL.cardText || '#000000';

  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.scale(u, u);
  ctx.translate(-w * 0.5, -h * 0.5);

  brutalBox(ctx, 0, 0, w, h, opts.r ?? 8, bg, { shadowX: 8, shadowY: 8, lw: 4 });
  fitText(ctx, opts.title || 'ACTION REQUIRED', 28, h * 0.36, w * 0.58, `900 ${opts.titleSize ?? 32}px ${FONT.display}`, fg, 'left', 'middle');
  if (opts.sub) {
    fitText(ctx, opts.sub, 28, h * 0.68, w * 0.58, `700 20px ${FONT.body}`, fg, 'left', 'middle');
  }

  // Right-side black-outlined value box + solid black CTA button
  const btnW = opts.btnW ?? 170;
  const boxH = 54;
  const by = (h - boxH) * 0.5;
  brutalBox(ctx, w - btnW - 24, by, btnW, boxH, 4, PAL.tagBg || PAL.ink, { shadowX: 0, shadowY: 0, lw: 3 });
  fitText(ctx, String(opts.cta || 'ACTIVE').toUpperCase(), w - btnW * 0.5 - 24, h * 0.5 + 1, btnW - 18, `900 20px ${FONT.mono}`, PAL.tagInk || PAL.white, 'center', 'middle');

  if (opts.value) {
    const vw = opts.valW ?? 140;
    brutalBox(ctx, w - btnW - vw - 38, by, vw, boxH, 4, bg, { shadowX: 0, shadowY: 0, lw: 3 });
    fitText(ctx, String(opts.value), w - btnW - vw * 0.5 - 38, h * 0.5 + 1, vw - 16, `800 20px ${FONT.mono}`, fg, 'center', 'middle');
  }
  ctx.restore();
}


export {statefulDeviceScreen,arcadeLightGrid,physicalControlPanel,incidentStatusBoard,
  dispatchRouteConsole,broadcastScoreboard,inkedSignalConnector,
  controlledStickerEntrance,layeredPanelHandoff,
  routedEvidenceChain,trackedArtifactTransfer,sharedAxisCut,evidenceShutter,
  newspaperFront,banknotePlate,merchantTerminal,imprintPress,filmstripEvidence,shippingManifest} from './evidence_widgets.js';
