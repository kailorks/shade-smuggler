// How the day went: three seals, the purse, and your way round drawn on the plan in shade green and sun orange.
import { SEALS, sealsOf } from '../day/three-seals.js';
import { PLACES } from '../day/every-day-in-the-book.js';
import { minutes } from '../hud/signboard-and-satchel.js';
import { sealPicture } from '../hud/pictures-for-signs.js';
import { drawPlan } from './a-small-plan-of-a-square.js';

const HEADS = { caught: ['Caught!', 'The Duke keeps his parasols. For now.'], shut: ['The gates are shut', 'You ran out of day. Wait in the shade to wind back further.'] };

export function reportPage({ day, best }) {
  if (day.status !== 'away') {
    const [head, line] = HEADS[day.status];
    return `<section class="slip"><h2>${head}</h2><p>${line}</p><nav>${day.status === 'caught' ? `<button class="main" data-go="again">${day.loot.some((p) => p.taken) ? 'Back to your last parasol' : 'Back to the gate'}</button>` : ''}<button data-go="retry">Start the day over</button><button data-go="map">The squares</button></nav></section>`;
  }
  const won = sealsOf(day), shaded = day.track.filter((p) => p[2]).length / Math.max(1, day.track.length);
  const facts = [[minutes(day.secs), `par ${minutes(day.level.par)}`], [`${Math.round(shaded * 100)}%`, 'walked in shade'], [day.tally.nearMisses, 'close shaves'], [`${day.tally.learned} of ${day.wardens.length}`, 'beats learned']];
  return `<section class="report">
  <div><h2>${won.unseen ? 'Away, unseen!' : 'Away!'}</h2>
  <p class="soldi">${day.score.toLocaleString('en')} <span>soldi of shade tax dodged${best ? ', your best' : ''}</span></p>
  <ul class="seals">${SEALS.map((s) => `<li class="${won[s.key] ? 'won' : ''}">${sealPicture(won[s.key])}<b>${s.name}</b><span>${s.how}</span></li>`).join('')}</ul>
  <ul class="facts">${facts.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>
  <nav><button class="main" data-go="next">Next: ${PLACES[(day.level.id + 1) % PLACES.length].name}</button><button data-go="retry">Again</button><button data-go="map">The squares</button></nav></div>
  <figure><canvas width="900" height="495"></canvas><figcaption><i class="g"></i>in the shade <i class="o"></i>across the sun</figcaption></figure>
</section>`;
}

export function drawReport(root, { day }) {
  const c = root.querySelector('canvas');
  if (c) drawPlan(c, day.level, day.t, { track: day.track });
}
