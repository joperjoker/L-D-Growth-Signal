// Synthetic fixture operator. The emulator's reserved "owner" bypass is used
// only to seed assignments/bindings and model revocation, never for app traffic.
import { identity, request } from '../firebase.mjs';
import { accounts, binding, slots } from '../fixtures.mjs';

export async function seed() {
  if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080' ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099' ||
      process.env.GCLOUD_PROJECT !== 'demo-growth-signal') {
    throw new Error('Start fresh loopback emulators via the pilot npm scripts.');
  }
  const ids = new Map();
  const grant = (f, active) => request('owner', 'bindings/' + ids.get(f), 'PATCH', {
    ...binding(f), active
  });
  for (const f of accounts) {
    const { uid } = await identity('signUp', f.email, f.pin);
    ids.set(f, uid);
    if (f.actor) await grant(f, f.active);
  }
  for (const {partition, slot, learner, reviewer} of slots) {
    await request('owner', 'zones/' + partition + '/slots/' + slot, 'PATCH', { learner, reviewer });
  }
  return { revoke: f => grant(f, false) };
}
