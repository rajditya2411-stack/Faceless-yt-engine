// =============================================================================
// RE01/Selwick — Screen-Space 2D Weather, Bloom, Steam & Legible Diegetic Ink
// Drawn strictly in back-to-front order inside play(..., { overlay }).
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

function drawSteam(ctx, worldOrigin, f, count = 14, spread = 24, rise = 135, alpha = 0.24) {
  const [bx, by, d] = project(worldOrigin);
  if (d <= 0.1) return;
  const scale = Math.max(0.45, Math.min(1.6, 2.2 / d));
  for (let i = 0; i < count; i++) {
    const phase = ((f * 0.022 + i / count) % 1);
    const drift = Math.sin(phase * 6.283 + i * 1.9) * spread * scale * (0.4 + phase * 0.8);
    const py = by - phase * rise * scale;
    const pr = (16 + phase * 42) * scale;
    const a = alpha * Math.sin(phase * Math.PI);
    const g = ctx.createRadialGradient(bx + drift, py, 0, bx + drift, py, pr);
    g.addColorStop(0, `rgba(238,244,250,${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(238,244,250,0)');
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

let warrantSprite = null;
function buildWarrantSprite() {
  const c = document.createElement('canvas');
  c.width = 520;
  c.height = 640;
  const ctx = c.getContext('2d');
  const cx = 260;
  const cy = 320;
  const w = 470;
  const h = 590;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.025);

  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);

  const pg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  pg.addColorStop(0, '#F5ECD4');
  pg.addColorStop(1, '#E2D2AC');
  ctx.fillStyle = pg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(54,38,24,0.65)';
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

  // Fully unobstructed KIRAN above the VOID stamp!
  ctx.fillStyle = '#120E0B';
  ctx.font = '900 76px Georgia, serif';
  ctx.fillText('KIRAN', 0, -4);

  ctx.fillStyle = '#3B2B1E';
  ctx.font = '700 23px Arial, sans-serif';
  ctx.fillText('PRINT SHOP — LAMP STAIR', 0, 34);

  ctx.strokeStyle = 'rgba(54,38,24,0.38)';
  ctx.lineWidth = 2;
  for (const ly of [68, 128, 188, 232]) {
    ctx.beginPath();
    ctx.moveTo(-180, ly);
    ctx.lineTo(180, ly);
    ctx.stroke();
  }
  ctx.fillStyle = '#4E3B2B';
  ctx.font = '600 19px Arial, sans-serif';
  ctx.fillText('DEPARTURE: MIDNIGHT DREDGE', 0, 218);

  // Bold Crimson Tilted "VOID" Stamp cleanly below KIRAN
  ctx.save();
  ctx.translate(6, 126);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#F2E7CC';
  ctx.fillRect(-150, -60, 300, 120);
  ctx.strokeStyle = '#B81C1C';
  ctx.lineWidth = 10;
  ctx.strokeRect(-146, -56, 292, 112);
  ctx.lineWidth = 3;
  ctx.strokeRect(-132, -42, 264, 84);
  ctx.fillStyle = '#B81C1C';
  ctx.font = '900 82px Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('VOID', 0, 4);
  ctx.restore();

  ctx.restore();
  return c;
}

function drawWarrantOverlay(ctx) {
  warrantSprite ??= buildWarrantSprite();
  ctx.drawImage(warrantSprite, 360 - 260, 545 - 320);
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
    for (const bp of s.bloomPoints) {
      drawBloom(ctx, bp.pos, bp.radius, bp.inner, bp.mid);
    }
  }

  if (s.steamPoints) {
    for (const sp of s.steamPoints) {
      drawSteam(ctx, sp.pos, f, sp.count ?? 14, sp.spread ?? 24, sp.rise ?? 135, sp.alpha ?? 0.26);
    }
  }

  if (s.rain > 0) {
    drawRain(ctx, f, Math.round(185 * s.rain), 0.16 * s.rain);
  }

  if (s.showWarrant) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    drawWarrantOverlay(ctx);
    ctx.restore();
  }

  const vg = ctx.createRadialGradient(360, 620, 260, 360, 640, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(6,10,16,0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 720, 1280);
}
