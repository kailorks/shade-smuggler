// The panel down the right side: every warden by name, what he is doing and how long until he changes it, then what
// each colour on the ground means.
import { nextOnBeat } from '../watch/when-he-turns-next.js';
import { nameOf } from './names-of-the-wardens.js';
import { nextMove } from './what-to-do-next.js';

const secs = (s) => `${s < 10 ? s.toFixed(1) : Math.round(s)} s`;

function stateOf(w, i, day) {
  if (w.rule.device) return w.lit ? ['shining', 'calm'] : ['out, in the shade', 'calm'];
  if (w.asleep) return ['asleep in the shade', 'calm'];
  if (w.mood === 'chase') return ['chasing you!', 'hot'];
  if (w.mood === 'curious') return [`Who's there? ${Math.round(w.notice * 100)}%`, 'warm'];
  if (w.mood === 'search') return [`searching, gives up in ${secs(Math.max(0, w.wait))}`, 'warm'];
  if (w.mood === 'home') return ['back to his beat', 'calm'];
  const n = nextOnBeat(w.beat, day.t);
  return [`${n.doing}, ${n.next} in ${secs(n.secs)}`, 'calm'];
}

export class WatchPanel {
  constructor(root) {
    this.root = root;
    root.innerHTML = `<h4>Next move</h4><p class="next"></p><h4>The watch</h4><ol></ol><h4>On the ground</h4><ul class="legend">
      <li><i class="sight"></i>his sight: in the sun he sees you</li>
      <li><i class="shade"></i>shade: hidden past two steps</li>
      <li><i class="beat"></i>a beat you learned by watching</li>
      <li><i class="ring"></i>a footstep, heard through walls</li></ul>`;
    this.list = root.querySelector('ol');
    this.next = root.querySelector('.next');
  }

  update(day) {
    const rows = day.wardens.map((w, i) => {
      const [says, heat] = stateOf(w, i, day), learned = w.learned >= 1 ? '<b class="learned">learned</b>' : w.learned > 0.02 ? `<u><i style="width:${Math.round(w.learned * 100)}%"></i></u>` : '';
      return `<li class="${heat}"><i style="background:${w.rule.coat}"></i><span><div class="top"><b>${nameOf(w, i, day.level.id)}</b>${w.rule.device ? '<small></small>' : `<small>${w.rule.name}</small>`}${w.rule.device ? '' : learned}</div>${says}</span></li>`;
    }).join('');
    if (rows !== this.was) this.list.innerHTML = this.was = rows;
    const advice = nextMove(day);
    if (this.next.textContent !== advice) this.next.textContent = advice;
  }
}
