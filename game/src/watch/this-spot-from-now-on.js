// Reads the clock ahead: for a spot of ground, is it in shade, in the sun, or under somebody's eyes over the next
// half minute? It asks the very rules the wardens obey, with each warden set where his beat will put him.
import { castShade } from '../shade/every-solid-throws-shade.js';
import { shadeCover } from '../shade/shade-hides-you.js';
import { shadeLean } from '../shade/the-sun-crosses-the-day.js';
import { FLOW } from '../dial/turn-the-sun-and-the-wardens-with-it.js';
import { parasolSolid } from '../smuggler/open-a-parasol-for-cover.js';
import { carriedShade } from './assessor-carries-his-own-shade.js';
import { nodsOff } from './dozer-naps-in-the-shade.js';
import { swingMirror } from './mirror-goes-out-in-the-shade.js';
import { onBeat } from './patrols-run-by-the-clock.js';
import { glimpse } from './shade-shortens-the-look.js';

export const AHEAD = 30; // seconds

/** 'seen', 'shade' or 'sun' for you standing still at your spot, `secs` from now, if nobody winds the dial. */
export function spotIn(day, secs) {
  const t = day.t + secs * FLOW, { x, z } = day.who;
  const wardens = day.wardens.filter((w) => w.rule.device || w.mood === 'beat').map((w) => ({ ...w, ...(w.rule.device ? {} : onBeat(w.beat, t)) }));
  const shade = [...castShade([...day.fixed, ...day.opened.map(parasolSolid)], t), ...carriedShade(wardens, shadeLean(t))];
  const who = { x, z, gait: 'still', still: true, shaded: shadeCover(shade, x, z) >= 0.66 };
  for (const w of wardens) {
    if (w.rule.device) swingMirror(w, { t, shade });
    w.asleep = nodsOff(w, shade);
    if (glimpse(w, who, day) > 0) return 'seen';
  }
  return who.shaded ? 'shade' : 'sun';
}
