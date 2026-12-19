'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,s=19)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const uid=()=>crypto.randomUUID();
const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const sampleTexts=[
 'The AI summary says the pilot cut waiting times by 30%. It went well. We should roll it out to every team.',
 'Decision requested. The pilot team reports shorter waits. The AI summary estimates a 30% drop. I recommend expansion.',
 'The summary suggests a 30% drop. A small sample could affect the estimate. I would compare another week before expanding.',
 'Hold expansion for one more week. The AI reported 30% but the volume of requests changed. Ask the team for the original log.',
 'Extend the trial. I checked the source log. Waiting time fell from 10 days to 8. We should check changes in demand.',
 'Extend for two weeks. The log shows 20% less waiting time, compared with 30% in the AI summary. Demand also fell. Compare weeks with similar volumes.',
 'Extend the pilot for two weeks. The log shows a fall from 10 days to 8, a 20% drop. The AI summary says 30%. We had fewer requests, so check a week with similar volume before expanding.'
];
const titles=['Pilot recommendation','First decision brief','Sample size review','Request volume check','Source log comparison','Revised pilot analysis','Pilot extension brief'];
function example(){
 const goals=['Structure a decision brief around a recommendation','Use judgement to compare risks and alternatives','Verify AI output against the original source','Communicate next steps with clarity'];
 return {id:'demo',demo:true,title:'Writing decision briefs with AI',goals,labels:criteria,outline:'Frame a decision, check the source data and communicate the recommendation.',materials:'Pilot log, AI summary, decision brief template',source:'Six-week practice programme',projects:weeks.map((date,w)=>({
 id:'w'+w,seed:true,title:titles[w],date,applied:w?learner.applied[w-1]:false,quality:w?learner.quality[w-1]:null,raw:sampleTexts[w],method:'Synthetic rubric',status:w===6?'Validated':'Assessed',feedback:w===6?'Applied the skill in live work; improvement confirmed':'',matches:learner.scores.map((row,i)=>({score:row[w],quote:sampleTexts[w],reason:['Organisation of evidence and recommendation','Consideration of risks and alternatives','Source checks and calculation accuracy','Specificity and readability of actions'][i]}))
 }))};
}
const storageKey='growthsignal.v2';
let state={courses:[example()],active:'demo',drafts:{},contrast:false,large:false,ai:true};
let storageOK=true;
try{const existing=localStorage.getItem(storageKey);if(existing)state=JSON.parse(existing)}catch{storageOK=false}
let course,projects,route,systemMode,toastTimer,dimension=-1;
const editor=$('editor');
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',4500);
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state));storageOK=true}
 catch{storageOK=false;toast('Storage unavailable. Changes are only in this tab.')}
}
const projectMean=p=>p&&p.matches.every(m=>m.score!=null)?mean(p.matches.map(m=>m.score)):null;
const value=n=>n==null?'—':fmt(n);
const delta=(n,b)=>n==null||b==null?'—':(n>b?'+':'')+fmt(n-b);
const deltaLabel=(n,b)=>n==null||b==null?'No comparable score':delta(n,b)+' vs baseline';
const go=dest=>{if(location.hash==='#'+dest)render();else location.hash=dest};
const labelOf=(p,i)=>p.seed?p.date:i?'P'+i:'Baseline';
const pending=()=>state.courses.flatMap(c=>c.projects.filter(p=>p.status==='In review').map(p=>[c,p]));
const activeLearner=()=>course.demo?'Learner 07 · Analyst':'My practice';
function applyPrefs(){
 document.documentElement.classList.toggle('large',state.large);
 document.body.classList.toggle('strong',state.contrast)
}
function button(txt,action,style='outline',glyph=''){return `<button type="button" class="${style}" data-action="${action}">${glyph?icon(glyph):''}${esc(txt)}</button>`}
function headline(title,actions=''){
 return `<div class="row headline"><div><h1>${title}</h1><p>${systemMode?'Programme team · Review simulation':esc(activeLearner())} <span>·</span> ${course.demo&&!systemMode&&projects.every(p=>p.seed)?'Synthetic example':'This browser only'}</p></div><div class="actions">${actions}</div></div>${storageOK?'':'<p class="warn">Browser storage unavailable. Changes last only in this tab.</p>'}`
}
function metrics(list){return `<div class="metrics">${list.map(([caption,n,suffix])=>`<div><span>${caption}</span><strong>${n}</strong> ${suffix?`<small>${suffix}</small>`:''}</div>`).join('')}</div>`}
function banner(){
 const n=projects.length,p=projects.at(-1),latest=projectMean(p),base=projectMean(projects[0]);
 const partial=p&&latest===null;
 return `<section class="banner"><canvas id="landscape" aria-hidden="true"></canvas><div class="courseLine"><div class="label">${icon('book',17)} Active course</div>${button('Course details','details','linkBtn')}</div>
 <button class="courseName" data-action="switch" aria-label="Switch course. Current course is ${esc(course.title)}">${esc(course.title)} ${icon('down',23)}</button>
 ${n?metrics([['Current score',value(latest),partial?'Partial':'/ 5'],['Growth',n>1?delta(latest,base):'—','vs baseline'],['Projects',n],['Applied at work',projects.filter(p=>p.applied).length,'times']]):'<p>Log your first project to set a baseline for this course.</p>'}
 </section>`;
}
function renderArt(){
 const c=$('landscape');if(!c)return;
 const ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;
 const k=Math.min(2,devicePixelRatio||1);c.width=w*k;c.height=h*k;ctx.scale(k,k);
 for(let i=0;i<78;i++){
  const t=i/77;
  ctx.beginPath();
  for(let j=0;j<140;j++){
   const x=j/136;
   const y=.83+.37*t-(.34-.16*t)*Math.exp(-(((x-.32-.11*t)/.17)**2))-(.73-.5*t)*Math.exp(-(((x-.77+.22*t)/.18)**2))+.04*Math.sin(11*x+4*t);
   const r=.85+.32*Math.cos(t*4);
   ctx.moveTo(x*w+r,y*h);ctx.arc(x*w,y*h,r,0,Math.PI*2);
  }
  ctx.fillStyle=`rgba(32,77,234,${1-t*.65})`;ctx.fill()
 }
}
function graphBox(){
 return `<article class="panel growthBox"><div class="row"><h3>Growth over time</h3>${button('Data table','data','tablebtn','table')}</div>
 <div class="chartTools"><label class="selectWrap"><span class="sr">Choose a criterion</span><select id="criterion"><option value="-1">Mean score</option>${course.labels.map((v,i)=>`<option value="${i}">${esc(v)}</option>`).join('')}</select>${icon('down',16)}</label><span id="change"></span></div>
 <div id="progressChart"></div><p class="note" id="chartNote"></p></article>`
}
const currentScore=p=>dimension===-1?projectMean(p):p.matches[dimension].score;
const chartWatch=new ResizeObserver(()=>renderPlot());
function renderPlot(){
 const el=$('progressChart');if(!el||!projects.length)return;
 const list=projects.slice(-12),off=projects.length-list.length,data=list.map(currentScore),n=list.length;
 const w=el.clientWidth,h=w<420?210:222,L=30,R=w-27,x=i=>n===1?(L+R)/2:L+(R-L)*i/(n-1),y=a=>16+(5-a)*(h-50)/4;
 if(w<80)return;
 let svg=`<defs><linearGradient id="blueShade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2454ff" stop-opacity=".19"/><stop offset="100%" stop-color="#2454ff" stop-opacity=".01"/></linearGradient></defs>`;
 for(let a=1;a<=5;a++)svg+=`<text x="5" y="${y(a)+4}">${a}</text><path d="M${L} ${y(a)} H${R}" stroke="#d6deeb" stroke-dasharray="3 4"/>`;
 const parts=[];
 data.forEach((v,i)=>{if(v!==null){if(i===0||data[i-1]==null)parts.push([]);parts.at(-1).push([x(i),y(v)])}});
 for(const points of parts){
  const d='M'+points.map(p=>p.join(' ')).join(' L');
  svg+=`<path d="${d} V${y(1)} H${points[0][0]}Z" fill="url(#blueShade)"/><path d="${d}" stroke="#204dea" stroke-width="3" fill="none" stroke-linejoin="round"/>`
 }
 const skip=Math.max(1,Math.ceil(38*(n-1)/(R-L)));
 list.forEach((p,i)=>{
  const name=labelOf(p,i+off),v=data[i],xx=x(i);
  if((i%skip===0&&i<n-skip+1)||i===n-1)svg+=`<text x="${xx}" text-anchor="middle" y="${h-8}">${w<520||n>8?name.replace('Week ','W').replace('Baseline','Start'):name}</text>`;
  if(v!==null)svg+=`<circle cx="${xx}" cy="${y(v)}" r="5" stroke-width="2.7" stroke="#204dea" fill="${i===n-1?'#204dea':'white'}"/>`;
  svg+=`<g class="point" tabindex="0" role="button" aria-label="${esc(name+' · '+p.title+' · '+value(v)+'. View project')}" data-pos="${i}"><rect x="${xx-18}" y="0" width="36" height="${h}" fill="transparent"/><path d="M${xx} 8V${y(1)}" stroke="#204dea" opacity="0" stroke-dasharray="3 2"/></g>`
 });
 el.innerHTML=`<div class="plot"><svg role="group" aria-label="Project scores from 1 to 5" viewBox="0 0 ${w} ${h}">${svg}</svg><div class="tooltip" hidden></div></div>`;
 const tip=el.querySelector('.tooltip');
 all('.point').forEach((g,i)=>{
  g.onmouseenter=g.onfocus=()=>{tip.textContent=list[i].title+' · '+value(data[i]);tip.hidden=false;tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(i)-45))+'px'};
  g.onblur=g.onmouseleave=()=>tip.hidden=true;
  g.onclick=()=>showProject(list[i].id);
  g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}if(e.key==='Escape')tip.hidden=true};
 });
 $('change').textContent=projects.length>1?deltaLabel(data.at(-1),currentScore(projects[0])):'Baseline';
 $('chartNote').textContent=(off?'Latest 12 projects. ':'')+(data.includes(null)?'Gaps show missing evidence. A mean requires all criteria.':'Select a point to inspect the evidence for that project.');
}
function skills(){
 const last=projects.at(-1),first=projects[0];
 return `<article class="panel skills"><div class="row"><h3>Current skills</h3>${button('Rubric','rubric','tablebtn','list')}</div><p class="muted">${esc(last.title)} · ${esc(last.status)}</p>
 ${course.labels.map((label,i)=>{
  const n=last.matches[i].score;
  return `<button class="skill" data-action="skill:${i}"><span>${esc(label)}</span><b>${value(n)}</b><span class="meter"><span style="width:${(n||0)*20}%"></span></span><small>${projects.length>1?delta(n,first.matches[i].score):'Start'}</small></button>`
 }).join('')}<p class="note">Change is measured from your first project.</p></article>`
}
function projectRows(pairs,review=false){
 return pairs.map(([c,p])=>{
  const b=c.projects[0],i=c.projects.indexOf(p),avg=projectMean(p);
  return `<button class="projectRow" data-action="${review?'review':'project'}:${p.id}"><span class="paper">${icon('doc',22)}</span><span><b>${esc(p.title)}</b><small>${esc(review?c.title+' · ':'')}${esc(p.date)}${!p.seed?' · '+labelOf(p,i):''}${p.applied?' · Applied at work':''}</small></span><span class="status">${esc(p.status)}</span><span class="num">${value(avg)}<small>${i?delta(avg,projectMean(b)):'Baseline'}</small></span></button>`
 }).join('')
}
function logPanel(short){
 const ordered=[...projects].reverse();
 return `<article class="panel section"><div class="row"><h3>${short?'Recent projects':'All projects'} · ${projects.length}</h3>${short?'<a class="linkBtn" href="#projects">View all projects</a>':button('Download CSV','csv','tablebtn')}</div>
 ${projectRows((short?ordered.slice(0,3):ordered).map(p=>[course,p]))}</article>`;
}
function coaching(){
 const p=projects.findLast(p=>p.status==='Revision requested')||projects.at(-1),rev=p.status==='Revision requested';
 const i=p.matches.reduce((min,m,j)=>(m.score||0)<(p.matches[min].score||0)?j:min,0);
 const action=course.demo?['Lead with a decision and put the evidence in order.','Compare an alternative and explain what would change your decision.','Check each AI-generated figure against the source and document discrepancies.','State who will act, what they will do and when.'][i]:'Show how you applied this objective and include a result someone can check.';
 return `<article class="coach"><span class="paper">${icon('trend',23)}</span><div><b>${rev?'Revision requested':p.matches.every(m=>m.score===5)?'Try a different context':'Next step · '+esc(course.labels[i])}</b><p>${esc(rev?p.feedback:p.matches.every(m=>m.score===5)?'Test the same skills on a new task.':action)}</p></div>${button(rev?'Revise project':'Log project',rev?'revise:'+p.id:'newProject','outline')}</article>`
}
function learnerDashboard(){
 $('heading').innerHTML=headline(route==='projects'?'Project log':'My learning',button('Add course','newCourse','outline','book')+button('Log project','newProject','primary','plus'));
 $('page').innerHTML=banner()+(!projects.length?`<div class="panel empty"><h3>Start with a work sample</h3><p>Paste a short example or choose a file. Check the passages matched to each objective, then save your baseline.</p>${button('Log baseline','newProject','primary','plus')}</div>`:route==='projects'?logPanel(false)+practiceBlock():`<div class="columns learnerGrid">${graphBox()}${skills()}</div>${coaching()}${logPanel(true)}`)
}
function practiceBlock(){
 return `<article class="panel section"><h3>Practice and application</h3><p class="muted">Practice quality is a self-rating out of five. Workplace use is self-reported.</p>${table(['Project','Practice quality','Applied at work?'],projects.map((p,i)=>[labelOf(p,i),p.quality||'—',i||!p.seed?(p.applied?'Yes':'No'):'—']),'Practice indicators')}</article>`
}
function portfolio(){
 const first=projects[0],last=projects.at(-1);
 $('heading').innerHTML=headline('Growth portfolio',button('Switch course','switch','outline','book')+(last?button('Print portfolio','print','primary','print'):''));
 $('page').innerHTML=`<section class="panel folio"><div class="label">${esc(activeLearner())} · ${course.demo&&last?.seed?'Synthetic example':'Local record'}</div><h2>${esc(course.title)}</h2>${!last?'<p>Log your first project to start a portfolio.</p>'+button('Log baseline','newProject','primary','plus'):`<div class="pair samples">${[first,last].map((p,j)=>j&&first===last?'<article><h3>Next project</h3><p>Save another project to compare it with your baseline.</p></article>':`<article><div class="row"><b>${j?'Latest':'Baseline'} · ${esc(p.date)}</b><strong>${value(projectMean(p))} / 5</strong></div><h3>${esc(p.title)}</h3><blockquote>${esc(p.raw.slice(0,440))}${p.raw.length>440?'…':''}</blockquote>${button('Inspect evidence','project:'+p.id,'linkBtn')}</article>`).join('')}</div><div class="columns learnerGrid">${graphBox()}<article class="panel reviewNote"><h3>${esc(last.status)}</h3><p>${esc(last.feedback||'This assessment has not been reviewed. Open the latest project to submit it for review.')}</p><small>${last.seed&&last.status==='Validated'?'Alex Lee · Team Supervisor · Synthetic validation':last.feedback?'Local reviewer simulation · Identity unverified':'Learner record'}</small>${last.seed&&last.status==='Validated'?'<a class="linkBtn" href="framework.html#learner-07">Shareable example</a>':''}</article></div>`}</section>`
}
function manager(){
 const queue=pending(),local=state.courses.flatMap(c=>c.projects.filter(p=>!p.seed).map(p=>[c,p])).reverse();
 const reviews=route==='reviews';
 $('heading').innerHTML=headline(reviews?'Project reviews':'System overview',reviews?button('Cohort overview','system'):button('Review queue ('+queue.length+')','reviews','primary','list'));
 $('page').innerHTML=reviews?`<article class="panel"><h3>Awaiting review · ${queue.length}</h3><p class="muted">Check the original passage and proposed scores before you respond. Decisions here simulate a supervisor on this device.</p>${queue.length?projectRows(queue,true):'<div class="empty"><p>No pending reviews. Submit a project from the learner view to try the review process.</p><a class="outline" href="#learner">Open learner view</a></div>'}</article>
 <article class="panel section"><h3>Project history</h3>${local.length?projectRows(local,true):'<p class="muted">New projects will appear here.</p>'}</article>`:
 `<section class="panel systemStats"><div class="row"><h3>Writing decision briefs with AI</h3><span class="status">Six-week synthetic cohort</span></div>${metrics([['Learners','40','of 50 eligible'],['Mean score',fmt(overall.at(-1),2),'/ 5'],['Mean gain','+'+fmt(overall.at(-1)-overall[0],2)],['Not yet learning','10','people']])}</section>
 <div class="coach"><span class="paper">${icon('list',22)}</span><div><b>${local.length} local project${local.length===1?'':'s'} · ${queue.length} awaiting review</b><p>Local submissions stay separate from the original six-week cohort.</p></div>${button('View submissions','reviews','outline')}</div>`
}
function render(){
 applyPrefs();
 route=location.hash.slice(1);
 if(['problem','growth','evidence','limits','learner-07'].includes(route)){location.replace('framework.html#'+route);return}
 if(!['projects','portfolio','system','reviews'].includes(route))route='learner';
 systemMode=['system','reviews'].includes(route);
 if(editor.open)editor.close();
 course=state.courses.find(c=>c.id===state.active)||state.courses[0];projects=course.projects;dimension=-1;
 document.title='Growth Signal · '+({learner:'My learning',projects:'Project log',portfolio:'Portfolio',system:'System overview',reviews:'Project reviews'}[route]);

 for(const [el,active] of [[$('learn'),!systemMode],[$('manage'),systemMode]]){if(active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')}
 $('tabs').innerHTML=(systemMode?[['system','Overview'],['reviews','Reviews ('+pending().length+')']]:[['learner','My learning'],['projects','Projects'],['portfolio','Portfolio']]).map(([id,title])=>`<a href="#${id}" ${id===route?'aria-current="page"':''}>${title}</a>`).join('')+'<a href="framework.html">Framework</a>';
 $('cohortPanel').hidden=route!=='system';chartWatch.disconnect();
 if(systemMode)manager();else if(route==='portfolio')portfolio();else learnerDashboard();
 if($('criterion')){
  $('criterion').onchange=()=>{dimension=Number($('criterion').value);renderPlot()};
  chartWatch.observe($('progressChart'));renderPlot();
 }
 renderArt();
}
window.addEventListener('resize',renderArt);
window.addEventListener('hashchange',()=>{if(location.hash==='#main')return;render();scrollTo({top:0,behavior:'instant'});$('main').focus({preventScroll:true})});
function progressTable(){
 const rows=projects.map((p,i)=>[labelOf(p,i),...p.matches.map(m=>m.score??'—'),value(projectMean(p))]);
 $('tableTitle').textContent='Project scores';
 $('tableContent').innerHTML='<p>Scores are out of five. A dash means there is insufficient evidence.</p><div class="wide">'+table(['Project',...course.labels.map(esc),'Mean'],rows,'All project scores')+'</div>';
 $('tables').showModal()
}
function csv(){
 const rows=[['Project','Date','Status',...course.labels,'Mean','Change from baseline','Applied at work','Practice quality'],...projects.map(p=>[p.title,p.date,p.status,...p.matches.map(m=>m.score??''),value(projectMean(p)),delta(projectMean(p),projectMean(projects[0])),p.applied?'Yes':'No',p.quality||''])];
 const content=rows.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/csv'}));a.download='growth-signal-scores.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
