---
sidebar_position: 1
title: Découper avec des fonctions
description: fonction, procedure et les marqueurs in/out/in_out enfin clairs.
format: mdx
---

# Découper avec des fonctions

**L’idée en une phrase :** une fonction, c’est un collègue à qui tu confies un bout de travail — tu lui **donnes** des infos, il te **rend** un résultat, et les marqueurs disent qui a le droit de toucher à quoi.

:::info[Prérequis]
[Variables](/decouverte/variables) et [Boucles](/boucles) — une fonction manipule des variables, souvent dans une boucle.
:::

## Le minimum vital

```algo
fonction double(x : in entier) renvoie entier
debut
    renvoie x * 2;
fin
```

Lis la première ligne comme une carte d’identité : elle s’appelle `double`, elle reçoit `x` (un entier, en lecture seule), et elle rend un entier.

Une procédure, c’est pareil mais sans rien rendre — elle **fait** au lieu de **calculer** :

```algo
procedure afficherBonjour(nom : in string)
debut
    afficher ("Bonjour ");
    afficher (nom);
fin
```

## Les marqueurs, avec une image

Imagine que tu prêtes ton cahier à un camarade :

| Marqueur | L’image | Ça veut dire |
|---|---|---|
| `in` | Tu lui montres ton cahier **sous plastique** | il lit, il ne peut rien changer |
| `out` | Tu lui donnes un **cahier vide** | il doit le remplir pour toi |
| `in_out` | Tu lui donnes **ton vrai cahier** | il lit et il peut modifier |

```algo
procedure incrementer(c : in_out entier)
debut
    c <- c + 1;
fin
```

## Pas à pas

```algo norun
declarer compteur : entier;
compteur <- 5;
incrementer (compteur);
afficher (compteur);
```

| Étape | Ligne lue | `compteur` | Ce qui se passe |
|---|---|---|---|
| 1 | `declarer compteur : entier;` puis `compteur <- 5;` | 5 | la boîte est déclarée puis initialisée |
| 2 | `incrementer (compteur);` | 5 → **6** | `in_out` : la procédure modifie la vraie boîte |
| 3 | `afficher (compteur);` | 6 | L’écran affiche : 6 |

Si le paramètre avait été `in`, l’étape 2 aurait été impossible : on ne modifie pas un cahier sous plastique. C’est toute la différence.

## Le cas particulier du prédicat

Une fonction qui renvoie un `booleen` a un nom spécial : un **prédicat**. On le nomme comme une question, souvent en anglais dans le code pro :

```algo
fonction isMultiple(x : in entier, k : in entier) renvoie booleen
debut
    renvoie modulo (x, k) vaut 0;
fin
```

`isMultiple`, `isPair`… : si le nom se lit comme une question fermée, c’est un prédicat. La référence recommande les préfixes anglais `is...`, `has...` et `are...`. Pour appeler `isMultiple`, on suppose que son diviseur `k` est non nul : le cas modulo par zéro n’est pas défini ici.

## Règle de sécurité : initialise tes `out`

Règle impérative du CM : **tout paramètre marqué `out` doit recevoir une valeur à l’intérieur du sous-programme.** Sinon, l’appelant récupère une case jamais remplie — un effet de bord qui pourrit les données sortantes :

```algo
procedure lireNote(n : out entier)
debut
    n <- 0;
    afficher ("Note ? ");
    saisir (n);
fin
```

Ici `n` est bien initialisé (via `saisir`) avant la fin de la procédure. Si tu oublies, c’est comme rendre un cahier vide en prétendant l’avoir rempli.

:::danger[Piège Casali]
`in` pour fournir une donnée, `out` pour produire un résultat, `in_out` pour consulter puis modifier une donnée existante. Si ta procédure « ne rend rien » alors qu’elle devrait, vérifie le marqueur en premier — pas le corps. Et une `fonction` se termine par `renvoie ...;`, une `procedure` n’a pas de `renvoie`.
:::

## À toi

- **Reproduire** : écris une fonction `carre` qui prend un entier `in` et renvoie son carré.
- **Adapter** : écris une procédure `echanger` avec deux paramètres `in_out` qui échange leur contenu (revois [Variables](/decouverte/variables)).
- **Créer** : une fonction `isPair` qui utilise `modulo` et renvoie un `booleen`, puis un algorithme qui l’utilise dans un `si`.

<details>
<summary>Solutions</summary>

```algo
fonction carre(x : in entier) renvoie entier
debut
    renvoie x * x;
fin
```

```algo
procedure echanger(a : in_out entier, b : in_out entier)
debut
    declarer tmp : entier;
    tmp <- a;
    a <- b;
    b <- tmp;
fin
```

```algo
fonction isPair(x : in entier) renvoie booleen
debut
    renvoie modulo (x, 2) vaut 0;
fin

algorithme testPair
debut
    declarer n : entier;
    saisir (n);
    si (isPair (n))
        afficher ("pair");
    sinon
        afficher ("impair");
    fsi
fin
```
</details>

**Prochaine étape :** [Installer l’extension](/extension/installation) — pour écrire tout ça avec coloration et snippets.

<Quiz
  id="fonctions-qcm-1"
  title="Qui a le droit de toucher à quoi"
  questions={[
    {
      question: "Ta procédure fait `c <- c + 1;`. Quel marqueur pour `c` ?",
      options: ["`in`", "`out`", "`in_out`"],
      correctAnswers: [2],
      explanation:
        "`in` est un cahier sous plastique : on lit, on ne modifie pas. Pour modifier la vraie boîte, il faut `in_out`.",
    },
    {
      question: "Qu'est-ce qui distingue une `fonction` d'une `procedure` ?",
      options: [
        "La fonction est plus courte",
        "La fonction renvoie un résultat avec `renvoie`, la procedure non",
        "La procedure ne peut pas afficher",
      ],
      correctAnswers: [1],
      explanation:
        "Une fonction **calcule** et rend quelque chose ; une procedure **fait** (afficher, saisir) sans rendre. Une procedure n'a jamais de `renvoie`.",
    },
    {
      question: "Une fonction `isPair` qui renvoie un `booleen`, comment on l'appelle ?",
      options: [
        "Un prédicat",
        "Une variable globale",
        "Un bloc à replier",
      ],
      correctAnswers: [0],
      explanation:
        "Une fonction qui renvoie un `booleen` est un **prédicat** : son nom se lit comme une question fermée (`isMultiple`, `hasValue`…).",
    },
    {
      question: "Une procédure a un paramètre `out` mais ne lui donne jamais de valeur. Quel est le risque ?",
      options: [
        "Aucun, l'appelant s'en fiche",
        "L'appelant récupère une case jamais remplie, une donnée sortante corrompue",
        "Le programme ne compile plus",
      ],
      correctAnswers: [1],
      explanation:
        "Règle impérative : tout `out` doit être rempli dans le sous-programme, sinon c'est rendre un cahier vide en prétendant l'avoir rempli.",
    },
  ]}
/>
