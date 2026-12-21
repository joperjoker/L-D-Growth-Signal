'use strict';
// Assessment dates use the same calendar in both views. The event time records actual save order.
const dateKey=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Singapore'}).format(d);
const offsetDay=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+86400000*n).toISOString().slice(0,10);
const displayDay=(day,year=true)=>day?new Date(day+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'}):'Undated';
const sgTime=s=>new Date(s).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Singapore'})+' SGT';
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const studyDates=Array.from({length:7}).map((_,w)=>offsetDay('2026-11-02',7*w));
const observed=x=>Number.isFinite(x)&&x>=1&&x<=5;
const avgOf=rows=>{const num=rows.filter(Number.isFinite);return num.length?mean(num):null};
const combined=values=>values.length===criteria.length&&values.every(observed)?mean(values):null;
const projectMean=p=>p?combined(p.matches.map(m=>m.score)):null;
const scored=p=>p.matches.some(m=>observed(m.score));
const chron=(a,b)=>a.day.localeCompare(b.day)||a.logged.localeCompare(b.logged);
const reviewed=p=>p.status==='Reviewed'||(p.seed===true&&p.status==='Validated');
const displayStatus=p=>reviewed(p)?'Reviewed':p.status==='In review'?'Self-assessed · awaiting review':p.status==='Revision requested'?'Self-assessed · revision requested':'Self-assessed';
const supported=(raw,m)=>observed(m?.score)&&Number.isInteger(m.score)&&typeof m.quote==='string'&&m.quote.trim().length>0&&raw.includes(m.quote.trim())&&!attendanceOnly(m.quote)&&!coachingOnly(m.quote);
function evidenceVersion(version,owner,root){
 const raw=version.raw||'';
 const matches=criteria.map((_,i)=>{
  const m=version.matches?.[i];
  return supported(raw,m)?m:{score:null,quote:'',reason:'No supported rating.'}
 });
 return {...version,matches,owner,root,applied:version.seed?null:version.applied}
}
// Learner-entered examples can be reviewed for practice. Keep the whole
// project, including older versions, outside the reporting data set.
const needsOrigin=p=>p.legacyOrigin===true&&p.demo==null;
const reportingProjects=profile=>profile.projects.filter(p=>!p.demo&&!needsOrigin(p));
const historyOf=profile=>reportingProjects(profile).flatMap(p=>[...(p.history||[]),p].map(version=>evidenceVersion(p.legacyOrigin?{...version,demo:p.demo}:version,profile.id,p.id))).sort(chron);
const names=id=>'Learner '+String(id).padStart(2,'0');
function skillState(rows){
 const latest=criteria.map((_,i)=>rows.findLast(p=>observed(p.matches[i].score)));
 const scores=latest.map((p,i)=>p?.matches[i].score??null);
 return {latest,scores,score:combined(scores)}
}
function summary(profiles,from,to){
 const people=profiles.map(profile=>{
  const history=historyOf(profile);
  const log=history.filter(p=>p.day>=from&&p.day<=to);
  const activity=[...new Map(log.map(p=>[p.root,p])).values()].sort(chron);
  const events=log.filter(p=>reviewed(p)&&scored(p)),period=events;
  const end=skillState(events);
  const first=period.length?skillState(events.filter(p=>p.day===period[0].day)):skillState([]);
  const courses=profile.courses.filter(c=>!c.archived&&c.day&&c.day>=from&&c.day<=to);
  const checks=workplaceChecks.filter(k=>k.owner===profile.id&&k.day>=from&&k.day<=to&&reportingProjects(profile).some(p=>p.seed&&p.id===k.project&&p.day<k.day));
  const notesByProject=new Map(history.filter(p=>p.coaching).map(p=>[p.root,{owner:p.owner,day:p.coachingDay||p.day,note:p.coaching,project:p.root}]));
  const notes=[...coachingNotes.filter(k=>k.owner===profile.id&&k.day>=from&&k.day<=to),...[...notesByProject.values()].filter(k=>k.day>=from&&k.day<=to)];
  const pair=eligiblePair({profile,period});
  const growth=pair.length?projectMean(pair[1])-projectMean(pair[0]):null;
  return {profile,events,period,...end,first,log,activity,courses,checks,notes,pair,growth}
 });
 const events=people.flatMap(x=>x.period).sort(chron);
 const days=[...new Set(events.map(p=>p.day))];
 const skills=criteria.map((name,i)=>{
  const group=people.filter(x=>observed(x.scores[i]));
  const atTarget=group.filter(x=>x.scores[i]>=4).length;
  return {name,avg:avgOf(group.map(x=>x.scores[i])),count:group.length,atTarget}
 });
 const covered=people.filter(x=>x.score!=null);
 const paired=covered.filter(x=>x.growth!=null);
 const totals=Object.fromEntries(['courses','activity','notes','checks','log'].map(k=>[k,people.reduce((n,p)=>n+p[k].length,0)]));
 return {from,to,totals,people,events,days,skills,covered,paired,score:avgOf(covered.map(x=>x.score)),
  improvement:avgOf(paired.map(x=>x.growth)),
  projectScore:avgOf(events.map(projectMean)),assessed:people.filter(x=>x.events.length).length,
  active:people.filter(x=>x.period.length).length}
}
function trendFor(report,which){
 return report.days.map(day=>{
  const batch=report.events.filter(p=>p.day===day);
  let values;
  if(which===-2)values=batch.map(projectMean);
  else values=report.people.map(x=>{
   const s=skillState(x.events.filter(p=>p.day<=day));
   return which<0?s.score:s.scores[which]
  });
  return {day,score:avgOf(values),n:values.filter(Number.isFinite).length,batch}
 })
}
function milestones(profile,goal,until,from='0001-01-01'){
 const index=goal.index;
 const work=[...new Map(historyOf(profile).filter(p=>reviewed(p)&&p.day>=from&&p.day<=until).map(p=>[p.root,p])).values()];
 const hits=work.filter(p=>p.matches[index]?.score>=goal.level);
 return {hits,achieved:hits.length>=goal.count,remaining:Math.max(0,goal.count-hits.length)}
}

const criteria=['AI task selection','Prompting and context','Output verification','Responsible AI use','Workflow impact'];
const objectives=[
 'Define the decision and justify where AI belongs and where human judgement is needed.',
 'Give the model relevant sources, constraints and a useful output format. Test and refine instructions.',
 'Verify outputs against independent sources, resolve discrepancies and document uncertainty.',
 'Protect data, check for unfair outcomes and assign human accountability.',
 'Integrate the work into a real process and evaluate the result against a baseline.'
];
const rubric=[
 ['Chooses AI by default','Names the task','Explains the task and why AI fits','Defines success and a boundary for human judgement','Tests AI against an alternative and documents when to stop using it'],
 ['Uses a generic instruction','Specifies a task','Adds context and a format','Refines constraints after a failed example','Tests versions against multiple cases and records which works'],
 ['Accepts the output','Flags a possible error','Checks an original source','Recalculates or reconciles a discrepancy','Documents independent checks, corrections and residual uncertainty'],
 ['Uses inputs without considering risk','Recognises a risk','Removes sensitive fields or applies a safeguard','Checks exposure and assigns a human reviewer','Audits for disparate outcomes and records corrective action'],
 ['Describes an intended use','Proposes a process change','Applies the output to a real task','Compares a measured outcome with a baseline','Repeats measurement and monitors unintended effects']
];
const prompts=[
 'Name one step AI can help with, the success measure and a decision a person must keep.',
 'Show an early instruction, a failure case and the change you made to the prompt.',
 'Recalculate an AI claim from the source records. Explain any discrepancy.',
 'Show what you removed from the input and who checked the result before use.',
 'Compare time or rework before and after the change. Track quality as well as speed.'
];
// Local fallback. Only a passage that mentions a pillar-specific action can enter the record.
const markers=[
 [/(?=.*\b(?:AI|model|automation|LLM)\b)(?=.*\b(?:chose|selected|assigned|default|task|automate|decided|use case|suited|suitable|delegated|opted)\b)/i,/task|use case|decid|decision|goal|chose|chosen/i,/because|suited|suitable|fit|rather than/i,/human|manual|criteria|threshold|limit|success/i,/compared|alternative|stop rule|benchmark/i],
 [/prompt|instruct|asked (the )?(model|AI)|few.shot/i,/summar|extract|classif|draft|identify|asked/i,/format|context|source|table|example|column/i,/refin|revis|changed|constraint|iterat/i,/test|version|case set|benchmark/i],
 [/checked|verif|recalculat|reconcil|discrepanc|(?:accepted|trusted|used without checking) (?:the )?AI (summary|claim|output)/i,/error|incorrect|check|verif|recalculat|differ|reconcil/i,/source|original|records?|log|register|independent/i,/recalculat|reconcil|discrepanc|corrected/i,/uncertain|limitation|remain|unresolved|residual/i],
 [/privacy|sensitive|personal data|redact|anonym|bias|fairness|human review|identifiers|consent/i,/risk|identifiers|privacy|personal|sensitive|bias/i,/redact|remove|anonym|mask|exclude|restrict/i,/review|approval|sign.off|audit/i,/disparit|groups|fairness|mitigat|corrected/i],
 [/workflow|deployed|rolled out|used (it|the)|adopted|rework|time saved|turnaround|processing time|pilot/i,/change|trial|pilot|team|workflow|process/i,/adopted|applied|used|reduced|implemented|deployed|cut|fell/i,/from .+ to |baseline|before|compared|\d+%/i,/again|repeat|monitor|quality|unintended/i]
];
function rateWork(raw){
 const sentences=chunks(raw).filter(s=>!attendanceOnly(s)&&!coachingOnly(s)&&!/\b(?:will|plan to|intend to|hope to|aim to|did not|never|didn.t)\b/i.test(s));
 const aiTask=sentences.some(s=>/\bAI\b|language model|chatbot|copilot|prompt|generative|LLM|machine learning|automated/i.test(s));
 return markers.map((rules,i)=>{
  const candidates=sentences.filter(s=>rules[0].test(s)&&aiTask&&(!i||!coachingOnly(s))).map(s=>{
   const quote=s.slice(0,1600);
   let score=1;
   for(const test of rules.slice(1)){if(!test.test(quote))break;score++}

   return {quote,score}
  }).sort((a,b)=>b.score-a.score);
  if(!candidates.length)return {score:null,quote:'',reason:'No clear passage. '+prompts[i]};
  const {score,quote}=candidates[0];
  return {score,quote,reason:'Suggested anchor · '+rubric[i][score-1]+'. Check the passage before saving.'}
 })
}
const aiExample=`Decision brief · Trial the shared intake form for one more cycle. The estimated handling cost per request fell from $10 to $8. Volumes differed, so do not assume the change will last.
I chose AI for the task of drafting a comparison because it can organise options quickly, but final decisions stay with a human reviewer.
I revised the prompt to extract two options from a supplied source into a table after the first draft omitted costs.
I checked the AI output against the original records and corrected the AI estimate of 30% savings to ($10 − $8) ÷ $10 = 20%, documenting the remaining uncertainty about volume.
I removed personal identifiers from the AI input and assigned a human reviewer to sign off.
The team adopted the workflow and reduced processing time from 50 to 35 minutes. This was a single trial.`;
const aiFollowup=`Triage review · Keep urgent cases under manual review. In the second batch of 100 requests, five needed rework and two classifications are still open.
I compared AI with a manual review for the triage task because accuracy matters and set a stop rule for missed cases.
I tested three versions of the prompt and changed the instructions to classify the source examples in a table. The version requiring an urgency reason caught all six priority cases, while the others caught four and five.
I checked the AI output against the register and reconciled incorrect totals, noting that two unresolved records remain.
I anonymised personal data, audited the results across groups and corrected a bias in the examples that led to missed requests from the evening shift.
The team adopted the workflow and reduced rework from 12 to 5 cases per 100, then repeated the measurement to monitor quality. The third batch had six returns and no missed urgent items.`;

// 10 units per point. A level on one of five pillars is two units.
// Compare integer sums to avoid floating-point errors on the ±0.6 boundary.
const signalLabels={gain:'Sustained gain',loss:'Sustained decline',flat:'No net change',small:'Below threshold',short:'Insufficient evidence'};
function practical(person,cut=6){
 const groups=matchingGroups(person);
 // Select by recency and spacing only. Never pool across families or select by result.
 const spaced=g=>g.length>=4&&g[2].day<=offsetDay(g.at(-1).day,-7);
 const pool=groups.find(spaced)||groups.sort((a,b)=>b.length-a.length)[0]||[];
 const n=pool.length;
 const short=reason=>({key:'short',pool,reason,n,cut});
 if(n<4)return short('Comparability not established for four dates. Use complete reviews in the same task family, with matching rubric, difficulty and assistance.');
 const last=pool.at(-1);
 const prior=pool.slice(2,-1).findLast(p=>p.day<=offsetDay(last.day,-7));
 if(!prior)return short('The follow-ups are too close together. Collect another project at least seven days after the first follow-up.');
 const rows=[pool[0],pool[1],prior,last];
 const base=criteria.map((_,i)=>rows[0].matches[i].score+rows[1].matches[i].score);
 const changes=rows.slice(2).map(p=>p.matches.map((m,i)=>2*m.score-base[i]));
 const sum=arr=>arr.reduce((a,b)=>a+b,0);
 const steps=changes.map(sum);
 const shared=direction=>criteria.filter((_,i)=>changes.every(ds=>direction*ds[i]>=2));
 const up=shared(1),down=shared(-1);
 const gain=steps.every(v=>v>=cut)&&up.length>=2;
 const loss=steps.every(v=>v<=-cut)&&down.length>=2;
 const key=gain?'gain':loss?'loss':steps[1]===0?'flat':'small';
 const list=xs=>new Intl.ListFormat('en-GB').format(xs.map((s,i)=>s==='AI task selection'||i===0?s:s[0].toLowerCase()+s.slice(1)));
 const reason=gain?(up.length===5?'Both checks show at least one full level of improvement in every pillar.':'Both checks meet the threshold. Repeated gains in '+list(up)+'.'):
 loss?'Both checks meet the decline threshold. Repeated drops in '+list(down)+'. Review changes in task difficulty and working conditions.':
 key==='flat'?'The latest score returns to the two-project baseline. Individual pillars can still change.':
 steps.every(v=>v>=cut)||steps.every(v=>v<=-cut)?'The overall shift did not repeat across two of the same pillars.':'The change did not reach the required size in the same direction on both checks.';
 return {key,cut,n,pool,reason,rows,up,down,base:base.map(v=>v/2),start:sum(base)/10,deltas:steps.map(v=>v/10),shift:sum(steps)/20}
}
function courseCheck(person,c){
 const valid=person.period.filter(p=>comparisonKey(p));
 const before=valid.filter(p=>p.day<c.day).at(-1);
 const after=before&&valid.find(p=>p.day>c.day&&p.courseId===c.id&&sameTask(before,p));
 if(!after)return {before:null,after:null,a:null,b:null,change:null};
 const get=p=>!p?null:Number.isInteger(c.pillar)?p.matches[c.pillar].score:projectMean(p);
 const a=get(before),b=get(after);
 return {before,after,a,b,change:a!=null&&b!=null?Math.round((b-a)*10)/10:null}
}

// Separate records with their own observation dates. Neither feedback nor use can award a level.
const coachingNotes=[{owner:7,day:'2026-11-24',project:'work-7-0',note:'Before you recommend expansion, show the two waiting times, redo the percentage and tell me whether demand changed.',by:'Alex Lee · Team supervisor'}];
const workplaceChecks=[
 {owner:7,project:'work-7-6',day:'2026-12-17',source:'Planning meeting minutes · item 3',by:'Dana Lee · Meeting chair',note:'The team used Jamie’s corrected 20% figure and agreed to extend the trial in one team only. The minutes record the decision, not its eventual effect.'},
 {owner:18,project:'work-18-3',day:'2026-12-09',source:'Migration exception log · entry 12',by:'Sam Goh · Release lead',note:'All four transfer episodes remained separate in the release file after the team used Riley’s exception list.'},
 {owner:24,project:'work-24-3',day:'2026-12-08',source:'Duty rota · follow-up register',by:'Alex Lee · Duty supervisor',note:'The team assigned the three reminders in Taylor’s handover to named owners.'}
];
const coachingOnly=q=>/\b(feedback|advice|coaching|peer review|my coach|my supervisor|my manager|my mentor|my colleague|my reviewer|my peer|advised me|suggested I|told me|asked me to|suggested that I|recommended that I)\b/i.test(q)&&!/\bI (checked|recalculated|reconciled|tested|revised|removed|masked|compared|corrected)\b/i.test(q);
const logSample='The AI draft said waiting time fell by 30%. I checked the intake log and recalculated the AI estimate from ten days to eight as a 20% reduction.';
const logQuote=logSample.split('. ')[1];
// Assessment conditions belong to the review, never inferred from a learner or a score.
const families={brief:'Planning decision brief',shift:'Shift coverage decision',audit:'Register quality audit',handover:'Service handover',capacity:'Capacity recommendation'};
const difficulties={standard:'standard difficulty',complex:'complex task'};
const assistanceLevels={independent:'independent drafting',guided:'guided drafting'};
const comparisonRubric='AI pillars v1';
function comparisonKey(p){
 const c=p.comparison;
 if(p.demo||needsOrigin(p)||!p.root||!p.day||p.owner==null||!reviewed(p)||p.comparable!==true||projectMean(p)==null||
    c?.verified!==true||c.rubric!==comparisonRubric||!Object.hasOwn(families,c.family)||
    !Object.hasOwn(difficulties,c.difficulty)||!Object.hasOwn(assistanceLevels,c.assistance))return null;
 return JSON.stringify([p.owner,c.family,c.rubric,c.difficulty,c.assistance])
}
function sameTask(a,b){
 const key=comparisonKey(a);
 return !!key&&key===comparisonKey(b)&&a.root!==b.root&&a.day!==b.day
}
function comparisonLine(rows){
 if(!rows||rows.length<2||!rows.slice(1).every(p=>sameTask(rows[0],p)))return 'Comparability not established';
 const c=rows[0].comparison;
 return [families[c.family],c.rubric,difficulties[c.difficulty],assistanceLevels[c.assistance]].join(' · ')
}
function matchingGroups(person){
 const latest=new Map(),groups=new Map();
 for(const p of person.period.filter(reviewed).sort(chron))latest.set(p.root,p);
 for(const p of [...latest.values()].sort(chron)){
  const key=comparisonKey(p);
  if(!key||person.profile&&person.profile.id!==p.owner)continue;
  if(!groups.has(key))groups.set(key,new Map());
  groups.get(key).set(p.day,p)
 }
 return [...groups.values()].map(byDay=>[...byDay.values()]).sort((a,b)=>chron(b.at(-1),a.at(-1)))
}
function eligiblePair(person){
 const groups=matchingGroups(person);
 for(const group of groups){
  const pilot=group.filter(p=>p.root==='work-7-0'||p.root==='work-7-6');
  if(pilot.length===2)return pilot
 }
 const group=groups.find(g=>g.length>=2);
 return group?[group[0],group.at(-1)]:[]
}
function nextStep(r){
 const weak=r.skills.filter(s=>s.count).sort((a,b)=>a.atTarget/a.count-b.atTarget/b.count||a.avg-b.avg)[0];
 const i=weak?r.skills.indexOf(weak):-1;
 const below=r.people.filter(x=>x.scores[i]!=null&&x.scores[i]<4);
 const missing=r.people.filter(x=>x.score==null);
 if(missing.length)return {title:'Collect the missing work samples',why:missing.map(x=>x.profile.title).join(', ')+(missing.length===1?' lacks':' lack')+' a full set of reviewed pillars in this period.',check:'Bring a brief, its source and the missing rubric evidence in seven days. Check each blank pillar before assigning a level.'};
 if(!below.length)return {title:'Test the skills on unfamiliar work',why:'All five learners reached level 4 on every pillar.',check:'Bring a new work sample and its source in two weeks. Check for level 4 across all five pillars.'};
 const recommendations=[
  ['Practise setting limits on AI decisions','Look for a success criterion and a decision reserved for a person.'],
  ['Run a short prompt revision exercise','Check the first failed example and the revised instruction.'],
  ['Pair reviewers to check AI figures against the source','Ask for the source figures and a corrected calculation.'],
  ['Rehearse a safe handover','Look for redaction and a named person responsible for releasing the work.'],
  ['Compare the new workflow with an earlier one','Check one before-and-after measure and record any rework.']
 ];
 return {title:recommendations[i][0],why:below.length+' of '+weak.count+' reviewed learners '+(below.length===1?'is':'are')+' below level 4 for '+(i===0?'AI task selection':weak.name.toLowerCase())+'.',check:recommendations[i][1]+' Bring two matching work samples at least a week apart. Check for level 4 on both.',i,below}
}
function exportRows(r){
 const rows=[['Window start SGT','Window end SGT','Unit','Learner ID','Project ID','Date SGT','Status','Mean /5','Matched change (points)',...criteria,'Course ID','Workplace source','Contributors','Eligible roster','Logged UTC']];
 function add(unit,x,p={},status='',score='',growth='',levels=[],count='',size=''){
  rows.push([r.from,r.to,unit,x?names(x.profile.id):'',p.root||p.project||'',p.day||'',status,score,growth,...criteria.map((_,i)=>levels[i]??''),p.courseId||'',p.sourceRef||'',count,size,p.logged||''])
 }
 add('Reviewed mean',null,{},'',r.score?.toFixed(2)??'','',[],r.covered.length,r.people.length);
 add('Matched growth',null,{},'','',r.improvement?.toFixed(2)??'',[],r.paired.length,r.people.length);
 for(const x of r.people){
  add('Learner',x,{},signalLabels[practical(x).key],x.score?.toFixed(1)??'',r.paired.includes(x)?x.growth.toFixed(1):'',x.scores);
  for(const c of x.courses)add('Course',x,{courseId:c.id,day:c.day});
  for(const n of x.notes)add('Coaching',x,n);
  for(const p of x.activity)add('Work logged',x,p,displayStatus(p));
  for(const p of x.period)add('Review',x,p,'Reviewed',projectMean(p)?.toFixed(1)??'','',p.matches.map(m=>m.score));
  for(const k of x.checks)add('Workplace check',x,{...k,sourceRef:k.source},'Synthetic use or decision evidence');
 }
 return rows
}
const toCSV=r=>exportRows(r).map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');

function quickRatings(raw,quote){
 const valid=!!quote.trim()&&raw.includes(quote)&&!attendanceOnly(quote)&&!coachingOnly(quote);
 return rateWork(valid?quote:'').map(m=>m.score?{...m,quote}:m)
}

// A fixed reporting cut-off keeps the demonstration stable as calendar time passes.
// Use one academy-wide window, including learner views with no recent work.
function periodBounds(profiles,range,customFrom,customTo,today=dateKey()){
 if(range==='custom')return {from:customFrom,to:customTo};
 const dates=profiles.flatMap(c=>[...reportingProjects(c).flatMap(p=>[p,...(p.history||[])]),...c.courses.filter(k=>!k.archived)]).map(p=>p.day).filter(d=>d&&d<=today).sort();
 const cutoff=today<'2026-12-20'?today:'2026-12-20';
 const to=dates.at(-1)>cutoff?dates.at(-1):cutoff;
 return {from:range==='all'?dates[0]||to:offsetDay(to,1-Number(range)),to}
}
function evidenceProblem(raw,quote){
 if(!quote.trim())return 'Add a passage that shows what you did.';
 if(!raw.includes(quote))return 'This excerpt does not match the work sample. Copy the exact words or use the full sample.';
 if(!quickRatings(raw,quote).some(m=>m.score))return 'Include an action you took with AI. Attendance and feedback alone earn no points.';
 return ''
}
const isDuplicate=(projects,raw,exclude)=>projects.some(p=>p.id!==exclude&&[p,...(p.history||[])].some(v=>clean(v.raw).replace(/\s+/g,' ')===clean(raw).replace(/\s+/g,' ')));

// Example content is a starting point only. A file must not inherit example evidence.
const workExamples=[{title:'Intake log check',raw:logSample,quote:logQuote},{title:'Volume check',raw:'I checked the AI forecast against the source records and corrected the increase from 15% to 10% after removing duplicate entries.',quote:'I checked the AI forecast against the source records and corrected the increase from 15% to 10% after removing duplicate entries.'},...([aiExample,aiFollowup].map((raw,i)=>({title:i?'AI triage follow-up':'AI-assisted options review',raw,quote:raw.split('\n')[3]})))];
// v9 did not store origin. Only recognise exact built-in examples, never
// infer the learner's intent from a title, score or partial excerpt.
const originalExample=p=>workExamples.some(e=>p.title===e.title&&p.raw===e.raw);
// Older local projects may have started as edited samples. Keep them intact
// and outside reporting until their owner identifies the source.
function prepareOrigin(p){
 if(p.seed||p.demo!=null||(p.legacyOrigin&&p.demo===null))return;
 if([p,...(p.history||[])].some(v=>v.demo||originalExample(v))){
  p.demo=true;
  delete p.legacyOrigin
 }else p.legacyOrigin=true
}
function fileStartingPoint(data){
 const sample=data.b?{raw:sampleCourse,title:'Reviewing AI-assisted decisions'}:workExamples.find(e=>e.raw===data.raw);
 if(sample&&data.raw===sample.raw&&!data.files)return {raw:'',title:data.title===sample.title?'':data.title};
 return {raw:data.raw,title:data.title}
}
