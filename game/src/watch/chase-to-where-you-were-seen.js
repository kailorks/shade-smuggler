// A chase runs to where you were last seen, not to where you are. Break his line and he runs to an empty corner.
import { SPEED } from './seven-kinds-of-warden.js';
import { face } from './turn-the-shorter-way.js';
import { walkTo } from './walk-round-corners.js';
import { startSearching } from './search-then-give-up.js';

const LOST_AFTER = 1.4;

export function startChasing(w) {
  w.mood = 'chase';
  w.walk = [];
  w.lost = 0;
}

export function chase(w, dt, day) {
  w.lost = w.seen > 0 ? 0 : w.lost + dt;
  if (w.rule.still) face(w, Math.atan2(w.clue[1] - w.z, w.clue[0] - w.x), dt, 7);
  else walkTo(w, w.clue[0], w.clue[1], SPEED.chase * (w.rule.blind ? 1.06 : 1), dt, day);
  const there = w.rule.still || Math.hypot(w.clue[0] - w.x, w.clue[1] - w.z) < 0.5;
  if (w.lost > LOST_AFTER && there) {
    w.notice = 0.8;
    startSearching(w, 4.2);
  }
}
