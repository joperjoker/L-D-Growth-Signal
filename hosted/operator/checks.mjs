import { randomBytes } from 'node:crypto';
import { isDeepStrictEqual as equal } from 'node:util';
import { setTimeout as wait } from 'node:timers/promises';
import { deleteField } from 'firebase/firestore';
import { store, paths, hash } from './store.mjs';

const key = () => randomBytes(12).toString('hex');
export function check(ok) { if (!ok) throw Error('Unexpected operator result'); }
export async function deny(action) {
  try { await action; } catch (err) { if (err.code === 'permission-denied') return; throw err; }
  throw Error('Expected denial');
}
// Only the isolated test driver can install/revoke permits or inject bad state.
// No operator action uses this context.
export async function fixture(env,fn) {
  let result;
  await env.withSecurityRulesDisabled(async ctx=>{ result=await fn(ctx.firestore()); });
  return result;
}
export async function setup(env,p,lifetime) {
  const id=key();
  const permit='operatorPermits/'+id;
  const client=(uid=id,gs=p)=>env.authenticatedContext(uid,{gs}).firestore();
  const db=client();
  await fixture(env,d=>d.doc(permit).set({active:true,scope:p}));
  const op=store(db,id,p,lifetime);
  const {seal,tickets,grants}=paths(id,p);
  const record='zones/'+p.z+'/records/'+p.s;
  const all=[permit,seal,...tickets,...grants.map(([k])=>k),record];
  const snapshot=()=>fixture(env,d=>Promise.all(all.map(async k=>(await d.doc(k).get()).data())));
  return {id,p,client,permit,db,op,seal,tickets,grants,record,snapshot};
}
export async function readback(f) {
  const [,seal,l,r,...rows]=await f.snapshot();
  check(equal(seal.scope,f.p) && !l && !r && rows.length===6 && !rows[5] &&
    f.grants.every(([,data],i)=>equal(data,rows[i])));
}

