// Three coppers a day. Toss one and whoever hears it land goes to look.

export const POCKET = 3;
const THROW = 7, AIR = 0.55, RINGS = 5.5;

export function tossCoin(day, at) {
  if (day.coins < 1) return;
  const who = day.who, dx = at.x - who.x, dz = at.z - who.z, d = Math.hypot(dx, dz) || 1, far = Math.min(THROW, d);
  day.coins--;
  day.flying.push({ x0: who.x, z0: who.z, x: who.x + (dx / d) * far, z: who.z + (dz / d) * far, k: 0 });
  day.say('toss', who.x, who.z);
}

export function flyCoins(day, dt) {
  day.flying = day.flying.filter((c) => {
    c.k += dt / AIR;
    if (c.k < 1) return true;
    day.noise(c.x, c.z, RINGS, 0.5, 'coin');
    return false;
  });
}
