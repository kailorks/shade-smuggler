// Takes the screenshots listed in shots.json, each a real moment rendered by the game.
//   node tools/photograph.mjs                    all of them, into screenshots/
//   node tools/photograph.mjs <query> <file>     one scene, to look at while building
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const [query, file] = process.argv.slice(2);
const list = query ? [{ query, file }] : JSON.parse(readFileSync('shots.json', 'utf8')).map((s) => ({ query: s.query, file: `screenshots/${s.name}` }));
mkdirSync('screenshots', { recursive: true });
const game = await openGame();
for (const s of list) {
  await game.go(s.query);
  await game.rest(400);
  const ok = await game.until("document.body?.dataset.ready === 'yes'", 60);
  await game.rest(250);
  let quality = 93, shot = await game.photo(quality);
  while (shot.length > 250 * 1024 && quality > 40) shot = await game.photo((quality -= 3));
  writeFileSync(s.file, shot);
  console.log(s.file, ok ? '' : 'NEVER READY', shot.length, 'bytes at quality', quality);
}
console.log([...new Set([...game.errors, ...game.missing.map((m) => 'missing ' + m)])].join('\n').slice(0, 3000));
await game.close();
