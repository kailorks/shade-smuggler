// The stone of the town: long bars of shade by morning and evening, next to none at noon.
import * as THREE from './three.js';
import { group, mesh, paint, shade, softBox, turned } from './soft-cornered-shapes.js';
import { tiledRoof } from './tiled-roofs.js';

const LIME = '#fbf3e2';

export function column() {
  const shaft = turned([[0, 0], [0.3, 0], [0.3, 0.2], [0.235, 0.28], [0.25, 1.2], [0.215, 2.35], [0.3, 2.5], [0, 2.5]]);
  return group(mesh(shaft, paint(LIME), 0.5, 0.06, 0.5), mesh(softBox(0.72, 0.14, 0.72, 0.04), paint(shade(LIME, -0.08)), 0.5, 0.07, 0.5), mesh(softBox(0.7, 0.22, 0.7, 0.05), paint(shade(LIME, -0.04)), 0.5, 2.66, 0.5));
}

export function wall(p, { roof }) {
  const g = group(mesh(softBox(p.w, 1.6, p.d, 0.06), paint('#fdf6e6'), p.w / 2, 0.8, p.d / 2), mesh(softBox(p.w + 0.02, 0.22, p.d + 0.02, 0.05), paint('#d9b98c'), p.w / 2, 0.12, p.d / 2));
  const along = p.w >= p.d, long = along ? p.w : p.d, n = Math.round(long / 0.34);
  const tile = new THREE.CylinderGeometry(0.15, 0.15, (along ? p.d : p.w) + 0.16, 10, 1);
  if (along) tile.rotateX(Math.PI / 2);
  else tile.rotateZ(Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const at = ((i + 0.5) * long) / n;
    g.add(mesh(tile, paint(shade(roof, i % 2 ? 0.03 : -0.02)), along ? at : p.w / 2, 1.62, along ? p.d / 2 : at));
  }
  return g;
}

const COATS = ['#fff4de', '#f9d9b0', '#f6c7a8', '#e7ecd9'];

export function house(p, { roof, accent, rng }) {
  const g = group(mesh(softBox(p.w, 2.5, p.d, 0.07), paint(COATS[Math.floor(rng() * 4)]), p.w / 2, 1.25, p.d / 2));
  for (let x = 0.7; x < p.w - 0.3; x += 1.1) {
    g.add(mesh(softBox(0.46, 0.66, 0.1, 0.03), paint('#4a4468'), x, 1.6, p.d));
    for (const s of [-0.34, 0.34]) g.add(mesh(softBox(0.22, 0.7, 0.06, 0.02), paint(accent), x + s, 1.6, p.d + 0.05));
    g.add(mesh(softBox(0.7, 0.14, 0.24, 0.04), paint('#c9733f'), x, 1.18, p.d + 0.1));
  }
  g.add(mesh(softBox(0.62, 1.05, 0.1, 0.05), paint(shade(accent, -0.08)), p.w / 2, 0.52, p.d));
  const top = tiledRoof(p.w + 0.36, p.d + 0.36, roof, 0.62);
  top.position.set(p.w / 2, 2.5, p.d / 2);
  g.add(top);
  return g;
}
