'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,s=19)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const uid=()=>crypto.randomUUID();
const today=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const storageKey='growthsignal.v3';
const editor=$('editor');
function fresh(){
 return {dataset:5,profiles:academy.map(makeProfile),active:7,large:false,contrast:false,ai:true,drafts:{},legacy:[]}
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
let storageOK=true,state,readFailed=false;
try{
 const stored=localStorage.getItem(storageKey),previous=localStorage.getItem('growthsignal.v2');
 state=stored?upgradeDemo(JSON.parse(stored)):previous?migrate(JSON.parse(previous)):fresh();
 for(const profile of state.profiles)profile.projects.forEach(prepareOrigin)
}catch{state=fresh();storageOK=false;readFailed=true}
let course,projects,route,systemMode,toastTimer,dimension=-1,report;
let range='all',from='',to='',customFrom='',customTo='';
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').textContent='',4500);
}
function save(){
 if(readFailed){toast('Existing browser records could not be opened. Changes stay in this tab to protect those records.');return}
 try{localStorage.setItem(storageKey,JSON.stringify(state));storageOK=true}
 catch{storageOK=false;toast('Browser storage is full or unavailable. These changes last only in this tab.')}
}
const value=(n,d=1)=>n==null?'—':fmt(n,d);
const signed=(n,d=1)=>n==null?'—':(n>0?'+':'')+fmt(n,d);
const go=dest=>{if(location.hash==='#'+dest){render();$('main').focus();scrollTo(0,0)}else location.hash=dest};
const pending=()=>state.profiles.flatMap(c=>c.projects.filter(p=>!needsOrigin(p)&&p.status==='In review').map(p=>[c,p]));
const activeLearner=()=>identity(course);
function applyPrefs(){
 document.documentElement.classList.toggle('large',state.large);
 document.body.classList.toggle('strong',state.contrast)
}
function button(txt,action,style='outline',glyph=''){return `<button type="button" class="${style}" data-action="${action}">${glyph?icon(glyph):''}${esc(txt)}</button>`}
function originNotice(){
 const count=originEntries().filter(({p})=>needsOrigin(p)).length;
 if(!count)return '';
 return `<div class="originNotice row"><p>${count===1?'1 older project is':count+' older projects are'} excluded from reports until you confirm the source.</p>${button('Check older work','origins','linkBtn')}</div>`
}
function headline(title,actions=''){
 return `<div class="row headline"><div><h1>${title}</h1><p>${systemMode?'System · Five synthetic learners':`${button(course.title,'bio:'+course.id,'who','person')} · ${profileBio(course).role} · ${tenure(course)}`}</p></div><div class="actions">${actions}</div></div>${storageOK?'':'<p class="warn">Browser storage unavailable. Changes last only in this tab.</p>'}${originNotice()}`
}
function calendar(){
 return `<div class="range"><div class="switch" role="group" aria-label="Date range">${[['all','All time'],['30','30 days'],['14','14 days'],['custom','Custom']].map(([v,t])=>`<button data-action="range:${v}" aria-pressed="${range===v}">${t}</button>`).join('')}</div><span>${range==='14'||range==='30'?'Reporting window · ':''}${displayDay(from)} – ${displayDay(to)}</span></div>`
}
function dates(){
 const span=periodBounds(state.profiles,range,customFrom,customTo);
 from=span.from;to=span.to;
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
let plotWidth=0;
const chartWatch=new ResizeObserver(entries=>{
 if(entries[0].target.clientWidth!==plotWidth)renderPlot()
});
function renderPlot(){
 const el=$('progressChart');if(!el)return;
 const series=trendFor(report,dimension);
 const w=el.clientWidth,h=w<420?214:228,L=32,R=w-32;
 if(w<80)return;plotWidth=w;
 const lectures=systemMode?[]:course.courses.filter(c=>!c.archived&&c.day&&(c.day>=from&&c.day<=to));
 const days=unique([...series.map(s=>s.day),...lectures.map(c=>c.day)]).sort();
 const x=day=>days.length===1?(L+R)/2:L+(R-L)*(Date.parse(day)-Date.parse(days[0]))/(Date.parse(days.at(-1))-Date.parse(days[0]));
 const y=a=>16+(5-a)*(h-54)/4;
 const nums=series.filter(d=>d.score!=null);
 $('change').textContent=systemMode&&nums.length>1?signed(nums.at(-1).score-nums[0].score,2)+' change in mean':'';
 $('chartNote').innerHTML=dimension===-2?'Complete reviews by date.':systemMode&&nums.length?
  `Contributors · ${nums[0].n} at the start, ${nums.at(-1).n} at the end. <a href="#framework/scoring">Why growth can differ</a>`:'Select a point to see the reviewed work.';
 if(!nums.length){
  el.innerHTML=`<div class="noData">${series.length?'No reviewed score for this measure.':'No reviewed work in this date range.'}</div>`;
  $('chartNote').textContent=series.length?'Choose another measure or check the missing pillars.':'Choose a wider period or review more work.';
  return
 }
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
  svg+=`<g class="point" tabindex="${i===0?0:-1}" role="button" aria-label="${displayDay(day)}, ${value(v,2)}, ${batch.length} assessment${batch.length===1?'':'s'}"><rect x="${xx-l}" y="0" width="${l+r}" height="${h}" fill="transparent"/><path d="M${xx} 8V${y(1)}" stroke="#204dea" opacity="0" stroke-dasharray="3 2"/></g>`
 });
 el.innerHTML=`<div class="plot"><svg role="group" aria-label="${labelMetric()} by assessment date. Use left and right arrow keys to move, then Enter for details." viewBox="0 0 ${w} ${h}">${svg}</svg><div class="tooltip" hidden></div></div>`;
 if(lectures.length)$('chartNote').innerHTML+=`<div class="pinsList">${lectures.map(c=>button('◆ '+displayDay(c.day,false)+' · '+c.title,'detail:'+c.id,'eventLink')).join('')}</div>`;
 const tip=el.querySelector('.tooltip');
 const points=Array.from(el.querySelectorAll('.point'));
 all('.point').forEach((g,i)=>{
  const s=series[i];
  g.onmouseenter=g.onfocus=()=>{tip.textContent=displayDay(s.day)+' · '+value(s.score,2)+' / 5 · n = '+s.n;tip.hidden=false;tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(s.day)-45))+'px'};
  g.onblur=g.onmouseleave=()=>tip.hidden=true;
  g.onclick=()=>dayView(s.day);
  g.onkeydown=e=>{
   const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:points.length-1}[e.key];
   if(target!=null){e.preventDefault();const next=points[target];if(next){g.tabIndex=-1;next.tabIndex=0;next.focus()}}
   if(['Enter',' '].includes(e.key)){e.preventDefault();g.onclick()}
   if(e.key==='Escape')tip.hidden=true
  };
 });
}
function skills(){
 const who=report.people[0];
 return `<article class="panel skills"><div class="row"><h3>${systemMode?'Competency profile':'AI competency pillars'}</h3>${button('Rubric','rubric','tablebtn','list')}</div>
 <p class="muted">${systemMode?'Mean and share at level 4+ among those assessed':'Latest reviewed level'}</p>
 ${report.skills.map(({name,avg,count,atTarget},i)=>`<button class="skill" data-action="skill:${i}"><span>${name}</span><b>${value(avg,systemMode?2:1)}</b><span class="meter"><span style="width:${(avg||0)*20}%"></span></span><small>${systemMode?(count?Math.round(100*atTarget/count)+'%':'—'):who.latest[i]?displayDay(who.latest[i].day,false):'—'}</small></button>`).join('')}
 </article>`
}
function projectRows(pairs,review=false){
 return pairs.map(([c,p])=>{
  const avg=projectMean(p),total=p.matches.filter(m=>m.score!=null).length;
  return `<button class="projectRow" data-action="${review?'review:'+p.id:p.root&&projects.find(item=>item.id===p.root)?.logged!==p.logged?evidenceAction(p):'project:'+p.id}"><span class="paper">${icon('doc',22)}</span><span><b>${esc(p.title)}</b><small>${p.demo?'Practice example · ':''}${esc(review?c.title+' · ':'')}${displayDay(p.day)}${p.applied?' · Self-reported use':''}${p.history?.length?' · '+(p.history.length+1)+' versions':''}</small></span><span class="status ${reviewed(p)?'reviewed':'provisional'}">${displayStatus(p)}</span><span class="num">${reviewed(p)?value(avg):'—'}<small>${total}/5 pillars</small></span></button>`
 }).join('')
}
const periodProjects=()=>report.people[0].activity;
function logPanel(short){
 const ordered=periodProjects().slice().reverse();
 const practice=projects.filter(p=>p.demo).sort((a,b)=>chron(b,a));
 return `<article class="panel section"><div class="row"><h3>${short&&ordered.length>3?'Recent projects · 3 of '+ordered.length:'Projects · '+ordered.length}</h3>${short?'<a class="linkBtn" href="#portfolio">View Portfolio</a>':csvLink('tablebtn')}</div>
 ${projectRows((short?ordered.slice(0,3):ordered).map(p=>[course,p]))||'<p class="note">No projects in this period.</p>'}${short?'<a class="linkBtn" href="#projects">View project log</a>':''}
 ${practice.length?`<details><summary>Practice examples · All dates (${practice.length})</summary><p class="note">Excluded from scores, comparisons and exports.</p>${projectRows(practice.map(p=>[course,p]))}</details>`:''}</article>`;
}
function coaching(){
 const p=periodProjects().findLast(p=>p.status==='Revision requested'&&projects.some(a=>a.id===p.id&&p.logged===a.logged));
 const g=course.goal,progress=milestones(course,g,to,from);
 const {achieved,remaining,hits}=progress;
 return `${p?`<article class="coach"><b>Revision requested</b><p>${esc(p.seed?profileBio({id:p.owner}).feedback:p.feedback)}<br><small>${p.seed?esc(p.validator)+" · Synthetic":"Local review simulation"}</small></p>${button('Revise project','revise:'+p.id,'outline')}</article>`:''}
 <article class="coach goal"><span class="paper">${icon(achieved?'seal':'trend',24)}</span><div><div class="label">${achieved?'Goal achieved':'My next milestone'} · ${Math.min(hits.length,g.count)} of ${g.count} projects · In period</div>
 <h3>${criteria[g.index]} · Level ${g.level} or higher</h3><p>${achieved?'You have demonstrated this skill across multiple projects. Choose your next challenge.':prompts[g.index]+' '+remaining+' more qualifying project'+(remaining===1?'':'s')+' to reach your goal.'}</p>
 <div class="ticks" aria-hidden="true">${Array.from({length:g.count},(_,i)=>'<i class="'+(i<hits.length?'hit':'')+'"></i>').join('')}</div>
 </div>${button(achieved?'Set next goal':'Edit goal','goal','outline')}</article>`
}
function courseList(){
 const undated=course.courses.filter(c=>!c.archived&&!c.day);
 const training=report.people[0].courses.slice().sort((a,b)=>(b.day||'').localeCompare(a.day||''));
 return `<article class="panel section courseList"><div class="row"><h3>Courses · ${training.length}</h3>${button('Add course','newCourse','tablebtn','plus')}</div>
 <details id="courseHistory"><summary>View course history</summary>
 ${training.length?'':'<p class="note">No courses in this period.</p>'}
 ${undated.length?`<details><summary>Undated courses · ${undated.length}</summary><p class="note">Kept from earlier records. Excluded from date totals.</p>${undated.map(c=>button(c.title,'detail:'+c.id,'courseItem')).join('')}</details>`:''}
 ${training.map(c=>`<button class="courseItem" data-action="detail:${c.id}"><span class="paper">${icon('book')}</span><span><b>${esc(c.title)}</b><small>${displayDay(c.day)} · ${periodProjects().filter(p=>p.courseId===c.id).length} linked project${periodProjects().filter(p=>p.courseId===c.id).length===1?'':'s'}</small></span><span class="linkBtn">Details</span></button>`).join('')}</details></article>`
}
function learnerDashboard(){
 const isLog=route==='projects',x=report.people[0];
 $('heading').innerHTML=(!isLog&&showIntro?exampleIntro():'')+
 headline(isLog?'Evidence log':'Growth',(!showIntro&&!isLog?button("See Jamie's example",'jamie','linkBtn'):'')+button('Switch learner','profiles')+button('Log work evidence','quick'));
 const prior=state.active===7&&state.legacy.length?`<article class="panel section"><h3>Earlier course work</h3><p>Older course-specific scores stay outside the shared rubric. Reassess a sample to bring it into this record.</p>${state.legacy.map((p,i)=>button(p.title+' · Reassess','prior:'+i,'courseItem')).join('')}</article>`:'';
 $('page').innerHTML=calendar()+(isLog?`<a class="linkBtn" href="#learner">Back to Growth</a>`+logPanel(false)+practiceBlock()+courseList()+prior:
 periodSummary()+coaching()+
 `<div class="columns learnerGrid">${graphBox()}${skills()}</div>`+signalCard(x)+logPanel(true)+courseList()+prior)
}
function practiceBlock(){
 return `<article class="panel section"><h3>Self-reported practice</h3><p class="muted">Self-reports do not count as independent evidence.</p>${table(['Project','Practice quality','Reported use'],periodProjects().map(p=>[esc(p.title),p.quality||'—',p.applied?'Reported':'—']),'Practice indicators')}</article>`
}
function roster(){
 return `<article><p class="muted">Select a learner for their plan or a score for the work behind it.</p><div class="wide"><table class="matrix" aria-label="Latest reviewed levels for each learner"><thead><tr><th scope="col">Learner</th>${criteria.map(s=>`<th scope="col">${s}</th>`).join('')}<th scope="col">Mean</th><th scope="col">Growth</th><th scope="col">Last assessed</th></tr></thead><tbody>
 ${report.people.map(x=>`<tr><th scope="row"><button class="who" data-action="bio:${x.profile.id}">${esc(x.profile.title)}</button><small>${profileBio(x.profile).role} · ${profileBio(x.profile).years} yr</small></th>${x.scores.map((v,i)=>`<td data-field="${criteria[i]}">${v?`<button class="level l${v}" data-action="history:${x.profile.id}:${i}" aria-label="${x.profile.title}, ${criteria[i]}, level ${v}">${v}</button>`:'—'}</td>`).join('')}<td data-field="Mean"><b>${value(x.score)}</b></td><td data-field="Growth">${signed(x.growth)}</td><td data-field="Last assessed">${x.events.length?displayDay(x.events.at(-1).day):'—'}</td></tr>`).join('')}
 </tbody></table></div></article>`
}
function academyInsight(){
 const ready=report.covered.filter(levelReady).length,n=report.events.filter(p=>projectMean(p)!=null).length;
 if(!report.covered.length)return '<p>No complete learner profiles in this period.</p>';
 return `<article class="insightSummary"><h3>${ready} of ${report.covered.length} fully assessed learners reached level 4 in every pillar</h3><p>${value(report.projectScore,2)} / 5 across ${countText(n,'complete review')}. ${countText(report.events.length-n,'partial review')}. </p>${button('Inspect dated assessments','assessments','linkBtn')}</article>`
}
function manager(){
 const queue=pending(),local=state.profiles.flatMap(c=>c.projects.filter(p=>!p.seed&&!needsOrigin(p)&&p.status!=='In review').map(p=>[c,p])).sort((a,b)=>chron(b[1],a[1]));
 const reviews=route==='reviews';
 $('heading').innerHTML=headline(reviews?'Project reviews':'What should we do next, and why?',reviews?button('Back to System','system'):button('Review queue · All dates ('+queue.length+')','reviews'));
 $('page').innerHTML=reviews?`<article class="panel"><h3>Awaiting review · ${queue.length}</h3><p class="muted">Reviewer identities are simulated. Check each exact passage before confirming a rating. A review adds a dated assessment to the correct learner’s history.</p>${queue.length?projectRows(queue,true):'<div class="empty"><p>No pending reviews. Submit a project from the learner view to try the review process.</p><a class="outline" href="#learner">Open learner view</a></div>'}</article>
 <article class="panel section"><h3>Other local projects</h3>${local.length?projectRows(local,true):'<p class="muted">New projects will appear here.</p>'}</article>`:
 calendar()+callToAction()+periodSummary()+`<div class="columns learnerGrid">${graphBox()}${skills()}</div>`+
 `<div class="row breakdownHead"><h2>Explore the evidence</h2>${csvLink('tablebtn','table')}</div>
 <details id="byLearner" class="panel breakdown"><summary>Learners and pillar scores · ${report.people.length}</summary>${roster()}${academyInsight()}</details>
 ${signalTeam()}
 <details id="byCourse" class="panel breakdown courseFollow"><summary>Courses and follow-up · ${report.totals.courses}</summary><p>Only matched reviews are shown. An observed change cannot establish a course effect. <a href="#framework/scoring/courses">How pairs are selected</a></p>${interventions()}</details>`
}
function render(){
 if(exportUrl){URL.revokeObjectURL(exportUrl);exportUrl=null}
 applyPrefs();
 route=location.hash.slice(1);
 if(['problem','evidence','limits','learner-07'].includes(route)){location.replace('framework.html#'+route);return}
 if(guideRoute(location.hash))route='framework';
 else if(!['projects','portfolio','system','reviews'].includes(route))route='learner';
 systemMode=['system','reviews'].includes(route);
 if(editor.open)editor.close();
 course=state.profiles.find(c=>c.id===state.active)||state.profiles[0];projects=course.projects;
 dates();
 report=summary(systemMode?state.profiles:[course],from,to);
 document.title='Growth Signal · '+pageNames[route];
 const selected=route==='projects'?'learner':route==='reviews'?'system':route;
 $('tabs').innerHTML=[['learner','Growth'],['portfolio','Portfolio'],['system','System'],['framework','Framework']].map(([id,name])=>`<a href="#${id}" ${selected===id?'aria-current="page"':''}>${id==='framework'?icon('book',17):''}${name}</a>`).join('');
 chartWatch.disconnect();
 if(route==='framework')frameworkPage();else if(systemMode)manager();else if(route==='portfolio')portfolio();else learnerDashboard();
 if(route==='system')bindReceipt();
 if($('criterion')){
  $('criterion').onchange=()=>{dimension=Number($('criterion').value);renderPlot()};
  chartWatch.observe($('progressChart'));renderPlot();
 }
 renderArt();
}
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();$('main').focus();$('main').scrollIntoView()});
window.addEventListener('resize',renderArt);
function periodTable(r){
 return table(['In this period','Total'],[
  ['Reviewed assessments',r.events.length],['Matched learners',r.paired.length+' of '+r.people.length],
  ['Distinct projects',r.totals.activity],['Courses',r.totals.courses],['Coaching notes',r.totals.notes],
  ['Workplace use or decision checks',r.totals.checks]
 ],'Evidence totals for the selected period')
}
function progressTable(){
 const rows=trendFor(report,dimension).map(p=>[displayDay(p.day),value(p.score,2),p.n,p.batch.length]);
 $('tableTitle').textContent=labelMetric();
 $('tableContent').innerHTML='<p>'+timeLabel()+'</p>'+periodTable(report)+'<p>Daily snapshots in Singapore time. The contributor count excludes missing scores.</p><div class="wide">'+table(['Assessment date','Mean','Contributors','Assessments'],rows,'Scores by date')+'</div>';
 $('tables').showModal()
}
// Keep one native download link per report. The browser handles the tap.
let exportUrl=null;
function csvLink(style,glyph=''){
 if(!exportUrl)exportUrl=URL.createObjectURL(new Blob([toCSV(report)],{type:'text/csv;charset=utf-8'}));
 const name=(systemMode?'academy':'learner-'+course.id)+'-'+from+'-to-'+to+'.csv';
 return `<span class="csvActions"><a class="${style}" href="${exportUrl}" download="${esc(name)}">${glyph?icon(glyph):''}Download CSV</a>${button('Copy CSV','copyCSV','linkBtn')}</span>`
}
async function copyCSV(){
 const text=toCSV(report);
 try{
  await navigator.clipboard.writeText(text);
  if(editor.open){
   const copy=editor.querySelector('[data-action="copyCSV"]');
   if(copy){copy.textContent='Copied';setTimeout(()=>copy.textContent='Copy CSV',2500)}
  }else toast('CSV copied.')
 }catch{
  modal('Copy CSV','<p>Automatic copying is unavailable. Select and copy the CSV below.</p><textarea readonly aria-label="CSV for this period" id="csvText" rows="7"></textarea>',button('Close','close','primary'));
  $('csvText').value=text;$('csvText').select()
 }
}
function dayView(day){
 const selected=report.events.filter(p=>!day||p.day===day);
 modal(day?displayDay(day):'Dated assessments',`<p>${countText(selected.length,'assessment')}. A dash indicates a partial project. The competency trend uses each pillar’s latest supported rating within the period up to that date.</p>`+selected.slice().reverse().map(p=>`<button class="courseItem" data-action="record:${p.owner}:${Date.parse(p.logged)}:${p.root}"><span><b>${namesFor(p.owner)} · ${esc(p.title)}</b><small>${displayDay(p.day)} · ${esc(p.method)}</small></span><b>${value(projectMean(p))}</b></button>`).join(''))
}
const namesFor=id=>state.profiles.find(c=>c.id===Number(id)).title;
function recordView(p){
 modal(p.title,`<p>${namesFor(p.owner)} · ${displayStatus(p)} · Simulated review process<br>Recorded ${displayDay(p.day)} · ${esc(p.method)}</p><small>Logged ${sgTime(p.logged)}</small>${reviewContext(p)}${projectContext(p)}${rawPreview(p.raw)}${p.matches.map((m,i)=>`<section class="match"><b>${criteria[i]} · ${value(m.score)} / 5</b><p>${esc(m.quote||'No evidence')}</p><small>${esc(m.reason)}</small></section>`).join('')}${p.feedback?`<p>${esc(p.seed?profileBio({id:p.owner}).feedback:p.feedback)}<br><small>${p.seed?esc(p.validator)+" · Synthetic":"Local review simulation"}</small></p>`:''}`,button('View profile','bio:'+p.owner,'outline'))
}
function showProfile(c){
 const b=profileBio(c),person=report.people.find(p=>p.profile.id===c.id)||summary([c],from,to).people[0];
 modal(c.title,`<p>${b.role} · ${tenure(c)}</p><h3>${b.transition}</h3><p>${b.context}</p><p><b>Strengths</b><br>${b.strength}</p><p><b>Academy support plan</b><br>${b.support}</p><div class="label">${timeLabel()}</div>${table(['AI pillar','Level','Evidence date'],criteria.map((k,i)=>[k,value(person.scores[i]),person.latest[i]?displayDay(person.latest[i].day):'—']),'Demonstrated skills')}<p>${countText(person.events.length,'review')} · ${countText(person.courses.length,'intervention')}</p><h3>Sustained change under the demo rule</h3>${chip(practical(person))}<p class="note">${comparisonLine(practical(person).rows)}</p><p>${practical(person).reason}</p><h3>Evidence history</h3>${person.events.slice().reverse().map(p=>`<button class="courseItem" data-action="profileRecord:${c.id}:${Date.parse(p.logged)}:${p.root}"><span>${esc(p.title)}<small>${displayDay(p.day)} · ${esc(p.method)}</small></span><b>${value(projectMean(p))}</b></button>`).join('')||'<p>No reviewed evidence in this period.</p>'}`,button('All profiles','profiles')+button('Open learner','person:'+c.id,'primary'))
}
function profiles(){
 modal('Choose a learner','<p>Each profile has a separate portfolio and goal. All five contribute to the academy view.</p>'+state.profiles.map(c=>`<button class="courseItem" data-action="person:${c.id}"><span class="badge">${initials(c)}</span><span><b>${c.title}</b><small>${profileBio(c).role} · ${tenure(c)}</small></span>${buttonLabel(c)}</button>`).join(''))
}
const buttonLabel=c=>c.id===state.active?'<b class="blue">Selected</b>':'';
function renderRubric(){
 $('anchors').innerHTML=criteria.map((n,i)=>`<details ${i===0?'open':''}><summary>${n}</summary><p>${objectives[i]}</p><ol>${rubric[i].map(v=>`<li>${v}</li>`).join('')}</ol></details>`).join('')
}
function goalForm(){
 const g=course.goal;
 const list=(id,name,items,v)=>`<label class="field">${name}<select id="${id}">${items.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('')}</select></label>`;
 modal('Set a personal goal',`<p>${course.title} · Choose a skill to practise repeatedly. Each project counts once at its latest review in this period. Courses never earn points.</p>`+list('targetSkill','AI pillar',criteria.map((n,i)=>[i,n]),g.index)+list('targetLevel','Minimum level',[2,3,4,5].map(n=>[n,n+' / 5']),g.level)+list('targetCount','Distinct projects',[2,3,4,5,6].map(n=>[n,n+' projects']),g.count),button('Save goal','saveGoal','primary'))
}
