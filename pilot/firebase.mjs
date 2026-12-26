// Emulator-only REST transport. No environment or request can select a hosted origin.
import { requireAccess } from './adapter.mjs';
import { key } from './fixtures.mjs';

const auth = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:';
const root = 'http://127.0.0.1:8080/v1/projects/demo-growth-signal/databases/(default)/documents/';
const encode = v => {
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (v === null) return { nullValue: null };
  throw new Error('Invalid value');
};
const decode = v => v.integerValue !== undefined ? Number(v.integerValue) : Object.values(v)[0];
const map = (data, fn) => Object.fromEntries(Object.entries(data).map(([k,v]) => [k, fn(v)]));

export async function identity(action, email, password) {
  const res = await fetch(auth + action + '?key=demo-only', {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  requireAccess(res.ok);
  const { idToken, localId } = await res.json();
  requireAccess(idToken && localId);
  return { token: idToken, uid: localId };
}

export async function request(token, path, method = 'GET', data) {
  requireAccess(/^[a-zA-Z0-9_/-]+$/.test(path));
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = 'Bearer ' + token;
  const res = await fetch(root + path, {
    method, redirect: 'error', headers,
    body: data === undefined ? undefined : JSON.stringify({ fields: map(data, encode) })
  });
  if (res.status === 404 && method === 'GET') return null;
  if (!res.ok) throw new Error('Firestore ' + res.status);
  if (method === 'GET') return map((await res.json()).fields, decode);
}

export const firebaseStore = {
  authenticate: (f, pin) => identity('signInWithPassword', f.email, pin),
  read: ({token}, target) => request(token, key(target)),
  write: ({token}, target, data) => request(token, key(target), 'PATCH', data)
};