export async function checks(env) {
  async function ready(count=2,lifetime) {
    const p={l:key(),r:key(),a:key(),b:key(),z:key(),s:key()};
    const f=await setup(env,p,lifetime);
    await f.op.ready();
    const codes=await f.op.issue(p.l,p.r,p.z,p.s);
    for (const [i,u] of [p.l,p.r].slice(0,count).entries()) {
      const db=env.authenticatedContext(u,{firebase:{sign_in_provider:'anonymous'}}).firestore();
      await db.doc(f.tickets[i]).update({state:'confirmed',proof:hash(codes[i]),challenge:deleteField()});
    }
    return f;
  }
  // Deliberately bypass the panel and store. These are ordinary Web SDK writes.
  function writes(f,db,tx,grants=f.grants,omit=-1) {
    f.tickets.forEach((k,i)=>{ if (omit!==i) tx.delete(db.doc(k)); });
    grants.forEach(([k,v],i)=>{ if (omit!==i+2) tx.set(db.doc(k),v); });
    return tx;
  }
  const raw=(f,db=f.db,grants,omit)=>writes(f,db,db.batch(),grants,omit).commit();
  async function deniedIntact(f,attempt) {
    const before=await f.snapshot();
    await deny(attempt());
    check(equal(before,await f.snapshot()));
  }
  const inject=(f,k,value)=>fixture(env,d=>value?d.doc(k).set(value):d.doc(k).delete());
  const f=await ready();
  await f.op.verify();
  const {db,p,id,grants,tickets,record}=f;
  for(let i=0;i<7;i++) await deniedIntact(f,()=>raw(f,db,grants,i));
  for(const [index,changes] of [
    [0,{reviewer:p.a}],[0,{learner:p.b,reviewer:p.a}],[1,{role:'reviewer'}],
    [2,{slot:key()}],[3,{actor:p.a}],[4,{role:'learner'}],[4,{extra:true}]
  ]) {
    const changed=structuredClone(grants);
    Object.assign(changed[index][1],changes);
    await deniedIntact(f,()=>raw(f,db,changed));
  }
  const unrelated='bindings/'+key();
  for(const k of [record,unrelated,'zones/'+p.z+'/slots/'+key()]) {
    await deniedIntact(f,()=>raw(f,db,[...grants,[k,grants[0][1]]]));
    check(await fixture(env,async d=>!(await d.doc(k).get()).exists));
  }
  await deny(db.doc(record).get());
  await deny(db.doc(f.permit).get());
  await deny(db.doc(f.permit).update({active:true}));
  await deny(db.doc(f.seal).delete());
  await deny(db.doc('sessionTickets/'+key()).get());
  await deny(db.doc(tickets[0]).update({state:'confirmed'}));
  for (const k of ['access','sessionTickets','bindings','operatorIssues','zones/'+p.z+'/slots'])
    await deny(db.collection(k).get());
  console.log('PASS seven omissions, wrong slot, roles, actors, unrelated writes, field injection, record access and listing denied');
  for(const client of [
    env.unauthenticatedContext().firestore(), env.authenticatedContext(id).firestore(),
    env.authenticatedContext(p.l,{firebase:{sign_in_provider:'anonymous'},gs:p}).firestore(),
    f.client(key()),f.client(id,{...p,s:key()}),f.client(id,{...p,r:p.l}),f.client(id,{...p,b:p.a})
  ]) await deniedIntact(f,()=>raw(f,client));
  const duplicate=f.client(id,{...p,r:p.l});
  await deniedIntact(f,()=>duplicate.batch().set(duplicate.doc(grants[1][0]),grants[1][1])
    .set(duplicate.doc(grants[2][0]),grants[2][1]).commit());
  await inject(f,f.permit,{active:false,scope:p});
  await deny(db.doc(tickets[0]).get({source:'server'}));
  await deniedIntact(f,()=>raw(f));
  console.log('PASS missing or wrong authority, duplicate UID, anonymous self-grant and revoked operator denied');

  const revoked=await ready();
  await revoked.op.verify();
  const prior=await revoked.snapshot();
  await deny(revoked.op.grant(async ()=>{
    await inject(revoked,revoked.permit,{active:false,scope:revoked.p});
    return true;
  }));
  check(equal(prior.slice(1),(await revoked.snapshot()).slice(1)));
  console.log('PASS authority revoked between transaction reads and commit blocks the whole write');

  const pending=await ready(1);
  await deniedIntact(pending,()=>raw(pending));
  const missing=await ready();
  await inject(missing,missing.tickets[0]);
  await deniedIntact(missing,()=>raw(missing));
  const wrong=await ready();
  const [,seal,l,r]=await wrong.snapshot();
  await inject(wrong,wrong.tickets[1],{...r,proof:l.proof});
  await deniedIntact(wrong,()=>raw(wrong));
  await inject(wrong,wrong.tickets[1],{...r,expiresAt:seal.issuedAt});
  await deniedIntact(wrong,()=>raw(wrong));
  const abandoned=await ready();
  const before=await abandoned.snapshot();
  await abandoned.op.grant(()=>false).then(()=>check(false),()=>{});
  check(equal(before,await abandoned.snapshot()));
  await abandoned.op.discard();
  check((await abandoned.snapshot()).slice(2).every(v=>!v));
  await deniedIntact(abandoned,()=>raw(abandoned));
  const again=store(abandoned.db,abandoned.id,abandoned.p);
  const a=abandoned.p;
  await deniedIntact(abandoned,()=>again.issue(a.l,a.r,a.z,a.s));
  console.log('PASS pending, missing, wrong proof, altered deadline, abandoned, discarded and reissued pair');
  const conflict=await ready();
  for(const [k,v] of [...conflict.grants,[conflict.record,{state:'draft'}]]) {
    await inject(conflict,k,v);
    await deniedIntact(conflict,()=>raw(conflict));
    await inject(conflict,k);
  }
  console.log('PASS existing assignment, either binding or projection and orphan record block all grants');

  const late=await ready(2,4000);
  const end=(await late.snapshot())[1].expiresAt.toMillis();
  let delayed=false;
  await deniedIntact(late,()=>late.db.runTransaction(async tx=>{
    for (const path of late.tickets) check((await tx.get(late.db.doc(path))).data().state==='confirmed');
    check(Date.now()<end);
    await wait(end-Date.now()+100);
    delayed=true;
    writes(late,late.db,tx);
  }));
  check(delayed);
  await deniedIntact(late,()=>raw(late));
  await late.op.discard();
  console.log('PASS confirmed before deadline, transaction sent after deadline denied by Rules, expired batch denied, discard verified');

  const race=await ready();
  await race.op.verify();
  const other=race.client();
  const result=await Promise.allSettled([raw(race),raw(race,other)]);
  check(result.filter(x=>x.status==='fulfilled').length===1 &&
    result.some(x=>x.reason?.code==='permission-denied'));
  await readback(race);
  await deniedIntact(race,()=>raw(race));
  const success=await ready();
  await success.op.verify();
  await success.op.grant(()=>true);
  await readback(success);
  await deniedIntact(success,()=>raw(success));
  console.log('PASS competing submissions have one winner, two-ticket transaction read back independently, replay denied');
}
