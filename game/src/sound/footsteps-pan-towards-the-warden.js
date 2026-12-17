// A warden's tread comes from his side of the square and grows as he nears, so you can place him with your eyes shut.
import { brush, tone } from './one-small-orchestra.js';

export function treadOf(w, who) {
  const d = Math.hypot(w.x - who.x, w.z - who.z), loud = Math.max(0, 1 - d / 10) ** 2 * (w.mood === 'chase' ? 0.5 : 0.28);
  if (loud < 0.01) return;
  const x = 10 + (w.x - who.x) * 1.6;
  if (w.kind === 'hound') return brush({ hz: 2600, q: 3, secs: 0.04, loud: loud * 0.7, x });
  tone({ hz: 118, to: 62, secs: 0.09, loud, wave: 'sine', x });
  brush({ hz: 900, q: 0.8, secs: 0.05, loud: loud * 0.5, x });
}

export const yourStep = (gait, x) => gait !== 'sneak' && brush({ hz: gait === 'run' ? 1900 : 1400, q: 0.9, secs: 0.05, loud: gait === 'run' ? 0.16 : 0.07, x });
