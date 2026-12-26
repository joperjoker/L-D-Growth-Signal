import test from 'node:test';
import { localStore, adapter } from '../adapter.mjs';
import { contract } from './contract.mjs';

test('Local adapter • authorised round trip, field/state boundaries, isolation and revocation', async () => {
  const store = localStore();
  await contract(adapter(store), store.revoke);
});
