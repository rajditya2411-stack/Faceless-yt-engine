import {project, sub} from './runtime.js';

// Conservative line of sight against authored world-space axis-aligned boxes.
// Return a screen anchor only when the point itself is visible.
export function visibleAnchor(eye, target, blockers) {
  const [x,y,d] = project(target);
  if (d <= .05 || x < 0 || x >= 720 || y < 0 || y >= 1280) return null;
  const delta = sub(target,eye);
  for (const {lo,hi} of blockers) {
    let enter = 0, exit = 1-1e-6;
    for (let i=0;i<3;i++) {
      if (Math.abs(delta[i]) < 1e-9) {
        if (eye[i] < lo[i] || eye[i] > hi[i]) { exit = -1; break; }
      } else {
        const a = (lo[i]-eye[i])/delta[i], b = (hi[i]-eye[i])/delta[i];
        enter = Math.max(enter,Math.min(a,b));
        exit = Math.min(exit,Math.max(a,b));
      }
    }
    if (enter <= exit) return null;
  }
  return [x,y];
}
