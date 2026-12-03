/**
 * Extraction et jugement des blocs ```algo du wiki, sans WASM ni disque :
 * le compilateur est passé en paramètre (`check`, `run`), ce qui rend ces
 * fonctions testables avec `node:test`. Le CLI est `check-algo-blocks.ts`.
 */
import {
  COMPILER_CRASH,
  INVALID_RESPONSE,
  guarded,
  hasMetaFlag,
  isMissingInput,
  isRunnable,
  parseDiagnostics,
  parseRunResult,
} from '../src/components/AlgoRunner/protocol.ts';

export type AlgoBlock = {file: string; line: number; meta: string; source: string};
export type BlockVerdict = {ok: true} | {ok: false; reason: string};

const OPENING = /^(\s*)```algo(?:\s+(.*))?$/;
const CLOSING = /^\s*```\s*$/;

/** Blocs ```algo d'un fichier Markdown ; `line` = ligne d'ouverture (à partir de 1). */
export function extractAlgoBlocks(file: string, markdown: string): AlgoBlock[] {
  const lines = markdown.replace(/\r/g, '').split('\n');
  const blocks: AlgoBlock[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    const opening = OPENING.exec(lines[index]);
    if (!opening) continue;
    const indent = opening[1].length;
    const body: string[] = [];
    let end = index + 1;
    while (end < lines.length && !CLOSING.test(lines[end])) {
      body.push(lines[end].slice(indent));
      end += 1;
    }
    blocks.push({
      file,
      line: index + 1,
      meta: (opening[2] ?? '').trim(),
      source: body.map((line) => `${line}\n`).join(''),
    });
    index = end;
  }
  return blocks;
}

const ACCEPTED: BlockVerdict = {ok: true};
const SEED = 1;

function failure(code: string, message: string): BlockVerdict {
  return {ok: false, reason: `[${code}] ${message}`};
}

/**
 * - `norun` : ni vérifié ni exécuté ;
 * - `erreur` : doit échouer (à la vérification ou à l'exécution) ;
 * - sinon : aucune erreur de vérification, et l'exécution réussit ou ne
 *   s'arrête que faute d'entrée `saisir` (les entrées ne sont pas connues).
 */
export function judgeBlock(
  block: AlgoBlock,
  check: (source: string) => string,
  run: (source: string, inputs: string, seed: number) => string,
): BlockVerdict {
  if (!isRunnable(block.meta)) return ACCEPTED;
  const expectsError = hasMetaFlag(block.meta, 'erreur');

  const diagnostics = guarded(() => check(block.source), parseDiagnostics);
  if (!Array.isArray(diagnostics)) return failure(diagnostics.code, diagnostics.message);
  if (diagnostics.length > 0) {
    const [first] = diagnostics;
    return expectsError ? ACCEPTED : failure(first.code, first.message);
  }

  const result = guarded(() => run(block.source, '[]', SEED), parseRunResult);
  // Un plantage ou une réponse illisible n'est jamais l'erreur attendue.
  if (result === INVALID_RESPONSE || result === COMPILER_CRASH) {
    return failure(result.code, result.message);
  }
  if (expectsError) {
    return result.ok
      ? {ok: false, reason: 'exemple marqué `erreur` mais il passe'}
      : ACCEPTED;
  }
  if (result.ok || isMissingInput(result)) return ACCEPTED;
  return failure(result.code, result.message);
}
