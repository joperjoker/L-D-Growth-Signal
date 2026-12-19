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
const historyOf=profile=>profile.projects.flatMap(p=>[...(p.history||[]),p].map(version=>({...version,root:p.id,owner:profile.id}))).filter(scored).sort(chron);
const names=id=>'Learner '+String(id).padStart(2,'0');
function skillState(rows){
 const latest=criteria.map((_,i)=>rows.findLast(p=>observed(p.matches[i].score)));
 const scores=latest.map((p,i)=>p?.matches[i].score??null);
 return {latest,scores,score:combined(scores)}
}
function summary(profiles,from,to){
 const people=profiles.map(profile=>{
  const events=historyOf(profile).filter(p=>p.day<=to);
  const period=events.filter(p=>p.day>=from);
  const end=skillState(events);
  const first=period.length?skillState(events.filter(p=>p.day<=period[0].day)):skillState([]);
  return {profile,events,period,...end,first}
 });
 const events=people.flatMap(x=>x.period).sort(chron);
 const days=[...new Set(events.map(p=>p.day))];
 const skills=criteria.map((name,i)=>{
  const group=people.filter(x=>observed(x.scores[i]));
  const atTarget=group.filter(x=>x.scores[i]>=4).length;
  return {name,avg:avgOf(group.map(x=>x.scores[i])),count:group.length,atTarget}
 });
 const covered=people.filter(x=>x.score!=null);
 const paired=covered.filter(x=>x.period.length>=2&&x.period[0].day!==x.period.at(-1).day&&x.first.score!=null);
 return {people,events,days,skills,covered,paired,score:avgOf(covered.map(x=>x.score)),
  improvement:avgOf(paired.map(x=>x.score-x.first.score)),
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
function milestones(profile,goal,until){
 const index=goal.index;
 const work=profile.projects.map(p=>[...(p.history||[]),p].filter(v=>v.day<=until).sort(chron).at(-1)).filter(Boolean);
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
 [/checked|verif|recalculat|reconcil|discrepanc|AI (summary|reported|claim|output)/i,/error|incorrect|check|verif|recalculat|differ|reconcil/i,/source|original|records?|log|register|independent/i,/recalculat|reconcil|discrepanc|corrected/i,/uncertain|limitation|remain|unresolved|residual/i],
 [/privacy|sensitive|personal data|redact|anonym|bias|fairness|human review|identifiers|consent/i,/risk|identifiers|privacy|personal|sensitive|bias/i,/redact|remove|anonym|mask|exclude|restrict/i,/review|approval|sign.off|audit/i,/disparit|groups|fairness|mitigat|corrected/i],
 [/workflow|deployed|rolled out|used (it|the)|adopted|rework|time saved|turnaround|processing time|pilot/i,/change|trial|pilot|team|workflow|process/i,/adopted|applied|used|reduced|implemented|deployed|cut|fell/i,/from .+ to |baseline|before|compared|\d+%/i,/again|repeat|monitor|quality|unintended/i]
];
function rateWork(raw){
 const sentences=chunks(raw).filter(s=>!attendanceOnly(s)&&!/\b(?:will|plan to|intend to|hope to|aim to|did not|never|didn.t)\b/i.test(s));
 const aiTask=sentences.some(s=>/\bAI\b|language model|chatbot|copilot|prompt|generative|LLM|machine learning|automated/i.test(s));
 return markers.map((rules,i)=>{
  const candidates=sentences.filter(s=>rules[0].test(s)&&aiTask).map(s=>{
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
const aiExample=`I chose AI for the task of drafting a comparison because it can organise options quickly, but final decisions stay with a human reviewer.
I revised the prompt to extract two options from a supplied source into a table after the first draft omitted costs.
I checked the AI output against the original records and recalculated the savings from 30% to 20%, documenting the remaining uncertainty.
I removed personal identifiers from the AI input and assigned a human reviewer to sign off.
The team adopted the workflow and reduced processing time from 50 to 35 minutes. This was a single trial.`;
const aiFollowup=`I compared AI with a manual review for the triage task because accuracy matters and set a stop rule for missed cases.
I tested three versions of the prompt and changed the instructions to classify the source examples in a table.
I checked the AI output against the register and reconciled incorrect totals, noting that two unresolved records remain.
I anonymised personal data, audited the results across groups and corrected a bias in the examples.
The team adopted the workflow and reduced rework from 12 to 5 cases, then repeated the measurement to monitor quality.`;
