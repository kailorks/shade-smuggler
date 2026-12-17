// Being caught costs you the seal, not the day: pick it up again from the last parasol you stole.
import { postWarden } from '../watch/one-tick-of-a-warden.js';

export function keepPlace(day) {
  const { t, charge, coins, secs, score } = day;
  day.kept = {
    t, charge, coins, secs, score, held: [...day.held], opened: day.opened.map((p) => ({ ...p })),
    taken: day.loot.map((p) => p.taken), who: { ...day.who }, track: day.track.length,
  };
}

export function goBack(day) {
  const k = day.kept, learned = day.wardens.map((w) => w.learned);
  Object.assign(day, { t: k.t, charge: Math.max(60, k.charge), coins: k.coins, score: k.score, held: [...k.held], opened: k.opened.map((p) => ({ ...p })), who: { ...k.who }, flying: [], streak: 1, status: 'play' });
  day.loot.forEach((p, i) => (p.taken = k.taken[i]));
  day.track.length = k.track;
  day.wardens = day.level.watch.map((spec, i) => ({ ...postWarden(spec, day.t), learned: learned[i] }));
  day.recast();
}
