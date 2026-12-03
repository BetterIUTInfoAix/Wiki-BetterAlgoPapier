import {test} from 'node:test';
import assert from 'node:assert/strict';

import {
  COMPILER_CRASH,
  INVALID_RESPONSE,
  guarded,
  hasMetaFlag,
  hasSaisir,
  isMissingInput,
  isRunnable,
  parseCompileResult,
  parseDiagnostics,
  parseInputs,
  parseRunResult,
} from './protocol.ts';

test('parseRunResult lit un succès', () => {
  assert.deepEqual(parseRunResult('{"ok":true,"output":"1\\n"}'), {
    ok: true,
    output: '1\n',
  });
});

test('parseRunResult lit une erreur du compilateur', () => {
  const erreur = {
    ok: false,
    code: 'E301',
    phase: 'exécution',
    line: null,
    column: null,
    message: 'variable inconnue «x»',
    hint: null,
    rendered: "Erreur d'exécution : variable inconnue «x»",
  };
  assert.deepEqual(parseRunResult(JSON.stringify(erreur)), erreur);
});

test('parseRunResult rejette une réponse illisible', () => {
  assert.equal(parseRunResult('pas du json'), INVALID_RESPONSE);
  assert.equal(parseRunResult('{"foo":1}'), INVALID_RESPONSE);
  assert.equal(parseRunResult('{"ok":true}'), INVALID_RESPONSE);
  assert.equal(parseRunResult('null'), INVALID_RESPONSE);
});

test('parseCompileResult lit le Python généré', () => {
  const result = parseCompileResult('{"ok":true,"python":"print(1)\\n"}');
  assert.equal(result.ok && result.python, 'print(1)\n');
  assert.equal(parseCompileResult('{"ok":true,"output":"x"}'), INVALID_RESPONSE);
});

test('parseDiagnostics lit la liste des erreurs', () => {
  assert.deepEqual(parseDiagnostics('[]'), []);
  const diagnostic = {
    code: 'E102',
    phase: 'syntaxe',
    line: 1,
    column: 13,
    length: 1,
    message: 'fin de fichier inattendue',
    hint: 'il manque `;`',
  };
  assert.deepEqual(parseDiagnostics(JSON.stringify([diagnostic])), [diagnostic]);
  assert.equal(parseDiagnostics('{}'), INVALID_RESPONSE);
  assert.equal(parseDiagnostics('[{"code":1}]'), INVALID_RESPONSE);
});

test('parseInputs : une ligne par saisir, sans le dernier saut de ligne', () => {
  assert.deepEqual(parseInputs(''), []);
  assert.deepEqual(parseInputs('a\nb\n'), ['a', 'b']);
  assert.deepEqual(parseInputs('a\n\nb'), ['a', '', 'b']);
  assert.deepEqual(parseInputs('a\r\nb'), ['a', 'b']);
});

test('isRunnable et hasMetaFlag lisent des mots entiers', () => {
  assert.equal(isRunnable(undefined), true);
  assert.equal(isRunnable('norun'), false);
  assert.equal(isRunnable('title="x" norun'), false);
  assert.equal(isRunnable('norunning'), true);
  assert.equal(hasMetaFlag('erreur', 'erreur'), true);
  assert.equal(hasMetaFlag('norun erreur', 'erreur'), true);
  assert.equal(hasMetaFlag(undefined, 'erreur'), false);
});

test('isMissingInput repère une entrée saisir manquante', () => {
  const base = {ok: false as const, phase: 'exécution', line: null, column: null, hint: null, rendered: ''};
  assert.equal(
    isMissingInput({...base, code: 'E301', message: 'saisir : aucune entrée fournie pour «x» — ajoutez une ligne'}),
    true,
  );
  assert.equal(isMissingInput({...base, code: 'E301', message: 'variable inconnue «x»'}), false);
  assert.equal(isMissingInput({ok: true, output: ''}), false);
});

test('guarded lit la réponse du compilateur', () => {
  assert.deepEqual(guarded(() => '{"ok":true,"output":"1\\n"}', parseRunResult), {
    ok: true,
    output: '1\n',
  });
});

test('guarded transforme un plantage du WASM en erreur affichable', () => {
  // Récursion infinie : le module lève « memory access out of bounds ».
  const crash = () => {
    throw new Error('RuntimeError: memory access out of bounds');
  };
  assert.equal(guarded(crash, parseRunResult), COMPILER_CRASH);
  assert.equal(guarded(crash, parseDiagnostics), COMPILER_CRASH);
  assert.match(COMPILER_CRASH.rendered, /Recharge la page/);
});

test('hasSaisir indique si le bloc lit des entrées', () => {
  assert.equal(hasSaisir('saisir (x);'), true);
  assert.equal(hasSaisir('SAISIR(x);'), true);
  // Faux positif accepté : ce n'est qu'un indice pour afficher la zone Entrées.
  assert.equal(hasSaisir('afficher ("saisir (x)");'), true);
  assert.equal(hasSaisir('afficher (x);'), false);
});
