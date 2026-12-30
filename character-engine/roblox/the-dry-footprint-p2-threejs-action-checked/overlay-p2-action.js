// =============================================================================
// RE01/Selwick — Screen-Space Weather, Bloom, Steam, Cached Warrant & Ferry Ticket
// Pre-rasterized sprites guarantee bit-exact seek determinism!
// =============================================================================
import { project } from '../runtime.js';

function drawBloom(ctx, worldPos, radiusPx, rgbaInner, rgbaMid) {
  const [x, y, d] = project(worldPos);
  if (d <= 0.1 || x < -radiusPx || x > 720 + radiusPx || y < -radiusPx || y > 1280 + radiusPx) return;
  const r = Math.min(440, radiusPx / Math.max(0.7, d * 0.45));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaInner);
  g.addColorStop(0.38, rgbaMid);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSteam(ctx, worldOrigin, f, count = 16, spread = 30, rise = 165, alpha = 0.36) {
  const [bx, by, d] = project(worldOrigin);
  if (d <= 0.1) return;
  const scale = Math.max(0.50, Math.min(1.80, 2.2 / d));
  const puffAlpha = alpha / Math.max(1.7, Math.sqrt(count) * 0.62);
  for (let i = 0; i < count; i++) {
    const phase = ((f * 0.022 + i / count) % 1);
    const curl = Math.sin(phase * 5.2 + i * 2.1) * spread * scale * (0.45 + phase * 1.15);
    const drift = curl + phase * 24 * scale * (i % 2 === 0 ? 1 : -0.45);
    const py = by - (10 + phase * rise) * scale;
    const pr = (18 + phase * 50) * scale;
    const a = puffAlpha * Math.sin(phase * Math.PI);
    const g = ctx.createRadialGradient(bx + drift, py, 0, bx + drift, py, pr);
    g.addColorStop(0, `rgba(240,246,254,${a.toFixed(3)})`);
    g.addColorStop(0.55, `rgba(218,232,248,${(a * 0.45).toFixed(3)})`);
    g.addColorStop(1, 'rgba(218,232,248,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx + drift, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRain(ctx, f, count = 190, opacity = 0.17, slant = -16) {
  ctx.save();
  ctx.strokeStyle = `rgba(204,226,252,${opacity})`;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const seed = i * 91.7;
    const spd = 28 + (i % 7) * 6;
    const x = ((seed * 17.3 + f * slant * 0.45) % 820 + 820) % 820 - 50;
    const y = ((seed * 43.1 + f * spd) % 1420) - 70;
    const len = 18 + (i % 5) * 9;
    ctx.moveTo(x, y);
    ctx.lineTo(x + slant * 0.35, y + len);
  }
  ctx.stroke();
  ctx.restore();
}

let warrantBase = null;
let voidStampSprite = null;
let ferryTicketSprite = null;

function buildWarrantBase() {
  const c = document.createElement('canvas');
  c.width = 520;
  c.height = 640;
  const ctx = c.getContext('2d');
  const w = 470;
  const h = 590;
  ctx.save();
  ctx.translate(260, 320);
  ctx.rotate(-0.025);
  ctx.fillStyle = 'rgba(0,0,0,0.40)';
  ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
  const pg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  pg.addColorStop(0, '#F5ECD4');
  pg.addColorStop(1, '#E0CEAA');
  ctx.fillStyle = pg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(54,38,24,0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2 + 26, -h / 2 + 26, w - 52, h - 52);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2B1F16';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('SELWICK HARBOR AUTHORITY', 0, -214);
  ctx.font = '800 30px Georgia, serif';
  ctx.fillText('DREDGE-BOAT DEBT', 0, -172);
  ctx.fillText('WARRANT', 0, -136);
  ctx.strokeStyle = '#3B2B1E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-175, -110);
  ctx.lineTo(175, -110);
  ctx.stroke();
  ctx.fillStyle = '#534132';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('BEARER / MARKED APPRENTICE', 0, -76);
  ctx.fillStyle = '#120E0B';
  ctx.font = '900 78px Georgia, serif';
  ctx.fillText('KIRAN', 0, -4);
  ctx.fillStyle = '#3B2B1E';
  ctx.font = '700 23px Arial, sans-serif';
  ctx.fillText('PRINT SHOP — LAMP STAIR', 0, 38);
  ctx.strokeStyle = 'rgba(54,38,24,0.38)';
  ctx.lineWidth = 2;
  for (const ly of [72, 130, 188, 232]) {
    ctx.beginPath();
    ctx.moveTo(-180, ly);
    ctx.lineTo(180, ly);
    ctx.stroke();
  }
  ctx.fillStyle = '#4E3B2B';
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('DEPARTURE: MIDNIGHT DREDGE', 0, 218);
  ctx.restore();
  return c;
}

function buildVoidStamp() {
  const c = document.createElement('canvas');
  c.width = 340;
  c.height = 170;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(170, 85);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#F2E7CC';
  ctx.fillRect(-150, -58, 300, 116);
  ctx.strokeStyle = '#B81C1C';
  ctx.lineWidth = 10;
  ctx.strokeRect(-146, -54, 292, 108);
  ctx.lineWidth = 3;
  ctx.strokeRect(-132, -40, 264, 80);
  ctx.fillStyle = '#B81C1C';
  ctx.font = '900 82px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VOID', 0, 3);
  ctx.restore();
  return c;
}

