// Parasols are the loot and the tool. Open one where you stand: a round of shade that leans with the sun. Open it
// again from close by to fold it up and take it along.

export const parasolSolid = (p) => ({ shape: 'drum', x: p.x, z: p.z, r: 1.2, y0: 1.5, y1: 1.62, high: true });

export const parasolInReach = (day) => day.opened.findIndex((p) => Math.hypot(p.x - day.who.x, p.z - day.who.z) < 1);

export function useParasol(day) {
  const { x, z } = day.who, near = parasolInReach(day);
  if (near >= 0) {
    day.held.push(day.opened.splice(near, 1)[0].dye);
    day.say('fold', x, z);
  } else if (day.held.length) {
    day.opened.push({ x, z, dye: day.held.pop() });
    day.say('open', x, z);
  } else return;
  day.recast();
}
