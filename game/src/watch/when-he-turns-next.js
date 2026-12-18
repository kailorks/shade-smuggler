// Patience is planning: how long until a warden turns, stops or moves on, read straight off his beat.
import { FLOW } from '../dial/turn-the-sun-and-the-wardens-with-it.js';

/** Seconds until the beat next changes what he is doing, and what that will be. */
export function nextOnBeat(beat, t) {
  let m = (t + beat.offset) % beat.period;
  if (m < 0) m += beat.period;
  if (beat.still) {
    const half = beat.period / 2;
    return { secs: (half - (m % half)) / FLOW, doing: 'sweeps', next: 'looks back' };
  }
  const i = beat.legs.findIndex((l) => l.t1 > m), leg = beat.legs[i];
  let ahead = leg.t1 - m, j = (i + 1) % beat.legs.length;
  // a walk that turns by a hair is still the same walk
  while (beat.legs[j].kind === 'turn' && Math.abs(beat.legs[j].turn) < 0.2) {
    ahead += beat.legs[j].t1 - beat.legs[j].t0;
    j = (j + 1) % beat.legs.length;
  }
  const doing = { walk: 'walks', turn: 'turns', look: 'looks round' }[leg.kind];
  const next = { walk: 'walks on', turn: 'turns', look: 'stops to look' }[beat.legs[j].kind];
  return { secs: ahead / FLOW, doing, next };
}
