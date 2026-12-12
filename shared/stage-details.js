// Static drafting furniture, seeded map foliage, color/bezier utilities, and continuous ambient depth.

export function hexToRgb(hex) {
  const s = String(hex || '#000000').replace('#', '').trim();
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function lerpColor(hexA, hexB, t) {
  const u = t < 0 ? 0 : t > 1 ? 1 : Number.isNaN(t) ? 0 : t;
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * u);
  const g = Math.round(g1 + (g2 - g1) * u);
  const b = Math.round(b1 + (b2 - b1) * u);
  return `rgb(${r}, ${g}, ${b})`;
}

export function rgba(hex, alpha = 1) {
  const [r, g, b] = hexToRgb(hex);
  const a = alpha < 0 ? 0 : alpha > 1 ? 1 : alpha;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function cubicPoint(p0, p1, p2, p3, t) {
  const a = 1 - t;
  const a2 = a * a;
  const t2 = t * t;
  return [
    a2 * a * p0[0] + 3 * a2 * t * p1[0] + 3 * a * t2 * p2[0] + t2 * t * p3[0],
    a2 * a * p0[1] + 3 * a2 * t * p1[1] + 3 * a * t2 * p2[1] + t2 * t * p3[1],
  ];
}

/**
 * Deterministic continuous ambient background motion (Reel 1 & Reel 3 style).
 * Never uses Math.random(); output at any timestamp `t` is 100% deterministic.
 */
export function drawAmbientDepth(ctx, t = 0, opts = {}) {
  if (opts.ambient === false) return;
  const W = opts.width || 1080;
  const H = opts.height || 1920;
  const dark = !!opts.dark;
  const accent = opts.accent || (dark ? '#2DD4A1' : '#B86B52');
  const secondary = opts.secondary || (dark ? '#38BDF8' : '#8AA08B');
  const time = Number.isFinite(t) ? t : 0;

  ctx.save();

  if (dark) {
    // 1. Slow-drifting radial glow spheres / halos (Reel 1 & Reel 3 depth)
    const orbs = [
      { bx: W * 0.28, by: H * 0.34, r: 340, dx: 46, dy: 34, sx: 0.31, sy: 0.23, col: accent, a: 0.14 },
      { bx: W * 0.74, by: H * 0.62, r: 380, dx: 52, dy: 40, sx: 0.24, sy: 0.29, col: secondary, a: 0.11 },
      { bx: W * 0.50, by: H * 0.22, r: 260, dx: 34, dy: 24, sx: 0.19, sy: 0.27, col: accent, a: 0.08 },
    ];
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      const ox = o.bx + Math.sin(time * o.sx + i * 2.1) * o.dx;
      const oy = o.by + Math.cos(time * o.sy + i * 1.4) * o.dy;
      const g = ctx.createRadialGradient(ox, oy, 10, ox, oy, o.r);
      g.addColorStop(0, rgba(o.col, o.a));
      g.addColorStop(0.55, rgba(o.col, o.a * 0.35));
      g.addColorStop(1, rgba(o.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle concentric orbital ring around primary sphere
      if (i < 2) {
        ctx.strokeStyle = rgba(o.col, 0.10);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ox, oy, o.r * (0.58 + 0.03 * Math.sin(time * 0.7 + i)), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 2. Deterministic drifting dust motes
    const moteCount = opts.motes ?? 24;
    for (let i = 0; i < moteCount; i++) {
      const h1 = ((Math.sin(i * 12.9898 + 1.7) * 43758.5453) % 1 + 1) % 1;
      const h2 = ((Math.sin(i * 78.233 + 4.3) * 24634.6345) % 1 + 1) % 1;
      const speed = 12 + h1 * 20;
      const mx = (h1 * W + Math.sin(time * 0.55 + i) * 24 + W) % W;
      const my = ((h2 * H - time * speed) % H + H) % H;
      const mr = 1.6 + (i % 3) * 1.1;
      ctx.fillStyle = rgba(i % 4 === 0 ? secondary : accent, 0.24 + (i % 3) * 0.09);
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Light Editorial Mode: gentle breathing diagonal light sweep + subtle drifting geometric marks
    const sweepOffset = Math.sin(time * 0.35) * 90;
    const sweep = ctx.createLinearGradient(sweepOffset, 180, W + sweepOffset, H - 180);
    sweep.addColorStop(0, rgba(accent, 0.055));
    sweep.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
    sweep.addColorStop(1, rgba(secondary, 0.045));
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, W, H);

    // Subtle breathing radial accent wash behind upper/mid focal zone
    const gx = W * 0.78 + Math.sin(time * 0.28) * 32;
    const gy = H * 0.30 + Math.cos(time * 0.22) * 24;
    const rad = ctx.createRadialGradient(gx, gy, 20, gx, gy, 420);
    rad.addColorStop(0, rgba(accent, 0.08));
    rad.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Subtle floating geometric registration particles (very low alpha so text stays pristine)
    const count = opts.motes ?? 14;
    for (let i = 0; i < count; i++) {
      const h1 = ((Math.sin(i * 19.13 + 0.9) * 31415.926) % 1 + 1) % 1;
      const h2 = ((Math.sin(i * 53.71 + 2.4) * 19283.746) % 1 + 1) % 1;
      const px = (h1 * W + Math.sin(time * 0.4 + i * 1.3) * 16 + W) % W;
      const py = ((h2 * H - time * (8 + h1 * 10)) % H + H) % H;
      ctx.strokeStyle = rgba(i % 2 === 0 ? accent : secondary, 0.18);
      ctx.lineWidth = 1.5;
      if (i % 3 === 0) {
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(px - 4, py); ctx.lineTo(px + 4, py);
        ctx.moveTo(px, py - 4); ctx.lineTo(px, py + 4);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

export function technicalStage(c, opts = {}, dark = false) {
  if(opts.details===false)return;
  c.save();
  const ink=dark?'rgba(240,236,220,.12)':'rgba(35,37,40,.09)';
  const light=c.createLinearGradient(0,200,1080,1700);
  light.addColorStop(0,dark?'rgba(255,255,255,.04)':'rgba(255,255,255,.16)');
  light.addColorStop(1,dark?'rgba(0,0,0,.18)':'rgba(35,37,40,.045)');
  c.fillStyle=light;c.fillRect(0,0,1080,1920);
  c.fillStyle=dark?'rgba(240,236,220,.035)':'rgba(35,37,40,.03)';
  for(let i=0;i<8;i++)c.fillRect(i*150,1200-(i%3)*100,112,500+(i%3)*100);
  c.strokeStyle=ink;c.lineWidth=1;c.beginPath();
  for(let x=64;x<1040;x+=136)for(let y=432;y<1640;y+=136){c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);}
  for(const [x,y,dx,dy] of [[48,390,1,1],[1032,390,-1,1],[48,1640,1,-1],[1032,1640,-1,-1]]){c.moveTo(x,y+dy*26);c.lineTo(x,y);c.lineTo(x+dx*26,y);}
  c.stroke();c.restore();
}

// parks: [{x,y,w,h,color,seed}], roads: [{pts:[[x,y],...],w,col}].
// Absolute-time dash phase and per-park seeded layout keep random-access capture stable.
export function mapDetails(c,opts={},t=0,style='minimalism') {
  c.save();
  for(const [index,p] of (opts.parks||[]).entries()) {
    const {x,y,w,h}=p;if(!(w>0&&h>0))continue;
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=p.color||'#C6D1B6';c.fillRect(x,y,w,h);
    let seed=(p.seed??index+1)>>>0;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<Math.min(160,Math.ceil(w*h/1800));i++){
      const xx=x+random()*w,yy=y+random()*h,r=3+random()*7;
      c.beginPath();c.arc(xx,yy,r,0,Math.PI*2);c.fillStyle=i%2?'#8EA07E':'#ACBA96';c.fill();
    }c.restore();
  }
  const defaults=opts.mode==='cityGrid'?[{pts:[[0,470],[1080,470]],w:54},{pts:[[0,860],[1080,860]],w:62},{pts:[[0,1260],[1080,1260]],w:54},{pts:[[325,0],[325,1920]],w:54},{pts:[[685,0],[685,1920]],w:60}]:[];
  for(const road of opts.roads||defaults) {
    if(!road.pts || road.pts.length<2)continue;
    const path=()=>{c.beginPath();road.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));};
    c.lineJoin='round';c.lineCap='round';c.setLineDash([]);path();c.lineWidth=(road.w??40)+4;c.strokeStyle='#A8A69D';c.stroke();
    path();c.lineWidth=road.w??40;c.strokeStyle=road.col||'#FAF8F2';c.stroke();
    path();c.lineWidth=1;c.strokeStyle='#A8A69D';c.setLineDash([14,12]);c.stroke();c.setLineDash([]);
  }
  c.restore();
}
