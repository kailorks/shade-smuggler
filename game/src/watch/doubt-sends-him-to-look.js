// "Who's there?" He stops, turns to where he saw or heard something, then goes to see.
import { SPEED } from './seven-kinds-of-warden.js';
import { face } from './turn-the-shorter-way.js';
import { walkTo } from './walk-round-corners.js';
import { startSearching } from './search-then-give-up.js';

export function startLooking(w) {
  w.mood = 'curious';
  w.wait = 0.55;
  w.walk = [];
}

export function lookInto(w, dt, day) {
  if (w.wait > 0) {
    w.wait -= dt;
    if (w.clue) face(w, Math.atan2(w.clue[1] - w.z, w.clue[0] - w.x), dt, 6);
    return;
  }
  if (w.rule.still || !w.clue || walkTo(w, w.clue[0], w.clue[1], SPEED.curious, dt, day)) startSearching(w, 2.6);
}
