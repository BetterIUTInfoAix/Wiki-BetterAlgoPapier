# Compilateur dans les blocs `algo` — plan d'implémentation

> **Pour les agents :** sous-skill requis : superpowers:subagent-driven-development (recommandé) ou superpowers:executing-plans, tâche par tâche. Les étapes utilisent des cases `- [ ]`.

**Objectif :** sous chaque bloc ` ```algo ` du wiki, trois boutons — **Exécuter**, **Vérifier**, **Python** — qui appellent le compilateur AlgoCompiler compilé en WASM, dans le navigateur, sans serveur. La CI vérifie que chaque exemple tourne, et une PR de mise à jour s'ouvre toute seule à chaque nouvelle release du compilateur.

**Architecture :** swizzle *wrap* de `@theme/CodeBlock` (réputé `safe`) : on rend le bloc d'origine, puis un composant `AlgoRunner` si `className === 'language-algo'`. Le module WASM est importé dynamiquement **au premier clic** (`import('algo-wasm')`), jamais au rendu : rien ne tourne au SSR, et les pages ne téléchargent pas les 230 Ko de `.wasm` tant qu'on ne clique pas. Webpack repère le `new URL('algo_playground_bg.wasm', import.meta.url)` du module généré et émet le `.wasm` lui-même, sous la `baseUrl` : pas de copie dans `static/`, `init()` sans argument.

**Stack :** Docusaurus 3.10.2 (webpack), React 19, TypeScript 7, Node ≥ 24 (tests `node:test` avec suppression native des types).

**Spécification :** la conversation de conception du 2026-12-03 (pas de document séparé). Ses décisions sont recopiées ci-dessous.

## Décisions déjà vérifiées (ne pas rediscuter)

Toutes ont été testées le 2026-12-03 dans une copie isolée du wiki :

- `npm run build` réussit avec un wrap de `CodeBlock` qui fait `await import('algo-wasm')` puis `await m.default()` dans un `onClick`. Le build émet `build/<hash>.wasm`. Servi par `docusaurus serve`, le clic sur le premier bloc de `/boucles` charge `/Wiki-BetterAlgoPapier/<hash>.wasm` et affiche `{"ok":true,"output":"1\n2\n3\n"}`.
- `props.children` d'un bloc `algo` est la source brute (chaîne). `props.metastring` porte le texte après ` ```algo ` (type `Props` de `@theme/CodeBlock`).
- Les extraits sans en-tête `algorithme … debut … fin` s'exécutent.
- Boucle infinie : l'interpréteur s'arrête à 5 000 000 d'instructions (`E301 … boucle infinie ?`) en ~240 ms. Pas besoin de Web Worker.

## Contraintes globales

