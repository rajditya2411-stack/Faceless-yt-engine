// Minimalism Engine — Style-Native Motion Graphics & UI Widgets
// 100% locked to Minimalist Swiss Design Sheet:
// Warm off-white #F4F1EA / #FAF8F2, 1px hairline grids, 1.5-2.5px #232528 borders,
// DEXON Editorial palette accents, masked kinetic typography, clean cursor ripples.
import { clamp, lerp, ez, SWISS_EASE, TAU, DEG } from './math.js';
import { PAL, FONT, rr, circle, ell, poly, line, swissGrid, fitText } from './draw.js';
import { W, H } from './camera.js';
import { drawAmbientDepth, lerpColor, rgba, cubicPoint } from '../../shared/stage-details.js';

function isDarkHex(hex) {
  if (typeof hex !== 'string') return false;
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const lum = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 110;
}

function toPoint(pt) {
  if (Array.isArray(pt) && pt.length >= 2) {
    const x = +pt[0], y = +pt[1];
    return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
  }
  if (pt && typeof pt === 'object') {
    const x = +(pt.x ?? pt[0]), y = +(pt.y ?? pt[1]);
    return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
  }
  return null;
}

/** Draw accumulated events with an optional highlighted group at the end. */
export function repeatCountMatrix(ctx, b, opts = {}) {
  const {
    title = 'REPEATED EVENTS', value = '', label = '', progress = 0,
    columns, cols: colsAlias, rows = 12, total, highlight = 0, startLabel = '', endLabel = '',
  } = opts || {};
  const cols = Math.min(40, Math.max(1, Math.trunc(columns ?? colsAlias ?? 25) || 1));
  const rowCount = Math.min(24, Math.max(1, Math.trunc(rows) || 1));
  const maxCells = cols * rowCount;
  const cellCount = Number.isFinite(+total) && +total > 0
    ? Math.min(maxCells, Math.max(1, Math.trunc(+total)))
    : maxCells;
  const filled = Math.round(cellCount * clamp(progress, 0, 1));
  editorialCard(ctx, b.x, b.y, b.w, b.h, 1, { r: 18 }, (c, w, h) => {
    const inset = 28;
    const gridWidth = w - 2 * inset;
    const gridHeight = h - 165;
    if (gridWidth <= 0 || gridHeight <= 0) return;
    c.fillStyle = PAL.inkMuted || PAL.ink;
    c.font = `700 20px ${FONT.mono}`;
    c.textAlign = 'left';
    c.fillText(title, inset, 42, gridWidth);
    c.fillStyle = PAL.ink;
    c.font = `900 54px ${FONT.display}`;
    c.textAlign = 'right';
    c.fillText(String(value), w - inset, 72, gridWidth);
    c.fillStyle = PAL.inkMuted || PAL.ink;
    c.font = `700 18px ${FONT.mono}`;
    c.fillText(label, w - inset, 98, gridWidth);

    const gap = Math.min(6, gridWidth / (2 * cols), gridHeight / (2 * rowCount));
    const cellW = (gridWidth - gap * (cols - 1)) / cols;
    const cellH = (gridHeight - gap * (rowCount - 1)) / rowCount;
    for (let i = 0; i < cellCount; i++) {
      const x = inset + (i % cols) * (cellW + gap);
      const y = 120 + Math.floor(i / cols) * (cellH + gap);
      const marked = i < filled && i >= filled - highlight;
      rr(c, x, y, cellW, cellH, Math.min(4, cellW / 2, cellH / 2));
      c.fillStyle = marked ? PAL.terra : i < filled ? PAL.bar1 : PAL.surfaceSubtle;
      c.fill();
      c.strokeStyle = PAL.border;
      c.lineWidth = 1;
      c.stroke();
    }
    c.fillStyle = PAL.inkMuted || PAL.ink;
    c.textAlign = 'left';
    c.fillText(startLabel, inset, h - 18, gridWidth * 0.45);
    c.textAlign = 'right';
    c.fillText(endLabel, w - inset, h - 18, gridWidth * 0.45);
  });
}

/**
 * Full-screen Swiss editorial canvas with 1px grid, mono index header, ambient depth, and registration ticks.
 */
export function swissCanvas(ctx, t = 0, opts = {}) {
  const isDark = opts.theme === 'dark' || PAL.mode === 'dark';

  ctx.save();
  ctx.fillStyle = opts.bg || PAL.bg;
  ctx.fillRect(-100, -100, W + 200, H + 200);
  swissGrid(ctx, 0, 0, W, H, opts.step || 135, PAL.gridLine, isDark ? 0.45 : 0.75);
  drawTechnicalDepth(ctx, { ...opts, dark: isDark });
  drawAmbientDepth(ctx, t, {
    ambient: opts.ambient,
    dark: isDark,
    accent: opts.ambientAccent || PAL.accent || PAL.terra,
    secondary: opts.ambientSecondary || PAL.secondary || PAL.sage,
    motes: opts.motes,
    width: W,
    height: H,
  });

  // Top & bottom architectural margin lines
  const m = 64;
  const ruleCol = isDark ? rgba(PAL.ink, 0.32) : PAL.ink;
  line(ctx, [[m, 360], [W - m, 360]], ruleCol, 1.5);
  line(ctx, [[m, H - 240], [W - m, H - 240]], ruleCol, 1.5);

  // Mono section label (// INDEX // LABEL) inside safe zone (y >= 260)
  if (opts.tag) {
    fitText(ctx, `// ${opts.tag}`, m, 332, 620, `700 22px ${FONT.mono}`, PAL.slateDark, 'left', 'bottom');
  }
  if (opts.code) {
    fitText(ctx, opts.code, W - m, 332, 240, `700 20px ${FONT.mono}`, PAL.slate, 'right', 'bottom');
  }
  ctx.restore();
}

/** Static depth furniture; intentionally independent of character/camera motion. */
export function drawTechnicalDepth(ctx, optsOrTime = {}, maybeOpts = {}) {
  const opts = (typeof optsOrTime === 'number' ? maybeOpts : optsOrTime) || {};
  const isDark = !!(opts.dark || PAL.mode === 'dark' || isDarkHex(PAL.bg));
  ctx.save();
  if (!isDark) {
    const light = ctx.createLinearGradient(0, 180, W, H);
    light.addColorStop(0, 'rgba(255,255,255,0.32)');
    light.addColorStop(1, 'rgba(35,37,40,0.035)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = opts.architectureColor || 'rgba(35,37,40,0.035)';
    for (let i = 0; i < 7; i++) ctx.fillRect(24 + i * 165, 1230 - (i % 3) * 90, 120, 420 + (i % 3) * 90);
  }
  const tickCol = isDark ? rgba(PAL.gridLine, 0.55) : PAL.gridLine;
  for(let x=64;x<W;x+=136)for(let y=432;y<1660;y+=136){
    line(ctx,[[x-4,y],[x+4,y]],tickCol,1);line(ctx,[[x,y-4],[x,y+4]],tickCol,1);
  }
  const brkCol = isDark ? rgba(PAL.accent || PAL.slate, 0.4) : PAL.slate;
  for(const [x,y,dx,dy] of [[48,390,1,1],[1032,390,-1,1],[48,1640,1,-1],[1032,1640,-1,-1]])
    line(ctx,[[x,y+dy*26],[x,y],[x+dx*26,y]],brkCol,1);
  ctx.restore();
}

export function swissHudHeader(ctx, tag, code = '', p = 1, opts = {}) {
  const x=opts.x??64,y=opts.y??296,w=opts.w??952,h=opts.h??64;
  ctx.save();ctx.globalAlpha*=clamp(p);
  rr(ctx,x,y,w,h,0);ctx.fillStyle=PAL.bg;ctx.fill();ctx.strokeStyle=PAL.gridLine;ctx.lineWidth=1;ctx.stroke();
  ctx.font=`700 20px ${FONT.mono}`;
  const right=Math.min(w*.38,ctx.measureText(String(code)).width+48),left=w-right-48;
  fitText(ctx,String(tag),x+18,y+h/2,left,`700 22px ${FONT.mono}`,PAL.ink,'left','middle');
  circle(ctx,x+w-right+8,y+h/2,4,opts.statusColor||PAL.sage);
  fitText(ctx,String(code),x+w-18,y+h/2,Math.max(1,right-30),`700 20px ${FONT.mono}`,PAL.slate,'right','middle');
  ctx.restore();
}

export function swissSplitCompare(ctx,x,y,w,h,p=1,opts={}) {
  const gap=opts.gap??24,cw=(w-gap)/2;
  for(const [i,item] of [opts.left||{},opts.right||{}].entries()){
    editorialCard(ctx,x+i*(cw+gap),y,cw,h,p,{r:2},c=>{
      line(c,[[0,64],[cw,64]],PAL.gridLine,1);
      fitText(c,String(item.label||item.tag|| (i?'AFTER':'BEFORE')),24,34,cw-64,`700 21px ${FONT.mono}`,PAL.slate,'left','middle');
      const size=Math.min(item.valSize||76,Math.max(12,h-138));
      fitText(c,String(item.value??item.valueText??item.big??item.text??''),24,88,cw-48,`800 ${size}px ${FONT.display}`,item.valCol||PAL.ink,'left','top');
      if(item.sub)fitText(c,String(item.sub),24,h-24,cw-48,`700 20px ${FONT.body}`,PAL.slate,'left','bottom');
    });
  }
  ctx.save();ctx.globalAlpha*=clamp(p);rr(ctx,x+w/2-28,y+42,56,44,2);ctx.fillStyle=PAL.terra;ctx.fill();
  fitText(ctx,opts.mid||'→',x+w/2,y+64,44,`700 23px ${FONT.mono}`,PAL.bgCard,'center','middle');ctx.restore();
}

export function swissTickerStrip(ctx,x=64,y=1540,w=952,h=60,t=0,items=[],opts={}) {
  ctx.save();rr(ctx,x,y,w,h,0);ctx.fillStyle=opts.bg||PAL.bg;ctx.fill();ctx.strokeStyle=PAL.gridLine;ctx.lineWidth=1;ctx.stroke();ctx.clip();
  const text=(items.length?items.join('   ///   '):'LIVE TELEMETRY')+'   ///   ';
  ctx.font=`700 ${opts.size||22}px ${FONT.mono}`;const width=Math.max(1,ctx.measureText(text).width);
  const off=((t*(opts.speed??55))%width+width)%width;ctx.fillStyle=opts.fg||opts.color||PAL.slate;ctx.textAlign='left';ctx.textBaseline='middle';
  for(let xx=x-off;xx<x+w;xx+=width)ctx.fillText(text,xx,y+h/2);ctx.restore();
}

export function radarScan(ctx,x,y,r=64,t=0,opts={}) {
  if(!Number.isFinite(r)||r<=0)return;
  ctx.save();const color=opts.color||PAL.terra;
  for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(x,y,r*i/3,0,TAU);ctx.strokeStyle=PAL.gridLine;ctx.lineWidth=1;ctx.stroke();}
  line(ctx,[[x-r,y],[x+r,y]],PAL.gridLine,1);line(ctx,[[x,y-r],[x,y+r]],PAL.gridLine,1);
  const phase=((t*(opts.speed??.4))%1+1)%1;ctx.beginPath();ctx.arc(x,y,r*phase,0,TAU);ctx.strokeStyle=color;ctx.globalAlpha*=1-phase;ctx.stroke();ctx.restore();
  ctx.save();for(const b of opts.blips||[{x:.35,y:-.25}])circle(ctx,x+b.x*r,y+b.y*r,3,b.color||color);ctx.restore();
}

