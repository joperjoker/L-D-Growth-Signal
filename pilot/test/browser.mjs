import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { fixtures as f } from '../fixtures.mjs';

const firebase = process.argv.includes('--firebase');
const executablePath = process.env.CHROMIUM_PATH ||
  await (await import('@sparticuz/chromium')).default.executablePath();
const browser = await chromium.launch({ executablePath });
console.log('Chromium', browser.version(), firebase ? 'Auth + Firestore emulators' : 'local memory');
const server = spawn(process.execPath, ['server.mjs','--ephemeral', ...(firebase ? ['--firebase'] : [])],
  { stdio: ['ignore','pipe','inherit'] });
const errors = [];
try {
  const origin = await Promise.race([
    once(server.stdout, 'data').then(([buf]) => buf.toString().trim()),
    once(server, 'exit').then(() => { throw new Error('Server stopped before startup'); })
  ]);
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  async function open(width) {
    const context = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (!request.url().startsWith(origin + '/')) errors.push('Unexpected origin'); });
    await page.goto(origin);
    const click = label => page.getByRole('button', { name: label, exact: true }).press('Enter');
    const heading = async name => {
      await page.getByRole('heading', { name, exact: true }).waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert(await page.evaluate(() => document.activeElement === document.querySelector('h1')));
    };
    const empty = async () => {
      assert.deepEqual(await context.storageState(), { cookies: [], origins: [] });
      assert.equal(await page.evaluate(() => sessionStorage.length), 0);
      assert.equal(await page.getByLabel('Test ID').inputValue(), '');
      assert.equal(await page.getByLabel('Test PIN').inputValue(), '');
      assert.equal(await page.locator('dl, #exit, select').count(), 0);
      assert.doesNotMatch(await page.locator('body').innerText(), /Source reconciliation|Draft verification|4 \/ 5/);
    };
    await heading('Sign in to the pilot');
    await empty();
    const login = async fixture => {
      await page.getByLabel('Test ID').fill(fixture.code);
      await page.getByLabel('Test PIN').fill(fixture.pin);
      await click('Sign in');
    };
    const logout = async () => {
      const result = page.waitForResponse(r => r.url() === origin + '/logout');
      await click('Sign out');
      assert.equal((await result).status(), 200);
      await heading('Sign in to the pilot');
      await empty();
    };
    return { page, login, logout, empty, heading, click, close: () => context.close() };
  }

  const learner = await open(1280);
  await learner.login(f.learner);
  await learner.heading('Save a practice record');
  await learner.page.getByLabel('Task').selectOption('draft-check');
  await learner.page.getByLabel('Practice date').selectOption('2026-12-19');
  await learner.click('Save draft');
  await learner.heading('Draft saved');
  await learner.click('Submit for review');
  await learner.heading('Pending review');
  await learner.click('Check for decision');
  await learner.page.getByText('Still waiting for review.').waitFor();
  assert.equal(await learner.page.getByLabel('Observed level').count(), 0);
  await learner.logout();
  await learner.close();
  console.log('1280px learner saved, submitted, stayed pending and signed out');

  const reviewer = await open(390);
  await reviewer.login(f.unknown);
  await reviewer.page.getByRole('status').getByText(/Unable to open/).waitFor();
  await reviewer.empty();
  await reviewer.login(f.reviewer);
  await reviewer.heading('Confirm a decision');
  await reviewer.page.getByText('Draft verification').waitFor();
  await reviewer.page.getByLabel('Observed level').selectOption('4');
  await reviewer.click('Confirm decision');
  await reviewer.heading('Decision confirmed');
  await reviewer.logout();
  await reviewer.close();
  console.log('390px unprovisioned login denied, assigned reviewer confirmed and signed out');

  const fresh = await open(390);
  await fresh.login(f.learner);
  await fresh.heading('Decision confirmed');
  for (const value of ['Draft verification', '19 Dec 2026', '4 / 5'])
    await fresh.page.getByText(value, { exact:true }).waitFor();
  await fresh.page.setViewportSize({ width:1280, height:844 });
  await fresh.heading('Decision confirmed');
  await fresh.logout();
  await fresh.close();
  assert.deepEqual(errors, []);
  console.log('Fresh 390px learner context retrieved the same decision, checked 1280px and cleared on sign-out');
} finally {
  server.kill();
  await browser.close();
}
