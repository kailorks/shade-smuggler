// The smuggler's feet. Running is fast and loud, walking is heard up close, sneaking is never heard.
import { pushOut } from '../town/bodies-stop-at-walls.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';

export const GAITS = {
  sneak: { speed: 1.7, carries: 0, weight: 0 },
  walk: { speed: 3, carries: 1.5, weight: 0.36 },
  run: { speed: 4.6, carries: 4.2, weight: 0.5 },
};

const within = (v, most) => Math.min(most - 0.25, Math.max(0.25, v));

export function moveSmuggler(day, dt, ask) {
  const w = day.who;
  const pull = Math.hypot(ask.mx || 0, ask.mz || 0);
  w.still = pull < 0.05;
  w.gait = w.still ? 'still' : ask.sneak ? 'sneak' : ask.run ? 'run' : 'walk';
  w.speed = 0;
  if (w.still) return;
  const { speed, carries, weight } = GAITS[w.gait];
  const x = w.x, z = w.z, go = (speed * dt) / Math.max(1, pull);
  [w.x, w.z] = pushOut(day.feet, x + ask.mx * go, z + ask.mz * go, 0.25);
  w.x = within(w.x, WIDE);
  w.z = within(w.z, DEEP);
  const moved = Math.hypot(w.x - x, w.z - z);
  w.speed = moved / dt;
  w.dir = Math.atan2(ask.mz, ask.mx);
  w.stride += moved;
  if (w.stride < 1) return;
  w.stride -= 1;
  if (carries) day.noise(w.x, w.z, carries, weight, 'step');
}
