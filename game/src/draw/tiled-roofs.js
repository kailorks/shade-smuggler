// Hipped roofs in rounded clay tiles.
import * as THREE from './three.js';
import { mesh, paint, shade } from './soft-cornered-shapes.js';

/** Corners and ridge of a hipped roof over w by d: front-left, front-right and so on, then the two ridge ends. */
function bones(w, d, high) {
  const run = Math.min(w, d) / 2, long = w >= d;
  return {
    run, long,
    a: [-w / 2, 0, -d / 2], b: [w / 2, 0, -d / 2], c: [w / 2, 0, d / 2], e: [-w / 2, 0, d / 2],
    r0: long ? [-w / 2 + run, high, 0] : [0, high, -d / 2 + run],
    r1: long ? [w / 2 - run, high, 0] : [0, high, d / 2 - run],
  };
}

export function tiledRoof(w, d, roof, high = 0.7) {
  const g = new THREE.Group(), { run, long, a, b, c, e, r0, r1 } = bones(w, d, high);
  const faces = long ? [e, c, r1, e, r1, r0, b, a, r0, b, r0, r1, a, e, r0, c, b, r1] : [e, c, r1, b, a, r0, a, e, r1, a, r1, r0, c, b, r0, c, r0, r1];
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(faces.flat(), 3));
  shape.computeVertexNormals();
  g.add(mesh(shape, paint(roof, { side: THREE.DoubleSide })));
  const rib = new THREE.CylinderGeometry(0.05, 0.05, 1, 6), up = new THREE.Vector3(0, 1, 0);
  const line = (p, q, thick, ink) => {
    const from = new THREE.Vector3(...p), to = new THREE.Vector3(...q), m = mesh(rib, paint(ink));
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.scale.set(thick, from.distanceTo(to), thick);
    m.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
    g.add(m);
  };
  for (const [p, q] of [[a, r0], [e, long ? r0 : r1], [b, long ? r1 : r0], [c, r1], [r0, r1]]) line(p, q, 1.5, shade(roof, -0.06));
  const rows = Math.round(w / 0.4);
  for (let i = 1; i < rows; i++) {
    const x = -w / 2 + (w * i) / rows, k = Math.min(1, (w / 2 - Math.abs(x)) / run), ridge = long ? 0 : d / 2 - run;
    line([x, 0.01, d / 2], [x, (high + 0.01) * k, d / 2 + (ridge - d / 2) * k], 1, shade(roof, 0.05));
  }
  return g;
}
