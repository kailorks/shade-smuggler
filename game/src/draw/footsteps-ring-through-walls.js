// Every footfall, coin and whistle rings on the ground, even behind a wall, so you always know where a warden is.
import * as THREE from './three.js';

const LOOKS = {
  tread: { ink: '#ffffff', far: 0.62, secs: 0.75 },
  step: { ink: '#b9a4ff', far: 1.5, secs: 0.5 },
  loud: { ink: '#ff7a5c', far: 4.2, secs: 0.6 },
  coin: { ink: '#ffcf33', far: 5.5, secs: 0.9 },
  alarm: { ink: '#ff2038', far: 8, secs: 1.1 },
  learned: { ink: '#3fd6a8', far: 1.8, secs: 0.9 },
};

const POOL = 48;
const band = (inner) => new THREE.RingGeometry(inner, 1, 64).rotateX(-Math.PI / 2);

export class Rings {
  constructor(scene) {
    this.live = [];
    this.broad = band(0.86);
    this.fine = band(0.965);
    this.spare = Array.from({ length: POOL }, () => {
      const m = new THREE.Mesh(this.broad, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }));
      m.visible = false;
      m.renderOrder = 6;
      scene.add(m);
      return m;
    });
  }

  ring(kind, x, z, ink) {
    const look = LOOKS[kind], m = this.spare.pop();
    if (!m) return;
    m.position.set(x, 0.05, z);
    m.material.color.set(ink || look.ink);
    m.geometry = look.far > 3 ? this.fine : this.broad;
    m.visible = true;
    this.live.push({ m, look, k: 0 });
  }

  update(dt) {
    this.live = this.live.filter((r) => {
      r.k += dt / r.look.secs;
      if (r.k >= 1) {
        r.m.visible = false;
        this.spare.push(r.m);
        return false;
      }
      r.m.scale.setScalar(0.12 + r.look.far * (1 - (1 - r.k) ** 2));
      r.m.material.opacity = 0.95 * (1 - r.k);
      return true;
    });
  }

  clear() {
    for (const r of this.live) {
      r.m.visible = false;
      this.spare.push(r.m);
    }
    this.live = [];
  }
}
