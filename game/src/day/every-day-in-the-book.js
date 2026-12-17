// Joins the hand-laid squares with the watch set over them: forty-eight squares under four skies.
import { SQUARES, rowsOf } from '../squares/all-forty-eight-squares.js';
import { WATCHES } from '../squares/the-watch-over-every-day.js';
import { beatOf } from '../watch/lay-the-beats-of-a-watch.js';
import { DISTRICTS } from './eight-districts.js';
import { SKIES } from './four-skies.js';

export const PLACES = DISTRICTS.flatMap((d, i) => SQUARES[d.key].map(([name, text], n) => ({ id: i * 6 + n, n, name, district: d, rows: rowsOf(text) })));

/** Everything the rules need for one square under one sky. */
export function dayAt(id, sky = 0) {
  const place = PLACES[id], w = WATCHES[id][sky];
  return { ...place, sky: SKIES[sky], skyAt: sky, from: w.from, to: w.to, par: w.par, needsDial: w.needsDial, route: w.route, watch: w.watch.map(beatOf) };
}

export const DAYS = PLACES.length * SKIES.length;
export const PARASOLS = PLACES.reduce((n, p) => n + p.rows.join('').split('P').length - 1, 0);
