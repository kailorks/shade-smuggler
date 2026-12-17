// Turns a watch entry as written in levels.js into a warden with a beat laid out on the clock.
import { layBeat } from './patrols-run-by-the-clock.js';
import { layWatch } from './lookout-sweeps-from-his-box.js';

export function beatOf(w) {
  if (w.stand) {
    const [x, z, dir, swing, period] = w.stand;
    return { kind: w.kind, beat: layWatch(x, z, dir, swing, period, w.offset) };
  }
  const beat = layBeat(w.stops, { pace: w.pace, offset: w.offset });
  return w.at ? { kind: w.kind, x: w.at[0], z: w.at[1], beat } : { kind: w.kind, beat };
}
