// Turns the day's news into sound, rings on the ground, slips of pay and callouts.
import { callOut } from '../hud/callouts-and-advice.js';
import { nameOf } from '../hud/names-of-the-wardens.js';
import { memory, remember } from './remember-between-visits.js';
import { PHRASES } from '../sound/what-each-event-sounds-like.js';
import { yourStep } from '../sound/footsteps-pan-towards-the-warden.js';

const SHOUTS = { alarm: 'Whistle! Break his line of sight', caught: 'Caught!', shut: 'The gates are shut' };

export function tellTheNews(day, { picture, labels, quiet }) {
  for (const e of day.news.splice(0)) {
    const { rings } = picture;
    if (!quiet) e.what === 'step' ? yourStep(day.who.gait, e.x) : PHRASES[e.what]?.(e);
    if (e.what === 'step') rings.ring(day.who.gait === 'run' ? 'loud' : 'step', e.x, e.z);
    if (['coin', 'alarm', 'learned'].includes(e.what)) rings.ring(e.what, e.x, e.z);
    if (quiet) continue;
    if (e.what === 'nearmiss') labels.slip(day.who.x, day.who.z, `+${e.pay}`, e.pay > 150 ? `Close shave ×${e.pay / 150}` : 'Close shave');
    if (e.what === 'steal') {
      labels.slip(e.x, e.z, `+${e.pay}`, 'Parasol stolen back');
      if (e.last) callOut('That is all of them. To the gate!', true);
    }
    if (e.what === 'learned') {
      labels.slip(e.x, e.z, `+${e.pay}`, `${nameOf(e.who, day.wardens.indexOf(e.who), day.level.id)}'s beat learned`);
      memory.kinds[e.who.kind] = (memory.kinds[e.who.kind] || 0) + 1;
      remember();
    }
    if (SHOUTS[e.what]) callOut(SHOUTS[e.what]);
  }
}
