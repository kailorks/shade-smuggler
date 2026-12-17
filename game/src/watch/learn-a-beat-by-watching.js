// Patience pays: watch a warden for a while and you learn his beat. A learned beat is drawn on the ground with his
// ghost half an hour ahead, and it stays in your book.
import { canSee } from './cone-cut-short-by-walls.js';

export const AHEAD = 30; // minutes ahead the ghost walks
const SECS = 5;

export function learnBeats(day, dt) {
  const who = day.who;
  for (const w of day.wardens) {
    if (w.learned >= 1 || w.mood !== 'beat') continue;
    if (Math.hypot(w.x - who.x, w.z - who.z) > 11 || !canSee(day.eyes, who.x, who.z, w.x, w.z)) continue;
    w.learned = Math.min(1, w.learned + (dt / SECS) * (who.still && who.shaded ? 2 : 1));
    if (w.learned >= 1) day.say('learned', w.x, w.z, { who: w });
  }
}
