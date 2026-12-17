// Bakes everything in a square that never moves into one mesh per paint, so a busy market still draws quickly.
import * as THREE from './three.js';

export function bakeStill(root, keep = []) {
  root.updateMatrixWorld(true);
  const piles = new Map(), moving = new Set(keep.flatMap((k) => { const l = []; k.traverse((n) => l.push(n)); return l; }));
  root.traverse((m) => {
    if (!m.isMesh || moving.has(m)) return;
    const key = m.material.uuid + m.castShadow;
    if (!piles.has(key)) piles.set(key, { material: m.material, cast: m.castShadow, parts: [] });
    piles.get(key).parts.push(m);
  });
  const baked = new THREE.Group();
  for (const { material, cast, parts } of piles.values()) {
    const flat = parts.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      return g.applyMatrix4(m.matrixWorld);
    });
    const whole = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      if (!flat.every((g) => g.attributes[name])) continue;
      const all = new Float32Array(flat.reduce((n, g) => n + g.attributes[name].count * size, 0));
      let at = 0;
      for (const g of flat) {
        all.set(g.attributes[name].array, at);
        at += g.attributes[name].count * size;
      }
      whole.setAttribute(name, new THREE.BufferAttribute(all, size));
    }
    flat.forEach((g) => g.dispose());
    const m = new THREE.Mesh(whole, material);
    m.castShadow = cast;
    m.receiveShadow = true;
    baked.add(m);
    parts.forEach((p) => p.removeFromParent());
  }
  root.add(baked);
}
