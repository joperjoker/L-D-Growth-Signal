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
assert.equal(r.events.length,27);
assert.equal(new Set(r.events.map(e=>e.root)).size,27);
assert.equal(new Set(r.events.map(e=>e.title)).size,27);
assert.equal(new Set(r.events.flatMap(e=>e.matches.map(m=>m.quote))).size,135);
assert.equal(new Set(profiles.flatMap(p=>p.courses.map(c=>c.id))).size,15);
assert.deepEqual(r.people.map(x=>x.score),[4,2.6,4.2,3.2,3.4]);
assert.deepEqual(r.people.map(x=>x.first.score),[2,2.6,3.2,2.8,4]);
assert.deepEqual(r.skills.map(x=>x.avg),[3.6,3.4,3.2,3.8,3.4]);
checkNear(r.score,3.48);
checkNear(r.improvement,0.56);
checkNear(r.projectScore,86/27);
assert.equal(r.covered.filter(levelReady).length,2);
const keys=(people,cut)=>people.map(x=>practical(x,cut).key);
assert.deepEqual(keys(r.people),['gain','flat','gain','small','loss']);
assert.deepEqual(keys(r.people,8),['gain','flat','small','small','small']);
assert.deepEqual(keys(r.people,4),['gain','flat','gain','small','loss']);
assert.deepEqual(r.people.map(x=>practical(x).deltas),[[1.7,1.9],[0.2,0],[0.6,1],[0.2,0.4],[-0.6,-0.6]]);
assert.deepEqual(r.people.map(x=>x.profile.courses.map(c=>courseCheck(x,c).change)),[[1,0,1],[0,1,0],[0,1,1],[1,0,1],[0,-2,0]]);
for(const x of r.people){
 const profile=x.profile;
 assert(profile.projects.length>=5);
 assert.equal(profile.courses.length,3);
 assert.equal(profile.projects.at(-1).validator,profileBio(profile).validator);
 assert.equal(new Set(practical(x).rows.map(p=>p.root)).size,4);
 for(const c of profile.courses){
  const {before,after}=courseCheck(x,c);
  assert(c.materials&&c.outline&&c.goals.length);
  assert(before.day<c.day&&after.day>c.day&&after.courseId===c.id);
  assert.equal(after.owner,profile.id);
  assert.equal(before.owner,profile.id);
 }
 for(const e of historyOf(profile)){
  assert.equal(e.owner,profile.id);
  assert.equal(e.day,dateKey(new Date(e.logged)));
  assert.equal(e.matches.length,5);
  if(e.courseId)assert(profile.courses.some(c=>c.id===e.courseId&&c.day<e.day));
  for(const [i,m] of e.matches.entries()){
   assert(observed(m.score)&&Number.isInteger(m.score)&&m.quote&&e.raw.includes(m.quote));
   assert(m.reason.endsWith(rubric[i][m.score-1]));
  }
 }
}
for(const d of trendFor(r,-1)){
 const latest=profiles.map(x=>x.projects.filter(p=>p.day<=d.day).at(-1)).filter(Boolean);
 assert.equal(d.n,latest.length);
 checkNear(d.score,mean(latest.map(projectMean)));
}
const recent=structuredClone(r.people[0]);
recent.period.push({...structuredClone(recent.period.at(-1)),root:'late-test',day:'2026-12-20'});
assert.deepEqual(practical(recent).rows.map(p=>p.day),['2026-11-02','2026-11-09','2026-12-07','2026-12-20']);
assert.equal(practical(recent).key,'gain');
const pure=structuredClone(profiles);
for(const p of pure)p.courses=[];
assert.equal(summary(pure,start,end).score,r.score);
assert.deepEqual(keys(summary(pure,start,end).people),keys(r.people));
assert.equal(summary(profiles,'2026-10-01','2026-10-31').score,null);
assert.equal(dateKey(new Date('2026-12-18T17:00:00Z')),end);
const four=structuredClone(practical(r.people[2]).rows);
const trial=changes=>{const period=structuredClone(four);changes(period);return practical({period}).key};
assert.equal(trial(p=>p[3].root=p[2].root),'short');
assert.equal(trial(p=>p[3].day=p[2].day),'short');
assert.equal(trial(p=>p[3].day=offsetDay(p[2].day,6)),'short');
assert.equal(trial(p=>p[3].day=offsetDay(p[2].day,7)),'gain');
assert.equal(trial(p=>p[3].comparable=false),'short');
assert.equal(trial(p=>p[3].status='In review'),'short');
assert.equal(trial(p=>p[3].matches[3].score=null),'short');
assert.equal(trial(p=>p[2].matches[3].score=3),'small');
assert.equal(trial(p=>{for(const [n,e] of p.entries())e.matches.map((m,i)=>m.score=i?2:n<2?1:5)}),'small');
assert.equal(trial(p=>{for(const [n,e] of p.entries())e.matches.map((m,i)=>m.score=n<2?2:n===2&&i<3||n===3&&i>1?3:2)}),'small');
assert(keys(summary(profiles,'2026-12-07',end).people).every(k=>k==='short'));
const jamie=profiles[0];
jamie.courses.push({id:'test',day:end,goals:objectives});
assert.equal(overview().score,r.score);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,2);
const raw='I checked the AI output against the original records, recalculated the totals and documented the remaining uncertainty.';
assert.deepEqual(scores(raw),[null,null,5,null,null]);
const first=r;assert.equal(overview().totals.courses,16);
assert.deepEqual(first.totals,{activity:27,log:27,checks:3,courses:15,notes:1});
assert.equal(nextStep(first).i,2);
assert.deepEqual(nextStep(first).below.map(x=>x.profile.id),[12,24,31]);
assert.deepEqual(eligiblePair(first.people[0]).map(p=>p.root),['work-7-0','work-7-6']);
assert.equal(eligiblePair(summary([jamie],end,end).people[0]).length,0);
assert.deepEqual(quickRatings(logSample,logQuote).map(m=>m.score),[null,null,4,null,null]);
for(const quote of ['I attended the AI workshop.','My coach asked me to check the AI output.','I received feedback on AI prompting.','']){
 assert(quickRatings(quote,quote).every(m=>m.score===null));
}
assert(quickRatings(logSample,'invented AI task').every(m=>m.score===null));
const offsite=structuredClone(profiles);
for(const person of offsite)for(const p of person.projects){p.applied=true;p.matches[4].score=5}
assert.equal(summary(offsite,start,end).totals.checks,3);
assert.equal(summary(profiles,start,'2026-12-14').people[0].checks.length,0);
assert.equal(summary(profiles,'2026-12-17','2026-12-17').people[0].checks.length,1);
const changed=structuredClone(profiles);
changed[0].projects[6].status='In review';
assert.equal(eligiblePair(summary(changed,start,end).people[0]).at(-1).root,'work-7-5');
const added={id:'new',status:'Self-assessed',coaching:'PRIVATE COMMENT',title:'PRIVATE PROJECT',day:end,logged:end+'T01:00:00Z',raw,matches:rateWork(raw),courseId:'class-7-0'};
jamie.projects.push(added);
for(const status of ['Self-assessed','In review','Revision requested']){
 added.status=status;
 const pending=overview();
 assert.equal(pending.score,r.score);
 assert.equal(pending.improvement,r.improvement);
 assert.equal(pending.events.length,27);
 assert.equal(pending.totals.activity,28);
 assert.equal(pending.totals.checks,3);
 assert.equal(milestones(jamie,jamie.goal,end).hits.length,2);
 assert.equal(toCSV(pending).includes('PRIVATE'),false);
}
added.status='Reviewed';
const after=overview();
assert.deepEqual(after.people.map(x=>x.score),[4.2,2.6,4.2,3.2,3.4]);
checkNear(after.score,3.52);
assert.equal(after.projectScore,r.projectScore);
assert.equal(after.events.at(-1).owner,jamie.id);
assert.equal(summary(profiles,start,'2026-12-18').score,r.score);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,3);
added.history=[structuredClone(added)];
added.logged=end+'T05:00:00Z';
added.matches[2].score=4;
assert.equal(overview().score,r.score);
assert.equal(overview().events.length,29);
assert.equal(milestones(jamie,jamie.goal,end).hits.length,3);
const same=summary(profiles,end,end);
assert.equal(same.improvement,null);
assert.equal(trendFor(same,-1).length,1);
assert.equal(trendFor(same,-1)[0].n,0);
assert.equal(same.score,null);
assert.deepEqual(same.people[0].scores,[null,null,4,null,null]);
const bad=structuredClone(added);
bad.history=[];bad.matches[2].quote='fabricated';
assert.equal(summary([{id:1,projects:[bad],courses:[]}],end,end).events.length,0);
assert.equal(trendFor(same,-2)[0].n,0);
assert.equal(summary([{id:1,projects:[added],courses:[]}],start,end).covered.length,0);
const old=structuredClone(profiles);
old[0].courses.push({id:'class-7-0',title:'Previous demo course',day:start});
const migrated=upgradeDemo({profiles:old,active:12,drafts:{},legacy:[]});
assert.equal(migrated.active,12);
assert.equal(migrated.profiles[0].projects.length,8);
assert(migrated.profiles[0].courses.some(c=>c.id==='test'));
assert(migrated.profiles[0].courses.find(c=>c.id==='class-7-0').archived);
assert.deepEqual(upgradeDemo(migrated),migrated);
assert.equal(summary(migrated.profiles,start,end).events.length,29);
console.log('Passed 5 profiles, 27 distinct projects, 135 unique excerpts, 15 linked interventions, 3.48/5, +0.56, 86/27 project mean. Checked sensitivity, spacing, review status, missing values, date filters, ownership, goals and upgrades.');
`)

// Independent cross-check directly against the source level strings for every inclusive day range.
eval(['engine','analytics','academy'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const people=academy.map(makeProfile);
const avg=a=>a.length?a.reduce((sum,v)=>sum+v,0)/a.length:null;
const close=(a,b)=>a===null||b===null?assert.equal(a,b):assert(Math.abs(a-b)<1e-10);
const level=p=>avg([...p[2]].map(Number));
let windows=0;
for(let left=0;left<=48;left++)for(let right=left;right<=48;right++){
 const from=asDay(left),to=asDay(right),actual=summary(people,from,to),current=[],changes=[],all=[];
 academy.forEach((bio,i)=>{
  const data=bio.samples.filter(p=>p[0]<=right),inRange=data.filter(p=>p[0]>=left);
  if(inRange.length)current.push(level(inRange.at(-1)));
  if(inRange.length>=2)changes.push(level(inRange.at(-1))-level(inRange[0]));
  all.push(...inRange.map(level));
  const last=inRange.at(-1),eligible=inRange.slice(2,-1).filter(p=>last[0]-p[0]>=7);
  const check=practical(actual.people[i]);
  if(!eligible.length)assert.equal(check.key,'short');
  else{
   const pair=[eligible.at(-1),last];
   const base=avg(inRange.slice(0,2).map(level));
   const basePillars=[0,1,2,3,4].map(j=>(+inRange[0][2][j]+ +inRange[1][2][j])/2);
   const meets=sign=>pair.every(p=>Math.round(10*sign*(level(p)-base))>=6)&&
    basePillars.filter((v,j)=>pair.every(p=>sign*(Number(p[2][j])-v)>=1)).length>=2;
   const expected=meets(1)?'gain':meets(-1)?'loss':Math.abs(level(last)-base)<1e-9?'flat':'small';
   assert.equal(check.key,expected);
  }
 });
 close(actual.score,avg(current));
 close(actual.improvement,avg(changes));
 close(actual.projectScore,avg(all));
 assert.equal(actual.events.length,all.length);
 const csv=exportRows(actual);
 assert(csv.every(row=>row.length===csv[0].length));
 assert.equal(csv.filter(row=>row[2]==='Review').length,all.length);
 assert.equal(csv.filter(row=>row[2]==='Work logged').length,actual.totals.activity);
 assert.equal(csv.filter(row=>row[2]==='Course').length,actual.totals.courses);
 assert.equal(csv.filter(row=>row[2]==='Workplace check').length,actual.totals.checks);
 assert.equal(csv[1][7],avg(current)?.toFixed(2)??'');
 assert.equal(csv[2][8],avg(changes)?.toFixed(2)??'');
 for(const x of actual.people){
  const solo=summary([x.profile],from,to);
  close(solo.score,x.score);
  assert.equal(solo.events.length,x.period.length);
  assert.equal(solo.totals.checks,x.checks.length);
  for(const p of eligiblePair(x))assert(p.day>=from&&p.day<=to&&p.comparable&&reviewed(p));
 }
 windows++;
}
assert.equal(windows,1225);
console.log('Passed all '+windows+' inclusive date windows and 6,125 learner classifications.');
`)

