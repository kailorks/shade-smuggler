// The tune: a slow plucked line in the Phrygian mode. It thins out when a warden has doubts and drums when he runs.
import { brush, now, tone } from './one-small-orchestra.js';

const MODE = [146.8, 155.6, 185, 196, 220, 233.1, 261.6, 293.7, 311.1, 370];
const LINE = [0, 4, 7, 5, 4, 2, 1, 4, 0, 4, 8, 7, 5, 4, 2, 1], LOW = [73.4, 73.4, 77.8, 65.4];
let beat = 0, due = 0;

export function playOn(mood) {
  const t = now();
  if (!t || t < due) return;
  const fast = mood === 'chase', step = fast ? 0.17 : 0.34;
  due = Math.max(due, t - 0.1) + step;
  if (beat % 8 === 0) tone({ hz: LOW[(beat / 8) % 4], secs: 1.7, loud: 0.13, wave: 'triangle' });
  if (mood !== 'doubt' || beat % 2 === 0) tone({ hz: MODE[LINE[beat % 16]] * (beat % 32 > 15 ? 2 : 1), secs: 0.6, loud: mood === 'doubt' ? 0.035 : 0.055, wave: 'triangle', soft: 0.003 });
  if (fast) brush({ hz: beat % 2 ? 260 : 130, q: 1.4, secs: 0.1, loud: 0.3, kind: 'lowpass' });
  beat++;
}
