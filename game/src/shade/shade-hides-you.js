// Are you in the shade? Asks the patches on the ground.

/** Is this spot of ground in the shade? `inset` asks for the spot to be that far inside the patch. */
export function inShade(patches, x, z, inset = 0) {
  for (const p of patches) {
    if (x < p.x0 + inset || x > p.x1 - inset || z < p.z0 + inset || z > p.z1 - inset) continue;
    let inside = true;
    for (let i = 0, n = p.poly.length; i < n && inside; i++) {
      const a = p.poly[i], b = p.poly[(i + 1) % n];
      const ex = b[0] - a[0], ez = b[1] - a[1];
      if (ex * (z - a[1]) - ez * (x - a[0]) < inset * Math.hypot(ex, ez)) inside = false;
    }
    if (inside) return true;
  }
  return false;
}

/** How much of a small figure standing here is shaded, 0 to 1. */
export function shadeCover(patches, x, z, r = 0.2) {
  let n = inShade(patches, x, z) ? 2 : 0;
  if (inShade(patches, x + r, z)) n++;
  if (inShade(patches, x - r, z)) n++;
  if (inShade(patches, x, z + r)) n++;
  if (inShade(patches, x, z - r)) n++;
  return n / 6;
}
