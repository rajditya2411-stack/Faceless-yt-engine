import { bootEngine } from '../core/engine.js';
import { withCamera } from '../core/camera.js';
import { PAL, INK_W, FONT, brutalBox, comicStarburst, fitText } from '../core/draw.js';
import { registerEntity, drawEntity } from '../core/entities.js';
import { drawCharacter } from '../core/characters.js';
import { seg, clamp, lerp, ez } from '../core/math.js';
import { kineticSlam, transition } from '../core/motion_graphics.js';
import { Wd, L } from '../core/timing.js';

const NOIR = {
  bg: '#0E1118',
  panel: '#181E2B',
  steel: '#262F42',
  steelLight: '#3B4861',
  red: '#FF3B4E',
  cyan: '#19D3DA',
  yellow: '#E8FF2A',
  cream: '#FFFDF5',
  cork: '#B87A4B',
  corkDark: '#875530',
  ink: '#111111',
};

function noirBackdrop(ctx, t, pulseAmt = 0) {
  ctx.fillStyle = NOIR.bg;
  ctx.fillRect(0, 0, 1080, 1920);
  // Subtle geometric dot grid matching Neubrutalism identity
  ctx.fillStyle = 'rgba(255,253,245,0.06)';
  for (let gx = 45; gx < 1080; gx += 72) {
    for (let gy = 45; gy < 1920; gy += 72) {
      ctx.fillRect(gx - 2, gy - 2, 4, 4);
    }
  }
  if (pulseAmt > 0) {
    const g = ctx.createRadialGradient(540, 760, 40, 540, 760, 620);
    g.addColorStop(0, `rgba(255,59,78,${0.26 * pulseAmt})`);
    g.addColorStop(1, 'rgba(255,59,78,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);
  }
}

// S01: Midnight Elevator Panel (2:13 + glowing 13 button)
registerEntity('elevatorPanelHook', (ctx, o = {}, t = 0) => {
  const clockLock = o.clockLock ?? 0;
  const btn13Lit = o.btn13Lit ?? 0;
  noirBackdrop(ctx, t, btn13Lit);

  // Heavy steel elevator control plate (lifted slightly so bottom tag sits cleanly above y=1350 captions!)
  brutalBox(ctx, 130, 240, 820, 1020, 26, NOIR.panel, { shadowX: 16, shadowY: 16, lw: INK_W, stroke: NOIR.ink });
  // Corner rivets
  for (const [rx, ry] of [[168, 278], [912, 278], [168, 1222], [912, 1222]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 14, 0, Math.PI * 2);
    ctx.fillStyle = NOIR.steelLight; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.stroke();
  }

  // Digital 2:13 Display Window
  brutalBox(ctx, 200, 300, 680, 200, 16, NOIR.ink, { shadowX: 0, shadowY: 0, lw: 4, stroke: NOIR.steelLight });
  const timeText = clockLock > 0.45 ? '02:13' : '02:12';
  const timeCol = clockLock > 0.45 ? NOIR.red : NOIR.cyan;
  ctx.save();
  ctx.fillStyle = timeCol;
  ctx.font = `900 112px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 470, 404);
  // Up/Stop indicator arrow
  ctx.fillStyle = clockLock > 0.45 ? NOIR.yellow : NOIR.steelLight;
  ctx.font = `900 54px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.fillText(clockLock > 0.45 ? 'STOP' : 'IDLE', 745, 404);
  ctx.restore();

  // Floor Button Grid (10, 11, 12, and glowing impossible 13!)
  const floors = [
    { num: '10', x: 240, y: 560 },
    { num: '11', x: 560, y: 560 },
    { num: '12', x: 240, y: 820 },
    { num: '13', x: 560, y: 820, cursed: true },
  ];
  for (const fl of floors) {
    const isLit = fl.cursed && btn13Lit > 0.1;
    const pop = isLit ? 1 + 0.08 * Math.sin((t - 4.6) * 14) * btn13Lit : 1;
    ctx.save();
    ctx.translate(fl.x + 140, fl.y + 100);
    ctx.scale(pop, pop);
    if (isLit) {
      comicStarburst(ctx, 0, 0, 195, 138, 12, NOIR.yellow, NOIR.ink, 4.5, t * 0.7);
    }
    brutalBox(ctx, -120, -86, 240, 172, 22, isLit ? NOIR.red : NOIR.steel, {
      shadowX: isLit ? 12 : 8, shadowY: isLit ? 12 : 8, lw: INK_W, stroke: NOIR.ink,
    });
    ctx.fillStyle = isLit ? NOIR.cream : '#8F9BB3';
    ctx.font = `900 84px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fl.num, 0, 4);
    ctx.restore();
  }

  // Bottom status tag strip inside panel (cleanly above captions)
  brutalBox(ctx, 210, 1110, 660, 96, 12, NOIR.yellow, { shadowX: 8, shadowY: 8, lw: 4, stroke: NOIR.ink });
  ctx.fillStyle = NOIR.ink;
  ctx.font = `900 34px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn13Lit > 0.4 ? 'CAR STOPPED — FLOOR 13' : 'BUILDING ELEVATOR LOG', 540, 1160);
});

// S02: 12-Floor Building Cutaway vs Phantom 13th Floor
registerEntity('buildingCutaway13', (ctx, o = {}, t = 0) => {
  const showPhantom = o.showPhantom ?? 0;
  noirBackdrop(ctx, t, showPhantom * 0.65);

  // Architectural facade of the 12-floor building (x: 110..620)
  const bX = 110, bW = 500, floorH = 74, top12Y = 445;
  brutalBox(ctx, bX, top12Y, bW, 12 * floorH, 10, NOIR.panel, { shadowX: 14, shadowY: 14, lw: INK_W, stroke: NOIR.ink });
  // Roof parapet cap above 12F
  brutalBox(ctx, bX - 16, top12Y - 26, bW + 32, 28, 6, NOIR.steelLight, { shadowX: 8, shadowY: 8, lw: 4, stroke: NOIR.ink });

  // Draw floors 12 down to 1
  for (let i = 0; i < 12; i++) {
    const fl = 12 - i;
    const fy = top12Y + i * floorH;
    ctx.fillStyle = fl === 12 ? '#2B364C' : '#1E2636';
    ctx.fillRect(bX + 6, fy + 4, bW - 12, floorH - 8);
    ctx.strokeStyle = NOIR.ink;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bX, fy); ctx.lineTo(bX + bW, fy); ctx.stroke();

    // Floor label + windows
    ctx.fillStyle = '#9EB0CC';
    ctx.font = `900 26px ${FONT.mono || 'FreeMono'}, monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${String(fl).padStart(2, '0')}F`, bX + 20, fy + floorH / 2);

    for (let w = 0; w < 4; w++) {
      const wx = bX + 115 + w * 90;
      const lit = (fl === 12 || ((fl * 7 + w * 3) % 5 === 0));
      ctx.fillStyle = lit ? '#FFD866' : '#121722';
      ctx.fillRect(wx, fy + 16, 56, 40);
      ctx.strokeRect(wx, fy + 16, 56, 40);
    }
  }

  // Phantom 13th floor hovering impossibly above the 12F roof!
  if (showPhantom > 0.05) {
    const flicker = 0.72 + 0.28 * Math.sin(t * 19);
    const pY = top12Y - 126;
    ctx.save();
    ctx.globalAlpha = showPhantom * flicker;
    ctx.strokeStyle = NOIR.red;
    ctx.lineWidth = 6;
    ctx.setLineDash([18, 12]);
    ctx.fillStyle = 'rgba(255,59,78,0.18)';
    ctx.fillRect(bX, pY, bW, 88);
    ctx.strokeRect(bX, pY, bW, 88);
    ctx.setLineDash([]);
    ctx.fillStyle = NOIR.red;
    ctx.font = `900 40px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('13F ???  NO FLOOR', bX + bW / 2, pY + 46);
    ctx.restore();
  }

  // Right-side bold comparison callout badges
  brutalBox(ctx, 650, 470, 340, 220, 18, NOIR.yellow, { shadowX: 10, shadowY: 10, lw: INK_W });
  ctx.fillStyle = NOIR.ink;
  ctx.textAlign = 'center';
  ctx.font = `900 32px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.fillText('BUILDING', 820, 525);
  ctx.font = `900 78px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.fillText('12', 820, 600);
  ctx.font = `900 28px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.fillText('FLOORS TOTAL', 820, 656);

  if (showPhantom > 0.2) {
    ctx.save();
    ctx.globalAlpha = clamp((showPhantom - 0.2) * 1.4, 0, 1);
    brutalBox(ctx, 650, 740, 340, 220, 18, NOIR.red, { shadowX: 10, shadowY: 10, lw: INK_W });
    ctx.fillStyle = NOIR.cream;
    ctx.textAlign = 'center';
    ctx.font = `900 30px ${FONT.mono || 'FreeMono'}, monospace`;
    ctx.fillText('ELEVATOR', 820, 795);
    ctx.font = `900 78px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.fillText('13', 820, 870);
    ctx.font = `900 28px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.fillText('STOPS AT 2:13', 820, 926);
    ctx.restore();
  }
});

