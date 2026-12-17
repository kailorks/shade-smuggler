// The sundial along the bottom of the screen: the day from opening to closing, the sun on its arc, and in gold the
// hours you could wind to right now.
import { clock } from '../shade/the-sun-crosses-the-day.js';

const W = 640, H = 92, LEFT = 76, RIGHT = 564, FLOOR = 42, RISE = 22;

export class DialSign {
  constructor(root, press) {
    this.root = root;
    root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sundial">
      <path data-a="day" fill="none" stroke="#6a4fa8" stroke-width="13" stroke-linecap="round"/>
      <path data-a="reach" fill="none" stroke="#ffc21f" stroke-width="13" stroke-linecap="round"/>
      <g data-a="hours"></g>
      <g data-a="sun"><circle r="19" fill="#ffc21f" stroke="#fff6e2" stroke-width="3.5"/><g stroke="#fff6e2" stroke-width="3.5" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => `<path d="M0-24v-5" transform="rotate(${i * 45})"/>`).join('')}</g></g>
      <text data-a="time" text-anchor="middle" font-size="23" style="font-weight:900" x="${W / 2}" y="68"></text>
      <text text-anchor="middle" font-size="14.5" x="${W / 2}" y="${H - 5}">Turn the sun, and the shade and the wardens turn with it</text>
      ${[['back', 25, 'Q', '◀'], ['on', W - 25, 'E', '▶']].map(([k, x, key, mark]) => `<g data-a="${k}" style="cursor:pointer"><rect x="${x - 25}" y="14" width="50" height="62" rx="12" fill="#ffc21f"/><text x="${x}" y="47" text-anchor="middle" font-size="31" style="fill:#2a1848;font-weight:900">${key}</text><text x="${x}" y="68" text-anchor="middle" font-size="17" style="fill:#2a1848">${mark}</text></g>`).join('')}
    </svg>`;
    this.part = Object.fromEntries([...root.querySelectorAll('[data-a]')].map((n) => [n.dataset.a, n]));
    for (const [k, way] of [['back', -1], ['on', 1]]) {
      this.part[k].addEventListener('pointerdown', () => press(way));
      for (const e of ['pointerup', 'pointerleave']) this.part[k].addEventListener(e, () => press(0));
    }
  }

  at(k) {
    return [LEFT + (RIGHT - LEFT) * k, FLOOR - Math.sin(Math.PI * k) * RISE];
  }

  arc(k0, k1) {
    return Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${this.at(k0 + ((k1 - k0) * i) / 24).map((v) => v.toFixed(1)).join(' ')}`).join('');
  }

  update(day) {
    const { from, to } = day.level, k = (t) => Math.min(1, Math.max(0, (t - from) / (to - from))), p = this.part;
    if (this.level !== day.level) {
      this.level = day.level;
      p.day.setAttribute('d', this.arc(0, 1));
      let marks = '';
      for (let h = Math.ceil(from / 60); h * 60 <= to; h++) {
        const [x, y] = this.at(k(h * 60));
        marks += `<circle cx="${x}" cy="${y}" r="3.4" fill="#2a1848"/><text x="${x}" y="${y - 12}" text-anchor="middle" font-size="15" style="fill:#cbbcf0">${h}</text>`;
      }
      p.hours.innerHTML = marks;
    }
    p.reach.setAttribute('d', this.arc(k(day.t - day.charge), k(day.t + day.charge)));
    const [x, y] = this.at(k(day.t));
    p.sun.setAttribute('transform', `translate(${x} ${y}) rotate(${day.t * 3}) scale(${day.winding ? 1.16 : 1})`);
    p.time.textContent = day.winding ? `${clock(day.t)} ${day.winding < 0 ? 'winding back' : 'winding on'}` : clock(day.t);
  }
}
