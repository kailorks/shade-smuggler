// The light itself: gold and low at either end of the day, white overhead at noon, violet in the shade.
import * as THREE from './three.js';
import { DAWN, DUSK, sunAt } from '../shade/the-sun-crosses-the-day.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';

const LOW = new THREE.Color('#ffb765'), HIGH = new THREE.Color('#fff3da');
const SKY_LOW = new THREE.Color('#a38ff5'), SKY_HIGH = new THREE.Color('#9fb0fa');

export function hangTheSun(scene) {
  const sun = new THREE.DirectionalLight('#fff', 3.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(3072, 3072);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2.2;
  sun.target.position.set(WIDE / 2, 0, DEEP / 2);
  const sky = new THREE.HemisphereLight('#93b4f2', '#d9a679', 1.25);
  scene.add(sun, sun.target, sky);
  return { sun, sky };
}

export function moveTheSun({ sun, sky }, t) {
  const s = sunAt(t), k = (t - DAWN) / (DUSK - DAWN), high = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, k))), 0.7);
  sun.position.set(WIDE / 2 + s.x * 45, s.y * 45, DEEP / 2 + s.z * 45);
  sun.color.lerpColors(LOW, HIGH, high);
  sun.intensity = 2.9 + 0.3 * high;
  sky.color.lerpColors(SKY_LOW, SKY_HIGH, high);
  sky.intensity = 2.1;
}
