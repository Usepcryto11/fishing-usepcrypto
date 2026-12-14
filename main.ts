// Pasar Pagi di Dermaga — hand-in program for the fishing bounty.
// It copies the static game and the screenshots into the output folder
// and writes the dossier with the kit library, exactly as the gate
// rebuilds it. Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// /output is a mount the grader owns: clear what is inside it, never
// remove or recreate the directory itself.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const source = join(here, part);
  if (!existsSync(source)) {
    throw new Error('main.ts: ' + part + '/ is missing beside main.ts');
  }
  cpSync(source, join(outputDir, part), { recursive: true });
}

// Caps from the bounty scorer: dossier text budget and screenshot limits.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('Pasar Pagi di Dermaga: game/, screenshots/, dossier.json -> ' + outputDir);
