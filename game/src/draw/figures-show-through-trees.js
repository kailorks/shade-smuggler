// Nobody is ever lost behind a tree or a roof: whatever hides a figure, his outline shows through it in his own colour.
import * as THREE from './three.js';

const NEARER = '2.0'; // only what stands this far in front of him counts as hiding him, never his own hat

export function seenThrough(root, colour) {
  const ghost = new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.62, depthFunc: THREE.GreaterDepth, depthWrite: false, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
  ghost.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${NEARER}, 0.0));
      gl_Position.z = nearer.z / nearer.w * gl_Position.w;`);
  };
  const solid = [];
  root.traverse((m) => m.isMesh && !m.userData.bare && solid.push(m));
  for (const m of solid) {
    const twin = new THREE.Mesh(m.geometry, ghost);
    twin.userData.bare = true;
    twin.renderOrder = 8;
    m.add(twin);
  }
  return root;
}
