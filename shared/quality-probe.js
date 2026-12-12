// Temporary Canvas instrumentation for the gateway. The renderer's drawing state is restored.
export function captureQuality(op, canvas) {
  const ctx = canvas.getContext('2d');
  const shots = op.shots();
  let shapes, labels, bars, vectorOps, vectorBounds;
  const methods = ['roundRect', 'fillText', 'fillRect', 'strokeRect', 'rect', 'arc', 'ellipse', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo'];
  const originals = Object.fromEntries(methods.map(name => [name, ctx[name]]));
  const previous = Object.fromEntries(methods.map(name => [name, Object.getOwnPropertyDescriptor(ctx, name)]));
  const trackPoints = pts => {
    if (ctx.globalAlpha < .4) return;
    const m = ctx.getTransform();
    const xs = [], ys = [];
    for (const [u, v] of pts) {
      if (!Number.isFinite(u) || !Number.isFinite(v)) continue;
      xs.push(m.a * u + m.c * v + m.e);
      ys.push(m.b * u + m.d * v + m.f);
    }
    if (!xs.length) return;
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const w = maxX - minX, h = maxY - minY;
    if ((w >= 1040 && h >= 1880) || maxY < 260 || minY > 1560) return;
    vectorOps++;
    if (!vectorBounds) vectorBounds = [minX, minY, maxX, maxY];
    else {
      vectorBounds[0] = Math.min(vectorBounds[0], minX);
      vectorBounds[1] = Math.min(vectorBounds[1], minY);
      vectorBounds[2] = Math.max(vectorBounds[2], maxX);
      vectorBounds[3] = Math.max(vectorBounds[3], maxY);
    }
  };
  ctx.roundRect = function (x, y, w, h, ...rest) {
    if (shapes.length < 256 && w >= 80 && h >= 65 && ctx.globalAlpha >= .65) {
      const m = ctx.getTransform();
      const points = [[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([u,v]) => [m.a*u+m.c*v+m.e,m.b*u+m.d*v+m.f]);
      const xs = points.map(p=>p[0]), ys = points.map(p=>p[1]);
      const left = Math.min(...xs), top = Math.min(...ys);
      shapes.push([left, top, Math.max(...xs)-left, Math.max(...ys)-top].map(Math.round));
    }
    return originals.roundRect.call(this, x,y,w,h,...rest);
  };
  ctx.fillText = function (text, x, y, ...rest) {
    if (labels.length < 180 && ctx.globalAlpha >= .65) {
      const m = ctx.getTransform();
      const size = Number(/([\d.]+)px/.exec(ctx.font)?.[1] ?? 0) * Math.hypot(m.c, m.d);
      const metrics = ctx.measureText(text);
      const widthScale = Number.isFinite(rest[0]) && metrics.width > rest[0] ? rest[0] / metrics.width : 1;
      const axisAligned = m.b === 0 && m.c === 0 && m.a > 0 && m.d > 0;
      const bounds = axisAligned ? [
        m.a*(x-metrics.actualBoundingBoxLeft*widthScale)+m.e,
        m.d*(y-metrics.actualBoundingBoxAscent)+m.f,
        m.a*(x+metrics.actualBoundingBoxRight*widthScale)+m.e,
        m.d*(y+metrics.actualBoundingBoxDescent)+m.f,
      ].map(Math.round) : null;
      labels.push({text:String(text).slice(0,160), x:Math.round(m.a*x+m.c*y+m.e),
        y:Math.round(m.b*x+m.d*y+m.f), size:Math.round(size), bounds});
    }
    return originals.fillText.call(this,text,x,y,...rest);
  };
  ctx.fillRect = function (x, y, w, h) {
    const m = ctx.getTransform();
    const width = Math.abs(m.a*w), height = Math.abs(m.d*h), top = m.b*x+m.d*y+m.f;
    if (bars.length < 64 && m.b === 0 && m.c === 0 && ctx.globalAlpha >= .65 &&
        width >= 180 && height >= 2 && height <= 12 && (top < 370 || top > 1510)) {
      bars.push([Math.round(m.a*x+m.e), Math.round(top), Math.round(width)]);
    }
    if (Math.abs(w) >= 6 && Math.abs(h) >= 6) trackPoints([[x, y], [x + w, y], [x, y + h], [x + w, y + h]]);
    return originals.fillRect.call(this,x,y,w,h);
  };
  ctx.strokeRect = function (x, y, w, h) {
    if (Math.abs(w) >= 6 && Math.abs(h) >= 6) trackPoints([[x, y], [x + w, y], [x, y + h], [x + w, y + h]]);
    return originals.strokeRect.call(this, x, y, w, h);
  };
  ctx.rect = function (x, y, w, h) {
    if (Math.abs(w) >= 6 && Math.abs(h) >= 6) trackPoints([[x, y], [x + w, y], [x, y + h], [x + w, y + h]]);
    return originals.rect.call(this, x, y, w, h);
  };
  ctx.arc = function (x, y, r, ...rest) {
    if (r >= 3) trackPoints([[x - r, y - r], [x + r, y + r]]);
    return originals.arc.call(this, x, y, r, ...rest);
  };
  ctx.ellipse = function (x, y, rx, ry, ...rest) {
    if (rx >= 3 || ry >= 3) trackPoints([[x - rx, y - ry], [x + rx, y + ry]]);
    return originals.ellipse.call(this, x, y, rx, ry, ...rest);
  };
  ctx.lineTo = function (x, y) {
    trackPoints([[x, y]]);
    return originals.lineTo.call(this, x, y);
  };
  ctx.bezierCurveTo = function (cp1x, cp1y, cp2x, cp2y, x, y) {
    trackPoints([[cp1x, cp1y], [cp2x, cp2y], [x, y]]);
    return originals.bezierCurveTo.call(this, cp1x, cp1y, cp2x, cp2y, x, y);
  };
  ctx.quadraticCurveTo = function (cpx, cpy, x, y) {
    trackPoints([[cpx, cpy], [x, y]]);
    return originals.quadraticCurveTo.call(this, cpx, cpy, x, y);
  };
  try {
    return {
      shots,
      cameras: op.gatewayCameras(),
      captions: op.captions(),
      frames: shots.map(shot => [.30,.55,.80].map(fraction => {
        const t = shot.at + (shot.end-shot.at)*fraction;
        shapes=[]; labels=[]; bars=[]; vectorOps=0; vectorBounds=null;
        op.draw(t);
        return {
          t:+t.toFixed(3), shapes, labels, bars, vector_ops: vectorOps,
          vector_bounds: vectorBounds ? [
            vectorBounds[0], vectorBounds[1],
            vectorBounds[2] - vectorBounds[0], vectorBounds[3] - vectorBounds[1],
          ].map(Math.round) : null,
        };
      })),
      // Stories may opt in to observable motion checks with time and a focal rectangle.
      cues: typeof op.qualityCues === 'function' ? op.qualityCues() : [],
    };
  } finally {
    for (const name of methods) {
      if (previous[name]) Object.defineProperty(ctx,name,previous[name]);
      else delete ctx[name];
    }
  }
}