// S03: Inside Elevator Cab Waiting at 2:12 -> 2:13
registerEntity('elevatorWaitCab', (ctx, o = {}, t = 0) => {
  const waitProg = o.waitProg ?? 0;
  noirBackdrop(ctx, t, waitProg * 0.35);

  // Elevator cab walls & flickering overhead fluorescent light
  brutalBox(ctx, 85, 290, 910, 1080, 16, NOIR.panel, { shadowX: 0, shadowY: 0, lw: INK_W });
  const flick = 0.78 + 0.22 * Math.sin(t * 23);
  brutalBox(ctx, 210, 315, 660, 42, 8, `rgba(25,211,218,${flick})`, { shadowX: 0, shadowY: 0, lw: 4 });
  // Vertical brushed steel seams
  ctx.strokeStyle = NOIR.ink;
  ctx.lineWidth = 4;
  for (const sx of [290, 540, 790]) {
    ctx.beginPath(); ctx.moveTo(sx, 360); ctx.lineTo(sx, 1290); ctx.stroke();
  }
  // Brass handrail
  brutalBox(ctx, 110, 960, 860, 34, 8, NOIR.steelLight, { shadowX: 0, shadowY: 6, lw: 4 });

  // Protagonist waiting nervously inside cab
  drawCharacter(ctx, {
    who: 'male', x: 370, y: 1295, h: 560, view: 'side', dir: 1,
    pose: waitProg > 0.65 ? 'panic' : 'thinking', mood: waitProg > 0.65 ? 'shock' : 'worried', t,
  });

  // Wall panel clock + wait indicator on right wall
  brutalBox(ctx, 595, 455, 340, 290, 18, NOIR.steel, { shadowX: 10, shadowY: 10, lw: INK_W });
  brutalBox(ctx, 625, 485, 280, 110, 10, NOIR.ink, { shadowX: 0, shadowY: 0, lw: 3 });
  const sec = Math.min(59, 55 + Math.floor(waitProg * 5));
  ctx.fillStyle = NOIR.cyan;
  ctx.font = `900 54px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`02:12:${String(sec).padStart(2, '0')}`, 765, 542);

  brutalBox(ctx, 635, 625, 260, 86, 12, NOIR.yellow, { shadowX: 6, shadowY: 6, lw: 4 });
  ctx.fillStyle = NOIR.ink;
  ctx.font = `900 30px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.fillText('WAITING INSIDE', 765, 670);
});

