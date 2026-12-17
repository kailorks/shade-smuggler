// A small studio: one warden of a kind, on his own, in good light.
import * as THREE from './three.js';
import { KINDS } from '../watch/seven-kinds-of-warden.js';
import { loadBundle, makeSmuggler } from './the-smuggler.js';
import { makeFigure } from './wardens-of-every-kind.js';

const done = {};
let studio;

function openStudio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(360, 360);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff0d0', 3.4), camera = new THREE.PerspectiveCamera(24, 1, 1, 30);
  sun.position.set(4, 6, 5);
  scene.add(sun, new THREE.HemisphereLight('#a9bcff', '#e0b080', 1.5));
  return { renderer, scene, camera };
}

export function portraitOf(kind) {
  if (done[kind]) return done[kind];
  studio ??= openStudio();
  const { renderer, scene, camera } = studio, f = kind === 'you' ? makeSmuggler() : makeFigure({ kind, rule: KINDS[kind] }, 1), tall = kind === 'assessor' ? 2.5 : kind === 'hound' ? 1.5 : kind === 'warden' || kind === 'lookout' ? 2.15 : 1.95;
  if (kind === 'you') loadBundle(f, [1, 2, 3]);
  f.rotation.y = -0.75;
  scene.add(f);
  camera.position.set(0, tall * 0.9, tall * 2.75);
  camera.lookAt(0, tall * 0.46, 0);
  renderer.render(scene, camera);
  done[kind] = renderer.domElement.toDataURL();
  f.removeFromParent();
  return done[kind];
}
