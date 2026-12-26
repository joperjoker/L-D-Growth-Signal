// Browser test entry only. No operator writes, raw tokens or credentials here.
import { connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator, doc, collection, getDocs, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore/lite';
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
mount(api);
window.fixture = {
  uid: () => identity.currentUser?.uid ?? null,
  async check([action, path, data]) {
    try {
      if (action === 'list') await getDocs(collection(store, path));
      else if (action === 'get') await getDoc(doc(store, path));
      else if (action === 'set') await setDoc(doc(store, path), data);
      else if (action === 'edit') await updateDoc(doc(store, path), data);
      else if (action === 'delete') await deleteDoc(doc(store, path));
      else if (action === 'confirm') await api.confirm(4);
      else if (action === 'read') await api.read();
      else throw new Error('Unexpected test');
      return 'allowed';
    } catch (e) { return e.code ?? e.message; }
  }
};
