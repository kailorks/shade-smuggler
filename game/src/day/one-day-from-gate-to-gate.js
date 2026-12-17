// One day's job: in at one gate, steal back the parasols, out at the other before closing. Pure rules, no drawing and
// no sound, so the same files run in the page and in the solver that proves every day can be done unseen.
import { carriedShade } from '../watch/assessor-carries-his-own-shade.js';
import { castShade } from '../shade/every-solid-throws-shade.js';
import { shadeCover } from '../shade/shade-hides-you.js';
import { shadeLean } from '../shade/the-sun-crosses-the-day.js';
import { turnDial } from '../dial/turn-the-sun-and-the-wardens-with-it.js';
import { FULL } from '../dial/charge-returns-in-the-shade.js';
import { postWarden, tickWarden } from '../watch/one-tick-of-a-warden.js';
import { blowWhistle, soundReaches } from '../watch/whistle-raises-the-square.js';
import { learnBeats } from '../watch/learn-a-beat-by-watching.js';
import { lookBlockers } from '../watch/cone-cut-short-by-walls.js';
import { moveSmuggler } from '../smuggler/walk-sneak-or-run.js';
import { POCKET, flyCoins, tossCoin } from '../smuggler/a-coin-draws-them-away.js';
import { parasolSolid, useParasol } from '../smuggler/open-a-parasol-for-cover.js';
import { gateIsOpen, stealParasols } from '../smuggler/steal-back-the-parasols.js';
import { footBlockers } from '../town/bodies-stop-at-walls.js';
import { walkGrid } from '../town/find-the-way-round.js';
import { readSquare } from '../town/read-a-hand-laid-square.js';
import { howItEnds } from './caught-shut-in-or-away.js';
import { payFor } from './close-shaves-pay.js';
import { goBack, keepPlace } from './back-to-the-last-parasol.js';

export class Day {
  constructor(level) {
    this.level = level;
    const square = readSquare(level.rows);
    Object.assign(this, { pieces: square.pieces, entry: square.entry, exit: square.exit, fixed: square.solids });
    this.eyes = lookBlockers(square.solids);
    this.feet = footBlockers(square.solids);
    this.walls = this.feet.map((s) => ({ ...s, y0: 0, y1: 2, look: true }));
    this.free = walkGrid(this.feet);
    this.t = level.from;
    this.close = level.to;
    this.who = { x: square.entry[0], z: square.entry[1], dir: 0, gait: 'still', still: true, shaded: false, cover: 0, stride: 0, speed: 0 };
    this.loot = square.loot.map(([x, z], i) => ({ x, z, dye: i + 1, taken: false }));
    Object.assign(this, { held: [0], opened: [], coins: POCKET, flying: [], charge: FULL, winding: 0 });
    Object.assign(this, { status: 'play', secs: 0, score: 0, streak: 1, track: [], news: [] });
    this.tally = { alarms: 0, doubts: 0, nearMisses: 0, wound: 0, caught: 0, learned: 0 };
    this.wardens = level.watch.map((spec) => postWarden(spec, this.t));
    this.recast();
    this.keepPlace();
  }

  /** Works the shade out afresh: the sun moved, a parasol opened or folded. */
  recast() {
    this.still = castShade([...this.fixed, ...this.opened.map(parasolSolid)], this.t);
    this.castAt = this.t;
    this.shade = [...this.still, ...carriedShade(this.wardens, shadeLean(this.t))];
  }

  say(what, x, z, more) {
    const pay = payFor(this, what);
    this.news.push({ what, x, z, pay, ...more });
  }

  alarm(by) {
    this.say('alarm', by.x, by.z, { who: by });
    blowWhistle(by, this.wardens, this.who);
  }

  noise(x, z, reach, weight, what) {
    this.say(what, x, z, { reach });
    soundReaches(this.wardens, x, z, reach, weight);
  }

  get gateOpen() {
    return gateIsOpen(this);
  }

  keepPlace() {
    keepPlace(this);
  }

  goBack() {
    goBack(this);
  }

  /** Advances the job. `ask` is what the player wants: { mx, mz, run, sneak, wind, parasol, toss }. */
  step(dt, ask) {
    if (this.status !== 'play') return;
    this.secs += dt;
    turnDial(this, dt, ask.wind || 0);
    if (Math.abs(this.t - this.castAt) > 0.4) this.recast();
    else this.shade = [...this.still, ...carriedShade(this.wardens, shadeLean(this.t))];
    moveSmuggler(this, dt, ask);
    if (ask.parasol) useParasol(this);
    if (ask.toss) tossCoin(this, ask.toss);
    flyCoins(this, dt);
    this.who.cover = shadeCover(this.shade, this.who.x, this.who.z);
    this.who.shaded = this.who.cover >= 0.66;
    for (const w of this.wardens) tickWarden(w, dt, this);
    learnBeats(this, dt);
    stealParasols(this);
    this.leaveTrack();
    howItEnds(this);
  }

  leaveTrack() {
    const { x, z, shaded } = this.who, last = this.track[this.track.length - 1];
    if (!last || Math.hypot(last[0] - x, last[1] - z) > 0.25) this.track.push([x, z, shaded ? 1 : 0]);
  }
}
