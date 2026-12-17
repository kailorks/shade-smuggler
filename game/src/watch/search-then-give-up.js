// He has lost you. He looks left and right for a few seconds, and if nothing stirs he gives up and goes home.
import { face } from './turn-the-shorter-way.js';
import { startLooking } from './doubt-sends-him-to-look.js';

export function startSearching(w, secs) {
  w.mood = 'search';
  w.wait = secs;
  w.gaze = w.dir;
}

export function search(w, dt, day) {
  w.wait -= dt;
  face(w, w.gaze + Math.sin(w.wait * 1.9) * 1.25, dt, 4);
  if (w.seen > 0 && w.wait < 2) startLooking(w);
  else if (w.wait <= 0) {
    w.mood = 'home';
    w.walk = [];
    if (w.peak > 0.2 && w.peak < 1) day.say('nearmiss', w.x, w.z, { who: w });
    w.peak = 0;
  }
}
