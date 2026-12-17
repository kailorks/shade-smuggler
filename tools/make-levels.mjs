// Sets the watch over each hand-laid square: tries many beats, keeps the ones the solver can slip past unseen but a
// careless walk cannot, and writes game/js/levels.js.   node tools/make-levels.mjs [tries] [district]
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { SQUARES, rowsOf } from '../game/src/squares/all-forty-eight-squares.js';
import { castLook, lookBlockers } from '../game/src/watch/cone-cut-short-by-walls.js';
import { beatOf } from '../game/src/watch/lay-the-beats-of-a-watch.js';
import { readSquare } from '../game/src/town/read-a-hand-laid-square.js';
import { footBlockers, pushOut } from '../game/src/town/bodies-stop-at-walls.js';
import { findWalk, walkGrid } from '../game/src/town/find-the-way-round.js';
import { Day } from '../game/src/day/one-day-from-gate-to-gate.js';
import { FollowTheRoute } from '../game/src/hint/the-swift-shows-a-way.js';
import { mapDanger } from '../game/src/hint/who-could-see-you-and-when.js';
import { solve, writeRoute } from '../game/src/hint/search-for-an-unseen-way.js';
import { carelessRisk } from './careless.mjs';

const tries = +(process.argv[2] || 12);
const rngOf = (s) => () => ((s = (s + 0x6d2b79f5) | 0), (s = Math.imul(s ^ (s >>> 15), 1 | s)), (s ^= s + Math.imul(s ^ (s >>> 7), 61 | s)), ((s ^ (s >>> 14)) >>> 0) / 4294967296);

// who stands watch, district by district, first square to last
const ROSTERS = {
  market: ['ww', 'ww', 'www', 'www', 'wwwk', 'wwwk'],
  cloister: ['wwk', 'wwk', 'wwwk', 'wwkk', 'wwwk', 'wwwkk'],
  harbour: ['wwh', 'wwkh', 'wwwh', 'wwkh', 'wwwkh', 'wwwhh'],
  dyers: ['wwl', 'wwl', 'wwlk', 'wwwl', 'wwlh', 'wwlkh'],
  orchard: ['wwdd', 'wwdh', 'wwld', 'wwdd', 'wwdlh', 'wwldd'],
  baths: ['wwm', 'wwkm', 'wwdm', 'wwwm', 'wwlm', 'wwdmm'],
  court: ['wwa', 'wwak', 'wwad', 'wwakm', 'wwaam', 'wwalk'],
  dial: ['wwam', 'wwakd', 'wwalh', 'wwalm', 'wwadkm', 'wwalhkm'],
};
const KIND = { w: 'warden', k: 'lookout', l: 'lamplighter', h: 'hound', m: 'mirror', d: 'dozer', a: 'assessor' };
const HOURS = [[8, 13], [13.5, 17.5], [6.5, 11], [12, 16.5], [10, 14.5], [14, 18]];
const SKY_HOURS = { long: [14.5, 18], noon: [10, 14] };
const r1 = (v) => Math.round(v * 10) / 10;

function clearRun(feet, a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let s = 0; s <= d; s += 0.2) {
    const x = a[0] + ((b[0] - a[0]) * s) / d, z = a[1] + ((b[1] - a[1]) * s) / d;
    const [px, pz] = pushOut(feet, x, z, 0.3);
    if (Math.hypot(px - x, pz - z) > 0.02) return false;
  }
  return true;
}

function pull(feet, way) {
  const out = [way[0]];
  for (let i = 0; i < way.length - 1; ) {
    let j = way.length - 1;
    while (j > i + 1 && !clearRun(feet, way[i], way[j])) j--;
    out.push(way[j]);
    i = j;
  }
  return out;
}

