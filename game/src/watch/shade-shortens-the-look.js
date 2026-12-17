// How plainly a warden sees you. In the sun he sees the whole length of his cone; in the shade, two steps of it.
import { canSee } from './cone-cut-short-by-walls.js';
import { turnBetween } from './turn-the-shorter-way.js';

/** 0 not at all, up to about 1.5 at arm's length in the open. */
export function glimpse(w, who, day) {
  if (w.asleep) return 0;
  const dx = who.x - w.x, dz = who.z - w.z, d = Math.hypot(dx, dz);
  if (w.rule.device) return w.lit && Math.hypot(who.x - w.spot.x, who.z - w.spot.z) < w.rule.far ? 1.2 : 0;
  if (w.rule.blind) return d < w.rule.far && !who.still ? 1.1 : 0;
  if (d < 0.75 && canSee(day.eyes, w.x, w.z, who.x, who.z)) return 1.5;
  const far = who.shaded ? w.rule.near : w.rule.far;
  if (d > far || Math.abs(turnBetween(w.dir, Math.atan2(dz, dx))) > w.rule.half) return 0;
  if (!canSee(day.eyes, w.x, w.z, who.x, who.z)) return 0;
  return (1.5 - 0.95 * (d / far)) * (who.gait === 'sneak' ? 0.7 : 1);
}
