// A warden's eyes: rays against the things that block a look, and the outline of what a warden's cone really reaches.

const blocksLook = (s) => s.look !== false && s.y0 < 1 && s.y1 >= 1;

export const lookBlockers = (solids) => solids.filter(blocksLook);

/** Distance along a ray to the first blocker, at most `far`. (dx, dz) is a unit vector. */
export function castLook(blockers, ox, oz, dx, dz, far) {
  let best = far;
  for (const s of blockers) {
    if (s.shape === 'box') {
      let near = 0, away = best;
      if (Math.abs(dx) < 1e-9) {
        if (ox < s.x0 || ox > s.x1) continue;
      } else {
        const a = (s.x0 - ox) / dx, b = (s.x1 - ox) / dx;
        near = Math.max(near, Math.min(a, b));
        away = Math.min(away, Math.max(a, b));
      }
      if (Math.abs(dz) < 1e-9) {
        if (oz < s.z0 || oz > s.z1) continue;
      } else {
        const a = (s.z0 - oz) / dz, b = (s.z1 - oz) / dz;
        near = Math.max(near, Math.min(a, b));
        away = Math.min(away, Math.max(a, b));
      }
      if (near <= away && near < best) best = near;
    } else {
      const lx = s.x - ox, lz = s.z - oz;
      const along = lx * dx + lz * dz;
      const off = lx * lx + lz * lz - along * along;
      if (along <= 0 || off > s.r * s.r) continue;
      const hit = along - Math.sqrt(s.r * s.r - off);
      if (hit < best) best = Math.max(0, hit);
    }
  }
  return best;
}

export function canSee(blockers, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const d = Math.hypot(dx, dz);
  return d < 1e-6 || castLook(blockers, ax, az, dx / d, dz / d, d) >= d - 0.02;
}

/** The cone as it falls on the ground: one reach per ray, cut short by walls, stalls and hedges. */
export function coneReach(blockers, eye, rays) {
  const out = new Float32Array(rays + 1);
  for (let i = 0; i <= rays; i++) {
    const a = eye.dir + (i / rays * 2 - 1) * eye.half;
    out[i] = castLook(blockers, eye.x, eye.z, Math.cos(a), Math.sin(a), eye.far);
  }
  return out;
}
