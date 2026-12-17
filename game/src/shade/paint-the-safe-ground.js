// The shade patches painted white on black, seen from straight above. The cones read it to fade where a look stops,
// and the ground reads it to draw the line where safety begins.
import { CanvasTexture, LinearFilter, NoColorSpace } from '../draw/three.js';
import { DEEP, WIDE } from '../town/read-a-hand-laid-square.js';

export const PAD = 2;
const PX = 52;

export function safeGround() {
  const canvas = document.createElement('canvas');
  canvas.width = (WIDE + PAD * 2) * PX;
  canvas.height = (DEEP + PAD * 2) * PX;
  const texture = new CanvasTexture(canvas);
  Object.assign(texture, { minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false, colorSpace: NoColorSpace, flipY: false });
  return { canvas, texture, pen: canvas.getContext('2d') };
}

export function paintSafeGround({ canvas, texture, pen }, patches) {
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.setTransform(PX, 0, 0, PX, PAD * PX, PAD * PX);
  pen.fillStyle = '#fff';
  for (const { poly } of patches) {
    pen.beginPath();
    poly.forEach(([x, z], i) => (i ? pen.lineTo(x, z) : pen.moveTo(x, z)));
    pen.fill();
  }
  texture.needsUpdate = true;
}

/** GLSL: how shaded the ground is at a spot, 0 to 1. */
export const SAFE_GLSL = `
uniform sampler2D safeGround;
float shadeAt(vec2 p) { return texture2D(safeGround, (p + ${PAD.toFixed(1)}) / vec2(${(WIDE + PAD * 2).toFixed(1)}, ${(DEEP + PAD * 2).toFixed(1)})).r; }
`;
