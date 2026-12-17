// Market furniture: what you crouch behind.
import * as THREE from './three.js';
import { group, mesh, paint, shade, softBox, turned } from './soft-cornered-shapes.js';

const WOOD = '#b9793f', DARK = '#8a5228';
const FRUIT = ['#f5c518', '#f08a24', '#d8432f', '#8fb83c', '#b03a6a'];

function awning(w, d, cloth) {
  const g = new THREE.Group(), strips = Math.round(w / 0.42);
  for (let i = 0; i < strips; i++) {
    const s = mesh(softBox(w / strips + 0.004, 0.07, d, 0.02), paint(i % 2 ? cloth[1] : cloth[0]), -w / 2 + (w * (i + 0.5)) / strips, 0, 0);
    const lip = mesh(softBox(w / strips + 0.004, 0.2, 0.05, 0.02), s.material, s.position.x, -0.1, d / 2);
    g.add(s, lip);
  }
  g.rotation.x = 0.2;
  return g;
}

export function stall(p, { cloth, rng }) {
  const g = new THREE.Group(), cx = p.w / 2;
  g.add(mesh(softBox(p.w - 0.1, 0.84, 0.78, 0.05), paint(WOOD), cx, 0.42, 0.5));
  for (let i = 0; i < p.w * 2; i++) g.add(mesh(softBox(0.05, 0.7, 0.04, 0.01), paint(DARK), 0.25 + i * 0.5, 0.42, 0.9));
  const ball = new THREE.SphereGeometry(0.105, 10, 8);
  for (let i = 0; i < p.w; i++) {
    const ink = FRUIT[Math.floor(rng() * FRUIT.length)];
    g.add(mesh(softBox(0.86, 0.16, 0.66, 0.03), paint(shade(WOOD, 0.1)), 0.5 + i, 0.9, 0.5));
    for (let k = 0; k < 12; k++) g.add(mesh(ball, paint(ink, { rough: 0.5 }), 0.2 + i + (k % 4) * 0.2, 0.98 + (k % 3) * 0.02, 0.3 + Math.floor(k / 4) * 0.2));
  }
  const pole = new THREE.CylinderGeometry(0.035, 0.035, 1.7, 8);
  for (const x of [0, p.w]) for (const z of [0, 1.02]) g.add(mesh(pole, paint(DARK), x, 0.85, z));
  const top = awning(p.w + 0.3, 1.24, cloth);
  top.position.set(cx, 1.7, 0.51);
  g.add(top);
  return g;
}

export function crate(p, { rng }) {
  const g = group(mesh(softBox(0.84, 1.02, 0.84, 0.04), paint(shade(WOOD, (rng() - 0.5) * 0.06)), 0.5, 0.52, 0.5));
  for (const y of [0.1, 0.94]) g.add(mesh(softBox(0.9, 0.13, 0.9, 0.03), paint(DARK), 0.5, y, 0.5));
  for (const x of [0.1, 0.9]) for (const z of [0.1, 0.9]) g.add(mesh(softBox(0.12, 1.02, 0.12, 0.03), paint(DARK), x, 0.52, z));
  const lid = mesh(softBox(0.5, 0.03, 0.12, 0.01), paint(WOOD), 0.5, 1.04, 0.5);
  lid.rotation.y = 0.7;
  g.add(lid);
  return g;
}

export function barrel() {
  const body = turned([[0, 0], [0.31, 0], [0.37, 0.3], [0.385, 0.5], [0.37, 0.72], [0.31, 1], [0.27, 1], [0.27, 0.95], [0, 0.95]]);
  const hoop = (y, r) => mesh(new THREE.TorusGeometry(r, 0.022, 6, 24).rotateX(Math.PI / 2), paint('#5b5a62', { metal: 0.5, rough: 0.5 }), 0.5, y, 0.5);
  return group(mesh(body, paint('#a9652f'), 0.5, 0, 0.5), hoop(0.2, 0.36), hoop(0.8, 0.36));
}
