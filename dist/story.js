'use strict';
let showIntro=true;
const timeLabel=()=>displayDay(from)+' – '+displayDay(to);
const exampleIntro=()=>`<section class="welcome banner"><canvas id="landscape" aria-hidden="true"></canvas>
<div class="label">Workplace AI · Five learners</div>
<p class="introTitle">A certificate records attendance.<br><em>A growth portfolio shows what someone can do.</em></p>
<div class="introActions">${button("See Jamie's example",'jamie','primary')}${button('Hide introduction','dismissIntro','linkBtn')}</div></section>`;
// A read-only walkthrough. Keep the real dashboard mounted, including scroll and filters.
function arcStory(x){
 const [first,last]=x.pair,note=x.notes[0],aid=x.courses.find(c=>c.id==='lab-7-1'),check=x.checks[0];
 const annotation=(label,text)=>`<p class="designNote"><b>${label}</b> ${text}</p>`;
 const stage=(event,title,line,source,lesson)=>`<details class="caseStep">
 <summary><time datetime="${event.day}">${displayDay(event.day,false)}</time><span><b>${title}</b><span>${line}</span></span></summary>
 <div class="caseSource">${source}</div></details>${lesson}`;
 const sample=p=>`<p>${esc(p.raw.split('\n\nAI working notes')[0])}</p><p><b>Output verification · Reviewed level ${p.matches[2].score}</b><br>“${esc(p.matches[2].quote)}”</p>`;
 return `<div class="caseIntro"><div class="row"><strong>Should the intake pilot expand?</strong>
 <label class="check"><input type="checkbox" id="designToggle">Learning design</label></div>
 <p class="note">ARC · Assignment, relationships and course support. Open a step for evidence.</p></div>
 <div class="caseSteps">
 <p class="designNote"><b>Assessment for Learning · Dylan Wiliam</b><br>These notes explain the learning design. Only reviewed work earns a score.</p>
 <details class="caseTarget"><summary>What good looks like · AI rubric</summary>
 <p>Advise the planning team whether to expand. For level 4, demonstrate these five behaviours.</p>
 ${criteria.map((label,i)=>`<p><b>${label}</b> · ${rubric[i][3]}.</p>`).join('')}</details>
 ${annotation('Share the goal and success criteria.','Before the first brief, Jamie knows that a level 4 response checks the source and resolves the discrepancy.')}
 ${stage(first,'First brief','Jamie proposed expanding on an unchecked 30% estimate.',sample(first),annotation('Design a task that elicits evidence.','The team needs a real recommendation. The brief reveals exactly where Jamie stopped checking.'))}
 ${stage(note,'Supervisor question','What were the two waiting times, and did demand change?',`<p><b>${note.by} · Simulated</b></p><p>“${note.note}”</p>`,annotation('Give feedback that moves learning forward.','The 24 Nov note gives Jamie a next move for the revision. Recalculate the percentage and check whether volume fell.'))}
 ${stage(aid,'Reconciliation aid','Jamie used the course sheet to check the intake log.',`<p><b>${aid.title}</b> · ${aid.materials}</p><p>${aid.outline}</p><p>Original mean 10 days · New mean 8 days · Reduction (10 − 8) ÷ 10 = 20%. Attendance earns no points.</p>`,annotation('Use peers as learning resources.','Example peer exchange during the review exercise · “I got 20% using ten days as my starting point. Which figure did you divide by?” Jamie can test the reasoning before revising.'))}
 ${stage(last,'Revised brief','Jamie corrected the reduction to 20% and flagged lower volume.',sample(last)+`<p>${esc(last.validator)} · Simulated review<br>“${esc(last.feedback)}”</p>`,annotation('Elicit evidence again.','The repeat brief makes the changed reasoning visible. A peer can now question whether the comparison weeks had similar demand.'))}
 ${stage(check,'Later decision','The team used the 20% figure and limited the pilot to one team.',`<p><b>${check.source}</b> · ${check.by} · Simulated</p><p>${check.note}</p>`,annotation('Help learners own their next step.','Jamie uses the self-assessment and reviewed trajectory below to choose the next independent check. Self-assessment earns no points.'))}
 <details class="caseTarget"><summary>Jamie’s trajectory · Verification ${first.matches[2].score} to ${last.matches[2].score} / 5</summary>
 <p>${comparisonLine(x.pair)}.</p>
 ${table(['Review date','Verification / 5'],x.period.map(p=>[displayDay(p.day),p.matches[2].score]),'Jamie’s reviewed verification levels')}
 <p><b>Self-assessment example · Unscored</b><br>“I corrected the percentage. Next time I’ll check demand before recommending expansion.”</p></details>
 </div>`
}
function guidedStart(){
 const example=summary(academy.map(makeProfile),'2026-11-02','2026-12-20'),jamie=example.people[0];
 const controls=(back,next)=>`<div class="actions caseActions">${back?button(back[0],'case:'+back[1],'outline'):''}${button(next[0],next[1],'primary')}</div>`;
 modal('Jamie’s example',`<p class="note">Synthetic demo · 2 Nov – 20 Dec 2026 · Filters unchanged</p>
 <div id="walkthrough">
 <section>${arcStory(jamie)}${controls(null,['See the work in Portfolio','case:1'])}</section>
 <section hidden>${printSheet(jamie,jamie.pair,'2 Nov – 20 Dec 2026','casePair')}
 ${controls(['Back to Growth',0],['See the next step in System','case:2'])}</section>
 <section hidden><p>Across the five original learners, what should the academy do next?</p>
 ${callToAction(example,true)}
 ${controls(['Back to Portfolio',1],['Exit example','close'])}</section>
 </div>`);
 $('designToggle').onchange=()=>{$('walkthrough').classList.toggle('annotated',$('designToggle').checked)};
 editor.addEventListener('close',()=>{$('walkthrough')?.remove()},{once:true})
}
function caseStep(index){
 const screens=$('walkthrough').children;
 for(let i=0;i<screens.length;i++)screens[i].hidden=i!==index;
 $('modalHeading').textContent=['Jamie’s example','Jamie’s Portfolio','System · Next check'][index];
 editor.scrollTop=0;$('modalHeading').focus({preventScroll:true})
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
 return `<section class="panel rollup"><div class="row"><div class="label">Reviewed capability · ${timeLabel()}</div><a class="linkBtn" href="#framework/scoring">How scoring works</a></div>
 <div class="numbers">
 <div>${current}<strong>${value(report.score,systemMode?2:1)} <small>/ 5</small></strong><small>${systemMode?report.covered.length+' of '+n+' learners · All pillars':report.skills.filter(s=>s.count).length+' of 5 pillars reviewed'}</small></div>
 <div>Matched growth<strong>${signed(report.improvement,systemMode?2:1)} <small>points</small></strong><small>${systemMode?report.paired.length+' of '+n+' learners · Matched reviews':report.paired.length?report.paired[0].pair.map(p=>displayDay(p.day,false)).join(' – '):'Comparability not established'}</small></div>
 <div>Reviewed assessments<strong>${report.events.length}</strong><small>${systemMode?report.active+' of '+n+' with reviewed work':countText(report.days.length,'review date')}</small></div></div>
 <div class="activitySummary">
 <ul aria-label="Activity and workplace evidence">
 ${activityItems(t)}
 </ul>
 ${button('Inspect records','receipts','linkBtn')}
 </div>
 ${report.covered.length<n||report.paired.length<n?'<p class="note">A dash means there is not enough reviewed evidence.</p>':''}</section>`
}
function receipts(){
 const content=report.people.map(x=>`<h3>${x.profile.title}</h3><p>${countText(x.courses.length,'course')} · ${countText(x.notes.length,'coaching note')} · ${countText(x.activity.length,'project')} · ${countText(x.period.length,'review')}</p>
 ${x.checks.map(k=>`<p><b>${displayDay(k.day)} · Workplace use or decision</b><br>${k.source}<br>${k.note} <small>${k.by} · Simulated</small></p>`).join('')||'<p>No independent workplace check in this period.</p>'}
 <details><summary>Activity and review dates</summary>${x.courses.map(c=>`<p>${displayDay(c.day)} · Course · ${esc(c.title)}</p>`).join('')}${x.notes.map(k=>`<p>${displayDay(k.day)} · Coaching · ${esc(k.note)}</p>`).join('')}${x.log.map(p=>`<p>${displayDay(p.day)} · ${displayStatus(p)} · ${esc(p.title)} · ${value(reviewed(p)?projectMean(p):null)}</p>`).join('')}</details>`).join('');
 modal('Evidence in this period',`<p>${timeLabel()} · All reviewer identities are simulated. Dated workplace checks show use or a decision, not business impact. A missing check leaves use unknown.</p>${content}`,csvLink('outline')+button('Close','close','primary'))
}
// Illustrative decisions live only in this disclosure. No profile, project or review is created.
const intakeDraft={rows:[48,37,15],total:90};
const intakeSheet={rows:[48,37,15],total:100};
const intakeSources={
 original:intakeSheet,
 missing:null,
 conflict:{...intakeSheet,otherTotal:98}
};
function receiptEvidence(sheet,stage=0){
 const valid=Array.isArray(sheet?.rows)&&sheet.rows.length===3&&
  intakeDraft.rows.every((n,i)=>n===sheet.rows[i])&&sheet.total===sheet.rows.reduce((a,b)=>a+b,0)&&
  (sheet.otherTotal===undefined||sheet.otherTotal===sheet.total);
 if(!valid)return `<p><b>Unable to verify</b> · ${sheet===intakeSources.conflict?'Two sheets marked final show 100 and 98. ':''}${sheet?'Ask the intake owner to reconcile the figures and confirm the approved sheet.':'Request the original 11 Dec sheet with all three channel counts and its total.'}</p>
 <p>The draft and its summary both say 90. Neither can replace the source. Hold the brief and leave the next check pending.</p>`;
 const [web,email,phone]=sheet.rows;
 return `<p><b>11 Dec · Original intake sheet</b> · Web ${web} · Email ${email} · Phone ${phone}</p>
 <div class="receiptCompare">
  <div><b>AI draft</b><strong>${intakeDraft.total} requests</strong>5 places spare</div>
  <div><b>Jamie’s correction</b><strong>${sheet.total} requests</strong>5 more places needed</div>
 </div>
 <p>The AI quoted each row correctly but miscalculated the total. A second summary repeated 90 from the same draft, adding no independent evidence.</p>
 <p><b>Jamie’s check</b> “I checked the original sheet. ${sheet.rows.join(' + ')} = ${sheet.total}. The draft missed ${sheet.total-intakeDraft.total} requests. We have only 95 places.”</p>
 ${stage===0?'<p><b>Awaiting supervisor review</b> · Hold the brief. The follow-up is pending.</p>':
 `<p><b>Supervisor review · 11 Dec</b> Alex Lee recalculated 100 from the sheet. The planning lead approved five extra places to cover the shortfall.</p>
 ${stage===1?'<p><b>Next check · Pending</b> Alex asked Jamie to check a fresh intake brief on 18 Dec using the same rubric and assistance.</p>':
 '<p><b>Next check · Checked on 18 Dec</b> On a fresh brief under the same conditions, Jamie requested two extra places. Alex checked the new sheet and confirmed 51 + 32 + 14 = 97.</p>'}`}`
}
function decisionReceipt(){
 return `<details class="decisionReceipt" id="decisionReceipt">
 <summary>Decision receipt <span>Jamie’s intake brief · Simulated</span></summary>
 <div class="receiptBody">
 <p class="note">Simulated record and roles · No staff audit trail. This example stays outside scores and exports.</p>
 <div class="receiptSetup">
 <div><b>Output verification</b><small>${comparisonRubric} · Standard difficulty · AI-assisted draft, independent verification</small></div>
 <label>Source evidence<select id="receiptSource"><option value="original">Original sheet</option><option value="missing">Missing sheet</option><option value="conflict">Conflicting sheets</option></select></label>
 </div>
 <div id="receiptEvidence" aria-live="polite" aria-atomic="true">${receiptEvidence(intakeSheet)}</div>
 <p class="note">Reviewer · Alex Lee, team supervisor &nbsp; / &nbsp; Decision owner · Planning lead</p>
 <button class="outline" id="receiptNext" type="button">Show supervisor review</button>
 </div></details>`
}
function bindReceipt(){
 const source=$('receiptSource'),next=$('receiptNext');
 if(!source)return;
 let stage=0;
 function show(step){
  stage=step;
  $('receiptEvidence').innerHTML=receiptEvidence(intakeSources[source.value],stage);
  next.hidden=source.value!=='original';
  next.textContent=['Show supervisor review','Show the follow-up check','Replay the example'][stage]
 }
 source.onchange=()=>show(0);
 next.onclick=()=>{
  show((stage+1)%3);
  next.scrollIntoView({block:'nearest'})
 }
}
function callToAction(data=report,example=false){
 const step=nextStep(data);
 const links=(step.below||[]).map(x=>example?`<span>${x.profile.title} · ${value(x.scores[step.i])}</span>`:button(x.profile.title+' · '+value(x.scores[step.i]),'history:'+x.profile.id+':'+step.i,'linkBtn')).join('');
 return `<article class="panel decision"><div class="row decisionTitle"><h2>${step.title}</h2>${example?'':'<a class="linkBtn" href="#framework/decisions">How we prioritise</a>'}</div>
 <div class="pair"><div><h3>Evidence</h3><p>${step.why}</p>
 ${links?`<div class="peopleLinks">${links}</div>`:''}</div>
 <div class="followup"><h3>Next check · Team supervisor</h3><p>${step.check}</p>
 <p class="note"><b>If work is missing,</b> agree a practice task and a review date. <b>Below level 4?</b> Model the missed step, then review a fresh attempt.</p></div></div>
 ${example?'':decisionReceipt()}</article>`
}
function printSheet(x,pair,period=timeLabel(),id='sheet'){
 if(pair.length!==2||pair[0].owner!==x.profile.id||!sameTask(...pair))return '';
 // Print only canonical, authored passages. Never pull text from a browser record.
 const original=makeProfile(profileBio(x.profile));
 const printable=pair.map(p=>{
  const source=original.projects.find(s=>s.id===p.root&&s.day===p.day);
  return p.seed===true&&source&&source.raw===p.raw&&source.matches.every((m,i)=>m.quote===p.matches[i].quote&&m.score===p.matches[i].score)?source:null
 });
 const checks=x.checks.filter(k=>pair.some(p=>p.root===k.project));
 return `<article id="${id}" class="panel sheet"><div class="label">Growth Signal · Synthetic demo · Reviewed pair</div>
 <h2>${original.title} · ${profileBio(x.profile).role}</h2><p>${period}</p><p class="note">Comparable · ${comparisonLine(pair)}</p>
 <div class="pair samples">${pair.map((p,i)=>`<article><div class="label">${i?'Later work':'Earlier work'} · ${displayDay(p.day)}</div><h3>${printable[i]?esc(printable[i].title):'Private work sample'}</h3><p>Reviewed · ${value(projectMean(p))} / 5</p>
 ${printable[i]?`<blockquote>${esc(printable[i].raw.split('\n\nAI working notes')[0])}</blockquote><b>Output verification</b><p>“${esc(printable[i].matches[2].quote)}”</p>`:'<p>Local text and identifying details withheld.</p>'}</article>`).join('')}</div>
 <div class="wide">${printTable(pair)}</div>
 <h3>Workplace use or decision</h3>${checks.map(k=>`<p>${displayDay(k.day)} · ${k.source}<br>${k.note} <small>${k.by}</small></p>`).join('')||'<p>No independent check for this pair in the selected period.</p>'}
 <p class="note">These checks document use, not business impact. All reviewers and workplace observers are simulated. Scores describe these samples. They cannot establish a course effect.</p></article>`
}
function printTable(pair){
 return `<table class="evidenceGrid"><thead><tr><th>AI pillar</th><th>Earlier</th><th>Later</th></tr></thead><tbody>${criteria.map((label,i)=>`<tr><th scope="row">${label}</th><td>${pair[0].matches[i].score}</td><td>${pair[1].matches[i].score}</td></tr>`).join('')}</tbody></table>`
}
function portfolio(){
 const x=report.people[0],pair=x.pair;
 $('heading').innerHTML=headline('Portfolio',button('Switch learner','profiles')+button('Log work evidence','quick'));
 $('page').innerHTML=calendar()+
 (pair.length?`<section class="preview"><div class="row"><div><h2>Print preview</h2><p class="note">Only this reviewed pair prints. Local text, notes and files stay private.</p></div>${button('Print or save PDF','print','outline','print')}</div>${printSheet(x,pair)}
 <div class="actions">${pair.map((p,i)=>button(i?'Inspect later evidence':'Inspect earlier evidence',evidenceAction(p),'linkBtn')).join('')}</div></section>`:
 `<article class="panel section"><h2>Comparability not established</h2><p>Use two complete, reviewed projects on different dates with the same task family, rubric, difficulty and assistance. Unmatched work stays in the log.</p>${range!=='all'?button('Show all dates','range:all'):''}</article>`)+`<div class="nextView"><a class="linkBtn" href="#learner">Back to Growth</a><a class="primary" href="#system">See what to do next in System</a></div>` +`<details class="panel breakdown" id="portfolioActivity"><summary>Scores and activity for this period</summary>${periodSummary()}${signalCard(x)}</details>`+logPanel(false);
}
let logKey,logMode,linkedCourse;
function chooseLog(linked=''){
 linkedCourse=linked;
 const available=workExamples.some(s=>!isDuplicate(projects,s.raw));
 const drafts=Object.keys(state.drafts).filter(k=>['own','demo','quick'].includes(k.split(':')[0])&&k.split(':')[1]===String(course.id));
 modal('Log work evidence',`<p>${course.title} · Only reviewed work affects scores.</p>
 <div class="logChoice">
 ${available?button('Try the synthetic example','beginLog:demo','primary'):'<p>All example samples have already been logged.</p>'}
 ${button('Log my own','beginLog:own','outline')}</div>
 <p class="note">Use anonymised text. Drafts and work stay in this browser.</p>
 ${drafts.map(k=>button('Resume '+({own:'personal',demo:'synthetic',quick:'earlier'})[k.split(':')[0]]+' draft '+(k.split(':')[2]||'1'),'resumeLog:'+k,'linkBtn')).join('')}
 ${Object.keys(state.drafts).filter(k=>k===course.id+':work'||k.startsWith(course.id+':entry:')).map((k,i)=>button('Resume '+({own:'personal',demo:'synthetic'}[k.split(':')[2]]||'earlier')+' assessment '+(i+1),'resumeFull:'+k,'linkBtn')).join('')}`)
}
function quickLog(mode,resume=''){
 logMode=mode;
 const base=mode+':'+course.id;
 // Never overwrite a saved draft merely by starting a fresh entry.
 logKey=resume||base;
 if(!resume&&state.drafts[base]){
  let i=2;
  while(state.drafts[base+':'+i])i++;
  logKey=base+':'+i
 }
 const data=resume?{...state.drafts[logKey]}:{day:dateKey(),...(mode==='demo'?workExamples.find(s=>!isDuplicate(projects,s.raw)):{})};
 if(mode==='quick')logMode=data.demo||originalExample(data)?'demo':data.demo===false?'own':'quick';
 if(linkedCourse)data.courseId=linkedCourse;
 modal('Log work evidence',`<p>${course.title} · ${resume?'Draft restored.':mode==='demo'?'Synthetic example.':'Your own entry.'} Use anonymised work only.</p>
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
 <p class="note">${logMode==='quick'?'Earlier draft. Confirm its source after saving to include it in reports.':logMode==='demo'?'Practice only. You can try a review without changing scores, comparisons or exports.':'Save locally, then submit for a simulated review. Only reviewed work affects scores.'}</p>
 ${button('Use full assessment or upload a file','advanced','linkBtn')}`,button('Discard draft','discardQuick','linkBtn')+button('Save self-assessment','quickSave','primary'));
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
 editor.oninput=()=>{update();state.drafts[logKey]=quickData();save()}
}
function quickData(){
 return {...(logMode==='quick'?{legacyOrigin:true}:{demo:logMode==='demo'}),title:val('quickTitle'),raw:val('quickRaw'),quote:val('quickQuote'),day:val('quickDate'),courseId:val('quickCourse'),coaching:val('quickCoach')}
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
 prepareOrigin(p);
 projects.push(p);projects.sort(chron);delete state.drafts[logKey];save();render();
 showProject(p.id,false,true)
}
