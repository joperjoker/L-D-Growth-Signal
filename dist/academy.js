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


const evidenceNotes=[
 ['I used AI because it was the default tool.','I assigned AI the first draft.','I used AI to group recurring items because the inputs follow a common format.','I used AI to group the inputs. Every claim had to be traceable, and a person made the decision.','I compared manual and AI-assisted summaries. I kept manual review for exceptions and stopped automation if any priority item went missing.'],
 ['My prompt was “Help me with this.”','I asked AI for a summary of the task.','I gave the model the case context and requested a table of findings.','The first prompt missed exceptions. I revised it to list each exception and its source in a separate column.','I tested three prompt versions on ordinary and unusual cases. The version requiring a source for each claim missed the fewest exceptions.'],
 ['I used the AI summary as supplied.','I noticed a possible discrepancy but did not trace it to the source.','I checked the summary against the original register.','I reconciled the AI output with the source records and corrected the mismatched entries.','I recalculated the AI figures, logged each correction and flagged the remaining uncertainty from missing entries.'],
 ['I had no data-handling check in my process.','I identified the risk of exposing personal details.','I removed personal identifiers before using the tool.','I removed identifying details and asked a named reviewer to approve the result.','I removed identifiers and audited the outputs across groups. I corrected uneven treatment and recorded the reviewer’s decision.'],
 ['I described how a team might use the result.','I proposed a trial but have no evidence of adoption yet.','The team used my recommendation in its next planning discussion.','I compared turnaround before and after the team adopted the workflow. The median fell from 30 to 24 minutes.','I repeated the comparison across three cycles. Turnaround fell from 30 to 24 minutes and I monitored rework for unintended effects.']
];


