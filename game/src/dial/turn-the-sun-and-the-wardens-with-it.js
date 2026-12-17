// The stolen sundial. Wind it and the sun, the shade and every warden on his beat go with it. You do not.
import { refill } from './charge-returns-in-the-shade.js';

export const FLOW = 3; // minutes of the day that pass in a second by themselves
export const WIND = 24; // minutes of the day per second while winding

export function turnDial(day, dt, way) {
  day.winding = 0;
  if (way !== 0 && day.charge > 0) {
    const before = day.t;
    day.t = Math.max(day.level.from, day.t + Math.sign(way) * WIND * dt);
    const moved = Math.abs(day.t - before);
    day.charge = Math.max(0, day.charge - moved);
    day.tally.wound += moved;
    if (moved > 0) day.winding = Math.sign(way);
    return;
  }
  day.t += FLOW * dt;
  refill(day, dt);
}
