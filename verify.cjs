const assert=require('node:assert/strict');
const fs=require('node:fs');
eval(fs.readFileSync('dist/data.js','utf8')+`
assert.equal(cohort.length,40);
assert.equal(new Set(cohort.map(l=>l.id)).size,40);
assert.equal(cohort.find(l=>l.id===7),learner);
for(const l of cohort){
 assert.equal(l.scores.length,4);
 l.scores.forEach(row=>{assert.equal(row.length,7);row.forEach(n=>assert(Number.isInteger(n)&&n>=1&&n<=5))});
}
assert.deepEqual(learnerMeans,[2,2.25,3,3,3.5,4.25,4.5]);
assert.deepEqual(thirds.map(g=>g.length),[13,14,13]);
assert.equal(heat[2][2],heat[2][3]);assert(heat[2][5]>=3);
assert(Math.max(...byGroup[0])-Math.min(...byGroup[0])<.03);
assert(overall.every((n,i)=>i===0||n>overall[i-1]));
for(let w=0;w<7;w++){
 assert(Math.abs(overall[w]-mean(heat.map(row=>row[w])))<1e-8);
 assert(Math.abs(overall[w]-byGroup.reduce((sum,row,i)=>sum+row[w]*thirds[i].length,0)/40)<1e-8);
}
console.log('All cohort consistency and trajectory tests passed.');
`)
eval(fs.readFileSync('dist/engine.js','utf8')+`
const extracted=parseCourse(sampleCourse);
const custom={goals:lines(extracted.objectives)};
assert.equal(extracted.title,'Presenting data for decisions');
assert.equal(custom.goals.length,3);
assert.equal(lines(extracted.outline).length,3);
assert(extracted.materials.includes('chart checklist'));
assert.equal(parseCourse('Compare sources').objectives,'Compare sources');
const first=matchProject(custom,sampleWork);
const second=matchProject(custom,sampleImproved);
for(const [rows,source] of [[first,sampleWork],[second,sampleImproved]]){
 assert.equal(rows.length,custom.goals.length);
 for(const item of rows){
  assert(item.quote.length>0&&source.includes(item.quote));
  assert(Number.isInteger(item.score)&&item.score>=1&&item.score<=5);
 }
}
assert(second.reduce((a,v)=>a+v.score,0)>first.reduce((a,v)=>a+v.score,0));
for(const text of ['I attended the workshop and enjoyed the session.','I completed the training and got a certificate in presenting data.','I watered my plants.','']){
 assert(matchProject(custom,text).every(m=>m.score===null&&m.quote===''));
}
const missing=matchProject(custom,'I compared costs for two alternatives.');
assert.equal(missing[1].score,null);
assert.equal(missing[2].score,null);
console.log('Extraction, exact excerpts, baseline comparison and missing evidence checks passed.');
`)