/**
 * Masked Swiss kinetic headline (understated editorial reveal; optional soft semantic tint pill).
 */
export function kineticHeadline(ctx, lines, x, y, p, opts = {}) {
  const size = opts.size || 68;
  const lineH = opts.lineH || size * 1.24;
  const align = opts.align || 'left';
  const color = opts.color || opts.fill || PAL.ink;
  const accentIdx = opts.accentLine ?? (opts.highlighter && opts.highlightLine == null ? lines.length - 1 : -1);
  const accentColor = opts.accentColor || PAL.accent || PAL.terra;
  const hiIdx = opts.highlightLine ?? (opts.highlighter ? accentIdx : -1);
  const hiBg = opts.highlightBg || PAL.tint || 'rgba(59, 130, 246, 0.12)';
  const hiFg = opts.highlightFg || PAL.tintInk || PAL.accent || PAL.ink;
  const maxW = opts.maxW || (W - 128);

  ctx.save();
  ctx.font = `800 ${size}px ${FONT.display}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';

  lines.forEach((rawLine, i) => {
    const itemObj = (rawLine && typeof rawLine === 'object') ? rawLine : { text: String(rawLine ?? '') };
    const txt = String(itemObj.text ?? '');
    const lp = SWISS_EASE(clamp((p - i * 0.14) / 0.58));
    if (lp <= 0.001) return;
    const ly = y + i * lineH;
    const isHi = itemObj.highlight ?? (i === hiIdx);

    if (isHi) {
      const mw = Math.min(maxW, ctx.measureText(txt).width);
      const padX = opts.highlightPadX ?? 18;
      const boxW = mw + padX * 2;
      const boxH = size * 1.06;
      const bx = align === 'center' ? x - boxW * 0.5 : align === 'right' ? x - boxW + padX : x - padX;
      const by = ly - size * 0.84;

      ctx.save();
      ctx.globalAlpha *= lp;
      const revealW = boxW * lp;
      rr(ctx, align === 'right' ? bx + (boxW - revealW) : bx, by, revealW, boxH, opts.highlightRadius ?? 12);
      ctx.fillStyle = itemObj.bg || hiBg;
      ctx.fill();
      ctx.strokeStyle = PAL.border || PAL.gridLine;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (opts.underline === true) {
        const uy = by + boxH + 10;
        const uw = (boxW + 14) * lp;
        const ux0 = align === 'center' ? x - uw * 0.5 : align === 'right' ? bx + boxW + 7 - uw : bx - 7;
        line(ctx, [[ux0, uy], [ux0 + uw, uy]], opts.underlineColor || accentColor, opts.underlineW ?? 2);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, ly - size * 0.98, W, lineH * 1.1);
    ctx.clip();
    ctx.globalAlpha *= lp;
    const textCol = itemObj.fg || itemObj.color || (isHi ? hiFg : (i === accentIdx ? accentColor : color));
    const dy = (1 - lp) * size * 0.9;
    fitText(ctx, txt, x, ly + dy, maxW, `800 ${size}px ${FONT.display}`, textCol, align, 'alphabetic');
    ctx.restore();
  });
  ctx.restore();
}

/**
 * Editorial Swiss / SaaS Minimalist Card:
 * 1px hairline border, whisper-soft ambient shadow, 18px radius, optional corner action icon.
 */
export function editorialCard(ctx, x, y, w, h, p = 1, opts = {}, contentFn = null) {
  if (typeof opts === 'function') {
    contentFn = opts;
    opts = {};
  }
  opts = opts || {};
  const u = SWISS_EASE(clamp(p));
  if (u <= 0.001) return;
  const dy = (1 - u) * 28;
  const rot = (opts.rot ?? opts.tilt ?? 0) * DEG;
  const r = opts.r ?? 18;
  const isDark = PAL.mode === 'dark';

  ctx.save();
  ctx.globalAlpha *= u;
  ctx.translate(x + w * 0.5, y + h * 0.5 + dy);
  if (rot) ctx.rotate(rot);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Whisper-soft ambient elevation (no hard brutalist offset shadow)
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(17, 24, 39, 0.055)';
  ctx.shadowBlur = opts.shadowBlur ?? 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = opts.shadowY ?? 6;
  rr(ctx, 0, 0, w, h, r);
  ctx.fillStyle = opts.bg || opts.fill || PAL.bgCard;
  ctx.fill();
  ctx.restore();

  // 1px hairline border
  rr(ctx, 0, 0, w, h, r);
  ctx.strokeStyle = opts.border || PAL.border || PAL.gridLine;
  ctx.lineWidth = opts.lw ?? 1;
  ctx.stroke();

  const accentCol = opts.accent || opts.color;
  if (accentCol) {
    ctx.fillStyle = accentCol;
    rr(ctx, 0, 0, 4, h, [r, 0, 0, r]);
    ctx.fill();
  }

  if (contentFn) contentFn(ctx, w, h, u);

  if (opts.actionIcon) {
    actionCornerIcon(ctx, w - 48, 18, 30);
  }

  if (opts.cornerBadge) {
    const b = typeof opts.cornerBadge === 'string' ? { text: opts.cornerBadge } : opts.cornerBadge;
    cornerPillBadge(ctx, 0, 0, w, b.text, p, { ...b, cardH: h });
  }
  ctx.restore();
}

/**
 * Animated tabular stat card (KPI / number roll-up + mono subtitle).
 */
export function statCard(ctx, x, y, w, h, p, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, {
    accent: opts.accent || PAL.terra,
    rot: opts.rot,
    tilt: opts.tilt,
    cornerBadge: opts.cornerBadge,
    bg: opts.bg,
    border: opts.border,
  }, (c, cw, ch, u) => {
    const rawVal = opts.valueText ?? opts.value ?? opts.text ?? opts.kpiText;
    let text;
    if (rawVal !== undefined && typeof rawVal !== 'number') {
      text = String(rawVal);
    } else {
      const target = typeof rawVal === 'number' ? rawVal : (opts.to ?? 100);
      const val = Math.round(lerp(opts.from ?? 0, target, ez.out3(u)));
      text = `${opts.prefix || ''}${val.toLocaleString()}${opts.suffix || ''}`;
    }
    c.font = `700 22px ${FONT.mono}`;
    c.fillStyle = PAL.slate;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    fitText(c, String(opts.label || 'METRIC').toUpperCase(), 34, 46, cw-68, `700 22px ${FONT.mono}`, PAL.slate);

    const valueTop=70, valueBottom=ch-(opts.note?64:24);
    const valueSize=Math.max(1,Math.min(opts.valSize||76,valueBottom-valueTop));
    fitText(c, text, 34, valueTop, cw - 68, `900 ${valueSize}px ${FONT.display}`, PAL.ink, 'left', 'top');

    if (opts.note) {
      c.font = `700 22px ${FONT.body}`;
      c.fillStyle = opts.noteColor || PAL.sageDark;
      c.textAlign = 'left';
      c.textBaseline = 'bottom';
      fitText(c, opts.note, 34, ch-24, cw-68, `700 22px ${FONT.body}`, opts.noteColor||PAL.sageDark, 'left', 'bottom');
    }
  });
}

/**
 * Minimalist notification toast (diegetic or full-screen).
 */
export function notificationToast(ctx, x, y, w, p, opts = {}) {
  const u = ez.back(clamp(p), 1.25);
  if (u <= 0.01) return;
  const h = 112;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(lerp(0.92, 1, u), lerp(0.92, 1, u));
  ctx.globalAlpha *= clamp(p * 2.5);

  ctx.save();
  ctx.shadowColor = PAL.mode === 'dark' ? 'rgba(0,0,0,0.35)' : 'rgba(17,24,39,0.06)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  rr(ctx, -w * 0.5, -h * 0.5, w, h, 18);
  ctx.fillStyle = PAL.bgCard;
  ctx.fill();
  ctx.restore();

  rr(ctx, -w * 0.5, -h * 0.5, w, h, 18);
  ctx.strokeStyle = PAL.border || PAL.gridLine;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Soft-tinted icon badge (no heavy black stroke)
  rr(ctx, -w * 0.5 + 22, -30, 60, 60, 14);
  ctx.fillStyle = opts.badgeCol || PAL.tint || PAL.accent;
  ctx.fill();
  ctx.strokeStyle = PAL.border || PAL.gridLine;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = `800 28px ${FONT.display}`;
  ctx.fillStyle = opts.badgeFg || (opts.badgeCol ? (PAL.tooltipInk || '#FFFFFF') : (PAL.tintInk || PAL.ink));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.icon || '!', -w * 0.5 + 52, 1);

  // Title + Body
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, opts.title || 'ALERT', -w * 0.5 + 102, -8, w - 190, `700 26px ${FONT.display}`, PAL.ink);
  fitText(ctx, opts.body || '', -w * 0.5 + 102, 26, w - 130, `600 21px ${FONT.body}`, PAL.slateDark);

  ctx.font = `700 18px ${FONT.mono}`;
  ctx.fillStyle = PAL.slate;
  ctx.textAlign = 'right';
  ctx.fillText(opts.time || 'NOW', w * 0.5 - 24, -10);
  ctx.restore();
}

/**
 * Minimalist Speech / Chat Bubble (Sage or Off-White, matching the design sheet).
 */
export function speechBubble(ctx, x, y, text, p = 1, opts = {}) {
  const u = ez.back(clamp(p), 1.3);
  if (u <= 0.01) return;
  ctx.save();
  ctx.font = `700 ${opts.size || 28}px ${FONT.body}`;
  const tw = ctx.measureText(text).width;
  const bw = Math.max(130, tw + 64);
  const bh = 74;
  ctx.translate(x, y);
  ctx.scale(u, u);
  rr(ctx, -bw * 0.5, -bh, bw, bh, 22);
  ctx.fillStyle = opts.bg || PAL.sage;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Tail
  poly(ctx, [[-14, -1], [0, 16], [14, -1]], opts.bg || PAL.sage, PAL.ink, 2.5, false);

  ctx.fillStyle = opts.fg || PAL.white;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, -bh * 0.5 + 2);
  ctx.restore();
}

/**
 * Minimalist Map + Animated Terracotta Route & Pin Drop (matching sheet bottom-right pin icon!).
 */
export function mapRouteWidget(ctx, x, y, w, h, progress, opts = {}) {
  editorialCard(ctx, x, y, w, h, 1, { bg: '#EFEBE2' }, (c) => {
    swissGrid(c, 0, 0, w, h, 64, PAL.gridLine, 0.8);
    // Stylized city blocks on map
    c.fillStyle = '#E2DDD1';
    c.fillRect(36, 40, 140, 90);
    c.fillRect(210, 40, 180, 90);
    c.fillRect(36, 165, 190, 110);
    c.fillRect(260, 165, 130, 110);

    const p0 = [76, h - 64];
    const p1 = [w * 0.42, h * 0.65];
    const p2 = [w * 0.58, h * 0.28];
    const p3 = [w - 84, 78];

    // Dashed path
    const u = clamp(progress);
    const steps = 28;
    for (let i = 0; i <= steps * u; i++) {
      const s = i / steps;
      const a = 1 - s;
      const px = a * a * a * p0[0] + 3 * a * a * s * p1[0] + 3 * a * s * s * p2[0] + s * s * s * p3[0];
      const py = a * a * a * p0[1] + 3 * a * a * s * p1[1] + 3 * a * s * s * p2[1] + s * s * s * p3[1];
      circle(c, px, py, 5, PAL.terra);
    }

    // Start dot
    circle(c, p0[0], p0[1], 11, PAL.sage, PAL.ink, 2.5);

    // Destination Terracotta Map Pin
    const pinPop = ez.back(clamp((u - 0.72) / 0.28), 1.7);
    if (pinPop > 0.01) {
      c.save();
      c.translate(p3[0], p3[1]);
      c.scale(pinPop, pinPop);
      c.beginPath();
      c.moveTo(0, 14);
      c.bezierCurveTo(-24, -12, -22, -46, 0, -46);
      c.bezierCurveTo(22, -46, 24, -12, 0, 14);
      c.closePath();
      c.fillStyle = PAL.terra;
      c.fill();
      c.strokeStyle = PAL.ink;
      c.lineWidth = 2.5;
      c.stroke();
      circle(c, 0, -26, 8, PAL.bgCard, PAL.ink, 2);
      c.restore();
    }
  });
}

/**
 * Clean Progress / Timeline Bar.
 * Supports both (ctx, x, y, w, pct, opts) and (ctx, x, y, w, h, pct, opts).
 */
export function progressBar(ctx, x, y, w, arg5, arg6 = {}, arg7 = {}) {
  const isSixArg = typeof arg5 === 'number' && arg5 > 1.5 && typeof arg6 === 'number' && Number.isFinite(arg6);
  const pct = isSixArg ? arg6 : arg5;
  const opts = (isSixArg ? arg7 : (typeof arg6 === 'object' && arg6 ? arg6 : {})) || {};
  const p = clamp(pct);
  const h = Math.max(8, (isSixArg ? arg5 : opts.h) || 20);
  rr(ctx, x, y, w, h, h * 0.5);
  ctx.fillStyle = opts.bg || PAL.bgWarm;
  ctx.fill();
  ctx.strokeStyle = opts.border || PAL.ink;
  ctx.lineWidth = opts.lw ?? 2;
  ctx.stroke();
  if (p > 0.01) {
    const innerH = Math.max(2, h - 6);
    const barW = Math.min(Math.max(2, w - 6), Math.max(innerH, (w - 6) * p));
    rr(ctx, x + 3, y + 3, barW, innerH, Math.min(innerH * 0.5, barW * 0.5));
    ctx.fillStyle = opts.fill || opts.color || PAL.sage;
    ctx.fill();
  }
}

/**
 * Minimalist Bar Chart Widget.
 */
export function barChart(ctx, x, y, w, h, items, p = 1) {
  editorialCard(ctx, x, y, w, h, p, {}, (c, cw, ch, u) => {
    const maxV = Math.max(1, ...items.map((d) => d.value));
    const padX = 48, padTop = 44, padBot = 68;
    const bw = (cw - padX * 2) / items.length;
    line(c, [[padX - 10, ch - padBot], [cw - padX + 10, ch - padBot]], PAL.ink, 2);
    items.forEach((it, i) => {
      const bp = SWISS_EASE(clamp((u - i * 0.08) / 0.6));
      const bh = ((ch - padTop - padBot) * (it.value / maxV)) * bp;
      const bx = padX + i * bw + bw * 0.18;
      const bww = bw * 0.64;
      const by = ch - padBot - bh;
      rr(c, bx, by, bww, Math.max(2, bh), [6, 6, 0, 0]);
      c.fillStyle = it.color || (i === items.length - 1 ? PAL.terra : PAL.sage);
      c.fill();
      c.strokeStyle = PAL.ink;
      c.lineWidth = 2;
      c.stroke();

      c.font = `700 18px ${FONT.mono}`;
      c.fillStyle = PAL.inkSoft;
      c.textAlign = 'center';
      if (bp > 0.25) {
        c.fillText(`${Math.round(it.value * bp)}%`, bx + bww * 0.5, by - 10);
      }

      c.font = `700 20px ${FONT.mono}`;
      c.fillStyle = PAL.ink;
      c.textAlign = 'center';
      c.fillText(it.label, bx + bww * 0.5, ch - padBot + 28);
    });
  });
}

/**
 * Minimalist Vector Cursor + Concentric Click Ripple.
 */
export function cursor(ctx, x, y, clickP = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (clickP > 0 && clickP < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - clickP;
    circle(ctx, 0, 0, lerp(8, 56, ez.out3(clickP)), null, PAL.terra, 2.5);
    ctx.restore();
  }
  const sc = clickP > 0 && clickP < 0.25 ? 0.86 : 1;
  ctx.scale(sc, sc);
  poly(ctx, [[0, 0], [0, 36], [10, 26], [20, 42], [26, 38], [16, 22], [28, 20]], PAL.bgCard, PAL.ink, 2.5);
  ctx.restore();
}

/**
 * Smooth Swiss Scene Transitions between World & Motion Graphics.
 * type: 'curtain' | 'slide' | 'iris' | 'gridWipe'
 */
let TRANS_BUF = null;
export function transition(ctx, type, p, drawFrom, drawTo, bounds) {
  const u = SWISS_EASE(clamp(p));
  const hasFrom = typeof drawFrom === 'function';
  const hasTo = typeof drawTo === 'function';
  if (u <= 0 || !hasTo) { if (hasFrom) drawFrom(ctx); return; }
  if (u >= 1) { drawTo(ctx); return; }

  const bx = bounds?.x ?? 0;
  const by = bounds?.y ?? 0;
  const bw = bounds?.w ?? W;
  const bh = bounds?.h ?? H;

  if (!TRANS_BUF) {
    TRANS_BUF = document.createElement('canvas');
    TRANS_BUF.width = W;
    TRANS_BUF.height = H;
  }
  const bc = TRANS_BUF.getContext('2d');
  bc.setTransform(1, 0, 0, 1, 0, 0);
  bc.clearRect(0, 0, W, H);
  drawTo(bc);

  if (hasFrom) drawFrom(ctx);

  if (type === 'slide') {
    ctx.save();
    ctx.drawImage(TRANS_BUF, (1 - u) * bw, 0);
    ctx.restore();
  } else if (type === 'iris') {
    const r = Math.hypot(bw, bh) * 0.52 * u;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx + bw * 0.5, by + bh * 0.5, r, 0, TAU);
    ctx.clip();
    ctx.drawImage(TRANS_BUF, 0, 0);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  } else if (type === 'gridWipe') {
    const cols = 4, rows = 6;
    const cw = bw / cols, ch = bh / rows;
    ctx.save();
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = (r + c) / (cols + rows);
        const lu = clamp((u - d * 0.45) / 0.55);
        if (lu > 0) ctx.rect(bx + c * cw, by + r * ch, cw * lu + 1, ch + 1);
      }
    }
    ctx.clip();
    ctx.drawImage(TRANS_BUF, 0, 0);
    ctx.restore();
  } else {
    // 'curtain': clean Swiss vertical shutter wipe across the active picture bounds
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh * u);
    ctx.clip();
    ctx.drawImage(TRANS_BUF, 0, 0);
    ctx.restore();
    line(ctx, [[bx, by + bh * u], [bx + bw, by + bh * u]], PAL.ink, 4);
  }
}

/**
 * Multi-layer Z-stacking helper (Reel 3): renders background node clusters / cards
 * slightly scaled back and dimmed so foreground focal windows pop clearly.
 */
export function dimBackgroundLayer(ctx, opts = {}, drawFn) {
  if (!drawFn) return;
  const scale = opts.scale ?? 0.965;
  const alpha = opts.alpha ?? 0.88;
  const dim = opts.dim ?? 0.22;
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(scale, scale);
  ctx.translate(-W * 0.5, -H * 0.5);
  ctx.globalAlpha *= alpha;
  drawFn(ctx);
  ctx.restore();
  if (dim > 0) {
    ctx.save();
    ctx.fillStyle = rgba(PAL.bg, dim);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/**
 * Straddling Corner Badge (Reel 2 circular index badges `4`/`5`/`6` & Reel 3 `SHIPPED` pill).
 */
export function cornerPillBadge(ctx, cardX, cardY, cardW, text, p = 1, opts = {}) {
  const u = ez.back(clamp(p), 1.35);
  if (u <= 0.01) return;
  const corner = opts.corner || (opts.shape === 'circle' ? 'tl' : 'tr');
  const cardH = opts.cardH ?? 0;
  const bg = opts.bg || PAL.tooltipBg || PAL.ink;
  const fg = opts.fg || PAL.tooltipInk || '#FFFFFF';
  const rot = (opts.rot ?? 0) * DEG;

  ctx.save();
  let ax = corner.endsWith('r') ? cardX + cardW - (opts.insetX ?? 18) : cardX + (opts.insetX ?? 24);
  let ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : cardY + (opts.offsetY ?? 0);

  if (opts.shape === 'circle') {
    const r = opts.r ?? 24;
    const inset = opts.inset !== false;
    ax = corner.endsWith('r') ? cardX + cardW - (inset ? r + 18 : 8) : cardX + (inset ? r + 20 : 8);
    ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : (inset ? cardY + r + 16 : cardY + 6);
    ctx.translate(ax, ay);
    ctx.scale(u, u);
    circle(ctx, 0, 0, r, bg, opts.border || PAL.border || PAL.gridLine, opts.lw ?? 1);
    fitText(ctx, String(text), 0, 1, r * 1.4, `800 ${opts.fontSize ?? Math.round(r * 0.92)}px ${FONT.display}`, fg, 'center', 'middle');
  } else {
    const sz = opts.fontSize ?? clamp(Math.round(cardW * 0.036), 14, 18);
    ctx.font = `700 ${sz}px ${FONT.mono}`;
    const tw = ctx.measureText(String(text)).width;
    const pw = opts.w ?? clamp(tw + 26, Math.min(82, cardW * 0.42), Math.max(96, cardW * 0.52));
    const ph = opts.h ?? clamp(Math.round(sz * 1.9), 30, 38);
    ax = corner.endsWith('r') ? cardX + cardW - (opts.insetX ?? 16) : cardX + (opts.insetX ?? 20);
    ay = corner.startsWith('b') && cardH > 0 ? cardY + cardH : cardY + (opts.offsetY ?? -4);
    ctx.translate(ax, ay);
    if (rot) ctx.rotate(rot);
    ctx.scale(u, u);
    const ox = corner.endsWith('r') ? -pw : 0;
    const oy = -ph * 0.5;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.10)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    rr(ctx, ox, oy, pw, ph, ph * 0.5);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();
    rr(ctx, ox, oy, pw, ph, ph * 0.5);
    ctx.strokeStyle = opts.border || PAL.border || 'rgba(255,255,255,0.14)';
    ctx.lineWidth = opts.lw ?? 1;
    ctx.stroke();
    fitText(ctx, String(text), ox + pw * 0.5, 1, pw - 18, `700 ${sz}px ${FONT.mono}`, fg, 'center', 'middle');
  }
  ctx.restore();
}

/**
 * Animated Bezier Node-Noodle Connector with Chaos -> Resolved state color transition (Reel 3).
 * Accepts both [x, y] tuples and { x, y } point objects.
 */
export function bezierConnector(ctx, from, to, p = 1, opts = {}) {
  const u = SWISS_EASE(clamp(p));
  const p0 = toPoint(from);
  const p3 = toPoint(to);
  if (u <= 0.005 || !p0 || !p3) return;
  const dx = p3[0] - p0[0];
  const dy = p3[1] - p0[1];
  const bend = opts.bend ?? 0.38;
  const vertical = Math.abs(dy) >= Math.abs(dx);
  const c1 = toPoint(opts.c1) || (vertical ? [p0[0], p0[1] + dy * bend] : [p0[0] + dx * bend, p0[1]]);
  const c2 = toPoint(opts.c2) || (vertical ? [p3[0], p3[1] - dy * bend] : [p3[0] - dx * bend, p3[1]]);

  const chaosCol = opts.chaosColor || '#D94E41';
  const resolvedCol = opts.resolvedColor || PAL.cobalt || PAL.accent;
  const col = opts.color || opts.fill
    ? (opts.color || opts.fill)
    : opts.stateProgress !== undefined
      ? lerpColor(chaosCol, resolvedCol, clamp(opts.stateProgress))
      : opts.state === 'chaos'
        ? chaosCol
        : opts.state === 'resolved'
          ? resolvedCol
          : (PAL.accent || PAL.terra);

  const steps = 36;
  const maxStep = Math.max(1, Math.floor(steps * u));
  const pts = [];
  for (let i = 0; i <= maxStep; i++) {
    const s = (i / steps);
    pts.push(cubicPoint(p0, c1, c2, p3, s));
  }
  if (u < 1) pts.push(cubicPoint(p0, c1, c2, p3, u));

  const lw = opts.lw ?? opts.width ?? 3.5;
  ctx.save();
  if (PAL.mode === 'dark' || opts.glow) {
    line(ctx, pts, rgba(col.startsWith('#') ? col : resolvedCol, 0.25), lw + 5, opts.dash);
  }
  line(ctx, pts, col, lw, opts.dash);

  // Endpoint junction nodes
  circle(ctx, p0[0], p0[1], opts.dotR ?? 6, col, PAL.ink, 2);
  if (opts.arrow && pts.length >= 2 && u > 0.15) {
    const tip = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
    const head = Math.max(10, lw * 2.8);
    poly(ctx, [
      tip,
      [tip[0] - Math.cos(ang - 0.5) * head, tip[1] - Math.sin(ang - 0.5) * head],
      [tip[0] - Math.cos(ang + 0.5) * head, tip[1] - Math.sin(ang + 0.5) * head],
    ], col);
  } else if (u > 0.96) {
    circle(ctx, p3[0], p3[1], opts.dotR ?? 6, col, PAL.ink, 2);
  }

  // Travelling deterministic signal pulse
  if (opts.pulseT !== undefined && u > 0.2) {
    const ptPos = ((opts.pulseT % 1) + 1) % 1;
    if (ptPos <= u) {
      const [px, py] = cubicPoint(p0, c1, c2, p3, ptPos);
      circle(ctx, px, py, opts.pulseR ?? 6.5, PAL.white, col, 2.5);
    }
  }
  ctx.restore();
}

/**
 * Sequential Checklist / Dot-Matrix Grid Widget (Reel 1 4x2 dots & Reel 3 5x4 checkmarks).
 */
export function checklistGrid(ctx, x, y, w, h, p = 1, opts = {}) {
  const cols = Math.max(1, opts.cols ?? 5);
  const rows = Math.max(1, opts.rows ?? 4);
  const total = cols * rows;
  const variant = opts.variant || 'check'; // 'check' | 'dot'
  const filledRatio = clamp(opts.filled ?? p);
  const activeCount = Math.round(total * filledRatio);
  const activeCol = opts.activeColor || opts.color || opts.fill || PAL.heat4 || PAL.ink;
  const activeFg = opts.activeFg || PAL.tooltipInk || '#FFFFFF';

  const drawCells = (c, cw, ch, u) => {
    const padX = opts.card === false ? 0 : 26;
    const headH = opts.title ? 58 : (opts.card === false ? 0 : 22);
    if (opts.title) {
      const hasTlCircle = opts.cornerBadge && typeof opts.cornerBadge === 'object' && opts.cornerBadge.shape === 'circle' && (opts.cornerBadge.corner ?? 'tl') === 'tl';
      const titleX = padX + (hasTlCircle ? (opts.cornerBadge.inset !== false ? 58 : 34) : 0);
      fitText(c, String(opts.title).toUpperCase(), titleX, 32, cw - titleX - padX - 84, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');
      fitText(c, `${activeCount}/${total}`, cw - padX, 32, 80, `700 20px ${FONT.mono}`, PAL.ink, 'right', 'middle');
      line(c, [[padX, 52], [cw - padX, 52]], PAL.border || PAL.gridLine, 1);
    }

    const availW = cw - padX * 2;
    const availH = ch - headH - (opts.card === false ? 0 : 22);
    const gap = opts.gap ?? 10;
    const cellSize = Math.max(12, Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows));
    const gridW = cols * cellSize + (cols - 1) * gap;
    const gridH = rows * cellSize + (rows - 1) * gap;
    const ox = (cw - gridW) * 0.5;
    const oy = headH + (availH - gridH) * 0.5;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const idx = r * cols + col;
        const cx = ox + col * (cellSize + gap);
        const cy = oy + r * (cellSize + gap);
        const litThreshold = idx / total;
        const cellP = clamp((filledRatio - litThreshold) / Math.max(0.06, 1 / total));
        const isLit = cellP > 0.05;

        if (variant === 'dot') {
          const rad = cellSize * 0.34;
          circle(c, cx + cellSize * 0.5, cy + cellSize * 0.5, rad, PAL.heat1 || PAL.bgWarm, PAL.border || PAL.gridLine, 1);
          if (isLit) {
            const sp = ez.back(cellP, 1.3);
            circle(c, cx + cellSize * 0.5, cy + cellSize * 0.5, rad * sp, activeCol, null);
          }
        } else {
          rr(c, cx, cy, cellSize, cellSize, Math.min(10, cellSize * 0.24));
          c.fillStyle = PAL.heat1 || PAL.bgWarm;
          c.fill();
          c.strokeStyle = PAL.border || PAL.gridLine;
          c.lineWidth = 1;
          c.stroke();

          if (isLit) {
            const sp = ez.back(cellP, 1.25);
            c.save();
            c.translate(cx + cellSize * 0.5, cy + cellSize * 0.5);
            c.scale(sp, sp);
            rr(c, -cellSize * 0.5, -cellSize * 0.5, cellSize, cellSize, Math.min(10, cellSize * 0.24));
            c.fillStyle = activeCol;
            c.fill();

            const s = cellSize * 0.23;
            line(c, [[-s, 0], [-s * 0.2, s * 0.78], [s, -s * 0.72]], activeFg, Math.max(2.2, cellSize * 0.085));
            c.restore();
          }
        }
      }
    }
  };

  if (opts.card === false) {
    ctx.save();
    ctx.translate(x, y);
    drawCells(ctx, w, h, p);
    ctx.restore();
  } else {
    editorialCard(ctx, x, y, w, h, p, {
      bg: opts.bg || PAL.bgCard,
      rot: opts.rot,
      cornerBadge: opts.cornerBadge,
    }, drawCells);
  }
}

/**
 * Compact Live Telemetry Card (Reel 3 ACME LIVE OPS style): KPI + Mini Bar Chart + Donut Gauge.
 */
export function miniTelemetry(ctx, x, y, w, h, p = 1, opts = {}) {
  const accentCol = opts.accent || opts.color || PAL.accent || PAL.sage;
  editorialCard(ctx, x, y, w, h, p, {
    bg: opts.bg || PAL.bgCard,
    rot: opts.rot,
    cornerBadge: opts.badge ? { text: opts.badge, bg: PAL.tooltipBg || PAL.ink, fg: PAL.tooltipInk || '#FFFFFF' } : opts.cornerBadge,
  }, (c, cw, ch, u) => {
    const th = clamp(Math.round(ch * 0.16), 38, 48);
    rr(c, 0, 0, cw, th, [18, 18, 0, 0]);
    c.fillStyle = PAL.surfaceSubtle || PAL.bgWarm;
    c.fill();
    line(c, [[0, th], [cw, th]], PAL.border || PAL.gridLine, 1);

    const hasTopRightBadge = !!(opts.badge || (opts.cornerBadge && (opts.cornerBadge.corner ?? 'tr') === 'tr'));
    const padX = cw < 300 ? 18 : 26;
    circle(c, padX + 4, th * 0.5, 4.5, accentCol, null);
    const titleX = padX + 16;
    const titleMaxW = Math.max(24, cw - titleX - (hasTopRightBadge ? Math.min(130, cw * 0.44) : 18));
    fitText(c, String(opts.title || 'LIVE TELEMETRY').toUpperCase(), titleX, th * 0.52, titleMaxW, `700 ${cw < 300 ? 14 : 17}px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');

    const lblY = th + (ch < 240 ? 14 : 22);
    fitText(c, String(opts.label || 'COMPLETION RATE').toUpperCase(), padX, lblY, cw - padX * 2, `700 ${cw < 300 ? 13 : 16}px ${FONT.mono}`, PAL.slate, 'left', 'top');

    const valNum = lerp(opts.from ?? 0, opts.kpi ?? 97.1, ez.out3(u));
    const dec = opts.decimals ?? 1;
    const formatted = dec === 0 ? Math.round(valNum).toLocaleString() : valNum.toFixed(dec);
    const kpiStr = opts.kpiText ?? `${opts.prefix || ''}${formatted}${opts.suffix ?? '%'}`;
    const kpiY = lblY + (ch < 240 ? 18 : 24);
    const kpiSz = opts.kpiSize || (cw < 300 ? 34 : 50);
    fitText(c, kpiStr, padX, kpiY, cw * 0.62, `800 ${kpiSz}px ${FONT.display}`, opts.kpiColor || PAL.ink, 'left', 'top');

    // Bottom-left animated tonal bars with Stitch subtle diagonal hatch
    const bars = opts.bars || [0.42, 0.58, 0.52, 0.78, 0.88, 1.0];
    const barAreaX = padX;
    const barAreaW = cw * 0.52 - padX;
    const barAreaY = kpiY + kpiSz + (ch < 240 ? 12 : 16);
    const barAreaH = Math.max(38, ch - barAreaY - (ch < 240 ? 16 : 24));
    const gapB = cw < 300 ? 6 : 10;
    const bw = Math.max(4, (barAreaW - (bars.length - 1) * gapB) / bars.length);

    bars.forEach((v, i) => {
      const bp = SWISS_EASE(clamp((u - i * 0.06) / 0.55));
      const bh = Math.max(6, barAreaH * clamp(v) * bp);
      const bx = barAreaX + i * (bw + gapB);
      const by = barAreaY + barAreaH - bh;
      const isPeak = i === bars.length - 1;
      rr(c, bx, by, bw, bh, [6, 6, 0, 0]);
      c.fillStyle = isPeak ? (PAL.bar1 || PAL.ink) : (i >= bars.length - 3 ? (PAL.bar2 || PAL.slate) : (PAL.bar3 || PAL.gridLine));
      c.fill();
      drawDiagonalHatch(c, bx, by, bw, bh, isPeak || i >= bars.length - 3);
    });

    // Bottom-right refined donut ring gauge
    const donutPct = clamp(opts.donutPct ?? 0.78);
    const dr = Math.max(20, Math.min(cw * 0.145, barAreaH * 0.40));
    const dcx = cw - padX - dr - 6;
    const dcy = barAreaY + barAreaH * 0.5;
    const ringW = Math.max(8, dr * 0.32);

    c.beginPath();
    c.arc(dcx, dcy, dr, 0, TAU);
    c.strokeStyle = PAL.arcInactive || PAL.gridLine;
    c.lineWidth = ringW;
    c.stroke();

    const sweep = TAU * donutPct * ez.out3(u);
    if (sweep > 0.02) {
      c.beginPath();
      c.arc(dcx, dcy, dr, -Math.PI * 0.5, -Math.PI * 0.5 + sweep);
      c.strokeStyle = accentCol;
      c.lineWidth = ringW;
      c.lineCap = 'round';
      c.stroke();
    }
    fitText(c, opts.donutLabel ?? `${Math.round(donutPct * 100)}%`, dcx, dcy + 1, dr * 1.1, `700 18px ${FONT.mono}`, PAL.ink, 'center', 'middle');
  });
}

