import { randomBytes } from 'node:crypto';
import { surface } from './surface.mjs';
import { setup,check,readback,deny,fixture } from './checks.mjs';

const press=(page,id)=>page.locator('#'+id).press('Enter');
const verifyClear=async page=>{
  check(await page.evaluate(async()=> !localStorage.length && !sessionStorage.length &&
    !(await indexedDB.databases()).length && !document.querySelector('code:not(:empty)') &&
    [...document.querySelectorAll('input[type=password]')].every(node=>!node.value) &&
    document.documentElement.scrollWidth<=innerWidth));
  const state=await page.context().storageState({indexedDB:true});
  check(!state.origins.length && !state.cookies.length);
};
async function issue(page,p) {
  await page.locator('#exercise').waitFor();
  const values=[p.l,p.r,p.z,p.s];
  for(const [i,k] of ['learner','reviewer','zone','slot'].entries())
    await page.locator('#'+k).fill(values[i]);
  check(await page.locator('#issue').isDisabled());
  await page.locator('#pair').press('Space');
  await press(page,'issue');
  await page.locator('#left').waitFor();
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
export async function exercise({env,browser,width,open}) {
  const disabled=await surface(browser,width);
  check(await disabled.locator('#exercise').isHidden());
  await disabled.context().close();
  const temp=()=>randomBytes(10).toString('hex');
  const abandoned=await setup(env,{l:temp(),r:temp(),a:temp(),b:temp(),z:temp(),s:temp()});
  const stop=await surface(browser,width,abandoned.op);
  await issue(stop,abandoned.p);
  await press(stop,'stop');
  await stop.getByText(/Discard verified/).waitFor();
  await verifyClear(stop);
  check((await abandoned.snapshot()).slice(2).every(v=>!v));
  await stop.context().close();

  const l=await open(width), r=await open(width);

  // In lieu of a live private channel the driver looks at the two open test tabs.
  const p={l:await l.start(),r:await r.start(),z:'z51',s:'s79',a:'a71',b:'a32'};
  const f=await setup(env,p);
  const page=await surface(browser,width,f.op);
  let unexpected=false;
  page.on('console',()=>{unexpected=true;});
  page.on('pageerror',()=>{unexpected=true;});
  page.on('request',()=>{unexpected=true;});
  await issue(page,p);
  for(const [tab,field,u] of [[l,'left',p.l],[r,'right',p.r]]) {
    await tab.page.locator('#code').fill(await page.locator('#'+field).textContent());
    await tab.click('Confirm session');
    await tab.see('Session confirmed');
    check(await tab.page.locator('#uid,#code').count()===0);
    await tab.click('Check access');
    await tab.see('Access unavailable');
    check(tab.records()===0);
    await tab.deny('get',f.record);
    await tab.deny('get','access/'+u);
    await tab.deny('get',f.seal);
    await tab.deny('get','sessionTickets/'+u);
    await tab.deny('set',f.grants[0][0],f.grants[0][1]);
    await tab.deny('delete','sessionTickets/'+u);
  }
  await press(page,'verify');
  await page.locator('#decision').waitFor();
  await verifyClear(page);
  check(await page.locator('#grant').isDisabled());
  for (const [tab,u] of [[l,p.l],[r,p.r]])
    check(!tab.page.isClosed() && await tab.page.evaluate(()=>window.fixture.uid())===u);
  await page.locator('#present').press('Space');
  await press(page,'grant');
  await page.getByText(/Assignment and ticket removal verified/).waitFor();
  await verifyClear(page);
  check(!unexpected);
  await readback(f);
  await page.context().close();
  console.log('PASS',width,'px disabled surface, explicit discard, two anonymous tabs, no data on confirmation, keyboard grant and independent exact readback');
  await l.click('Check access');
  await l.see('Save a practice record');
  await l.click('Save draft');
  await l.see('Draft saved');
  await deny(f.db.doc(f.record).get({source:'server'}));
  await r.deny('get',f.record);
  await l.click('Submit for review');
  await l.see('Pending review');
  await r.click('Check access');
  await r.see('Confirm a decision');
  await r.page.getByLabel('Observed level').selectOption('4');
  await r.click('Confirm decision');
  await r.see('Decision confirmed');
  await l.click('Check for decision');
  await l.see('Decision confirmed');
  await l.page.getByText('4 / 5',{exact:true}).waitFor();
  check(await l.page.evaluate(()=>window.fixture.uid())===p.l);
  for(const [tab,u] of [[r,p.r],[l,p.l]]) {
    await fixture(env,d=>d.doc('bindings/'+u).update({active:false}));
    await tab.click('Refresh record');
    await tab.see('Access unavailable');
    await tab.deny('get',f.record);
    await tab.click('Sign out');
    await tab.see('Start a test session');
    await tab.page.context().close();
  }
  console.log('PASS',width,'px operator denied record, learner submission, reviewer confirmation, same-tab refresh, both revocations and sign-out');
}
