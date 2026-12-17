// Runs the search off to one side, so the game never stutters while the swift thinks.
import { mapDanger } from './who-could-see-you-and-when.js';
import { solve, writeRoute } from './search-for-an-unseen-way.js';
import { dayAt } from '../day/every-day-in-the-book.js';

let known, map;

addEventListener('message', ({ data: { id, sky, from } }) => {
  const level = dayAt(id, sky), key = `${id}.${sky}`;
  if (known !== key) {
    map = mapDanger(level);
    known = key;
  }
  const found = solve(level, true, map, from);
  postMessage(found && writeRoute(found.track));
});