/**
 * Radial Hub-and-Spoke Node Graph (Reel 2 `YOU -> 1..6` network diagram).
 */
export function nodeGraph(ctx, cx, cy, r = 240, nodes = ['1', '2', '3', '4', '5', '6'], p = 1, opts = {}) {
  const u = SWISS_EASE(clamp(p));
  if (u <= 0.01) return;
  const hubR = opts.hubR ?? 64;
  const nodeR = opts.nodeR ?? 38;
  const hubCol = opts.hubColor || PAL.accent || PAL.terra;
  const hubFg = opts.hubFg || PAL.accentText || PAL.white;
  const nodeCol = opts.nodeColor || PAL.ink;
  const nodeFg = opts.nodeFg || PAL.accent || PAL.bgCard;

  ctx.save();
  const positions = nodes.map((nd, i) => {
    const angle = (opts.startAngle ?? -Math.PI * 0.42) + (i / Math.max(1, nodes.length)) * TAU;
    const dist = (typeof nd === 'object' && nd.dist) ? nd.dist : r;
    return [cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist];
  });

  // Optional outer ring cross-links
  for (const [a, b] of (opts.links || [])) {
    if (!positions[a] || !positions[b]) continue;
    const lp = clamp((u - 0.35) / 0.5);
    if (lp > 0.01) {
      const pa = positions[a];
      const pb = [lerp(pa[0], positions[b][0], lp), lerp(pa[1], positions[b][1], lp)];
      line(ctx, [pa, pb], PAL.ink, opts.linkW ?? 2.5);
    }
  }

  // Hub-to-node spokes
  positions.forEach((pos, i) => {
    const sp = SWISS_EASE(clamp((u - i * 0.06) / 0.45));
    if (sp <= 0.01) return;
    const endX = lerp(cx, pos[0], sp);
    const endY = lerp(cy, pos[1], sp);
    line(ctx, [[cx, cy], [endX, endY]], opts.spokeColor || PAL.ink, opts.spokeW ?? 3);
  });

  // Outer nodes
  positions.forEach((pos, i) => {
    const np = ez.back(clamp((u - 0.18 - i * 0.06) / 0.42), 1.45);
    if (np <= 0.01) return;
    const item = nodes[i];
    const lbl = typeof item === 'object' ? (item.label ?? String(i + 1)) : String(item);
    const nBg = typeof item === 'object' && item.bg ? item.bg : nodeCol;
    const nFg = typeof item === 'object' && item.fg ? item.fg : nodeFg;
    ctx.save();
    ctx.translate(pos[0], pos[1]);
    ctx.scale(np, np);
    circle(ctx, 0, 0, nodeR, nBg, PAL.border || PAL.gridLine, 1);
    fitText(ctx, lbl, 0, 1, nodeR * 1.5, `800 ${opts.nodeFontSize ?? 26}px ${FONT.display}`, nFg, 'center', 'middle');
    ctx.restore();
  });

  // Central Hub Node
  const hp = ez.back(clamp(u / 0.45), 1.35);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(hp, hp);
  circle(ctx, 0, 0, hubR, hubCol, PAL.border || PAL.gridLine, 1.5);
  const hubText = opts.centerLabel ?? opts.hubLabel ?? opts.hubText ?? opts.hub ?? opts.center ?? opts.title ?? 'YOU';
  fitText(ctx, String(hubText), 0, 2, hubR * 1.5, `800 ${opts.hubFontSize ?? 34}px ${FONT.display}`, hubFg, 'center', 'middle');
  ctx.restore();

  ctx.restore();
}

