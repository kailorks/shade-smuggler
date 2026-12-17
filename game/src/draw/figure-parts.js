// Heads, hats, boots and swinging arms, shared by everyone who walks in Noon. Figures look along +x.
import * as THREE from './three.js';
import { mesh, paint, shade, softBox, turned } from './soft-cornered-shapes.js';

const SKIN = ['#e9b48a', '#c98a5e', '#f0c6a0', '#a86d47'];
export const skinOf = (i) => SKIN[i % SKIN.length];

export function coat(ink, wide = 1) {
  return mesh(turned([[0, 0.16], [0.33 * wide, 0.16], [0.3 * wide, 0.42], [0.22 * wide, 0.74], [0.16 * wide, 0.86], [0, 0.88]], 24), paint(ink));
}

export function head(skin, y = 1.04) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.21, 20, 16), paint(skin), 0, y, 0));
  for (const z of [-0.08, 0.08]) g.add(mesh(new THREE.SphereGeometry(0.032, 8, 6), paint('#2a2238'), 0.185, y + 0.03, z));
  g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), paint(shade(skin, -0.06)), 0.215, y - 0.03, 0));
  return g;
}

export function moustache(ink, y = 1.04) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const half = mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 8).rotateX(Math.PI / 2), paint(ink), 0.2, y - 0.08, s * 0.07);
    half.rotation.x = s * 0.35;
    g.add(half);
  }
  return g;
}

export function brimHat(ink, band, wide = 0.42, y = 1.18) {
  const g = new THREE.Group();
  g.add(mesh(turned([[0, 0], [wide, -0.03], [wide + 0.02, 0], [wide, 0.035], [0.21, 0.05], [0.19, 0.2], [0.12, 0.26], [0, 0.27]], 28), paint(ink), 0, y, 0));
  g.add(mesh(new THREE.TorusGeometry(0.2, 0.028, 6, 24).rotateX(Math.PI / 2), paint(band), 0, y + 0.08, 0));
  return g;
}

export function boots(ink) {
  const g = new THREE.Group();
  g.userData.feet = [-0.12, 0.12].map((z) => {
    const b = mesh(softBox(0.24, 0.16, 0.15, 0.05), paint(ink), 0.03, 0.09, z);
    g.add(b);
    return b;
  });
  return g;
}

export function belt(ink, buckle) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(0.275, 0.035, 6, 28).rotateX(Math.PI / 2), paint(ink), 0, 0.5, 0));
  g.add(mesh(softBox(0.05, 0.1, 0.12, 0.02), paint(buckle, { metal: 0.4, rough: 0.4 }), 0.29, 0.5, 0));
  return g;
}

/** Puts one foot before the other and bobs the body. `stride` is the distance walked. */
export function stepFigure(figure, stride, walking) {
  const { feet, body } = figure.userData, k = walking ? 1 : 0, swing = stride * 6.2;
  feet?.forEach((f, i) => {
    f.position.x = 0.03 + Math.sin(swing + i * Math.PI) * 0.15 * k;
    f.position.y = 0.09 + Math.max(0, Math.cos(swing + i * Math.PI)) * 0.08 * k;
  });
  if (body) {
    body.position.y = Math.abs(Math.sin(swing)) * 0.04 * k;
    body.rotation.x = Math.sin(swing) * 0.05 * k;
  }
}
