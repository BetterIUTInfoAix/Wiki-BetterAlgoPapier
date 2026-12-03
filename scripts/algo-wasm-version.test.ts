import {test} from 'node:test';
import assert from 'node:assert/strict';

import {assetName, currentTag, downloadUrl, isValidTag} from './algo-wasm-version.ts';

test('isValidTag n’accepte que vX.Y.Z', () => {
  assert.equal(isValidTag('v0.3.0'), true);
  assert.equal(isValidTag('v12.0.10'), true);
  for (const tag of ['v0.3', '0.3.0', 'v0.3.0-rc1', 'v0.3.0;rm', '', ' v0.3.0']) {
    assert.equal(isValidTag(tag), false, tag);
  }
});

test('assetName et downloadUrl pointent vers l’archive web de la release', () => {
  assert.equal(assetName('v0.3.0'), 'algocompiler-wasm-web-v0.3.0.tgz');
  assert.equal(
    downloadUrl('v0.3.0'),
    'https://github.com/BetterIUTInfoAix/AlgoCompiler/releases/download/v0.3.0/algocompiler-wasm-web-v0.3.0.tgz',
  );
  assert.throws(() => downloadUrl('v0.3.0;x'), /version invalide/);
});

test('currentTag lit la version figée dans package.json', () => {
  const pkg = (dependency?: string) =>
    JSON.stringify({dependencies: dependency ? {'algo-wasm': dependency} : {}});
  assert.equal(currentTag(pkg(downloadUrl('v0.2.0'))), 'v0.2.0');
  assert.throws(() => currentTag(pkg()), /algo-wasm/);
  assert.throws(() => currentTag(pkg('^0.2.0')), /algo-wasm/);
  assert.throws(
    () => currentTag(pkg('https://example.com/algocompiler-wasm-web-v0.2.0.tgz')),
    /algo-wasm/,
  );
});
