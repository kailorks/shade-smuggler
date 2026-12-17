// Green things: round shade under an orange tree, a hedge to kneel behind.
import * as THREE from './three.js';
import { group, mesh, paint, seeded, shade, turned } from './soft-cornered-shapes.js';

/** A ball of leaves with a lumpy skin. */
function crown(r, ink, seed, squash = 0.82) {
  const geo = new THREE.SphereGeometry(r, 40, 28), pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = Math.sin((v.x / r) * 7 + seed) * Math.sin((v.y / r) * 8 + seed * 2) * Math.sin((v.z / r) * 7.5 + seed * 3);
    v.multiplyScalar(0.98 + n * 0.12);
    pos.setXYZ(i, v.x, v.y * squash, v.z);
  }
  geo.computeVertexNormals();
  return mesh(geo, paint(ink, { rough: 0.9 }));
}

export function tree(p, { rng }) {
  const seed = rng() * 20, g = group(mesh(new THREE.CylinderGeometry(0.11, 0.17, 1.4, 10), paint('#8a5a38'), 0.5, 0.7, 0.5));
  const top = crown(1.04, shade('#5f9a3f', (rng() - 0.5) * 0.05), seed);
  top.position.set(0.5, 2, 0.5);
  g.add(top);
  const fruit = new THREE.SphereGeometry(0.1, 10, 8), dots = seeded(seed * 100);
  for (let i = 0; i < 20; i++) {
    const a = dots() * Math.PI * 2, y = dots() * 1.5 - 0.5, r = Math.sqrt(Math.max(0, 1 - (y * y) / 1.2));
    g.add(mesh(fruit, paint('#f58a1f', { rough: 0.45, glow: 0.12 }), 0.5 + Math.cos(a) * r * 1.02, 2 + y * 0.82, 0.5 + Math.sin(a) * r * 1.02));
  }
  g.add(mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 24).rotateX(Math.PI / 2), paint('#d08a5c'), 0.5, 0.06, 0.5));
  return g;
}

export function hedge(p, { rng }) {
  const w = p.w - 0.16, d = p.d - 0.16, geo = new THREE.BoxGeometry(w, 1.2, d, Math.ceil(w * 7), 8, Math.ceil(d * 7));
  const pos = geo.attributes.position, s = rng() * 9;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 9 + s) * Math.sin(y * 10 + s) * Math.sin(z * 9 + s * 2) * 0.07 - 0.02;
    const round = Math.max(0, y - 0.42) * 0.3;
    const edge = (v, half) => (Math.abs(Math.abs(v) - half) < 0.01 ? v + Math.sign(v) * (n - round) : v);
    pos.setXYZ(i, edge(x, w / 2), y + n * 0.8, edge(z, d / 2));
  }
  geo.computeVertexNormals();
  const g = group(mesh(geo, paint('#4f8f45', { rough: 0.95, side: THREE.DoubleSide }), p.w / 2, 0.62, p.d / 2));
  const bloom = new THREE.SphereGeometry(0.055, 8, 6);
  for (let i = 0; i < p.w * p.d * 5; i++) g.add(mesh(bloom, paint(rng() < 0.5 ? '#ffd9e4' : '#fff3c4'), 0.15 + rng() * (p.w - 0.3), 1.2, 0.15 + rng() * (p.d - 0.3)));
  return g;
}

export function pot(p, { rng, accent }) {
  const g = group(mesh(turned([[0, 0], [0.2, 0], [0.33, 0.42], [0.36, 0.5], [0.3, 0.52], [0.28, 0.46], [0, 0.46]]), paint('#cf6f42'), 0.5, 0, 0.5));
  g.add(mesh(new THREE.TorusGeometry(0.27, 0.03, 6, 20).rotateX(Math.PI / 2), paint(accent), 0.5, 0.28, 0.5));
  const bush = crown(0.36, '#6aa548', rng() * 9, 0.8), bloom = new THREE.SphereGeometry(0.06, 8, 6);
  bush.position.set(0.5, 0.68, 0.5);
  g.add(bush);
  for (let i = 0; i < 7; i++) g.add(mesh(bloom, paint('#f2577a'), 0.5 + Math.cos(i * 0.9) * 0.27, 0.8 + (i % 3) * 0.05, 0.5 + Math.sin(i * 0.9) * 0.27));
  return g;
}
