// The Duke in stone, over and over, and the blade of the great dial that gives the whole town its hours.
import * as THREE from './three.js';
import { group, mesh, paint, softBox, turned } from './soft-cornered-shapes.js';

export function statue() {
  const stone = paint('#efe6d6'), arm = mesh(new THREE.CapsuleGeometry(0.065, 0.4, 4, 8), stone, 0.74, 1.86, 0.56);
  arm.rotation.z = -2.3;
  return group(
    mesh(softBox(0.78, 0.9, 0.78, 0.05), paint('#d9c6a8'), 0.5, 0.45, 0.5),
    mesh(softBox(0.86, 0.12, 0.86, 0.04), stone, 0.5, 0.94, 0.5),
    mesh(turned([[0, 0], [0.3, 0], [0.2, 0.5], [0.24, 0.85], [0.1, 1.02], [0, 1.04]]), stone, 0.5, 1, 0.5),
    mesh(new THREE.SphereGeometry(0.17, 18, 14), stone, 0.5, 2.18, 0.5),
    mesh(turned([[0, 0], [0.34, 0], [0.34, 0.04], [0.17, 0.06], [0.13, 0.24], [0, 0.26]]), stone, 0.5, 2.28, 0.5),
    arm,
  );
}

const TALL = 4, SHORT = 0.75;

export function gnomon(p, { cloth }) {
  // a right-angled blade, tall at the north end and falling away to the south
  const side = new THREE.Shape();
  side.moveTo(0, 0);
  side.lineTo(p.d, 0);
  side.lineTo(p.d, SHORT);
  side.lineTo(0, TALL);
  const blade = new THREE.ExtrudeGeometry(side, { depth: p.w * 0.6, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  blade.rotateY(-Math.PI / 2);
  const edge = mesh(softBox(p.w * 0.14, 0.16, Math.hypot(TALL - SHORT, p.d), 0.04), paint(cloth[2], { metal: 0.35, rough: 0.35 }), p.w / 2, (TALL + SHORT) / 2 + 0.06, p.d / 2);
  edge.rotation.x = Math.atan2(TALL - SHORT, p.d);
  // hour lines cut either side of the gilt edge
  const lines = Array.from({ length: p.d * 2 - 1 }, (_, i) => {
    const k = (i + 1) / (p.d * 2), l = mesh(softBox(p.w * (i % 2 ? 0.56 : 0.4), 0.05, 0.07, 0.02), paint(i % 2 ? cloth[0] : '#c9a13b'), p.w / 2, TALL + (SHORT - TALL) * k + 0.05, p.d * k);
    l.rotation.x = edge.rotation.x;
    return l;
  });
  return group(...lines, mesh(blade, paint('#f7ead0'), p.w * 0.8, 0, 0), edge, mesh(softBox(p.w, 0.14, p.d + 0.2, 0.04), paint('#d9b98c'), p.w / 2, 0.07, p.d / 2));
}
