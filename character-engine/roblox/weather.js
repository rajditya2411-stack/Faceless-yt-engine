// Shared 2D atmospheric weather & glass composite stack for Roblox reels.
// Promoted from the-dry-footprint-p1-codex/weather.js for clean reuse across episodes.
import { project } from './runtime.js';

const seeded = i => {
  const k = Math.sin(i * 82.721) * 43851;
  return k - Math.floor(k);
};

function radialGlow(c, x, y, r, hue = '255,152,47', alpha = 0.49) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${hue},${alpha})`);
  g.addColorStop(0.35, `rgba(${hue},${alpha * 0.43})`);
  g.addColorStop(1, `rgba(${hue},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** Distance-scaled additive bloom over active practical light world coordinates. */
export function drawLampBloom(c, points, { hue = '255,152,47', alpha = 0.49, maxRadius = 455 } = {}) {
  c.save();
  c.globalCompositeOperation = 'screen';
  for (const p of points) {
    const [x, y, z] = project(p);
    if (z > 0.4 && x > -90 && x < 810 && y > -100 && y < 1350) {
      radialGlow(c, x, y, Math.min(maxRadius, 737 / z), hue, alpha);
    }
  }
  c.restore();
}

/** Rippled frosted glass pane clipped strictly to [topLeft, bottomRight] with optional clearing. */
export function drawFrostedGlass(c, topLeft, bottomRight, frame, { clearProgress = 0, streaks = 480 } = {}) {
  const [x, y] = project(topLeft);
  const [r, b] = project(bottomRight);
  if (r <= x || b <= y) return;
  c.save();
  c.beginPath();
  c.rect(x, y, r - x, b - y);
  c.clip();
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = `rgba(112,145,164,${1 - 0.87 * clearProgress})`;
  c.fillRect(x, y, r - x, b - y);
  c.globalCompositeOperation = 'screen';
  radialGlow(c, x + 0.5 * (r - x), y + 0.41 * (b - y), r - x, '178,222,244', 0.175);
  for (let i = 0; i < streaks; i++) {
    const X = x + seeded(i) * (r - x);
    const Y = y + ((seeded(i + 7) + frame * 0.00048) % 1) * (b - y);
    c.fillStyle = `rgba(192,228,245,${0.13 * seeded(i + 13)})`;
    c.fillRect(X, Y, 1 + seeded(i + 19) * 4, 7 + seeded(i + 136) * 92);
  }
  c.restore();
}

/** Layered drifting radial steam or cold-breath wisps at world coordinates. */
export function drawSteam(c, points, frame, { puffs = 15, hue = '203,232,244', alpha = 0.089 } = {}) {
  c.save();
  c.globalCompositeOperation = 'screen';
  for (const p of points) {
    const [x, y, z] = project(p);
    if (z < 0.2 || x < 0 || x > 720 || y < 0 || y > 1370) continue;
    for (let i = 0; i < puffs; i++) {
      const q = (i / puffs + frame * 0.021) % 1;
      radialGlow(
        c,
        x + q * (26 * Math.sin(i + q * 5) + 43),
        y - q * 153,
        17 + q * 47,
        hue,
        alpha * (1 - q),
      );
    }
  }
  c.restore();
}

/** Gravity-arc radial water-droplet spray bursting on an impact frame. */
export function drawImpactSpray(c, worldPoint, frame, impactFrame, { duration = 15, count = 97 } = {}) {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > duration) return;
  const [x, y] = project(worldPoint);
  const q = dt / duration;
  c.save();
  for (let i = 0; i < count; i++) {
    c.fillStyle = `rgba(218,237,252,${0.87 * (1 - q)})`;
    c.beginPath();
    c.arc(
      x + (seeded(i) - 0.5) * q * 1196,
      y - q * seeded(i + 115) * 531 + 188 * q * q,
      1 + 3 * seeded(i + 89),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.restore();
}

/** Depth-varied parallax diagonal rain streaks across 720x1280 stage. */
export function drawParallaxRain(c, frame, amount = 0.8, { maxStreaks = 253 } = {}) {
  if (amount <= 0) return;
  c.save();
  const total = Math.round(amount * maxStreaks);
  for (let i = 0; i < total; i++) {
    const q = seeded(i + 11);
    const y = ((seeded(i) * 1440 + frame * (13 + q * 27)) % 1440) - 76;
    const x = ((seeded(i + 23) * 840 + y * 0.083) % 840) - 65;
    c.lineWidth = 0.62 + q * 1.03;
    c.strokeStyle = `rgba(164,205,245,${0.051 + 0.191 * seeded(i + 67)})`;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + q * 3, y + q * 37);
    c.stroke();
  }
  c.restore();
}

/** Smooth radial edge vignette for 2D composite passes (matches 720x1280 stage). */
export function drawVignette(c, strength = 0.42, { color = '4,8,14' } = {}) {
  if (strength <= 0) return;
  const w = c.canvas.width, h = c.canvas.height;
  const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.62);
  vg.addColorStop(0, `rgba(${color},0)`);
  vg.addColorStop(1, `rgba(${color},${Math.min(0.85, strength)})`);
  c.save();
  c.fillStyle = vg;
  c.fillRect(0, 0, w, h);
  c.restore();
}

/** Orchestrate full atmospheric weather stack in strict back-to-front order. */
export function applyWeather(c, frame, state = {}) {
  const { layer = 8, lamps = [], glass = null, clearProgress = 0, steam = [], breath = null, spray = null, impactFrame = 0, rain = 0, vignette = 0 } = state;
  if (layer >= 6 && lamps.length) drawLampBloom(c, lamps);
  if (layer < 7) return;
  if (glass) drawFrostedGlass(c, glass[0], glass[1], frame, { clearProgress });
  const wisps = breath ? [...steam, breath] : steam;
  if (wisps.length) drawSteam(c, wisps, frame);
  if (spray) drawImpactSpray(c, spray, frame, impactFrame);
  if (rain > 0) drawParallaxRain(c, frame, rain);
  if (vignette > 0) drawVignette(c, vignette);
}
