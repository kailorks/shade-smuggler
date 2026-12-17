// Plays every day with the real rules by the solver's route and reports whether it got away unseen.
//   node tools/bot.mjs            all 192 days
import { PLACES, dayAt } from '../game/src/day/every-day-in-the-book.js';
import { SKIES } from '../game/src/day/four-skies.js';
import { Day } from '../game/src/day/one-day-from-gate-to-gate.js';
import { sealsOf } from '../game/src/day/three-seals.js';
import { FollowTheRoute } from '../game/src/hint/the-swift-shows-a-way.js';

let unseen = 0, days = 0;
const bad = [];
for (const p of PLACES) for (let sky = 0; sky < SKIES.length; sky++) {
  let level;
  try { level = dayAt(p.id, sky); } catch { bad.push(`${p.name} ${sky}: no watch`); continue; }
  const day = new Day(level), bot = new FollowTheRoute(level.route);
  for (let i = 0; i < 60 * 150 && day.status === 'play'; i++) day.step(1 / 60, bot.ask(day, 1 / 60));
  const s = sealsOf(day);
  days++;
  if (s.unseen) unseen++;
  if (!s.unseen || !s.quick || day.tally.doubts) bad.push(`${p.id} ${p.name} / ${SKIES[sky].name}: ${day.status}, alarms ${day.tally.alarms}, doubts ${day.tally.doubts}, ${day.secs.toFixed(1)}s of par ${level.par}, at ${day.who.x.toFixed(1)},${day.who.z.toFixed(1)}`);
}
console.log(bad.join('\n'));
console.log(`${unseen} of ${days} days done unseen by the bot`);
