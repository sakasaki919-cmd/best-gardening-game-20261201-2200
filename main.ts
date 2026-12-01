// Moonpetal Garden — entry program for make.fun best-gardening-game-20261201-2200.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, else /output) and writes dossier.json
// with buildDossier from vendor/makefun-game.ts, using the caps from the
// vendor header. Node 22 standard library only; run as `node main.ts`.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function copyTree(sourceDir: string, targetDir: string): number {
  if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) {
    throw new Error('missing directory: ' + sourceDir);
  }
  mkdirSync(targetDir, { recursive: true });
  let copied = 0;
  for (const entry of readdirSync(sourceDir)) {
    const source = join(sourceDir, entry);
    const target = join(targetDir, entry);
    const info = statSync(source);
    if (info.isDirectory()) {
      copied += copyTree(source, target);
    } else if (info.isFile()) {
      cpSync(source, target);
      copied += 1;
    }
  }
  return copied;
}

function requireOutputFile(outputDir: string, relativePath: string): void {
  const fullPath = join(outputDir, relativePath);
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
    throw new Error('expected output file missing after copy: ' + relativePath);
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const gameFiles = copyTree(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));
  const shotFiles = copyTree(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
  requireOutputFile(OUTPUT_DIR, join('game', 'index.html'));
  requireOutputFile(OUTPUT_DIR, join('screenshots', '1-start.jpg'));
  requireOutputFile(OUTPUT_DIR, join('screenshots', '2-play.jpg'));
  requireOutputFile(OUTPUT_DIR, join('screenshots', '3-end.jpg'));
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  console.log(
    'Moonpetal Garden: copied ' +
      gameFiles +
      ' game files and ' +
      shotFiles +
      ' screenshots, wrote dossier.json (' +
      dossier.length +
      ' bytes) to ' +
      OUTPUT_DIR,
  );
}

main();
