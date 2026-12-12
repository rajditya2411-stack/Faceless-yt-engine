// Small deterministic Canvas primitives used by both illustration engines.
export const INK = '#343033';
export const finite = (n, fallback = 0) => Number.isFinite(n) ? n : fallback;
export function polygon(c, points, fill, stroke = INK, width = 2) {
  c.beginPath(); points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.closePath(); c.lineJoin = 'round';
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke && width) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export function line(c, points, color = INK, width = 2) {
  c.beginPath(); points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
export function box(c,x,y,w,h,color,r=0,stroke=INK,lw=2) {
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color; c.fill();
  if(stroke && lw) { c.strokeStyle=stroke;c.lineWidth=lw;c.stroke(); }
}
export function oval(c,x,y,rx,ry,color,stroke=null,lw=2) {
  c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);
  c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
export function shade(hex, amount = -20) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  return '#' + [1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+amount)).toString(16).padStart(2,'0')).join('');
}
