// What a finished day is worth: a seal for getting away, one for never being whistled at, one for beating par.

export const SEALS = [
  { key: 'away', name: 'Away', how: 'out with every parasol' },
  { key: 'unseen', name: 'Unseen', how: 'nobody blew a whistle' },
  { key: 'quick', name: 'Quick', how: 'under par' },
];

export function sealsOf(day) {
  const away = day.status === 'away';
  return { away, unseen: away && day.tally.alarms === 0, quick: away && !day.asked && day.secs <= day.level.par };
}

export const countSeals = (s) => (s ? SEALS.filter(({ key }) => s[key]).length : 0);