- Paquet : `"algo-wasm": "https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/download/v0.2.0/algocompiler-wasm-web-v0.2.0.tgz"` dans `dependencies` (alias npm, l'intégrité est figée par `package-lock.json`).
- API du module (fichier `algo_playground.d.ts` du paquet) : `default(): Promise<…>` (init), `run_algo(source: string, inputs_json: string, seed: number): string`, `check_algo(source: string): string`, `compile_algo(source: string): string`. Toutes renvoient du JSON.
- Graine : `Date.now() % 4294967296` (comme le playground).
- Entrées `saisir` : une ligne par `saisir`. Les lignes vides comptent, sauf le dernier retour à la ligne du champ (règle du playground, `readInputs` dans `AlgoCompiler/playground/app.js`).
- Le bouton **Exécuter** est masqué si la meta du bloc contient le mot `norun` (` ```algo norun `). **Vérifier** et **Python** restent toujours affichés.
- La meta `erreur` (` ```algo erreur `) marque un exemple **faux exprès**. Elle ne change rien à l'interface ; le script de la tâche 5 exige que ce bloc échoue.
- Les métas sont des mots séparés par des espaces : `norun` ne correspond pas à `norunning`.
- Version du compilateur : uniquement la dernière release **non préliminaire** d'AlgoCompiler, au format `^v[0-9]+\.[0-9]+\.[0-9]+$`. Toute autre valeur est rejetée avant d'être utilisée dans un shell ou une URL.
- Textes de l'interface en français, tutoiement comme le reste du wiki.
- Styles : variables Infima uniquement (`--ifm-*`), compatibles clair/sombre, contraste AA. Prendre `src/components/Exercises/styles.module.css` comme modèle.
- Toute sortie (programme, erreur `rendered`, Python) est rendue comme **texte** React, jamais en `dangerouslySetInnerHTML`.

## Points d'attention à la relecture

1. **Entrée `saisir` manquante** (`E301` dont le message contient `aucune entrée fournie`) : la zone Entrées doit être mise en évidence et recevoir le focus, sans rester dans un état d'erreur une fois l'exécution réussie. → test du parseur dans la tâche 1, vérification manuelle dans la tâche 3.
2. **Échec du chargement WASM** (réseau coupé, 404 après un déploiement) : message clair et nouvel essai possible au clic suivant. La promesse en échec ne doit pas rester en cache. → test dans la tâche 2.
3. **JSON illisible renvoyé par le module** : erreur « réponse illisible » affichée, pas d'exception React qui casserait la page. → test dans la tâche 1.
4. **Double clic pendant le premier chargement** : un seul téléchargement du `.wasm`, boutons désactivés pendant le chargement. → test du chargeur dans la tâche 2.
5. **Thème sombre** : panneaux de sortie et d'erreur lisibles dans les deux thèmes. → vérification manuelle dans la tâche 3.

---

## Tâche 0 : prérequis côté AlgoCompiler (aucun code ici)

- [ ] Vérifier que la PR BetterIUTInfoAix/AlgoCompiler#34 est mergée.
- [ ] Lancer le workflow « Release du module WASM (Node et web) » à la main avec `tag_name: v0.2.0`.
- [ ] Vérifier que l'archive existe :
  `gh release view v0.2.0 -R BetterIUTInfoAix/AlgoCompiler --json assets -q '.assets[].name'`
  doit lister `algocompiler-wasm-web-v0.2.0.tgz` et son `.sha256`.
- [ ] **À faire par le mainteneur du wiki (réglage de sécurité, pas par un agent)** : dans *Settings → Actions → General → Workflow permissions*, cocher « Allow GitHub Actions to create and approve pull requests ». Ce réglage est nécessaire pour la tâche 6.
  - Vérification : `gh api repos/BetterIUTInfoAix/Wiki-BetterAlgoPapier/actions/permissions/workflow` doit renvoyer `"can_approve_pull_request_reviews":true`.
  - Au 2026-12-03, il renvoie `false`.

## Tâche 1 : protocole (fonctions pures) et outillage de test

**Fichiers :**
- Créer : `src/components/AlgoRunner/protocol.ts`
- Créer : `src/components/AlgoRunner/protocol.test.ts`
- Modifier : `package.json` (script `test`, devDependency `@types/node@^24`), `tsconfig.json` (`"allowImportingTsExtensions": true`), `.github/workflows/deploy.yml` (étape `npm test` après `npm run typecheck`)

**Interfaces produites :**

```ts
export type AlgoError = {
  ok: false; code: string; phase: string;
  line: number | null; column: number | null;
  message: string; hint: string | null; rendered: string;
};
export type RunResult = {ok: true; output: string} | AlgoError;
export type CompileResult = {ok: true; python: string} | AlgoError;
export type Diagnostic = {
  code: string; phase: string; line: number | null; column: number | null;
  length: number | null; message: string; hint: string | null;
};
export const INVALID_RESPONSE: AlgoError; // code "INTERNE", rendered "Le compilateur a renvoyé une réponse illisible."
export function parseRunResult(json: string): RunResult;
export function parseCompileResult(json: string): CompileResult;
export function parseDiagnostics(json: string): Diagnostic[] | AlgoError;
export function parseInputs(text: string): string[];
export function hasMetaFlag(metastring: string | undefined, flag: string): boolean;
export function isRunnable(metastring: string | undefined): boolean; // !hasMetaFlag(meta, 'norun')
export function isMissingInput(result: RunResult): boolean;
export function hasSaisir(source: string): boolean; // /\bsaisir\s*\(/i
```

- [ ] **Étape 1 : écrire les tests qui échouent** (`protocol.test.ts`, `import {…} from './protocol.ts'`, `node:test` + `node:assert/strict`) :
  - `parseRunResult('{"ok":true,"output":"1\\n"}')` → `{ok: true, output: '1\n'}`
  - `parseRunResult('pas du json')` et `parseRunResult('{"foo":1}')` → `INVALID_RESPONSE`
  - `parseCompileResult('{"ok":true,"python":"print(1)\\n"}')` → `.python === 'print(1)\n'`
  - `parseDiagnostics('[]')` → `[]` ; un diagnostic `E102` ligne 1 colonne 13 est conservé ; `parseDiagnostics('{}')` → `INVALID_RESPONSE`
  - `parseInputs('')` → `[]` ; `parseInputs('a\nb\n')` → `['a','b']` ; `parseInputs('a\n\nb')` → `['a','','b']` ; `parseInputs('a\r\nb')` → `['a','b']`
  - `isRunnable(undefined)` → `true` ; `isRunnable('norun')` → `false` ; `isRunnable('title="x" norun')` → `false` ; `isRunnable('norunning')` → `true`
  - `hasMetaFlag('erreur', 'erreur')` → `true` ; `hasMetaFlag('norun erreur', 'erreur')` → `true` ; `hasMetaFlag(undefined, 'erreur')` → `false`
  - `isMissingInput` → `true` pour `{ok:false, code:'E301', message:'saisir : aucune entrée fournie pour «x» …'}`, `false` pour un autre `E301`
  - `hasSaisir('saisir (x);')` → `true` ; `hasSaisir('afficher ("saisir");')` → `true` (accepté : simple indice d'interface)
- [ ] **Étape 2 :** `npm test` (script : `node --test "src/**/*.test.ts"`) → échec, module `./protocol.ts` introuvable.
- [ ] **Étape 3 : implémenter `protocol.ts`.** `JSON.parse` dans un `try`, puis validation de forme minimale (`typeof ok === 'boolean'` et champ attendu de type `string`). Sinon `INVALID_RESPONSE`.
- [ ] **Étape 4 :** `npm test` → tout passe ; `npm run typecheck` → 0 erreur.
- [ ] **Étape 5 : commit** `feat(algo-runner): protocole du module WASM et tests node:test`

## Tâche 2 : chargeur WASM et bouton Exécuter

**Fichiers :**
- Modifier : `package.json` / `package-lock.json` (`npm i algo-wasm@<URL des contraintes>`)
- Créer : `src/components/AlgoRunner/loader.ts`, `src/components/AlgoRunner/loader.test.ts`
- Créer : `src/components/AlgoRunner/index.tsx`, `src/components/AlgoRunner/styles.module.css`
- Créer : `src/theme/CodeBlock/index.tsx` (wrap, sur le modèle de `src/theme/DocItem/Footer/index.tsx` : commentaire d'en-tête qui explique le wrap)

**Interfaces :**
- Consomme : `parseRunResult`, `parseInputs`, `isRunnable`, `isMissingInput`, `hasSaisir` (tâche 1).
- Produit :
  ```ts
  // loader.ts
  export type AlgoModule = typeof import('algo-wasm');
  export function createLoader(importer: () => Promise<AlgoModule>): () => Promise<AlgoModule>;
  export const loadAlgo: () => Promise<AlgoModule>; // createLoader(async () => { const m = await import('algo-wasm'); await m.default(); return m; })
  // index.tsx
  export default function AlgoRunner(props: {source: string; runnable: boolean}): ReactNode;
  ```

- [ ] **Étape 1 : tests du chargeur** (`loader.test.ts`, avec un `importer` factice) :
  - deux appels simultanés → l'`importer` n'est appelé **qu'une fois**, et les deux promesses donnent le même module ;
  - un `importer` qui rejette une fois puis réussit → le 1er appel rejette, le 2e réussit (pas de cache d'un échec).
- [ ] **Étape 2 :** `npm test` → échec.
- [ ] **Étape 3 : implémenter `createLoader`** : une promesse mémorisée, remise à `null` dans un `.catch` qui relance l'erreur.
- [ ] **Étape 4 :** `npm test` → passe.
- [ ] **Étape 5 : wrap `CodeBlock`.** Si `props.className === 'language-algo'` et que `children` est une chaîne : `<><CodeBlock {...props} /><AlgoRunner source={children} runnable={isRunnable(props.metastring)} /></>`. Sinon, le bloc d'origine seul.
- [ ] **Étape 6 : `AlgoRunner`, partie Exécuter.**
  - Barre d'actions sous le bloc.
  - Zone de texte « Entrées (une par ligne) », affichée seulement si `hasSaisir(source)`.
  - Panneau de sortie `<pre aria-live="polite">` avec un état parmi `idle | loading | ok | error`.
  - Clic : `loadAlgo()` → `run_algo(source, JSON.stringify(parseInputs(entrées)), graine)` → `parseRunResult`.
  - Sortie vide : afficher « (aucune sortie : le programme n'a rien affiché) ».
  - `isMissingInput` → classe `needed` sur la zone et `focus()`.
  - Échec de `loadAlgo` → « Impossible de charger le compilateur. Vérifie ta connexion puis réessaie. ».
  - Boutons `disabled` pendant `loading`.
- [ ] **Étape 7 : vérifier.**
  - `npm run typecheck && npm test && npm run build` → succès, et `ls build/*.wasm` affiche un fichier.
  - Puis `npm run serve` et, dans le navigateur, sur `/boucles` : le 1er bloc affiche `1 2 3` ; le bloc `tant_que`/`saisir (age)` avec l'entrée `19` affiche la question puis rien d'autre. Dans l'onglet réseau, le `.wasm` n'est demandé qu'au premier clic.
- [ ] **Étape 8 : commit** `feat(algo-runner): exécuter les blocs algo dans le navigateur`

## Tâche 3 : Vérifier et Python

**Fichiers :** modifier `src/components/AlgoRunner/index.tsx` et `styles.module.css`.

**Interfaces :** consomme `parseDiagnostics`, `parseCompileResult`, `loadAlgo`.

- [ ] **Étape 1 : Vérifier.**
  - `check_algo(source)` → `parseDiagnostics`.
  - Liste vide → « ✓ Aucune erreur détectée ».
  - Sinon, une ligne par diagnostic : `` `[E102] ligne 1, colonne 13 — message` ``, puis l'aide (`hint`) en dessous si elle existe.
  - `AlgoError` → son `rendered`.
- [ ] **Étape 2 : Python.**
  - `compile_algo(source)` → `parseCompileResult`.
  - Succès → le code est rendu avec `@theme-original/CodeBlock` et `language="python"`, ce qui donne la coloration et le bouton copier.
  - Échec → `rendered` dans le panneau d'erreur.
  - Un seul panneau de résultat par bloc : le dernier bouton cliqué remplace l'affichage précédent.
- [ ] **Étape 3 : vérifier dans le navigateur** (`npm run build && npm run serve`) :
  - `/guides/erreurs-frequentes` : **Vérifier** sur le bloc 1 → `E102` ; **Exécuter** sur la boucle infinie → message « boucle infinie ? » en moins d'une seconde.
  - `/boucles`, bloc `saisir (mot)` sans entrée → la zone Entrées est mise en évidence et reçoit le focus ; avec une entrée, l'exécution réussit et la mise en évidence disparaît.
  - Thème sombre : tous les panneaux restent lisibles.
- [ ] **Étape 4 : commit** `feat(algo-runner): vérifier et traduire en Python`

## Tâche 4 : contenu et documentation

**Fichiers :** blocs de `docs/` listés ci-dessous, `CONTRIBUTING.md`, `CHANGELOG.md`.

- [ ] **Étape 1 : ajouter `norun`** (` ```algo norun `) sur ces 17 blocs. Ce sont des extraits qui ne s'exécutent pas seuls (variable ou routine définie ailleurs, simple expression). Liste établie le 2026-12-03 en exécutant tous les blocs avec `run_algo` ; numéros = ligne de la clôture d'ouverture.
  - `docs/tests/conditions.md` : 18, 28, 54, 89, 97, 107
  - `docs/tests/operateurs.md` : 18, 49, 61, 88, 94, 98
  - `docs/donnees/tableaux.md` : 63
  - `docs/extension/utilisation.md` : 31
  - `docs/routines/fonctions.md` : 56
  - `docs/donnees/builtins.md` : 53, 82 — **provisoire** : `isdigit`/`isalpha` ne sont pas encore dans l'interpréteur ([BetterIUTInfoAix/AlgoCompiler#35](https://github.com/BetterIUTInfoAix/AlgoCompiler/issues/35)). À retirer quand #35 sera livré.

  Ne **pas** marquer `norun` les blocs de `guides/erreurs-frequentes.md` : leurs erreurs sont le sujet de la page. À la place, marquer `erreur` ses trois blocs faux exprès (lignes 18, 26, 44), pour la tâche 5.
- [ ] **Étape 2 :** vérifier que la coloration Prism (`src/prism/algo-papier.js`) n'est pas affectée par la meta : un bloc `norun` reste coloré dans `npm run serve`.
- [ ] **Étape 3 : `CONTRIBUTING.md`.** Nouvelle section « Blocs `algo` exécutables » :
  - les trois boutons ;
  - quand mettre `norun` et quand mettre `erreur` ;
  - la règle « Exemples vérifiés » : un bloc sans `norun` doit s'exécuter dans le wiki, et la CI le contrôle (tâche 5).
- [ ] **Étape 4 : `CHANGELOG.md`.** Sous `## [Non publié]`, `### Ajouté` : boutons Exécuter / Vérifier / Python sur les blocs `algo`, propulsés par AlgoCompiler (WASM).
- [ ] **Étape 5 :** `npm run typecheck && npm test && npm run build` → succès.
- [ ] **Étape 6 : commit** `docs(algo-runner): marque les extraits non exécutables et documente norun`

## Tâche 5 : vérifier tous les blocs `algo` en CI

**Fichiers :**
- Créer : `scripts/check-algo-blocks.ts`, `scripts/algo-blocks.ts`, `scripts/algo-blocks.test.ts`
- Modifier : `package.json` (script `"check:algo": "node scripts/check-algo-blocks.ts"`, et `test` élargi à `"node --test \"src/**/*.test.ts\" \"scripts/**/*.test.ts\""`), `.github/workflows/deploy.yml` (étape `npm run check:algo` après `npm test`)

**Interfaces :**
- Consomme : `hasMetaFlag`, `isRunnable`, `parseRunResult`, `parseDiagnostics`, `isMissingInput` (tâche 1, importés via `../src/components/AlgoRunner/protocol.ts`).
- Produit :
  ```ts
  // algo-blocks.ts (pur, sans WASM ni disque)
  export type AlgoBlock = {file: string; line: number; meta: string; source: string};
  export function extractAlgoBlocks(file: string, markdown: string): AlgoBlock[];
  export type BlockVerdict = {ok: true} | {ok: false; reason: string};
  export function judgeBlock(
    block: AlgoBlock,
    check: (source: string) => string,          // check_algo
    run: (source: string, inputs: string, seed: number) => string, // run_algo
  ): BlockVerdict;
  ```

**Règles de `judgeBlock`** (graine fixe `1`, entrées `"[]"`) :
- `norun` → toujours `ok` : le bloc n'est ni vérifié ni exécuté.
- `erreur` → `ok` seulement si `check` renvoie au moins un diagnostic **ou** si `run` échoue. Sinon `reason` vaut « exemple marqué `erreur` mais il passe ».
- Autres blocs → `ok` si `check` renvoie `[]` **et** si `run` réussit ou échoue uniquement par entrée manquante (`isMissingInput`). En effet, les blocs avec `saisir` attendent des entrées qu'on ne connaît pas. Sinon `reason` vaut `[CODE] message`.
- Réponse illisible (`INVALID_RESPONSE`) → échec.

- [ ] **Étape 1 : tests qui échouent** (`algo-blocks.test.ts`, avec des `check`/`run` factices) :
  - `extractAlgoBlocks` sur un Markdown contenant ` ```algo norun `, ` ```algo ` et ` ```python ` → deux blocs, `meta` `'norun'` et `''`, `line` = numéro de la ligne de clôture d'ouverture (en partant de 1).
  - Les 6 cas des règles ci-dessus, dont un bloc avec entrée manquante → `ok`, un `erreur` qui passe → échec, un bloc normal en `E301 variable inconnue` → échec dont la `reason` contient `E301`.
- [ ] **Étape 2 :** `npm test` → échec.
- [ ] **Étape 3 : implémenter `algo-blocks.ts`**, puis `check-algo-blocks.ts` (le CLI) :
  - parcourir récursivement `docs/` (`.md` et `.mdx`) ;
  - charger le WASM avec `initSync({module: readFileSync(fileURLToPath(import.meta.resolve('algo-wasm/algo_playground_bg.wasm')))})` ;
  - afficher `fichier:ligne raison` pour chaque échec, puis `N blocs vérifiés, M en échec` ;
  - code de sortie `1` s'il y a au moins un échec.
- [ ] **Étape 4 :** `npm test` → passe. Puis `npm run check:algo` → `0 en échec` (avec les métas de la tâche 4). Contrôle : retirer temporairement un `norun` de `docs/tests/conditions.md` → le script échoue sur ce bloc avec `E301`, puis remettre le `norun`.
- [ ] **Étape 5 : commit** `ci(algo): vérifie que chaque bloc algo du wiki s'exécute`

## Tâche 6 : PR automatique à chaque nouvelle release du compilateur

**Fichiers :**
- Créer : `scripts/algo-wasm-version.ts`, `scripts/algo-wasm-version.test.ts`
- Créer : `.github/workflows/bump-algo-wasm.yml`
- Modifier : `CONTRIBUTING.md` (section « Mettre à jour le compilateur »)

**Interfaces :**
- Produit :
  ```ts
  // algo-wasm-version.ts
  export const RELEASES = 'https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/download';
  export function isValidTag(tag: string): boolean;          // ^v\d+\.\d+\.\d+$
  export function assetName(tag: string): string;            // algocompiler-wasm-web-<tag>.tgz
  export function downloadUrl(tag: string): string;          // `${RELEASES}/<tag>/<assetName>`
  export function currentTag(packageJson: string): string;   // lit dependencies['algo-wasm'] ; lève une erreur si absent ou au mauvais format
  ```
  Avec `node scripts/algo-wasm-version.ts current`, le script affiche la version figée dans `package.json`. Avec `node scripts/algo-wasm-version.ts url <tag>`, il affiche l'URL de l'archive, ou sort en code `1` si la version n'est pas valide.

- [ ] **Étape 1 : tests qui échouent :**
  - `isValidTag('v0.3.0')` → `true` ; `'v0.3'`, `'0.3.0'`, `'v0.3.0-rc1'`, `'v0.3.0;rm'` → `false`.
  - `downloadUrl('v0.3.0')` → `https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/download/v0.3.0/algocompiler-wasm-web-v0.3.0.tgz`.
  - `currentTag` sur un `package.json` avec l'URL v0.2.0 → `'v0.2.0'`. Sans `algo-wasm`, ou avec une autre URL → lève une erreur.
- [ ] **Étape 2 :** `npm test` → échec. **Étape 3 :** implémenter. **Étape 4 :** `npm test` → passe.
- [ ] **Étape 5 : écrire `bump-algo-wasm.yml`.**
  - Déclencheurs : `schedule: cron '17 6 * * *'` et `workflow_dispatch`.
  - `permissions: {contents: write, pull-requests: write}`, `concurrency: bump-algo-wasm`.
  - Même style que `deploy.yml` (actions en `@vN`, Node lu dans `.nvmrc`).
  - Toutes les valeurs sont passées par `env:`, jamais interpolées `${{ }}` dans un `run:`.

  Étapes, chacune s'arrête **en succès** (`exit 0`, avec un `::notice::`) quand il n'y a rien à faire :
  1. `LATEST=$(gh release view -R BetterIUTInfoAix/AlgoCompiler --json tagName -q .tagName)`, puis validation avec `isValidTag` (sinon échec).
  2. `CURRENT=$(node scripts/algo-wasm-version.ts current)`. Si `LATEST == CURRENT` → « déjà à jour ».
  3. L'archive `assetName(LATEST)` n'est pas encore attachée à la release → « archive web pas encore publiée ». Le cron suivant réessaiera.
  4. La branche `deps/algo-wasm-$LATEST` existe déjà sur `origin` (`git ls-remote --exit-code --heads`) → « PR déjà ouverte ».
  5. `gh release download "$LATEST" -p "$ASSET" -p "$ASSET.sha256"` dans `$RUNNER_TEMP`, puis `sha256sum -c`. Une empreinte qui ne correspond pas → **échec**.
  6. `npm ci`, puis `npm install "algo-wasm@$(node scripts/algo-wasm-version.ts url "$LATEST")"`.
  7. `npm run typecheck && npm test && npm run build`. Un échec ici → **le job échoue**, sans PR.
  8. `npm run check:algo`, sortie capturée. Un échec ici n'arrête pas le job : la PR est ouverte en **brouillon** et la sortie va dans sa description. La cause la plus probable est un exemple à adapter, et c'est dans cette PR qu'on l'adaptera.
  9. Branche `deps/algo-wasm-$LATEST`, auteur `github-actions[bot]`, commit `chore(deps): algo-wasm $LATEST` (uniquement `package.json` et `package-lock.json`), push.
  10. Ouvrir la PR avec `gh pr create` (`GH_TOKEN: ${{ github.token }}`), vers `main`. Description :
      - lien vers les notes de version `https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/tag/$LATEST` ;
      - résultat des vérifications 7 et 8 ;
      - la phrase : « La CI du wiki ne se lance pas sur une PR ouverte par GitHub Actions : les vérifications ci-dessus en tiennent lieu. Pour la relancer, ferme puis rouvre la PR. »
- [ ] **Étape 6 : `CONTRIBUTING.md`, section « Mettre à jour le compilateur ».**
  - Le workflow quotidien et ce qu'il vérifie.
  - Que faire d'une PR brouillon : adapter les blocs listés, ou ouvrir une issue dans AlgoCompiler si c'est une régression du compilateur.
  - Mise à jour manuelle : `npm install "algo-wasm@$(node scripts/algo-wasm-version.ts url vX.Y.Z)"`.
- [ ] **Étape 7 : vérifier localement** ce qui peut l'être :
  - `npm test` → passe ;
  - `node scripts/algo-wasm-version.ts current` → `v0.2.0` ;
  - `node scripts/algo-wasm-version.ts url 'v0.3.0;x'` → code de sortie `1` ;
  - si `actionlint` est disponible, `actionlint .github/workflows/bump-algo-wasm.yml` → 0 erreur.
- [ ] **Étape 8 : commit** `ci(deps): PR automatique à chaque release d'AlgoCompiler`

**Vérification après merge sur `main`** (un `workflow_dispatch` n'est possible que depuis la branche par défaut) : lancer le workflow à la main. Tant que `v0.2.0` est la dernière release, il doit se terminer en succès avec la notice « déjà à jour ». Le chemin complet (branche, PR) ne sera exercé qu'à la prochaine release d'AlgoCompiler. Le signaler dans la PR comme limite connue.

## Hors périmètre (suites possibles)

- Déclenchement immédiat depuis AlgoCompiler (`repository_dispatch` à la fin de la release) au lieu du cron quotidien. Il faudrait un jeton inter-dépôts stocké en secret dans AlgoCompiler. Le cron suffit : il y a au plus un jour de délai.
- Retirer les deux `norun` provisoires de `builtins.md` quand AlgoCompiler#35 sera livré. La PR automatique de la tâche 6 sera le bon endroit pour le faire.
