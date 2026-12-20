'use strict';
const ruleCopy=`<p><b>Practical significance</b> is a coaching judgement. Statistical significance is untested. These fictional projects cannot establish a course effect.</p>
<h3>Compare like work</h3><p>Use the latest version of each project within the period. Include only complete reviews of comparable work. If several qualify on one day, keep the last one. Each project counts once.</p>
<h3>Check that change lasts</h3><p>Average the first two eligible projects. Use the newest project as check 2. For check 1 take the most recent project after the baseline and at least seven days before check 2. Compare both separately with the baseline. With fewer than four dates or too little time, evidence is insufficient.</p>
<p>For a significant gain, both checks must rise by at least 0.6 out of 5 and the same two or more pillars must each rise by a full level on both checks. A significant decline uses the reverse rule. A final score equal to baseline means no net change. Other results fall below the threshold.</p>
<h3>Why 0.6?</h3><p>Across five equally weighted pillars, three one-level steps change the mean by 0.6. Requiring breadth limits the influence of a single skill. Averaging rubric levels assumes equal spacing for illustration.</p>
<p>First-to-last growth uses daily profile scores, including provisional ratings. This check uses four reviewed samples. Reaching level 4 on every pillar is a separate proficiency target.</p>
<h3>Before a real rollout</h3><p>Agree a minimum useful change with role owners. Ask assessors to score shared samples independently, reconcile disagreements against benchmark examples and test the rule on unseen tasks. Check again when working conditions change.</p>`;
const evidenceAction=p=>'profileRecord:'+p.owner+':'+Date.parse(p.logged)+':'+p.root;
const chip=s=>`<span class="signalTag ${s.key}">${signalLabels[s.key]}</span>`;
function ruleInfo(){
 modal('How we judge change',ruleCopy+`<h3>Threshold sensitivity</h3><p>Same people and dates, varying only the size threshold. The dashboard uses 0.6.</p>`+
 table(['Minimum shift','Gains','Declines','Below or flat','Insufficient'],[4,6,8].map(k=>{
  const all=report.people.map(x=>practical(x,k).key);
  const n=(...keys)=>all.filter(key=>keys.includes(key)).length;
  return [value(k/10)+(k===6?' · demo':''),n('gain'),n('loss'),n('flat','small'),n('short')]
 }),'Sensitivity of practical judgements')+`<p>See References for the research behind the design. The numerical rule is an illustrative academy choice.</p>`,button('Close','close','primary'))
}
function signalCard(x){
 const s=practical(x);
 return `<article class="panel section practical"><div class="row"><div class="label">Practical significance · ${s.n} eligible dates</div>${button('How we judge change','rules','linkBtn')}</div>
 <div class="changeLine">${chip(s)}${s.rows?`<strong>${value(s.start)} baseline</strong><span>Follow-ups &nbsp; ${value(projectMean(s.rows[2]))} &amp; ${value(projectMean(s.rows[3]))}</span>`:''}</div>
 <p>${s.reason}</p><p class="note">Only comparable reviews count here. Profile scores also include provisional work. Statistical significance is untested.</p>${button('Inspect comparison','signal:'+x.profile.id,'linkBtn')}</article>`
}
function signalTeam(){
 const results=report.people.map(x=>practical(x));
 const count=(...keys)=>results.filter(s=>keys.includes(s.key)).length;
 return `<article class="panel section practical"><div class="row"><h3>Practical significance</h3>${button('How we judge change','rules','linkBtn')}</div>
 <p class="muted">The baseline averages two comparable projects. Both later checks require a complete review. Select a row to see the work and any exclusions.</p>
 <div class="signalStats">${[[count('gain'),'Significant gain'],[count('flat','small'),'Below threshold or flat'],[count('loss'),'Significant decline'],[count('short'),'Insufficient evidence']].map(([n,t])=>`<div><strong>${n}</strong>${t}</div>`).join('')}</div>
 <div class="checkLine checkHead" aria-hidden="true"><span>Learner</span><span>Baseline</span><span>Check 1</span><span>Check 2</span><span>Result</span></div>
 ${report.people.map((x,i)=>{
  const s=results[i],vals=s.rows?[s.start,...s.rows.slice(2).map(projectMean)]:[null,null,null];
  return `<button class="checkLine" data-action="signal:${x.profile.id}"><b>${x.profile.title}</b>${vals.map((n,j)=>`<span><small>${['Baseline','Check 1','Check 2'][j]}</small>${value(n)}</span>`).join('')}${chip(s)}</button>`
 }).join('')}
 <p class="note">Both checks must change by at least 0.6 in the same direction, including a full level on at least two common pillars. Statistical significance is untested.</p></article>`
}
function inspectSignal(id){
 const person=report.people.find(x=>x.profile.id===id),s=practical(person);
 const projects=s.rows||s.pool;
 const others=person.period.filter(p=>!projects.includes(p));
 const skipped=others.map(p=>{
  const why=person.period.findLast(v=>v.root===p.root)!==p?'Earlier version':projectMean(p)==null?'Incomplete rubric':!['Validated','Reviewed'].includes(p.status)?'Awaiting review':!p.comparable?'Comparability unconfirmed':!s.pool.includes(p)?'Same date, later project used':p.day>projects[2]?.day?'Too close to latest check':'Between comparison dates';
  return `<button class="courseItem" data-action="${evidenceAction(p)}"><span>${esc(p.title)}<small>${displayDay(p.day)} · ${why}</small></span></button>`
 }).join('');
 const samples=projects.map((p,i)=>`<button class="courseItem" data-action="${evidenceAction(p)}"><span><b>${esc(p.title)}</b><small>${s.rows?['Baseline 1','Baseline 2','Check 1','Check 2'][i]:'Eligible'} · ${displayDay(p.day)}</small></span><b>${value(projectMean(p))}</b></button>`).join('');
 const detail=s.rows?`<h3>Two checks against ${value(s.start)} / 5</h3><p>Changes of <b>${signed(s.deltas[0])}</b> and <b>${signed(s.deltas[1])}</b> against the average of the first two projects. Both checks must reach ±0.6 in the same direction with at least two shared one-level changes.</p>
 ${table(['Pillar','Baseline','Check 1','Check 2'],criteria.map((label,i)=>[label,value(s.base[i]),s.rows[2].matches[i].score,s.rows[3].matches[i].score]),'Comparable work by pillar')}`:'';
 modal(person.profile.title+' · Practical significance',`<p>${profileBio(person.profile).series}</p>${chip(s)}<p>${s.reason}</p>${detail}<h3>Project evidence</h3>
 ${samples||'<p>No eligible projects in this period.</p>'}<p>${s.n} eligible dates from ${person.period.length} assessments. Only distinct, comparable, fully reviewed projects qualify. Check 1 is the most recent eligible project after baseline at least seven days before check 2.</p>
 ${skipped?`<details><summary>Why other records were excluded (${others.length})</summary>${skipped}</details>`:''}
 <p>Statistical significance is untested. Review working conditions with the learner before acting.</p>`,button('How we judge change','rules')+button('View profile','bio:'+id,'primary'))
}
function projectContext(p){
 if(!p.seed)return '';
 return `<div class="workBrief"><div class="label">Work sample · Synthetic</div><p>${esc(p.raw.split('\n\nAI working notes')[0])}</p></div>`
}
function interventions(){
 const rows=report.people.flatMap(x=>x.profile.courses.filter(c=>!c.archived&&c.day&&c.day>=from&&c.day<=to).map(c=>({person:x,c,...courseCheck(x,c)}))).sort((x,y)=>x.c.day.localeCompare(y.c.day));
 const cell=(p,v)=>p?button(displayDay(p.day,false)+' · '+value(v),evidenceAction(p),'linkBtn'):'No sample';
 return rows.length?`<div class="wide">`+table(['Course','Learner','Focus','Before','Linked follow-up','Change'],rows.map(({person,c,before,after,a,b,change})=>[
 button(c.title,'classInfo:'+person.profile.id+':'+c.id,'linkBtn')+`<small>${displayDay(c.day)}</small>`,person.profile.title,criteria[c.pillar]||'Project mean',cell(before,a),cell(after,b),signed(change)
 ]),'Course context and linked evidence')+'</div>':'<p>No courses in this period.</p>'
}
