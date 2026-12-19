// The ring at your feet: calm green in the shade, hot orange in the sun.
import * as THREE from './three.js';

export class WhereYouStand {
  constructor(scene) {
    const flat = (inner, outer, parts) => new THREE.RingGeometry(inner, outer, parts).rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(flat(0.56, 0.74, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    this.halo = new THREE.Mesh(flat(0.74, 0.85, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
    this.safe = new THREE.Color('#19d08b');
    this.seen = new THREE.Color('#ff6a1a');
    this.root = new THREE.Group();
    this.root.add(this.ring, this.halo);
    this.ring.renderOrder = this.halo.renderOrder = 4;
    scene.add(this.root);
  }

  update(who, time) {
    this.root.position.set(who.x, 0.045, who.z);
    this.ring.material.color.lerp(who.shaded ? this.safe : this.seen, 0.25);
    this.halo.scale.setScalar(1 + 0.05 * Math.sin(time * 5));
  }
}
