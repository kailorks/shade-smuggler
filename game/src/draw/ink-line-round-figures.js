// A dark or pale line round every figure, so guards and smuggler stand out from any floor.
import * as THREE from './three.js';

const inks = new Map();

function inkOf(colour, thick) {
  const key = colour + thick;
  if (inks.has(key)) return inks.get(key);
  const m = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${thick.toFixed(3)};`);
  };
  m.customProgramCacheKey = () => key;
  inks.set(key, m);
  return m;
}

export function inkLine(root, colour, thick = 0.035) {
  const list = [];
  root.traverse((m) => m.isMesh && !m.userData.bare && list.push(m));
  for (const m of list) {
    const line = new THREE.Mesh(m.geometry, inkOf(colour, thick));
    line.userData.bare = true;
    m.add(line);
  }
  return root;
}
