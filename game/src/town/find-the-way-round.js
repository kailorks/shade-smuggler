// A half-tile walking grid over a square and the shortest walk across it.
import { pushOut } from './bodies-stop-at-walls.js';
import { DEEP, WIDE } from './read-a-hand-laid-square.js';

export const FINE = 2; // walking grid cells per tile
export const GW = WIDE * FINE;
export const GD = DEEP * FINE;

/** Which half-tile cells a body of radius r can stand on. */
export function walkGrid(blockers, r = 0.26) {
  const free = new Uint8Array(GW * GD);
  for (let j = 0; j < GD; j++) {
    for (let i = 0; i < GW; i++) {
      const x = (i + 0.5) / FINE, z = (j + 0.5) / FINE;
      const [px, pz] = pushOut(blockers, x, z, r);
      free[j * GW + i] = Math.hypot(px - x, pz - z) < 0.06 ? 1 : 0;
    }
  }
  return free;
}

export const cellAt = (x, z) => Math.min(GD - 1, Math.max(0, Math.floor(z * FINE))) * GW + Math.min(GW - 1, Math.max(0, Math.floor(x * FINE)));
export const cellSpot = (c) => [((c % GW) + 0.5) / FINE, (Math.floor(c / GW) + 0.5) / FINE];

/** Shortest walk between two spots, as a list of spots. Empty when there is none. */
export function findWalk(free, ax, az, bx, bz) {
  const goal = nearestFree(free, cellAt(bx, bz)), start = nearestFree(free, cellAt(ax, az));
  const from = new Int32Array(GW * GD).fill(-1);
  const queue = [goal];
  from[goal] = goal;
  for (let h = 0; h < queue.length && from[start] < 0; h++) {
    const c = queue[h], x = c % GW, y = (c / GW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GD) continue;
      const n = ny * GW + nx;
      if (!free[n] || from[n] >= 0) continue;
      if (dx && dy && (!free[y * GW + nx] || !free[ny * GW + x])) continue;
      from[n] = c;
      queue.push(n);
    }
  }
  if (from[start] < 0) return [];
  const out = [];
  for (let c = start; c !== goal; c = from[c]) out.push(cellSpot(from[c]));
  return out;
}

export function nearestFree(free, c) {
  if (free[c]) return c;
  const x = c % GW, y = (c / GW) | 0;
  let best = c, far = 1e9;
  for (let j = Math.max(0, y - 4); j < Math.min(GD, y + 5); j++) {
    for (let i = Math.max(0, x - 4); i < Math.min(GW, x + 5); i++) {
      const d = (i - x) ** 2 + (j - y) ** 2;
      if (free[j * GW + i] && d < far) {
        far = d;
        best = j * GW + i;
      }
    }
  }
  return best;
}
