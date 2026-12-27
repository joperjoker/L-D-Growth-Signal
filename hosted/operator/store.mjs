// Private, test-only Firestore client. No credential acquisition or global privilege.
import { randomBytes, createHash } from 'node:crypto';
import { serverTimestamp, Timestamp } from 'firebase/firestore';
import { isDeepStrictEqual as same } from 'node:util';

export const hash = text => createHash('sha256').update(text,'utf8').digest('hex');
const requireCheck = ok => { if (!ok) throw new Error('Stop and reconcile'); };
export function paths(id,p) {
  const pair = [p.l,p.r];
  const route = i => ({partition:p.z,slot:p.s,role:i ? 'reviewer':'learner'});
  return {
    seal:'operatorIssues/'+id,
    tickets:pair.map(u=>'sessionTickets/'+u),
    grants:[
      ['zones/'+p.z+'/slots/'+p.s,{learner:p.a,reviewer:p.b}],
      ...pair.flatMap((u,i)=>[
        ['bindings/'+u,{...route(i),actor:i?p.b:p.a,active:true}],
        ['access/'+u,route(i)]
      ])
    ]
  };
}
export function store(db,id,scope,lifetime=240000) {
  requireCheck(process.env.GCLOUD_PROJECT === 'demo-gs-browser' &&
    process.env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8080' &&
    process.env.FIREBASE_AUTH_EMULATOR_HOST === '127.0.0.1:9099');
  const p = Object.freeze({...scope});
  requireCheck([p.l,p.r,p.a,p.b,p.z,p.s,id].every(v=>typeof v==='string' && /^[\w-]{3,64}$/.test(v)));
  requireCheck(new Set([id,p.l,p.r,p.a,p.b]).size === 5);
  const {seal,tickets,grants} = paths(id,p);
  const ref = key=>db.doc(key);
  const keys = [seal,...tickets,...grants.map(([path])=>path)];
  const read = async tx=>Promise.all(keys.map(async k=>(await tx.get(ref(k))).data()));
  const inspect = () => db.runTransaction(read);
  let attempt, issued;
  let stopped = false;
  function check([receipt,left,right,...existing]) {
    requireCheck(!stopped && issued && same(receipt,issued) && existing.every(d=>!d));
    requireCheck(receipt.expiresAt.toMillis() > Date.now());
    for (const [i,row] of [left,right].entries()) {
      requireCheck(row?.state === 'confirmed' && Object.keys(row).length === 4 &&
        row.issuedAt.isEqual(receipt.issuedAt) && row.expiresAt.isEqual(receipt.expiresAt) &&
        hash(row.proof) === (i ? receipt.right : receipt.left));
    }
  }
  return {
    async ready() { requireCheck(!(await ref(seal).get({source:'server'})).exists && !stopped); },
    async issue(learner,reviewer,zone,slot) {
      requireCheck(!attempt && !stopped && learner===p.l && reviewer===p.r && zone===p.z && slot===p.s);
      const codes = [randomBytes(16).toString('hex'),randomBytes(16).toString('hex')];
      const [left,right] = codes.map(value=>hash(hash(value)));
      const times = {issuedAt:serverTimestamp(),expiresAt:Timestamp.fromMillis(Date.now()+lifetime)};
      attempt = {left,right,expiresAt:times.expiresAt,scope:p};
      const batch = db.batch();
      batch.set(ref(seal),{...times,left,right,scope:p});
      tickets.forEach((path,i)=>batch.set(ref(path),{...times,state:'pending',challenge:i?right:left}));
      await batch.commit();
      const [receipt,l,r,...old] = await inspect();
      requireCheck(!stopped && old.every(v=>!v) && same(receipt,{...attempt,issuedAt:receipt.issuedAt}) &&
        [l,r].every((row,i)=>same(row,{state:'pending',challenge:i?right:left,
          issuedAt:receipt.issuedAt,expiresAt:receipt.expiresAt})));
      issued = receipt;
      return codes;
    },
    async verify() { check(await inspect()); },
    async grant(attest) {
      await db.runTransaction(async tx=>{
        check(await read(tx));
        requireCheck(await attest() === true && !stopped);
        for (const k of tickets) tx.delete(ref(k));
        for (const [k,data] of grants) tx.set(ref(k),data);
      });
      const [receipt,l,r,...rows] = await inspect();
      requireCheck(!stopped && same(receipt,issued) && !l && !r &&
        rows.every((row,i)=>same(row,grants[i][1])));
      stopped = true;
      issued = undefined;
    },
    async discard() {
      stopped = true;
      issued = undefined;
      await db.runTransaction(async tx=>{
        const [receipt,l,r,...existing] = await read(tx);
        requireCheck(existing.every(d=>!d));
        // A wrong plan or uncertain issue must never clean up a different exercise.
        if (l || r) requireCheck(attempt && same(receipt,{...attempt,issuedAt:receipt.issuedAt}));
        if (l) tx.delete(ref(tickets[0]));
        if (r) tx.delete(ref(tickets[1]));
      });
      const [, ...rest] = await inspect();
      requireCheck(rest.every(v=>!v));
    }
  };
}
