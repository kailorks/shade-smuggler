// Every square in every district, each drawn with its own shade, and the seals you have won under each sky.
import { DAYS, PLACES, dayAt } from '../day/every-day-in-the-book.js';
import { DISTRICTS } from '../day/eight-districts.js';
import { SKIES } from '../day/four-skies.js';
import { countSeals } from '../day/three-seals.js';
import { recordOf } from '../play/remember-between-visits.js';
import { drawPlan } from './a-small-plan-of-a-square.js';

export const mapPage = ({ sky = 0 }) => `
<section class="map">
  <header><h2>${PLACES.length} squares, ${SKIES.length} skies, ${DAYS} days</h2><p>Every one of them proved: there is a way through that nobody sees.</p><button data-go="title">Back</button></header>
  <div class="skies">${SKIES.map((s, i) => `<button data-sky="${i}" class="${i === sky ? 'on' : ''}"><b>${s.name}</b>${s.tip}</button>`).join('')}</div>
  <div class="town">${DISTRICTS.map((d, i) => `<article style="--ink-of:${d.accent}"><h3>${d.name}</h3>${PLACES.slice(i * 6, i * 6 + 6).map((p) => card(p, sky)).join('')}</article>`).join('')}</div>
</section>`;

function card(p, sky) {
  const won = countSeals(recordOf(p.id, sky));
  return `<button class="plan" data-play="${p.id}.${sky}"><canvas width="260" height="143" data-plan="${p.id}"></canvas><b>${p.name}</b>${won ? `<i>${'●'.repeat(won)}${'○'.repeat(3 - won)}</i>` : ''}</button>`;
}

export function drawMap(root, { sky = 0 }) {
  for (const c of root.querySelectorAll('[data-plan]')) {
    const d = dayAt(+c.dataset.plan, sky);
    drawPlan(c, d, d.from + (d.to - d.from) * 0.3);
  }
}
