// Screenshots of real play. A scene names a day and a tick; the bot plays the day by the real rules to that moment, a
// few asked-for actions are mixed in, and the picture is whatever the game then shows.
import { SCENES } from './scenes-to-photograph.js';
import { showPage } from '../screens/turn-the-page.js';
import { hush } from '../hud/callouts-and-advice.js';
import { stray } from './stray-from-the-route.js';

export async function poseForShot(name, { game, signs, openDay, frame }) {
  const asked = new URLSearchParams(location.search);
  const scene = SCENES[name] || (name === 'this' ? JSON.parse(asked.get('scene')) : { day: name.split('.').map(Number), secs: +asked.get('secs') || 3 });
  document.body.classList.add('posed'); // words stay up while the camera is open
  await document.fonts.ready;
  await Promise.all(['400 20px Caprasimo', '800 20px Rubik'].map((f) => document.fonts.load(f)));
  if (scene.page) {
    if (scene.day) openDay(...scene.day, true);
    for (let i = 0; i < (scene.secs || 0) * 60; i++) frame(1 / 60);
    showPage(scene.page, { next: 0, sky: 0, ...scene.about?.(game) });
  } else {
    openDay(...scene.day, true);
    const bot = game.demo;
    game.demo = { loud: true, ask: (day, dt) => stray(bot.ask(day, dt), day, scene) };
    for (let i = 0; i < scene.secs * 60; i++) {
      if (i === Math.floor((scene.secs - 1.6) * 60)) hush(); // what was said earlier has long faded
      frame(1 / 60);
    }
    scene.then?.(game, signs, frame);
  }
  document.body.classList.toggle('demo', !!scene.page);
  signs.labels.names = scene.names;
  if (!scene.page) frame(1 / 600);
  frame(1 / 600);
  document.body.dataset.ready = 'yes';
}
