// Off his beat a warden finds his own way round stalls and hedges.
import { findWalk } from '../town/find-the-way-round.js';
import { pushOut } from '../town/bodies-stop-at-walls.js';
import { canSee } from './cone-cut-short-by-walls.js';
import { face } from './turn-the-shorter-way.js';

/** Walks towards a spot for one tick. True once he is there. */
export function walkTo(w, x, z, speed, dt, day) {
  const d = Math.hypot(x - w.x, z - w.z);
  if (d < 0.3) return true;
  let aim = [x, z];
  if (d > 1.2 || !canSee(day.walls, w.x, w.z, x, z)) {
    w.replan = (w.replan || 0) - dt;
    if (!w.walk.length || w.replan <= 0) {
      w.walk = findWalk(day.free, w.x, w.z, x, z);
      w.replan = 0.5;
    }
    while (w.walk.length && Math.hypot(w.walk[0][0] - w.x, w.walk[0][1] - w.z) < 0.28) w.walk.shift();
    if (w.walk.length) aim = w.walk[0];
  }
  const a = Math.atan2(aim[1] - w.z, aim[0] - w.x);
  face(w, a, dt, 9);
  const step = Math.min(speed * dt, d);
  [w.x, w.z] = pushOut(day.feet, w.x + Math.cos(a) * step, w.z + Math.sin(a) * step, 0.24);
  w.walking = true;
  w.stride += step;
  return false;
}
