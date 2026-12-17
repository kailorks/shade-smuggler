// Hands Shade Smuggler to make.fun: the static game and its screenshots go into the output folder, and the unchanged
// kit library writes dossier.json from them. Node 22, standard library only, no network.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const handIn = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// the limits the scorer itself applies, so a hand-in it would refuse fails here first
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

for (const part of ['game', 'screenshots']) {
  mkdirSync(join(handIn, part), { recursive: true });
  cpSync(join(here, part), join(handIn, part), { recursive: true });
}

try {
  writeFileSync(join(handIn, 'dossier.json'), buildDossier(handIn, caps));
  console.log('Shade Smuggler handed in:', readdirSync(join(handIn, 'screenshots')).join(', '));
} catch (refusal) {
  if (!(refusal instanceof DossierError)) throw refusal;
  console.error(refusal.message);
  process.exitCode = 1;
}
