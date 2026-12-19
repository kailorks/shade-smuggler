// A warden's cone on the ground. Bright where he really sees you, gone where a wall stops him, and only a thin hatch
// over shade he cannot see into, so the light itself shows where it is safe.
import * as THREE from './three.js';
import { coneReach } from '../watch/cone-cut-short-by-walls.js';
import { SAFE_GLSL } from '../shade/paint-the-safe-ground.js';

const RAYS = 56;
const MOOD_INK = { beat: ['#ff8c00', 0.82], curious: ['#ff4a12', 0.84], search: ['#ff4a12', 0.8], home: ['#ff8400', 0.45], chase: ['#e8102c', 0.84] };

const vertex = `
varying vec2 ground;
void main() { ground = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const fragment = `${SAFE_GLSL}
uniform vec3 ink; uniform float strength; uniform float near; uniform float far; uniform float lamp; uniform float time; uniform float notice; uniform float wide; uniform vec2 eye; uniform vec2 gaze;
varying vec2 ground;
void main() {
  vec2 rel = ground - eye;
  float d = length(rel), side = acos(clamp(dot(rel / max(d, 0.001), gaze), -1.0, 1.0)) / wide;
  float shade = smoothstep(0.35, 0.65, shadeAt(ground)) * (1.0 - lamp);
  float seen = mix(1.0, smoothstep(near + 0.04, near - 0.04, d), shade);
  float fall = mix(1.12, 0.72, d / far);
  float rim = max(smoothstep(far - 0.14, far - 0.04, d), smoothstep(1.0 - 0.1 / max(d * wide, 0.16), 1.0, side));
  float wave = 0.5 + 0.5 * sin((d - time * 1.6) * 5.0);
  float hatch = step(0.62, fract((ground.x + ground.y) * 2.6));
  float a = strength * fall * (0.86 + 0.14 * wave) + rim * 0.5;
  float ghost = hatch * 0.1 + rim * 0.34;
  a = mix(ghost, a, seen);
  // doubt fills the cone from his feet outwards
  float fill = smoothstep(notice * far + 0.05, notice * far - 0.05, d) * step(0.02, notice);
  vec3 c = mix(ink, vec3(0.91, 0.06, 0.17), fill * 0.75);
  gl_FragColor = vec4(c, clamp(a + fill * seen * 0.18, 0.0, 0.92) * smoothstep(0.05, 0.35, d));
  #include <colorspace_fragment>
}`;

export class ConeOnTheGround {
  constructor(safe, lift) {
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array((RAYS + 2) * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setIndex(Array.from({ length: RAYS }, (_, i) => [0, i + 2, i + 1]).flat());
    this.ink = new THREE.Color();
    this.uniforms = { safeGround: { value: safe.texture }, ink: { value: this.ink }, strength: { value: 0.5 }, near: { value: 2 }, far: { value: 6 }, lamp: { value: 0 }, time: { value: 0 }, notice: { value: 0 }, wide: { value: 0.5 }, eye: { value: new THREE.Vector2() }, gaze: { value: new THREE.Vector2() } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.lift = lift;
  }

  update(w, eyes, time) {
    const { rule } = w, u = this.uniforms;
    this.mesh.visible = !rule.device && !rule.blind && !w.asleep;
    if (!this.mesh.visible) return;
    const reach = coneReach(eyes, { x: w.x, z: w.z, dir: w.dir, half: rule.half, far: rule.far }, RAYS);
    this.pos.set([w.x, this.lift, w.z]);
    for (let i = 0; i <= RAYS; i++) {
      const a = w.dir + ((i / RAYS) * 2 - 1) * rule.half, d = reach[i];
      this.pos.set([w.x + Math.cos(a) * d, this.lift, w.z + Math.sin(a) * d], (i + 1) * 3);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    const [ink, strength] = MOOD_INK[w.mood];
    this.ink.set(ink);
    u.eye.value.set(w.x, w.z);
    u.gaze.value.set(Math.cos(w.dir), Math.sin(w.dir));
    u.strength.value = strength;
    u.near.value = rule.near;
    u.far.value = rule.far;
    u.lamp.value = rule.near === rule.far ? 1 : 0;
    u.time.value = time;
    u.notice.value = w.mood === 'chase' ? 0 : w.notice;
    u.wide.value = rule.half;
  }
}
