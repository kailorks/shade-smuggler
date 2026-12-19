// The strip under the square: what the next half minute holds for the ground you stand on. Wind the dial and the
// whole strip slides, so you can see what a turn of the sun buys before you trust it.
import { AHEAD, spotIn } from '../watch/this-spot-from-now-on.js';

const SLOTS = 60;
const SAYS = { shade: 'shade for', sun: 'sun for', seen: 'watched for' };

export class SpotStrip {
  constructor(root) {
    root.innerHTML = `<b>This spot, next ${AHEAD} s</b><div class="bar">${'<i></i>'.repeat(SLOTS)}</div><em></em><span class="key"><i class="shade"></i>shade<i class="sun"></i>sun<i class="seen"></i>watched</span>`;
    this.slots = [...root.querySelectorAll('.bar i')];
    this.says = root.querySelector('em');
    this.turn = 0;
  }

  /** A few slots are read afresh each frame; all of them when you have just come in. */
  update(day) {
    const n = this.day === day ? (day.winding ? 8 : 3) : SLOTS;
    this.day = day;
    for (let k = 0; k < n; k++) {
      const i = (this.turn = (this.turn + 1) % SLOTS), is = spotIn(day, (i * AHEAD) / SLOTS);
      if (this.slots[i].className !== is) this.slots[i].className = is;
    }
    const now = this.slots[0].className, until = this.slots.findIndex((s) => s.className !== now);
    const says = `${SAYS[now]} ${until < 0 ? `${AHEAD} s or more` : `${((until * AHEAD) / SLOTS).toFixed(1)} s`}`;
    if (this.says.textContent !== says) this.says.textContent = says;
  }
}
