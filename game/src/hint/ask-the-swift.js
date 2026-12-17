// Press H and a swift finds a way from where you stand that nobody will see. It flies ahead, waits for you, and says
// when to wait and when to turn the sun.
import * as THREE from '../draw/three.js';
import { group, mesh, paint } from '../draw/soft-cornered-shapes.js';
import { inkLine } from '../draw/ink-line-round-figures.js';
import { alongRoute, readRoute, TICK } from './the-swift-shows-a-way.js';

const LEAD = 2, LATER = 2; // ticks it flies ahead; minutes it allows for thinking

export class Swift {
  constructor(scene, say) {
    this.say = say;
    const wing = (s) => {
      const w = mesh(new THREE.ConeGeometry(0.14, 0.62, 3).rotateX((s * Math.PI) / 2), paint('#2b3f8f'), -0.06, 0, s * 0.3);
      w.scale.y = 0.4;
      return w;
    };
    this.wings = [wing(1), wing(-1)];
    this.bird = inkLine(group(mesh(new THREE.SphereGeometry(0.15, 12, 10).scale(1.7, 1, 1), paint('#2b3f8f')), mesh(new THREE.SphereGeometry(0.1, 10, 8), paint('#fff6e2'), 0.12, -0.06, 0), ...this.wings), '#ffffff', 0.03);
    this.dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.09, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), 60);
    this.dots.renderOrder = 5;
    this.dots.frustumCulled = false;
    scene.add(this.bird, this.dots);
    this.leave();
  }

  leave() {
    this.way = null;
    this.bird.visible = this.dots.visible = false;
  }

  ask(day) {
    if (day.wardens.some((w) => !['beat'].includes(w.mood))) return this.say('The swift waits until they have calmed down.');
    this.mind ??= new Worker(new URL('./swift-at-work.js', import.meta.url), { type: 'module' });
    this.say('The swift is looking for a way nobody sees…');
    day.asked = true;
    this.mind.onmessage = ({ data }) => {
      if (!data) return this.say('No safe way from here just now. Wait in the shade and ask again.');
      this.way = readRoute(data);
      this.tick = 0;
      this.bird.visible = this.dots.visible = true;
    };
    this.mind.postMessage({ id: day.level.id, sky: day.level.skyAt, from: { spot: [day.who.x, day.who.z], t: day.t + LATER, charge: day.charge, taken: day.loot.map((p) => p.taken) } });
  }

  update(day, dt, time) {
    if (!this.way) return;
    const want = alongRoute(this.way, this.tick), ahead = alongRoute(this.way, this.tick + LEAD);
    const off = Math.hypot(want.x - day.who.x, want.z - day.who.z), late = want.t - day.t;
    if (want.done || day.status !== 'play') return this.leave();
    if (off > 3 || late < -14) {
      this.leave();
      return this.say('You have left the swift behind. Press H to ask again.');
    }
    if (off < 1.1 && late < 1.5) this.tick += dt / TICK;
    this.say(late > 6 ? 'Hold E: turn the sun on' : late < -5 ? 'Hold Q: turn the sun back' : Math.hypot(ahead.x - want.x, ahead.z - want.z) < 0.05 ? 'Wait here…' : 'Follow the swift');
    const hop = Math.sin(time * 18);
    this.bird.position.set(ahead.x, 1.5 + Math.sin(time * 4) * 0.12, ahead.z);
    if (ahead.x !== want.x || ahead.z !== want.z) this.bird.rotation.y = -Math.atan2(ahead.z - want.z, ahead.x - want.x);
    this.wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * hop * 0.5));
    const m = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) {
      const p = alongRoute(this.way, this.tick + i);
      this.dots.setMatrixAt(i, m.makeTranslation(p.x, 0.06, p.z));
    }
    this.dots.instanceMatrix.needsUpdate = true;
  }
}
