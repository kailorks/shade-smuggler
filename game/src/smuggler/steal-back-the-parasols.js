// The town's parasols, locked up by the Duke's tax men. Touch one and it is yours; the gate opens when you hold them all.

export function stealParasols(day) {
  for (const p of day.loot) {
    if (p.taken || Math.hypot(p.x - day.who.x, p.z - day.who.z) > 0.62) continue;
    p.taken = true;
    day.held.push(p.dye);
    day.say('steal', p.x, p.z, { last: day.gateOpen });
    day.keepPlace();
  }
}

export const allStolen = (day) => day.loot.every((p) => p.taken);

/** Every stolen parasol must be in your arms. Your own you may leave standing. */
export const gateIsOpen = (day) => allStolen(day) && day.held.length >= day.loot.length;
