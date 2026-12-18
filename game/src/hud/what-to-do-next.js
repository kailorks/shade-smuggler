// One line of advice read off the square as it is: who is the danger, and how long you have.
import { nextOnBeat } from '../watch/when-he-turns-next.js';
import { nameOf } from './names-of-the-wardens.js';

const secs = (s) => `${s < 10 ? s.toFixed(1) : Math.round(s)} s`;

export function nextMove(day) {
  const { who } = day, named = (w) => nameOf(w, day.wardens.indexOf(w), day.level.id);
  const near = day.wardens.filter((w) => !w.rule.device).sort((a, b) => Math.hypot(a.x - who.x, a.z - who.z) - Math.hypot(b.x - who.x, b.z - who.z));
  const hunter = near.find((w) => w.mood === 'chase'), seeker = near.find((w) => w.mood === 'search'), doubter = near.find((w) => w.mood === 'curious');
  if (hunter) return `Break ${named(hunter)}'s line: get a wall or hedge between you, then find shade.`;
  if (seeker) return who.shaded ? `Keep still in the shade: ${named(seeker)} gives up in ${secs(Math.max(0, seeker.wait))}.` : `${named(seeker)} is searching. Get to violet ground and keep still.`;
  if (doubter) return `${named(doubter)} is coming to look. Slip away from where he saw you.`;
  if (!who.shaded) return 'You are in the sun. Get to the violet ground, or wind the sun until it comes to you.';
  const w = near.find((g) => !g.rule.still && !g.asleep);
  if (!w) return day.gateOpen ? 'The way out is open. Go!' : 'Nobody walks near. Go for the next parasol.';
  const n = nextOnBeat(w.beat, day.t);
  return `Safe here. ${named(w)} ${n.next} in ${secs(n.secs)}: move when his back is turned.`;
}
