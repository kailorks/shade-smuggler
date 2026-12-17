// One short phrase for each thing that can happen in a day.
import { brush, tone } from './one-small-orchestra.js';

const run = (notes, step, more) => notes.forEach((hz, i) => tone({ hz, at: i * step, secs: 0.28, loud: 0.17, ...more }));

export const PHRASES = {
  doubt: (e) => run([392, 466], 0.1, { wave: 'square', loud: 0.07, x: e.x }),
  alarm: (e) => [0, 0.17, 0.34].forEach((at) => tone({ hz: 2300, to: 2650, secs: 0.15, loud: 0.15, wave: 'square', at, x: e.x })),
  nearmiss: () => run([659, 880, 1109], 0.07),
  learned: () => run([523, 784], 0.09, { wave: 'sine' }),
  steal: () => run([587, 740, 880, 1175], 0.07),
  toss: () => brush({ hz: 2400, secs: 0.12, loud: 0.08 }),
  coin: (e) => run([2093, 2637, 2093], 0.06, { wave: 'sine', loud: 0.13, secs: 0.2, x: e.x }),
  open: () => brush({ hz: 700, q: 0.6, secs: 0.2, loud: 0.3 }),
  fold: () => brush({ hz: 1100, q: 0.6, secs: 0.12, loud: 0.22 }),
  caught: () => run([330, 262, 196], 0.16, { wave: 'sawtooth', loud: 0.1, secs: 0.4 }),
  shut: () => run([262, 262, 196], 0.28, { wave: 'sine', loud: 0.25, secs: 0.8 }),
  away: () => run([587, 740, 880, 1175, 1480], 0.1, { secs: 0.5 }),
};

/** The dial clicks as it turns, faster notes for on and falling ones for back. */
let last = 0;
export function ratchet(t, way) {
  if (Math.abs(t - last) < 5) return;
  last = t;
  tone({ hz: way > 0 ? 520 : 390, secs: 0.05, loud: 0.07, wave: 'square' });
}
