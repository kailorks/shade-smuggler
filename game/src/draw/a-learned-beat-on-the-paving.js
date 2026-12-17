// What watching teaches you: the warden's beat in dots on the paving, and his ghost walking it half an hour ahead.
import * as THREE from './three.js';
import { AHEAD } from '../watch/learn-a-beat-by-watching.js';
import { onBeat } from '../watch/patrols-run-by-the-clock.js';
import { shade } from './soft-cornered-shapes.js';

const GAP = 0.42;

export class LearnedBeat {
  constructor(w) {
    this.root = new THREE.Group();
    const spots = [];
    if (!w.beat.still) for (const l of w.beat.legs) if (l.kind === 'walk') for (let d = 0, long = Math.hypot(l.dx, l.dz); d < long; d += GAP) spots.push([l.x + (l.dx * d) / long, l.z + (l.dz * d) / long]);
    this.count = spots.length;
    const ink = shade(w.rule.coat, 0.02);
    this.dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.085, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.85, depthWrite: false }), Math.max(1, this.count));
    const at = new THREE.Matrix4();
    spots.forEach(([x, z], i) => this.dots.setMatrixAt(i, at.makeTranslation(x, 0.022, z)));
    this.dots.renderOrder = 1;
    this.dots.frustumCulled = false;
    const pale = new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.5, depthWrite: false });
    this.ghost = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1, 20), pale), top = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), pale), brow = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), pale);
    body.position.y = 0.5;
    top.position.y = 1.08;
    brow.position.y = 1.24;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 3).rotateZ(-Math.PI / 2).rotateX(Math.PI / 2), pale);
    nose.position.set(0.62, 0.04, 0);
    this.ghost.add(body, top, brow, nose);
    this.root.add(this.dots, this.ghost);
  }

  update(w, t) {
    this.dots.count = Math.round(this.count * w.learned);
    this.dots.visible = this.dots.count > 0;
    this.ghost.visible = w.learned >= 1 && !w.beat.still && !w.rule.device;
    if (!this.ghost.visible) return;
    const at = onBeat(w.beat, t + AHEAD);
    this.ghost.position.set(at.x, 0, at.z);
    this.ghost.rotation.y = -at.dir;
  }
}
