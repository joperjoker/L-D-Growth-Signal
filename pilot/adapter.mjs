import { randomUUID } from 'node:crypto';
import { accounts, binding, key, slots } from './fixtures.mjs';

export function requireAccess(condition) {
  if (!condition) throw new Error('Access or operation denied');
}

// Both stores receive the authenticated principal on every request. Routes come
// from the fixture assignment. An explicit target lets tests exercise the store directly.
export function adapter(store) {
  const sessions = new Map();
  function session(id) {
    const user = sessions.get(id);
    if (user && Date.now() >= user.expires) sessions.delete(id);
    requireAccess(sessions.has(id));
    return user;
  }
  return {
    async signIn(code, pin) {
      const account = accounts.find(a => a.code === code);
      requireAccess(account && typeof pin === 'string');
      const user = await store.authenticate(account, pin);
      requireAccess(account.route && account.active);
      const id = randomUUID();
      sessions.set(id, { ...user, route: account.route, expires: Date.now() + 30 * 60_000 });
      return { id, role: account.role };
    },
    read(id, target) {
      const user = session(id);
      return store.read(user, target ?? user.route);
    },
    write(id, record, target) {
      const user = session(id);
      return store.write(user, target ?? user.route, record);
    },
    signOut(id) { sessions.delete(id); }
  };
}

function draft(record) {
  return record.state === 'draft' && Object.keys(record).length === 4 &&
    ['source-check', 'draft-check'].includes(record.category) &&
    ['2026-12-18', '2026-12-19'].includes(record.day) && record.rubric === 'v1';
}
function validChange(before, after, learner) {
  if (!after || typeof after !== 'object' || Array.isArray(after)) return false;
  if (!before) return learner && draft(after);
  if (before.category !== after.category || before.day !== after.day ||
      before.rubric !== after.rubric) return false;
  if (learner) return before.state === 'draft' && after.state === 'pending' &&
    Object.keys(after).length === 4;
  return before.state === 'pending' && after.state === 'reviewed' &&
    Object.keys(after).length === 6 && after.decision === 'confirmed' &&
    Number.isInteger(after.level) && after.level >= 1 && after.level <= 5;
}

export function localStore() {
  const links = new Map();
  const identities = new Map(accounts.map((f, i) => {
    const uid = 'fixture-provider-' + i;
    if (f.actor) links.set(uid, binding(f));
    return [f.code, uid];
  }));
  const records = new Map();
  function access({ uid }, target) {
    const user = links.get(uid);
    const slot = slots.find(s => s.partition === target.partition && s.slot === target.slot);
    requireAccess(user?.active && slot && user.partition === slot.partition &&
      slot[user.role] === user.actor);
    return user.role === 'learner';
  }
  return {
    authenticate(f, pin) {
      const uid = identities.get(f.code);
      requireAccess(accounts.includes(f) && f.pin === pin && links.get(uid)?.active);
      return { uid };
    },
    read(user, target) {
      const learner = access(user, target);
      const row = records.get(key(target));
      requireAccess(learner || ['pending', 'reviewed'].includes(row?.state));
      return structuredClone(row ?? null);
    },
    write(user, target, row) {
      const learner = access(user, target);
      requireAccess(validChange(records.get(key(target)), row, learner));
      records.set(key(target), structuredClone(row));
    },
    // Test harness only. Never routed through the application.
    revoke(f) { links.get(identities.get(f.code)).active = false; }
  };
}
