'use strict';
const evidenceAction=p=>'profileRecord:'+p.owner+':'+Date.parse(p.logged)+':'+p.root;
const chip=s=>`<span class="signalTag ${s.key}">${signalLabels[s.key]}</span>`;
function ruleInfo(){
 modal('Compare thresholds',`<p>Same people and dates, varying only the size of the change. The demo uses 0.6.</p>`+
 table(['Minimum shift','Gains','Declines','Below or flat','Insufficient'],[4,6,8].map(k=>{
  const all=report.people.map(x=>practical(x,k).key);
  const n=(...keys)=>all.filter(key=>keys.includes(key)).length;
  return [value(k/10)+(k===6?' · demo':''),n('gain'),n('loss'),n('flat','small'),n('short')]
 }),'Sensitivity of practical judgements')+`<p>See References for the research behind the design. The numerical rule is an illustrative academy choice.</p>`,button('Close','close','primary'))
}
function signalCard(x){
 const s=practical(x);
 return `<article class="panel section signalBrief"><div><h3>Sustained change under the demo rule</h3>
 <div class="signalOutcome">${chip(s)}<span class="note">${countText(s.n,'eligible date')}</span></div><p class="note">${comparisonLine(s.rows)}</p></div>
 <div class="actions">${button('Inspect comparison','signal:'+x.profile.id,'linkBtn')}
 <a href="#framework/change" class="linkBtn">How the rule works</a></div></article>`
}
function signalTeam(){
 const results=report.people.map(x=>practical(x));
 const count=(...keys)=>results.filter(s=>keys.includes(s.key)).length;
 return `<details id="byChange" class="panel breakdown">
 <summary>Sustained change under the demo rule</summary>
 <div class="row"><p>Choose a learner to inspect the work.</p><a href="#framework/change" class="linkBtn">How the rule works</a></div>
 <div class="signalStats">${[[count('gain'),'Sustained gain'],[count('flat','small'),'Below threshold or flat'],[count('loss'),'Sustained decline'],[count('short'),'Insufficient evidence']].map(([n,t])=>`<div><strong>${n}</strong>${t}</div>`).join('')}</div>
 <div class="checkLine checkHead" aria-hidden="true"><span>Learner</span><span>Baseline</span><span>Check 1</span><span>Check 2</span><span>Result</span></div>
 ${report.people.map((x,i)=>{
  const s=results[i],vals=s.rows?[s.start,...s.rows.slice(2).map(projectMean)]:[null,null,null];
  return `<button class="checkLine" data-action="signal:${x.profile.id}"><b>${x.profile.title}</b>${vals.map((n,j)=>`<span><small>${['Baseline','Check 1','Check 2'][j]}</small>${value(n)}</span>`).join('')}${chip(s)}</button>`
 }).join('')}
 <div class="row"><small>Illustrative coaching rule. Statistical significance is untested.</small>${button('Compare thresholds','rules','linkBtn')}</div></details>`
}
function inspectSignal(id){
 const person=report.people.find(x=>x.profile.id===id),s=practical(person);
 const projects=s.rows||s.pool;
 const others=person.log.filter(p=>!projects.includes(p));
 const skipped=others.map(p=>{
  const why=person.log.findLast(v=>v.root===p.root)!==p?'Earlier version':projectMean(p)==null?'Incomplete rubric':!reviewed(p)?displayStatus(p):!comparisonKey(p)||comparisonKey(p)!==comparisonKey(s.pool[0]||{})?'Comparability not established':!s.pool.includes(p)?'Same date, later project used':p.day>projects[2]?.day?'Too close to latest check':'Between comparison dates';
  return `<button class="courseItem" data-action="${evidenceAction(p)}"><span>${esc(p.title)}<small>${displayDay(p.day)} · ${why}</small></span></button>`
 }).join('');
 const samples=projects.map((p,i)=>`<button class="courseItem" data-action="${evidenceAction(p)}"><span><b>${esc(p.title)}</b><small>${s.rows?['Baseline 1','Baseline 2','Check 1','Check 2'][i]:'Eligible'} · ${displayDay(p.day)}</small></span><b>${value(projectMean(p))}</b></button>`).join('');
 const detail=s.rows?`<h3>Two checks against ${value(s.start)} / 5</h3><p>Changes of <b>${signed(s.deltas[0])}</b> and <b>${signed(s.deltas[1])}</b> against the average of the first two projects. Both checks must reach ±0.6 in the same direction with at least two shared one-level changes.</p>
 ${table(['Pillar','Baseline','Check 1','Check 2'],criteria.map((label,i)=>[label,value(s.base[i]),s.rows[2].matches[i].score,s.rows[3].matches[i].score]),'Comparable work by pillar')}`:'';
 modal(person.profile.title+' · Sustained change under the demo rule',`<p>${comparisonLine(s.rows)}</p>${chip(s)}<p>${s.reason}</p>${detail}<h3>Project evidence</h3>
 ${samples||'<p>No eligible projects in this period.</p>'}<p>${s.n} eligible dates from ${person.log.length} recorded versions. Only distinct, comparable, fully reviewed projects qualify. Check 1 is the most recent eligible project after baseline at least seven days before check 2.</p>
 ${skipped?`<details><summary>Why other records were excluded (${others.length})</summary>${skipped}</details>`:''}
 <p>Statistical significance is untested. Review working conditions with the learner before acting.</p>`,button('Compare thresholds','rules')+button('View profile','bio:'+id,'primary'))
}
function projectContext(p){
 if(!p.seed)return '';
 return `<div class="workBrief"><div class="label">Work sample · Synthetic</div><p>${esc(p.raw.split('\n\nAI working notes')[0])}</p></div>`
}
function interventions(){
 const rows=report.people.flatMap(x=>x.courses.map(c=>({person:x,c,...courseCheck(x,c)}))).sort((x,y)=>x.c.day.localeCompare(y.c.day));
 const cell=(p,v)=>p?button(displayDay(p.day,false)+' · '+value(v),evidenceAction(p),'linkBtn'):'No sample';
 return rows.length?`<div class="wide">`+table(['Course','Learner','Focus','Before','Linked follow-up','Change'],rows.map(({person,c,before,after,a,b,change})=>[
 button(c.title,'classInfo:'+person.profile.id+':'+c.id,'linkBtn')+`<small>${displayDay(c.day)}</small>`,person.profile.title,criteria[c.pillar]||'Project mean',before?cell(before,a):'—',after?cell(after,b):'Comparability not established',signed(change)
 ]),'Course context and linked evidence')+'</div>':'<p>No courses in this period.</p>'
}
