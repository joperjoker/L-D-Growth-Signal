// Synthetic emulator driver. No browser can choose its authority or the grant plan.
import {setLogLevel} from 'firebase/app';
import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {rules} from './compose.mjs';
import {check,checks} from './checks.mjs';
import {exercise} from './journey.mjs';

setLogLevel('silent');
if (process.env.GCLOUD_PROJECT!=='demo-gs-browser' ||
    process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8080' ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:9099') throw Error('Loopback only');
const files=new Map();
for(const name of ['index.html','app.js','style.css','web-config.js']) {
  const body=await readFile('build/'+name,'utf8');
  check(!/privateExercise|operatorPermits|operatorIssues|window.fixture|demo-gs-browser/.test(body));
  files.set('/'+name,body);
}
const {outputFiles}=await build({entryPoints:['test/entry.js'],bundle:true,format:'esm',write:false});
const env=await initializeTestEnvironment({projectId:'demo-gs-browser',firestore:{host:'127.0.0.1',port:8080,rules}});
// Same loopback serving model as the original participant smoke. No operator endpoint.
const server=createServer((req,res)=>{
  if(req.method!=='GET' || !files.has(req.url)) return res.writeHead(404).end();
  const type=req.url.endsWith('.js')?'text/javascript':req.url.endsWith('.css')?'text/css':'text/html';
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
  res.end(req.url==='/app.js'?outputFiles[0].contents:files.get(req.url));
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const local='http://127.0.0.1:'+server.address().port;
let browser,unexpected=false;
async function open(width) {
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(12000);
  let records=0;
  await ctx.route('**/*',route=>{
    const req=route.request(), {origin,pathname}=new URL(req.url());
    if(origin===local) return route.continue();
    if(['http://127.0.0.1:8080','http://127.0.0.1:9099'].includes(origin)) {
      if((pathname+(req.postData()||'')).includes('/records/')) records++;
      return route.continue();
    }
    unexpected=true;
    return route.abort();
  });
  page.on('pageerror',()=>{unexpected=true;});
  await page.goto(local+'/index.html');
  check(await page.evaluate(()=>typeof window.privateExercise==='undefined'));
  const click=name=>page.getByRole('button',{name,exact:true}).press('Enter');
  const see=async name=>{
    await page.getByRole('heading',{name,exact:true}).waitFor();
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  async function start() {
    await click('Start anonymous session');
    await see('Access unavailable');
    await click('Show session UID');
    await see('Verify this tab');
    return page.locator('#uid').textContent();
  }
  async function deny(...args) {
    check(await page.evaluate(a=>window.fixture.check(a),args)==='permission-denied');
  }
  return {page,click,see,start,deny,records:()=>records};
}
try {
  await checks(env);
  const executablePath=process.env.CHROMIUM_PATH || await (await import('@sparticuz/chromium')).default.executablePath();
  browser=await chromium.launch({executablePath});
  for(const width of [1280,390]) {
    await env.clearFirestore();
    await exercise({env,browser,width,open});
  }
  check(!unexpected);
} catch(err) {
  // Do not print SDK errors, assertion payloads or Playwright input call logs.
  console.error('Operator suite failed',err.code==='permission-denied'?'permission-denied':'',
    err.stack?.match(/operator\/[a-z]+\.mjs:\d+:\d+/g));
  process.exitCode=1;
} finally {
  server.close();
  await browser?.close();
  await env.cleanup();
}