function postWatch(rng, square, feet, eyes, free, roster, focus) {
  const open = [];
  for (let z = 0; z < 11; z++) for (let x = 0; x < 20; x++) {
    const p = [x + 0.5, z + 0.5];
    const [a, b] = pushOut(feet, ...p, 0.34);
    if (Math.hypot(a - p[0], b - p[1]) < 0.01) open.push(p);
  }
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const pick = (ok) => {
    for (let i = 0; i < 200; i++) {
      const p = open[Math.floor(rng() * open.length)];
      if (ok(p)) return p;
    }
    return null;
  };
  const watch = [], taken = [];
  for (const k of roster) {
    const kind = KIND[k];
    if (kind === 'lookout' || kind === 'dozer') {
      const at = pick((p) => far(p, square.entry) > 7 && taken.every((t) => far(t, p) > 4) && square.loot.every((l) => far(l, p) > 1.6) && far(p, square.exit) > 2);
      if (!at) return null;
      let best = 0, dir = 0;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        let sum = 0;
        for (const o of [-0.4, 0, 0.4]) sum += castLook(eyes, ...at, Math.cos(a + o), Math.sin(a + o), 8);
        const toE = Math.abs(Math.atan2(Math.sin(a - Math.atan2(square.entry[1] - at[1], square.entry[0] - at[0])), Math.cos(a - Math.atan2(square.entry[1] - at[1], square.entry[0] - at[0]))));
        if (toE < 0.5) sum -= 8;
        if (sum + rng() * 3 > best) {
          best = sum;
          dir = a;
        }
      }
      taken.push(at);
      watch.push({ kind, stand: [...at, r1(dir), kind === 'dozer' ? 0.45 : 0.8, r1(16 + rng() * 10)], offset: r1(rng() * 20) });
      continue;
    }
    if (kind === 'mirror') {
      const at = pick((p) => (p[1] < 2 || p[1] > 9 || p[0] < 2 || p[0] > 18) && far(p, square.entry) > 4 && far(p, square.exit) > 2 && square.loot.every((l) => far(l, p) > 1.2));
      const a = pick((p) => far(p, square.entry) > 4), b = a && pick((p) => far(p, a) > 5 && far(p, a) < 11 && far(p, square.entry) > 3.5);
      const c = b && pick((p) => far(p, b) > 4 && far(p, a) > 4 && far(p, square.entry) > 3.5);
      if (!at || !c) return null;
      watch.push({ kind, at, stops: [a, b, c].map((p) => [...p, r1(1 + rng() * 3)]), pace: 0.55, offset: r1(rng() * 60) });
      continue;
    }
    // a walked beat: round two to four places, at least one of them near something worth guarding
    const n = 2 + Math.floor(rng() * 3);
    const stops = [];
    const hot = focus[watch.length % focus.length];
    const first = pick((p) => far(p, hot) < 3.4 && far(p, hot) > 0.9 && far(p, square.entry) > 4) || pick((p) => far(p, square.entry) > 4);
    if (!first) return null;
    stops.push(first);
    while (stops.length < n) {
      const p = pick((q) => stops.every((s) => far(s, q) > 3.5) && far(q, stops[0]) < 11 && far(q, square.entry) > 3.6);
      if (!p) return null;
      stops.push(p);
    }
    const way = [];
    for (let i = 0; i < stops.length; i++) {
      const a = stops[i], b = stops[(i + 1) % stops.length];
      const walk = findWalk(free, ...a, ...b);
      if (!walk.length) return null;
      const bends = pull(feet, [a, ...walk.slice(0, -1), b]);
      way.push([...a, rng() < 0.6 ? r1(2 + rng() * 5) : 0], ...bends.slice(1, -1).map((p) => [r1(p[0] * 2) / 2, r1(p[1] * 2) / 2, 0]));
    }
    const clean = way.filter((p, i) => far(p, way[(i + way.length - 1) % way.length]) > 0.3);
    if (clean.length < 2) return null;
    watch.push({ kind, stops: clean, ...(kind === 'hound' ? { pace: 0.36 } : kind === 'assessor' ? { pace: 0.34 } : {}), offset: r1(rng() * 60) });
  }
  return watch;
}

/** The proof that counts: the real rules, played by that route, with nobody so much as wondering. */
function reallyWorks(level, route) {
  const day = new Day({ ...level, par: 999 }), bot = new FollowTheRoute(route);
  for (let i = 0; i < 60 * 150 && day.status === 'play'; i++) day.step(1 / 60, bot.ask(day, 1 / 60));
  return day.status === 'away' && !day.tally.alarms && !day.tally.doubts;
}

