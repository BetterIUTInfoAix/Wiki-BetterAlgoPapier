/**
 * Protocole du module WASM d'AlgoCompiler (`algo-wasm`).
 *
 * `run_algo`, `compile_algo` et `check_algo` renvoient du JSON en chaîne.
 * Ce module le lit et le valide, sans dépendre du WASM ni du DOM : il est
 * partagé par l'interface (`AlgoRunner`) et par le script de CI
 * `scripts/check-algo-blocks.ts`, et testé avec `node:test`.
 *
 * Aucune fonction ne lève d'exception : une réponse inattendue devient
 * `INVALID_RESPONSE`, affichable comme n'importe quelle erreur.
 */

export type AlgoError = {
  ok: false;
  code: string;
  phase: string;
  line: number | null;
  column: number | null;
  message: string;
  hint: string | null;
  rendered: string;
};

export type RunResult = {ok: true; output: string} | AlgoError;
export type CompileResult = {ok: true; python: string} | AlgoError;

export type Diagnostic = {
  code: string;
  phase: string;
  line: number | null;
  column: number | null;
  length: number | null;
  message: string;
  hint: string | null;
};

export const INVALID_RESPONSE: AlgoError = Object.freeze({
  ok: false,
  code: 'INTERNE',
  phase: 'interne',
  line: null,
  column: null,
  message: 'réponse illisible du compilateur',
  hint: null,
  rendered: 'Le compilateur a renvoyé une réponse illisible.',
});

/**
 * Le module WASM peut planter au lieu de répondre (récursion infinie :
 * « memory access out of bounds »). L'instance est alors inutilisable
 * jusqu'au rechargement de la page.
 */
export const COMPILER_CRASH: AlgoError = Object.freeze({
  ok: false,
  code: 'INTERNE',
  phase: 'interne',
  line: null,
  column: null,
  message: 'le compilateur a planté',
  hint: null,
  rendered:
    'Le compilateur a planté (une récursion sans fin ?). Recharge la page pour réessayer.',
});

/** Appelle le compilateur et lit sa réponse ; un plantage devient `COMPILER_CRASH`. */
export function guarded<T>(call: () => string, parse: (json: string) => T): T | AlgoError {
  let json: string;
  try {
    json = call();
  } catch {
    return COMPILER_CRASH;
  }
  return parse(json);
}

function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAlgoError(value: Record<string, unknown>): boolean {
  return (
    value.ok === false &&
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    typeof value.rendered === 'string'
  );
}

/** Lit un succès `{ok: true, <field>: string}` ou une erreur du compilateur. */
function parseResult<R>(json: string, field: string): R | AlgoError {
  const value = parseJson(json);
  if (!isRecord(value)) return INVALID_RESPONSE;
  if (value.ok === true && typeof value[field] === 'string') return value as R;
  if (isAlgoError(value)) return value as AlgoError;
  return INVALID_RESPONSE;
}

export function parseRunResult(json: string): RunResult {
  return parseResult<RunResult>(json, 'output');
}

export function parseCompileResult(json: string): CompileResult {
  return parseResult<CompileResult>(json, 'python');
}

export function parseDiagnostics(json: string): Diagnostic[] | AlgoError {
  const value = parseJson(json);
  if (!Array.isArray(value)) return INVALID_RESPONSE;
  const valid = value.every(
    (item) =>
      isRecord(item) &&
      typeof item.code === 'string' &&
      typeof item.message === 'string',
  );
  return valid ? (value as Diagnostic[]) : INVALID_RESPONSE;
}

/**
 * Entrées `saisir` : une ligne par `saisir`. Les lignes vides comptent,
 * sauf le dernier saut de ligne du champ (même règle que le playground).
 */
export function parseInputs(text: string): string[] {
  if (text === '') return [];
  const lines = text.replace(/\r/g, '').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** La meta d'un bloc (` ```algo norun `) est une liste de mots. */
export function hasMetaFlag(metastring: string | undefined, flag: string): boolean {
  return (metastring ?? '').split(/\s+/).includes(flag);
}

export function isRunnable(metastring: string | undefined): boolean {
  return !hasMetaFlag(metastring, 'norun');
}

export function isMissingInput(result: RunResult): boolean {
  return !result.ok && result.code === 'E301' && result.message.includes('aucune entrée fournie');
}

/** Simple indice d'interface : afficher la zone Entrées. */
export function hasSaisir(source: string): boolean {
  return /\bsaisir\s*\(/i.test(source);
}
