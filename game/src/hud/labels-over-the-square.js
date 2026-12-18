// Words pinned to places in the square: what a warden is thinking, the way out, you, and what each feat pays.
import { toScreen } from '../draw/set-up-the-stage.js';
import { AHEAD } from '../watch/learn-a-beat-by-watching.js';
import { onBeat } from '../watch/patrols-run-by-the-clock.js';
import { nameOf } from './names-of-the-wardens.js';

const THOUGHTS = { curious: ["Who's there?", 'doubt'], chase: ['Stop, thief!', 'chase'], search: ['Come out!', 'doubt'], home: ['Nobody. Hm.', 'calm'] };

export class Labels {
  constructor(stage) {
    this.stage = stage;
    this.root = document.querySelector('#labels');
    this.pins = new Map();
    this.slips = [];
  }

  pin(key, html, look, x, y, z, up = '-100%') {
    let n = this.pins.get(key);
    if (!n) {
      n = document.createElement('div');
      this.root.append(n);
      this.pins.set(key, n);
    }
    if (n.className !== look) n.className = look;
    if (n.dataset.was !== html) n.innerHTML = n.dataset.was = html;
    const [px, py] = toScreen(this.stage, x, y, z), half = n.offsetWidth / 2 + 6, roof = this.stage.height * 0.09 + n.offsetHeight;
    n.style.transform = `translate(${Math.min(this.stage.width - this.stage.margins.panel * (this.stage.height / 800) - half, Math.max(half, px)).toFixed(1)}px, ${Math.max(roof, py).toFixed(1)}px) translate(-50%, ${up})`;
    n.hidden = false;
    this.seen.add(key);
  }

  thought(w, i, day) {
    const name = nameOf(w, i, day.level.id), key = 'w' + i, high = w.rule.still && !w.rule.device ? 2 : w.kind === 'hound' ? 1.25 : w.kind === 'assessor' ? 2.5 : 1.85;
    if (w.asleep) return this.pin(key, `${name}: zzz`, 'mind sleep', w.x, high, w.z);
    if (w.rule.device) return w.lit ? w.notice > 0.05 && this.pin(key, 'In the glare!', 'mind doubt', w.spot.x, 0.4, w.spot.z) : this.pin(key, 'Mirror is out', 'mind sleep', w.x, 1.8, w.z);
    if (w.mood !== 'beat') {
      const [says, look] = THOUGHTS[w.mood];
      return this.pin(key, `${says}<u><i style="width:${Math.round(w.notice * 100)}%"></i></u>`, `mind ${look}`, w.x, high, w.z);
    }
    if (w.notice > 0.02) return this.pin(key, `${name}: hm?<u><i style="width:${Math.round(w.notice * 100)}%"></i></u>`, 'mind doubt', w.x, high, w.z);
    if (w.learned > 0.04 && w.learned < 1) this.pin(key, `${name}<u><i style="width:${Math.round(w.learned * 100)}%;background:#0f9f6b"></i></u>`, 'mind', w.x, high, w.z);
    else if (this.names) this.pin(key, name, 'mind', w.x, high, w.z);
  }

  /** While anybody is looking for you, the tag over your head says whether he can see you. */
  you(day) {
    const { who } = day, seen = day.wardens.some((w) => w.seen > 0), sought = day.wardens.some((w) => w.mood !== 'beat' && w.mood !== 'home');
    if (seen) this.pin('you', 'Seen!', 'tag seen', who.x, 1.95, who.z);
    else if (sought) this.pin('you', who.shaded ? 'Hidden' : 'Find shade', who.shaded ? 'tag hidden' : 'tag you', who.x, 1.95, who.z);
    else if (day.secs < 4 || this.names) this.pin('you', 'You', 'tag you', who.x, 1.95, who.z);
  }

  /** Only the ghost nearest you is labelled, or the square fills with words. */
  ghost(day) {
    const { who } = day, far = (w) => Math.hypot(w.x - who.x, w.z - who.z);
    const i = day.wardens.reduce((b, w, k) => (w.learned >= 1 && w.mood === 'beat' && !w.beat.still && !w.rule.device && (b < 0 || far(w) < far(day.wardens[b])) ? k : b), -1);
    if (i < 0) return;
    const at = onBeat(day.wardens[i].beat, day.t + AHEAD);
    this.pin('ghost', `${nameOf(day.wardens[i], i, day.level.id)}, ${AHEAD} min ahead`, 'tag ghost', at.x, 1.6, at.z);
  }

  update(day, dt) {
    this.seen = new Set();
    const { who, exit, entry } = day;
    this.ghost(day);
    day.wardens.forEach((w, i) => this.thought(w, i, day));
    const left = day.loot.filter((p) => !p.taken).length;
    this.pin('exit', day.gateOpen ? 'EXIT' : left ? `EXIT: ${left} parasol${left > 1 ? 's' : ''} to go` : 'EXIT: fold your parasols', day.gateOpen ? 'tag exit' : 'tag shut', exit[0], 3, exit[1]);
    this.you(day);
    if (day.secs < 6 && Math.hypot(who.x - entry[0], who.z - entry[1]) < 2) day.loot.forEach((p, i) => !p.taken && this.pin('p' + i, 'Steal this', 'tag loot', p.x, 1.75, p.z));
    this.slips = this.slips.filter((s, i) => {
      s.k += dt / 1.7;
      if (s.k >= 1) return false;
      this.pin('s' + s.id, s.html, 'pay', s.x, 2.75 + s.k * 1.1 + (i % 2) * 0.2, s.z);
      this.pins.get('s' + s.id).style.opacity = Math.min(1, (1 - s.k) * 3);
      return true;
    });
    for (const [key, n] of this.pins) {
      if (this.seen.has(key)) continue;
      if (key[0] === 's') {
        n.remove();
        this.pins.delete(key);
      } else n.hidden = true;
    }
  }

  slip(x, z, big, small) {
    this.serial = (this.serial || 0) + 1;
    this.slips.push({ id: this.serial, x, z, k: 0, html: `${big}<small>${small}</small>` });
  }

  clear() {
    this.pins.forEach((n) => n.remove());
    this.pins.clear();
    this.slips = [];
  }
}
