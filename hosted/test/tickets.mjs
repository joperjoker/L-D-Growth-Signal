// Emulator fixtures only. Never import this module into either browser entry.
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { deleteField } from 'firebase/firestore';
import { assertFails } from '@firebase/rules-unit-testing';

const secret = () => randomBytes(16).toString('hex');
const digest = text => createHash('sha256').update(text, 'utf8').digest('hex');
const ticket = uid => 'sessionTickets/' + uid;
const edit = code => ({ state:'confirmed', proof:digest(code), challenge:deleteField() });

export function ticketTests(env, open) {
  assert.equal(process.env.GCLOUD_PROJECT, 'demo-gs-browser');
  const operator = fn => env.withSecurityRulesDisabled(ctx => fn(ctx.firestore()));
  async function inspect(uid, check) {
    await operator(async db => check((await db.doc(ticket(uid)).get()).data()));
  }
  async function discard(uid) {
    await operator(db => db.doc(ticket(uid)).delete());
    await inspect(uid, data => assert(!data));
  }
  async function issue(uid, age=1000, lifetime=240000) {
    const code = secret();
    const issuedAt = new Date(Date.now() - age);
    const expiresAt = new Date(+issuedAt + lifetime);
    const challenge = digest(digest(code));
    await operator(async db => {
      const ref = db.doc(ticket(uid));
      assert(!(await ref.get()).exists);
      await ref.set({ state:'pending', issuedAt, expiresAt, challenge });
    });
    return {uid, code, challenge, issuedAt, expiresAt};
  }
  function checked(row, t) {
    assert(row?.state === 'confirmed' && digest(row.proof) === t.challenge);
    assert(Object.keys(row).sort().join() === 'expiresAt,issuedAt,proof,state');
    assert(row.issuedAt.toMillis() === +t.issuedAt && row.expiresAt.toMillis() === +t.expiresAt);
    assert(row.expiresAt.toMillis() > Date.now());
  }
  async function reveal(tab) {
    assert(!await tab.page.locator('#uid, #code').count());
    await tab.click('Show session UID');
    await tab.see('Verify this tab');
    const uid = await tab.page.locator('#uid').textContent();
    assert(uid && uid === await tab.page.evaluate(() => window.fixture.uid()));
    return uid;
  }
  async function enter(tab, code) {
    const input = await tab.page.locator('#code').elementHandle();
    const label = await tab.page.locator('#uid').elementHandle();
    // No credential in assertion output, traces, URL, screenshots or console.
    await input.fill(code);
    const uid = await label.textContent();
    const privateValues = [uid, code, digest(code)];
    function safe(value) { assert(!privateValues.some(part => value.includes(part))); }
    async function checkStorage() {
      safe(JSON.stringify(await tab.page.context().storageState({indexedDB:true})));
      safe(await tab.page.evaluate(() => JSON.stringify(sessionStorage)));
      safe(tab.page.url());
      safe(tab.observed.join('\n'));
      await tab.noPersistence();
    }
    await checkStorage();
    return async () => {
      assert(await input.evaluate(el => el.value === ''));
      assert(await label.evaluate(el => el.textContent === ''));
      assert(!await tab.page.locator('#uid, #code').count());
      safe(await tab.page.locator('body').innerText());
      await checkStorage();
      await input.dispose();
      await label.dispose();
    };
  }

  async function confirm(tab) {
    await tab.start();
    const uid = await reveal(tab);
    const t = await issue(uid);
    const cleared = await enter(tab, t.code);
    const before = [tab.requests.access, tab.requests.records];
    await tab.click('Confirm session');
    await tab.see('Session confirmed');
    await cleared();
    assert.deepEqual([tab.requests.access, tab.requests.records], before);
    await inspect(uid, data => checked(data,t));
    await tab.deny('get',ticket(uid));
    await tab.deny('ticket',ticket(uid),{proof:digest(t.code)});
    await tab.click('Check access');
    await tab.see('Access unavailable');
    await tab.clean();
    assert.equal(tab.requests.records, before[1]);
    await tab.deny('get','zones/z51/records/s79');
    await tab.deny('get','access/'+uid);
    return { ...t, tab };
  }

  // Independent emulator readback, followed by the test equivalent of a
  // single operator transaction. A live operator surface is outside this test.
  async function consume(proofs, documents) {
    for (const t of proofs) {
      assert(!t.tab.page.isClosed() && await t.tab.page.evaluate(() => window.fixture.uid()) === t.uid);
      await inspect(t.uid, data => checked(data,t));
    }
    await operator(db => db.runTransaction(async tx => {
      for (const t of proofs) checked((await tx.get(db.doc(ticket(t.uid)))).data(),t);
      for (const [path, data] of documents) tx.set(db.doc(path), data);
      for (const t of proofs) tx.delete(db.doc(ticket(t.uid)));
    }));
    for (const t of proofs) await inspect(t.uid, row => assert(!row));
  }

  async function rejectedCases() {
    const tab = await open(390);
    await tab.start();
    let uid = await reveal(tab);
    const none = secret();
    let cleared = await enter(tab, none);
    await tab.click('Confirm session');
    await tab.see('Session not confirmed');
    await cleared();
    await inspect(uid, data => assert(!data));
    await tab.deny('createTicket',ticket(uid),digest(digest(none)));
    await tab.deny('list','sessionTickets');
    await tab.logout();
    console.log('PASS missing ticket and client create/list denied');

    for (const [age, lifetime, wrong] of [[1000,240000,true],[310000,240000,false],
      [1000,360000,false],[-60000,240000,false]]) {
      await tab.start();
      uid = await reveal(tab);
      const t = await issue(uid, age, lifetime);
      cleared = await enter(tab, wrong ? secret() : t.code);
      await tab.click('Confirm session');
      await tab.see('Session not confirmed');
      await cleared();
      await inspect(uid, data => assert(data?.state === 'pending' && data.challenge === t.challenge));
      await discard(uid);
      await tab.logout();
    }
    console.log('PASS incorrect code, expired, overlong and future tickets denied and removed');

    await tab.start();
    uid = await reveal(tab);
    const t = await issue(uid);
    const ref = ticket(uid);
    const proof = digest(t.code);
    await tab.deny('get',ref);
    await tab.deny('list','sessionTickets');
    await tab.deny('delete',ref);
    await tab.deny('edit',ref,{state:'confirmed'});
    for (const change of [{state:'pending'}, {state:'cancelled'}, {actor:'other'},
      {expiresAt:0}, {issuedAt:0}, {uid:'other'}, {proof:t.challenge}]) {
      await tab.deny('ticket',ref,{proof,...change});
    }
    await tab.deny('edit',ref,{proof,state:'confirmed'});
    const fresh = await open(1280);
    await fresh.start();
    await fresh.deny('ticket',ref,{proof});
    await reveal(fresh);
    const otherCleared = await enter(fresh,t.code);
    await fresh.click('Confirm session');
    await fresh.see('Session not confirmed');
    await otherCleared();
    await fresh.logout();
    await fresh.close();
    const signedOut = env.unauthenticatedContext();
    const otherProvider = env.authenticatedContext(uid,{firebase:{sign_in_provider:'password'}});
    for (const ctx of [signedOut,otherProvider]) {
      await assertFails(ctx.firestore().doc(ref).update(edit(t.code)));
    }
    await inspect(uid, row => assert(row.state === 'pending'));
    await tab.deny('get','access/'+uid);
    cleared = await enter(tab, t.code);
    await tab.click('Cancel');
    await tab.see('Check cancelled');
    await cleared();
    await discard(uid);
    await tab.logout();
    console.log('PASS read/delete, missing proof, altered shape/time, cross-UID, fresh, signed-out and non-anonymous requests denied');

    for (const action of ['signout','exit']) {
      await tab.start();
      uid = await reveal(tab);
      cleared = await enter(tab,secret());
      if (action === 'signout') await tab.logout();
      else {
        await tab.page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
        await tab.see('Start a test session');
      }
      await cleared();
    }
    await tab.start();
    uid = await reveal(tab);
    const abandoned = await issue(uid);
    await enter(tab,abandoned.code);
    await tab.page.reload();
    assert(uid !== await tab.start());
    await tab.deny('ticket',ticket(uid),{proof:digest(abandoned.code)});
    await discard(uid);
    await tab.logout();
    console.log('PASS cancel, sign-out and page exit wipe private fields, reload cannot recover a ticket');

    for (const action of ['cancel','signout']) {
      await tab.start();
      uid = await reveal(tab);
      const interrupted = await issue(uid);
      cleared = await enter(tab,interrupted.code);
      const gate = await tab.pauseTicket();
      await tab.click('Confirm session');
      await gate.started;
      if (action === 'cancel') await tab.click('Cancel');
      else await tab.logout();
      await cleared();
      await gate.resume();
      await gate.finished;
      await tab.see(action === 'cancel' ? 'Check cancelled' : 'Start a test session');
      await tab.clean();
      await discard(uid);
      if (action === 'cancel') await tab.logout();
    }
    await tab.close();
    console.log('PASS late acknowledgements ignored after cancel/sign-out, uncertain tickets discarded without grants');
  }
  return { rejectedCases, confirm, consume };
}
