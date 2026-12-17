// Going home: he catches up with wherever the clock says his beat should be by now, and obeys the dial again.
import { DOUBT, SPEED } from './seven-kinds-of-warden.js';
import { face, turnBetween } from './turn-the-shorter-way.js';
import { onBeat } from './patrols-run-by-the-clock.js';
import { walkTo } from './walk-round-corners.js';
import { startLooking } from './doubt-sends-him-to-look.js';

export function goHome(w, dt, day) {
  const at = onBeat(w.beat, day.t);
  if (w.notice >= DOUBT + 0.2) startLooking(w);
  else if (w.rule.still) {
    face(w, at.dir, dt, 3);
    if (Math.abs(turnBetween(w.dir, at.dir)) < 0.1) w.mood = 'beat';
  } else if (walkTo(w, at.x, at.z, SPEED.home, dt, day)) w.mood = 'beat';
}

export function keepBeat(w, day) {
  const at = onBeat(w.beat, day.t);
  w.stride += Math.hypot(at.x - w.x, at.z - w.z);
  Object.assign(w, at);
  if (w.notice === 0) w.peak = 0;
}
