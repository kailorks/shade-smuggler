// Finds the quickest way through a day that nobody sees: walking, waiting or winding the dial, over every place and
// minute. The level maker proves each day with it, and the swift asks it for a way from wherever you stand.
import { GW, cellAt, cellSpot, nearestFree } from '../town/find-the-way-round.js';
import { WIND } from '../dial/turn-the-sun-and-the-wardens-with-it.js';
import { FULL, REFILL } from '../dial/charge-returns-in-the-shade.js';
import { CELLS, STEP_T, TICK, mapDanger } from './who-could-see-you-and-when.js';

const WIND_T = Math.round((WIND * TICK) / STEP_T); // half-minutes wound in one tick

/** Searches from one spot and minute to a goal cell. Returns the ticks walked, or null. */
function leg(map, from, m0, charge0, goal, dial) {
  const { free, danger, span, shadeMaps } = map;
  const size = (span + 1) * CELLS;
  const prev = new Int32Array(size).fill(-1), left = new Float32Array(size).fill(-1);
  const start = m0 * CELLS + from;
  if (danger[start]) return null;
  let front = [start];
  prev[start] = start;
  left[start] = charge0;
  const steps = [0, 1, -1, GW, -GW];
  while (front.length) {
    const next = [];
    for (const s of front) {
      const c = s % CELLS, m = (s / CELLS) | 0;
      if (c === goal) {
        const way = [];
        let k = s;
        while (prev[k] !== k) {
          way.push(k);
          k = prev[k];
        }
        return { way: way.reverse(), end: s, charge: left[s] };
      }
      const x = c % GW;
      for (const wind of dial ? [0, 1, -1] : [0]) {
        const spend = wind ? WIND_T * STEP_T : 0;
        if (wind && left[s] < spend) continue;
        const m2 = m + (wind ? wind * WIND_T : 1);
        if (m2 < 0 || m2 > span) continue;
        if (wind) {
          let blocked = false;
          for (let q = 1; q < WIND_T && !blocked; q += 2) if (danger[(m + wind * q) * CELLS + c]) blocked = true;
          if (blocked) continue;
        }
        for (const d of steps) {
          const c2 = c + d;
          if (c2 < 0 || c2 >= CELLS || (d === 1 && x === GW - 1) || (d === -1 && x === 0) || !free[c2]) continue;
          const k = m2 * CELLS + c2;
          if (prev[k] >= 0 || danger[k]) continue;
          prev[k] = s;
          const gain = !wind && shadeMaps[m >> 2][c] ? REFILL * TICK * 0.85 : 0;
          left[k] = Math.min(FULL, left[s] - spend + gain);
          next.push(k);
        }
      }
    }
    front = next;
  }
  return null;
}

const orders = (n) => (n === 0 ? [[]] : n === 1 ? [[0]] : n === 2 ? [[0, 1], [1, 0]] : n === 3 ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] : null);

/** The quickest unseen way round found: { secs, wound, track: [[x, z, minute]...] } or null. */
export function solve(level, dial = true, map = mapDanger(level), from = {}) {
  const { square, free } = map;
  const goals = square.loot.filter((_, i) => !from.taken?.[i]).map((l) => nearestFree(free, cellAt(...l)));
  const out = nearestFree(free, cellAt(...square.exit)), start = nearestFree(free, cellAt(...(from.spot || square.entry)));
  const m0 = Math.round(((from.t ?? level.from) - level.from) / STEP_T);
  const n = goals.length;
  let list = orders(n);
  if (!list) {
    // more than three: go round them nearest first, from both ends
    const near = [];
    let at = cellSpot(start);
    const rest = goals.map((_, i) => i);
    while (rest.length) {
      rest.sort((a, b) => Math.hypot(cellSpot(goals[a])[0] - at[0], cellSpot(goals[a])[1] - at[1]) - Math.hypot(cellSpot(goals[b])[0] - at[0], cellSpot(goals[b])[1] - at[1]));
      near.push(rest.shift());
      at = cellSpot(goals[near[near.length - 1]]);
    }
    list = [near, [near[0], ...near.slice(1).reverse()]];
  }
  let best = null;
  for (const order of list) {
    let at = start, m = m0, charge = from.charge ?? FULL, way = [], ok = true;
    for (const g of [...order.map((i) => goals[i]), out]) {
      const r = leg(map, at, m, charge, g, dial);
      if (!r) {
        ok = false;
        break;
      }
      way = way.concat(r.way);
      at = r.end % CELLS;
      m = (r.end / CELLS) | 0;
      charge = r.charge;
    }
    if (ok && (!best || way.length < best.ticks)) {
      const track = [[...cellSpot(start), level.from + m0 * STEP_T], ...way.map((k) => [...cellSpot(k % CELLS), level.from + ((k / CELLS) | 0) * STEP_T])];
      let wound = 0;
      for (let i = 1; i < track.length; i++) if (Math.abs(track[i][2] - track[i - 1][2]) > 1) wound += Math.abs(track[i][2] - track[i - 1][2]);
      best = { ticks: way.length, secs: way.length * TICK, wound, track };
    }
  }
  return best;
}

/** Keeps only the corners of a walk, written as x,z,minute,tick. */
export const writeRoute = (track) => track.map((p, j) => [...p, j]).filter((p, j, a) => {
  const q = a[j - 1], n = a[j + 1];
  return !q || !n || n[0] - p[0] !== p[0] - q[0] || n[1] - p[1] !== p[1] - q[1] || Math.abs(n[2] - p[2] - (p[2] - q[2])) > 1e-6;
}).map((p) => p.join(',')).join(' ');
