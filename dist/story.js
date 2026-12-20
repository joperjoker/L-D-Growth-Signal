'use strict';
let guided=false;
const timeLabel=()=>displayDay(from)+' – '+displayDay(to);
const exampleIntro=()=>`<section class="welcome banner"><canvas id="landscape" aria-hidden="true"></canvas>
<div class="label">Workplace AI · Five learners</div>
<p class="introTitle">A certificate records attendance.<br><em>A growth portfolio shows what someone can do.</em></p>
<p>Follow Jamie from an AI-generated claim to a decision at work.</p>
${button("See Jamie's example",'jamie','primary')}
<div class="journey"><span><b>Growth</b> What changed</span><span><b>Portfolio</b> The work</span><span><b>System</b> What to do next</span></div></section>`;
function workRecord(x,p,label){
 return `<div><div class="label">${label} · ${displayDay(p.day)}</div><blockquote>${esc(p.raw.split('\n\nAI working notes')[0])}</blockquote>${button('Inspect '+label.toLowerCase(),evidenceAction(p),'linkBtn')}</div>`
}
function arcStory(x){
 const base=x.period.find(p=>p.root==='work-7-0'),last=x.period.find(p=>p.root==='work-7-6');
 const note=x.notes.find(n=>n.project==='work-7-0'),aid=x.courses.find(c=>c.id==='lab-7-1');
 const check=x.checks.find(k=>k.project==='work-7-6');
 if(!base||!last)return `<article class="panel section"><h3>Jamie’s intake pilot</h3><p>The comparison needs both 2 November and 14 December 2026. The selected period is missing ${base?'the revision':last?'the baseline':'both samples'}.</p>${button('Show full example','jamie','outline')}</article>`;
 return `<article class="panel arc section" id="case" tabindex="-1">
 <div class="row"><div class="label">Jamie’s assignment · Intake pilot</div><span class="note">Reviewed work · Simulated reviewers</span></div>
 <h2>Should we expand the pilot?</h2><p>Jamie had to advise the planning team whether shorter waiting times justified a wider rollout.</p>
 ${workRecord(x,base,'Baseline')}
 <div class="arcNote"><div class="label">ARC · Assignments, relationships and courses</div>
 ${note?`<p><b>${displayDay(note.day)} · Coaching from ${note.by}</b></p><blockquote>“${note.note}”</blockquote><p>Jamie added a calculation and a warning about lower demand to the next intake recommendation.</p>`:'<p>Coaching note outside this period.</p>'}
 ${aid?`<p>${displayDay(aid.day)} · ${button(aid.title,'detail:'+aid.id,'linkBtn')} supplied the reconciliation sheet Jamie used to check the figures.</p>`:'<p>Course outside this period.</p>'}
 <small>70-20-10 guides the design. Assignments give practice, colleagues improve it and courses support it. Feedback and attendance earn no points. This example cannot establish cause.</small></div>
 <div class="label">Revision · ${displayDay(last.day)}</div>
 <blockquote>“${esc(last.matches[2].quote)}”</blockquote>
 <p>Jamie recommended keeping the pilot in one team. Output verification moved from <b>${base.matches[2].score} to ${last.matches[2].score} / 5</b>.</p>
 ${check?`<p><b>${displayDay(check.day)} · Workplace check</b><br>${check.note} <small>${check.source} · ${check.by}, simulated</small></p>`:'<p>No workplace check for this project in the period.</p>'}
 <a href="#portfolio" class="primary">See the work in Portfolio</a></article>`
}
const countText=(n,label)=>n+' '+label+(n===1?'':'s');
function activityItems(t){
 const items=[
  [t.courses,'course'],
  [t.notes,'coaching note'],
  [t.activity,'distinct project',' logged'],
  [t.checks,'independent workplace check']
 ];
 return items.map(([n,label,suffix=''])=>
  `<li><strong>${n}</strong> ${label}${n===1?'':'s'}${suffix}</li>`
 ).join('');
}
function periodSummary(){
 const t=report.totals,n=report.people.length;
 const current=systemMode?'Academy score':'Reviewed score';
 return `<section class="panel rollup"><div class="row"><div class="label">Reviewed capability · ${timeLabel()}</div>${button('How scoring works','method','linkBtn')}</div>
 <div class="numbers">
 <div>${current}<strong>${value(report.score,systemMode?2:1)} <small>/ 5</small></strong><small>${systemMode?report.covered.length+' of '+n+' learners · All pillars':report.skills.filter(s=>s.count).length+' of 5 pillars reviewed'}</small></div>
 <div>${systemMode?'Matched growth':'First to last'}<strong>${signed(report.improvement,systemMode?2:1)} <small>points</small></strong><small>${systemMode?report.paired.length+' of '+n+' learners · Two complete dates':report.paired.length?displayDay(report.events[0].day,false)+' – '+displayDay(report.events.at(-1).day,false):'Needs two complete dates'}</small></div>
 <div>Reviewed assessments<strong>${report.events.length}</strong><small>${systemMode?report.active+' of '+n+' with reviewed work':countText(report.days.length,'review date')}</small></div></div>
 <div class="activitySummary">
 <ul aria-label="Activity and workplace evidence">
 ${activityItems(t)}
 </ul>
 ${button('Inspect records','receipts','linkBtn')}
 </div>
 <p class="note">Only reviewed evidence affects scores. A dash means missing evidence. Workplace checks use a separate dated record.</p></section>`
}
function receipts(){
 const content=report.people.map(x=>`<h3>${x.profile.title}</h3><p>${countText(x.courses.length,'course')} · ${countText(x.notes.length,'coaching note')} · ${countText(x.activity.length,'project')} · ${countText(x.period.length,'review')}</p>
 ${x.checks.map(k=>`<p><b>${displayDay(k.day)} · ${k.source}</b><br>${k.note} <small>${k.by} · Simulated</small></p>`).join('')||'<p>No independent workplace check in this period.</p>'}
 <details><summary>Activity and review dates</summary>${x.courses.map(c=>`<p>${displayDay(c.day)} · Course · ${esc(c.title)}</p>`).join('')}${x.notes.map(k=>`<p>${displayDay(k.day)} · Coaching · ${esc(k.note)}</p>`).join('')}${x.log.map(p=>`<p>${displayDay(p.day)} · ${displayStatus(p)} · ${esc(p.title)} · ${value(reviewed(p)?projectMean(p):null)}</p>`).join('')}</details>`).join('');
 modal('Evidence in this period',`<p>${timeLabel()} · All reviewer identities are simulated. A missing check does not mean the work went unused.</p>${content}`,button('Download CSV','csv','outline')+button('Close','close','primary'))
}
function callToAction(){
 const step=nextStep(report);
 const focus=step.i;
 return `<article class="panel decision"><div class="label">Academy recommendation · ${timeLabel()}</div><h2>${step.title}</h2>
 <div class="pair"><div><h3>Why this matters</h3><p>${step.why}</p>
 <div class="peopleLinks">${step.below?.map(x=>button(x.profile.title+' · '+value(x.scores[focus]),'history:'+x.profile.id+':'+focus,'linkBtn')).join('')||''}</div></div>
 <div class="followup"><h3>Next check</h3><p>${step.check}</p></div></div>
 ${focus===2&&report.people[0].period.some(p=>p.root==='work-7-6')?'<p class="note">Use Jamie’s intake brief as a worked example. Ask reviewers to trace the change from 30% to 20% before discussing the decision.</p>':''}</article>`
}
function guidedStart(){
 state.active=7;range='all';dimension=-1;guided=true;save();render();
 const target=$('case');if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}
}
function printSheet(x,pair){
 const checks=x.checks.filter(k=>pair.some(p=>p.root===k.project));
 return `<article id="sheet" class="panel sheet"><div class="label">Growth Signal · Synthetic demo · Reviewed pair</div>
 <h2>${x.profile.title} · ${profileBio(x.profile).role}</h2><p>${profileBio(x.profile).series} · ${timeLabel()}</p>
 <div class="pair samples">${pair.map((p,i)=>`<article><div class="label">${i?'Later work':'Earlier work'} · ${displayDay(p.day)}</div><h3>${p.seed?esc(p.title):'Private work sample'}</h3><p>Reviewed · ${value(projectMean(p))} / 5</p>
 ${p.seed?`<blockquote>${esc(p.raw.split('\n\nAI working notes')[0])}</blockquote><b>Output verification</b><p>“${esc(p.matches[2].quote)}”</p>`:'<p>Local text and identifying details withheld.</p>'}</article>`).join('')}</div>
 <div class="wide">${printTable(pair)}</div>
 <h3>Independent workplace evidence</h3>${checks.map(k=>`<p>${displayDay(k.day)} · ${k.source}<br>${k.note} <small>${k.by}</small></p>`).join('')||'<p>No independent check for this pair in the selected period.</p>'}
 <p class="note">All reviewers and workplace observers are simulated. Scores describe these samples. They cannot establish a course effect.</p></article>`
}
function printTable(pair){
 return `<table class="evidenceGrid"><thead><tr><th>AI pillar</th><th>Earlier</th><th>Later</th></tr></thead><tbody>${criteria.map((label,i)=>`<tr><th scope="row">${label}</th><td>${pair[0].matches[i].score}</td><td>${pair[1].matches[i].score}</td></tr>`).join('')}</tbody></table>`
}
function portfolio(){
 const x=report.people[0],pair=eligiblePair(x);
 $('heading').innerHTML=headline('Portfolio',button('Switch learner','profiles')+button('Log work evidence','quick'));
 $('page').innerHTML=calendar()+
 (pair.length?`<section class="preview"><div class="row"><div><h2>Print preview</h2><p class="note">Only this reviewed pair prints. Local text, notes and files stay private.</p></div>${button('Print or save PDF','print','outline','print')}</div>${printSheet(x,pair)}
 <div class="actions">${pair.map((p,i)=>button(i?'Inspect later evidence':'Inspect earlier evidence',evidenceAction(p),'linkBtn')).join('')}</div></section>`:
 `<article class="panel section"><h2>No comparable pair in this period</h2><p>Two distinct, fully reviewed, comparable projects on separate dates are required. Unreviewed work stays in the log.</p>${range!=='all'?button('Show all dates','range:all'):''}</article>`)+`<div class="nextView"><a class="linkBtn" href="#learner">Back to Growth</a><a class="primary" href="#system">See what to do next in System</a></div>`+periodSummary()+signalCard(x)+logPanel(false);
}
function method(){
 modal('How scoring works',`<p>${timeLabel()} · Singapore calendar days, inclusive. Presets end on 20 Dec 2026 or the most recent academy record, whichever is later. Choose Custom to set your own dates.</p>
 <h3>Reviewed capability</h3><p>Each pillar uses its latest exact, supported review in the period. A new partial review changes only the pillars it covers. A learner mean requires all five. The academy score weights each complete learner once.</p>
 <h3>Matched growth</h3><p>Subtract the first reviewed daily profile from the last for each learner with two distinct dates and complete profiles at both ends. Average those changes. The chart can include a different number of contributors on different days.</p>
 <h3>Activity and workplace use</h3><p>Courses, coaching, self-assessments and pending submissions earn no points. Count each project once in the period, including work awaiting review. Each review is a separate dated assessment. Workplace checks count dated third-party records separately from ratings and self-reports. All reviewers are simulated.</p>
 <p>The portfolio uses two comparable reviews. The sustained change rule needs four. Neither establishes cause or statistical significance.</p>`,button('Sustained change rule','rules')+button('View AI rubric','rubric','primary'))
}

