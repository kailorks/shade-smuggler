// Canvas, camera and lens: the whole square in one picture, seen from above and a little to the south.
import * as THREE from './three.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';

const TILT = (59 * Math.PI) / 180; // how steeply the camera looks down
const LENS = 15;

export function setUpStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#c98f5c');
  const camera = new THREE.PerspectiveCamera(LENS, 1.6, 20, 320);
  return { renderer, scene, camera, width: 1280, height: 800, margins: { top: 104, bottom: 160, side: 6, panel: 250 } };
}

/** Fits the square between the bars at the top and bottom of the screen. */
export function frameSquare(stage, width, height) {
  const { camera, renderer, margins } = stage;
  Object.assign(stage, { width, height });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  const corners = [[-0.7, 0, DEEP + 0.35], [WIDE + 0.7, 0, DEEP + 0.35], [-0.2, 2.3, -0.2], [WIDE + 0.2, 2.3, -0.2]].map((p) => new THREE.Vector3(...p));
  const scale = height / 800;
  const room = width - margins.panel * scale; // the watch panel takes the right-hand side
  camera.aspect = room / height;
  const want = { x: 1 - (2 * margins.side * scale) / room, top: 1 - (2 * margins.top * scale) / height, low: -1 + (2 * margins.bottom * scale) / height };
  let far = 60, aimZ = DEEP / 2;
  const at = new THREE.Vector3();
  for (let i = 0; i < 60; i++) {
    camera.position.set(WIDE / 2, Math.sin(TILT) * far, aimZ + Math.cos(TILT) * far);
    camera.lookAt(WIDE / 2, 0, aimZ);
    camera.updateMatrixWorld();
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    let x = 0, top = -9, low = 9;
    for (const c of corners) {
      at.copy(c).project(camera);
      x = Math.max(x, Math.abs(at.x));
      top = Math.max(top, at.y);
      low = Math.min(low, at.y);
    }
    const grow = Math.max(x / want.x, (top - low) / (want.top - want.low));
    far *= 1 + (grow - 1) * 0.7;
    aimZ -= ((top + low) / 2 - (want.top + want.low) / 2) * far * 0.22;
  }
  // the same lens over the whole screen, slid left so the square sits beside the panel
  camera.aspect = width / height;
  camera.setViewOffset(width, height, (margins.panel * scale) / 2, 0, width, height);
  camera.updateProjectionMatrix();
}

/** Where a spot in the square falls on the screen, in pixels. */
export function toScreen(stage, x, y, z) {
  const p = new THREE.Vector3(x, y, z).project(stage.camera);
  return [((p.x + 1) / 2) * stage.width, ((1 - p.y) / 2) * stage.height];
}

/** The spot on the ground under a screen point. */
export function toGround(stage, px, py) {
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((px / stage.width) * 2 - 1, 1 - (py / stage.height) * 2), stage.camera);
  const { origin: o, direction: d } = ray.ray, k = -o.y / d.y;
  return { x: o.x + d.x * k, z: o.z + d.z * k };
}
