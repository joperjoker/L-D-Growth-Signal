import { ticketTests } from './tickets.mjs';
import { setLogLevel } from 'firebase/app';
import { createServer } from 'node:http';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';

setLogLevel('silent');
const projectId = 'demo-gs-browser';
assert.equal(process.env.GCLOUD_PROJECT, projectId);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080');
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:9099');

const dbOrigin = 'http://127.0.0.1:8080';
const authOrigin = 'http://127.0.0.1:9099';
const { outputFiles } = await build({entryPoints:['test/entry.js'], platform:'browser',
  format:'esm', write:false, bundle:true});
const path = 'zones/z51/records/s79';
const pairPath = 'zones/z51/slots/s79';
const draft = { category:'draft-check', day:'2026-12-19', rubric:'v1', state:'draft' };
const pending = { ...draft, state:'pending' };
const decision = { state:'reviewed', level:4, decision:'confirmed' };
const reviewed = { ...pending, ...decision };
const env = await initializeTestEnvironment({ projectId, firestore:{host:'127.0.0.1',port:8080} });
const tickets = ticketTests(env, open);
const executablePath = process.env.CHROMIUM_PATH || await (await import('@sparticuz/chromium')).default.executablePath();
const browser = await chromium.launch({executablePath});
const errors = [];
// Serve real loopback files so Chromium runs its normal origin, preflight and CORS checks.
const files = new Map();
for (const name of ['index.html','app.js','style.css','web-config.js']) {
  files.set('/'+name, await readFile('build/'+name));
}
assert(!files.get('/app.js').toString().includes('window.fixture'));
assert(!files.get('/app.js').toString().includes('demo-gs-browser'));
const server = createServer((req, res) => {
  const url = req.url.replace(/^\/emulated\//, '/');
  if (req.method !== 'GET' || !files.has(url)) return res.writeHead(404).end();
  const type = url.endsWith('.js') ? 'text/javascript' : url.endsWith('.css') ? 'text/css' : 'text/html';
  res.writeHead(200, {'Content-Type':type + '; charset=utf-8','Cache-Control':'no-store'});
  res.end(req.url === '/emulated/app.js' ? outputFiles[0].contents : files.get(url));
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
console.log('Web SDK emulator journey, Chromium', browser.version());

// The test runner alone provisions invented grants using the emulator testing library.
// These operations are never used to prove an allow or deny.
async function fixtures(entries) {
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    for (const [key, value] of entries) await db.doc(key).set(value);
  });
}
function grant(uid, role, actor, partition='z51', slot='s79') {
  const route = {role,partition,slot};
  return [['access/' + uid, route], ['bindings/' + uid, { ...route, actor, active:true }]];
}
async function revoke(uid, role, actor) {
  const [key, link] = grant(uid, role, actor)[1];
  await fixtures([[key, { ...link, active:false }]]);
}

async function open(width, configured = true) {
  const context = await browser.newContext({ viewport:{width,height:844}, serviceWorkers:'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(9500);
  const observed = [];
  page.on('console', line => observed.push(line.text()));
  page.on('request', req => observed.push(req.url()));
  const requests = { records:0, access:0, sdk:0 };
  page.on('pageerror', err => errors.push(err.name));
  await context.route('**/*', async route => {
    const req = route.request();
    const target = new URL(req.url());
    if (target.origin === origin) return route.continue();
    if (![dbOrigin, authOrigin].includes(target.origin)) {
      errors.push('Unexpected external network request');
      return route.abort();
    }
    requests.sdk++;
    if (target.origin === dbOrigin) {
      const content = target.pathname + (req.postData() || '');
      if (content.includes('/records/')) requests.records++;
      if (content.includes('/access/')) requests.access++;
    }
    return route.continue();
  });
  await page.goto(origin + (configured ? '/emulated/index.html' : '/index.html'));
  const see = async name => {
    await page.getByRole('heading',{name,exact:true}).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  const click = name => page.getByRole('button',{name,exact:true}).press('Enter');
  const check = (...args) => page.evaluate(args => window.fixture.check(args), args);
  const deny = async (...args) => assert.equal(await check(...args), 'permission-denied', args[0] + ' must be denied');
  const noPersistence = async () => {
    const storage = await context.storageState({indexedDB:true});
    // SDK heartbeat metadata may exist. No provider session, assignment or work may persist.
    assert(!/firebaseLocalStorage|firebase:authUser|draft-check|source-check|2026-12-19|"s79"|"a71"|"a32"|refreshToken/.test(
      JSON.stringify(storage).replace(/gs-[a-f0-9-]{36}/g, 'instance')));
    const saved = await context.storageState();
    assert(!saved.cookies.length && !saved.origins.length);
    assert.equal(await page.evaluate(() => sessionStorage.length),0);
    assert.deepEqual(await page.evaluate(() => caches.keys()), []);
  };
  const clean = async () => {
    assert.equal(await page.locator('dl, #session b, select').count(),0);
    assert.doesNotMatch(await page.locator('body').innerText(), /Draft verification|4 \/ 5/);
    await noPersistence();
  };
  const start = async () => {
    const before = requests.records;
    await see('Start a test session');
    await click('Start anonymous session');
    await see('Access unavailable');
    await clean();
    assert.equal(requests.records, before);
    assert(requests.access > 0);
    const uid = await page.evaluate(() => window.fixture.uid());
    assert(uid);
    return uid;
  };
  const logout = async () => {
    await click('Sign out');
    await see('Start a test session');
    await page.waitForFunction(() => window.fixture.uid() === null);
    await clean();
    assert.equal(await check('read'), 'Access unavailable');
  };
  async function pauseTicket() {
    await page.evaluate(() => window.fixture.delay());
    return {
      started:page.waitForFunction(() => window.fixture.received()),
      resume:() => page.evaluate(() => window.fixture.resume()),
      finished:page.waitForFunction(() => window.fixture.finished())
    };
  }
  return {page, observed, pauseTicket, requests, click, see, check, deny, clean, noPersistence, start, logout, close:()=>context.close()};
}

try {
  const disabled = await open(390,false);
  await disabled.see('Configuration required');
  assert.equal(disabled.requests.sdk,0);
  assert(await disabled.page.evaluate(() => typeof window.fixture === 'undefined'));
  await disabled.close();
  console.log('PASS default static build requires configuration, no Auth or data call');
  await tickets.rejectedCases();
  for (const width of [1280,390]) await journey(width);
  assert.deepEqual(errors,[]);
  console.log('PASS loopback-only browser requests, 1280px and 390px. No recovery or hosted proof.');
} finally {
  server.close();
  await browser.close();
  await env.cleanup();
}

async function journey(width) {
  console.log('Journey at', width, 'CSS px');
  const l = await open(width), r = await open(width), x = await open(width);
  const proofs = await Promise.all([l,r,x].map(tickets.confirm));
  const [learner,reviewer,stranger] = proofs.map(t => t.uid);
  console.log('PASS open-tab proof, operator readback, replay denial, no grants or records after confirmation');
  assert.equal(new Set([learner,reviewer,stranger]).size,3);
  await x.deny('get',path);
  await x.deny('set',path,draft);
  await x.deny('set','bindings/'+stranger,{active:true});
  await x.deny('set','access/'+stranger,{role:'learner'});
  console.log('PASS independent anonymous sessions, no role or record requests before grants, direct reads and writes denied');

  const pair = {learner:'a71',reviewer:'a32'};
  await tickets.consume(proofs, [[pairPath,pair], ...grant(learner,'learner','a71'), ...grant(reviewer,'reviewer','a32'),
    ...grant(stranger,'reviewer','a41')]);
  console.log('PASS fixture transaction checks confirmed tickets, consumes them with fixture writes and verifies cleanup');
  await x.click('Check access');
  await x.see('Access unavailable');
  await x.deny('get','access/'+learner);
  await x.deny('get',pairPath);
  await x.deny('edit',pairPath,{reviewer:'a41'});
  await l.deny('get','bindings/'+learner);
  await l.deny('edit','access/'+learner,{role:'reviewer'});
  await l.deny('list','zones/z51/records');
  await l.deny('set',path,reviewed);
  await l.deny('set',path,{...draft,notes:'x'});
  await l.deny('set',path,{...draft,learner:'a71'});
  await r.deny('set',path,draft);
  await l.click('Check access');
  await l.see('Save a practice record');
  await l.page.getByLabel('Task').selectOption(draft.category);
  await l.page.getByLabel('Practice date').selectOption(draft.day);
  await l.click('Save draft');
  await l.see('Draft saved');
  await r.deny('get',path);
  await r.deny('edit',path,decision);
  await l.deny('edit',path,{state:'pending',day:'2026-12-18'});
  await l.click('Submit for review');
  await l.see('Pending review');
  assert(l.requests.records > 0);
  assert.equal(await l.page.getByText('Reviewed level').count(),0);
  await l.deny('edit',path,decision);
  assert.equal(await l.check('confirm'), 'Access unavailable');
  await l.deny('edit',pairPath,{reviewer:'a71'});
  await l.deny('delete',path);
  await x.deny('get',path);
  await x.deny('edit',path,decision);
  console.log('PASS learner saves and submits, pending has no reviewed level, no draft access, self-confirmation or re-assignment');

  // Simulate two separate partitions with identical opaque principal and slot IDs.
  await fixtures([['zones/z94/slots/s79',pair], ...grant(stranger,'reviewer','a32','z94')]);
  await x.deny('get',path);
  await x.deny('edit',path,decision);
  const signedOut = env.unauthenticatedContext().firestore();
  await assertFails(signedOut.doc(path).get());
  await assertFails(signedOut.doc(path).update(decision));

  await r.click('Check access');
  await r.see('Confirm a decision');
  await r.page.getByText('Draft verification').waitFor();
  for (const payload of [{...decision,level:6},{...decision,level:2.5},{...decision,decision:'other'},
    {...decision,raw:'x'},{...decision,category:'source-check'}]) await r.deny('edit',path,payload);
  // Removing the assignment invalidates an already open session before its next write.
  await fixtures([[pairPath,{...pair,reviewer:'a88'}]]);
  await r.deny('edit',path,decision);
  await fixtures([[pairPath,pair]]);
  await revoke(reviewer,'reviewer','a32');
  await r.deny('edit',path,decision);
  // Reprovision a different pending record. Stale forms must not decide it.
  const next = 'zones/z51/records/s80';
  await fixtures([['zones/z51/slots/s80',pair],[next,pending],
    ...grant(reviewer,'reviewer','a32','z51','s80')]);
  await r.deny('get',path);
  const before = r.requests.records;
  assert.equal(await r.check('confirm'), 'Access unavailable');
  assert.equal(r.requests.records, before);
  await fixtures(grant(reviewer,'reviewer','a32'));
  console.log('PASS valid write denied on revocation and stale confirmation cannot follow a reassignment');
  await r.page.getByLabel('Observed level').selectOption('4');
  await r.click('Confirm decision');
  await r.see('Decision confirmed');
  await r.deny('edit',path,{level:3});
  await r.deny('edit',path,decision);
  await l.click('Check for decision');
  await l.see('Decision confirmed');
  await l.page.getByText('4 / 5',{exact:true}).waitFor();
  assert(await l.page.evaluate(() => window.fixture.uid()) === learner);
  console.log('PASS mismatched and removed assignments, partition isolation, invalid/replayed decisions denied, assigned confirmation retrieved in original session');

  await l.noPersistence();
  await r.noPersistence();
  await revoke(reviewer,'reviewer','a32');
  await r.click('Refresh record');
  await r.see('Access unavailable');
  await r.clean();
  await r.deny('get',path);
  await r.logout();
  await l.logout();
  const replacement = await l.start();
  assert(replacement !== learner);
  await l.deny('get',path);
  const fresh = await open(390);
  const unrelated = await fresh.start();
  assert(unrelated !== learner);
  await fresh.deny('get',path);
  await fresh.logout();
  await x.logout();
  for (const tab of [l,r,x,fresh]) await tab.close();
  console.log('PASS revocation, sign-out and denial to fresh sessions');
  // Reset only this local demonstration's synthetic records for the next viewport.
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    for (const location of [path, next, pairPath, 'zones/z51/slots/s80', 'zones/z94/slots/s79',
      ...[learner,reviewer,stranger].flatMap(id => ['access/'+id,'bindings/'+id])]) {
      await db.doc(location).delete();
    }
  });
}
