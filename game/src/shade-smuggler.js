// Shade Smuggler. Opens the book, shows the pages, and runs the day.
import { Day } from './day/one-day-from-gate-to-gate.js';
import { PLACES, dayAt } from './day/every-day-in-the-book.js';
import { sealsOf } from './day/three-seals.js';
import { todaysJob } from './day/one-job-a-day.js';
import { FollowTheRoute } from './hint/the-swift-shows-a-way.js';
import { Swift } from './hint/ask-the-swift.js';
import { Picture } from './draw/show-the-day.js';
import { toGround } from './draw/set-up-the-stage.js';
import { Hands } from './play/hands-on-keys-and-mouse.js';
import { memory, recordDay, recordOf, remember } from './play/remember-between-visits.js';
import { tellTheNews } from './play/tell-what-just-happened.js';
import { lessonFor } from './play/lessons-of-the-first-days.js';
import { DialSign } from './hud/the-dial-under-the-square.js';
import { CoverSign } from './hud/in-the-shade-or-in-the-sun.js';
import { Signboard } from './hud/signboard-and-satchel.js';
import { Labels } from './hud/labels-over-the-square.js';
import { WatchPanel } from './hud/the-watch-panel.js';
import { SpotStrip } from './hud/this-spot-for-the-next-half-minute.js';
import { tallyLine } from './hud/a-line-of-counts.js';
import { advise, hush } from './hud/callouts-and-advice.js';
import { showPage, hidePage } from './screens/turn-the-page.js';
import { playOn } from './sound/a-lazy-guitar.js';
import { treadOf } from './sound/footsteps-pan-towards-the-warden.js';
import { ratchet } from './sound/what-each-event-sounds-like.js';
import { setMute, sound, wakeSound } from './sound/one-small-orchestra.js';
import { poseForShot } from './shots/pose-a-real-moment.js';

const TICK = 1 / 60;
const canvas = document.querySelector('#square');
const game = { picture: new Picture(canvas), hands: new Hands(canvas), day: null, demo: null, paused: false, sky: 0 };
const signs = { dial: new DialSign(document.querySelector('#dial'), (way) => (game.hands.pressed = way)), cover: new CoverSign(document.querySelector('#cover')), board: new Signboard(), labels: new Labels(game.picture.stage), watch: new WatchPanel(document.querySelector('#watch')), spot: new SpotStrip(document.querySelector('#spot')) };
document.querySelector('#tally').textContent = tallyLine();
const swift = new Swift(game.picture.stage.scene, (text) => advise(text, 4));

function openDay(id, sky, demo = false) {
  game.day = new Day(dayAt(id, sky));
  game.demo = demo ? new FollowTheRoute(game.day.level.route) : null;
  game.sky = sky;
  game.paused = false;
  swift.leave();
  signs.labels.clear();
  hush();
  game.picture.open(game.day);
  document.body.classList.toggle('demo', demo);
}

function play(id, sky) {
  hidePage();
  openDay(id, sky);
  const lesson = lessonFor(game.day.level);
  if (lesson) advise(lesson, 12);
}

function title() {
  const next = PLACES.find((p) => !recordOf(p.id, 0)?.away)?.id ?? 0;
  openDay([3, 14, 26, 8, 34, 42][Math.floor(Date.now() / 6e4) % 6], 0, true);
  showPage('title', { next });
}

const GO = {
  title,
  play: () => play(PLACES.find((p) => !recordOf(p.id, 0)?.away)?.id ?? 0, 0),
  map: () => showPage('map', { sky: game.sky }),
  watch: () => showPage('watch', {}),
  daily: () => play(...todaysJob(new Date())),
  retry: () => play(game.day.level.id, game.day.level.skyAt),
  next: () => play((game.day.level.id + 1) % PLACES.length, game.day.level.skyAt),
  resume: () => ((game.paused = false), hidePage()),
  again() {
    game.day.goBack();
    game.picture.meetTheWatch(game.day);
    hidePage();
  },
};

document.querySelector('#page').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  wakeSound();
  if (b.dataset.go) GO[b.dataset.go]();
  else if (b.dataset.play) play(...b.dataset.play.split('.').map(Number));
  else if (b.dataset.sky) showPage('map', { sky: (game.sky = +b.dataset.sky) });
});
addEventListener('pointerdown', wakeSound);

const onPage = () => !document.querySelector('#page').hidden;
Object.assign(game.hands.on, {
  Escape: () => (game.demo ? title() : onPage() && game.paused ? GO.resume() : !onPage() && ((game.paused = true), showPage('pause', game))),
  KeyR: () => !onPage() && GO.retry(),
  KeyH: () => !onPage() && swift.ask(game.day),
  KeyM() {
    setMute(!sound.mute);
    memory.mute = sound.mute;
    remember();
  },
  Enter: () => document.activeElement?.tagName !== 'BUTTON' && document.querySelector('#page:not([hidden]) .main')?.click(),
});

function endDay(day) {
  const best = day.status === 'away' && recordDay(day.level.id, day.level.skyAt, sealsOf(day), day.score);
  setTimeout(() => game.day === day && day.status !== 'play' && showPage('report', { day, best }), 900);
}

function frame(dt) {
  const { day, picture, hands, demo } = game;
  if (!day) return;
  const ask = demo ? demo.ask(day, dt) : hands.ask(dt, (x, y) => toGround(picture.stage, x, y));
  if (!game.paused && day.status === 'play') {
    day.step(dt, ask);
    tellTheNews(day, { picture, labels: signs.labels, quiet: demo && !demo.loud });
    if (day.status !== 'play') demo ? setTimeout(() => game.demo === demo && openDay((day.level.id + 7) % 48, 0, true), 1500) : endDay(day);
    if (day.winding && !demo) ratchet(day.t, day.winding);
  }
  swift.update(day, dt, picture.time);
  for (const w of picture.draw(day, dt)) if (!demo) treadOf(w, day.who);
  signs.dial.update(day);
  signs.cover.update(day);
  signs.board.update(day);
  signs.labels.update(day, dt);
  signs.watch.update(day);
  if (!document.body.classList.contains('demo')) signs.spot.update(day);
  if (!demo) playOn(day.wardens.some((w) => w.mood === 'chase') ? 'chase' : day.wardens.some((w) => w.mood !== 'beat') ? 'doubt' : 'calm');
}

const fit = () => game.picture.resize(innerWidth, innerHeight);
addEventListener('resize', fit);
fit();
sound.mute = memory.mute;

// a handle for the play test in tools/playtest.mjs
window.shadeSmuggler = Object.assign(game, { letTheBotPlay: () => ((game.hands.ask = (dt) => bot.ask(game.day, dt)), (bot = new FollowTheRoute(game.day.level.route))) });
let bot;

const shot = new URLSearchParams(location.search).get('shot');
if (shot) await poseForShot(shot, { game, signs, openDay, frame });
else {
  title();
  let was = performance.now(), owed = 0;
  requestAnimationFrame(function loop(now) {
    owed = Math.min(0.1, owed + (now - was) / 1000);
    was = now;
    let n = Math.min(4, Math.floor(owed / TICK));
    if (n) frame(n * TICK);
    owed -= n * TICK;
    requestAnimationFrame(loop);
  });
}
