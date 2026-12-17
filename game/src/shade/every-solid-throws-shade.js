// The shade each solid thing throws on the ground, as one convex patch. The same patches hide you and paint the
// safe ground, so what you see is the rule.
import { shadeLean } from './the-sun-crosses-the-day.js';

function convexHull(points) {
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(points), ...half(points.slice().reverse())];
}

const ROUND = Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * Math.PI * 2), Math.sin((i / 14) * Math.PI * 2)]);

/** The shade of one solid as a convex polygon on the ground. */
export function shadeOf(solid, lean) {
  const pts = [];
  if (solid.shape === 'box') {
    for (const y of [solid.y0, solid.y1]) {
      for (const x of [solid.x0, solid.x1]) for (const z of [solid.z0, solid.z1]) pts.push([x + lean.x * y, z + lean.z * y]);
    }
  } else if (solid.shape === 'drum') {
    for (const y of [solid.y0, solid.y1]) for (const [c, s] of ROUND) pts.push([solid.x + c * solid.r + lean.x * y, solid.z + s * solid.r + lean.z * y]);
  } else {
    const mid = (solid.y0 + solid.y1) / 2, tall = (solid.y1 - solid.y0) / 2;
    for (const k of [-0.9, -0.5, 0, 0.5, 0.9]) {
      const r = solid.r * Math.sqrt(1 - k * k), y = mid + k * tall;
      for (const [c, s] of ROUND) pts.push([solid.x + c * r + lean.x * y, solid.z + s * r + lean.z * y]);
    }
  }
  const poly = convexHull(pts);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of poly) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }
  return { poly, x0, x1, z0, z1 };
}

/** Every patch of shade on the ground at minute t. */
export function castShade(solids, t) {
  const lean = shadeLean(t);
  return solids.filter((s) => s.shades !== false).map((s) => shadeOf(s, lean));
}
