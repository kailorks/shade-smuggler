// The sun mirror: it swings a pool of light round the square by the clock. It has no light to throw when the shade
// of something falls on the mirror itself.
import { inShade } from '../shade/shade-hides-you.js';
import { onBeat } from './patrols-run-by-the-clock.js';

export function swingMirror(w, day) {
  const at = onBeat(w.beat, day.t);
  w.spot = { x: at.x, z: at.z };
  w.dir = Math.atan2(at.z - w.z, at.x - w.x);
  w.lit = !inShade(day.shade, w.x, w.z);
}

export function mirrorCatchesYou(w, day) {
  if (w.notice < 1) return;
  day.alarm(w);
  w.notice = 0.3;
}
