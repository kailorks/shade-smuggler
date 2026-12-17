// Cloth overhead makes shade to walk in; cloth on a line hides you though you can walk right through.
import * as THREE from './three.js';
import { group, mesh, paint } from './soft-cornered-shapes.js';

function striped(cloth) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const pen = c.getContext('2d');
  pen.fillStyle = cloth[1];
  pen.fillRect(0, 0, 64, 64);
  pen.fillStyle = cloth[0];
  pen.fillRect(0, 0, 32, 64);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function sail(p, { cloth }) {
  const geo = new THREE.PlaneGeometry(p.w, p.d, 16, 16).rotateX(-Math.PI / 2), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / p.w, v = pos.getZ(i) / p.d;
    pos.setY(i, -0.22 * (1 - 4 * u * u) * (1 - 4 * v * v));
  }
  geo.computeVertexNormals();
  const map = striped(cloth);
  map.repeat.set(p.w, p.d);
  const g = group(mesh(geo, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.9, transparent: true, opacity: 0.62, depthWrite: false }), p.w / 2, 2.06, p.d / 2));
  const pole = new THREE.CylinderGeometry(0.045, 0.05, 2.15, 8);
  for (const x of [0, p.w]) for (const z of [0, p.d]) g.add(mesh(pole, paint('#8a5228'), x, 1.07, z));
  return g;
}

const WASH = ['#ffffff', '#c43d6b', '#2f7fb5', '#f2c230', '#ffffff', '#5f9a3f', '#e4572e'];

export function laundry(p, { rng }) {
  const g = group(mesh(new THREE.CylinderGeometry(0.015, 0.015, p.w, 5).rotateZ(Math.PI / 2), paint('#5b4636'), p.w / 2, 2, 0.5));
  for (const x of [0, p.w]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 8), paint('#8a5228'), x, 1.05, 0.5));
  const n = Math.round(p.w / 0.8), w = p.w / n, from = Math.floor(rng() * WASH.length);
  for (let i = 0; i < n; i++) {
    const geo = new THREE.PlaneGeometry(w * 0.97, 1.62, 10, 6), pos = geo.attributes.position, s = rng() * 6;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 9 + s) * 0.045 * (1 - pos.getY(k)));
    geo.computeVertexNormals();
    g.add(mesh(geo, paint(WASH[(from + i) % WASH.length], { side: THREE.DoubleSide, rough: 0.95 }), w * (i + 0.5), 1.18, 0.5));
  }
  return g;
}
