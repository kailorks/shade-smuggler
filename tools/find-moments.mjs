// Looks for moments worth a photograph: in the shade, a warden full of doubt close by, another on his beat in view, a
// close shave just paid.   node tools/find-moments.mjs <sky> <district, ids or all> [tries] [chase|paid]
import { PLACES, dayAt } from '../game/src/day/every-day-in-the-book.js';
import { Day } from '../game/src/day/one-day-from-gate-to-gate.js';
import { FollowTheRoute } from '../game/src/hint/the-swift-shows-a-way.js';
import { stray } from '../game/src/shots/stray-from-the-route.js';

const [sky, district, tries = 60, want = 'doubt'] = process.argv.slice(2);
const found = [];
/** Is he out from behind the trees, roofs and awnings, as the camera sees it? */
const inView = (day, x, z) => !day.pieces.some((p) => ['tree', 'house', 'stall', 'sail', 'laundry', 'gnomon', 'wall', 'statue', 'column'].includes(p.kind) && x > p.x - 0.6 && x < p.x + p.w + 0.6 && z < p.z + p.d && z > p.z - (p.kind === 'house' || p.kind === 'gnomon' ? 2 : 1.2));
for (const p of PLACES.filter((q) => district === 'all' || district.split(',').includes(String(q.id)) || q.district.key === district)) {
  const level = dayAt(p.id, +sky);
  let best = null;
  for (let k = 0; k < +tries; k++) {
    const slips = Array.from({ length: 1 + (k % 2) }, () => {
      const at = 2 + Math.random() * level.par * 0.5, a = Math.floor(Math.random() * 8) * (Math.PI / 4);
      return [at, at + 0.3 + Math.random() * 0.8, Math.cos(a), Math.sin(a)];
    });
    const scene = { slips }, day = new Day(level), bot = new FollowTheRoute(level.route);
    let paid = -9;
    for (let i = 0; i < 60 * 60 && day.status === 'play'; i++) {
      day.step(1 / 60, stray(bot.ask(day, 1 / 60), day, scene));
      for (const e of day.news.splice(0)) if (e.what === 'nearmiss') paid = day.secs;
      const w = day.who, near = day.wardens.filter((g) => Math.hypot(g.x - w.x, g.z - w.z) < 5 && !g.rule.device);
      if (!inView(day, w.x, w.z)) continue;
      const gap = Math.min(...near.map((g) => Math.hypot(g.x - w.x, g.z - w.z)));
      if (gap < 1.7) continue;
      const justPaid = day.secs - paid < 1 && day.secs - paid > 0.3;
      if (want === 'paid' && !justPaid) continue;
      const doubt = near.filter((g) => inView(day, g.x, g.z) && (g.mood === 'curious' || g.mood === 'search') && g.notice > 0.3).length, eyes = near.filter((g) => !g.rule.blind).length;
      if (want === 'chase') {
        const after = near.find((g) => g.mood === 'chase' && g.walking && inView(day, g.x, g.z)), gap = after && Math.hypot(after.x - w.x, after.z - w.z);
        if (!after || gap < 2 || w.still || !inView(day, w.x, w.z)) continue;
        const s = Math.min(gap, 3.5) + near.length * 0.6 + day.wardens.filter((g) => g.mood === 'curious').length - Math.abs(w.x - 10) / 5;
        if (!best || s > best.s) best = { s, day: [p.id, +sky], secs: +day.secs.toFixed(3), slips: slips.map((q) => q.map((v) => +v.toFixed(3))), name: p.name };
        continue;
      }
      if (!w.shaded || day.tally.alarms) continue;
      const middle = 1 - Math.abs(w.x - 10) / 10 - Math.abs(w.z - 5.5) / 14;
      const s = doubt * 3 + Math.min(3, eyes) + (justPaid ? 4 : 0) + middle * 2 + day.wardens.filter((g) => g.learned >= 1).length * 0.8 + (day.winding ? 0.7 : 0) + (day.loot.some((l) => l.taken) && day.loot.some((l) => !l.taken) ? 1 : 0);
      if (!best || s > best.s) best = { s, day: [p.id, +sky], secs: +day.secs.toFixed(3), slips: slips.map((q) => q.map((v) => +v.toFixed(3))), name: p.name };
    }
  }
  if (best) found.push(best);
}
found.sort((a, b) => b.s - a.s);
for (const f of found) console.log(JSON.stringify(f));
