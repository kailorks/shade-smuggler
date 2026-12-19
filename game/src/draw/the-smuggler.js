// You: a violet cloak, a coral scarf, and a bundle of rolled parasols on your back that grows as you steal.
import * as THREE from './three.js';
import { group, mesh, paint, turned } from './soft-cornered-shapes.js';
import { boots, head } from './figure-parts.js';
import { inkLine } from './ink-line-round-figures.js';
import { rolled } from './parasols.js';
import { seenThrough } from './figures-show-through-trees.js';

export const SIZE = 1.5; // drawn a little larger than life, so your eye finds you first
const CLOAK = '#5b2fd0', LINING = '#ff5a4d';

export function makeSmuggler() {
  const body = new THREE.Group(), feet = boots('#2a1b3d');
  body.add(mesh(turned([[0, 0.12], [0.37, 0.12], [0.33, 0.4], [0.23, 0.74], [0.17, 0.88], [0, 0.9]], 24), paint(CLOAK)), head('#f0c6a0'));
  const hood = mesh(new THREE.SphereGeometry(0.27, 22, 16, Math.PI * 0.2, Math.PI * 1.6, 0, Math.PI * 0.72), paint(CLOAK, { side: THREE.DoubleSide }), -0.03, 1.06, 0);
  hood.rotation.y = Math.PI * -1;
  body.add(hood, mesh(new THREE.ConeGeometry(0.15, 0.28, 14).rotateZ(1.1), paint(CLOAK), -0.24, 1.2, 0));
  body.add(mesh(new THREE.TorusGeometry(0.19, 0.07, 8, 24).rotateX(Math.PI / 2), paint(LINING), 0, 0.87, 0));
  const tail = mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), paint(LINING), -0.3, 0.74, 0.1);
  tail.rotation.z = -0.9;
  body.add(tail);
  const bundle = new THREE.Group();
  bundle.position.set(-0.3, 0.42, 0);
  body.add(bundle);
  const g = inkLine(group(feet, body), '#ffffff', 0.07);
  g.userData = { feet: feet.userData.feet, body, bundle, carrying: '' };
  g.scale.setScalar(SIZE);
  return seenThrough(g, '#7a4dff');
}

/** Shows exactly the parasols in hand. */
export function loadBundle(g, held) {
  const key = held.join();
  if (g.userData.carrying === key) return;
  g.userData.carrying = key;
  const { bundle } = g.userData;
  bundle.clear();
  held.forEach((dye, i) => {
    const p = inkLine(rolled(dye, 1), '#ffffff', 0.025), spread = (i - (held.length - 1) / 2) * 0.32;
    p.position.set(-0.04 * (i % 2), 0, spread * 0.32);
    p.rotation.set(spread, 0, 0.42);
    bundle.add(p);
  });
}
