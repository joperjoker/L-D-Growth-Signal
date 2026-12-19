'use strict';
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const paths={
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 menu:'M3 6H21M3 12H21M3 18H21',close:'M5 5L19 19M5 19L19 5',
 trend:'M3 18L9 11L13 14L21 5M3 22H21',
 seal:'M9 3L12 1L15 3L19 3.8L20 7.5L22 11L20 14L19 18L15 19L12 21L9 19L5 18L4 14L2 11L4 7.5L5 3.8Z M8 11L11 14L16 8',
 list:'M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4',
 table:'M3 4H21V20H3ZM3 10H21M3 15H21M10 10V20',
 person:'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19Q4 14 12 14Q20 14 20 19V21',
 link:'M10 13Q13 16 16 13L20 9A4.5 4.5 0 0 0 14 3L11 6M14 11Q11 8 8 11L4 15A4.5 4.5 0 0 0 10 21L13 18',
 print:'M6 8V3H18V8M6 17H2V8H22V17H18M6 14H18V21H6ZM17 11H18'
};
all('[data-icon]').forEach(el=>{
 const icon=el.dataset.icon,s=icon==='seal'||icon==='person'?24:18;
 el.innerHTML='<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[icon]+'"/></svg>';
});
const nav=$('navigation'),menu=$('menu');
const toggleMenu=open=>{menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open)};
menu.onclick=()=>{toggleMenu(!nav.classList.contains('open'));if(nav.classList.contains('open'))nav.querySelector('a').focus()};
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}});
function scrollSpy(){
 const selected=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3?'limits':all('main>section').filter(el=>el.getBoundingClientRect().top<innerHeight*.34).at(-1)?.id||'problem';
 for(const a of all('nav a'))if(a.hash==='#'+selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',scrollSpy,{passive:true});scrollSpy();
all('[data-dialog]').forEach(b=>b.onclick=()=>{if(b.dataset.dialog==='rubric')renderRubric();$(b.dataset.dialog).showModal()});
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close()}});
const fmt=(n,p=1)=>n.toLocaleString('en-GB',{minimumFractionDigits:p,maximumFractionDigits:p});
const score=n=>fmt(n)+' / 5';
all('[data-avg]').forEach(el=>el.textContent=score(learnerMeans[el.dataset.avg]));
$('gain').textContent='+'+fmt(learnerMeans[6]-learnerMeans[0]);
$('print').onclick=()=>window.print();
$('share').onclick=async()=>{
 const url=new URL(location.href);url.hash='learner-07';url.search='';
 const status=$('shareStatus');
 let copied=false;
 try{await navigator.clipboard.writeText(url.href);copied=true}catch{}
 status.innerHTML='<label>'+(copied?'Link copied. Site access still applies.':'Copy portfolio link')+' <input type="text" readonly></label>';
 const input=status.querySelector('input');input.value=url.href;input.onclick=()=>input.select();
 if(!copied){input.focus();input.select()}
};
// The surface is illustrative. Marker labels use actual scores for the three milestones.
const milestones=[0,3,6];
$('pins').innerHTML=milestones.map(w=>'<button class="pin" aria-pressed="false" aria-label="'+weeks[w]+', Learner 07 mean '+score(learnerMeans[w])+'"><span>'+weeks[w]+'</span><b>'+score(learnerMeans[w])+'</b></button>').join('');
const pins=all('.pin');
pins.forEach(p=>p.onclick=()=>{const open=p.getAttribute('aria-pressed')!=='true';pins.forEach(q=>q.setAttribute('aria-pressed',q===p&&open))});
function terrain(){
 const canvas=$('wave'),ctx=canvas.getContext('2d'), W=canvas.clientWidth,H=canvas.clientHeight;
 const ratio=Math.min(2.5,devicePixelRatio*1.4);
 canvas.width=W*ratio;canvas.height=H*ratio;ctx.scale(ratio,ratio);
 const {sin,cos,PI,exp,pow}=Math;
 const bell=(t,c,s)=>exp(-(((t-c)/s)**2));
 function point(u,t){
  const x=u+(t-.32)*(.235+.059*sin(7*u+4*t));
  const a=.138*bell(u,.205+.076*t,.105+.042*t)*bell(t,.39,.52);
  const b=.295*bell(u,.452-.048*t,.13+.05*t)*bell(t,.3,.48);
  const c=.570*bell(u,.765-.064*t,.142+.057*t)*bell(t,.26,.5);
  const d=.18*bell(u,.615+.19*t,.24)*bell(t,.87,.30);
  const y=.676+.258*t-a-b-c-d+.048*sin(u*12+t*5)*sin(t*5)+.028*cos(16*u+5*t);
  return [x*W,y*H];
 }
 const mesh='#2553fa';
 // Small registration marks and a faint field behind the ridges.
 for(let x=18;x<W;x+=25)for(let y=H*.12;y<H*.87;y+=25){
  ctx.fillStyle='rgba(70,105,208,'+(.22*bell(x/W,.59,.44)*bell(y/H,.5,.43))+')';
  ctx.fillRect(x,y,1.35,1.35)
 }
 for(let n=0;n<=108;n++){
  const t=n/108;
  ctx.beginPath();
  for(let m=0;m<=350;m++){const [x,y]=point(-.15+1.35*m/350,t);ctx.lineTo(x,y)}
  ctx.lineTo(W*1.5,H);ctx.lineTo(-W*.25,H);ctx.closePath();
  ctx.fillStyle='rgba(247,250,255,'+(.12*bell(t,.4,.38))+')';ctx.fill();
  const strength=bell(t,.37,.45);
  ctx.strokeStyle='rgba(37,82,255,'+(.08+.48*strength)+')';
  ctx.lineWidth=.63;ctx.stroke();
  ctx.beginPath();
  for(let m=0;m<218;m++){
   const u=m/175-.14,[x,y]=point(u,t);
   const r=(.57+.58*strength)*Math.min(1,W/600+.2);
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,PI*2)
  }
  ctx.fillStyle='rgba(33,77,246,'+(.24+.72*strength)+')';ctx.fill();
 }
 ctx.globalCompositeOperation='destination-in';
 const fade=ctx.createLinearGradient(0,0,W,0);
 [[0,0],[.06,.12],[.23,1],[.92,1],[1,.55]].forEach(([s,a])=>fade.addColorStop(s,'rgba(0,0,0,'+a+')'));
 ctx.fillStyle=fade;ctx.fillRect(0,0,W,H);
 const end=ctx.createLinearGradient(0,0,0,H);
 [[0,1],[.67,1],[.84,.59],[.96,0]].forEach(([s,a])=>end.addColorStop(s,'rgba(0,0,0,'+a+')'));
 ctx.fillStyle=end;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
 [[.236,.37],[.446,.31],[.747,.26]].forEach(([u,t],i)=>{
 const [x,y]=point(u,t);
 const p=pins[i];p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--stem',Math.max(18,Math.min(y-41,H*[.12,.13,.09][i]))+'px');
 });
}
new ResizeObserver(terrain).observe($('wave'));
function table(head,rows,caption){
 if(head.length>3&&matchMedia('(max-width:550px)').matches){
   return rows.map(row=>'<h3>'+row[0]+'</h3>'+table([head[0]==='Criterion'?'Level':'Measure',head[0]==='Criterion'?'Example':'Score'],row.slice(1).map((value,i)=>[head[i+1],value]),caption+' · '+row[0])).join('');
 }
 return '<table><caption class="sr">'+caption+'</caption><thead><tr>'+head.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function renderRubric(){$('anchors').innerHTML=table(['Criterion','1 · Starting','3 · Developing','5 · Independent'],[
 [criteria[0],'Lists facts','Groups related facts','Leads with the decision and orders supporting evidence'],
 [criteria[1],'Accepts the first answer','Notes a limitation','Weighs alternatives and sets a decision rule'],
 [criteria[2],'Repeats the AI claim','Checks one source','Recomputes key figures and documents all discrepancies'],
 [criteria[3],'Uses vague terms','States a next step','Names the action, timing and conditions in plain language']
],'Examples of rubric scores')}
$('practice').innerHTML=table(['Week','Practice quality','Applied at work?'],learner.quality.map((n,i)=>[
 i+1,'<div class="quality">'+Array.from({length:5},(_,j)=>'<span class="'+(j<n?'filled':'')+'"></span>').join('')+'<b>'+n+'<span class="sr"> out of 5</span></b></div>',learner.applied[i]?'<span class="yes">Yes</span>':'No'
]),'Weekly practice quality and self-reported application at work');
document.querySelector('.people').innerHTML='<span></span>'.repeat(50);
const palette=['#2854ee','#172443','#496aab','#627083'];
const symbol=k=>'<i aria-hidden="true" class="symbol s'+k+'" style="--symbol:'+palette[k]+'"></i>';
const asSeries=(rows,labels)=>rows.map((values,k)=>({values,k,name:labels[k]}));
const personal=asSeries(learner.scores,criteria);
const cohorts=asSeries(byGroup,['Bottom third','Middle third','Top third']);
const charts={};
function draw(id,series){
 charts[id]=series;
 const box=$(id),W=box.clientWidth,H=id==='folioPlot'?220:W<450?245:282;
 if(!W)return;
 const compact=W<470;
 const left=compact?26:38,right=compact?17:32;
 const dx=(W-left-right)/6;
 const x=w=>left+w*dx,y=v=>20+(5-v)*(H-60)/4;
 const legend=id==='growthPlot'?'':'<div class="legend">'+series.map(s=>'<span>'+symbol(s.k)+s.name+'</span>').join('')+'</div>';
 const precision=id==='systemPlot'?2:0;
 const descriptions=weeks.map((week,w)=>week+', '+series.map(s=>s.name+' '+fmt(s.values[w],precision)).join(', '));
 let body='';
 for(let v=1;v<=5;v++){
  body+='<text x="5" y="'+(y(v)+4)+'">'+v+'</text><path d="M'+left+' '+y(v)+'H'+(W-right)+'" fill="none" stroke="#d8dfed" stroke-dasharray="4 4"/>';
 }
 weeks.forEach((name,w)=>{
  body+='<text x="'+x(w)+'" y="'+(H-10)+'" text-anchor="middle">'+(compact?(w?'W'+w:'Day 1'):name)+'</text>';
 });
 const points=series.map(s=>s.values.map((v,w)=>{
  const same=series.filter(row=>row.values[w]===v);
  const offset=(same.indexOf(s)-(same.length-1)/2)*(compact?8:10);
  return [x(w)+offset,y(v)];
 }));
 series.forEach(({k},i)=>{
  const pts=points[i].map(pair=>pair.join(',')).join(' ');
  const dash=series.length===1?'':['','8 5','4 4','11 3 2 3'][k];
  body+='<polyline points="'+pts+'" fill="none" stroke="'+palette[k]+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
 });
 series.forEach(({k},i)=>points[i].forEach(([px,py])=>{
  const marker=['<circle r="5"/>','<rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="1"/>','<path d="M0 -6.5L6.5 0L0 6.5L-6.5 0Z"/>','<path d="M0 -6L6 5H-6Z"/>'][k];
  body+='<g transform="translate('+px+' '+py+') scale('+(compact?.86:1)+')" fill="'+palette[k]+'" stroke="white" stroke-width="1.5">'+marker+'</g>';
 }));
 weeks.forEach((week,w)=>{
 const a=Math.max(x(w)-dx/2,0);
 body+='<g class="track" tabindex="0" role="img" aria-label="'+descriptions[w]+'"><rect x="'+a+'" y="0" width="'+(Math.min(W,x(w)+dx/2)-a)+'" height="'+H+'" fill="transparent"/><path d="M'+x(w)+' 4V'+(H-30)+'" stroke="#254edb" stroke-dasharray="3 4"/></g>';
 });
 box.innerHTML=legend+'<div class="plot"><svg role="group" aria-label="Scores from 1 to 5 by week" viewBox="0 0 '+W+' '+H+'">'+body+'</svg><div class="tooltip" hidden aria-hidden="true"></div></div>';
 const tip=box.querySelector('.tooltip');
 box.querySelectorAll('.track').forEach((el,w)=>{
  function show(){
   tip.innerHTML='<b>'+weeks[w]+'</b>'+series.map(s=>'<div><span>'+s.name+'</span><b>'+fmt(s.values[w],precision)+'</b></div>').join('');
   tip.hidden=false;
   tip.style.left=Math.min(W-tip.offsetWidth,Math.max(0,w>3?x(w)-tip.offsetWidth-10:x(w)+10))+'px';
  }
  el.onmouseenter=el.onfocus=el.onclick=show;
  el.onmouseleave=el.onblur=()=>tip.hidden=true;
  el.onkeydown=e=>{if(e.key==='Escape')tip.hidden=true};
 });
}
const interpretations=[
 'The mean rose from 2.0 to 4.5. Verification was the weakest skill at baseline and still scored 2 in week 3.',
 'Structure moved from 2 to 5. By week 6 the analyst led with a recommendation and arranged the evidence around it.',
 'Judgement held at 3 from weeks 2 to 4. In the final brief the analyst considered how lower demand might explain the result.',
 'Verification rose from 1 to 4. It stalled at 2 in weeks 2 and 3, then improved as the analyst checked the AI summary against the log.',
 'Clarity started strongest at 3 and reached 5 in week 5. The final brief specifies the next action and when to review it.'
];
$('criteria').innerHTML=['All',...criteria].map((name,i)=>'<button aria-pressed="'+(i===0)+'">'+(i?symbol(i-1):'')+name+'</button>').join('');
function filter(k){
 all('#criteria button').forEach((el,i)=>el.setAttribute('aria-pressed',i===k));
 draw('growthPlot',k?[personal[k-1]]:personal);
 $('growthInsight').textContent=interpretations[k];
}
all('#criteria button').forEach((b,i)=>b.onclick=()=>filter(i));
filter(0);draw('folioPlot',personal);
function splitView(split){
 $('overall').setAttribute('aria-pressed',!split);$('split').setAttribute('aria-pressed',split);
 draw('systemPlot',split?cohorts:[{values:overall,name:'All 40 learners',k:0}]);
 const values=split?byGroup[0]:overall;
 $('readout').innerHTML='<h4>'+fmt(values[0],2)+' to '+fmt(values[6],2)+'</h4><p>'+(split?'<b>The bottom third barely moved.</b> The other two groups improved. Review the 13 learners’ first attempts with them and test a guided version of the task.':'The cohort mean rose each week. Split the line by starting proficiency to see who shared in that progress.')+'</p>';
}
$('split').onclick=()=>splitView(true);$('overall').onclick=()=>splitView(false);splitView(false);
const chartWatcher=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{
 if(target.dataset.width!==String(contentRect.width)){target.dataset.width=contentRect.width;draw(target.id,charts[target.id])}
}));
Object.keys(charts).forEach(id=>chartWatcher.observe($(id)));
const v=w=>fmt(heat[2][w]);
const decisions=[
 ['Day 1 · Plan','Set a verification target',[0],'Verification started at '+v(0)+', the lowest of the four criteria. Collect one brief each week and aim for a cohort mean of 3 by week 5.'],
 ['Week 3 · Act','Replace the stalled exercise',[2,3],'Verification stayed at '+v(2)+' in weeks 2 and 3. Replace the summary exercise with a source check. Ask learners to recalculate one AI-generated figure.'],
 ['Week 5 · Review','Keep the source check',[3,4,5],'Verification recovered from '+v(3)+' in week 3 to '+v(5)+' in week 5, above the target of 3. Keep the exercise and check which learners still need help.']
];
$('log').innerHTML=decisions.map(([title,action])=>'<button aria-controls="heat heatInsight"><span class="label">'+title+'</span><b>'+action+'</b></button>').join('');
function heatmap(selected){
 const [,,active,insight]=decisions[selected];
 all('#log button').forEach((el,i)=>{
  el.setAttribute('aria-pressed',i===selected);
  el.querySelector('small')?.remove();
  if(i===selected){const small=document.createElement('small');small.textContent=insight;small.setAttribute('aria-hidden','true');el.append(small)}
 });
 let html='<table><caption class="sr">Cohort heatmap. Selected weeks '+active.map(w=>weeks[w]).join(', ')+' for verification.</caption><thead><tr><th scope="col">Criterion</th>'+weeks.map((week,w)=>'<th class="'+(active.includes(w)?'marked':'')+'" scope="col" aria-label="'+week+'">'+(w?'W'+w:'Day 1')+'</th>').join('')+'</tr></thead><tbody>';
 heat.forEach((row,c)=>{
  html+='<tr><th scope="row">'+criteria[c]+'</th>';
  row.forEach((n,w)=>{
   const level=Math.min(1,Math.max(0,(n-1.95)/2));
   const depth=level>.69?.84+.16*(level-.69)/.31:level*.85;
   const rgb=[239,244,255].map((a,i)=>Math.round(a+([25,72,231][i]-a)*depth));
   html+='<td class="'+(active.includes(w)&&c===2?'selected':'')+'" style="background:rgb('+rgb.join(',')+');color:'+(level>.69?'#fff':'#06122b')+'">'+fmt(n)+'</td>';
  });
  html+='</tr>';
 });
 $('heat').innerHTML=html+'</tbody></table>';
 $('heatInsight').textContent=insight;
}
all('#log button').forEach((el,i)=>el.onclick=()=>heatmap(i));heatmap(1);
all('[data-table]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.table;
 const series=id==='heat'?asSeries(heat,criteria):charts[id];
 const group=id==='heat'||id==='systemPlot';
 const title=id==='heat'?'Cohort by criterion':id==='systemPlot'?'Cohort trajectory':'Learner 07 scores';
 $('tableTitle').textContent=title;
 $('tableContent').innerHTML='<p>'+(group?'Cohort means on a 1–5 scale, rounded to two decimal places.':'Each score is out of 5.')+'</p>'+table(['Time',...series.map(s=>s.name)],weeks.map((week,w)=>[week,...series.map(s=>fmt(s.values[w],group?2:0))]),title);
 $('tables').showModal();
});
