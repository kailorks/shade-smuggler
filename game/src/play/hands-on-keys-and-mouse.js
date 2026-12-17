// What the player is asking for right now, from keys, wheel and mouse. No Ctrl anywhere: Ctrl+W would close the tab.
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'sneak', ShiftRight: 'sneak', Space: 'run', KeyQ: 'back', KeyE: 'on' };

export class Hands {
  constructor(canvas) {
    this.held = new Set();
    this.once = {};
    this.wheel = 0;
    this.pressed = 0;
    this.on = {};
    addEventListener('keydown', (e) => {
      if (KEYS[e.code]) this.held.add(KEYS[e.code]);
      if (e.code === 'KeyF' && !e.repeat) this.once.parasol = true;
      if (KEYS[e.code]) if (document.querySelector('#page').hidden) e.preventDefault();
      if (!e.repeat) this.on[e.code]?.(e);
    });
    addEventListener('keyup', (e) => this.held.delete(KEYS[e.code]));
    addEventListener('blur', () => this.held.clear());
    canvas.addEventListener('pointerdown', (e) => (this.once.toss = [e.clientX, e.clientY]));
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      delete this.once.toss;
      this.once.parasol = true;
    });
    addEventListener('wheel', (e) => (this.wheel = Math.sign(e.deltaY) * 0.16), { passive: true });
  }

  /** One frame's request, in the words the rules understand. `ground` turns a screen point into a spot. */
  ask(dt, ground) {
    const h = this.held, way = (h.has('on') ? 1 : 0) - (h.has('back') ? 1 : 0) || this.pressed || Math.sign(this.wheel);
    this.wheel = Math.abs(this.wheel) > dt ? this.wheel - Math.sign(this.wheel) * dt : 0;
    const mx = (h.has('right') ? 1 : 0) - (h.has('left') ? 1 : 0), mz = (h.has('down') ? 1 : 0) - (h.has('up') ? 1 : 0), d = Math.hypot(mx, mz) || 1;
    const out = { mx: mx / d, mz: mz / d, run: h.has('run'), sneak: h.has('sneak'), wind: way, parasol: this.once.parasol, toss: this.once.toss && ground(...this.once.toss) };
    this.once = {};
    return out;
  }
}
