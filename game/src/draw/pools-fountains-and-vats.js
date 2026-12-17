// Water and dye: you cannot cross them, but wardens see straight over.
import * as THREE from './three.js';
import { group, mesh, paint, shade, softBox, turned } from './soft-cornered-shapes.js';

const clock = { value: 0 };
export const stirWater = (secs) => (clock.value = secs);

function waterPaint(ink) {
  const m = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.25 });
  m.onBeforeCompile = (s) => {
    s.uniforms.time = clock;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wet;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwet = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 wet;\nuniform float time;').replace('#include <color_fragment>', `#include <color_fragment>
      float a = sin(wet.x * 5.0 + sin(wet.y * 3.0 + time) * 1.4 + time) * sin(wet.y * 6.0 + sin(wet.x * 2.6 - time * 0.8) * 1.6);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.98, 1.0), smoothstep(0.72, 0.95, a) * 0.6);`);
  };
  return m;
}

const flat = (geo, mat, x, y, z) => {
  const m = mesh(geo.rotateX(-Math.PI / 2), mat, x, y, z);
  m.castShadow = false;
  return m;
};

export function water(p, { district }) {
  const bath = district.key === 'baths', rim = paint(bath ? '#fdf7e6' : '#c9a274');
  const g = group(flat(new THREE.PlaneGeometry(p.w, p.d), waterPaint(bath ? '#43c3cf' : '#2a86c4'), p.w / 2, 0.035, p.d / 2));
  for (const [w, d, x, z] of [[p.w + 0.2, 0.16, p.w / 2, 0], [p.w + 0.2, 0.16, p.w / 2, p.d], [0.16, p.d, 0, p.d / 2], [0.16, p.d, p.w, p.d / 2]]) g.add(mesh(softBox(w, 0.12, d, 0.03), rim, x, 0.06, z));
  return g;
}

export function fountain(p, { accent }) {
  const r = p.w * 0.48, x = p.w / 2, z = p.d / 2, stone = paint('#fbf1dc');
  return group(
    mesh(turned([[0, 0], [r, 0], [r, 0.42], [r - 0.06, 0.5], [r - 0.2, 0.48], [r - 0.22, 0.3], [0, 0.3]], 40), stone, x, 0, z),
    mesh(new THREE.TorusGeometry(r, 0.045, 6, 40).rotateX(Math.PI / 2), paint(accent), x, 0.24, z),
    flat(new THREE.CircleGeometry(r - 0.2, 32), waterPaint('#3aaed0'), x, 0.4, z),
    mesh(turned([[0, 0], [0.2, 0], [0.12, 0.5], [0.1, 1.1], [0.46, 1.3], [0.5, 1.4], [0.1, 1.36], [0.08, 1.8], [0, 1.9]]), stone, x, 0, z),
  );
}

const DYES = ['#c43d6b', '#2f6fae', '#e9a820', '#3d9970', '#7a4fb0', '#d8582a'];

export function vat(p, { rng }) {
  const ink = DYES[Math.floor(rng() * DYES.length)];
  const stick = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), paint(shade('#8a5228', 0.05)), 0.62, 0.9, 0.45);
  stick.rotation.z = -0.5;
  return group(
    mesh(turned([[0, 0], [0.4, 0], [0.47, 0.66], [0.47, 0.74], [0.4, 0.74], [0.38, 0.62], [0, 0.62]], 28), paint('#c8854f'), 0.5, 0, 0.5),
    mesh(new THREE.TorusGeometry(0.45, 0.03, 6, 28).rotateX(Math.PI / 2), paint('#6a4a3a'), 0.5, 0.4, 0.5),
    flat(new THREE.CircleGeometry(0.4, 28), paint(ink, { rough: 0.2, glow: 0.15 }), 0.5, 0.66, 0.5),
    stick,
  );
}