/**
 * Subtle 28x28 hairline corner action button (↗) from Stitch SaaS Minimalism spec.
 */
export function actionCornerIcon(ctx, x, y, size = 28) {
  ctx.save();
  rr(ctx, x, y, size, size, 8);
  ctx.fillStyle = PAL.surfaceSubtle || PAL.bgWarm;
  ctx.fill();
  ctx.strokeStyle = PAL.border || PAL.gridLine;
  ctx.lineWidth = 1;
  ctx.stroke();
  fitText(ctx, '↗', x + size * 0.5, y + size * 0.52, size * 0.7, `700 ${Math.round(size * 0.54)}px ${FONT.body}`, PAL.slate, 'center', 'middle');
  ctx.restore();
}

/**
 * Semantic micro trend pill (+1.8% in soft mint tint; -2.8% in soft rose tint).
 */
export function trendPill(ctx, x, y, text, p = 1, opts = {}) {
  const u = SWISS_EASE(clamp(p));
  if (u <= 0.01) return 0;
  const s = String(text || '+0.0%');
  const isNeg = opts.negative ?? s.trim().startsWith('-');
  const bg = opts.bg || (isNeg ? (PAL.vermilion || PAL.roseBg) : (PAL.tint || PAL.evidenceSurface));
  const fg = opts.fg || (isNeg ? PAL.white : PAL.evidenceInk);
  const sz = opts.size ?? 16;
  ctx.save();
  ctx.globalAlpha *= u;
  ctx.font = `700 ${sz}px ${FONT.mono}`;
  const tw = ctx.measureText(s).width;
  const pw = tw + 18;
  const ph = sz + 12;
  rr(ctx, x, y, pw, ph, 7);
  ctx.fillStyle = bg;
  ctx.fill();
  fitText(ctx, s, x + pw * 0.5, y + ph * 0.5 + 0.5, pw - 10, `700 ${sz}px ${FONT.mono}`, fg, 'center', 'middle');
  ctx.restore();
  return pw;
}

