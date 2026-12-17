// The houses that close the square in, and the street beyond.
import * as THREE from './three.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';
import { group, mesh, paint, seeded, shade, softBox } from './soft-cornered-shapes.js';
import { tiledRoof } from './tiled-roofs.js';

const COATS = ['#fff1d6', '#f8cf9c', '#f4b79a', '#e3ead6', '#f6dd9a', '#eac4b4'];

function door(g, d, x, coat) {
  g.add(mesh(softBox(0.7, 1.35, 0.12, 0.06), paint(d.accent), x, 0.68, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), paint(shade(coat, -0.14)), x, 1.36, 0));
}

function windowBox(g, d, x, i) {
  g.add(mesh(softBox(0.44, 0.7, 0.1, 0.03), paint('#51496f'), x, 1.3, 0));
  for (const s of [-0.33, 0.33]) g.add(mesh(softBox(0.22, 0.76, 0.08, 0.02), paint(d.cloth[i % 2 ? 0 : 2]), x + s, 1.3, 0.04));
  g.add(mesh(softBox(0.72, 0.13, 0.22, 0.04), paint('#c9733f'), x, 0.88, 0.1));
  const bloom = new THREE.SphereGeometry(0.09, 8, 6);
  for (let k = 0; k < 4; k++) g.add(mesh(bloom, paint(k % 2 ? '#e84a6f' : '#5f9a3f'), x - 0.24 + k * 0.16, 1, 0.12));
}

function northRow(g, d, rng) {
  for (let x = -1.2; x < WIDE + 1.1; ) {
    const left = WIDE + 1.2 - x, w = left < 4.4 ? left : 2.4 + rng() * 1.8, h = 2.2 + rng() * 0.4, coat = COATS[Math.floor(rng() * COATS.length)];
    g.add(mesh(softBox(w, h, 2, 0.06), paint(coat), x + w / 2, h / 2, -1));
    const n = Math.max(1, Math.floor(w / 1.1));
    for (let i = 0; i < n; i++) {
      const at = x + (w * (i + 0.5)) / n;
      if (i === Math.floor(n / 2) && rng() < 0.6) door(g, d, at, coat);
      else windowBox(g, d, at, i);
    }
    const top = tiledRoof(w + 0.1, 2.6, shade(d.roof, (rng() - 0.5) * 0.06), 0.55);
    top.position.set(x + w / 2, h, -1);
    g.add(top);
    x += w;
  }
}

function sideWall(g, d, x) {
  g.add(mesh(softBox(1.2, 1.8, DEEP + 3, 0.06), paint('#fdeccb'), x, 0.9, DEEP / 2 - 0.5));
  const tile = new THREE.CylinderGeometry(0.16, 0.16, 1.36, 8).rotateZ(Math.PI / 2);
  for (let i = 0; i < 38; i++) g.add(mesh(tile, paint(shade(d.roof, i % 2 ? 0.03 : -0.02)), x, 1.82, -1.9 + i * 0.34));
}

export function closeInTheSquare(place) {
  const g = new THREE.Group(), d = place.district;
  northRow(g, d, seeded(place.id * 131 + 7));
  sideWall(g, d, -0.6);
  sideWall(g, d, WIDE + 0.6);
  g.add(mesh(softBox(WIDE + 2.4, 0.42, 0.4, 0.06), paint('#fff1d2'), WIDE / 2, 0.21, DEEP + 0.2));
  const knob = new THREE.SphereGeometry(0.19, 14, 10);
  for (let x = 0; x <= WIDE; x += 2) g.add(mesh(knob, paint(d.accent), x, 0.55, DEEP + 0.2));
  const street = mesh(new THREE.PlaneGeometry(90, 40).rotateX(-Math.PI / 2), paint(shade(d.stone, -0.16)), WIDE / 2, -0.05, 8);
  street.castShadow = false;
  return group(g, street);
}
