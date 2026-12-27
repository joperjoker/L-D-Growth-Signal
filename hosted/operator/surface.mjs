// A private Playwright context only. No HTTP handler, browser credential or operator build.
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('./panel.html',import.meta.url),'utf8');

export async function surface(browser,width,op) {
  const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
  const page=await ctx.newPage();
  page.setDefaultTimeout(12000);
  const url='http://127.0.0.1/private-exercise';
  await ctx.route('**/*',route=>route.request().url()===url ?
    route.fulfill({body:html,contentType:'text/html',headers:{'cache-control':'no-store'}}) : route.abort());
  if (op) {
    let next='ready', active;
    async function dispatch(action,args) {
      if(action==='discard') {
        next='closed';
        // Do not report clean while an earlier write could still land.
        if(active) await active.catch(()=>{});
        await op.discard();
        return true;
      }
      if(action!==next || active) return false;
      const work=async ()=>{
        if(action==='ready') { await op.ready(); return true; }
        if(action==='issue') return op.issue(...args);
        if(action==='verify') { await op.verify(); return true; }
        if(action==='grant') {
          // A retry must obtain a new attestation. Stop instead of recycling one.
          await op.grant(()=>page.evaluate(()=>{
            const box=document.querySelector('#present');
            const valid=box.checked && !document.querySelector('#decision').hidden;
            box.checked=false;
            return valid;
          }));
          return true;
        }
        return false;
      };
      try {
        active=work();
        const result=await active;
        if(next==='closed') return false;
        next={ready:'issue',issue:'verify',verify:'grant',grant:'closed'}[action];
        return result;
      } catch { return false; } finally { active=null; }
    }
    await page.exposeBinding('privateExercise',async ({frame},action,args)=>{
      if(frame!==page.mainFrame() || frame.url()!==url) return false;
      try { return await dispatch(action,args); } catch { return false; }
    });
    page.on('close',()=>{ if(next!=='closed') void dispatch('discard').catch(()=>{}); });
  }
  await page.goto(url);
  return page;
}
