// Today's job: the same square and sky for everyone, changed at midnight.
import { PLACES } from './every-day-in-the-book.js';
import { SKIES } from './four-skies.js';

export function todaysJob(date) {
  const n = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  return [(n * 29 + 11) % PLACES.length, (n * 7) % SKIES.length];
}