const academy=[
 {id:7,name:'Jamie Tan',role:'Analyst',years:2,
  context:'Jamie prepares weekly decision briefs. The team now uses AI to draft summaries, so Jamie must find and correct errors before managers act.',
  transition:'From compiling reports to advising on decisions',strength:'Checks key calculations and flags unreliable figures.',support:'Repeat the source check on an unfamiliar project, then measure rework.',
  goal:{index:2,level:4,count:3},
  training:[[-40,'Writing decision briefs with AI',0,'Define the task and decide which decisions to keep with a person.'],[-19,'Checking AI summaries',2,'Recompute figures and document discrepancies.']],
  samples:[[2,1,1,2,1],[2,2,1,2,2],[3,2,2,3,2],[3,3,2,3,3],[4,3,3,3,3],[4,4,4,3,3],[4,4,4,4,3]].map((scores,w)=>[w*7-42,titles[w],scores,sampleTexts[w]])},
 {id:12,name:'Morgan Lim',role:'Operations lead',years:15,
  context:'Morgan has led handovers for several teams. A new dashboard generates recommendations that Morgan must challenge before reallocating work.',
  transition:'From manual scheduling to supervising AI recommendations',strength:'Recognises exceptions that need human judgement.',support:'Pair with a colleague to trace the source and denominator of each alert.',
  goal:{index:2,level:3,count:2},
  training:[[-30,'Reading exception dashboards',0,'Compare the alert with demand and team capacity.'],[-10,'Source checks in live work',2,'Reconcile an automated alert with the underlying cases.']],
  samples:[
   [-42,'Queue handover',[3,1,1,2,3],'The AI summary says we are 40 cases behind. I asked the shift lead to move an extra person to the queue tomorrow.'],
   [-22,'Staffing exception',[3,2,1,2,3],'Assign cover for one shift. The AI alert may reflect yesterday’s absence. If the queue clears, return the person to normal duties.'],
   [-5,'Backlog response',[4,2,2,3,3],'Ask the shift lead to hold two hours of cover until noon. The AI alert shows 38 late cases, but yesterday’s log lists fewer. I spotted a mismatch and have yet to reconcile it.']
  ]},
 {id:18,name:'Riley Koh',role:'Project associate',years:1,
  context:'Riley brings experience from a placement in data quality. The academy is supporting a move from checking individual records to presenting options for a team decision.',
  transition:'From validating entries to owning a recommendation',strength:'Tests prompt variants and documents corrections.',support:'Use the same checks on an unfamiliar dataset and measure whether the change lasts.',
  goal:{index:4,level:4,count:2},
  training:[[-34,'Prompt experiments',1,'Compare prompt versions on the same set of records.']],
  samples:[
   [-40,'Initial checks',[2,3,4,3,2],'AI output says 14 duplicates. I checked all 80 records and counted 12. Two are valid repeats. We might need a different matching rule.'],
   [-28,'Duplicate review',[3,4,4,3,3],'Test a narrower matching rule. I reconciled the AI report with the register and found 12 duplicates instead of 14. Ask the owner to review exceptions.'],
   [-12,'Matching rule trial',[4,4,5,4,3],'Keep manual review for borderline cases. AI flagged 18 of 120 records. I recalculated 15 genuine duplicates and recorded three false matches.'],
   [0,'Rollout decision',[4,5,5,4,4],'Use the stricter rule for a trial. I checked 200 records and recalculated the AI estimate of 95% precision as 90%. Keep human review unless precision exceeds 98% in two weekly samples.']
  ]},
 {id:24,name:'Taylor Wong',role:'Service coordinator',years:6,
  context:'Taylor used to forward requests to specialists. The role now includes turning AI-generated case summaries into instructions that another team can act on.',
  transition:'From routing requests to resolving routine cases',strength:'Checks priority claims against the register.',support:'Use a short checklist for data handling and assign a reviewer before release.',
  goal:{index:3,level:4,count:2},
  training:[[-24,'Safe AI handovers',3,'Remove personal details and assign a human reviewer.']],
  samples:[
   [-39,'Case summary',[1,1,1,1,1],'There are many late requests. AI says most are urgent. Someone should investigate.'],
   [-27,'Priority list',[2,1,2,1,2],'The AI summary calls 12 requests urgent. The register looks different. Perhaps some are older cases.'],
   [-18,'Escalation note',[3,2,2,2,3],'Escalate the oldest requests. The AI summary differs from the register. Check the dates before sending the list.'],
   [-9,'Revised handover',[3,2,3,3,3],'I checked the AI list against the register. Some requests are waiting for customer replies. Exclude those before escalating.'],
   [-1,'Live case brief',[3,3,3,3,3],'The AI summary includes cases awaiting replies. I verified this in the register. The duty coordinator should send an updated list by noon.']
  ]},
 {id:31,name:'Casey Ng',role:'Planning manager',years:11,
  context:'Casey coordinates planning across three teams. The new remit is to decide when AI forecasts are reliable enough to use and coach others to challenge them.',
  transition:'From preparing forecasts to governing their use',strength:'Combines source checks with explicit decision thresholds.',support:'Coach a colleague through a worked example and repeat the quality check next month.',
  goal:{index:0,level:5,count:2},
  training:[[-25,'Coaching with evidence',0,'Demonstrate how to test an AI use case against manual work.']],
  samples:[
   [-42,'Forecast decision',[4,3,3,4,3],'Hold capacity steady this week. I checked the AI forecast against the planning sheet. A temporary spike could explain the increase.'],
   [-14,'Demand review',[5,4,4,4,4],'I checked the source log and corrected the AI forecast from 14% to 10% growth. A larger allocation risks idle capacity. Each team lead will review demand on Friday.'],
   [-2,'Planning guidance',[5,5,5,5,5],'Retain current capacity unless demand rises above 12% for two weeks. I recalculated growth from 500 to 550 requests as 10%, rather than the AI estimate of 14%. I logged the duplicate entries behind the difference.']
  ]}
];
const asDay=n=>offsetDay(studyDates.at(-1),n);
function makeProfile(bio){
 const {id,name,training,samples}=bio;
 const courses=training.map(([d,title,i,outline],j)=>({id:'class-'+id+'-'+j,title,day:asDay(d),goals:[objectives[i]],outline,materials:'Worked example and practice checklist',source:'Synthetic academy intervention'}));
 const projects=samples.map(([d,title,ratings,brief],w)=>{
  const day=asDay(d),validated=id===7&&w===6;
  const notes=ratings.map((n,i)=>evidenceNotes[i][n-1]);
  const raw=brief+'\n\nAI working notes\n'+notes.join('\n');
  return {id:'seed-'+id+'-'+w,seed:true,title,day,date:displayDay(day),logged:day+'T07:00:00.000Z',raw,applied:ratings[4]>=3,quality:id===7&&w?[2,3,3,4,4,5][w-1]:null,courseId:courses.filter(c=>c.day<=day).at(-1)?.id||'',method:'Synthetic rubric assessment',status:validated?'Validated':'Assessed',feedback:validated?'Applied the skill in live work; improvement confirmed':'',matches:ratings.map((score,i)=>({score,quote:notes[i],reason:criteria[i]+' · '+rubric[i][score-1]}))}
 });
 return {id,title:name,goals:objectives,labels:criteria,projects,courses,goal:{...bio.goal}}
}
const profileBio=p=>academy.find(b=>b.id===p.id);
const identity=p=>p.title+' · '+profileBio(p).role;
const initials=p=>p.title.split(' ').map(s=>s[0]).join('');
const tenure=p=>profileBio(p).years+' year'+(profileBio(p).years===1?'':'s')+' in organisation';
const levelReady=s=>s.scores.every(n=>n!=null&&n>=4);
