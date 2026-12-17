// Each tick: does he see you, how sure is he, and which of his five moods does that put him in? On his beat he obeys
// the dial. Once he has noticed something he is awake, and the dial no longer moves him.
import { DOUBT, KINDS } from './seven-kinds-of-warden.js';
import { onBeat } from './patrols-run-by-the-clock.js';
import { glimpse } from './shade-shortens-the-look.js';
import { mirrorCatchesYou, swingMirror } from './mirror-goes-out-in-the-shade.js';
import { nodsOff } from './dozer-naps-in-the-shade.js';
import { lookInto, startLooking } from './doubt-sends-him-to-look.js';
import { chase, startChasing } from './chase-to-where-you-were-seen.js';
import { search } from './search-then-give-up.js';
import { goHome, keepBeat } from './back-to-his-beat.js';

const MOODS = { curious: lookInto, chase, search, home: goHome };

export function postWarden(spec, t) {
  const at = onBeat(spec.beat, t);
  return {
    ...spec, rule: KINDS[spec.kind], x: spec.x ?? at.x, z: spec.z ?? at.z, dir: at.dir, spot: { x: at.x, z: at.z },
    mood: 'beat', notice: 0, peak: 0, seen: 0, walk: [], wait: 0, lost: 0, clue: null, lit: true, asleep: false, stride: 0, walking: at.walking, learned: 0,
  };
}

function growSurer(w, dt, who) {
  const calm = w.mood === 'beat';
  if (w.seen > 0) {
    w.notice = Math.min(1, w.notice + w.seen * dt * (calm ? 1.15 : 1.9));
    w.clue = [who.x, who.z];
    w.peak = Math.max(w.peak, w.notice);
  } else w.notice = Math.max(0, w.notice - dt * (calm ? 0.45 : 0.2));
}

export function tickWarden(w, dt, day) {
  w.walking = false;
  if (w.rule.device) swingMirror(w, day);
  w.asleep = nodsOff(w, day.shade);
  w.seen = glimpse(w, day.who, day);
  growSurer(w, dt, day.who);
  if (w.rule.device) return mirrorCatchesYou(w, day);

  if (w.notice >= 1 && w.mood !== 'chase') {
    startChasing(w);
    day.alarm(w);
  } else if (w.notice >= DOUBT && w.mood === 'beat') {
    startLooking(w);
    day.say('doubt', w.x, w.z, { who: w });
  }
  if (w.mood === 'beat') keepBeat(w, day);
  else MOODS[w.mood](w, dt, day);
}
