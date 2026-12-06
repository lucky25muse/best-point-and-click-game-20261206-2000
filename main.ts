// The entrypoint the grader runs for "The Clockmaker's Confession" (Node 22, standard library
// only). It hands in the static game in game/ and the maker's screenshots in screenshots/, then
// writes output/dossier.json with the vendored make.fun library. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs write the same bytes: nothing here reads the clock, the network or an unseeded random.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition (its sealed gate): the text budget decides how much source
// the dossier carries, and the rest mirror the limits game/ and screenshots/ must meet, so a local
// run refuses exactly what the gate would refuse.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    mkdirSync(join(outDir, 'screenshots'), { recursive: true });
    cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
}

try {
  handIn();
  // Report what was handed in, so a local run confirms the entry is complete before submitting.
  const shotDir = join(outDir, 'screenshots');
  const shotCount = existsSync(shotDir) ? readdirSync(shotDir).filter((n) => !n.startsWith('.')).length : 0;
  const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
  console.log(`The Clockmaker's Confession handed in at ${outDir} — dossier.json ${dossierBytes} bytes, ${shotCount} screenshots`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
