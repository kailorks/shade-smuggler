// A sound reached a warden: a footfall, a coin, a whistle. Loud enough, and he comes to look.
import { DOUBT } from './seven-kinds-of-warden.js';
import { startLooking } from './doubt-sends-him-to-look.js';

export function hear(w, x, z, weight) {
  if (w.rule.device || w.mood === 'chase') return false;
  w.notice = Math.max(w.notice, Math.min(0.75, w.notice + weight * (w.asleep ? 0.6 : 1)));
  if (w.notice < DOUBT) return false;
  w.clue = [x, z];
  if (w.mood !== 'curious') startLooking(w);
  w.walk = [];
  return true;
}
