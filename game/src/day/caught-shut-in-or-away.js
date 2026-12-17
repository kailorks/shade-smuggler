// The three ways a day ends.

export function howItEnds(day) {
  const { x, z } = day.who;
  const hand = day.wardens.find((w) => w.mood === 'chase' && !w.rule.still && Math.hypot(w.x - x, w.z - z) < 0.62);
  if (hand) {
    day.status = 'caught';
    day.say('caught', x, z, { who: hand });
  } else if (day.gateOpen && Math.hypot(day.exit[0] - x, day.exit[1] - z) < 0.6) {
    day.status = 'away';
    day.say('away', x, z);
  } else if (day.t >= day.close) {
    day.status = 'shut';
    day.say('shut', x, z);
  }
}
