'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,s=19)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const uid=()=>crypto.randomUUID();
const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const storageKey='growthsignal.v3';
const editor=$('editor');
function fresh(){
 return {dataset:4,profiles:academy.map(makeProfile),active:7,large:false,contrast:false,ai:true,drafts:{},legacy:[]}
}
function migrate(old){
 const s=fresh(),owner=s.profiles[0];
 for(const k of ['large','contrast','ai'])s[k]=old[k]??s[k];
 for(const entry of old.courses||[]){
  if(!entry.demo)owner.courses.push({...entry,projects:undefined,day:null});
  for(const p of entry.projects.filter(p=>!p.seed)){
   // Old course-specific marks are retained for reference and never mixed into the common rubric.
   s.legacy.push({...p,course:entry.title})
  }
 }
 return s
}
let storageOK=true,state;
try{
 const stored=localStorage.getItem(storageKey),previous=localStorage.getItem('growthsignal.v2');
 state=stored?upgradeDemo(JSON.parse(stored)):previous?migrate(JSON.parse(previous)):fresh()
}catch{state=fresh();storageOK=false}
let course,projects,route,systemMode,toastTimer,dimension=-1,report;
let range='all',from='',to='',customFrom='',customTo='';
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',4500);
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state));storageOK=true}
 catch{storageOK=false;toast('Browser storage is full or unavailable. These changes last only in this tab.')}
}
const value=(n,d=1)=>n==null?'—':fmt(n,d);
const signed=(n,d=1)=>n==null?'—':(n>0?'+':'')+fmt(n,d);
const delta=(n,b)=>n==null||b==null?'—':signed(n-b);
const deltaLabel=(n,b)=>n==null||b==null?'No comparable score':delta(n,b)+' vs first project';
const go=dest=>{if(location.hash==='#'+dest)render();else location.hash=dest};
const pending=()=>state.profiles.flatMap(c=>c.projects.filter(p=>p.status==='In review').map(p=>[c,p]));
const activeLearner=()=>identity(course);
function applyPrefs(){
 document.documentElement.classList.toggle('large',state.large);
 document.body.classList.toggle('strong',state.contrast)
}
function button(txt,action,style='outline',glyph=''){return `<button type="button" class="${style}" data-action="${action}">${glyph?icon(glyph):''}${esc(txt)}</button>`}
function headline(title,actions=''){
 return `<div class="row headline"><div><h1>${title}</h1><p>${systemMode?'All profiles in this browser · Organisation demo':`${button(course.title,'profiles','who','person')} · ${profileBio(course).role} · ${tenure(course)} · ${button("View profile","bio:"+course.id,"linkBtn")}`}</p></div><div class="actions">${actions}</div></div>${storageOK?'':'<p class="warn">Browser storage unavailable. Changes last only in this tab.</p>'}`
}
function metrics(list){return `<div class="metrics">${list.map(([caption,n,suffix])=>`<div><span>${caption}</span><strong>${n}</strong> ${suffix?`<small>${suffix}</small>`:''}</div>`).join('')}</div>`}
function calendar(){
 return `<div class="range"><div class="switch" role="group" aria-label="Date range">${[['all','All time'],['30','30 days'],['14','14 days'],['custom','Custom']].map(([v,t])=>`<button data-action="range:${v}" aria-pressed="${range===v}">${t}</button>`).join('')}</div><span>${displayDay(from)} – ${displayDay(to)}</span></div>`
}
function dates(){
 const earliest=state.profiles.flatMap(c=>[...historyOf(c),...c.courses].map(p=>p.day).filter(Boolean)).sort()[0]||dateKey();
 to=range==='custom'?customTo:dateKey();
 from=range==='custom'?customFrom:range==='all'?earliest:offsetDay(to,1-Number(range));
}
function banner(){
 const team=systemMode,first=report.people[0],events=report.events,has=events.length>0;
 const people=report.people.length;
 const cards=team?
 [['Academy score',value(report.score,2),'/ 5'],['Matched growth',signed(report.improvement,2),report.paired.length+' people'],['Score coverage',report.covered.length,'of '+people],['Assessments',events.length,'in period']]:
 [['AI competency',value(first.score),'/ 5'],['First to last',signed(report.improvement),'in period'],['Assessments',events.length],['Applied at work',new Set(events.filter(p=>p.applied).map(p=>p.root)).size,'projects']];
 return `<section class="banner"><canvas id="landscape" aria-hidden="true"></canvas>
 <div class="courseLine"><div class="label">${icon('trend',17)} ${team?'AI competency · Academy':'AI competency · Individual'} · ${displayDay(to)}</div>${button('How scoring works','method','linkBtn')}</div>
 ${metrics(cards)}
 <p class="snapshot">${team?`${people-report.assessed} without assessed work · ${report.assessed-report.covered.length} with partial evidence · ${report.active} assessed in period`:!first.events.length?'Start with a work sample to establish your baseline.':!has?'No assessment in this period. The last demonstrated scores are shown.':`Latest evidence · ${displayDay(events.at(-1).day)} · ${esc(events.at(-1).title)}`}</p></section>`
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
const measureNames=['Competency score',...criteria,'Project mean'];
const labelMetric=()=>dimension===-2?'Project mean':dimension===-1?'Competency score':criteria[dimension];
function graphBox(){
 return `<article class="panel growthBox"><div class="row"><h3>${systemMode?'Organisation trend':'Growth over time'}</h3>${button('Data table','data','tablebtn','table')}</div>
 <div class="chartTools"><label class="selectWrap"><span class="sr">Choose a measure</span><select id="criterion">${[-1,0,1,2,3,4,-2].map((k,i)=>`<option value="${k}" ${k===dimension?'selected':''}>${measureNames[i]}</option>`).join('')}</select></label><span id="change"></span></div>
 <div id="progressChart"></div><div id="chartNote" class="note"></div></article>`
}
const chartWatch=new ResizeObserver(()=>renderPlot());
function renderPlot(){
 const el=$('progressChart');if(!el)return;
 const series=trendFor(report,dimension);
 const w=el.clientWidth,h=w<420?214:228,L=32,R=w-32;
 if(w<80)return;
 const lectures=systemMode?[]:course.courses.filter(c=>!c.archived&&c.day&&(route==='portfolio'||c.day>=from&&c.day<=to));
 const days=unique([...series.map(s=>s.day),...lectures.map(c=>c.day)]).sort();
 const x=day=>days.length===1?(L+R)/2:L+(R-L)*(Date.parse(day)-Date.parse(days[0]))/(Date.parse(days.at(-1))-Date.parse(days[0]));
 const y=a=>16+(5-a)*(h-54)/4;
 const nums=series.filter(d=>d.score!=null);
 $('change').textContent=nums.length>1?signed(nums.at(-1).score-nums[0].score,2)+' across dates':'';
 $('chartNote').innerHTML=`${dimension===-2?'Each complete assessment counts once. Select a date to inspect the projects.':systemMode? (nums.length?'Contributors at start and end · '+nums[0].n+' and '+nums.at(-1).n+'. ':'')+'Select a point to inspect assessments.':'Select a point to inspect that day’s assessments.'}`;
 if(!series.length){el.innerHTML='<div class="noData">No project assessments in this date range.</div>';$('chartNote').textContent='Choose a wider period or log a project.';return}
 let svg=`<defs><linearGradient id="blueShade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2454ff" stop-opacity=".19"/><stop offset="100%" stop-color="#2454ff" stop-opacity=".01"/></linearGradient></defs>`;
 for(let a=1;a<=5;a++)svg+=`<text x="5" y="${y(a)+4}">${a}</text><path d="M${L} ${y(a)} H${R}" stroke="#d6deeb" stroke-dasharray="3 4"/>`;
 const parts=[];
 series.forEach(({day,score},i)=>{if(score!==null){if(i===0||series[i-1].score==null)parts.push([]);parts.at(-1).push([x(day),y(score)])}});
 for(const points of parts){
  const d='M'+points.map(p=>p.join(' ')).join(' L');
  svg+=`<path d="${d} V${y(1)} H${points[0][0]}Z" fill="url(#blueShade)"/><path d="${d}" stroke="#204dea" stroke-width="3" fill="none" stroke-linejoin="round"/>`
 }
 const marks=unique(lectures.map(c=>c.day));
 for(const day of marks)svg+=`<path d="M${x(day)} 8 V${y(1)}" stroke="#6e7fae" stroke-dasharray="4 5"/><path d="M${x(day)} 7l5 5 -5 5 -5 -5z" fill="#455887"/>`;
 let prev=-100;
 series.forEach(({day,score:v,n,batch},i)=>{
  const name=displayDay(day,false),xx=x(day);
  if(i===series.length-1||xx-prev>=56&&x(series.at(-1).day)-xx>=56){svg+=`<text x="${xx}" text-anchor="middle" y="${h-9}">${name}</text>`;prev=xx}
  const rad=Math.min(6,Math.max(2,(R-L)/series.length/6));
  if(v!==null)svg+=`<circle cx="${xx}" cy="${y(v)}" r="${rad}" stroke-width="2.5" stroke="#204dea" fill="${i===series.length-1?'#204dea':'white'}"/>`;
  const l=i?Math.min(18,(xx-x(series[i-1].day))/2):18,r=i===series.length-1?18:Math.min(18,(x(series[i+1].day)-xx)/2);
  svg+=`<g class="point" tabindex="0" role="button" aria-label="${displayDay(day)}, ${value(v,2)}, ${batch.length} assessment${batch.length===1?'':'s'}"><rect x="${xx-l}" y="0" width="${l+r}" height="${h}" fill="transparent"/><path d="M${xx} 8V${y(1)}" stroke="#204dea" opacity="0" stroke-dasharray="3 2"/></g>`
 });
 el.innerHTML=`<div class="plot"><svg role="group" aria-label="${labelMetric()} by assessment date" viewBox="0 0 ${w} ${h}">${svg}</svg><div class="tooltip" hidden></div></div>`;
 if(lectures.length)$('chartNote').innerHTML+=`<div class="pinsList">${lectures.map(c=>button('◆ '+displayDay(c.day,false)+' · '+c.title,'detail:'+c.id,'eventLink')).join('')}</div>`;
 const tip=el.querySelector('.tooltip');
 all('.point').forEach((g,i)=>{
  const s=series[i];
  g.onmouseenter=g.onfocus=()=>{tip.textContent=displayDay(s.day)+' · '+value(s.score,2)+' / 5 · n = '+s.n;tip.hidden=false;tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(s.day)-45))+'px'};
  g.onblur=g.onmouseleave=()=>tip.hidden=true;
  g.onclick=()=>dayView(s.day);
  g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}if(e.key==='Escape')tip.hidden=true};
 });
}
function skills(){
 const who=report.people[0];
 return `<article class="panel skills"><div class="row"><h3>${systemMode?'Competency profile':'AI competency pillars'}</h3>${button('Rubric','rubric','tablebtn','list')}</div>
 <p class="muted">${systemMode?'Mean score and share at level 4 or higher':'Most recent evidence for each pillar'}</p>
 ${report.skills.map(({name,avg,count,atTarget},i)=>`<button class="skill" data-action="skill:${i}"><span>${name}</span><b>${value(avg,systemMode?2:1)}</b><span class="meter"><span style="width:${(avg||0)*20}%"></span></span><small>${systemMode?(count?Math.round(100*atTarget/count)+'%':'—'):who.latest[i]?displayDay(who.latest[i].day,false):'—'}</small></button>`).join('')}
 <p class="note">${systemMode?'Select a competency to explore its trend.':'Select a pillar to see your progress.'}</p></article>`
}
function projectRows(pairs,review=false){
 return pairs.map(([c,p])=>{
  const avg=projectMean(p),total=p.matches.filter(m=>m.score!=null).length;
  return `<button class="projectRow" data-action="${review?'review:'+p.id:p.root&&projects.find(item=>item.id===p.root)?.logged!==p.logged?evidenceAction(p):'project:'+p.id}"><span class="paper">${icon('doc',22)}</span><span><b>${esc(p.title)}</b><small>${esc(review?c.title+' · ':'')}${displayDay(p.day)}${p.applied?' · Applied at work':''}${p.history?.length?' · '+(p.history.length+1)+' versions':''}</small></span><span class="status">${esc(p.status)}</span><span class="num">${value(avg)}<small>${total}/5 pillars</small></span></button>`
 }).join('')
}
const periodProjects=()=>route==='portfolio'?projects:[...new Map(report.events.map(p=>[p.root,p])).values()].sort(chron);
function logPanel(short){
 const ordered=periodProjects().slice().reverse();
 return `<article class="panel section"><div class="row"><h3>${short?'Recent projects':'Projects'} · ${ordered.length}</h3>${short?'<a class="linkBtn" href="#projects">View project log</a>':button('Download CSV','csv','tablebtn')}</div>
 ${projectRows((short?ordered.slice(0,3):ordered).map(p=>[course,p]))||'<p class="note">No projects in this period.</p>'}</article>`;
}
function coaching(){
 const p=projects.findLast(p=>p.status==='Revision requested');
 const g=course.goal,progress=milestones(course,g,dateKey());
 const {achieved,remaining,hits}=progress;
 return `${p?`<article class="coach"><b>Revision requested</b><p>${esc(p.feedback)}<br><small>${p.seed?esc(p.validator)+" · Synthetic":"Local review simulation"}</small></p>${button('Revise project','revise:'+p.id,'outline')}</article>`:''}
 <article class="coach goal"><span class="paper">${icon(achieved?'seal':'trend',24)}</span><div><div class="label">${achieved?'Goal achieved':'My next milestone'} · ${Math.min(hits.length,g.count)} of ${g.count} projects · All time</div>
 <h3>${criteria[g.index]} · Level ${g.level} or higher</h3><p>${achieved?'You have demonstrated this skill across multiple projects. Choose your next challenge.':prompts[g.index]+' '+remaining+' more qualifying project'+(remaining===1?'':'s')+' to reach your goal.'}</p>
 <div class="ticks" aria-hidden="true">${Array.from({length:g.count},(_,i)=>'<i class="'+(i<hits.length?'hit':'')+'"></i>').join('')}</div>
 </div>${button(achieved?'Set next goal':'Edit goal','goal','outline')}</article>`
}
function courseList(){
 const training=course.courses.filter(c=>!c.archived).sort((a,b)=>(b.day||'').localeCompare(a.day||''));
 return `<article class="panel section"><div class="row"><h3>Course history</h3>${button('Add course','newCourse','tablebtn','plus')}</div><p class="muted">Courses mark learning opportunities on the timeline. Only assessed project work changes competency scores.</p>
 ${training.map(c=>`<button class="courseItem" data-action="detail:${c.id}"><span class="paper">${icon('book')}</span><span><b>${esc(c.title)}</b><small>${displayDay(c.day)} · ${projects.filter(p=>p.courseId===c.id).length} linked project${projects.filter(p=>p.courseId===c.id).length===1?'':'s'}</small></span><span class="linkBtn">Details</span></button>`).join('')}</article>`
}
function learnerDashboard(){
 $('heading').innerHTML=headline(route==='projects'?'Project log':'My learning',button('Switch learner','profiles','outline','person')+button('Add course','newCourse','outline','book')+button('Log project','newProject','primary','plus'));
 const prior=state.active===7&&state.legacy.length?`<article class="panel section"><h3>Earlier course work</h3><p>Older course-specific scores stay outside the shared rubric. Reassess a sample to bring it into this record.</p>${state.legacy.map((p,i)=>button(p.title+' · Reassess','prior:'+i,'courseItem')).join('')}</article>`:'';
 $('page').innerHTML=calendar()+(route==='projects'?logPanel(false)+practiceBlock()+courseList()+prior:banner()+(!projects.length?`<div class="panel empty"><h3>Start with a project</h3><p>Paste a work sample to set a baseline. You can add a course later.</p>${button('Log baseline','newProject','primary','plus')}</div>`:`<div class="columns learnerGrid">${graphBox()}${skills()}</div>`)+signalCard(report.people[0])+coaching()+logPanel(true)+courseList()+prior)
}
function practiceBlock(){
 return `<article class="panel section"><h3>Practice and application</h3><p class="muted">Practice quality and workplace use are self-reported. Neither changes the score.</p>${table(['Project','Practice quality','Applied at work?'],periodProjects().map(p=>[esc(p.title),p.quality||'—',p.applied?'Yes':'No']),'Practice indicators')}</article>`
}
function portfolio(){
 const events=report.events,first=events[0],last=events.at(-1);
 const excerpt=p=>p.seed?p.raw.split('\n\nAI working notes')[0]:p.raw;
 $('heading').innerHTML=headline('Growth portfolio',button('Log project','newProject','outline','plus')+(last?button('Print portfolio','print','primary','print'):''));
 $('page').innerHTML=`<section class="panel folio"><div class="label">${esc(activeLearner())} · ${last?.seed?'Synthetic example':'Local record'}</div><h2>AI competency portfolio</h2>${!last?'<p>Log your first project to start a portfolio.</p>':`<div class="pair samples">${[first,last].map((p,j)=>j&&first===last?'<article><h3>Next project</h3><p>Save another project to compare it with your baseline.</p></article>':`<article><div class="row"><b>${j?'Latest':'First project'} · ${displayDay(p.day)}</b><strong>${value(projectMean(p))} / 5</strong></div><h3>${esc(p.title)}</h3><blockquote>${esc(excerpt(p).slice(0,440)||'Synthetic scores only. The original work sample is unavailable.') }${excerpt(p).length>440?'…':''}</blockquote>${button('Inspect evidence','record:'+p.owner+':'+Date.parse(p.logged)+':'+p.root,'linkBtn')}</article>`).join('')}</div><div class="columns learnerGrid">${graphBox()}<article class="panel reviewNote"><h3>${esc(last.status)}</h3><p>${esc(last.feedback||'This work has no supervisor feedback yet.')}</p><small>${last.seed&&last.status==='Validated'?esc(last.validator)+' · Synthetic validation':last.feedback?'Local reviewer simulation · Identity unverified':'Learner record'}</small>${last.seed&&last.status==='Validated'?'<small>Use Print portfolio to share this example.</small>':''}</article></div>`}</section>`+signalCard(report.people[0])+logPanel(false)
}

