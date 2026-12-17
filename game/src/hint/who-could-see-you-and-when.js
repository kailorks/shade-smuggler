// For every half-tile and every half-minute of a day: could anybody see or hear you there? Eyes and ears are kept a
// margin wide, so what this calls safe is safe.
import { castShade, shadeOf } from '../shade/every-solid-throws-shade.js';
import { inShade, shadeCover } from '../shade/shade-hides-you.js';
import { shadeLean } from '../shade/the-sun-crosses-the-day.js';
import { canSee, lookBlockers } from '../watch/cone-cut-short-by-walls.js';
import { turnBetween } from '../watch/turn-the-shorter-way.js';
import { onBeat } from '../watch/patrols-run-by-the-clock.js';
import { carriedParasol } from '../watch/assessor-carries-his-own-shade.js';
import { KINDS } from '../watch/seven-kinds-of-warden.js';
import { readSquare } from '../town/read-a-hand-laid-square.js';
import { footBlockers } from '../town/bodies-stop-at-walls.js';
import { GW, GD, cellSpot, walkGrid } from '../town/find-the-way-round.js';
import { FLOW } from '../dial/turn-the-sun-and-the-wardens-with-it.js';
import { GAITS } from '../smuggler/walk-sneak-or-run.js';

export const TICK = 0.5 / GAITS.walk.speed; // seconds to walk half a tile
export const CELLS = GW * GD;
export const STEP_T = FLOW * TICK; // minutes that pass in one tick

/** danger[m * CELLS + c] is 1 where somebody would see or hear the smuggler at that half-minute. */
export function mapDanger(level) {
  const square = readSquare(level.rows);
  const eyes = lookBlockers(square.solids), free = walkGrid(footBlockers(square.solids), 0.27);
  const span = Math.round((level.to - level.from) / STEP_T);
  const danger = new Uint8Array((span + 1) * CELLS);
  const shade = new Uint8Array(CELLS);
  let patches = null;
  const spots = Array.from({ length: CELLS }, (_, c) => cellSpot(c));
  const sunny = [], strollers = level.watch.filter((g) => KINDS[g.kind].shades);
  const bare = new Uint8Array(CELLS);
  for (let m = 0; m <= span; m++) {
    const t = level.from + m * STEP_T;
    if (m % 4 === 0) {
      patches = castShade(square.solids, t);
      for (let c = 0; c < CELLS; c++) bare[c] = free[c] && inShade(patches, ...spots[c], 0.04) && shadeCover(patches, ...spots[c], 0.3) > 0.8 ? 1 : 0;
    }
    shade.set(bare);
    for (const g of strollers) {
      // the round of shade beside an assessor counts too, a step in from its edge
      const at = onBeat(g.beat, t), patch = [shadeOf(carriedParasol(at), shadeLean(t))];
      for (let c = 0; c < CELLS; c++) if (free[c] && !shade[c] && inShade(patch, ...spots[c], 0.3)) shade[c] = 1;
    }
    if (m % 4 === 0) sunny.push(shade.slice());
    for (const g of level.watch) {
      const rule = KINDS[g.kind], at = onBeat(g.beat, t);
      if (rule.device) {
        if (inShade(patches, g.x, g.z)) continue;
        for (let c = 0; c < CELLS; c++) if (Math.hypot(spots[c][0] - at.x, spots[c][1] - at.z) < rule.far + 0.3) danger[m * CELLS + c] = 1;
        continue;
      }
      const asleep = rule.dozes && inShade(patches, at.x, at.z) && inShade(castShade(square.solids, t + 1), at.x, at.z);
      const ears = GAITS.walk.carries * rule.ears + 0.35, reach = Math.max(rule.far, ears) + 0.4;
      const x0 = Math.max(0, Math.floor((at.x - reach) * 2)), x1 = Math.min(GW - 1, Math.ceil((at.x + reach) * 2));
      const z0 = Math.max(0, Math.floor((at.z - reach) * 2)), z1 = Math.min(GD - 1, Math.ceil((at.z + reach) * 2));
      for (let j = z0; j <= z1; j++) {
        for (let i = x0; i <= x1; i++) {
          const c = j * GW + i, k = m * CELLS + c;
          if (!free[c] || danger[k]) continue;
          const dx = spots[c][0] - at.x, dz = spots[c][1] - at.z, d = Math.hypot(dx, dz);
          if (d < ears) {
            danger[k] = 1;
            continue;
          }
          if (rule.blind || asleep || d > (shade[c] ? rule.near : rule.far) + 0.35) continue;
          if (Math.abs(turnBetween(at.dir, Math.atan2(dz, dx))) > rule.half + 0.1 + 0.12 / d) continue;
          if (canSee(eyes, at.x, at.z, ...spots[c])) danger[k] = 1;
        }
      }
    }
  }
  return { square, free, danger, span, shadeMaps: sunny };
}
