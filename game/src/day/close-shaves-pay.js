// Shade tax dodged, in soldi. A close shave pays, and pays double and triple until somebody whistles.

const PRICES = { steal: 500, nearmiss: 150, learned: 100, away: 1000 };
const MOST = 5;

export function payFor(day, what) {
  const { tally } = day;
  if (what === 'doubt') tally.doubts++;
  if (what === 'caught') tally.caught++;
  if (what === 'learned') tally.learned++;
  if (what === 'alarm') {
    tally.alarms++;
    day.streak = 1;
  }
  let pay = PRICES[what] || 0;
  if (what === 'nearmiss') {
    tally.nearMisses++;
    pay *= day.streak;
    day.streak = Math.min(MOST, day.streak + 1);
  }
  day.score += pay;
  return pay;
}
