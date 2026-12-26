import test from 'node:test';
import assert from 'node:assert/strict';
import { firebaseStore, request } from '../firebase.mjs';
import { adapter } from '../adapter.mjs';
import { fixtures as f, key, main } from '../fixtures.mjs';
import { seed } from './seed.mjs';
import { contract, draft } from './contract.mjs';

const { revoke } = await seed();
const login = a => firebaseStore.authenticate(a, a.pin);
const forbid = (...args) => assert.rejects(request(...args), /Firestore 403/);
const path = key(main);

test('Rules directly deny anonymous, unbound, disabled, binding, assignment and list access', async () => {
  const { uid, token } = await login(f.learner);
  for (const bearer of [null, (await login(f.unknown)).token, (await login(f.disabled)).token]) {
    await forbid(bearer, path);
    await forbid(bearer, path, 'PATCH', draft);
  }
  for (const target of ['bindings/' + uid, 'zones/z51/slots/s79', 'elsewhere/s79']) {
    await forbid(token, target);
    await forbid(token, target, 'PATCH', { reviewer:'a71' });
  }
  await forbid(token, 'zones/z51/records');
  await forbid(token, 'zones/z51/records/unassigned', 'PATCH', draft);
});
test('Auth + Firestore • same adapter contract including direct cross-partition operations', async () => {
  await contract(adapter(firebaseStore), revoke);
});
test('Rules deny deleting a record, listing grants and changing assignment directly', async () => {
  const { token } = await login(f.remoteLearner);
  const own = key(f.remoteLearner.route);
  await forbid(token, own, 'DELETE');
  await forbid(token, 'bindings');
  await forbid(token, 'zones/z94/slots/s79', 'PATCH', { learner:'a71', reviewer:'a71' });
  await forbid(token, own, 'PATCH', { ...draft, state:'reviewed', decision:'confirmed', level:4 });
});
