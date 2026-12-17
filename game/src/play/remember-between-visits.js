// Seals, best purses and learned wardens, kept in this browser.
const KEY = 'shade-smuggler/1';

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export const memory = { days: {}, kinds: {}, mute: false, last: 0, ...read() };

export function remember() {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch { /* private window: play on without it */ }
}

const nameOfDay = (id, sky) => `${id}.${sky}`;
export const recordOf = (id, sky) => memory.days[nameOfDay(id, sky)];

/** Keeps the best of each seal and the fattest purse. */
export function recordDay(id, sky, seals, score) {
  const was = recordOf(id, sky) || { score: 0 };
  memory.days[nameOfDay(id, sky)] = { away: was.away || seals.away, unseen: was.unseen || seals.unseen, quick: was.quick || seals.quick, score: Math.max(was.score, score) };
  memory.last = id;
  remember();
  return score > was.score;
}

export const sealsWon = () => Object.values(memory.days).reduce((n, d) => n + !!d.away + !!d.unseen + !!d.quick, 0);
