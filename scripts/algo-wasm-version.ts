/**
 * Version du compilateur AlgoCompiler (`algo-wasm`) figée dans package.json.
 *
 * Utilisé par le workflow `bump-algo-wasm.yml` et pour une mise à jour
 * manuelle :
 *   node scripts/algo-wasm-version.ts current     → v0.2.0
 *   node scripts/algo-wasm-version.ts url v0.3.0  → URL de l'archive web
 * Une version qui n'a pas la forme vX.Y.Z est refusée (code de sortie 1)
 * avant d'atteindre un shell ou une URL.
 */
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const RELEASES = 'https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/download';

const TAG = /^v\d+\.\d+\.\d+$/;

export function isValidTag(tag: string): boolean {
  return TAG.test(tag);
}

export function assetName(tag: string): string {
  return `algocompiler-wasm-web-${tag}.tgz`;
}

export function downloadUrl(tag: string): string {
  if (!isValidTag(tag)) throw new Error(`version invalide : ${JSON.stringify(tag)}`);
  return `${RELEASES}/${tag}/${assetName(tag)}`;
}

export function currentTag(packageJson: string): string {
  const dependency: unknown = JSON.parse(packageJson)?.dependencies?.['algo-wasm'];
  const match =
    typeof dependency === 'string'
      ? /^https:\/\/github\.com\/BetterIUTInfoAix\/AlgoCompiler\/releases\/download\/(v[^/]+)\/algocompiler-wasm-web-\1\.tgz$/.exec(
          dependency,
        )
      : null;
  if (!match || !isValidTag(match[1])) {
    throw new Error(
      `dépendance algo-wasm absente ou au mauvais format : ${JSON.stringify(dependency)}`,
    );
  }
  return match[1];
}

function main(args: string[]): void {
  const [command, tag] = args;
  if (command === 'current') {
    const root = new URL('../package.json', import.meta.url);
    console.log(currentTag(readFileSync(root, 'utf8')));
  } else if (command === 'url' && tag !== undefined) {
    console.log(downloadUrl(tag));
  } else {
    throw new Error('usage : algo-wasm-version.ts current | url <vX.Y.Z>');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
