# Changelog

Toutes les évolutions notables de ce wiki sont documentées dans ce fichier.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et le
versionnement suit [SemVer](https://semver.org/lang/fr/).

Ce dépôt ne contient que le **wiki**. L'extension VSCode
[BetterAlgoPapier](https://github.com/BetterIUTInfoAix/BetterAlgoPapier) est
versionnée séparément.

## [Non publié]

### Ajouté

- Blocs `algo` exécutables : sous chaque bloc, les boutons **Exécuter**
  (avec un champ *Entrées* pour les `saisir`), **Vérifier** et **Python**,
  propulsés par le compilateur AlgoCompiler compilé en WASM et chargé au
  premier clic. Les extraits qui ne tournent pas seuls sont marqués
  ` ```algo norun ` (voir CONTRIBUTING.md).
- CI : `npm run check:algo` exécute chaque bloc `algo` du wiki ; un workflow
  quotidien ouvre une PR de mise à jour à chaque nouvelle release
  d'AlgoCompiler.

### Modifié

- Compilateur AlgoCompiler v0.3.0 : les exemples `isdigit` / `isalpha` de
  « Fonctions intégrées » s'exécutent (fonctions sur les caractères) ; une
  récursion sans fin affiche une erreur au lieu de bloquer les boutons.
- Page d'accueil : la section « compilateur » présente désormais
  **AlgoCompiler** comme disponible (playground web + CLI), avec boutons
  d'action vers le playground et le dépôt. Tagline et README mises à jour.

## [1.1.1] — 2026-12-03

Correctifs de performance et de persistance. Aucun changement d'API.

### Corrigé

- **Boucle infinie de re-rendus** dans les exercices (`Quiz`, `FillInBlank`)
  lorsqu'une sauvegarde existait dans localStorage : la fonction renvoyée par
  `useEffectEvent` change d'identité à chaque rendu, ce qui réexécutait la
  restauration à chaque rendu (jusqu'à ~600 000 mutations DOM en 5 s mesurées)
  et écrasait les réponses en cours. La restauration ne s'exécute désormais
  qu'une fois par exercice. La persistance des réponses fonctionne à nouveau
  (clic → rechargement → réponse restaurée).
- Saccades à chaque clic/frappe dans les exercices : la sauvegarde localStorage
  (écriture synchrone bloquante) est désormais délayée de 300 ms, et le rendu
  inline (`code`/`**gras**`) est mis en cache.
- Animation des menus dépliants de la sidebar : durée plafonnée à 180 ms en
  `ease-out` (au lieu d'une durée dynamique > 300 ms en `ease-in-out`), sans
  `will-change` inutile.

## [1.1.0] — 2026-12-03

### Ajouté

- Composant `CodeWindow` partagé pour les fenêtres de code de la page
  d'accueil (héros + extension VSCode), avec une palette de coloration
  syntaxique unique (`syntax.module.css`).

### Modifié

- Dépendances à jour : react/react-dom 19.3.1, TypeScript 7.0.2,
  @mdx-js/react 3.1.1, clsx 2.1.1, prism-react-renderer 2.4.1,
  @types/react 19.3.3.
- Exercices (`Quiz`, `FillInBlank`) : la restauration localStorage passe par
  `useEffectEvent` (React 19.2+) — l'effet ne dépend plus des props recréées
  à chaque rendu MDX et ne s'exécute qu'au montage.
- Page d'accueil : héros sans dégradé, pastilles de fenêtre supprimées,
  badge d'exercice en minuscules (plus de capitales suivies d'un
  espacement).
- `tsconfig.json` compatible TypeScript 7 (`baseUrl` supprimé, `paths`
  relatif au fichier).

### Corrigé

- Contraste AA du badge QCM en mode sombre (fond `#1e3a8a`, texte `#e0e7ff`).
- Signalement d'un texte à trous : `kind="fillblank"` dédié (label et tag de
  titre d'issue propres), au lieu de réutiliser `kind="quiz"`.
- Navigation « Suivant » des exercices : URL résolue (`nextPage.href`) et
  contrôle same-origin avant `location.assign`.
- `prism-include-languages.js` : restaure le global `Prism` précédent au lieu
  de le remplacer par l'objet courant.
- `aria-label` des trous : marqueurs inline (`code`, **gras**) retirés.

## [1.0.1] — 2026-09-29

Correctif de contenu. Aucun changement d'API, aucun changement de
comportement des exercices.

### Retiré

- Page `/exercices-demo` (« Démo exercices interactifs »). C'était un
  échafaudage de développement : elle apparaissait dans le menu latéral comme
  si elle était un cours, à côté des 16 vraies pages, et dans le sitemap
  public. L'API des composants est documentée dans `CONTRIBUTING.md`, qui
  couvre le QCM simple, le QCM à choix multiple, le texte à trous et la
  convention des `id` — rien n'est perdu pour les contributeurs.

## [1.0.0] — 2026-09-29

Première version stable : le parcours pédagogique complet, les exercices
interactifs, et un moyen simple de signaler les erreurs de contenu.

### Exercices interactifs

- `<Quiz />` — QCM à choix unique (boutons radio) ou multiple (cases à cocher),
  avec feedback immédiat et une explication par question.
- `<FillInBlank />` — texte à trous, correction souple insensible à la casse,
  aux accents et aux espaces, plusieurs réponses acceptées par trou.
- **13 pages de cours sur 16** dotées d'exercices, plus une page de
  démonstration (`/exercices-demo`).
- Persistance du statut « Résolu » en `localStorage` — best-effort, ignorée si
  le stockage est indisponible (navigation privée).
- Bouton **Suivant** : va vers l'exercice suivant sur la page, et si l'exercice
  est le dernier, vers la page suivante du parcours.
- Bouton **Signaler** sur chaque exercice et chaque page : un clic ouvre une
  issue GitHub avec le contexte déjà rempli (page, exercice, énoncé, et pour un
  QCM les réponses retenues par l'élève). Deux issue forms dédiés — un pour les
  QCM, un pour les pages de cours.
- Les textes d'exercice acceptent deux constructions inline : `` `du code` `` et
  `**du gras**`. Volontairement pas d'italique : le `*` est l'opérateur de
  multiplication de l'algo papier.
- Accessibilité : questions en `fieldset`/`legend`, feedback annoncé en
  `role="status"`, focus visible au clavier, badges lisibles en thème clair,
  respect de `prefers-reduced-motion`, cibles tactiles de 44 px.

### Contenu

- Parcours pédagogique en 7 chapitres, 16 pages.
- Structure commune à chaque page : idée en une phrase → minimum vital → pas à
  pas → piège Casali → à toi → prochaine étape.
- Coloration syntaxique du langage `algo`, portée depuis l'extension.
- Admonitions migrées au format directive v4.

### Landing page

- Refonte complète en cinq sections : héros, chiffres clés, chapitres,
  extension, compilateur.
- Exemple d'algorithme coloré à la main dans le héros, sans dépendance Prism.

### Infrastructure

- Docusaurus 3.10, TypeScript, Node ≥ 24.
- Recherche hors ligne en français.
- Déploiement GitHub Pages via GitHub Actions, avec `typecheck` et `build` en
  garde-fou.
- `format: mdx` dans le frontmatter : une page `.md` peut héberger du JSX sans
  être renommée.

### Corrections

- `**gras**` et `` `code` `` s'affichaient littéralement dans les exercices : le
  Markdown n'est pas compilé dans une chaîne JavaScript passée en prop MDX.
  Douze backticks étaient concernés sur la seule page de démonstration.
- Le bouton « Suivant » ne faisait rien sur une page ne contenant qu'un seul
  exercice.
- Admonitions cassées par le changement de format de Docusaurus.
