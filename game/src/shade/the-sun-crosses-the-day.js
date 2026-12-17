// Where the sun stands over the town of Noon at a given minute, and which way shade leans.

export const DAWN = 360;
export const DUSK = 1080;
const DEG = Math.PI / 180;

/** Unit vector pointing from the ground to the sun at minute t (x east, y up, z south). */
export function sunAt(t) {
  const k = Math.min(1, Math.max(0, (t - DAWN) / (DUSK - DAWN)));
  const around = (16 + 148 * k) * DEG;
  const up = (17 + 30 * Math.sin(Math.PI * k)) * DEG;
  return { x: Math.cos(around) * Math.cos(up), y: Math.sin(up), z: Math.sin(around) * Math.cos(up) };
}

/** How far the shade of a point one tile high falls, east and south. */
export function shadeLean(t) {
  const s = sunAt(t);
  return { x: -s.x / s.y, z: -s.z / s.y };
}

export const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
