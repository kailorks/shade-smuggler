// The gate you came in by, and the one you leave by: shut until you hold every parasol.
import * as THREE from './three.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';
import { group, mesh, paint, shade, softBox } from './soft-cornered-shapes.js';

export function gate([x, z], ink) {
  const g = new THREE.Group(), stone = paint('#fff6e0');
  for (const s of [-0.62, 0.62]) g.add(mesh(softBox(0.28, 1.95, 0.3, 0.05), stone, s, 0.97, 0));
  g.add(mesh(new THREE.TorusGeometry(0.62, 0.15, 10, 24, Math.PI), stone, 0, 1.9, 0));
  g.add(mesh(softBox(1.7, 0.2, 0.4, 0.05), paint(ink), 0, 2.62, 0));
  const leaf = mesh(softBox(1, 1.9, 0.1, 0.04), paint(shade(ink, -0.12)), 0, 0.95, -0.12);
  g.add(leaf);
  g.userData.leaf = leaf;
  if (x < 1) g.position.set(0.02, 0, z);
  else if (x > WIDE - 1) g.position.set(WIDE - 0.02, 0, z);
  else g.position.set(x, 0, z < 1 ? 0.02 : DEEP);
  g.rotation.y = x < 1 ? Math.PI / 2 : x > WIDE - 1 ? -Math.PI / 2 : z < 1 ? 0 : Math.PI;
  return g;
}

/** A painted slab in front of the way out, with arrows towards it. Green once you may leave. */
export function threshold([x, z]) {
  const turn = x < 1 ? Math.PI : x > WIDE - 1 ? 0 : z < 1 ? Math.PI / 2 : -Math.PI / 2;
  const slab = mesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6d6a86', roughness: 0.9 }), 0, 0.012, 0), g = group(slab);
  const arrow = new THREE.Shape();
  for (const [i, p] of [[-0.12, -0.42], [0.22, 0], [-0.12, 0.42], [-0.34, 0.42], [0, 0], [-0.34, -0.42]].entries()) i ? arrow.lineTo(...p) : arrow.moveTo(...p);
  const geo = new THREE.ShapeGeometry(arrow).rotateX(-Math.PI / 2);
  g.userData = { slab, arrows: [-0.4, 0, 0.4].map((dx) => mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true }), dx, 0.02, 0)) };
  g.add(...g.userData.arrows);
  g.traverse((m) => (m.castShadow = false));
  g.position.set(Math.min(WIDE - 1.2, Math.max(1.2, x)), 0, Math.min(DEEP - 0.8, Math.max(0.8, z)));
  g.rotation.y = turn;
  return g;
}

export function lightThreshold(g, open, time) {
  const { slab, arrows } = g.userData;
  slab.material.color.set(open ? '#12a56f' : '#8a83a3');
  arrows.forEach((a, i) => (a.material.opacity = open ? 0.35 + 0.65 * Math.max(0, Math.sin(time * 5 - i * 1.1)) : 0.4));
}

/** Swings the leaf aside once the way is open. */
export function swingGate(g, open, dt) {
  const { leaf } = g.userData, want = open ? -1.7 : 0;
  leaf.rotation.y += (want - leaf.rotation.y) * Math.min(1, dt * 5);
  leaf.position.x = -0.5 + Math.cos(leaf.rotation.y) * 0.5;
  leaf.position.z = -0.12 - Math.sin(leaf.rotation.y) * 0.5;
}
