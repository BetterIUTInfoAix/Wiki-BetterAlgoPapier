import {test} from 'node:test';
import assert from 'node:assert/strict';

import {extractAlgoBlocks, judgeBlock, type AlgoBlock} from './algo-blocks.ts';

const OK_RUN = JSON.stringify({ok: true, output: '1\n'});
const NO_ERROR = '[]';

function runError(code: string, message: string): string {
  return JSON.stringify({
    ok: false,
    code,
    phase: 'exécution',
    line: null,
    column: null,
    message,
    hint: null,
    rendered: `Erreur d'exécution : ${message}`,
  });
}

const E102 = JSON.stringify([
  {code: 'E102', phase: 'syntaxe', line: 1, column: 5, length: 1, message: 'il manque `;`', hint: null},
]);

function block(meta: string, source = 'afficher (1);\n'): AlgoBlock {
  return {file: 'docs/x.md', line: 3, meta, source};
}

test('extractAlgoBlocks trouve les blocs algo, leur meta et leur ligne', () => {
  const markdown = [
    '# Titre',
    '',
    '```algo norun',
    'x <- 1;',
    '```',
    '',
    '```python',
    'print(1)',
    '```',
    '',
    '```algo',
    'afficher (1);',
    '```',
  ].join('\n');
  assert.deepEqual(extractAlgoBlocks('docs/x.md', markdown), [
    {file: 'docs/x.md', line: 3, meta: 'norun', source: 'x <- 1;\n'},
    {file: 'docs/x.md', line: 11, meta: '', source: 'afficher (1);\n'},
  ]);
});

test('un bloc norun n’est ni vérifié ni exécuté', () => {
  const never = () => assert.fail('ne doit pas être appelé');
  assert.deepEqual(judgeBlock(block('norun'), never, never), {ok: true});
});

test('un bloc valide qui s’exécute passe', () => {
  assert.deepEqual(judgeBlock(block(''), () => NO_ERROR, () => OK_RUN), {ok: true});
});

test('une entrée saisir manquante est acceptée', () => {
  const missing = runError('E301', 'saisir : aucune entrée fournie pour «x» — ajoutez une ligne');
  assert.deepEqual(judgeBlock(block(''), () => NO_ERROR, () => missing), {ok: true});
});

test('une erreur d’exécution fait échouer le bloc', () => {
  const verdict = judgeBlock(
    block(''),
    () => NO_ERROR,
    () => runError('E301', 'variable inconnue «x»'),
  );
  assert.equal(verdict.ok, false);
  assert.match(verdict.ok ? '' : verdict.reason, /E301/);
});

test('une erreur de vérification fait échouer le bloc', () => {
  const verdict = judgeBlock(block(''), () => E102, () => OK_RUN);
  assert.equal(verdict.ok, false);
  assert.match(verdict.ok ? '' : verdict.reason, /E102/);
});

test('un bloc erreur doit échouer', () => {
  assert.deepEqual(judgeBlock(block('erreur'), () => E102, () => OK_RUN), {ok: true});
  assert.deepEqual(
    judgeBlock(block('erreur'), () => NO_ERROR, () => runError('E301', 'boucle infinie ?')),
    {ok: true},
  );
  const verdict = judgeBlock(block('erreur'), () => NO_ERROR, () => OK_RUN);
  assert.equal(verdict.ok, false);
  assert.match(verdict.ok ? '' : verdict.reason, /marqué `erreur` mais il passe/);
});

test('un plantage du compilateur fait échouer le bloc sans arrêter le script', () => {
  const crash = () => {
    throw new Error('RuntimeError: memory access out of bounds');
  };
  const verdict = judgeBlock(block(''), () => NO_ERROR, crash);
  assert.equal(verdict.ok, false);
  assert.match(verdict.ok ? '' : verdict.reason, /INTERNE/);
  assert.equal(judgeBlock(block('erreur'), crash, () => OK_RUN).ok, false);
});

test('une réponse illisible fait échouer le bloc', () => {
  assert.equal(judgeBlock(block(''), () => 'pas du json', () => OK_RUN).ok, false);
  assert.equal(judgeBlock(block(''), () => NO_ERROR, () => 'pas du json').ok, false);
});
