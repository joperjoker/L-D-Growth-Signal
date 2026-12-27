import { initializeApp, deleteApp, setLogLevel } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, signInAnonymously, signOut } from 'firebase/auth';
import { getFirestore, getDoc, doc, setDoc, updateDoc, deleteField } from 'firebase/firestore/lite';

export const tasks = new Map([['source-check','Source reconciliation'], ['draft-check','Draft verification']]);
export const dates = new Map([['2026-12-18','18 Dec 2026'], ['2026-12-19','19 Dec 2026']]);

function requireValid(ok) {
  if (!ok) throw new Error('Access unavailable');
}

function validRecord(data, role) {
  if (!data) return role === 'learner';
  const final = data.state === 'reviewed';
  return tasks.has(data.category) && dates.has(data.day) && data.rubric === 'v1' &&
    Object.keys(data).length === (final ? 6 : 4) &&
    (final ? data.decision === 'confirmed' && Number.isInteger(data.level) &&
      data.level >= 1 && data.level <= 5 :
      data.state === 'pending' || (role === 'learner' && data.state === 'draft'));
}

// The optional setup hook is supplied only by the separately bundled test entry.
// No identity, grant, route or document data is stored in browser persistence.
export function createAdapter(config, setup) {
  // Never forward SDK request details to console or analytics.
  setLogLevel('silent');
  let active;
  function requireSession(s) {
    requireValid(s && s === active && s.auth.currentUser?.isAnonymous &&
      s.auth.currentUser.uid === s.uid);
  }
  async function close() {
    const s = active;
    active = undefined;
    if (!s) return;
    try { await signOut(s.auth); } finally { await deleteApp(s.app); }
  }
  async function start() {
    requireValid(config && !active);
    const app = initializeApp(config, 'gs-' + crypto.randomUUID());
    const auth = initializeAuth(app, { persistence: inMemoryPersistence });
    const db = getFirestore(app);
    const s = active = { app, auth, db };
    try {
      setup?.(auth, db);
      const { user } = await signInAnonymously(auth);
      s.uid = user.uid;
      requireSession(s);
    } catch (error) {
      if (active === s) await close();
      throw error;
    }
  }
  function sessionUid() {
    requireSession(active);
    return active.uid;
  }
  async function confirmSession(code, signal) {
    const s = active;
    requireSession(s);
    requireValid(/^[0-9a-f]{32}$/.test(code));
    const digest = crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
    code = '';
    const proof = Array.from(new Uint8Array(await digest), byte => byte.toString(16).padStart(2, '0')).join('');
    requireSession(s);
    requireValid(!signal.aborted);
    // Blind update only. Never accept a path or UID from the form.
    await updateDoc(doc(s.db, 'sessionTickets', s.uid), {
      state:'confirmed', challenge:deleteField(), proof
    });
    requireSession(s);
    requireValid(!signal.aborted);
  }
  async function authorised(operation, role) {
    const s = active;
    requireSession(s);
    const view = (await getDoc(doc(s.db, 'access', s.uid))).data();
    requireSession(s);
    requireValid(view && Object.keys(view).length === 3 &&
      ['learner','reviewer'].includes(view.role) && (!role || view.role === role) &&
      [view.partition,view.slot].every(v => typeof v === 'string' && /^[\w-]{3,64}$/.test(v)));
    const ref = doc(s.db, 'zones', view.partition, 'records', view.slot);
    // Never apply an on-screen decision to a different, newly assigned slot.
    // Only an explicit successful read can establish the next write target.
    if (role) requireValid(s.displayed === ref.path);
    s.displayed = undefined;
    // Firestore Rules independently recheck the binding and slot at operation time.
    const result = await operation(ref, view.role);
    requireSession(s);
    if (!role) s.displayed = ref.path;
    return result;
  }
  return {
    start, close, sessionUid, confirmSession,
    read: () => authorised(async (ref, role) => {
      const data = (await getDoc(ref)).data() ?? null;
      requireValid(validRecord(data, role));
      return { role, data };
    }),
    save(category, day) {
      requireValid(tasks.has(category) && dates.has(day));
      return authorised(ref => setDoc(ref, { category, day, rubric:'v1', state:'draft' }), 'learner');
    },
    submit: () => authorised(ref => updateDoc(ref, { state:'pending' }), 'learner'),
    confirm(level) {
      requireValid(Number.isInteger(level) && level >= 1 && level <= 5);
      return authorised(ref => updateDoc(ref, { state:'reviewed', decision:'confirmed', level }), 'reviewer');
    }
  };
}
