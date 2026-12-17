// Headings, in radians.

/** Signed difference between two headings, -PI to PI. */
export function turnBetween(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Turns a warden towards a heading, no faster than `speed`. */
export function face(w, want, dt, speed) {
  const d = turnBetween(w.dir, want);
  w.dir += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
}