/** Finds the watch for one square under one sky. */
function setWatch({ district, i, sky }) {
  const [name, text] = SQUARES[district][i], rows = rowsOf(text), nth = Object.keys(SQUARES).indexOf(district);
  const square = readSquare(rows), feet = footBlockers(square.solids), eyes = lookBlockers(square.solids), free = walkGrid(feet, 0.3);
  const key = ['fair', 'long', 'noon', 'double'][sky];
  const [h0, h1] = SKY_HOURS[key] || HOURS[(i + nth) % 6];
  const roster = ROSTERS[district][i] + (key === 'double' ? 'w' : '');
  let best = null;
  for (let k = 0; k < tries || (!best && k < tries * 12); k++) {
    const rng = rngOf(nth * 7919 + i * 104729 + k * 1299709 + sky * 15485863 + 11);
    const watch = postWatch(rng, square, feet, eyes, free, roster, [...square.loot, square.exit, [10, 5.5]]);
    if (!watch) continue;
    const level = { rows, from: h0 * 60, to: h1 * 60, watch: watch.map(beatOf) };
    const map = mapDanger(level), risk = carelessRisk(level, map);
    if (risk < 8) continue;
    const dialed = solve(level, true, map);
    if (!dialed || dialed.secs < 6) continue;
    const plain = solve(level, false, map);
    const score = Math.min(risk, 40) + Math.min(30, dialed.secs) * 0.6 + (plain ? Math.min(18, (plain.secs - dialed.secs) * 2) : 14) + Math.min(10, dialed.wound / 12);
    if (best && score <= best.score) continue;
    const route = writeRoute(dialed.track);
    if (reallyWorks(level, route)) best = { score, watch, dialed, plain, risk, route };
  }
  if (!best) return { line: `NO WATCH FOUND ${district} ${i} ${name} ${key}` };
  const day = { from: h0 * 60, to: h1 * 60, par: Math.ceil((best.dialed.secs * 1.7 + 8) / 5) * 5, needsDial: !best.plain, watch: best.watch, route: best.route };
  return { day, line: `${district} ${i} ${name} ${key}: ${best.dialed.secs.toFixed(1)}s, plain ${best.plain ? best.plain.secs.toFixed(1) : 'impossible'}, wound ${best.dialed.wound}, risk ${best.risk}` };
}

if (!isMainThread) {
  parentPort.on('message', (job) => parentPort.postMessage({ job, ...setWatch(job) }));
} else {
  const jobs = Object.keys(SQUARES).flatMap((district, d) => SQUARES[district].flatMap((_, i) => [0, 1, 2, 3].map((sky) => ({ id: d * 6 + i, district, i, sky }))));
  const WATCHES = Array.from({ length: 48 }, () => []);
  let next = 0, done = 0, failed = 0;
  const total = jobs.length;
  for (let n = 0; n < Math.max(1, availableParallelism() - 1); n++) {
    const worker = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) });
    const give = () => (next < total ? worker.postMessage(jobs[next++]) : worker.terminate());
    worker.on('message', ({ job, day, line }) => {
      console.log(line);
      if (day) WATCHES[job.id][job.sky] = day;
      else failed++;
      if (++done === total) finish();
      give();
    });
    give();
  }
  const finish = () => {
    const days = WATCHES.flat().filter(Boolean);
    writeFileSync('game/src/squares/the-watch-over-every-day.js', `// Set by tools/make-levels.mjs and proved by tools/solver.mjs: for each square, one watch per sky, with the hours, the
// par, whether it can be done without the dial, and the unseen way round the solver found (x, z, minute, tick).
export const WATCHES = [
${WATCHES.map((w) => '  [\n' + w.map((d) => '    ' + JSON.stringify(d)).join(',\n') + '\n  ]').join(',\n')},
];
`);
    console.log(days.length, 'days proved,', days.filter((d) => d.needsDial).length, 'cannot be done without the dial,', failed, 'failed');
  };
}
