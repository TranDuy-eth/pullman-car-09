// Car 09: The Sleeper Telegraph Compartment — deterministic bundle builder.
// Stages game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// and emits dossier.json using the unmodified vendor/makefun-game.ts helper.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const CAR09_ROOT = fileURLToPath(new URL('.', import.meta.url));
const TARGET_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyCompartmentAssets(sourceRoot: string, destinationRoot: string): void {
  mkdirSync(destinationRoot, { recursive: true });
  cpSync(join(sourceRoot, 'game'), join(destinationRoot, 'game'), { recursive: true });

  const destShots = join(destinationRoot, 'screenshots');
  mkdirSync(destShots, { recursive: true });
  const srcShots = join(sourceRoot, 'screenshots');
  if (existsSync(srcShots)) {
    cpSync(srcShots, destShots, { recursive: true });
  }
}

function diagnoseBundle(destinationRoot: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const indexPath = join(destinationRoot, 'game', 'index.html');
  if (!existsSync(indexPath)) {
    problems.push('Car 09 bundle missing game/index.html');
  }

  const shotsPath = join(destinationRoot, 'screenshots');
  if (!existsSync(shotsPath)) {
    problems.push('Car 09 bundle missing screenshots/ directory');
    return problems;
  }

  const shots = readdirSync(shotsPath).filter((name) => !name.startsWith('.')).sort();
  const maxShots = caps.screenshots?.max ?? 4;
  const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
  if (shots.length === 0 || shots.length > maxShots) {
    problems.push(`Car 09 screenshots count ${shots.length} outside 1..${maxShots}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsPath, name)).size;
    if (bytes > maxShotBytes) {
      problems.push(`Car 09 screenshot ${name} (${bytes} B) exceeds ${maxShotBytes} B`);
    }
  }
  return problems;
}

copyCompartmentAssets(CAR09_ROOT, TARGET_DIR);

try {
  const dossier = buildDossier(TARGET_DIR, SCORER_CAPS);
  writeFileSync(join(TARGET_DIR, 'dossier.json'), dossier);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  const notes = diagnoseBundle(TARGET_DIR, SCORER_CAPS);
  const summary = notes.length > 0 ? notes.join('; ') : error.message;
  console.error(`Car 09 main.ts failed to build dossier.json: ${summary}`);
  process.exitCode = 1;
}
