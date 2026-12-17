// Checks every square is twenty by eleven and can be walked from the way in to each parasol and the way out.
import { SQUARES, rowsOf } from '../game/src/squares/all-forty-eight-squares.js';
import { readSquare } from '../game/src/town/read-a-hand-laid-square.js';
import { footBlockers } from '../game/src/town/bodies-stop-at-walls.js';
import { walkGrid, findWalk } from '../game/src/town/find-the-way-round.js';
let bad = 0;
for (const [d, list] of Object.entries(SQUARES)) list.forEach(([name, text], i) => {
  const rows = rowsOf(text);
  const errs = [];
  if (rows.length !== 11) errs.push('rows ' + rows.length);
  rows.forEach((r, j) => r.length !== 20 && errs.push(`row ${j} is ${r.length}`));
  if (!text.includes('Z')) errs.push('no way out');
  if (!text.includes('A')) errs.push('no way in');
  if (!errs.length) {
    const s = readSquare(rows), free = walkGrid(footBlockers(s.solids));
    for (const g of [...s.loot, s.exit]) if (!findWalk(free, ...s.entry, ...g).length) errs.push('cut off ' + g);
    if (!s.loot.length) errs.push('no loot');
  }
  if (errs.length) { bad++; console.log(d, i, name, errs.join('; ')); }
});
console.log(bad ? bad + ' bad' : 'all squares are sound');
