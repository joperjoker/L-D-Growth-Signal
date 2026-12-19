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
 $('error').textContent=msg;
 if(target){$(target).setAttribute('aria-invalid','true');$(target).setAttribute('aria-describedby','error');$(target).focus()}
 $('error').scrollIntoView({block:'nearest'})
}
function field(id,label,v='',rows=0,limit=140){
 const common=`id="${id}" maxlength="${limit}"`;
 return `<label class="field">${label}${rows?`<textarea ${common} rows="${rows}">${esc(v)}</textarea>`:`<input type="text" ${common} value="${esc(v)}">`}</label>`
}
const check=(id,label,on)=>`<label class="check"><input type="checkbox" id="${id}" ${on?'checked':''}>${label}</label>`;
const steps=(second,b)=>`<ol class="steps"><li ${!second?'aria-current="step"':''}>1 &nbsp; Add ${b?'course details':'work'}</li><li ${second?'aria-current="step"':''}>2 &nbsp; Review ${b?'objectives':'evidence'}</li></ol>`;
const rawPreview=(raw,files='')=>`<details><summary>View source text</summary><small>${esc(files)}</small><p class="raw">${esc(raw)}</p></details>`;
function settings(){
 modal('Display and storage',`${check('large','Larger text',state.large)}${check('contrast','High contrast',state.contrast)}${check('ai','Use the browser’s on-device AI when ready',state.ai)}
 <p class="note" id="aiStatus">Checking availability…</p>
 <h3>Saved in this browser</h3><p>Courses, extracted text, drafts, scores and feedback stay in this browser profile. They do not sync between devices. Use synthetic or anonymised material. Clearing site data removes local entries.</p>
 <p>Switching views simulates a supervisor. It does not verify anyone’s identity.</p>`,button('Clear local entries','reset','linkBtn')+button('Save settings','savePrefs','primary'));
 readyAI().then(ok=>{if($('aiStatus'))$('aiStatus').textContent=ok?'On-device AI is ready for English text up to 14,000 characters. Longer documents use local rules.':'No on-device model is ready here. Local rules will match wording and suggest provisional scores.'})
}
function switchCourse(){
 modal('Choose a course',state.courses.map(c=>`<button class="courseItem" data-action="choose:${c.id}"><span><b>${esc(c.title)}</b><small>${c.projects.length} projects · ${c.goals.length} objectives</small></span>${c.id===course.id?'<b class="blue">Active</b>':''}</button>`).join(''),button('Add course','newCourse','primary','plus'))
}
function details(){
 modal(course.title,`<h3>Learning objectives</h3><ol>${course.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ol><h3>Outline</h3><p class="raw">${esc(course.outline||'No outline added.')}</p><h3>Materials</h3><p class="raw">${esc(course.materials||'No materials added.')}</p>${rawPreview(course.source,course.files)}<p class="note">Objectives stay fixed once scoring begins so each comparison uses the same criteria.</p>`,button('Switch course','switch')+(!projects.length?button('Edit course','editCourse'):button('View rubric','rubric'))+button('Log project','newProject','primary'))
}
function showRubric(){
 if(course.demo){renderRubric();$('rubric').showModal();return}
 modal('Scoring each objective',`<p>Use the same scale for every project. Leave an objective unassessed if no passage supports it.</p><ol><li>Mentioned the skill without applying it.</li><li>Attempted part of the task with gaps.</li><li>Applied the skill in a specific example.</li><li>Justified the approach and checked the result.</li><li>Demonstrated an outcome with supporting evidence.</li></ol><h3>Course objectives</h3><ul>${course.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`)
}
function startFlow(b,original,edit=false){
 const key=edit?'edit'+course.id:b?'course':course.id+(original?.id||'');
 flow={key,b,previous:original?.id,raw:original?.raw||'',title:original?.title||'',files:original?.files||'',applied:original?.applied||false,quality:original?.quality||''};
 if(edit)Object.assign(flow,{edit:true,title:course.title,raw:course.source,files:course.files,method:'Manual edit',second:true,result:{objectives:course.goals.join('\n'),materials:course.materials,outline:course.outline}});
 Object.assign(flow,state.drafts[key]);
 if(flow.second&&flow.result)confirmFlow();else inputFlow()
}
function draft(){state.drafts[flow.key]=structuredClone(flow);save()}
function readFirst(){
 flow.raw=$('raw').value;flow.title=$('name').value;
 if(!flow.b){flow.applied=$('applied').checked;flow.quality=$('quality').value}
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
  const parts=[flow.raw],names=[flow.files];
  for(const file of files){
   if(t!==token)return;
   $('fileMsg').textContent='Reading '+file.name+'…';
   parts.push(await readFile(file));names.push(file.name)
  }
  if(t!==token)return;
  const raw=parts.filter(Boolean).join('\n\n');
  if(raw.length>60000)throw Error('Select an excerpt up to 60,000 characters in total.');
  flow.files=names.filter(Boolean).join(', ');$('raw').value=raw;
  if(!val('name')&&!flow.b)$('name').value=files[0].name.replace(/\.[^.]+$/,'').slice(0,120);
  readFirst();draft()
 }catch(e){if(t===token)error(/^(Keep|Use|No readable|Choose|Select)/.test(e.message)?e.message:'Couldn’t read this file. Paste the text instead.')}
 finally{if(t===token){busy(false);$('files').value='';$('fileMsg').textContent=flow.files}}
}
function inputFlow(){
 const b=flow.b,t=++token,original=projects.find(p=>p.id===flow.previous);
 flow.second=false;
 modal(b?'Add course':original?'Revise project':projects.length?'Log project':'Log baseline',`
 <p>${b?'Start with a course description, outline or materials. You can also type objectives directly.':'Match your work to <b>'+esc(course.title)+'</b>. Include your contribution, how you checked it and what changed.'}</p>
 ${original?`<p class="insight">Reviewer feedback · ${esc(original.feedback)}</p>`:''}
 ${field('name',b?'Course title (optional)':'Project title (optional)',flow.title)}
 <label class="upload">${icon('folder',24)}<span><b>Choose files or drop them here</b><small>PDF, DOCX, PPTX, TXT, MD or CSV · 8 MB per file</small></span><input type="file" multiple accept=".txt,.pdf,.md,.csv,.docx,.pptx" id="files"></label><p class="note" id="fileMsg" role="status">${esc(flow.files)}</p>
 <div class="row inline"><b>${b?'Course text':'Work sample'}</b>${button('Use example','example','linkBtn')}</div>
 <textarea id="raw" rows="5" maxlength="60000" aria-label="${b?'Course text':'Work sample'}" placeholder="${b?'Paste your objectives, outline and materials…':'Paste your project or an extract here…'}">${esc(flow.raw)}</textarea>
 ${b?'':`<div class="row practiceFields">${check('applied','Applied at work',flow.applied)}<label>Practice quality <select id="quality"><option value="">Unrated</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${flow.quality==n?'selected':''}>${n} / 5</option>`).join('')}</select></label></div>`}
 <p class="note" id="analysisStatus" role="status">Checking analysis mode…</p><p class="note">Use anonymised examples. Drafts and extracted text stay in this browser.</p>`,
 button('Discard draft','discard','linkBtn')+button(b?'Extract course':'Match evidence','analyse','primary'),steps(false,b));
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
 if(!clean(flow.raw)&&!(b&&clean(flow.title)))return error('Add text or select a readable file first.','raw');
 if(!b&&projects.some(p=>p.raw===clean(flow.raw)))return error('This work is already logged. Use a different sample or revise the text.','raw');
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
 return `<select id="score${i}" aria-label="Score for objective ${i+1}"><option value="">Unassessed</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${m.score===n?'selected':''}>${n} / 5</option>`).join('')}</select>`
}
function confirmFlow(){
 ++token;
 const b=flow.b,r=flow.result;
 flow.second=true;
 modal(b?'Check your course':'Review suggested scores',`<p class="insight">${esc(flow.method)} · ${b?'Edit the details before saving. Use one observable objective per line.':'Provisional scores only. Check each excerpt and adjust its score or leave it unassessed.'}</p>
 ${field('name',b?'Course title':'Project title',flow.title)}
 ${rawPreview(flow.raw,flow.files)}
 ${b?field('objectives','Objectives · 1 to 8, one per line',r.objectives,5,3000)+field('outline','Outline (optional)',r.outline,3,30000)+field('materials','Materials (optional)',r.materials,3,30000):
 `<p class="note">1 Mentioned · 2 Partial · 3 Applied · 4 Checked · 5 Demonstrated impact. Only score an objective with an exact passage from your work.</p>
 <div id="previewScore" role="status"></div>`+r.map((m,i)=>`<section class="match"><div class="row"><b>${esc(course.goals[i])}</b>${scoreSelect(i,m)}</div><small>${esc(m.reason)}</small>
 ${field('quote'+i,'Source excerpt',m.quote,2,5000)}<small id="difference${i}"></small></section>`).join('')}`,
 button(flow.adjust?'Cancel':'Back',flow.adjust?'discard':'back')+button(b?'Save course':'Save project','finish','primary')+(!b?button('Submit for review','submit','outline'):''),steps(true,b));
 editor.oninput=()=>{readSecond();draft();if(!b)previewScore()};
 if(!b)previewScore()
}
function previewScore(){
 const avg=projectMean({matches:flow.result});
 const index=flow.previous?projects.findIndex(p=>p.id===flow.previous):projects.length;
 $('previewScore').textContent=avg==null?'Partial evidence · Complete all objectives for an overall score':`Mean ${fmt(avg)} / 5 · ${index?deltaLabel(avg,projectMean(projects[0])):'First project sets the baseline'}`;
 flow.result.forEach((m,i)=>$('difference'+i).textContent=index?deltaLabel(m.score,projects[0].matches[i].score)+' · '+delta(m.score,projects[index-1].matches[i].score)+' vs previous':'Baseline')
}
function complete(submit=false){
 readSecond();const b=flow.b;
 const title=clean(flow.title);if(!title)return error('Enter a title.','name');
 if(b){
  const goals=unique(lines(flow.result.objectives));
  if(state.courses.some(c=>c.title.toLowerCase()===title.toLowerCase()&&(!flow.edit||c.id!==course.id)))return error('This course already exists. Use a different title or switch to the saved course.','name');
  if(!goals.length||goals.length>8||goals.some(g=>g.length>250))return error('Enter 1–8 distinct objectives, each up to 250 characters.','objectives');
  const c={id:flow.edit?course.id:uid(),title,source:flow.raw,files:flow.files,labels:goals,goals,outline:flow.result.outline,materials:flow.result.materials,projects:[]};
  if(flow.edit)state.courses[state.courses.indexOf(course)]=c;else state.courses.push(c);
  state.active=c.id;
 }else{
  for(const [i,m] of flow.result.entries()){
   m.quote=clean(m.quote);
   if((m.score&&!m.quote)||(m.quote&&!flow.raw.includes(m.quote)))return error('Paste an exact source passage for this score, or clear the excerpt and choose Unassessed.','quote'+i);
  }
  if(submit&&!flow.result.some(m=>m.score))return error('Assess at least one supported objective before submitting.','quote0');
  const previous=projects.find(p=>p.id===flow.previous);
  const p={id:previous?.id||uid(),title,raw:clean(flow.raw),files:flow.files,applied:flow.applied,quality:Number(flow.quality)||null,date:previous?.date||today(),method:flow.method,matches:flow.result,initial:flow.initial,status:submit?'In review':'Self-assessed',history:previous?[...(previous.history||[]),{...previous,history:undefined}]:[]};
  if(previous&&!flow.adjust&&previous===projects[0]){
   previous.status='Revised';p.id=uid();p.date=today();projects.push(p)
  }else if(previous)projects[projects.indexOf(previous)]=p;else projects.push(p);
 }
 delete state.drafts[flow.key];save();editor.close();render();
 toast((b?'Course saved. Log your baseline.':submit?'Submitted. Open System to review.':'Project saved. Your growth record is updated.')+(storageOK?'':' Session only.'))
}
function showProject(key,review=false){
 const c=state.courses.find(x=>x.projects.some(p=>p.id===key)),p=c.projects.find(t=>t.id===key);
 const pos=c.projects.indexOf(p),base=c.projects[0],prev=c.projects[pos-1];
 const actions=review&&p.status==='In review'?button('Request revision','return:'+key)+button('Confirm evidence','confirm:'+key,'primary'):review||p.seed?'':p.status==='Revision requested'?button('Revise project','revise:'+key,'primary'):p.status==='Self-assessed'?button('Edit assessment','editScores:'+key)+button('Submit for review','send:'+key,'primary'):'';
 modal(p.title,`<p>${esc(c.title)} · ${esc(p.date)}</p><div class="row"><b>${esc(p.status)}</b><b>${value(projectMean(p))} / 5</b></div>
 <small>${esc(p.method)} · ${p.applied?'Applied at work':'No workplace use recorded'} · Practice quality ${p.quality||'—'}</small>
 ${p.feedback?`<p class="insight">${esc(p.feedback)}<small>${p.seed?'Alex Lee · Team Supervisor · Synthetic':'Local review simulation'}</small></p>`:''}
 ${rawPreview(p.raw,p.files)}
 ${p.matches.map((m,i)=>`<section class="match"><div class="row"><b>${esc(c.goals[i])}</b><b>${m.score?m.score+' / 5':'Unassessed'}</b></div>
 <p>${m.quote?'“'+esc(m.quote)+'”':'No supporting excerpt.'}</p><small>${esc(m.reason)}</small>
 ${p.initial&&p.initial[i].score!==m.score?`<small>Learner changed the suggested score of ${value(p.initial[i].score)}.</small>`:''}
 ${prev?`<small>${deltaLabel(m.score,base.matches[i].score)} · ${delta(m.score,prev.matches[i].score)} vs previous</small>`:''}</section>`).join('')}
 ${(p.history||[]).map((old,i)=>`<details><summary>Previous version ${i+1} · ${value(projectMean(old))} / 5</summary><p>${esc(old.raw)}</p><p>Feedback · ${esc(old.feedback)}</p></details>`).join('')}
 ${review&&actions?`<p class="note">Local simulation only. Confirming records a review of scored passages, not verified workplace impact.</p>${field('feedback','Review feedback','',3,1500)}`:''}`,actions)
}
function decision(action,key){
 const p=state.courses.flatMap(c=>c.projects).find(p=>p.id===key);
 if(action==='send'){
  if(!p.matches.some(m=>m.score))return error('Use Edit assessment to add an exact supporting passage and score before submitting.');
  p.status='In review'
 }else{
  if(!val('feedback'))return error('Add a short explanation of your decision.','feedback');
  p.status=action==='confirm'?'Reviewed':'Revision requested';p.feedback=val('feedback')
 }
 save();editor.close();render();toast(action==='send'?'Submitted to System reviews.':'Feedback saved in the learner record.')
}
editor.addEventListener('close',()=>{if(editor.open)return;++token;controller?.abort();editor.oninput=null;flow=null});
$('prefs').onclick=$('storage').onclick=settings;
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const [act,key]=el.dataset.action.split(':');
 switch(act){
 case 'newCourse':startFlow(true);break;
 case 'editCourse':startFlow(true,null,true);break;
 case 'newProject':startFlow(false);break;
 case 'editScores':{
  const p=projects.find(p=>p.id===key);
  flow={key:'scores'+key,b:false,previous:key,second:true,title:p.title,raw:p.raw,files:p.files,applied:p.applied,quality:p.quality,result:structuredClone(p.matches),initial:p.initial,method:p.method,adjust:true};
  Object.assign(flow,state.drafts[flow.key]);confirmFlow();break;
 }
 case 'revise':startFlow(false,projects.find(p=>p.id===key));break;
 case 'discard':delete state.drafts[flow.key];save();editor.close();break;
 case 'example':{
  const examples=flow.b?[sampleCourse]:course.demo?[sampleBrief,sampleImproved]:[sampleWork,sampleImproved,sampleBrief];
  const raw=examples.find(s=>!projects.some(p=>p.raw===s))||examples[0];
  $('raw').value=raw;$('name').value=flow.b?'Presenting data for decisions':raw===sampleBrief?'Pilot follow-up':raw===sampleWork?'Options comparison':'Trial evaluation';
  flow.files='';$('fileMsg').textContent='Synthetic example';readFirst();draft();break;
 }
 case 'analyse':analyse();break;
 case 'back':readSecond();inputFlow();draft();break;
 case 'finish':case 'submit':complete(act==='submit');break;
 case 'switch':switchCourse();break;
 case 'choose':state.active=key;save();editor.close();render();break;
 case 'details':details();break;
 case 'rubric':showRubric();break;
 case 'skill':$('criterion').value=key;$('criterion').onchange();$('criterion').focus();break;
 case 'data':progressTable();break;
 case 'print':window.print();break;
 case 'csv':csv();break;
 case 'system':case 'reviews':go(act);break;
 case 'project':case 'review':showProject(key,act==='review');break;
 case 'confirm':case 'return':case 'send':decision(act,key);break;
 case 'savePrefs':state.large=$('large').checked;state.contrast=$('contrast').checked;state.ai=$('ai').checked;save();editor.close();render();break;
 case 'reset':modal('Clear local entries?','<p>This removes your added courses, projects, reviews and drafts in this browser. The synthetic example remains.</p>',button('Cancel','close')+button('Clear entries','clear','primary'));break;
 case 'clear':state.courses=[example()];state.active='demo';state.drafts={};save();editor.close();render();break;
 case 'close':editor.close();break;
 }
});
render();
