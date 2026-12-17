// How dangerous is a square to somebody who ignores the watch?
import { cellAt } from '../game/src/town/find-the-way-round.js';
import { CELLS, STEP_T } from '../game/src/hint/who-could-see-you-and-when.js';
import { solve } from '../game/src/hint/search-for-an-unseen-way.js';

/** Would someone who ignores the wardens and walks the shortest way be seen? Counts ticks in danger. */
export function carelessRisk(level, map) {
  const blind = { ...map, danger: new Uint8Array(map.danger.length) };
  const r = solve(level, false, blind);
  if (!r) return 0;
  let n = 0;
  r.track.forEach(([x, z, t]) => {
    if (map.danger[Math.round((t - level.from) / STEP_T) * CELLS + cellAt(x, z)]) n++;
  });
  return n;
}
