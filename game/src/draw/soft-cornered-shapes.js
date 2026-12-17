// Building blocks with rounded corners, so nothing in Noon looks cut with a ruler, and the paints that cover them.
import * as THREE from './three.js';

const paints = new Map();

/** One shared matte paint per colour. */
export function paint(colour, { rough = 0.82, metal = 0, glow = 0, side = THREE.FrontSide } = {}) {
  const key = [colour, rough, metal, glow, side].join();
  if (!paints.has(key)) paints.set(key, new THREE.MeshStandardMaterial({ color: colour, roughness: rough, metalness: metal, emissive: colour, emissiveIntensity: glow, side }));
  return paints.get(key);
}

/** A box whose edges are rolled over by `r`. */
export function softBox(w, h, d, r = 0.06) {
  const geo = new THREE.BoxGeometry(w, h, d, 5, 5, 5);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const inner = [w / 2 - r, h / 2 - r, d / 2 - r], v = new THREE.Vector3(), core = new THREE.Vector3();
  const snap = (p, half, lim) => {
    // pull the grid lines next to each edge into the rolled part
    const k = Math.round((p / half) * 2.5) / 2.5;
    return Math.abs(k) >= 1 ? Math.sign(p) * half : Math.abs(k) > 0.5 ? Math.sign(p) * (lim + r * 0.45) : Math.sign(p) * lim;
  };
  for (let i = 0; i < pos.count; i++) {
    v.set(snap(pos.getX(i), w / 2, inner[0]), snap(pos.getY(i), h / 2, inner[1]), snap(pos.getZ(i), d / 2, inner[2]));
    core.set(THREE.MathUtils.clamp(v.x, -inner[0], inner[0]), THREE.MathUtils.clamp(v.y, -inner[1], inner[1]), THREE.MathUtils.clamp(v.z, -inner[2], inner[2]));
    v.sub(core);
    if (v.lengthSq() < 1e-12) v.set(nor.getX(i), nor.getY(i), nor.getZ(i));
    v.normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
    pos.setXYZ(i, core.x + v.x * r, core.y + v.y * r, core.z + v.z * r);
  }
  return geo;
}

/** A turned shape: radius and height pairs from the bottom up, spun round. */
export const turned = (profile, sides = 24) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), sides);

export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function group(...children) {
  const g = new THREE.Group();
  g.add(...children.filter(Boolean));
  return g;
}

/** Steady pseudo-random numbers, so a square looks the same every time it is built. */
export function seeded(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(colour, by) {
  const c = new THREE.Color(colour), hsl = {};
  c.getHSL(hsl);
  return `#${c.setHSL(hsl.h, hsl.s, Math.min(0.97, Math.max(0.03, hsl.l + by))).getHexString()}`;
}
