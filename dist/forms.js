'use strict';
let flow,token=0,controller;
const val=id=>$(id).value.trim();
function modal(title,body,actions='',step=''){
 editor.oninput=null;
 editor.innerHTML=`<div class="row modalTop"><h2 tabindex="-1" id="modalHeading">${esc(title)}</h2><button aria-label="Close" data-action="close" class="x">${icon('close')}</button></div>
 ${step}<div class="fields">${body}</div><p id="error" role="alert"></p>${actions?`<div class="actions modalActions">${actions}</div>`:''}`;
 if(!editor.open)editor.showModal();
 editor.scrollTop=0;$('modalHeading').focus({preventScroll:true})
}
function error(msg,target){
 clearError();
 const alert=$('error'),field=target&&$(target);
 if(field){
  const panel=field.closest('details');if(panel)panel.open=true;
  (field.closest('.field')||field).after(alert);
  field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','error');
  field.focus({preventScroll:true})
 }
 if($('quickHint')?.textContent===msg)$('quickHint').hidden=true;
 alert.textContent=msg;
 alert.scrollIntoView({block:'center',behavior:'instant'})
}
function clearError(){
 const message=$('error');
 if($('quickHint'))$('quickHint').hidden=false;
 if(!message)return;
 message.textContent='';
 editor.querySelectorAll('[aria-describedby="error"]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')});
 editor.querySelector('.fields').after(message)
}
editor.addEventListener('input',()=>{if($('error')?.textContent)clearError()});
function restoreFocus(){
 if(document.activeElement===document.body)$('main').focus({preventScroll:true})
}
function field(id,label,v='',rows=0,limit=140){
 const common=`id="${id}" maxlength="${limit}"`;
 return `<label class="field">${label}${rows?`<textarea ${common} rows="${rows}">${esc(v)}</textarea>`:`<input type="text" ${common} value="${esc(v)}">`}</label>`
}
const check=(id,label,on)=>`<label class="check"><input type="checkbox" id="${id}" ${on?'checked':''}>${label}</label>`;
const steps=(second,b)=>`<ol class="steps"><li ${!second?'aria-current="step"':''}>1 &nbsp; Add ${b?'course details':'work'}</li><li ${second?'aria-current="step"':''}>2 &nbsp; Review ${b?'objectives':'evidence'}</li></ol>`;
const rawPreview=(raw,files='')=>`<details><summary>View source text</summary><small>${esc(files)}</small><p class="raw">${esc(raw)}</p></details>`;
// Scope the list to the active learner, or the academy in System.
function originEntries(){
 return (systemMode?state.profiles:[course]).flatMap(c=>c.projects.filter(p=>p.legacyOrigin).map(p=>({c,p})))
}
function checkOrigins(){
 const entries=originEntries();
 modal('Check older work',`<p>These projects were saved before the site recorded their source. Choose practice for any edited example. If unsure, keep the project separate.</p>
 <p class="note">Only reviewed personal work can affect scores. Your choices apply to all versions and dates. You can change them in Browser storage.</p>
 ${entries.map(({c,p},i)=>`<section class="match"><small>${esc(c.title)} · ${displayDay(p.day)} · ${displayStatus(p)}</small>
 <label class="field">${esc(p.title)}<select id="origin${i}">
 ${[['unknown','Unsure · Keep separate'],['practice','Practice example'],['personal','My own work']].map(([key,label])=>`<option value="${key}" ${key===(needsOrigin(p)?'unknown':p.demo?'practice':'personal')?'selected':''}>${label}</option>`).join('')}
 </select></label>${rawPreview(p.raw,p.files)}
 ${(p.history||[]).map((v,j)=>`<details><summary>Previous version ${j+1} · ${displayDay(v.day)}</summary><p class="raw">${esc(v.raw)}</p></details>`).join('')}</section>`).join('')}`,
 button('Cancel','close')+button('Save choices','saveOrigins','primary'))
}
function saveOrigins(){
 const entries=originEntries();
 entries.forEach(({p},i)=>{
  const choice=val('origin'+i);
  p.demo=choice==='practice'?true:choice==='personal'?false:null
 });
 save();editor.close();render();$('main').focus({preventScroll:true});
 if(storageOK)toast('Choices saved. Review status and assessment dates are unchanged.')
}
function settings(){
 modal('Display and storage',`${check('large','Larger text',state.large)}${check('contrast','High contrast',state.contrast)}${check('ai','Use the browser’s on-device AI when ready',state.ai)}
 <p class="note" id="aiStatus">Checking availability…</p>
 <h3>Saved in this browser</h3><p>Courses, extracted text, drafts, scores and feedback stay in this browser profile. They do not sync between devices. Use synthetic or anonymised material. Clearing site data removes local entries.</p>
 ${originEntries().length?button('Check older work','origins','linkBtn'):''}
 <p>Switching views simulates a supervisor. It does not verify anyone’s identity.</p>`,button('Clear local entries','reset','linkBtn')+button('Save settings','savePrefs','primary'));
 readyAI().then(ok=>{if($('aiStatus'))$('aiStatus').textContent=ok?'On-device AI is ready for English text up to 14,000 characters. Longer documents use local rules.':'No on-device model is ready here. Local rules will match wording and suggest provisional scores.'})
}
function details(key,owner=course){
 const c=owner.courses.find(row=>row.id===key);
 modal(c.title,`<p>${owner.title} · ${displayDay(c.day)} · No score assigned</p><h3>Learning objectives</h3><ol>${c.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ol><h3>Outline</h3><p class="raw">${esc(c.outline||'No outline added.')}</p><h3>Materials</h3><p class="raw">${esc(c.materials||'No materials added.')}</p>${rawPreview(c.source,c.files)}<p>Course participation is context. Demonstrate what you applied in a project.</p>`,systemMode?button('View profile','bio:'+owner.id,'primary'):button('Log related project','related:'+key,'primary'))
}
function alignment(c,rows){
 if(!c)return '';
 const hints=[/\b(task|suitability|use case|human judgement|adds value|delegate|decision|decide)\b/i,/prompt|instruct|context|output format/i,/verify|check|validat|verific|accuracy|reconcil|discrepan/i,/bias|data protection|sensitive|privacy|risk|safeguard|accountab|fairness/i,/workflow|process|outcome|baseline|efficiency|impact/i];
 return `<details><summary>Course links · ${esc(c.title)}</summary><p>${c.seed?'Course focus and matching project evidence.':'Suggested links by wording.'} These give context only.</p>${c.goals.map(g=>{
 const items=criteria.flatMap((name,i)=>(Number.isInteger(c.pillar)?c.pillar===i:hints[i].test(g))&&rows[i].quote?[`<li><b>${name}</b> · “${esc(rows[i].quote)}”</li>`]:[]);
 return `<p>${esc(g)}</p>${items.length?'<ul>'+items.join('')+'</ul>':'<small>No clear match in this work sample.</small>'}`
 }).join('')}</details>`
}
function showRubric(){renderRubric();$('rubric').showModal()}
function startFlow(b,original,edit=false,linked,explicitKey){
 const key=explicitKey||course.id+':'+(b?'course':'work')+(original?.id||'');
 flow={key,b,day:dateKey(),courseId:original?.courseId||'',previous:original?.id,raw:original?.raw||'',title:original?.title||'',files:original?.files||'',applied:original?.applied||false,quality:original?.quality||''};

 Object.assign(flow,state.drafts[key]);if(linked)flow.courseId=linked;
 if(!b&&(original?.demo||flow.sourceKey?.startsWith('demo:')||key.startsWith(course.id+':entry:demo:')))flow.demo=true;
 if(!b&&!original&&state.drafts[key]&&flow.demo==null&&!flow.personal&&!key.startsWith(course.id+':entry:own:'))flow.legacyOrigin=true;
 if(flow.second&&flow.result)confirmFlow();else inputFlow()
}
function draft(){state.drafts[flow.key]=structuredClone(flow);save()}
function readFirst(){
 flow.raw=$('raw').value;flow.title=$('name').value;
 flow.day=val('day');if(!flow.b){flow.courseId=val('related');flow.applied=$('applied').checked;flow.quality=$('quality').value}
}
function readSecond(){
 flow.title=$('name').value;
 if(flow.b){for(const k of groupNames.slice(1))flow.result[k]=$(k).value}
 else flow.result.forEach((m,i)=>{m.quote=$('quote'+i).value;m.score=Number($('score'+i).value)||null});
}
function busy(on){editor.querySelectorAll('input,textarea,select,button:not(.x)').forEach(el=>el.disabled=on)}
async function importFiles(files,t){
 if(!files.length||$('files').disabled)return;
 busy(true);$('error').textContent='';
 try{
  if(files.length>8)throw Error('Choose up to eight files at a time.');
  const initial=fileStartingPoint(flow),parts=[initial.raw],names=[flow.files];
  for(const file of files){
   if(t!==token)return;
   $('fileMsg').textContent='Reading '+file.name+'…';
   parts.push(await readFile(file));names.push(file.name)
  }
  if(t!==token)return;
  const raw=parts.filter(Boolean).join('\n\n');
  if(raw.length>60000)throw Error('Select an excerpt up to 60,000 characters in total.');
  flow.files=names.filter(Boolean).join(', ');$('raw').value=raw;
  $('name').value=initial.title||'';
  if(!val('name')&&!flow.b)$('name').value=files[0].name.replace(/\.[^.]+$/,'').slice(0,120);
  readFirst();draft()
 }catch(e){if(t===token)error(/^(Keep|Use|No readable|Choose|Select)/.test(e.message)?e.message:'Couldn’t read this file. Paste the text instead.')}
 finally{if(t===token){busy(false);$('files').value='';$('fileMsg').textContent=flow.files}}
}
function inputFlow(){
 const b=flow.b,t=++token,original=projects.find(p=>p.id===flow.previous);
 flow.second=false;
 modal(b?'Add course':original?'Revise project':projects.length?'Log project':'Log baseline',`
 <p><b>${esc(identity(course))}</b><br>${flow.demo?'Practice only · Excluded from scores and exports.<br>':''}${b?'Log a learning intervention. Course attendance leaves scores unchanged.':'Describe where you used AI, what you asked it to do, what you verified, how you managed risk and what changed.'}</p>
 <div class="row dateFields"><label class="field">${b?'Course date':'Assessment date'}<input id="day" type="date" min="2000-01-01" max="${dateKey()}" value="${flow.day}"></label>
 ${b?'':`<label class="field">Related course (optional)<select id="related"><option value="">Independent project</option>${course.courses.filter(c=>!c.archived||c.id===flow.courseId).map(c=>`<option value="${c.id}" ${flow.courseId===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>`}</div>
 ${original?`<p class="insight">Reviewer feedback · ${esc(original.feedback)}</p>`:''}
 ${field('name',b?'Course title (optional)':'Project title (optional)',flow.title)}
 <label class="upload">${icon('folder',24)}<span><b>Choose files or drop them here</b><small>PDF, DOCX, PPTX, TXT, MD or CSV · 8 MB per file</small></span><input type="file" multiple accept=".txt,.pdf,.md,.csv,.docx,.pptx" id="files"></label><p class="note" id="fileMsg" role="status">${esc(flow.files)}</p>
 <div class="row inline"><b>${b?'Course text':'Work sample'}</b>${flow.personal||(original&&(!original.demo||original.legacyOrigin))?'':button('Use example','example','linkBtn')}</div>
 <textarea id="raw" rows="5" maxlength="60000" aria-label="${b?'Course text':'Work sample'}" placeholder="${b?'Paste your objectives, outline and materials…':'Paste your project or an extract here…'}">${esc(flow.raw)}</textarea>
 ${b?'':`<div class="row practiceFields">${check('applied','I used this at work (self-report)',flow.applied)}<label>Practice quality <select id="quality"><option value="">Unrated</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${flow.quality==n?'selected':''}>${n} / 5</option>`).join('')}</select></label></div>`}
 <p class="note" id="analysisStatus" role="status">Checking analysis mode…</p><p class="note">Use anonymised examples. Drafts and extracted text stay in this browser.</p>`,
 button('Discard draft','discard','linkBtn')+button(b?'Extract course':'Assess project','analyse','primary'),steps(false,b));
 readyAI().then(ok=>{if(t===token&&$('analysisStatus'))$('analysisStatus').textContent=state.ai&&ok?'On-device AI available for English text up to 14,000 characters.':'Local rules · Matches wording and suggests provisional scores. No AI model in use.'});
 const drop=editor.querySelector('.upload');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');importFiles(e.dataTransfer.files,t)};
 $('files').onchange=()=>importFiles($('files').files,t);
 editor.oninput=e=>{if(e.target.id==='files')return;readFirst();draft()};
}
async function analyse(){
 readFirst();const b=flow.b;
 if(!flow.day||!$('day').checkValidity())return error('Choose a valid date up to today in Singapore.','day');
 if(!b&&course.courses.find(c=>c.id===flow.courseId)?.day>flow.day)return error('Choose a course on or before the assessment date.','related');
 if(flow.previous&&projects.find(p=>p.id===flow.previous).day>flow.day)return error('Reassessment must follow the original assessment.','day');
 if(!clean(flow.raw)&&!(b&&clean(flow.title)))return error('Add text or select a readable file first.','raw');
 if(!b&&isDuplicate(projects,flow.raw))return error('This work is already logged. Use a different sample or revise the text.','raw');
 const t=++token;controller=new AbortController();busy(true);
 $('analysisStatus').textContent=b?'Finding objectives…':'Checking your evidence…';
 const result=await analyseText(flow.raw,b?null:course,state.ai,controller.signal).catch(()=>null);
 if(t!==token)return;if(!result){busy(false);error('Analysis was interrupted. Try again.');return}
 flow.result=result.result;flow.method=result.method;
 if(!clean(flow.title))flow.title=(b?result.result.title:chunks(flow.raw)[0]?.slice(0,70))||'';
 if(!b)flow.initial=structuredClone(result.result);
 confirmFlow();draft()
}
function scoreSelect(i,m){
 return `<select id="score${i}" aria-label="Score for ${criteria[i]}"><option value="">Unassessed</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${m.score===n?'selected':''}>${n} / 5</option>`).join('')}</select>`
}
function confirmFlow(){
 ++token;
 const b=flow.b,r=flow.result;
 flow.second=true;
 modal(b?'Check your course':'Review AI competencies',`<small>${course.title} · ${displayDay(flow.day)}</small><p class="insight">${esc(flow.method)} · ${b?'Edit the details before saving. Use one observable objective per line.':'Provisional scores only. Check each excerpt and adjust its score or leave it unassessed.'}</p>
 ${field('name',b?'Course title':'Project title',flow.title)}
 ${rawPreview(flow.raw,flow.files)}
 ${b?field('objectives','Objectives · 1 to 8, one per line',r.objectives,5,3000)+field('outline','Outline (optional)',r.outline,3,30000)+field('materials','Materials (optional)',r.materials,3,30000):
 `<p class="note">Each AI pillar has five levels. Check the suggested evidence before saving. Missing evidence remains unassessed. ${button("View AI rubric","rubric","linkBtn")}</p>
 ${alignment(course.courses.find(c=>c.id===flow.courseId),r)}
 <div id="previewScore"  role="status"></div>`+r.map((m,i)=>`<section class="match"><div class="row"><b>${criteria[i]}</b>${scoreSelect(i,m)}</div><small>${esc(m.reason)}</small>
 ${field('quote'+i,'Source excerpt · '+criteria[i],m.quote,2,5000)}<small id="difference${i}"></small></section>`).join('')}`,
 button(flow.adjust?'Cancel':'Back',flow.adjust?'discard':'back')+button(b?'Save course':'Save project','finish','primary')+(!b?button('Submit for review','submit','outline'):''),steps(true,b));
 editor.oninput=()=>{readSecond();draft();if(!b)previewScore()};
 if(!b)previewScore()
}
function previewScore(){
 const avg=projectMean({matches:flow.result});

 $('previewScore').textContent=`Project · ${avg==null?'Partial evidence':fmt(avg)+' / 5'} · Self-assessment only · Reviewed scores unchanged`;
 flow.result.forEach((m,i)=>$('difference'+i).textContent=m.score?rubric[i][m.score-1]:'No update to this pillar.')
}
function complete(submit=false){
 readSecond();const b=flow.b;
 const title=clean(flow.title);if(!title)return error('Enter a title.','name');
 if(b){
  const goals=unique(lines(flow.result.objectives));
  if(course.courses.some(c=>c.title.toLowerCase()===title.toLowerCase()&&(!flow.edit||c.id!==course.id)))return error('This course already exists. Use a different course title.','name');
  if(!goals.length||goals.length>8||goals.some(g=>g.length>250))return error('Enter 1–8 distinct objectives, each up to 250 characters.','objectives');
  course.courses.push({id:uid(),title,source:flow.raw,files:flow.files,goals,outline:flow.result.outline,materials:flow.result.materials,day:flow.day});
 }else{
  if(course.courses.find(c=>c.id===flow.courseId)?.day>flow.day)return error('The linked course is later than the assessment. Go back and check the date.');
  for(const [i,m] of flow.result.entries()){
   m.quote=clean(m.quote);
   if(m.score&&(attendanceOnly(m.quote)||coachingOnly(m.quote)))return error('Provide evidence from the project, beyond attendance.','quote'+i);
   if(m.score&&m.quote&&m.quote!==flow.initial[i].quote&&!markers[i][0].test(m.quote))return error('Choose a passage showing '+criteria[i].toLowerCase()+' or leave this pillar unassessed.','quote'+i);
   if((m.score&&!m.quote)||(m.quote&&!flow.raw.includes(m.quote)))return error('Paste an exact source passage for this score, or clear the excerpt and choose Unassessed.','quote'+i);
  }
  if(!flow.result.some(m=>m.score))return error('A project needs at least one supported pillar. Record attendance under Add course.','quote0');
  const previous=projects.find(p=>p.id===flow.previous);
  if(isDuplicate(projects,flow.raw,previous?.id))return error('This work is already logged. Go back and use a different work sample.');
  const sourceKey=flow.sourceKey||'quick:'+course.id;
  if(flow.fromQuick&&state.drafts[sourceKey]?.raw===flow.quickSource)delete state.drafts[sourceKey];
  flow.result.forEach((m,i)=>{
   if(m.score!==flow.initial[i].score||m.quote!==flow.initial[i].quote)
    m.reason=m.score?'Learner rating · '+rubric[i][m.score-1]:'No rating recorded.'
  });
  const source=previous?.legacyOrigin?{legacyOrigin:true,demo:previous.demo}:
   flow.legacyOrigin&&!flow.demo?{legacyOrigin:true}:{demo:!!(previous?.demo||flow.demo)};
  const p={id:previous?.id||uid(),...source,coaching:previous?.coaching||flow.coaching||'',coachingDay:previous?.coachingDay||flow.day,title,raw:clean(flow.raw),files:flow.files,applied:flow.applied,quality:Number(flow.quality)||null,courseId:flow.courseId,day:flow.day,date:displayDay(flow.day),logged:new Date().toISOString(),method:flow.method+(flow.result.some((m,i)=>m.score!==flow.initial[i].score||m.quote!==flow.initial[i].quote)?' · Learner adjusted':''),matches:flow.result,initial:flow.initial,status:submit?'In review':'Self-assessed',history:previous?[...(previous.history||[]),{...previous,history:undefined}]:[]};
  prepareOrigin(p);
  if(previous)projects[projects.indexOf(previous)]=p;else projects.push(p);
  projects.sort(chron)
 }
 delete state.drafts[flow.key];save();editor.close();render();
 toast((b?'Course logged. Scores unchanged.':submit?'Awaiting review. Reviewed scores are unchanged.':'Saved as self-assessed. Reviewed scores are unchanged.')+(storageOK?'':' Session only.'))
}
function reviewContext(p){
 if(p.demo||!reviewed(p))return '';
 if(!comparisonKey(p))return '<p class="note">Comparability not established. The supported ratings still count towards current capability.</p>';
 const c=p.comparison;
 const person=report.people.find(x=>x.profile.id===p.owner);
 const unmatched=person&&!person.period.some(other=>sameTask(p,other));
 return `<p class="note">${unmatched?'Comparability not established in this period. ':''}Review conditions · ${families[c.family]} · ${c.rubric} · ${difficulties[c.difficulty]} · ${assistanceLevels[c.assistance]}</p>`
}
function reviewConditions(){
 const select=(id,label,options)=>`<label class="field">${label}<select id="${id}"><option value="">Not established</option>${Object.entries(options).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
 return `<details><summary>Comparison conditions (optional)</summary>
 <p class="note">Rubric · ${comparisonRubric}. Record how the work was done. Independent drafting allows prior practice and job aids. Choose guided drafting if someone helped produce the submitted work.</p>
 ${select('family','Task family',families)}${select('difficulty','Difficulty',difficulties)}${select('assistance','Assistance',assistanceLevels)}
 ${check('verified','I checked these conditions against the assignment',false)}
 <p class="note">Unverified or unmatched work remains in the log. Only complete reviews with matching conditions can be compared.</p></details>`
}
function showProject(key,review=false,justSaved=false){
 const c=state.profiles.find(x=>x.projects.some(p=>p.id===key)),p=evidenceVersion(c.projects.find(t=>t.id===key),c.id,key);
 if(needsOrigin(p))return checkOrigins();
 const actions=review&&p.status==='In review'?button('Request revision','return:'+key)+button('Confirm evidence','confirm:'+key,'primary'):review||p.seed?'':p.status==='Revision requested'?button('Revise project','revise:'+key,'primary'):p.status==='Self-assessed'?button('Edit assessment','editScores:'+key)+button('Submit for review','send:'+key,'primary'):'';
 modal(p.title,`${justSaved?`<p class="insight" role="status">${storageOK?'Self-assessment saved.':'Session only. Browser storage unavailable.'} Reviewed scores are unchanged. Submit below when ready.${!p.demo&&(p.day<from||p.day>to)?' This entry is outside the selected dates. Choose All time to see it.':''}</p>`:''}<p>${esc(c.title)} · ${reviewed(p)?'Assessed':'Recorded'} ${displayDay(p.day)}<br>Logged ${sgTime(p.logged)}<br>${esc(c.courses.find(k=>k.id===p.courseId)?.title||'Independent project')}</p><div class="row"><b>${displayStatus(p)}</b><b>${reviewed(p)?'':'Provisional · '}${projectMean(p)==null?p.matches.filter(m=>m.score).length+' of 5 pillars':value(projectMean(p))+' / 5'}</b></div>
 <small>${esc(p.method)} · ${!p.seed&&p.applied?'Self-reported use':'No self-report'} · Practice quality ${p.quality||'—'}</small>
 ${p.feedback?`<p class="insight">${esc(p.seed?profileBio(c).feedback:p.feedback)}<small>${p.seed?esc(p.validator)+' · Synthetic':'Local review simulation'}</small></p>`:''}
 <p class="note">Reviewer identities are simulated. ${p.demo?'Practice example. Even after review, this work stays out of scores, comparisons and exports.':'Only reviewed work contributes to scores.'}</p>
 ${p.coaching?`<p>Coaching · ${esc(p.coaching)}</p>`:''}
 ${reviewContext(p)}${projectContext(p)}${rawPreview(p.raw,p.files)}${alignment(c.courses.find(k=>k.id===p.courseId),p.matches)}
 ${p.matches.map((m,i)=>`<section class="match"><div class="row"><b>${criteria[i]}</b>${review&&actions&&m.quote?scoreSelect(i,m):'<b>'+(m.score?m.score+' / 5':'Unassessed')+'</b>'}</div>
 <p>${m.quote?'“'+esc(m.quote)+'”':'No supporting excerpt.'}</p>${m.quote?'<small>'+esc(m.reason)+'</small>':''}
 ${p.initial?.[i]&&p.initial[i].score!==m.score?`<small>Original suggestion · ${value(p.initial[i].score)}.</small>`:''}
</section>`).join('')}
 ${(p.history||[]).map((old,i)=>`<details><summary>Previous version ${i+1} · ${displayDay(old.day)} · ${value(projectMean(old))} / 5</summary><p>${esc(old.raw)}</p><p>Feedback · ${esc(old.feedback)}</p></details>`).join('')}
 ${review&&actions?`<p class="note">A local reviewer can adjust supported scores. Confirmation adds an assessment dated today. Requesting a revision leaves the previous scores unchanged. ${button('View AI rubric','rubric','linkBtn')}</p>${reviewConditions()}${field('feedback','Review feedback','',3,1500)}`:''}`,actions)
}
function decision(action,key){
 const p=state.profiles.flatMap(c=>c.projects).find(p=>p.id===key);
 if(needsOrigin(p))return checkOrigins();
 if(action==='send'){
  if(!p.matches.some(m=>m.score))return error('Use Edit assessment to add an exact supporting passage and score before submitting.');
  p.status='In review'
 }else{
  if(!val('feedback'))return error('Add a short explanation of your decision.','feedback');
  if(action==='confirm'){
   const matches=p.matches.map((m,i)=>({...m,score:$('score'+i)?Number(val('score'+i))||null:null}));
   if(!matches.some(m=>m.score))return error('Keep at least one supported score.');
   if(matches.some(m=>m.score&&(!supported(p.raw,m)||coachingOnly(m.quote))))return error('Request a revision to supply evidence for unassessed pillars.');
   const comparison={family:val('family'),rubric:comparisonRubric,difficulty:val('difficulty'),assistance:val('assistance'),verified:$('verified').checked};
   if(comparison.verified){
    for(const field of ['family','difficulty','assistance'])if(!comparison[field])return error('Choose all three conditions or leave verification unticked.',field)
   }
   p.history=[...(p.history||[]),{...p,history:undefined}];
   matches.forEach((m,i)=>{m.reason=m.score?'Reviewer rating · '+rubric[i][m.score-1]:'No rating recorded.'});
   p.comparison=comparison;p.comparable=comparison.verified;p.matches=matches;p.method='System review · Local simulation';p.day=dateKey();p.date=displayDay(p.day);p.logged=new Date().toISOString();
   state.profiles.find(c=>c.projects.includes(p)).projects.sort(chron)
  }
  p.reviewedAt=new Date().toISOString();
  p.status=action==='confirm'?'Reviewed':'Revision requested';p.feedback=val('feedback')
 }
 save();editor.close();render();toast(action==='send'?'Submitted. Open System and select Review queue.':action==='confirm'?(p.demo?'Practice review saved. Scores and exports are unchanged.':'Review saved. Supported ratings now count.'):'Revision requested. Scores are unchanged.')
}
editor.addEventListener('close',()=>{if(editor.open)return;++token;controller?.abort();editor.oninput=null;flow=null;restoreFocus()});
$('prefs').onclick=$('storage').onclick=settings;
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const [act,key]=el.dataset.action.split(':');
 switch(act){
 case 'origins':checkOrigins();break;
 case 'saveOrigins':saveOrigins();break;
 case 'newCourse':startFlow(true);break;
 case 'editCourse':startFlow(true,null,true);break;
 case 'case':caseStep(+key);break;
 case 'jamie':guidedStart();break;
 case 'dismissIntro':showIntro=false;render();$('main').focus({preventScroll:true});scrollTo(0,0);break;
 case 'receipts':receipts();break;
 case 'quick':chooseLog();break;
 case 'beginLog':quickLog(key);break;
 case 'resumeLog':quickLog(key,el.dataset.action.slice('resumeLog:'.length));break;
 case 'resumeFull':startFlow(false,null,false,null,el.dataset.action.slice('resumeFull:'.length));break;
 case 'discardQuick':delete state.drafts[logKey];save();editor.close();break;
 case 'reuse':$('quickQuote').value=val('quickRaw');clearError();editor.oninput();$('quickQuote').focus();break;
 case 'quickSave':quickSave();break;
 case 'advanced':{
  const data=quickData(),key=course.id+':entry:'+logMode+':'+uid();
  state.drafts[key]={...data,key,b:false,applied:false,files:'',quality:'',fromQuick:true,sourceKey:logKey,quickSource:data.raw,personal:logMode==='own'};save();
  startFlow(false,null,false,null,key);break
 }
 case 'newProject':chooseLog();break;
 case 'editScores':{
  const p=projects.find(p=>p.id===key);
  flow={key:'scores'+key,demo:p.demo,day:dateKey(),courseId:p.courseId,b:false,previous:key,second:true,title:p.title,raw:p.raw,files:p.files,applied:p.applied,quality:p.quality,result:structuredClone(p.matches),initial:p.initial||structuredClone(p.matches),method:p.method,adjust:true};
  Object.assign(flow,state.drafts[flow.key]);confirmFlow();break;
 }
 case 'revise':startFlow(false,projects.find(p=>p.id===key));break;
 case 'discard':delete state.drafts[flow.key];save();editor.close();break;
 case 'example':{
  if(!flow.b)flow.demo=true;
  const examples=flow.b?[sampleCourse]:[aiExample,aiFollowup];
  const raw=examples.find(s=>!projects.some(p=>p.raw===s))||examples[0];
  $('raw').value=raw;$('name').value=flow.b?'Reviewing AI-assisted decisions':raw===aiExample?'AI-assisted options review':'AI triage follow-up';
  flow.files='';$('fileMsg').textContent='Synthetic example';readFirst();draft();break;
 }
 case 'analyse':analyse();break;
 case 'back':readSecond();inputFlow();draft();break;
 case 'finish':case 'submit':complete(act==='submit');break;
 case 'profiles':profiles();break;
 case 'person':showIntro=false;state.active=Number(key);dimension=-1;editor.close();save();go('learner');break;
 case 'bio':showProfile(state.profiles.find(p=>p.id===Number(key)));break;
 case 'detail':details(key);break;
 case 'related':chooseLog(key);break;

 case 'rules':ruleInfo();break;
 case 'signal':inspectSignal(+key);break;
 case 'classInfo':details(el.dataset.action.split(':')[2],state.profiles.find(p=>p.id===+key));break;
 case 'goal':goalForm();break;
 case 'saveGoal':course.goal={index:+val('targetSkill'),level:+val('targetLevel'),count:+val('targetCount')};save();editor.close();render();toast('Personal goal saved.');break;
 case 'range':if(key==='custom'){modal('Choose assessment dates',`<p>Both dates are included. Dates use Singapore time.</p><label class="field">From<input id="from" type="date" min="2000-01-01" max="${dateKey()}" value="${from}"></label><label class="field">To<input id="to" type="date" min="2000-01-01" max="${dateKey()}" value="${to}"></label>`,button('Apply dates','applyDates','primary'))}else{range=key;render();document.querySelector('[data-action="range:'+key+'"]')?.focus({preventScroll:true})}break;
 case 'applyDates':{
  if(!val('from')||!$('from').checkValidity())return error('Choose a start date from 1 Jan 2000 through today.','from');
  if(!val('to')||!$('to').checkValidity())return error('Choose an end date from 1 Jan 2000 through today.','to');
  if(val('from')>val('to'))return error('Choose an end date on or after the start date.','to');customFrom=val('from');customTo=val('to');range='custom';editor.close();render();document.querySelector('[data-action="range:custom"]')?.focus();break;}
 case 'assessments':dayView();break;
 case 'record':{const [,owner,ms,root]=el.dataset.action.split(':');recordView(report.events.find(p=>p.owner===+owner&&Date.parse(p.logged)===+ms&&p.root===root));break}
 case 'profileRecord':{const [,owner,ms,root]=el.dataset.action.split(':');recordView(historyOf(state.profiles.find(c=>c.id===+owner)).find(p=>Date.parse(p.logged)===+ms&&p.root===root));break}
 case 'history':{const x=report.people.find(x=>x.profile.id===+key);recordView(x.latest[+el.dataset.action.split(':')[2]]);break}
 case 'prior':{const p=state.legacy[+key];startFlow(false);if($('raw')){flow.legacyOrigin=true;$('raw').value=p.raw;$('name').value=p.title;readFirst();draft()}break}
 case 'rubric':showRubric();break;
 case 'skill':$('criterion').value=key;$('criterion').onchange();$('criterion').focus();break;
 case 'data':progressTable();break;
 case 'print':if($('sheet'))window.print();break;
 case 'copyCSV':copyCSV();break;
 case 'system':case 'reviews':go(act);break;
 case 'project':case 'review':showProject(key,act==='review');break;
 case 'confirm':case 'return':case 'send':decision(act,key);break;
 case 'savePrefs':state.large=$('large').checked;state.contrast=$('contrast').checked;state.ai=$('ai').checked;save();editor.close();render();break;
 case 'reset':modal('Clear local entries?','<p>This removes your added courses, projects, reviews and drafts in this browser. The synthetic example remains.</p>',button('Cancel','close')+button('Clear entries','clear','primary'));break;
 case 'clear':readFailed=false;state=fresh();showIntro=true;range='all';dimension=-1;save();try{localStorage.removeItem('growthsignal.v2')}catch{};editor.close();render();break;
 case 'close':editor.close();break;
 }
});
window.addEventListener('hashchange',switchView);
document.addEventListener('click',revisitTopic);
render();
if(route==='framework'){
 guidePosition();
 const start=location.hash;
 document.fonts?.ready.then(()=>{if(location.hash===start&&document.activeElement?.matches('.guideSection h2,#coursePairs summary'))guidePosition()})
}