function quickLog(linked){
 const key='quick:'+course.id;
 const existing=state.drafts[key];
 const unused=workExamples.find(s=>!isDuplicate(projects,s.raw));
 const data={...(existing||{...unused,day:dateKey()})};if(linked)data.courseId=linked;
 modal('Log work evidence',`<p>${course.title} · ${existing?'Draft restored.':unused?'Synthetic example.':'New entry.'} Use anonymised work only.</p>
 ${field('quickTitle','Project title',data.title||'')}
 ${field('quickRaw','Work sample',data.raw||'',3,12000)}
 <div class="excerptBox">${field('quickQuote','Exact excerpt from the work sample',data.quote||'',3,2000)}
 ${button('Use full sample as excerpt','reuse','linkBtn')}</div>
 <p id="quickHint" class="note" role="status"></p>
 <details ${data.courseId?'open':''}><summary>Optional context and ratings</summary>
 <label class="field">Date<input type="date" id="quickDate" value="${data.day}" min="2000-01-01" max="${dateKey()}"></label>
 <label class="field">Course<select id="quickCourse"><option value="">No link</option>${course.courses.filter(c=>!c.archived).map(c=>`<option value="${c.id}" ${data.courseId===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
 ${field('quickCoach','Coaching note (no points)',data.coaching||'',2,1000)}
 <div id="suggestions"></div>${button('View AI rubric','rubric','linkBtn')}
 </details>
 <p class="note">Save locally, then submit for a simulated review. Only reviewed work affects scores.</p>
 ${button(state.drafts[course.id+':work']?'Resume full assessment draft':'Use full assessment or upload a file','advanced','linkBtn')}`,button('Discard draft','discardQuick','linkBtn')+button('Save self-assessment','quickSave','primary'));
 const update=()=>{
  const raw=val('quickRaw'),quote=val('quickQuote'),rows=quickRatings(raw,quote);
  const count=rows.filter(m=>m.score).length;
  $('quickHint').textContent=count?count+' of 5 pillars suggested by local wording rules. '+(count<5?'Unsupported pillars stay blank.':'Check the suggested ratings below.'):evidenceProblem(raw,quote);
  const reuse=editor.querySelector('[data-action="reuse"]');
  reuse.disabled=!raw||raw.length>2000||raw===quote;
  reuse.textContent=raw.length>2000?'Select up to 2,000 characters for the excerpt':'Use full sample as excerpt';
  $('suggestions').innerHTML=criteria.map((n,i)=>`<p>${n} · <b>${value(rows[i].score)}</b></p>`).join('')
 };
 update();
 editor.oninput=()=>{update();state.drafts[key]=quickData();save()}
}
function quickData(){
 return {title:val('quickTitle'),raw:val('quickRaw'),quote:val('quickQuote'),day:val('quickDate'),courseId:val('quickCourse'),coaching:val('quickCoach')}
}
function quickSave(){
 const data=quickData(),{raw,title,day,quote,courseId}=data;
 if(!title)return error('Enter a project title.','quickTitle');
 if(!raw)return error('Add the work sample first.','quickRaw');
 if(isDuplicate(projects,raw))return error('Already logged. Use a different work sample.','quickRaw');
 const matches=quickRatings(raw,quote);
 if(!matches.some(m=>m.score))return error(evidenceProblem(raw,quote),'quickQuote');
 if(!day||!$('quickDate').checkValidity()||course.courses.find(c=>c.id===courseId)?.day>day){
  $('quickDate').closest('details').open=true;return error('Choose a valid date on or after the linked course.','quickDate')
 }
 const p={...data,coachingDay:day,id:uid(),day,date:displayDay(day),logged:new Date().toISOString(),status:'Self-assessed',method:'Local rules',matches,initial:structuredClone(matches),applied:null,history:[]};
 projects.push(p);projects.sort(chron);delete state.drafts['quick:'+course.id];save();render();
 showProject(p.id,false,true)
}
