// An old dog with long ears and a red collar, going by sound alone.
import * as THREE from './three.js';
import { group, mesh, paint } from './soft-cornered-shapes.js';

export function hound() {
  const fur = paint('#a86a3e'), dark = paint('#6b3f26'), body = new THREE.Group();
  body.add(mesh(new THREE.CapsuleGeometry(0.2, 0.46, 6, 14).rotateZ(Math.PI / 2), fur, -0.05, 0.42, 0));
  body.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), fur, 0.42, 0.62, 0));
  body.add(mesh(new THREE.CapsuleGeometry(0.1, 0.14, 4, 10).rotateZ(Math.PI / 2), paint('#e9c9a4'), 0.6, 0.55, 0));
  body.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), paint('#2a2238'), 0.74, 0.58, 0));
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.CapsuleGeometry(0.075, 0.2, 4, 8), dark, 0.38, 0.58, s * 0.2);
    ear.rotation.x = s * -0.3;
    body.add(ear, mesh(new THREE.CapsuleGeometry(0.02, 0.06, 3, 6).rotateX(Math.PI / 2), paint('#2a2238'), 0.58, 0.7, s * 0.08));
  }
  body.add(mesh(new THREE.TorusGeometry(0.17, 0.04, 8, 20).rotateY(Math.PI / 2), paint('#d8262f'), 0.27, 0.54, 0));
  const tail = mesh(new THREE.CapsuleGeometry(0.035, 0.28, 4, 8), dark, -0.4, 0.6, 0);
  tail.rotation.z = 0.8;
  body.add(tail);
  const feet = [[0.2, -0.12], [0.2, 0.12], [-0.28, -0.12], [-0.28, 0.12]].map(([x, z]) => mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 8), fur, x, 0.16, z));
  const g = group(body, ...feet);
  g.userData = { paws: feet.map((f) => [f, f.position.x]), body, tail };
  g.scale.setScalar(1.25);
  return g;
}

export function trot(g, stride, walking) {
  const { paws, tail } = g.userData, k = walking ? 1 : 0;
  paws.forEach(([f, x], i) => (f.position.x = x + Math.sin(stride * 8 + (i % 3 ? Math.PI : 0)) * 0.1 * k));
  tail.rotation.x = Math.sin(stride * 9) * 0.5;
}
