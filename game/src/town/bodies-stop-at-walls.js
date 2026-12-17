// Feet: what a body cannot walk through, and how it slides along it.

/** Things a body cannot walk through. */
export const footBlockers = (solids) => solids.filter((s) => !s.high && !s.open && s.y0 < 0.5);

/** Pushes a round body out of everything solid. Returns the corrected spot. */
export function pushOut(blockers, x, z, r) {
  for (let pass = 0; pass < 2; pass++) {
    for (const s of blockers) {
      if (s.shape === 'box') {
        const nx = Math.min(s.x1, Math.max(s.x0, x)), nz = Math.min(s.z1, Math.max(s.z0, z));
        const dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz);
        if (d >= r) continue;
        if (d > 1e-6) {
          x = nx + (dx / d) * r;
          z = nz + (dz / d) * r;
        } else {
          const gaps = [[x - s.x0, -1, 0], [s.x1 - x, 1, 0], [z - s.z0, 0, -1], [s.z1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
          x += gaps[1] * (gaps[0] + r);
          z += gaps[2] * (gaps[0] + r);
        }
      } else {
        const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz) || 1e-6;
        if (d >= s.r + r) continue;
        x = s.x + (dx / d) * (s.r + r);
        z = s.z + (dz / d) * (s.r + r);
      }
    }
  }
  return [x, z];
}