// S04: Ascent 12->13 & Heavy Steel Doors Sliding Open
registerEntity('elevatorDoorsReveal', (ctx, o = {}, t = 0) => {
  const climb = o.climb ?? 0;
  const openAmt = o.openAmt ?? 0;
  noirBackdrop(ctx, t, 0.55);

  // Background hallway void visible as doors part
  brutalBox(ctx, 110, 360, 860, 980, 10, '#09151B', { shadowX: 0, shadowY: 0, lw: INK_W });
  if (openAmt > 0.05) {
    const glow = ctx.createRadialGradient(540, 780, 20, 540, 780, 480);
    glow.addColorStop(0, `rgba(25,211,218,${0.48 * openAmt})`);
    glow.addColorStop(1, 'rgba(25,211,218,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(110, 360, 860, 980);
    // Faint dark silhouette of corridor walls & distant corkboard beyond doors
    ctx.fillStyle = '#11222C';
    ctx.beginPath();
    ctx.moveTo(110, 360); ctx.lineTo(440, 620); ctx.lineTo(440, 980); ctx.lineTo(110, 1340); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(970, 360); ctx.lineTo(640, 620); ctx.lineTo(640, 980); ctx.lineTo(970, 1340); ctx.closePath(); ctx.fill();
    brutalBox(ctx, 470, 690, 140, 105, 6, NOIR.cork, { shadowX: 0, shadowY: 0, lw: 3 });
  }

  // Sliding heavy steel elevator doors
  const slidePx = ez.out3(openAmt) * 395;
  ctx.save();
  ctx.beginPath();
  ctx.rect(110, 360, 860, 980);
  ctx.clip();
  brutalBox(ctx, 110 - slidePx, 360, 428, 980, 0, NOIR.steel, { shadowX: 0, shadowY: 0, lw: INK_W });
  brutalBox(ctx, 542 + slidePx, 360, 428, 980, 0, NOIR.steel, { shadowX: 0, shadowY: 0, lw: INK_W });
  // Vertical brushed panel lines on doors
  ctx.strokeStyle = NOIR.steelLight;
  ctx.lineWidth = 4;
  ctx.strokeRect(145 - slidePx, 410, 355, 880);
  ctx.strokeRect(580 + slidePx, 410, 355, 880);
  ctx.restore();

  // Top Header Floor Indicator climbing 12 -> 13!
  brutalBox(ctx, 180, 290, 720, 130, 16, NOIR.ink, { shadowX: 10, shadowY: 10, lw: INK_W, stroke: NOIR.steelLight });
  const floorNum = climb < 0.7 ? '12' : '13';
  const arrowY = 355 - (Math.sin(t * 16) * 8 * (1 - openAmt));
  ctx.fillStyle = NOIR.red;
  ctx.font = `900 58px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲', 255, arrowY);
  ctx.fillStyle = floorNum === '13' ? NOIR.red : NOIR.yellow;
  ctx.font = `900 64px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.fillText(`02:13 · ${floorNum}F`, 575, 358);
});

// S05: 13th-Floor Hallway with 12 Apartments & Bulletin Board at Vanishing Point
registerEntity('hallway13Corridor', (ctx, o = {}, t = 0) => {
  const push = o.push ?? 0;
  noirBackdrop(ctx, t, 0.25);

  const vpX = 540, vpY = 740;
  const backW = lerp(240, 380, push), backH = lerp(250, 400, push);
  const bx = vpX - backW / 2, by = vpY - backH / 2;

  // Perspective Ceiling, Floor, Left & Right Walls
  ctx.fillStyle = '#0D131D';
  ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(1080, 240); ctx.lineTo(bx + backW, by); ctx.lineTo(bx, by); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#18202D';
  ctx.beginPath(); ctx.moveTo(0, 1450); ctx.lineTo(1080, 1450); ctx.lineTo(bx + backW, by + backH); ctx.lineTo(bx, by + backH); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1D283A';
  ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(bx, by); ctx.lineTo(bx, by + backH); ctx.lineTo(0, 1450); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1080, 240); ctx.lineTo(bx + backW, by); ctx.lineTo(bx + backW, by + backH); ctx.lineTo(1080, 1450); ctx.closePath(); ctx.fill();

  // Perspective wall seams
  ctx.strokeStyle = NOIR.ink;
  ctx.lineWidth = 5;
  for (const [cx, cy, tx, ty] of [[0, 240, bx, by], [1080, 240, bx + backW, by], [0, 1450, bx, by + backH], [1080, 1450, bx + backW, by + backH]]) {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
  }

  // Flickering overhead cyan ceiling fluorescent fixtures
  for (let i = 0; i < 4; i++) {
    const depth = (i + 0.3) / 4.3;
    const fy = lerp(280, by - 8, depth);
    const fw = lerp(320, 70, depth);
    const flk = i === 2 ? (0.4 + 0.6 * Math.abs(Math.sin(t * 21))) : 0.9;
    ctx.fillStyle = `rgba(25,211,218,${flk})`;
    ctx.fillRect(vpX - fw / 2, fy, fw, lerp(24, 8, depth));
    ctx.strokeRect(vpX - fw / 2, fy, fw, lerp(24, 8, depth));
  }

  // 6 Apartment Doors on Left (1301..1306) & 6 on Right (1307..1312)
  for (let i = 0; i < 6; i++) {
    const d0 = i / 6.2, d1 = (i + 0.72) / 6.2;
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? lerp(70, bx, d0) : lerp(1010, bx + backW, d0);
      const x1 = side < 0 ? lerp(70, bx, d1) : lerp(1010, bx + backW, d1);
      const yTop0 = lerp(420, by + 20, d0), yBot0 = lerp(1310, by + backH, d0);
      const yTop1 = lerp(420, by + 20, d1), yBot1 = lerp(1310, by + backH, d1);
      ctx.fillStyle = '#2B364B';
      ctx.beginPath();
      ctx.moveTo(x0, yTop0); ctx.lineTo(x1, yTop1); ctx.lineTo(x1, yBot1); ctx.lineTo(x0, yBot0);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = NOIR.ink; ctx.stroke();

      // Door number plaque on first 4 pairs
      if (i < 4) {
        const num = side < 0 ? `130${i * 2 + 1}` : `130${i * 2 + 2}`;
        ctx.fillStyle = NOIR.yellow;
        ctx.font = `900 ${Math.round(lerp(28, 12, d0))}px ${FONT.mono || 'FreeMono'}, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(num, (x0 + x1) / 2, (yTop0 + yBot0) * 0.44);
      }
    }
  }

  // Back wall + Cork Bulletin Board at vanishing point
  brutalBox(ctx, bx, by, backW, backH, 4, '#222C3E', { shadowX: 0, shadowY: 0, lw: 4 });
  const boardW = backW * 0.68, boardH = backH * 0.52;
  const brdX = vpX - boardW / 2, brdY = vpY - boardH / 2 - 12;
  brutalBox(ctx, brdX, brdY, boardW, boardH, 8, NOIR.cork, { shadowX: 8, shadowY: 8, lw: 4 });
  // Little Missing Person poster pinned on board
  brutalBox(ctx, vpX - boardW * 0.18, brdY + boardH * 0.14, boardW * 0.36, boardH * 0.72, 4, NOIR.cream, { shadowX: 4, shadowY: 4, lw: 3 });
  ctx.fillStyle = NOIR.red;
  ctx.fillRect(vpX - boardW * 0.13, brdY + boardH * 0.20, boardW * 0.26, boardH * 0.12);
});

// S06: Missing Person Poster with Protagonist's Picture & Tomorrow's Date
registerEntity('missingPosterReveal', (ctx, o = {}, t = 0) => {
  const showPic = o.showPic ?? 0;
  const showDate = o.showDate ?? 0;
  noirBackdrop(ctx, t, showDate * 0.85);

  // Full cork bulletin board background
  brutalBox(ctx, 75, 290, 930, 1060, 20, NOIR.cork, { shadowX: 16, shadowY: 16, lw: INK_W, stroke: NOIR.ink });
  brutalBox(ctx, 100, 315, 880, 1010, 12, NOIR.corkDark, { shadowX: 0, shadowY: 0, lw: 4, stroke: NOIR.ink });

  // Secondary faded tacked flyers on edges for texture
  brutalBox(ctx, 125, 365, 190, 240, 6, '#D6C8A9', { shadowX: 6, shadowY: 6, lw: 3, stroke: NOIR.ink });
  brutalBox(ctx, 765, 920, 190, 250, 6, '#C4B79B', { shadowX: 6, shadowY: 6, lw: 3, stroke: NOIR.ink });

  // Main MISSING PERSON Poster
  brutalBox(ctx, 185, 330, 710, 965, 12, NOIR.cream, { shadowX: 14, shadowY: 14, lw: INK_W, stroke: NOIR.ink });

  // Red Thumbtack at top center
  ctx.beginPath(); ctx.arc(540, 362, 22, 0, Math.PI * 2);
  ctx.fillStyle = NOIR.red; ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = NOIR.ink; ctx.stroke();

  // Header bar: MISSING PERSON
  brutalBox(ctx, 225, 398, 630, 104, 10, NOIR.red, { shadowX: 6, shadowY: 6, lw: 4, stroke: NOIR.ink });
  ctx.fillStyle = NOIR.cream;
  ctx.font = `900 58px ${FONT.display || 'Archivo'}, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MISSING PERSON', 540, 452);

  // Framed photo area (x: 315..765, y: 530..920)
  brutalBox(ctx, 315, 530, 450, 390, 10, '#DDE4EE', { shadowX: 0, shadowY: 0, lw: 4.5, stroke: NOIR.ink });
  ctx.save();
  ctx.beginPath();
  ctx.rect(320, 535, 440, 380);
  ctx.clip();
  ctx.fillStyle = '#B8C6DB';
  ctx.fillRect(320, 535, 440, 380);
  if (showPic > 0.05) {
    ctx.globalAlpha = clamp(showPic * 1.4, 0, 1);
    drawCharacter(ctx, {
      who: 'male', x: 540, y: 1385, h: 800, view: 'front',
      pose: 'idle', mood: 'worried', t, shadow: false,
    });
  } else {
    ctx.fillStyle = '#8B9BB2';
    ctx.font = `900 96px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 540, 725);
  }
  ctx.restore();

  // Bottom Date Stamp: LAST SEEN -> TOMORROW'S DATE
  ctx.fillStyle = NOIR.ink;
  ctx.font = `900 32px ${FONT.mono || 'FreeMono'}, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('LAST SEEN:', 540, 968);

  if (showDate > 0.05) {
    const scalePop = lerp(1.35, 1.0, ez.back(clamp(showDate * 1.3, 0, 1)));
    ctx.save();
    ctx.translate(540, 1110);
    ctx.rotate(-0.04);
    ctx.scale(scalePop, scalePop);
    brutalBox(ctx, -260, -90, 520, 180, 14, NOIR.yellow, { shadowX: 10, shadowY: 10, lw: INK_W, stroke: NOIR.red });
    ctx.fillStyle = NOIR.red;
    ctx.font = `900 56px ${FONT.display || 'Archivo'}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DEC 17 · 02:13', 0, -18);
    ctx.fillStyle = NOIR.ink;
    ctx.font = `900 28px ${FONT.mono || 'FreeMono'}, monospace`;
    ctx.fillText("TOMORROW'S DATE", 0, 44);
    ctx.restore();
  }
});

bootEngine(() => {
  const s02 = 5.66;
  const s03 = 9.28;
  const s04 = 12.13;
  const s05 = 16.27;
  const s06 = 19.65;

  const tTwo13 = Wd('thirteen', 0) || 1.73;
  const tThirteenth = Wd('thirteenth', 0) || 4.66;
  const tProblem = Wd('problem', 1) || 6.54;
  const tTwelve = Wd('twelve', 2) || 8.30;
  const tAscent = Wd('moving', 4) || 13.9;
  const tDoors = Wd('doors', 5) || 15.35;
  const tPic = Wd('picture', 8) || 22.65;
  const tDate = Wd('tomorrow', 9) || 23.54;

  return {
    palette: 'midnightArcade',
    cues: [
      { t: tTwo13, type: 'click', gain: 0.45 },
      { t: tThirteenth, type: 'bell', gain: 0.55 },
      { t: s02, type: 'whoosh', gain: 0.45 },
      { t: tTwelve, type: 'thump', gain: 0.50 },
      { t: s03, type: 'whoosh', gain: 0.40 },
      { t: s04, type: 'riser', gain: 0.55 },
      { t: tDoors, type: 'shutter', gain: 0.65 },
      { t: s05, type: 'whoosh', gain: 0.45 },
      { t: s06, type: 'whoosh', gain: 0.45 },
      { t: tPic, type: 'shutter', gain: 0.60 },
      { t: tDate, type: 'stamp', gain: 0.70 },
    ],
    qualityCues: [
      { id: 'panel_213', at: tTwo13, by: tTwo13 + 0.6, bounds: [200, 360, 680, 210] },
      { id: 'floor_13_btn', at: tThirteenth, by: tThirteenth + 0.65, bounds: [560, 920, 240, 180] },
      { id: 'phantom_13f', at: tProblem, by: tProblem + 0.8, bounds: [110, 319, 500, 88] },
      { id: 'doors_open', at: tDoors, by: tDoors + 0.7, bounds: [110, 360, 860, 980] },
      { id: 'poster_face', at: tPic, by: tPic + 0.6, bounds: [315, 530, 450, 390] },
      { id: 'tomorrow_date', at: tDate, by: tDate + 0.65, bounds: [280, 1020, 520, 180] },
    ],
    shots: [
      {
        id: 'S01', at: 0,
        cam: {
          x: 540, y: 860, zoom: 1.03,
          from: { zoom: 1.03, y: 880 }, to: { zoom: 1.15, y: 840 },
          punches: [
            { at: tTwo13, zoom: 0.08, dur: 0.30 },
            { at: tThirteenth, zoom: 0.12, dur: 0.35 },
          ],
          shakes: [{ at: tThirteenth, trauma: 0.48, dur: 0.38, freq: 22 }],
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'elevatorPanelHook', {
            clockLock: seg(t, tTwo13 - 0.15, tTwo13 + 0.15),
            btn13Lit: seg(t, tThirteenth - 0.15, tThirteenth + 0.20),
          }, t));
        },
      },
      {
        id: 'S02', at: s02, trans: 'wipeDown', transDur: 0.25,
        cam: {
          x: 540, y: 890, zoom: 1.0,
          from: { zoom: 1.0, y: 920 }, to: { zoom: 1.08, y: 820 },
          punches: [{ at: tTwelve - s02, zoom: 0.10, dur: 0.32 }],
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'buildingCutaway13', {
            showPhantom: seg(t, tProblem - 0.1, tTwelve + 0.35),
          }, t));
        },
      },
      {
        id: 'S03', at: s03, trans: 'slide', transDur: 0.24,
        cam: {
          x: 540, y: 880, zoom: 1.04,
          from: { zoom: 1.04, x: 525 }, to: { zoom: 1.12, x: 555 },
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'elevatorWaitCab', {
            waitProg: seg(lt, 0, dur),
          }, t));
        },
      },
      {
        id: 'S04', at: s04, trans: 'flash', transDur: 0.20,
        cam: {
          x: 540, y: 850, zoom: 1.02,
          from: { zoom: 1.02 }, to: { zoom: 1.14 },
          shakes: [{ at: tAscent - s04 - 0.2, trauma: 0.45, dur: 1.6, freq: 20 }],
          punches: [{ at: tDoors - s04, zoom: 0.13, dur: 0.35 }],
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'elevatorDoorsReveal', {
            climb: seg(t, tAscent - 0.2, tAscent + 1.0),
            openAmt: seg(t, tDoors - 0.1, tDoors + 0.75),
          }, t));
        },
      },
      {
        id: 'S05', at: s05, trans: 'zoomIn', transDur: 0.24,
        cam: {
          x: 540, y: 840, zoom: 1.0,
          from: { zoom: 1.0 }, to: { zoom: 1.24 },
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'hallway13Corridor', {
            push: seg(lt, 0, dur),
          }, t));
        },
      },
      {
        id: 'S06', at: s06, trans: 'shutterWipe', transDur: 0.22,
        cam: {
          x: 540, y: 810, zoom: 1.0,
          from: { zoom: 1.0 }, to: { zoom: 1.10 },
          punches: [
            { at: tPic - s06, zoom: 0.10, dur: 0.30 },
            { at: tDate - s06, zoom: 0.15, dur: 0.38 },
          ],
          shakes: [{ at: tDate - s06, trauma: 0.62, dur: 0.45, freq: 24 }],
        },
        draw(ctx, lt, dur, t, cam) {
          withCamera(ctx, cam, 1, () => drawEntity(ctx, 'missingPosterReveal', {
            showPic: seg(t, tPic - 0.35, tPic + 0.15),
            showDate: seg(t, tDate - 0.15, tDate + 0.30),
          }, t));
        },
      },
    ],
  };
});
