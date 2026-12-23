'use strict';
// Keep the guide in the workspace so returning preserves the learner and reporting window.
const guideTopics=[
 ['evidence','What counts as evidence?'],
 ['arc','Learning design and ARC'],
 ['rubric','The five AI pillars'],
 ['scoring','Scores and growth'],
 ['change','Sustained change'],
 ['decisions','Academy decisions'],
 ['limits','Research and limits']
];
const pageNames={learner:'Growth',portfolio:'Portfolio',system:'System',projects:'Evidence log',reviews:'Project reviews',framework:'Framework'};
const guideRoute=hash=>hash==='#framework'||hash.startsWith('#framework/');
let guideOrigin=null;
function rememberView(){
 const source=route||'learner',anchor=document.activeElement?.closest('main a[href^="#framework"]');
 guideOrigin={source,measure:dimension,open:all('#page details[open][id]').map(d=>d.id),
  scroll:scrollY,link:anchor?.hash,label:anchor?.textContent};
}
function guideReturn(){
 const id=guideOrigin?.source||'learner';
 return `<a class="linkBtn returnLink" href="#${id}">Back to ${pageNames[id]}</a>`
}
function guidePosition(){
 const topic=location.hash.split('/')[1];
 for(const link of all(".guideIndex a")){if(link.hash==='#framework/'+topic)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current")}
 let target=guideTopics.some(([id])=>topic===id)?$('topic-'+topic):null;
 if(location.hash==='#framework/scoring/courses'){
  $('coursePairs').open=true;
  target=$('coursePairs').querySelector('summary')
 }
 if(target){
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'})
 }else{
  $('main').focus({preventScroll:true});
  scrollTo({top:0,behavior:'instant'})
 }
}
function revisitTopic(event){
 if(route!=='framework'||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const anchor=event.target.closest('a[href^="#framework"]');
 if(anchor&&anchor.hash===location.hash){event.preventDefault();guidePosition()}
}
function switchView(){
 if(location.hash==='#main')return;
 const entering=guideRoute(location.hash),leaving=route==='framework'&&!entering;
 if(entering&&route==='framework'){guidePosition();return}
 if(entering)rememberView();
 const restore=leaving&&guideOrigin?.source===(location.hash.slice(1)||'learner');
 dimension=restore?guideOrigin.measure:-1;
 render();
 if(entering){guidePosition();return}
 if(restore){
  for(const id of guideOrigin.open)if($(id))$(id).open=true;
  const focus=all('main a').find(a=>a.hash===guideOrigin.link&&a.textContent===guideOrigin.label);
  (focus||$('main')).focus({preventScroll:true});
  scrollTo({top:guideOrigin.scroll,behavior:'instant'})
 }else{
  scrollTo({top:0,behavior:'instant'});$('main').focus({preventScroll:true})
 }
}
function guideSection(key,title,body){
 return `<section class="guideSection" aria-labelledby="topic-${key}"><h2 id="topic-${key}" tabindex="-1">${title}</h2>${body}</section>`
}
function guideRubric(){
 return criteria.map((label,i)=>`<details class="guideFold"><summary>${label}</summary>
 <p>${objectives[i]}</p><ol>${rubric[i].map(anchor=>`<li>${anchor}</li>`).join('')}</ol>
 <p class="tryThis"><b>Practice task</b> · ${prompts[i]}</p></details>`).join('')
}
function guideWorkedExample(){
 // Always illustrate with the original academy. Never expose local work on the guide.
 const profiles=academy.map(makeProfile);
 const full=summary(profiles,'2026-11-02','2026-12-20');
 const recent=summary(profiles,'2026-12-07','2026-12-20');
 const learner=full.people.find(x=>x.profile.id===7),change=practical(learner);
 return `<div class="guideExample">
 <div class="label">Worked example · Original five learners</div>
 <h3>Why does growth change when the score stays the same?</h3>
 <p>From 2 November to 20 December 2026, the latest scores were ${new Intl.ListFormat('en-GB').format(full.covered.map(x=>value(x.score)))}. Together they average <b>${value(full.score,2)} / 5</b>. All ${full.paired.length} learners had complete profiles on their first and last review dates. Their mean change was <b>${signed(full.improvement,2)} points</b>.</p>
 <p>Restrict the window to 7–20 December. The latest scores still average <b>${value(recent.score,2)} / 5</b>, but only ${recent.paired[0].profile.title} has two qualifying dates. Matched growth is now <b>${signed(recent.improvement,2)} points for ${recent.paired.length} of ${recent.people.length}</b>. The other four changes are unknown.</p>
 <small>This example uses the original records, independent of your filters and local entries.</small></div>
 <details class="guideFold"><summary>How Jamie’s two comparisons differ</summary>
 <p>Jamie’s first reviewed profile was ${value(learner.first.score)} and the latest was ${value(learner.score)}. That gives ${signed(learner.score-learner.first.score)} points of first-to-last growth.</p>
 <p>The sustained change check averages two starting projects for a baseline of ${value(change.start)}. The two follow-ups scored ${value(projectMean(change.rows[2]))} and ${value(projectMean(change.rows[3]))}. The gains were ${signed(change.deltas[0])} and ${signed(change.deltas[1])} points.</p></details>`
}
function guideContent(){
 const example=makeProfile(academy.find(x=>x.id===7)).projects.find(p=>p.id==='work-7-6');
 return guideSection('evidence','What counts as evidence?',`
 <p>Suppose an analyst completes a course on checking AI summaries. An academy lead needs to know whether the analyst can now spot a misleading figure before a team acts on it.</p>
 <dl class="guideTerms">
 <dt>Participation</dt><dd>A course record shows who took part. A coaching note records advice. Neither earns points.</dd>
 <dt>Capability</dt><dd>A reviewer checks a specific passage from a project against the rubric. Only supported ratings enter the score.</dd>
 <dt>Growth</dt><dd>Compare what the same person demonstrated on different dates. Check task difficulty and support before interpreting a change.</dd>
 <dt>Workplace use</dt><dd>Look for a separate dated record, such as meeting minutes showing the team used the revised figure. A missing record leaves use unknown.</dd>
 <dt>Impact</dt><dd>Follow up on the outcome. Did waiting times stay lower at similar volumes? A decision to use the work alone cannot answer that.</dd>
 </dl>
 <details class="guideFold"><summary>From self-assessment to review</summary>
 <p>Log an anonymised work sample and quote the relevant passage exactly. The short form uses local wording rules. The full form can use an available on-device model. Both produce suggestions that may be wrong.</p>
 <p>A simulated reviewer can adjust a supported level, confirm the evidence or ask for revision. Pending submissions and feedback carry no points. A blank pillar means there is insufficient evidence to rate it. It is never scored as zero.</p>
 <p>The Portfolio compares two complete, reviewed projects on different dates. The same learner must have two distinct projects with a verified task family, rubric version, difficulty and assistance in common. A historical checkbox alone cannot establish a match. The print sheet omits local work text, personal notes and filenames. All identities are simulated.</p></details>`)+
 guideSection('arc','How do people learn through work?',`
 <p>ARC brings together <b>assignments, relationships and courses</b>. Start with a decision someone needs to make. Design the practice, feedback and support around that decision.</p>
 <dl class="guideTerms">
 <dt>Assignment</dt><dd>Jamie had to recommend whether to extend an intake pilot. The first brief repeated an AI estimate of a 30% drop in waiting time.</dd>
 <dt>Relationship</dt><dd>On 24 November a supervisor asked Jamie to show the original figures and consider changes in demand.</dd>
 <dt>Course</dt><dd>The next day, <em>Checking AI summaries</em> provided a reconciliation sheet. Jamie used it to check the calculation.</dd>
 </dl>
 <div class="guideExample"><div class="label">The revised brief · 14 December</div>
 <blockquote>“${example.matches[2].quote}”</blockquote>
 <p>Jamie also flagged lower volume. The 17 December meeting minutes confirm the team used the corrected figure and kept the pilot in one team.</p></div>
 <p>The optional Learning design notes in Jamie’s example adapt Dylan Wiliam’s five Assessment for Learning strategies to workplace practice. See <a href="https://ascd.org/el/articles/classroom-assessment-minute-by-minute-day-by-day">Classroom Assessment, Minute by Minute, Day by Day</a>.</p>
 <details class="guideFold"><summary>How 70-20-10 informs the design</summary><p>The familiar 70-20-10 heuristic prompts a designer to plan for experience, learning from others and formal instruction. The numbers set no quotas, weights or targets here. The sequence cannot tell us how much each activity contributed.</p></details>`)+
 guideSection('rubric','What does AI competency look like?',`
 <p>Each pillar describes a different part of the work. Open a pillar to see the observable behaviours at levels 1 to 5. Level 4 is the academy’s illustrative target for each pillar.</p>
 ${guideRubric()}`)+
 guideSection('scoring','How scoring works',`
 <p><b>Reviewed score.</b> Use the latest supported review for each pillar within the selected dates. A partial review updates only the pillars it covers. Average the five levels only when all five are available.</p>
 <p><b>Academy score.</b> Average the complete learner profiles, giving each person equal weight. Someone who logs more work does not get more weight.</p>
 <p><b>Matched growth.</b> Use the pair shown in each learner’s Portfolio. Subtract the earlier complete project mean from the later one and average the differences once per learner. Jamie’s two intake briefs take priority if they match. Otherwise use the first and last eligible dates in the most recent matching group with a pair. Unmatched reviews can update current capability without entering growth. Check the denominator before drawing conclusions.</p>
 ${guideWorkedExample()}
 <details class="guideFold"><summary>Dates, trends and project counts</summary>
 <p>Dates are inclusive and use Singapore time. Preset periods end on 20 December 2026 or the latest academy record, whichever is later. Custom dates use your selection. Same-day reviews follow the time they were saved.</p>
 <p>The trend uses the evidence available up to each day within the window. Its contributors can change. The project mean weights each complete assessment equally, including reassessments. A project can therefore have multiple reviews but counts once in the activity total.</p></details>
 <details class="guideFold" id="coursePairs"><summary>How course comparisons are selected</summary>
 <p>A course comparison uses the last complete review with verified conditions before the course and the first matching review of a different, explicitly linked project after it. Both must occur in the selected window. Compare the course’s target pillar, or the project mean if there is no target. A difference cannot establish a course effect.</p></details>`)+
 guideSection('change','Sustained change under the demo rule',`
 <p>One strong project may be unusually familiar. The academy looks for repeated evidence on comparable work before calling a change sustained.</p>
 <ol class="guideSteps">
 <li>Group complete reviews by learner, task family, rubric, difficulty and assistance. Use the latest reviewed version per project and the latest qualifying project per date in each group. Choose the most recent group with four suitably spaced dates, regardless of score.</li>
 <li>Average the first two projects for the baseline. Use the latest project and the nearest earlier follow-up at least seven days before it. Both follow-ups must come after the baseline.</li>
 <li>Both follow-ups must move by at least <b>0.6 points</b> in the same direction. At least two of the same pillars must move by a full level in that direction on both occasions.</li></ol>
 <p>Fewer than four suitable dates means insufficient evidence. If the latest result returns to baseline, the label is “No net change”. Other changes that miss the rule fall below threshold.</p>
 <details class="guideFold"><summary>Why 0.6 points?</summary>
 <p>With five equally weighted pillars, three one-level steps change the mean by 0.6. This assumes equal spacing between levels. The threshold is a coaching judgement. Statistical significance is untested.</p>
 <p>Before deployment, agree what would be meaningful in the role, have two reviewers score common samples independently, resolve disagreements and check the rule on new tasks.</p></details>`)+
 guideSection('decisions','What should the academy do next?',`
 <p>System recommends a response to the current evidence. The first question is whether enough work has been reviewed.</p>
 <dl class="guideTerms">
 <dt>Missing evidence</dt><dd>Collect work for the blank pillars first. Check whether staff had a fair opportunity to practise and submit work.</dd>
 <dt>Shared gap</dt><dd>Prioritise the pillar with the lowest share at level 4 or above. A lower mean breaks a tie. Inspect the source passages before deciding what support to offer.</dd>
 <dt>Target reached</dt><dd>Try a less familiar assignment. Check that people still demonstrate the skill independently.</dd></dl>
 <div class="guideExample"><div class="label">Plan · Collect · Analyse · Decide</div>
 <h3>Three of five learners need stronger verification</h3>
 <p>In the original example, ask each learner to bring a claim and its source. Pair reviewers to check the calculation. Score two comparable briefs at least a week apart, then check whether the team actually used the corrected figures.</p>
 <p>If the numbers improve but the work goes unused, investigate the handover before commissioning another course.</p></div>`)+
 guideSection('limits','Research and limits',`
 <p>This is a synthetic demonstration of five people. Real programmes need cohort comparisons, consistent scoring and follow-up on outcomes. Consider other explanations such as workload, support and task mix.</p>
 <h3>Training, certification and pay</h3>
 <p>In the 2022–23 Survey of Adult Skills, employees who took non-formal job-related training in the previous 12 months earned 17.5% more per hour in Singapore and 4.9% more on average across OECD countries than those who did not, after adjustment for measured worker, job and firm characteristics.</p>
 <p>The OECD found no statistically significant difference in the wage association by certificate status. These cross-sectional associations cannot show that training caused a pay rise, predict anyone’s pay or establish that certificates have no value.</p>
 <p><a href="https://www.oecd.org/en/publications/returns-to-skills-and-training_e3adbf54-en/full-report/component-4.html">What training pays off?</a> (OECD, <cite>Returns to Skills and Training</cite> 2026, Chapter 2)</p>
 <h3>Who had the chance to learn?</h3>
 <p>Adult learning participation was 23% at the lowest literacy level and 61% at the highest, a 38 percentage point gap. An academy that looks only at participants misses those who had no opportunity to join.</p>
 <a href="https://doi.org/10.1787/ec0624a6-en">OECD · Trends in Adult Learning (2025)</a>
 <div class="guideExample"><div class="label">Separate study · 40 learners</div><p>Explore six weeks of writing practice, a stalled criterion and how the cohort average can conceal unequal progress. The writing study uses its own data and rubric.</p>
 <a class="linkBtn" href="framework.html">Open the writing study</a></div>`)
}
function frameworkPage(){
 $('heading').innerHTML=`<div class="row guideHeading"><h1>Framework</h1>${guideReturn()}</div>`;
 $('page').innerHTML=`<div class="guideLayout">
 <aside class="guideIndex"><div class="label">In this guide</div>
 ${guideTopics.map(([key,label])=>`<a href="#framework/${key}">${label}</a>`).join('')}</aside>
 <div class="guideBody">${guideContent()}<div class="row guideEnd">${guideReturn()}<a href="#framework">Top of guide</a></div></div>
 </div>`
}
