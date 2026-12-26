import assert from 'node:assert/strict';
import { fixtures as f, main, other, isolated } from '../fixtures.mjs';

export const draft = { day: '2026-12-18', category: 'source-check', rubric: 'v1', state: 'draft' };
export const pending = { ...draft, state: 'pending' };
export const reviewed = { ...pending, state: 'reviewed', decision: 'confirmed', level: 4 };

export async function contract(api, revoke) {
  const login = async a => (await api.signIn(a.code, a.pin)).id;
  const deny = fn => assert.rejects(async () => fn(), /denied|Firestore 403/);
  const reject = (id, row, route) => deny(() => api.write(id, row, route));
  const hidden = (id, route) => deny(() => api.read(id, route));
  await deny(() => login(f.unknown));
  await deny(() => login(f.disabled));
  await deny(() => api.signIn(f.learner.code, '000000'));
  await hidden(undefined, main);
  await reject(undefined, draft, main);
  const [l,r,peer,u,cross,wrong] = await Promise.all(
    [f.learner,f.reviewer,f.peer,f.unassigned,f.remoteLearner,f.remoteReviewer].map(login)
  );
  assert.equal(await api.read(l), null);
  for (const row of [pending, reviewed, { ...draft, reviewer:'a71' }, { ...draft, text:'x' },
    { ...draft, level:4 }, { ...draft, rubric:'v2' }, { ...draft, day:'2026-02-30' },
    { ...draft, category:'other' }, { state:'draft' }]) await reject(l, row);
  await reject(r, draft);
  await reject(l, draft, other);
  await reject(l, draft, isolated);
  await api.write(l, draft);
  await reject(l, draft);
  assert.deepEqual(await api.read(l), draft);
  await hidden(r);
  await reject(r, reviewed);
  await reject(l, reviewed);
  await reject(l, { ...pending, decision:'confirmed' });
  await reject(l, { ...pending, day:'2026-12-19' });
  await api.write(l, pending);
  assert.deepEqual(await api.read(l), pending);
  assert.deepEqual(await api.read(r), pending);
  await reject(l, reviewed);
  await reject(l, draft);
  for (const actor of [peer,u,cross,wrong]) {
    await hidden(actor, main);
    await reject(actor, reviewed, main);
  }
  for (const row of [draft, pending, { ...reviewed, notes:'x' }, { ...reviewed, reviewer:'a45' },
    { ...reviewed, category:'draft-check' }, { ...reviewed, decision:'other' },
    ...[0, 6, 2.5, '4', null].map(level => ({ ...reviewed, level }))]) await reject(r, row);
  assert.deepEqual(await api.read(l), pending);
  api.signOut(l);
  await hidden(l);
  await reject(l, draft);
  await api.write(r, reviewed);
  await reject(r, reviewed);
  await reject(r, { ...reviewed, level:5 });
  assert.deepEqual(await api.read(r), reviewed);
  const fresh = await login(f.learner);
  assert.notEqual(fresh, l);
  assert.deepEqual(await api.read(fresh), reviewed);
  await hidden(peer, main);
  await hidden(u, main);
  await hidden(cross, main);
  await hidden(wrong, main);
  assert.equal(await api.read(peer), null);
  // Test revocation against otherwise valid next operations.
  await api.write(peer, draft);
  await revoke(f.peer);
  await reject(peer, pending);
  await api.write(cross, draft);
  await api.write(cross, pending);
  assert.deepEqual(await api.read(wrong), pending);
  await revoke(f.remoteReviewer);
  await reject(wrong, reviewed);
  await revoke(f.learner);
  await hidden(fresh);
  await reject(fresh, pending);
  await revoke(f.reviewer);
  await hidden(r);
  for (const id of [fresh,r,peer,u,cross,wrong]) api.signOut(id);
}
