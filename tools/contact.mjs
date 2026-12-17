// Photographs many days at once into one sheet, to compare districts while building.
//   node tools/contact.mjs <out folder> <day.sky:secs | scene as JSON> ...
import { mkdirSync, writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const [out, ...list] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const game = await openGame();
for (const [i, item] of list.entries()) {
  const [day, secs] = item.split(':');
  await game.go(item[0] === '{' ? `?shot=this&scene=${encodeURIComponent(item)}` : `?shot=${day}&secs=${secs || 5}`);
  await game.rest(300);
  await game.until("document.body?.dataset.ready === 'yes'", 60);
  writeFileSync(`${out}/${String(i).padStart(2, '0')}.jpg`, await game.photo(85));
}
console.log([...new Set(game.errors)].join('\n').slice(0, 1500));
await game.close();