function roster(){
 return `<article class="panel section"><div class="row"><h3>Workforce by AI pillar</h3>${button('Download CSV','csv','tablebtn','table')}</div><p class="muted">Latest evidence through ${displayDay(to)}, including provisional scores. Select a name for the development plan or a score for its source. Growth compares the first and last assessment dates in the selected period.</p><div class="wide"><table class="matrix"><thead><tr><th scope="col">Learner</th>${criteria.map(s=>`<th scope="col">${s}</th>`).join('')}<th scope="col">Mean</th><th scope="col">Growth</th><th scope="col">Last assessed</th></tr></thead><tbody>
 ${report.people.map(x=>`<tr><th scope="row"><button class="who" data-action="bio:${x.profile.id}">${esc(x.profile.title)}</button><small>${profileBio(x.profile).role} · ${profileBio(x.profile).years} yr</small></th>${x.scores.map((v,i)=>`<td>${v?`<button class="level l${v}" data-action="history:${x.profile.id}:${i}" aria-label="${x.profile.title}, ${criteria[i]}, level ${v}">${v}</button>`:'—'}</td>`).join('')}<td><b>${value(x.score)}</b></td><td>${report.paired.includes(x)?delta(x.score,x.first.score):'—'}</td><td>${x.events.length?displayDay(x.events.at(-1).day):'—'}</td></tr>`).join('')}
 </tbody></table></div><p class="note">The academy target is level 4 or above in every pillar. Missing evidence stays blank. A high mean alone cannot meet the target.</p></article>`
}
function academyInsight(){
 const ready=report.covered.filter(levelReady).length;
 const actions=[
 'Run a task selection clinic. Ask each learner to justify one use of AI and one decision to keep with a person.',
 'Pair learners to test a prompt on two different cases and compare their revisions.',
 'Give the group a flawed AI summary and ask for a correction log checked against source records.',
 'Have each learner redact a sample and nominate a reviewer before sharing an AI output.',
 'Ask each team to compare time and rework on a task before and after introducing AI.'
 ];
 const priority=report.skills.filter(s=>s.count).sort((a,b)=>a.atTarget/a.count-b.atTarget/b.count||a.avg-b.avg)[0];
 const n=report.events.filter(p=>projectMean(p)!=null).length;
 return `<div class="analysisPair"><article class="panel"><div class="label">Workforce transformation</div><h3>${ready} of ${report.people.length} meet all five targets</h3><div class="peopleDots">${report.people.map(x=>`<button class="${levelReady(x)?'ready':''}" data-action="bio:${x.profile.id}" aria-label="${x.profile.title} · ${levelReady(x)?'Meets target':x.score==null?'Insufficient evidence':'Developing'}">${initials(x.profile)}</button>`).join('')}</div>
 <p>${priority?`${priority.count-priority.atTarget} of ${priority.count} assessed learners are below level 4 in <b>${priority.name}</b>. ${priority.atTarget<priority.count?actions[criteria.indexOf(priority.name)]:'Invite learners to demonstrate these skills on a harder task.'}`:'No assessed work by this date.'}</p></article>
 <article class="panel"><div class="label">Project quality · Selected period</div><h3>${value(report.projectScore,2)} / 5 across ${n} complete assessments</h3><p>${report.events.length-n} partial assessments. Each complete assessment counts once here, including reassessments. The organisation score gives each learner equal weight.</p>${button('Inspect dated assessments','assessments','linkBtn')}</article></div>`
}
function manager(){
 const queue=pending(),local=state.profiles.flatMap(c=>c.projects.filter(p=>!p.seed&&p.status!=='In review').map(p=>[c,p])).sort((a,b)=>chron(b[1],a[1]));
 const reviews=route==='reviews';
 $('heading').innerHTML=headline(reviews?'Project reviews':'Academy overview',reviews?button('Academy overview','system'):button('Review queue ('+queue.length+')','reviews','primary','list'));
 $('page').innerHTML=reviews?`<article class="panel"><h3>Awaiting review · ${queue.length}</h3><p class="muted">Check the supporting passages and rate each AI pillar. A review adds a dated assessment to the correct learner’s history.</p>${queue.length?projectRows(queue,true):'<div class="empty"><p>No pending reviews. Submit a project from the learner view to try the review process.</p><a class="outline" href="#learner">Open learner view</a></div>'}</article>
 <article class="panel section"><h3>Other local projects</h3>${local.length?projectRows(local,true):'<p class="muted">New projects will appear here.</p>'}</article>`:
 calendar()+banner()+`<div class="columns learnerGrid">${graphBox()}${skills()}</div>`+signalTeam()+roster()+academyInsight()+`<article class="panel section"><h3>Interventions and follow-up</h3><p class="muted">Each course shows its target pillar on the last complete project before training and the first different, explicitly linked complete project afterwards. The earlier project may predate this period. Courses without a target use the project mean. Open a date to inspect the work. Differences cannot establish a course effect.</p>${interventions()}</article>`
}
function render(){
 applyPrefs();
 route=location.hash.slice(1);
 if(['problem','growth','evidence','limits','learner-07'].includes(route)){location.replace('framework.html#'+route);return}
 if(!['projects','portfolio','system','reviews'].includes(route))route='learner';
 systemMode=['system','reviews'].includes(route);
 if(editor.open)editor.close();
 course=state.profiles.find(c=>c.id===state.active)||state.profiles[0];projects=course.projects;
 dates();
 report=summary(systemMode?state.profiles:[course],route==='portfolio'?'0001-01-01':from,route==='portfolio'?dateKey():to);
 document.title='Growth Signal · '+({learner:'My learning',projects:'Project log',portfolio:'Portfolio',system:'Academy overview',reviews:'Project reviews'}[route]);
 for(const [el,active] of [[$('learn'),!systemMode],[$('manage'),systemMode]]){if(active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')}
 $('tabs').innerHTML=(systemMode?[['system','Overview'],['reviews','Reviews ('+pending().length+')']]:[['learner','My learning'],['projects','Projects'],['portfolio','Portfolio']]).map(([id,title])=>`<a href="#${id}" ${id===route?'aria-current="page"':''}>${title}</a>`).join('')+'<button class="navRubric" data-action="rubric">AI rubric</button>';
 chartWatch.disconnect();
 if(systemMode)manager();else if(route==='portfolio')portfolio();else learnerDashboard();
 if($('criterion')){
  $('criterion').onchange=()=>{dimension=Number($('criterion').value);renderPlot()};
  chartWatch.observe($('progressChart'));renderPlot();
 }
 renderArt();
}
window.addEventListener('resize',renderArt);
window.addEventListener('hashchange',()=>{if(location.hash==='#main')return;dimension=-1;render();scrollTo({top:0,behavior:'instant'});$('main').focus({preventScroll:true})});
function progressTable(){
 const rows=trendFor(report,dimension).map(p=>[displayDay(p.day),value(p.score,2),p.n,p.batch.length]);
 $('tableTitle').textContent=labelMetric();
 $('tableContent').innerHTML='<p>Daily snapshots in Singapore time. The contributor count excludes missing scores.</p><div class="wide">'+table(['Assessment date','Mean','Contributors','Assessments'],rows,'Scores by date')+'</div>';
 $('tables').showModal()
}
function csv(){
 const ratings=new Map(report.people.map(x=>[x.profile.id,signalLabels[practical(x).key]]));
 const rows=[['Learner ID','Project ID','Learner','Role','Years in organisation','Project','Assessment date (SGT)','Logged (UTC)','Method','Status',...criteria,'Project mean','Course','Course date','Applied at work','Practice quality','Comparable review','Practical significance (learner in period)','Range start','Range end'],...report.events.map(p=>{
  const owner=state.profiles.find(c=>c.id===p.owner),bio=profileBio(owner),linked=owner.courses.find(c=>c.id===p.courseId);
  return [names(owner.id),p.root,owner.title,bio.role,bio.years,p.title,p.day,p.logged,p.method,p.status,...p.matches.map(m=>m.score??''),projectMean(p)==null?'':value(projectMean(p),2),linked?.title||'',linked?.day||'',p.applied?'Yes':'No',p.quality||'',p.comparable?'Yes':'No',ratings.get(p.owner),from,to]
 })];
 const content=rows.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/csv'}));a.download='academy-assessments.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function dayView(day){
 const selected=report.events.filter(p=>!day||p.day===day);
 modal(day?displayDay(day):'Dated assessments',`<p>${selected.length} assessments. A dash indicates a partial project. The organisation trend uses the last available evidence for each pillar as of that date.</p>`+selected.slice().reverse().map(p=>`<button class="courseItem" data-action="record:${p.owner}:${Date.parse(p.logged)}:${p.root}"><span><b>${namesFor(p.owner)} · ${esc(p.title)}</b><small>${displayDay(p.day)} · ${esc(p.method)}</small></span><b>${value(projectMean(p))}</b></button>`).join(''))
}
const namesFor=id=>state.profiles.find(c=>c.id===Number(id)).title;
function recordView(p){
 modal(p.title,`<p>${namesFor(p.owner)} · Assessed ${displayDay(p.day)} · ${esc(p.method)}</p><small>Logged ${sgTime(p.logged)}</small>${projectContext(p)}${rawPreview(p.raw)}${p.matches.map((m,i)=>`<section class="match"><b>${criteria[i]} · ${value(m.score)} / 5</b><p>${esc(m.quote||'No evidence')}</p><small>${esc(m.reason)}</small></section>`).join('')}${p.feedback?`<p>${esc(p.feedback)}<br><small>${p.seed?esc(p.validator)+" · Synthetic":"Local review simulation"}</small></p>`:''}`,button('View profile','bio:'+p.owner,'outline'))
}
function showProfile(c){
 const b=profileBio(c),person=report.people.find(p=>p.profile.id===c.id)||summary([c],from,to).people[0];
 modal(c.title,`<p>${b.role} · ${tenure(c)}</p><h3>${b.transition}</h3><p>${b.context}</p><p><b>Strengths</b><br>${b.strength}</p><p><b>Academy support plan</b><br>${b.support}</p><div class="label">Through ${displayDay(route==='portfolio'?dateKey():to)}</div>${table(['AI pillar','Level','Evidence date'],criteria.map((k,i)=>[k,value(person.scores[i]),person.latest[i]?displayDay(person.latest[i].day):'—']),'Demonstrated skills')}<p>${person.events.length} assessments · ${c.courses.filter(k=>!k.archived&&k.day&&k.day<=(route==='portfolio'?dateKey():to)).length} interventions</p><h3>Practical significance</h3>${chip(practical(person))}<p>${practical(person).reason}</p><h3>Evidence history</h3>${person.events.slice().reverse().map(p=>`<button class="courseItem" data-action="profileRecord:${c.id}:${Date.parse(p.logged)}:${p.root}"><span>${esc(p.title)}<small>${displayDay(p.day)} · ${esc(p.method)}</small></span><b>${value(projectMean(p))}</b></button>`).join('')||'<p>No evidence through this date.</p>'}`,button('All profiles','profiles')+button('Open learner','person:'+c.id,'primary'))
}
function profiles(){
 modal('Choose a learner','<p>Each profile has a separate portfolio and goal. All five contribute to the academy view.</p>'+state.profiles.map(c=>`<button class="courseItem" data-action="person:${c.id}"><span class="badge">${initials(c)}</span><span><b>${c.title}</b><small>${profileBio(c).role} · ${tenure(c)}</small></span>${buttonLabel(c)}</button>`).join(''))
}
const buttonLabel=c=>c.id===state.active?'<b class="blue">Selected</b>':'';
function method(){
 modal('How scoring works',`<p>Each project is assessed on five AI pillars. Read the supporting passages and check whether they meet the rubric. A missing passage leaves that pillar unassessed.</p><h3>Individual</h3><p>The latest recorded demonstration of each pillar counts, through the end date. All five are required for a mean. Partial projects update only the pillars they demonstrate.</p><h3>Organisation</h3><p>Each learner with a complete profile counts once. A project mean instead counts every complete assessment, including reassessments. Saved scores count immediately, including self-assessments and work awaiting review. A confirmed review adds a new dated record.</p><h3>Time and growth</h3><p>All dates use Singapore time. Each trend point is a daily snapshot. Matched growth compares the first and last snapshots in the period for each person with two or more assessment dates and complete scores at both points. We then average those changes. Different coverage can change a group average.</p><p>Courses carry no points. Goals count distinct projects. These five fictional profiles illustrate an internal academy framework, not a validated qualification.</p>`,button('Practical significance','rules')+button('View AI rubric','rubric','primary'))
}
function renderRubric(){
 $('anchors').innerHTML=criteria.map((n,i)=>`<details ${i===0?'open':''}><summary>${n}</summary><p>${objectives[i]}</p><ol>${rubric[i].map(v=>`<li>${v}</li>`).join('')}</ol></details>`).join('')
}
function goalForm(){
 const g=course.goal;
 const list=(id,name,items,v)=>`<label class="field">${name}<select id="${id}">${items.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('')}</select></label>`;
 modal('Set a personal goal',`<p>${course.title} · Choose a skill to practise repeatedly. Each project counts once, at its latest assessment. Courses never earn points.</p>`+list('targetSkill','AI pillar',criteria.map((n,i)=>[i,n]),g.index)+list('targetLevel','Minimum level',[2,3,4,5].map(n=>[n,n+' / 5']),g.level)+list('targetCount','Distinct projects',[2,3,4,5,6].map(n=>[n,n+' projects']),g.count),button('Save goal','saveGoal','primary'))
}
