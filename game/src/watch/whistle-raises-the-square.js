// A whistle: every warden in earshot leaves his beat for the place you were last seen.
import { hear } from './ears-hear-footsteps.js';

const CARRIES = 8;

export function blowWhistle(by, watch, who) {
  const [x, z] = by.rule.device ? [who.x, who.z] : by.clue;
  for (const w of watch) if (w !== by && Math.hypot(w.x - by.x, w.z - by.z) < CARRIES) hear(w, x, z, 0.7);
}

export function soundReaches(watch, x, z, reach, weight) {
  for (const w of watch) if (!w.rule.device && Math.hypot(w.x - x, w.z - z) < reach * w.rule.ears) hear(w, x, z, weight);
}
