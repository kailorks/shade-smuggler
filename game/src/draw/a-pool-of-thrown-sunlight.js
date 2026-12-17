// The sun mirror's work: a bright disc on the ground and the beam that carries it there.
import * as THREE from './three.js';

export class ThrownLight {
  constructor() {
    this.root = new THREE.Group();
    const glow = (opacity) => new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    this.pool = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40).rotateX(-Math.PI / 2), glow(0.62));
    this.rim = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.2, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9a1f', transparent: true, opacity: 0.95, depthWrite: false }));
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.1, 1, 24, 1, true), glow(0.2));
    this.pool.renderOrder = this.rim.renderOrder = 3;
    this.beam.renderOrder = 7;
    this.root.add(this.pool, this.rim, this.beam);
  }

  update(w) {
    this.root.visible = w.lit;
    this.pool.position.set(w.spot.x, 0.03, w.spot.z);
    this.rim.position.set(w.spot.x, 0.035, w.spot.z);
    const from = new THREE.Vector3(w.x, 1.3, w.z), to = new THREE.Vector3(w.spot.x, 0, w.spot.z);
    this.beam.position.copy(from).add(to).multiplyScalar(0.5);
    this.beam.scale.set(1, from.distanceTo(to), 1);
    this.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.sub(to).normalize());
  }
}