/**
 * Stitch -45deg diagonal stripe hatch overlay clipped inside rounded bars.
 */
export function drawDiagonalHatch(ctx, x, y, w, h, lightLines = true) {
  if (w <= 2 || h <= 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = lightLines ? 'rgba(255, 255, 255, 0.12)' : 'rgba(17, 24, 39, 0.07)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let dx = -h; dx < w + h; dx += 10) {
    ctx.moveTo(x + dx, y + h);
    ctx.lineTo(x + dx + h, y);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 1. Stitch Segmented Radial Arc Gauge Card (CHANNEL PERFORMANCE style).
 */
export function arcGaugeCard(ctx, x, y, w, h, p = 1, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, { actionIcon: opts.actionIcon ?? true, r: opts.r ?? 18 }, (c, cw, ch, u) => {
    const padX = 28;
    fitText(c, String(opts.title || 'PERFORMANCE').toUpperCase(), padX, 34, cw - 88, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');

    const segs = opts.segments ?? 24;
    const pct = clamp(opts.pct ?? 0.62);
    const activeSegs = Math.round(segs * pct * ez.out3(u));
    const cx = cw * 0.5;
    const r = Math.min(cw * 0.27, 116);
    const segLen = Math.max(14, r * 0.22);
    const cy = Math.max(68 + r, Math.min(ch * 0.50, 212));

    for (let i = 0; i < segs; i++) {
      const a = Math.PI + (i / (segs - 1)) * Math.PI;
      const x0 = cx + Math.cos(a) * (r - segLen);
      const y0 = cy + Math.sin(a) * (r - segLen);
      const x1 = cx + Math.cos(a) * r;
      const y1 = cy + Math.sin(a) * r;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.strokeStyle = i < activeSegs ? (opts.activeColor || PAL.bar1 || PAL.ink) : (PAL.arcInactive || PAL.gridLine);
      c.lineWidth = Math.max(4, (r * Math.PI) / (segs * 1.95));
      c.lineCap = 'round';
      c.stroke();
    }

    const innerW = (r - segLen) * 1.45;
    const val = Math.round(lerp(opts.from ?? 0, opts.value ?? 16432, ez.out3(u)));
    const valTxt = opts.valueText ?? `${opts.prefix || ''}${val.toLocaleString()}${opts.suffix || ''}`;
    fitText(c, valTxt, cx, cy - 18, innerW, `800 ${opts.valSize || 38}px ${FONT.display}`, PAL.ink, 'center', 'middle');
    if (opts.sub) {
      fitText(c, String(opts.sub), cx, cy + 12, innerW, `600 16px ${FONT.body}`, PAL.slate, 'center', 'middle');
    }

    // Optional clean breakdown rows below arc
    const rows = opts.rows || [];
    const startY = cy + 36;
    const rowH = Math.min(54, Math.max(36, (ch - startY - 20) / Math.max(1, rows.length)));
    rows.forEach((row, i) => {
      const ry = startY + i * rowH;
      if (i > 0) line(c, [[padX, ry - 4], [cw - padX, ry - 4]], PAL.border || PAL.gridLine, 1);
      circle(c, padX + 5, ry + rowH * 0.45, 4.5, row.dot || (i === 0 ? PAL.accent : PAL.slate), null);
      fitText(c, row.label || '', padX + 18, ry + rowH * 0.45, cw * 0.42, `700 18px ${FONT.body}`, PAL.ink, 'left', 'middle');
      if (row.delta) trendPill(c, cw * 0.54, ry + rowH * 0.45 - 14, row.delta, u, { size: 14 });
      fitText(c, row.value || '', cw - padX, ry + rowH * 0.45, cw * 0.28, `700 18px ${FONT.mono}`, PAL.ink, 'right', 'middle');
    });
  });
}

/**
 * 2. Stitch Smooth Line/Area Chart with Dark Floating Tooltip Popover (AVERAGE METRIC style).
 */
export function lineChartCard(ctx, x, y, w, h, p = 1, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, { actionIcon: opts.actionIcon ?? true, r: opts.r ?? 18 }, (c, cw, ch, u) => {
    const padX = 28;
    fitText(c, String(opts.title || 'AVERAGE METRIC').toUpperCase(), padX, 34, cw - 160, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');

    const kpiStr = opts.kpiText ?? `$${Math.round(lerp(0, opts.kpi ?? 1389, ez.out3(u))).toLocaleString()}`;
    fitText(c, kpiStr, padX, 62, cw * 0.52, `800 ${opts.kpiSize || 44}px ${FONT.display}`, PAL.ink, 'left', 'top');
    if (opts.delta) {
      c.font = `800 ${opts.kpiSize || 44}px ${FONT.display}`;
      const kw = Math.min(cw * 0.52, c.measureText(kpiStr).width);
      trendPill(c, padX + kw + 14, 72, opts.delta, u, { size: 15 });
    }

    const gx0 = padX + 38;
    const gx1 = cw - padX;
    const gy0 = 138;
    const gy1 = ch - 46;
    const gw = Math.max(40, gx1 - gx0);
    const gh = Math.max(60, gy1 - gy0);

    // Faint dashed horizontal gridlines
    for (let i = 0; i <= 3; i++) {
      const yy = gy0 + (i / 3) * gh;
      line(c, [[gx0, yy], [gx1, yy]], PAL.border || PAL.gridLine, 1, [4, 5]);
    }

    const series = opts.series || [0.42, 0.31, 0.48, 0.54, 0.82, 0.72, 0.58, 0.34];
    const target = opts.target || [0.55, 0.62, 0.64, 0.68, 0.72, 0.74, 0.76, 0.82];
    const labels = opts.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const ptX = (i) => gx0 + (i / Math.max(1, series.length - 1)) * gw;
    const ptY = (v) => gy1 - clamp(v) * gh;

    // Focus highlight band
    const focusIdx = clamp(opts.focusIdx ?? Math.floor(series.length * 0.55), 0, series.length - 1);
    const fx = ptX(focusIdx);
    const fy = ptY(series[focusIdx]);
    const bandG = c.createLinearGradient(0, fy, 0, gy1);
    bandG.addColorStop(0, rgba(PAL.accent || '#3B82F6', 0.22 * u));
    bandG.addColorStop(1, rgba(PAL.accent || '#3B82F6', 0.01));
    c.fillStyle = bandG;
    rr(c, fx - 18, fy, 36, gy1 - fy, 8);
    c.fill();

    // Target comparison line
    const tPts = target.map((v, i) => [ptX(i), ptY(v)]);
    line(c, tPts, PAL.bar3 || PAL.gridLine, 2);

    // Primary smooth line drawn progressively
    const maxDraw = Math.max(1, Math.floor((series.length - 1) * ez.out3(u)));
    const sPts = series.slice(0, maxDraw + 1).map((v, i) => [ptX(i), ptY(v)]);
    line(c, sPts, PAL.accent || '#3B82F6', 3.5);

    // X-axis labels
    labels.forEach((lbl, i) => {
      if (i < series.length) fitText(c, lbl, ptX(i), gy1 + 22, 46, `600 15px ${FONT.mono}`, PAL.slate, 'center', 'middle');
    });

    // Focus dot + dark floating tooltip popover
    if (u > 0.45) {
      const tp = SWISS_EASE(clamp((u - 0.45) / 0.45));
      circle(c, fx, fy, 7, PAL.bgCard, PAL.accent || '#3B82F6', 3);
      const tw = 196, th = 78;
      const tx = clamp(fx + 14, gx0, cw - padX - tw);
      const ty = clamp(fy - th * 0.65, gy0 - 10, gy1 - th);
      c.save();
      c.globalAlpha *= tp;
      c.shadowColor = 'rgba(0,0,0,0.16)';
      c.shadowBlur = 16;
      c.shadowOffsetY = 5;
      rr(c, tx, ty, tw, th, 10);
      c.fillStyle = PAL.tooltipBg || '#18181B';
      c.fill();
      c.restore();
      fitText(c, opts.tooltipTitle || 'PEAK MONTH', tx + 14, ty + 20, tw - 28, `700 15px ${FONT.display}`, PAL.tooltipInk || '#FFFFFF', 'left', 'middle');
      fitText(c, opts.tooltipSub || `Active: ${Math.round(series[focusIdx] * 100)}%`, tx + 14, ty + 48, tw - 28, `600 14px ${FONT.mono}`, PAL.tooltipMuted || '#9CA3AF', 'left', 'middle');
    }
  });
}

/**
 * 3. Stitch Tonal Diagonal-Hatched Bar Chart Card (TOP 3 ITEMS style).
 */
export function hatchedBarCard(ctx, x, y, w, h, p = 1, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, { actionIcon: opts.actionIcon ?? true, r: opts.r ?? 18 }, (c, cw, ch, u) => {
    const padX = 28;
    fitText(c, String(opts.title || 'TOP 3 ITEMS').toUpperCase(), padX, 34, cw - 88, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');
    if (opts.sub) fitText(c, String(opts.sub), padX, 68, cw - padX * 2, `600 17px ${FONT.body}`, PAL.slate, 'left', 'middle');

    const items = opts.items || [
      { label: 'Tier A', value: 180 },
      { label: 'Tier B', value: 87 },
      { label: 'Tier C', value: 56 },
    ];
    const maxV = Math.max(1, ...items.map((it) => it.value));
    const topY = opts.sub ? 100 : 78;
    const botY = ch - 46;
    const availH = Math.max(50, botY - topY);
    const gap = 14;
    const bw = (cw - padX * 2 - (items.length - 1) * gap) / items.length;
    const tones = [PAL.bar1 || PAL.ink, PAL.bar2 || PAL.slate, PAL.bar3 || PAL.gridLine];

    for (let i = 0; i <= 3; i++) {
      const yy = topY + (i / 3) * availH;
      line(c, [[padX, yy], [cw - padX, yy]], PAL.border || PAL.gridLine, 1, [4, 5]);
    }

    items.forEach((it, i) => {
      const bp = SWISS_EASE(clamp((u - i * 0.08) / 0.6));
      const bh = Math.max(24, availH * (it.value / maxV) * bp);
      const bx = padX + i * (bw + gap);
      const by = botY - bh;
      const fillCol = it.color || tones[i % tones.length];
      const darkBar = i < 2 && PAL.mode !== 'dark';

      rr(c, bx, by, bw, bh, [10, 10, 0, 0]);
      c.fillStyle = fillCol;
      c.fill();
      drawDiagonalHatch(c, bx, by, bw, bh, darkBar);

      if (bp > 0.35) {
        const valCol = PAL.mode === 'dark' ? (i === 0 ? PAL.bg : '#FFFFFF') : (darkBar ? '#FFFFFF' : PAL.ink);
        fitText(c, it.valueText ?? String(Math.round(it.value * bp)), bx + 14, botY - 18, bw - 28, `800 22px ${FONT.mono}`, valCol, 'left', 'bottom');
      }
      fitText(c, it.label || '', bx + bw * 0.5, botY + 22, bw, `600 17px ${FONT.body}`, PAL.slate, 'center', 'middle');
    });
  });
}

/**
 * 4. Stitch Time-Slot Heatmap Matrix Card (ACTIVITY HEATMAP style).
 */
export function heatmapCard(ctx, x, y, w, h, p = 1, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, { actionIcon: opts.actionIcon ?? true, r: opts.r ?? 18 }, (c, cw, ch, u) => {
    const padX = 28;
    fitText(c, String(opts.title || 'ACTIVITY HEATMAP').toUpperCase(), padX, 34, cw - 88, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');

    const kpiStr = opts.kpiText ?? String(Math.round(lerp(0, opts.kpi ?? 3247, ez.out3(u))).toLocaleString());
    fitText(c, kpiStr, padX, 62, cw * 0.5, `800 ${opts.kpiSize || 42}px ${FONT.display}`, PAL.ink, 'left', 'top');
    if (opts.delta) {
      c.font = `800 ${opts.kpiSize || 42}px ${FONT.display}`;
      const kw = Math.min(cw * 0.5, c.measureText(kpiStr).width);
      trendPill(c, padX + kw + 14, 70, opts.delta, u, { size: 15 });
    }

    const cols = opts.cols ?? 5;
    const rows = opts.rows ?? 3;
    const levels = opts.levels || [0, 1, 3, 2, 3, 0, 3, 1, 2, 0, 1, 2, 0, 3, 1];
    const ramp = [PAL.heat1 || PAL.surfaceSubtle, PAL.heat2 || PAL.gridLine, PAL.heat3 || PAL.slate, PAL.heat4 || PAL.ink];
    const colLabels = opts.colLabels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

    const gridTop = 148;
    const gridH = ch - gridTop - 24;
    const gap = 8;
    const cellW = (cw - padX * 2 - (cols - 1) * gap) / cols;
    const cellH = Math.min(cellW * 0.72, (gridH - (rows - 1) * gap) / rows);

    for (let col = 0; col < cols; col++) {
      if (colLabels[col]) fitText(c, colLabels[col], padX + col * (cellW + gap) + cellW * 0.5, gridTop - 16, cellW, `600 15px ${FONT.mono}`, PAL.slate, 'center', 'middle');
    }

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const idx = r * cols + col;
        const lv = clamp(levels[idx % levels.length], 0, 3);
        const cp = SWISS_EASE(clamp((u - idx * 0.03) / 0.45));
        if (cp <= 0.01) continue;
        const cx = padX + col * (cellW + gap);
        const cy = gridTop + r * (cellH + gap);
        rr(c, cx, cy, cellW, cellH, 7);
        c.fillStyle = ramp[lv];
        c.fill();
      }
    }

    for (const pin of (opts.pins || [])) {
      const cx = padX + pin.col * (cellW + gap) + cellW * 0.5;
      const cy = gridTop + pin.row * (cellH + gap) + cellH * 0.5;
      const pw = 58, ph = 30;
      rr(c, cx - pw * 0.5, cy - ph * 0.5, pw, ph, 8);
      c.fillStyle = PAL.tooltipBg || PAL.ink;
      c.fill();
      fitText(c, String(pin.text), cx, cy + 1, pw - 10, `700 16px ${FONT.mono}`, PAL.tooltipInk || '#FFFFFF', 'center', 'middle');
    }
  });
}

