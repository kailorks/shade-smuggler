// The most important sign in the game: can they see you where you stand?
import { coverPicture } from './pictures-for-signs.js';

const SAYS = {
  safe: ['In the shade', 'Unseen past two steps'],
  open: ['In the sun', 'They see you from afar'],
  hunted: ['Run!', 'Break his line, find shade'],
  sought: ['Keep still', 'He is looking for you'],
};

export class CoverSign {
  constructor(root) {
    this.root = root;
    [this.eye, this.head, this.line] = ['i', 'b', 'span'].map((q) => root.querySelector(q));
  }

  update(day) {
    const moods = day.wardens.map((w) => w.mood);
    const how = moods.includes('chase') ? 'hunted' : moods.includes('search') ? 'sought' : day.who.shaded ? 'safe' : 'open';
    const look = how + day.who.shaded;
    if (this.look === look) return;
    this.look = look;
    this.root.className = how === 'hunted' ? 'hunted' : day.who.shaded ? 'safe' : '';
    this.eye.innerHTML = coverPicture(day.who.shaded && how !== 'hunted' ? 'safe' : 'open');
    [this.head.textContent, this.line.textContent] = SAYS[how];
  }
}
