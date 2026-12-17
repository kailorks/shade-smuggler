// A standing post: he never leaves his box, only his gaze goes from side to side, by the clock like any beat.

export function layWatch(x, z, dir, swing, period, offset = 0) {
  return { still: true, x, z, dir, swing, period, offset };
}

/** Where he looks, `k` of the way through his sweep. He rests a moment at each end. */
export function gazeAt(post, k) {
  const there = k < 0.5 ? k * 2 : 2 - k * 2;
  const e = Math.min(1, Math.max(0, there * 1.3 - 0.15));
  return { x: post.x, z: post.z, dir: post.dir + (e * e * (3 - 2 * e) * 2 - 1) * post.swing, walking: false };
}