eval(['engine','analytics','academy','story'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const from='2026-11-02',to='2026-12-20',esc=x=>x,value=n=>n;
const profiles=academy.map(makeProfile);
const x=summary(profiles,from,to).people[0],pair=eligiblePair(x);
const sheet=printSheet(x,pair);
for(const p of pair)assert(sheet.includes(p.matches[2].quote));
assert(sheet.includes('17 Dec 2026')&&sheet.includes('simulated'));
const privatePair=pair.map(p=>({...p,seed:false,title:'PRIVATE',files:'PRIVATE',raw:'PRIVATE',matches:p.matches.map(m=>({...m,quote:'PRIVATE'}))}));
assert(!printSheet(x,privatePair).includes('PRIVATE'));
assert(!printSheet(x,privatePair.map(p=>({...p,seed:true}))).includes('PRIVATE'));
assert.match(comparisonLine(pair),/Planning decision brief.*AI pillars v1.*standard difficulty.*independent drafting/);
for(const mismatch of [{family:'audit'},{rubric:'AI pillars v2'},{difficulty:'complex'},{assistance:'guided'},{verified:false},null]){
 const changed=structuredClone(x.profile);
 const last=changed.projects.at(-1);
 last.comparison=mismatch&&{...last.comparison,...mismatch};
 const rows=historyOf(changed);
 const unmatched={period:[rows[0],rows.at(-1)]};
 assert.deepEqual(eligiblePair(unmatched),[]);
 assert.equal(printSheet(x,unmatched.period),'');
 assert.equal(comparisonLine(unmatched.period),'Comparability not established');
 const trial=summary([{...changed,projects:[changed.projects[0],last]}],from,to);
 assert.equal(trial.improvement,null);
 assert.equal(trial.score,4);
 assert.equal(trial.events.length,2);
 assert.equal(practical({period:[rows[0],rows[1],rows[5],rows[6]]}).key,'short');
 assert.notEqual(practical({period:rows}).rows.at(-1).root,last.id);
}
const old=structuredClone(x.profile);
for(const p of old.projects)delete p.comparison;
const custom={...old.projects[0],id:'earlier',seed:false,raw:'Private text',history:[{...old.projects[0],seed:false}]};
old.projects.push(custom);
const saved={dataset:4,active:7,profiles:[old],drafts:{'quick:7':{title:'Saved before upgrade'}}};
const untouched=structuredClone(saved);
const upgraded=upgradeDemo(saved);
assert.deepEqual(upgraded.drafts,untouched.drafts);
assert.deepEqual(upgraded.profiles[0].projects.at(-1),untouched.profiles[0].projects.at(-1));
assert.equal(upgraded.profiles[0].projects[0].comparison.verified,true);
assert.deepEqual(upgradeDemo(upgraded),upgraded);
assert.equal(comparisonKey(historyOf(upgraded.profiles[0]).find(p=>p.root==='earlier')),null);
const profile=profiles[0];
const submission={id:'local',day:'2026-12-16',logged:'2026-12-16T01:00:00Z',status:'In review',coaching:'PRIVATE',coachingDay:'2026-12-16',matches:quickRatings(logSample,logQuote),raw:logSample};
profile.projects.push({...submission,day:'2026-12-19',logged:'2026-12-19T01:00:00Z',status:'Reviewed',history:[submission]});
const review=summary(profiles,'2026-12-19',to);
assert.deepEqual(review.people[0].scores,[null,null,4,null,null]);
assert.equal(review.score,null);
assert.equal(review.totals.notes,0);
assert.equal(summary(profiles,'2026-12-16','2026-12-16').totals.notes,1);
assert.equal(summary(profiles,from,to).totals.notes,2);
assert.equal(summary(profiles,from,to).totals.activity,28);
assert.equal(review.totals.checks,0);
assert(!toCSV(review).includes('PRIVATE'));
for(const q of ['My manager suggested checking the AI output.','AI summary','I attended an AI verification workshop.']){
 assert(quickRatings(q,q).every(m=>!m.score));
}
console.log('Passed print privacy, partial reviews, independent checks, dated coaching and CSV exclusions.');
`);

eval(['engine','analytics','academy'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const people=academy.map(makeProfile);
const period=range=>periodBounds(people,range,'','','2027-04-01');
assert.deepEqual(period('14'),{from:'2026-12-07',to:'2026-12-20'});
assert.deepEqual(period('30'),{from:'2026-11-21',to:'2026-12-20'});
assert.deepEqual(period('all'),{from:'2026-11-02',to:'2026-12-20'});
assert.deepEqual(periodBounds(people,'custom','2026-11-08','2026-11-09'),{from:'2026-11-08',to:'2026-11-09'});
const recent=summary(people,period('14').from,period('14').to);
assert.equal(recent.paired.length,1);
assert.equal(recent.improvement.toFixed(2),'0.20');
assert.equal(recent.score.toFixed(2),'3.48');
assert.equal(recent.events.length,6);
people[2].courses.push({day:'2027-01-03'});
assert.deepEqual(period('14'),{from:'2026-12-21',to:'2027-01-03'});
const courseOnly=summary(people,period('14').from,period('14').to);
assert.equal(courseOnly.score,null);
assert.equal(courseOnly.improvement,null);
assert.equal(courseOnly.totals.courses,1);
assert.equal(courseOnly.totals.checks,0);
for(const sample of workExamples){
 assert.equal(evidenceProblem(sample.raw,sample.quote),'');
 assert.deepEqual(fileStartingPoint(sample),{raw:'',title:''});
 assert.equal(fileStartingPoint({...sample,title:'My work'}).title,'My work');
}
assert.equal(fileStartingPoint({b:true,raw:sampleCourse}).raw,'');
assert.equal(fileStartingPoint({raw:'My own text',title:'Local'}).raw,'My own text');
assert.equal(fileStartingPoint({...workExamples[0],files:'source.txt'}).raw,logSample);
const items=[{id:'a',raw:logSample,history:[{raw:'Earlier draft'}]}];
assert(isDuplicate(items,logSample.replace(' ','   ')));
assert(isDuplicate(items,' Earlier  draft '));
assert(!isDuplicate(items,'New work'));
assert(evidenceProblem(logSample,'Another line').includes('does not match'));
assert(evidenceProblem('I attended an AI workshop.','I attended an AI workshop.').includes('action'));
console.log('Passed reporting windows, course-only dates, file prefill, sample extraction and duplicate handling.');
`);

// A shared class previously forced the academy's four text labels into 12px legend squares.
eval(['engine','analytics','academy','story'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const from='2026-11-02',to='2026-12-20',people=academy.map(makeProfile);
const value=String,signed=String,button=()=>'';
let systemMode=false,report=summary([people[0]],from,to);
function checkSummary(labels){
 const html=periodSummary();
 assert(!html.includes('class="counts"'));
 assert(html.includes('class="activitySummary"'));
 const items=html.split('<li>').slice(1).map(s=>s.split('</li>')[0].replaceAll('<strong>','').replaceAll('</strong>',''));
 assert.deepEqual(items,labels);
}
checkSummary(['3 courses','1 coaching note','7 distinct projects logged','1 independent workplace check']);
systemMode=true;report=summary(people,from,to);
checkSummary(['15 courses','1 coaching note','27 distinct projects logged','3 independent workplace checks']);
report=summary(people,to,to);
checkSummary(['0 courses','0 coaching notes','0 distinct projects logged','0 independent workplace checks']);
`);
const legendRules=fs.readFileSync('dist/style.css','utf8').split('\n').filter(line=>line.includes('.counts '));
assert(legendRules.length>0&&legendRules.every(line=>line.includes('.participation table.counts ')));
assert(!fs.readFileSync('dist/story.css','utf8').includes('.counts'));
console.log('Passed activity labels, plurals, blank periods and separation from study legend styles.');

eval(['engine','analytics','academy','story','guide'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+`
const value=(n,d=1)=>n.toFixed(d),signed=(n,d=1)=>(n>0?'+':'')+value(n,d);
const html=guideContent();
assert(html.includes('https://www.oecd.org/en/publications/returns-to-skills-and-training_e3adbf54-en/full-report/component-4.html'));
for(const phrase of ['What training pays off?','non-formal job-related training','no statistically significant difference','cross-sectional associations'])assert(html.includes(phrase));
assert(guideRoute('#framework')&&guideRoute('#framework/scoring')&&!guideRoute('#system'));
for(const [topic] of guideTopics)assert.equal(html.split('id="topic-'+topic+'"').length,2);
for(const criterion of criteria)assert(html.includes(criterion));
for(const term of ['I recalculated','coursePairs','3.48','+0.56','+0.20','1 of 5','70-20-10','17.5%','4.9%','38 percentage point gap','framework.html'])assert(html.includes(term),term);
assert(!/undefined|NaN/.test(html));
console.log('Framework topics, rubric, reporting windows and source context verified.');
`);

// Load scripts separately in document order to catch missing navigation handlers.
{
 const vm=require('node:vm');
 const noop=()=>{},element=()=>({addEventListener:noop,focus:noop,scrollIntoView:noop,classList:{toggle:noop}});
 const nodes=Object.fromEntries(['editor','prefs','storage','tabs','main','page','heading','topic-scoring'].map(id=>[id,element()]));
 const listeners={},location={hash:'#system'};
 const downloads=new Map();
 const urls={createObjectURL:blob=>{const url='blob:report';downloads.set(url,blob);return url},revokeObjectURL:url=>downloads.delete(url)};
 const context=vm.createContext({location,URL:urls,Blob,matchMedia:()=>({matches:false}),scrollTo:noop,scrollY:0,localStorage:{getItem:()=>null},
  document:{body:element(),documentElement:element(),querySelectorAll:()=>[],querySelector:element,
   addEventListener:noop,getElementById:id=>nodes[id]||null},
  window:{addEventListener:(event,handler)=>{listeners[event]=handler}},
  ResizeObserver:class{disconnect(){}}
 });
 const index=fs.readFileSync('dist/index.html','utf8');
 for(const [,name] of index.matchAll(/<script defer src="([^"?]+)/g)){
  vm.runInContext(fs.readFileSync('dist/'+name,'utf8'),context,{filename:name});
 }
 assert.match(nodes.page.innerHTML,/How we prioritise/);
 vm.runInContext("range='14';dimension=2;render()",context);
 const before=nodes.page.innerHTML;
 assert.match(before,/\+0\.20/);
 location.hash='#framework/scoring';listeners.hashchange();
 assert.match(nodes.page.innerHTML,/Back to System/);
 assert.match(nodes.page.innerHTML,/How scoring works/);
 location.hash='#system';listeners.hashchange();
 assert.equal(nodes.page.innerHTML,before);
 console.log('Workspace boot, Framework navigation and filtered System return passed.');
 for(const [window,expected] of [['all',[27,5,27,15,1,3]],['14',[6,1,6,4,0,3]]]){
  vm.runInContext("range='"+window+"';render()",context);
  const csv=vm.runInContext('exportRows(report)',context);
  const href=nodes.page.innerHTML.match(/href="(blob:[^"]+)" download="academy-([^"]+)\.csv"/);
  assert.equal(href[2],vm.runInContext("from+'-to-'+to",context));
  const exported=vm.runInContext('toCSV(report)',context);
  assert.equal(downloads.get(href[1]).size,Buffer.byteLength(exported));
  downloads.get(href[1]).text().then(text=>assert.equal(text,exported));
  assert.match(nodes.page.innerHTML,/data-action="copyCSV"/);
  const totals=['Review','Matched growth','Work logged','Course','Coaching','Workplace check'].map((unit,i)=>i===1?csv[2][16]:csv.filter(row=>row[2]===unit).length);
  assert.deepEqual(totals,expected);
  const html=vm.runInContext('periodTable(report)',context);
  assert.deepEqual([...html.matchAll(/<td>([0-9]+)/g)].map(m=>Number(m[1])),totals);
  assert.equal(vm.runInContext('trendFor(report,-1).reduce((n,t)=>n+t.batch.length,0)',context),expected[0])
 }
 location.hash='#learner';listeners.hashchange();
 Object.assign(nodes,{modalHeading:element(),designToggle:element(),walkthrough:{classList:{toggle:noop}}});
 nodes.editor.showModal=noop;
 vm.runInContext("state.active=12;showIntro=false;dimension=2;render()",context);
 const current=()=>vm.runInContext("JSON.stringify([state,range,from,to,dimension,toCSV(report)])",context);
 const snapshot=current();
 vm.runInContext("guidedStart();$('designToggle').checked=true;$('designToggle').onchange()",context);
 assert.match(nodes.editor.innerHTML,/Dylan Wiliam/);
 assert.equal(current(),snapshot);
 assert.equal(nodes.heading.innerHTML.split("data-action=\"jamie\"").length,2);
 console.log('Verified pair conditions, legacy records, table and CSV reconciliation, and isolated tour replay.');

 // Exercise the actual quick-save and supervisor actions with a complete example.
 // The same review would raise Morgan's score to 5 if it leaked into reporting.
 let persisted;
 const run=code=>vm.runInContext(code,context);
 class ReviewDate extends Date{constructor(...args){super(...(args.length?args:['2026-12-20T05:00:00Z']))}}
 Object.assign(context,{Date:ReviewDate,structuredClone,crypto:{randomUUID:()=>'trial-id'},setTimeout:noop,clearTimeout:noop});
 context.localStorage.setItem=(_,data)=>{persisted=data};
 nodes.editor.close=noop;
 nodes.toast=element();
 const sample=run('aiFollowup');
 const fields={quickTitle:'Edited example',quickRaw:sample,quickQuote:sample,quickCoach:'Practice only',
  quickDate:'2026-12-19',quickCourse:'',feedback:'Confirmed for practice',family:'shift',
  difficulty:'standard',assistance:'independent',score0:'5',score1:'5',score2:'5',score3:'5',score4:'5'};
 for(const [id,value] of Object.entries(fields))nodes[id]={value,checkValidity:()=>true};
 nodes.verified={checked:true};
 run("range='all';render();logMode='demo';logKey='demo:12'");
 const metrics=()=>run(`JSON.stringify([periodBounds(state.profiles,'14','','','2099-01-01'),
  ...[[course],state.profiles].map(group=>{
   const result=summary(group,'2026-11-02','2099-01-01'),person=result.people.find(x=>x.profile.id===12);
   return [toCSV(result),person.pair.map(p=>p.root),practical(person).rows.map(p=>p.root),milestones(course,course.goal,'2099-01-01').hits.length]
  })])`);
 const baseline=metrics(),initialState=run('JSON.stringify(state)');
 run("quickSave();decision('send','trial-id');decision('confirm','trial-id')");
 const trial=JSON.parse(persisted).profiles.find(p=>p.id===12).projects.find(p=>p.id==='trial-id');
 assert.equal(trial.status,'Reviewed');
 assert.equal(trial.demo,true);
 assert.equal(trial.history[0].demo,true);
 assert.equal(trial.comparison.verified,true);
 context.persisted=persisted;
 run('state=upgradeDemo(JSON.parse(persisted));render()');
 assert.equal(metrics(),baseline);
 assert.equal(run("comparisonKey(evidenceVersion(projects.find(p=>p.id==='trial-id'),12,'trial-id'))"),null);
 // Control for the same complete project saved as personal evidence.
 context.initialState=initialState;
 run("state=JSON.parse(initialState);render();logMode='own';logKey='own:12';quickSave();decision('send','trial-id');decision('confirm','trial-id')");
 assert.equal(run('report.score'),5);
 assert.notEqual(metrics(),baseline);
 console.log('Reviewed practice save, history and reload stay out of learner and academy metrics, comparisons and CSV.');

 // Simulate an old reviewed project with edited text and no origin flags.
 const earlier=structuredClone(trial);
 delete earlier.demo;
 earlier.history.forEach(v=>delete v.demo);
 earlier.title='Earlier edited work';
 earlier.raw+='\nEdited before the source was recorded.';
 const oldRecord=JSON.parse(initialState);
 const owner=oldRecord.profiles.find(p=>p.id===12);
 owner.projects.push(earlier);
 const exact=structuredClone(earlier);
 exact.id='original-in-history';
 Object.assign(exact.history[0],run('workExamples[0]'));
 owner.projects.push(exact);
 const provisional={...earlier,id:'unreviewed',title:'Earlier draft',status:'Self-assessed',history:[]};
 owner.projects.push(provisional);
 context.legacyData=JSON.stringify(oldRecord);
 const reload=()=>run('state=upgradeDemo(JSON.parse(legacyData));for(const profile of state.profiles)profile.projects.forEach(prepareOrigin);render()');
 reload();
 assert.equal(metrics(),baseline);
 assert.equal(run('originEntries().length'),2);
 assert.equal(run("projects.find(p=>p.id==='original-in-history').demo"),true);
 assert.match(nodes.heading.innerHTML,/2 older projects/);
 run('checkOrigins()');
 assert.match(nodes.editor.innerHTML,/Earlier edited work/);
 assert.doesNotMatch(nodes.editor.innerHTML,/original-in-history/);
 nodes.origin0={value:'practice'};
 nodes.origin1={value:'unknown'};
 run('saveOrigins()');
 context.legacyData=persisted;reload();
 assert.equal(metrics(),baseline);
 assert.equal(run('originEntries().filter(({p})=>needsOrigin(p)).length'),1);
 nodes.origin1.value='personal';
 run('saveOrigins()');
 assert.equal(run("report.events.some(p=>p.id==='unreviewed')"),false);
 assert.equal(run("report.people[0].activity.some(p=>p.id==='unreviewed')"),true);
 nodes.origin0.value='personal';
 run('saveOrigins()');
 context.legacyData=persisted;reload();
 assert.equal(run('report.score'),5);
 assert.equal(run('report.events.filter(p=>p.root==="trial-id").length'),1);
 assert.equal(run("toCSV(report).includes('Earlier edited work')"),false);
 const restored=JSON.parse(persisted).profiles.find(p=>p.id===12).projects.find(p=>p.id==='trial-id');
 const {demo,legacyOrigin,...untouched}=restored;
 assert.equal(demo,false);
 assert.deepEqual(untouched,earlier);
 nodes.origin0.value='unknown';nodes.origin1.value='unknown';
 run('saveOrigins()');
 assert.equal(metrics(),baseline);
 // With clipboard access unavailable, the manual selection matches the same report.
 let selected=false;
 nodes.csvText={select:()=>{selected=true}};
 run('copyCSV()');
 assert.equal(selected,true);
 assert.equal(nodes.csvText.value,run('toCSV(report)'));
 console.log('Older work remains separate until classified. Choices survive reload without changing reviews or evidence.');

 // Run the System disclosure against both reporting windows. Only DOM nodes
 // may change, even when the example displays a supervisor's completed check.
 context.navigator={clipboard:{writeText:text=>{context.copied=text}}};
 Object.assign(nodes,{receiptSource:{value:'original'},receiptNext:element(),receiptEvidence:element()});
 const view=hash=>{location.hash=hash;run('render()')};
 const readExports=()=>{
  const expected=run('toCSV(report)');
  run('csvLink("tablebtn");copyCSV()');
  assert.equal(context.copied,expected);
  downloads.get('blob:report').text().then(text=>assert.equal(text,expected));
  return expected
 };
 const snapshotReceipt=()=>run(`JSON.stringify([state,range,from,to,dimension,report.score,report.improvement,
  ...report.people.map(x=>[x.score,x.growth,x.pair.map(p=>p.root),practical(x),toCSV(summary([x.profile],from,to))])])`);
 for(const [window,n,j] of [['all',27,7],['14',6,2]]){
  run("state=fresh();range='"+window+"'");
  view('#system');
  const original=snapshotReceipt(),exported=readExports();
  assert.match(nodes.page.innerHTML,/Decision receipt/);
  assert.match(nodes.page.innerHTML,/AI pillars v1/);
  assert.match(nodes.page.innerHTML,/no independent evidence/);
  assert.match(nodes.page.innerHTML,/48 \+ 37 \+ 15 = 100/);
  assert.doesNotMatch(nodes.page.innerHTML,/Next check · Checked/);
  assert.equal(run('report.events.length'),n);
  assert.equal(run('report.people[0].events.length'),j);
  assert.equal(run('exportRows(report).filter(row=>row[2]==="Review"&&row[3]==="Learner 07").length'),j);
  const checkIsolation=()=>{
   assert.equal(snapshotReceipt(),original);
   assert.equal(readExports(),exported)
  };
  const {receiptNext:next,receiptSource:source,receiptEvidence:body}=nodes;
  next.onclick();
  assert.match(body.innerHTML,/Next check · Pending/);
  assert.doesNotMatch(body.innerHTML,/51 \+ 32|Checked on 18/);
  checkIsolation();
  next.onclick();
  assert.match(body.innerHTML,/Checked on 18 Dec/);
  assert.match(body.innerHTML,/51 \+ 32 \+ 14 = 97/);
  checkIsolation();
  for(const mode of ['missing','conflict']){
   source.value=mode;source.onchange();
   assert.match(body.innerHTML,/Unable to verify/);
   assert.match(body.innerHTML,mode==='missing'?/Request the original/:/reconcile/);
   assert.doesNotMatch(body.innerHTML,/approved five|Checked on|Jamie’s correction/);
   assert(next.hidden);
   checkIsolation()
  }
  source.value='original';source.onchange();
  assert(!next.hidden);
  assert.match(body.innerHTML,/Awaiting supervisor review/);
  assert.match(run('receiptEvidence({rows:[48,38,14],total:100},2)'),/Unable to verify/);
  for(const page of ['#learner','#portfolio']){
   view(page);
   assert.doesNotMatch(nodes.page.innerHTML,/Decision receipt/);
   assert(nodes.page.innerHTML.includes('Reviewed assessments<strong>'+j+'</strong>'));
   assert.equal(readExports(),run('toCSV(summary([state.profiles[0]],from,to))'));
   assert.equal(run('report.events.length'),j);
   if(page==='#learner')context.growthExport=readExports();
   else assert.equal(readExports(),context.growthExport)
  }
  view('#system');checkIsolation()
 }
 // Pending and AI suggestions are activities only. Unknown or practice
 // origins are excluded altogether. A comparable human review still counts.
 run("state=JSON.parse(initialState);range='all'");
 view('#learner');
 const reviewedFixture={...trial,demo:false,history:[],title:'Human-reviewed fixture'};
 assert.equal(reviewedFixture.method,'System review · Local simulation');
 context.fixture=reviewedFixture;
 const cleanExport=readExports();
 const personalBaseline=run("JSON.stringify([report.score,report.improvement,report.people[0].pair,practical(report.people[0])])");
 for(const change of [{demo:true},{legacyOrigin:true,demo:null},{status:'In review'},{status:'Self-assessed',method:'On-device AI',reviewedAt:null}]){
  context.change=change;
  run("state=JSON.parse(initialState);render();projects.push({...fixture,...change});render()");
  assert.equal(run("JSON.stringify([report.score,report.improvement,report.people[0].pair,practical(report.people[0])])"),personalBaseline);
  const csv=readExports();
  if(!change.status)assert.equal(csv,cleanExport);
  else{
   assert(csv.includes('"Work logged","Learner 12","trial-id"'));
   assert(!csv.includes('"Review","Learner 12","trial-id"'))
  }
 }
 run("state=JSON.parse(initialState);render();projects.push(fixture);render()");
 assert.equal(run('report.score'),5);
 assert.equal(run('report.people[0].pair.at(-1).root'),'trial-id');
 assert(readExports().includes('"Review","Learner 12","trial-id"'));
 console.log('Receipt stages, source failures, human review control and both CSV paths reconcile across all views and windows.');
 require('./tests/synthetic-acceptance.cjs')({run,nodes,context,element,snapshot:()=>persisted,setPage:view})
  .catch(error=>{console.error(error);process.exitCode=1});
}
