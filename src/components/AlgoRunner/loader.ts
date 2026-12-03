/**
 * Chargement paresseux du compilateur AlgoCompiler (module WASM `algo-wasm`).
 *
 * Le module n'est importé qu'au premier clic, jamais au rendu : rien ne
 * s'exécute au SSR de Docusaurus, et les pages ne téléchargent pas le
 * `.wasm` tant qu'on ne s'en sert pas. Webpack repère le
 * `new URL('…_bg.wasm', import.meta.url)` du module et émet le `.wasm`
 * sous la `baseUrl` : `init()` n'a besoin d'aucun argument.
 */
export type AlgoModule = typeof import('algo-wasm');

/**
 * Mémorise le chargement : les appels simultanés partagent la même promesse.
 * Un échec (réseau coupé, `.wasm` introuvable) n'est pas mis en cache, pour
 * qu'un nouveau clic puisse réessayer.
 */
export function createLoader(
  importer: () => Promise<AlgoModule>,
): () => Promise<AlgoModule> {
  let pending: Promise<AlgoModule> | null = null;
  return () => {
    pending ??= importer().catch((error: unknown) => {
      pending = null;
      throw error;
    });
    return pending;
  };
}

export const loadAlgo = createLoader(async () => {
  const algo = await import('algo-wasm');
  await algo.default();
  return algo;
});