/**
 * 5. Stitch Minimalist Grouped Activity / Item Feed Card (RECENT ACTIVITY style).
 */
export function activityFeedCard(ctx, x, y, w, h, p = 1, opts = {}) {
  editorialCard(ctx, x, y, w, h, p, { actionIcon: opts.actionIcon ?? true, r: opts.r ?? 18 }, (c, cw, ch, u) => {
    const padX = 28;
    fitText(c, String(opts.title || 'RECENT ACTIVITY').toUpperCase(), padX, 34, cw - 88, `700 18px ${FONT.mono}`, PAL.slateDark, 'left', 'middle');

    const items = opts.items || [
      { title: 'Item Alpha', meta: '2 minutes ago', value: '$1,500', badge: 'A' },
      { title: 'Item Beta', meta: '5 minutes ago', value: '$2,400', badge: 'B' },
    ];
    const startY = 74;
    const rowGap = 14;
    const rowH = Math.min(92, Math.max(62, (ch - startY - 22 - (items.length - 1) * rowGap) / Math.max(1, items.length)));

    items.forEach((it, i) => {
      const rp = SWISS_EASE(clamp((u - i * 0.12) / 0.5));
      if (rp <= 0.01) return;
      const ry = startY + i * (rowH + rowGap) + (1 - rp) * 14;
      c.save();
      c.globalAlpha *= rp;
      rr(c, padX, ry, cw - padX * 2, rowH, 12);
      c.fillStyle = PAL.surfaceSubtle || PAL.bgWarm;
      c.fill();
      c.strokeStyle = PAL.border || PAL.gridLine;
      c.lineWidth = 1;
      c.stroke();

      const bs = Math.min(48, rowH - 22);
      rr(c, padX + 14, ry + (rowH - bs) * 0.5, bs, bs, 10);
      c.fillStyle = it.badgeBg || PAL.bgCard;
      c.fill();
      c.strokeStyle = PAL.border || PAL.gridLine;
      c.lineWidth = 1;
      c.stroke();
      fitText(c, it.badge || '•', padX + 14 + bs * 0.5, ry + rowH * 0.5 + 1, bs, `800 20px ${FONT.mono}`, it.badgeFg || PAL.ink, 'center', 'middle');

      const tx = padX + 28 + bs;
      fitText(c, it.title || '', tx, ry + rowH * 0.36, cw - tx - 140, `700 21px ${FONT.display}`, PAL.ink, 'left', 'middle');
      fitText(c, it.meta || '', tx, ry + rowH * 0.68, cw - tx - 140, `600 16px ${FONT.body}`, PAL.slate, 'left', 'middle');
      fitText(c, it.value || '', cw - padX - 16, ry + rowH * 0.5, 120, `700 21px ${FONT.mono}`, PAL.ink, 'right', 'middle');
      c.restore();
    });
  });
}


export {annotatedMacroPlate,evidenceComparison,focusedEventTimeline,processHandoffDiagram,
  routeBoundaryComparison,changingEvidenceLedger,swissHairlineConnector,
  maskedEditorialReveal,alignedEvidenceHandoff,
  routedEvidenceChain,trackedArtifactTransfer,sharedAxisCut,evidenceShutter,
  newspaperFront,banknotePlate,merchantTerminal,imprintPress,filmstripEvidence,shippingManifest} from './evidence_widgets.js';
