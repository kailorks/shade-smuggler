// The parasols: rolled up under an arm, opened on the paving, or waiting on the Duke's rack.
import * as THREE from './three.js';
import { group, mesh, paint, softBox } from './soft-cornered-shapes.js';

export const DYE = ['#6a4fc9', '#e8323f', '#f5b916', '#12a08f', '#f0569a', '#2f82dc', '#ef7d1a'];

export function openCanopy(r, dye, high = 1.56) {
  const ink = DYE[dye % DYE.length], g = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const gore = new THREE.ConeGeometry(r, 0.42, 2, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6);
    g.add(mesh(gore, paint(i % 2 ? '#fffaf0' : ink, { side: THREE.DoubleSide, rough: 0.75 }), 0, high, 0));
  }
  g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), paint('#c9a13b'), 0, high + 0.24, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, high, 8), paint('#8a5228'), 0, high / 2, 0));
  return g;
}

export function rolled(dye, long = 0.95) {
  const ink = DYE[dye % DYE.length];
  return group(
    mesh(new THREE.CylinderGeometry(0.035, 0.1, long * 0.66, 12), paint(ink), 0, long * 0.5, 0),
    mesh(new THREE.CylinderGeometry(0.1, 0.02, long * 0.16, 12), paint('#fffaf0'), 0, long * 0.1, 0),
    mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 16).rotateX(Math.PI / 2), paint('#fffaf0'), 0, long * 0.5, 0),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, long * 0.3, 8), paint('#8a5228'), 0, long * 0.92, 0),
  );
}

/** A parasol under the Duke's tax seal, on a plinth you can see from anywhere. */
export function taxedParasol(dye) {
  const g = group(mesh(softBox(0.66, 0.2, 0.66, 0.05), paint('#fff4d8'), 0, 0.1, 0), mesh(softBox(0.5, 0.14, 0.5, 0.04), paint('#c9a13b', { metal: 0.3, rough: 0.4 }), 0, 0.27, 0));
  const top = openCanopy(0.6, dye, 1.02);
  top.position.y = 0.3;
  g.add(top);
  g.userData.top = top;
  return g;
}