// Pre-rasterized unmistakable DAWN FERRY PASS ticket sprite (phone-legible!)
function buildFerryTicket() {
  const c = document.createElement('canvas');
  c.width = 560;
  c.height = 290;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(280, 145);
  ctx.rotate(-0.04);

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.fillRect(-248, -110, 504, 230);

  // Aged ticket paper with notch cut-ins on left/right edges
  const pg = ctx.createLinearGradient(-250, -116, 250, 116);
  pg.addColorStop(0, '#FAF4E4');
  pg.addColorStop(1, '#E6D8BC');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(-250, -116);
  ctx.lineTo(250, -116);
  ctx.lineTo(250, -24);
  ctx.arc(250, 0, 24, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(250, 116);
  ctx.lineTo(-250, 116);
  ctx.lineTo(-250, 24);
  ctx.arc(-250, 0, 24, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3B2D20';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Left tear-stub dashed perforation line
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#8B7963';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-142, -104);
  ctx.lineTo(-142, 104);
  ctx.stroke();
  ctx.setLineDash([]);

  // Stub vertical label
  ctx.save();
  ctx.translate(-194, 0);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#534132';
  ctx.font = '800 20px Arial, sans-serif';
  ctx.fillText('NO. 0417', 0, -6);
  ctx.font = '700 16px Arial, sans-serif';
  ctx.fillText('STUB', 0, 18);
  ctx.restore();

  // Main ticket text
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4A3A2C';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('SELWICK HARBOR LINE', -120, -68);
  ctx.fillStyle = '#14100C';
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText('DAWN FERRY', -120, -20);
  ctx.fillStyle = '#3B2D20';
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('SLIP END PIER  →  MAINLAND', -120, 22);
  ctx.font = '600 18px Arial, sans-serif';
  ctx.fillStyle = '#5A4634';
  ctx.fillText('ONE PASSAGE  •  05:15 DEPARTURE', -120, 62);

  // Crimson stamped harbor seal positioned cleanly inside right edge (zero text overlap!)
  ctx.save();
  ctx.translate(186, 46);
  ctx.rotate(0.14);
  ctx.strokeStyle = '#B8211E';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#B8211E';
  ctx.font = '900 18px Arial, sans-serif';
  ctx.fillText('PAID', 0, 0);
  ctx.restore();

  ctx.restore();
  return c;
}

function drawWarrantBeat(ctx, f, warrantMode) {
  warrantBase ??= buildWarrantBase();
  voidStampSprite ??= buildVoidStamp();

  let sc = 0.98;
  let dy = 0;
  let shakeX = 0;
  let shakeY = 0;
  if (warrantMode === 'base') {
    const u = Math.max(0, Math.min(1, (f - 602) / 93));
    sc = 0.96 + 0.06 * u;
  } else if (warrantMode === 'kiran') {
    const u = Math.max(0, Math.min(1, (f - 696) / 38));
    sc = 1.02 + 0.05 * u;
    dy = 12 * u;
  } else if (warrantMode === 'void') {
    sc = 1.07;
    dy = -4;
    if (f >= 735 && f <= 742) {
      const k = 1 - (f - 735) / 7;
      shakeX = Math.sin(f * 3.1) * 6 * k;
      shakeY = Math.cos(f * 2.7) * 5 * k;
    }
  }

  const bw = 520 * sc;
  const bh = 640 * sc;
  const x = 360 - bw / 2 + shakeX;
  const y = 525 - bh / 2 + dy + shakeY;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.drawImage(warrantBase, x, y, bw, bh);

  if (warrantMode === 'kiran' || warrantMode === 'void') {
    const p = warrantMode === 'void' ? 1 : Math.min(1, Math.max(0, (f - 696) / 10));
    ctx.save();
    ctx.translate(360 + shakeX, 525 + dy + shakeY);
    ctx.rotate(-0.025);
    ctx.fillStyle = `rgba(226, 138, 22, ${(0.30 * p).toFixed(3)})`;
    ctx.fillRect(-146 * sc, -62 * sc, 292 * sc * p, 68 * sc);
    ctx.fillStyle = '#B86A0E';
    ctx.fillRect(-146 * sc, 4 * sc, 292 * sc * p, 12 * sc);
    ctx.restore();
  }

  if (warrantMode === 'void') {
    const sProg = Math.min(1, Math.max(0, (f - 735) / 6));
    const stampScale = sProg < 1 ? (1.42 - 0.42 * sProg * sProg) : 1.0;
    const sw = 340 * sc * stampScale;
    const sh = 170 * sc * stampScale;
    const sx = 360 + shakeX + (6 * sc) - sw / 2;
    const sy = 525 + dy + shakeY + (122 * sc) - sh / 2;
    ctx.globalAlpha = Math.min(1, 0.55 + 0.45 * sProg);
    ctx.drawImage(voidStampSprite, sx, sy, sw, sh);
  }
  ctx.restore();
}

function drawFerryTicketOverlay(ctx, f) {
  ferryTicketSprite ??= buildFerryTicket();
  const u = Math.max(0, Math.min(1, (f - 1343) / 22));
  const sc = 1.02 + 0.08 * u;
  const w = 560 * sc;
  const h = 290 * sc;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = Math.min(1, (f - 1343) / 3 + 0.3);
  ctx.drawImage(ferryTicketSprite, 360 - w / 2, 520 - h / 2, w, h);
  ctx.restore();
}

export function renderOverlay(ctx, f, state) {
  const s = state?.quality;
  if (!s) return;

  if (s.door2Pos) {
    const [dx, dy, d] = project(s.door2Pos);
    if (d > 0.2 && dx > 40 && dx < 680 && dy > 60 && dy < 1100) {
      ctx.save();
      ctx.fillStyle = '#2A1D12';
      ctx.font = '900 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2', dx, dy);
      ctx.restore();
    }
  }

  if (s.bloomPoints) {
    for (const bp of s.bloomPoints) drawBloom(ctx, bp.pos, bp.radius, bp.inner, bp.mid);
  }

  if (s.steamPoints) {
    for (const sp of s.steamPoints) {
      drawSteam(ctx, sp.pos, f, sp.count ?? 16, sp.spread ?? 28, sp.rise ?? 155, sp.alpha ?? 0.34);
    }
  }

  if (s.rain > 0) drawRain(ctx, f, Math.round(185 * s.rain), 0.16 * s.rain);

  if (s.warrantMode) drawWarrantBeat(ctx, f, s.warrantMode);
  if (s.showFerryTicket) drawFerryTicketOverlay(ctx, f);

  const vg = ctx.createRadialGradient(360, 620, 260, 360, 640, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(6,10,16,0.32)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 720, 1280);
}
