// Everything drawn for one warden: his figure, his cone, what you have learned of his beat, his thrown light.
import * as THREE from './three.js';
import { makeFigure } from './wardens-of-every-kind.js';
import { seenThrough } from './figures-show-through-trees.js';
import { stepFigure } from './figure-parts.js';
import { trot } from './the-old-hound.js';
import { ConeOnTheGround } from './cones-fade-in-the-shade.js';
import { LearnedBeat } from './a-learned-beat-on-the-paving.js';
import { ThrownLight } from './a-pool-of-thrown-sunlight.js';

export class WardenOnScreen {
  constructor(w, i, safe) {
    this.root = new THREE.Group();
    this.figure = seenThrough(makeFigure(w, i), w.rule.coat);
    this.cone = new ConeOnTheGround(safe, 0.026 + i * 0.002);
    this.beat = new LearnedBeat(w);
    this.root.add(this.figure, this.cone.mesh, this.beat.root);
    if (w.rule.device) this.root.add((this.light = new ThrownLight()).root);
    if (w.rule.blind) {
      this.earshot = new THREE.Mesh(new THREE.RingGeometry(w.rule.far - 0.09, w.rule.far, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8a4a1f', transparent: true, opacity: 0.7, depthWrite: false }));
      this.root.add(this.earshot);
    }
    this.lastStep = 0;
  }

  update(w, day, time, rings) {
    const f = this.figure;
    f.position.set(w.x, 0, w.z);
    f.rotation.y = -w.dir;
    if (w.kind === 'hound') trot(f, w.stride, w.walking);
    else if (!w.rule.device) stepFigure(f, w.stride, w.walking);
    if (f.userData.sleeper) {
      const nod = w.asleep ? 0.34 + 0.05 * Math.sin(time * 1.6) : 0;
      f.userData.sleeper.rotation.z += (-nod - f.userData.sleeper.rotation.z) * 0.12;
    }
    this.cone.update(w, day.eyes, time);
    this.beat.update(w, day.t);
    this.light?.update(w);
    this.earshot?.position.set(w.x, 0.03, w.z);
    if (w.walking && Math.abs(w.stride - this.lastStep) > 0.85) {
      this.lastStep = w.stride;
      rings.ring('tread', w.x, w.z, w.mood === 'chase' ? '#ff2038' : w.rule.coat);
      return true;
    }
    return false;
  }
}
