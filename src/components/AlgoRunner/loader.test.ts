import {test} from 'node:test';
import assert from 'node:assert/strict';

import {createLoader, type AlgoModule} from './loader.ts';

const fakeModule = {} as AlgoModule;

test('deux appels simultanés ne chargent le module qu’une fois', async () => {
  let calls = 0;
  const load = createLoader(async () => {
    calls += 1;
    return fakeModule;
  });
  const [a, b] = await Promise.all([load(), load()]);
  assert.equal(calls, 1);
  assert.equal(a, fakeModule);
  assert.equal(b, fakeModule);
});

test('un échec de chargement n’est pas mis en cache', async () => {
  let calls = 0;
  const load = createLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error('réseau coupé');
    return fakeModule;
  });
  await assert.rejects(load(), /réseau coupé/);
  assert.equal(await load(), fakeModule);
  assert.equal(calls, 2);
});
