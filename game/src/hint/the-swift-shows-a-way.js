// Ask, and a swift flies the unseen way the solver proved for this day, pausing where you should pause. It costs the
// Quick seal. The same route drives the demonstration on the title page.
import { GAITS } from '../smuggler/walk-sneak-or-run.js';
import { WIND } from '../dial/turn-the-sun-and-the-wardens-with-it.js';

export const TICK = 0.5 / GAITS.walk.speed;

/** The written route as a list of { x, z, t, tick }. */
export const readRoute = (route) => route.split(' ').map((p) => {
  const [x, z, t, tick] = p.split(',').map(Number);
  return { x, z, t, tick };
});

/** Where the route is at a given tick, between its corners. */
export function alongRoute(way, tick) {
  let i = way.findIndex((p) => p.tick > tick);
  if (i < 0) return { ...way[way.length - 1], done: true };
  i = Math.max(1, i);
  const a = way[i - 1], b = way[i], k = (tick - a.tick) / (b.tick - a.tick);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, t: a.t + (b.t - a.t) * k, done: false };
}

/** Plays a day by the route: what the smuggler asks for at each moment to stay on it. */
export class FollowTheRoute {
  constructor(route) {
    this.way = readRoute(route);
    this.tick = 0;
  }

  ask(day, dt) {
    const want = alongRoute(this.way, this.tick), late = want.t - day.t;
    // keep the sun in step first: wait for it, or wind it
    const wind = Math.abs(late) > 0.9 ? Math.sign(late) : 0;
    const dx = want.x - day.who.x, dz = want.z - day.who.z, off = Math.hypot(dx, dz);
    if (off < 0.5 && Math.abs(late) < WIND * TICK * 2.2) this.tick += dt / TICK;
    const pull = Math.min(1, off / (GAITS.walk.speed * dt));
    return { mx: off > 0.02 ? (dx / off) * pull : 0, mz: off > 0.02 ? (dz / off) * pull : 0, wind, done: want.done };
  }
}
