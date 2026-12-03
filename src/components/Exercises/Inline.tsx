import type {ReactNode} from 'react';
import {Fragment} from 'react';

/**
 * Rendu de deux constructions inline, suffisantes pour les exercices :
 *   `du code`      → <code>du code</code>
 *   **du gras**    → <strong>du gras</strong>
 *
 * Volontairement limité à ces deux cas, et non un moteur Markdown complet :
 * en algo papier le caractère `*` est l'opérateur de multiplication
 * (`afficher (i * 2)`), donc supporter `*italique*` transformerait des
 * formules en italique. Pour un troisième besoin, on l'ajoute ici
 * volontairement, avec un test — pas de regex approchative.
 *
 * L'intérêt principal : le texte reste une chaîne JS, donc `age <- 19;`
 * ou `x >= 10` ne demande aucun échappement.
 */

const INLINE_PATTERN = /(`[^`]+`|\*\*[^*]+\*\*)/g;

/**
 * Cache des rendus inline : les textes des exercices sont des chaînes
 * statiques, donc le résultat est mis en cache (les éléments React sont
 * immutables, les réutiliser d'un rendu à l'autre est sûr). Évite de
 * re-splitter/recréer tout l'arbre à chaque re-rendu de l'exercice.
 */
const cache = new Map<string, ReactNode>();

export function renderInline(text: string): ReactNode {
  const hit = cache.get(text);
  if (hit !== undefined) return hit;

  const parts = text.split(INLINE_PATTERN).filter((part) => part !== '');

  const result = parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    if (
      part.startsWith('**') &&
      part.endsWith('**') &&
      part.length > 4
    ) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  });

  if (cache.size > 1000) cache.clear();
  cache.set(text, result);
  return result;
}
