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
eval(['engine','analytics','academy'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const extracted=parseCourse(sampleCourse);
assert.equal(extracted.title,'Reviewing AI-assisted decisions');
assert.equal(lines(extracted.objectives).length,3);
assert.equal(lines(extracted.outline).length,3);
assert(extracted.materials.includes('verification checklist'));
assert.equal(parseCourse('Compare sources').objectives,'Compare sources');
const checkNear=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' differs from '+b);
const scores=raw=>rateWork(raw).map(m=>m.score);
assert.deepEqual(scores(aiExample),[4,4,5,4,4]);
assert.deepEqual(scores(aiFollowup),[5,5,5,5,5]);
for(const raw of [aiExample,aiFollowup]){
 for(const m of rateWork(raw))assert(m.quote&&raw.includes(m.quote));
}
for(const raw of ['I attended an AI workshop.','I completed the course on AI prompts and received a certificate.','I will verify the AI output against the original records.','I watered my plants.','']){
 assert(rateWork(raw).every(m=>m.score===null&&!m.quote));
}
const profiles=academy.map(makeProfile),start='2026-11-02',end='2026-12-19';
const overview=()=>summary(profiles,start,end);
const r=overview();
assert.equal(profiles.length,5);
assert.equal(new Set(profiles.map(p=>p.id)).size,5);
assert.equal(r.events.length,22);
assert.equal(new Set(r.events.map(e=>e.root)).size,22);
assert.deepEqual(r.people.map(x=>x.score),[3.8,2.8,4.4,3,5]);
assert.deepEqual(r.people.map(x=>x.first.score),[1.4,2,2.8,1,3.4]);
assert.deepEqual(r.skills.map(x=>x.avg),[4,3.8,3.8,3.8,3.6]);
checkNear(r.score,3.8);
checkNear(r.improvement,1.68);
checkNear(r.projectScore,64/22);
assert.equal(r.covered.filter(levelReady).length,2);
for(const e of r.events){
 const profile=profiles.find(p=>p.id===e.owner);
 assert(profile.projects.some(p=>p.id===e.root));
 if(e.courseId)assert(profile.courses.some(c=>c.id===e.courseId&&c.day<=e.day));
 assert.equal(e.matches.length,5);
 for(const m of e.matches)assert(observed(m.score)&&Number.isInteger(m.score)&&m.quote&&e.raw.includes(m.quote));
}
for(const d of trendFor(r,-1)){
 const latest=profiles.map(x=>x.projects.filter(p=>p.day<=d.day).at(-1)).filter(Boolean);
 assert.equal(d.n,latest.length);
 checkNear(d.score,mean(latest.map(projectMean)));
}
const jamie=profiles[0];
jamie.courses.push({id:'test',day:end,goals:objectives});
assert.equal(overview().score,r.score);
assert.equal(overview().events.length,22);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,2);
const raw='I checked the AI output against the original records, recalculated the totals and documented the remaining uncertainty.';
assert.deepEqual(scores(raw),[null,null,5,null,null]);
const added={id:'new',day:end,logged:end+'T01:00:00Z',raw,matches:rateWork(raw)};
jamie.projects.push(added);
const after=overview();
assert.deepEqual(after.people.map(x=>x.score),[4,2.8,4.4,3,5]);
checkNear(after.score,3.84);
assert.equal(after.projectScore,r.projectScore);
assert.equal(after.events.at(-1).owner,jamie.id);
assert.equal(summary(profiles,start,'2026-12-14').score,r.score);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,3);
added.history=[structuredClone(added)];
added.logged=end+'T05:00:00Z';
added.matches[2].score=4;
assert.equal(overview().score,r.score);
assert.equal(overview().events.length,24);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,3);
const same=summary(profiles,end,end);
assert.equal(same.improvement,null);
assert.equal(trendFor(same,-1).length,1);
assert.equal(trendFor(same,-1)[0].n,5);
assert.equal(trendFor(same,-2)[0].n,0);
assert.equal(summary(profiles,'2026-10-01','2026-10-31').score,null);
assert.equal(summary([{id:1,projects:[added]}],start,end).covered.length,0);
assert.equal(dateKey(new Date('2026-12-18T17:00:00Z')),end);
console.log('Academy tests passed. 5 profiles, 22 assessments, 3.80/5, +1.68 matched growth, 2.91 project mean. Checked courses, partial evidence, owner isolation, review history, dates and goals.');
`)
