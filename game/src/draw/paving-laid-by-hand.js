// The floor of a square: worn slabs, a patterned border, and each district's own inlay in the middle.
import * as THREE from './three.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';
import { mesh, seeded, shade } from './soft-cornered-shapes.js';
import { INLAYS } from './inlays-of-the-eight-districts.js';
import { SAFE_GLSL } from '../shade/paint-the-safe-ground.js';

const PX = 96;

function slabs(pen, district, rng) {
  const { stone, grout } = district;
  pen.fillStyle = grout;
  pen.fillRect(0, 0, WIDE, DEEP);
  for (let z = 0; z < DEEP; z++) {
    for (let x = 0; x < WIDE; x++) {
      const cut = rng() < 0.16 ? 2 : 1;
      for (let i = 0; i < cut; i++) {
        pen.fillStyle = shade(stone, (rng() - 0.5) * 0.055);
        pen.beginPath();
        pen.roundRect(x + i / cut + 0.022, z + 0.022, 1 / cut - 0.044, 0.956, 0.07);
        pen.fill();
      }
      if (rng() < 0.12) {
        pen.strokeStyle = grout;
        pen.lineWidth = 0.022;
        pen.beginPath();
        pen.moveTo(x + rng(), z + 0.04);
        pen.lineTo(x + rng(), z + 0.4 + rng() * 0.3);
        pen.stroke();
      }
    }
  }
}

function border(pen, district) {
  const { accent, cloth } = district;
  pen.fillStyle = shade(accent, 0.1);
  for (const [x, z, w, d] of [[0, 0, WIDE, 0.36], [0, DEEP - 0.36, WIDE, 0.36], [0, 0, 0.36, DEEP], [WIDE - 0.36, 0, 0.36, DEEP]]) pen.fillRect(x, z, w, d);
  pen.fillStyle = cloth[1];
  const diamond = (x, z) => {
    pen.beginPath();
    pen.moveTo(x - 0.15, z);
    pen.lineTo(x, z - 0.13);
    pen.lineTo(x + 0.15, z);
    pen.lineTo(x, z + 0.13);
    pen.fill();
  };
  for (let x = 0.5; x < WIDE; x += 0.5) {
    diamond(x, 0.18);
    diamond(x, DEEP - 0.18);
  }
  for (let z = 0.5; z < DEEP; z += 0.5) {
    diamond(0.18, z);
    diamond(WIDE - 0.18, z);
  }
}

/** Soft dark where things meet the floor, so nothing floats. */
function contact(pen, pieces) {
  for (const p of pieces) {
    if (p.kind === 'sail' || p.kind === 'laundry' || p.kind === 'water') continue;
    for (let i = 0; i < 4; i++) {
      pen.fillStyle = 'rgba(70,40,60,0.07)';
      const g = 0.02 + i * 0.05;
      pen.beginPath();
      pen.roundRect(p.x - g, p.z - g, p.w + g * 2, p.d + g * 2, 0.25);
      pen.fill();
    }
  }
}

/** A pale line where sun turns to shade: one side of it you are seen, the other you are not. */
function drawTheSafeLine(mat, safe) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.safeGround = { value: safe.texture };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 onFloor;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonFloor = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 onFloor;\n${SAFE_GLSL}`).replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float m = shadeAt(onFloor);
      float l = max(abs(shadeAt(onFloor + vec2(0.05, 0.0)) - shadeAt(onFloor - vec2(0.05, 0.0))), abs(shadeAt(onFloor + vec2(0.0, 0.05)) - shadeAt(onFloor - vec2(0.0, 0.05))));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.5, 0.46, 0.82), m * 0.9);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.72, 0.86, 1.0), l * 0.85);`);
  };
}

export function layPaving(place, pieces, safe) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDE * PX;
  canvas.height = DEEP * PX;
  const pen = canvas.getContext('2d');
  pen.scale(PX, PX);
  slabs(pen, place.district, seeded(place.id * 977 + 5));
  INLAYS[place.district.key]?.(pen, place.district, place.n);
  border(pen, place.district);
  contact(pen, pieces);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
  drawTheSafeLine(mat, safe);
  const floor = mesh(new THREE.PlaneGeometry(WIDE, DEEP), mat, WIDE / 2, 0, DEEP / 2);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  return floor;
}
