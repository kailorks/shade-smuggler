// Top of the screen: where you are, what is left to steal, the purse and the closing bell. Bottom right: what you carry.
import { FLOW } from '../dial/turn-the-sun-and-the-wardens-with-it.js';
import { allStolen } from '../smuggler/steal-back-the-parasols.js';
import { parasolInReach } from '../smuggler/open-a-parasol-for-cover.js';
import { parasolPicture } from './pictures-for-signs.js';

const put = (node, html) => node.innerHTML !== html && node.dataset.was !== html && ((node.innerHTML = html), (node.dataset.was = html));
const find = (q) => document.querySelector(q);
export const minutes = (secs) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;

export class Signboard {
  constructor() {
    this.place = [find('#place b'), find('#place span')];
    this.errand = find('#errand');
    this.soldi = find('#soldi b');
    this.closing = find('#closing');
    this.satchel = find('#satchel');
  }

  update(day) {
    const { level } = day;
    put(this.place[0], level.name);
    put(this.place[1], `${level.district.name}, square ${level.id + 1} of 48, ${level.sky.name.toLowerCase()}`);
    const got = day.loot.filter((p) => p.taken).length, icons = day.loot.map((p) => parasolPicture(p.dye, p.taken)).join('');
    const say = day.gateOpen ? '<span class="go">To the gate!</span>' : allStolen(day) ? 'Fold up your parasols' : `Steal ${day.loot.length - got} more`;
    put(this.errand, `<span>${icons}</span><span>${say}</span>`);
    put(this.soldi, Math.round(day.score).toLocaleString('en'));
    const left = Math.max(0, (day.close - day.t) / FLOW);
    put(this.closing.firstElementChild, minutes(left));
    this.closing.classList.toggle('late', left < 20);
    const near = parasolInReach(day) >= 0;
    put(this.satchel, `<div class="${day.held.length || near ? '' : 'spent'}"><kbd>F</kbd>${near ? 'fold' : 'open'}<em>${parasolPicture(day.held[day.held.length - 1] ?? 0)}<small>×${day.held.length}</small></em></div>
<div class="${day.coins ? '' : 'spent'}"><kbd>Click</kbd>coin<em>${day.coins}</em></div><div><kbd>Shift</kbd>sneak</div><div><kbd>Space</kbd>run</div>`);
  }
}
