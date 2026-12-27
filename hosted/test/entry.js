// Browser test entry only. No operator writes, raw tokens or credentials here.
import { connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator, doc, collection, getDocs, getDoc, setDoc, updateDoc, deleteDoc, deleteField } from 'firebase/firestore/lite';
import { createAdapter } from '../src/adapter.js';
import { mount } from '../src/view.js';

let identity, store;
const api = createAdapter({ projectId:'demo-gs-browser', apiKey:'emulator-only', appId:'1:000:web:000' },
  (auth, db) => {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings:true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    identity = auth;
    store = db;
  });
// Delay delivery of one legitimate acknowledgement to exercise stale UI responses.
let gate;
const send = api.confirmSession;
api.confirmSession = async (...args) => {
  const pending = gate;
  await send(...args);
  if (pending) {
    pending.received = true;
    await pending.wait;
    gate = undefined;
  }
};
mount(api);
window.fixture = {
  delay() {
    const { promise, resolve } = Promise.withResolvers();
    gate = { wait:promise, release:resolve, received:false };
  },
  received: () => gate?.received,
  resume: () => gate.release(),
  finished: () => !gate,
  uid: () => identity.currentUser?.uid ?? null,
  async check([action, path, data]) {
    try {
      if (action === 'list') await getDocs(collection(store, path));
      else if (action === 'get') await getDoc(doc(store, path));
      else if (action === 'createTicket') await setDoc(doc(store,path), {
        state:'pending', issuedAt:new Date(), expiresAt:new Date(Date.now()+60000), challenge:data
      });
      else if (action === 'set') await setDoc(doc(store, path), data);
      else if (action === 'edit') await updateDoc(doc(store, path), data);
      else if (action === 'ticket') await updateDoc(doc(store, path), {
        state:'confirmed', challenge:deleteField(), ...data
      });
      else if (action === 'delete') await deleteDoc(doc(store, path));
      else if (action === 'confirm') await api.confirm(4);
      else if (action === 'read') await api.read();
      else throw new Error('Unexpected test');
      return 'allowed';
    } catch (e) { return e.code ?? e.message; }
  }
};
