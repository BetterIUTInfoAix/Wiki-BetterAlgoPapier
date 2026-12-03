/**
 * `npm run check:algo` — exécute chaque bloc ```algo de `docs/` avec le
 * compilateur AlgoCompiler (algo-wasm) et échoue si un exemple ne passe pas.
 * Règles : `judgeBlock` dans `algo-blocks.ts` ; métas `norun` et `erreur`
 * décrites dans CONTRIBUTING.md.
 */
import {readFileSync, readdirSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

import {check_algo, initSync, run_algo} from 'algo-wasm';

import {extractAlgoBlocks, judgeBlock} from './algo-blocks.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DOCS = join(ROOT, 'docs');

function markdownFiles(directory: string): string[] {
  return readdirSync(directory, {withFileTypes: true})
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return markdownFiles(path);
      return /\.mdx?$/.test(entry.name) ? [path] : [];
    })
    .sort();
}

const wasm = fileURLToPath(import.meta.resolve('algo-wasm/algo_playground_bg.wasm'));
initSync({module: readFileSync(wasm)});

let total = 0;
let failures = 0;
for (const path of markdownFiles(DOCS)) {
  const file = relative(ROOT, path);
  for (const block of extractAlgoBlocks(file, readFileSync(path, 'utf8'))) {
    total += 1;
    const verdict = judgeBlock(block, check_algo, run_algo);
    if (!verdict.ok) {
      failures += 1;
      console.error(`${block.file}:${block.line} ${verdict.reason}`);
    }
  }
}

console.log(`${total} blocs vérifiés, ${failures} en échec`);
process.exitCode = failures > 0 ? 1 : 0;
