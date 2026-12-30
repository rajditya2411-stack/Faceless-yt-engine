import {edgeAnchor, routeConnector} from './evidence.js';
import {clipped, strokeProgress} from './evidence-ui.js';
import {line} from './illustration.js';

const unit = p => Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
const center = b => [b.x+b.w/2, b.y+b.h/2];

// Draw multiple links behind their nodes. Each link has its own cue progress.
export function routedEvidenceChain(ctx, nodes, links, theme, options = {}) {
  const byId = new Map(nodes.map(node => [node.id, node.bounds]));
  return links.map(link => {
    const from = byId.get(link.from), to = byId.get(link.to);
    if (!from || !to || from === to) return [];
    const path = routeConnector(edgeAnchor(from, center(to)), edgeAnchor(to, center(from)),
      [...nodes.map(node => ({...node.bounds, clearance: node.bounds === from || node.bounds === to ? 0 : options.clearance})),
        ...(options.obstacles || [])], options.clearance, options.bounds);
    strokeProgress(ctx, path, unit(link.progress ?? 1), theme);
    return path;
  });
}

function routePoint(path, progress) {
  const lengths = path.slice(1).map(([x,y], i) => Math.hypot(x-path[i][0], y-path[i][1]));
  let distance = lengths.reduce((total, length) => total+length, 0)*progress;
  for (const [i, length] of lengths.entries()) {
    if (length && distance <= length) {
      const [[x,y],[u,v]] = path.slice(i,i+2);
      return [x+(u-x)*distance/length,y+(v-y)*distance/length];
    }
    distance -= length;
  }
  return path.at(-1);
}

// Move one continuous artifact between two slot rectangles. Only intervening
// obstacles are supplied. Expand them and inset the stage for the moving card.
export function trackedArtifactTransfer(ctx, from, to, p, draw, {bounds, obstacles = [], clearance = 8} = {}) {
  const u = unit(p), w = from.w+(to.w-from.w)*u, h = from.h+(to.h-from.h)*u;
  const rx = Math.max(from.w,to.w)/2, ry = Math.max(from.h,to.h)/2;
  const stage = bounds && {x:bounds.x+rx,y:bounds.y+ry,w:bounds.w-2*rx,h:bounds.h-2*ry};
  const blocks = obstacles.map(b => ({x:b.x-rx-clearance,y:b.y-ry-clearance,
    w:b.w+2*(rx+clearance),h:b.h+2*(ry+clearance),clearance:0}));
  const path = routeConnector(center(from), center(to), blocks, 0, stage);
  if (!path.length) return {arrived:false, blocked:true, path};
  const [x,y] = routePoint(path,u);
  const live = {x:x-w/2,y:y-h/2,w,h};
  ctx.save();
  try { draw(ctx,live,u); } finally { ctx.restore(); }
  return {arrived:u === 1, blocked:false, path, bounds:live};
}

export function sharedAxisCut(ctx, b, p, drawFrom, drawTo, theme, {axis = 'x', direction = 1} = {}) {
  const u = unit(p);
  const vertical = axis === 'y', amount = Math.min(62,(vertical?b.h:b.w)*.12)*(direction<0?-1:1);
  clipped(ctx,b,()=>{
    const pass = (draw, weight, shift) => {
      if (!weight) return;
      ctx.save();
      try {
        ctx.globalAlpha *= weight;
        ctx.translate(vertical ? 0 : shift, vertical ? shift : 0);
        draw(ctx,b);
      } finally {ctx.restore();}
    };
    // A single readable composition at a time. Neu keeps its ink solid.
    const outgoing = u < .5, travel = 2*(outgoing?u:1-u);
    pass(outgoing?drawFrom:drawTo,theme.hard?1:1-.65*travel,
      (outgoing?-1:1)*travel*amount);
  });
}

export function evidenceShutter(ctx, b, p, drawFrom, drawTo, theme, {axis = 'x'} = {}) {
  const u = unit(p), vertical = axis === 'y';
  clipped(ctx,b,()=>{
    if (u < 1) {
      ctx.save();
      try { drawFrom(ctx,b); } finally {ctx.restore();}
    }
    if (!u) return;
    clipped(ctx,{...b,w:vertical?b.w:b.w*u,h:vertical?b.h*u:b.h},()=>drawTo(ctx,b));
    if (u === 1) return;
    const x=b.x+b.w*u, y=b.y+b.h*u;
    const edge=vertical?[[b.x,y],[b.x+b.w,y]]:[[x,b.y],[x,b.y+b.h]];
    if (theme.hard) line(ctx,edge,theme.shadow,theme.weight+8);
    line(ctx,edge,theme.accent,theme.hard?theme.weight:2);
  });
}
