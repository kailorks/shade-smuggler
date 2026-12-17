// Patrols run by the clock. A beat is a loop of legs, turns and pauses laid out in minutes of the day, so where a
// warden stands is a plain function of the hour: wind the sun back and he walks his beat backwards.

import { turnBetween } from './turn-the-shorter-way.js';
import { gazeAt } from './lookout-sweeps-from-his-box.js';

export const PACE = 0.46; // tiles per minute of the day, for a warden on his beat

/** Lays a beat out on the clock. `stops` are [x, z, pause?, lookTo?]; `home` beats walk back the way they came. */
export function layBeat(stops, { pace = PACE, home = false, offset = 0 } = {}) {
  const way = home ? [...stops, ...stops.slice(1, -1).reverse()] : stops;
  const n = way.length;
  const legs = [];
  let t = 0;
  const push = (leg, long) => {
    if (long <= 0) return;
    legs.push({ ...leg, t0: t, t1: t + long });
    t += long;
  };
  const headingFrom = (i) => {
    const a = way[i % n], b = way[(i + 1) % n];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  for (let i = 0; i < n; i++) {
    const a = way[i], b = way[(i + 1) % n];
    const came = headingFrom(i + n - 1), go = headingFrom(i);
    const turn = turnBetween(came, go);
    const pause = a[2] || 0;
    if (pause) push({ kind: 'look', x: a[0], z: a[1], dir: came, sweep: 0.75 }, pause);
    push({ kind: 'turn', x: a[0], z: a[1], dir: came, turn }, Math.abs(turn) * 1.5);
    push({ kind: 'walk', x: a[0], z: a[1], dx: b[0] - a[0], dz: b[1] - a[1], dir: go }, Math.hypot(b[0] - a[0], b[1] - a[1]) / pace);
  }
  return { legs, period: t, offset, way };
}

const ease = (k) => k * k * (3 - 2 * k);

/** Where the beat puts its walker at minute t. */
export function onBeat(beat, t) {
  let m = (t + beat.offset) % beat.period;
  if (m < 0) m += beat.period;
  if (beat.still) return gazeAt(beat, m / beat.period);
  let lo = 0, hi = beat.legs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (beat.legs[mid].t1 <= m) lo = mid + 1;
    else hi = mid;
  }
  const leg = beat.legs[lo];
  const k = (m - leg.t0) / (leg.t1 - leg.t0);
  if (leg.kind === 'walk') return { x: leg.x + leg.dx * k, z: leg.z + leg.dz * k, dir: leg.dir, walking: true };
  if (leg.kind === 'turn') return { x: leg.x, z: leg.z, dir: leg.dir + leg.turn * ease(k), walking: false };
  return { x: leg.x, z: leg.z, dir: leg.dir + Math.sin(k * Math.PI * 2) * leg.sweep, walking: false };
}
