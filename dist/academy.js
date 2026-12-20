'use strict';
// Course offsets are calendar days after 2 November 2026. Each course has one explicit focus.
// Each work sample carries its own passages, never generated from a score lookup.
const academy=[
 {id:7,family:'brief',name:'Jamie Tan',role:'Analyst',years:2,series:'Decision briefs for the weekly planning meeting',
 context:'Jamie prepares one-page recommendations from service logs. The team now expects each brief to show where the model might be wrong and how the decision will be checked.',
 transition:'From compiling reports to advising on decisions',strength:'Spots changes in workload that can distort a comparison.',support:'Transfer the source check to a new dataset. Track rework and handling time for a second cycle.',
 goal:{index:2,level:4,count:3},
 training:[
 [9,'Writing decision briefs with AI',1,'Give the model a decision, source and output format.','Rewrite a vague request as a three-column decision brief. Test it on two conflicting updates.','Brief template and two annotated updates'],
 [23,'Checking AI summaries',2,'Recalculate a percentage from the original register.','Find a duplicated entry, record the correction and flag what is still unknown.','Reconciliation sheet and practice register'],
 [30,'Safe release of recommendations',3,'Remove identifying details and assign a release owner.','Inspect attachments as well as text. Record who can authorise circulation.','Redaction checklist and release log']],
 samples:[
 [0,'Intake pilot recommendation','22222',0,
 'Planning note · The AI summary puts the reduction in waiting time at 30%. I propose extending the intake pilot to the second team for a fortnight. The figure still needs checking before we commit staff.',
 'I gave AI the job of drafting the intake note.',
 'My request was “Summarise the intake pilot results.”',
 'The 30% estimate looked high. I flagged it without tracing the calculation.',
 'I noticed that the intake notes could identify a requester.',
 'I proposed adding a second team to the trial. The decision is pending.'],
 [7,'Friday cover proposal','32222',0,
 'Rota proposal · Try a later Friday handover for one month. The draft says 16 requests arrived after 4 pm last week. Confirm which time zone the export uses before changing the rota.',
 'I used AI to group the comments because they describe the same shift in different words.',
 'I asked the model to list late Friday requests.',
 'I marked the count as uncertain because the timestamps looked inconsistent.',
 'Free-text comments might reveal shift patterns for individual colleagues.',
 'The proposed 4 pm handover remains with the rota lead for consideration.'],
 [14,'Returns desk briefing','33332',1,
 'Options note · Nine of 32 returned forms lacked an attachment. Trial a reminder on the upload screen for two weeks, then compare how many forms come back incomplete.',
 'AI was useful for grouping short rejection reasons that use several names for the same document.',
 'I supplied the rejection reason list and requested a table of reason, count and action for the desk lead.',
 'I traced the nine missing-file entries to the returns register.',
 'I stripped names and form references before grouping the reasons.',
 'I proposed the reminder and a two-week check. It has yet to go live.'],
 [21,'Overflow routing decision','33333',1,
 'Routing brief · Move address corrections to the shared queue after lunch. Of the 48 items carried forward on Friday, 19 were address corrections. Keep urgent requests with the duty lead.',
 'I chose AI to sort descriptions into the existing routing categories because the wording varies.',
 'I passed in the routing guide and asked for a category and short explanation per row.',
 'I checked the 19 cases against the original queue export.',
 'I replaced addresses with district codes before analysis.',
 'The duty lead used the list to open the shared queue on Monday.'],
 [28,'Weekly completion figures','34333',2,
 'Weekly pack · Report 84 completed requests out of 100 received. Keep requests reopened this week in a separate line. The backlog meeting will use the revised layout from today.',
 'I used AI for the commentary because the same completion categories recur each week.',
 'The first draft conflated reopened and new work. I revised the table instructions to separate the two groups.',
 'I matched the 84 completions to the dated sign-off sheet.',
 'I supplied category totals only and removed the staff column.',
 'The chair used both lines in the backlog meeting to assign follow-up work.'],
 [35,'Weekend queue review','44443',3,
 'Staffing brief · Keep the current Saturday shift. The draft counted 25 urgent requests, but six were repeat reminders. The 19 distinct requests fit within the shift capacity of 22.',
 'Every urgent item had to map to a case. AI drafted the comparison and the lead retained the staffing decision.',
 'When reminders appeared as new cases, I changed the prompt to group by case key before producing the shift table.',
 'I checked the log and removed six reminders from 25 entries, leaving 19 urgent requests.',
 'I replaced case keys with tokens and asked the duty lead to check the redacted brief before circulation.',
 'The scheduler retained one Saturday shift using the corrected estimate.'],
 [42,'Intake pilot extension','44444',3,
 'Decision for the planning meeting · Extend the pilot for two weeks in the first team only. Mean waiting time fell from ten days to eight, a 20% reduction. Volume also fell, so compare similar weeks before expanding.',
 'AI drafted the options. Each percentage had to reconcile to the log and the manager decided whether to expand.',
 'The first draft skipped volume. I added a mandatory volume column and a caveat beside each comparison.',
 'I recalculated (10 − 8) ÷ 10 as 20% from the intake log and corrected the AI estimate of 30%.',
 'I removed identifying comments from the appendix and had the planning lead approve the release.',
 'The team used the revised brief. Preparing it took 35 minutes against 50 for the previous comparable pack.']
 ],feedback:'The revised brief corrects the percentage and limits the recommendation to one team.',validator:'Alex Lee · Team Supervisor'},
 {id:12,family:'shift',name:'Morgan Lim',role:'Operations lead',years:15,series:'Shift decisions based on queue exceptions',
 context:'Morgan coordinates cover across two shifts. The handover window is ten minutes, and the detailed event log sits outside the dashboard. Staff sometimes act on a headline count before reconciling it.',
 transition:'From manual scheduling to supervising AI recommendations',strength:'Recognises when queue alerts deserve a second look.',support:'Schedule ten protected minutes with a data steward before handover. Bring a corrected count and its source to the next two shifts.',
 goal:{index:2,level:3,count:2},
 training:[
 [10,'Reading exception dashboards',0,'Decide which alerts need a human sign-off.','Sort six alerts by urgency. Write a trigger for pausing an automated recommendation.','Alert deck and escalation matrix'],
 [21,'Prompting for shift handovers',1,'Specify a cut-off time and a structured exception list.','Compare a free-form summary with a handover table using a fixed reporting window.','Shift log and prompt worksheet'],
 [35,'Source checks in live work',2,'Verify a queue count against individual events.','Deduplicate reminders and check the age of each outstanding request under time pressure.','Event export and reconciliation card']],
 samples:[
 [1,'Opening queue cover','32233',0,
 'Morning handover · Hold a floating colleague for the first hour. The AI alert lists 40 overdue items. Some may have carried over from yesterday, so release cover if the queue clears.',
 'AI can scan repeated status notes faster than I can during changeover.',
 'I asked for a list of overdue items.',
 'I suspected carry-overs but had no event-level count at handover.',
 'I excluded staff names from the exported notes.',
 'The duty supervisor reserved the first hour of cover.'],
 [8,'Late dispatch cover','32233',0,
 'Evening shift · Keep one dispatch slot free until 6 pm. The digest flags 17 missed collections. A retry can generate another alert, so treat the count as provisional.',
 'I used AI to group the dispatch messages because the same alert arrives in several formats.',
 'I asked the assistant to summarise missed collections.',
 'I flagged possible repeat alerts without opening the collection log.',
 'I masked the delivery locations before submitting the extract.',
 'We held one slot back for the evening dispatch.'],
 [15,'Weekend capacity call','32233',1,
 'Saturday plan · Retain one standby slot until midday. Eleven jobs appear unassigned, including possible self-service bookings. The queue owner will decide when to release it.',
 'The model grouped booking notes because different teams use different abbreviations.',
 'I requested a summary of unassigned bookings.',
 'I highlighted the self-service category as a possible overcount. I did not check the bookings.',
 'I removed customer references from the booking list.',
 'The shift team added the standby slot to the weekend rota.'],
 [29,'Lunch break rotation','33233',2,
 'Cover note · Stagger lunch breaks by 15 minutes today. The 11 am list shows 23 open chats. A few may be parked conversations from the previous shift.',
 'AI helped group chat statuses because the two desks use different labels.',
 'I supplied the 11 am cut-off and asked for a table of status, desk and open count.',
 'I questioned whether parked chats were active. The handover ended before I checked the chat log.',
 'I used desk codes and removed conversation text.',
 'Both desk leads staggered their lunch breaks.'],
 [43,'Priority queue handover','32233',3,
 'Handover at 8 am · Reserve one colleague until 10 am. The alert flags 38 late cases, but the overnight digest suggests fewer. Recheck before extending cover.',
 'AI can condense repeated priority notes into a short list for the shift call.',
 'I asked the model to summarise late priority cases.',
 'I flagged the conflicting totals but did not obtain the underlying event export.',
 'Only priority bands and anonymous case keys went into the tool.',
 'We used the handover to reserve two hours of cover.']
 ],feedback:'The handover was timely. The team still had to ask for the source count. Pair with the log owner before the next call.',validator:'Sam Goh · Operations Manager'},
 {id:18,family:'audit',name:'Riley Koh',role:'Project associate',years:1,series:'Data-quality recommendations for the register owner',
 context:'Riley joined after a data-quality placement. A system migration now requires recommendations on which suggested matches the team can safely accept.',
 transition:'From validating entries to owning a recommendation',strength:'Uses counterexamples to challenge apparently accurate matches.',support:'Repeat the trial with unfamiliar formats. Track valid records wrongly combined as well as time saved.',
 goal:{index:4,level:4,count:2},
 training:[
 [11,'Testing prompts on edge cases',1,'Compare prompt variants on positive and negative examples.','Build a small test set with near matches. Compare misses and false positives.','Labelled record pairs and test sheet'],
 [22,'Controls for record matching',3,'Limit exposure and assign a human decision owner.','Redact identifiers, test reversible tokens and route ambiguous matches for approval.','Token map and sign-off checklist'],
 [36,'Measuring the cost of rework',4,'Measure review time against a comparable baseline.','Time the same batch size under two workflows and log false merges separately.','Batch timer and exception register']],
 samples:[
 [2,'Duplicate intake records','34333',0,
 'Review note · Keep 14 potential duplicates in the manual queue until the owner distinguishes repeat requests from duplicate submissions. Two entries have matching dates but different purposes.',
 'AI can surface spelling variants that exact matching misses.',
 'The first list hid the reason for each match. I added a field-by-field explanation column to the prompt.',
 'I inspected the original intake forms for the two repeat requests.',
 'I replaced names with masked comparison keys.',
 'The owner used my list to separate the 14 records for review.'],
 [9,'Reference code clean-up','34333',0,
 'Register note · Preserve the leading zeros in the 26 codes flagged for clean-up. The import guide lists a fixed width of eight characters for this record family.',
 'I used AI to group code patterns because the export contains mixed separators and padding.',
 'The draft stripped zeros. I changed the instructions to return quoted eight-character strings in a comparison table.',
 'I checked the field width in the original import specification.',
 'I isolated the code column from contact and account fields.',
 'The migration team used the quoted strings for the next import.'],
 [16,'Alias matching test','44433',1,
 'Alias memo · Keep the narrow rule. The model suggested 18 matches in 120 rows. Three shared an alias but belonged to different teams, leaving 15 valid pairs.',
 'Every accepted pair needed a common team key. AI proposed candidates and the register owner retained merge authority.',
 'When the first prompt ignored the team key, I made agreement on that field mandatory in the match table.',
 'I reconciled the 18 suggestions with source records and removed three cross-team pairs.',
 'I swapped team names for local codes before the test.',
 'The register owner used my exception list to hold the three pairs apart.'],
 [30,'Transfer record audit','44443',2,
 'Transfer audit · Retain all four flagged transfers as separate episodes. The draft treated the same identifier at a new location as a duplicate. Dates show the episodes do not overlap.',
 'AI screened for repeated identifiers. A reviewer had to confirm overlapping dates before any merge.',
 'I added start and end dates to the prompt after the model paired non-overlapping episodes.',
 'I rebuilt the four date ranges from the transfer ledger and reversed all four proposed merges.',
 'I tokenised the identifiers and appointed the register owner to check the exception list before release.',
 'The migration team retained the four episodes as separate records.'],
 [44,'Renewal matching trial','45444',3,
 'Trial report · Keep manual approval. Of 50 recommended matches, 45 were genuine. Precision was 90%, below our 98% release target. Review time fell from 42 to 31 minutes for a batch of 200.',
 'AI shortlisted renewals. Only the owner could approve a merge and automatic release required 98% precision.',
 'I tested two prompt versions on renewals and lookalike records. The date-aware version made five false matches against nine with names alone.',
 'I checked all 50 suggestions against the renewal ledger and corrected the reported 95% to 45 ÷ 50, or 90%.',
 'I masked contact details and had the data lead clear the trial file for circulation.',
 'Two matched batches of 200 took 42 minutes under manual review and 31 with the shortlist.']
 ],feedback:'The team kept manual approval after seeing the five false matches. Track the next batch before extending the shortlist.',validator:'Ari Chan · Data Lead'},
 {id:24,family:'handover',name:'Taylor Wong',role:'Service coordinator',years:6,series:'Service handovers for the duty coordinator',
 context:'Taylor used to forward requests to specialists. The role now includes checking case summaries and preparing instructions another team can use. Cases arrive through several channels.',
 transition:'From routing requests to preparing handovers',strength:'Checks priority claims against the register.',support:'Add a named reviewer to the next handover and record how many cases return for clarification.',
 goal:{index:3,level:4,count:2},
 training:[
 [14,'Structured case summaries',1,'Specify the owner, due date and requested action in a prompt.','Turn a thread into an action table and inspect it for missing owners.','Practice inbox and handover template'],
 [24,'Checking escalation dates',2,'Reconcile a deadline discrepancy using the original record.','Compare calendar days and working days on three examples and explain a correction.','Case timeline and working-day calendar'],
 [37,'Safe AI handovers',3,'Remove sensitive details and name the person who checks the handover.','Redact an attachment, inspect the generated summary and route it for approval.','Release checklist and sample attachment']],
 samples:[
 [3,'Escalation list','32333',0,
 'Duty desk · Prioritise the six requests due today. Two more need a reply from the requester. Check their status tomorrow rather than assigning a second owner.',
 'I used AI to condense long threads because key actions were buried in quoted replies.',
 'I asked for a list of the urgent requests.',
 'I checked the six due dates against the service register.',
 'I removed email addresses from the thread export.',
 'The duty desk used the list to assign the six requests.'],
 [10,'Callback schedule','32333',0,
 'Callback note · Book four morning calls and leave the two time-zone exceptions with the afternoon desk. The appointment register records the preferred hours in local time.',
 'AI helped extract time preferences expressed in several different ways.',
 'I asked the model to list callback windows.',
 'I verified the morning slots in the original appointment register.',
 'I removed phone numbers and used booking aliases.',
 'The desk booked four calls from the schedule.'],
 [17,'Shared inbox handover','33333',1,
 'Inbox brief · Assign seven requests with attachments to the review desk. Leave the other three with intake until the missing files arrive.',
 'The model grouped repeated requests because the same files appeared under different subject lines.',
 'I provided the desk guide and requested a table of owner, due date and action.',
 'I checked the seven attachments against the original intake list.',
 'I withheld attachment contents and used file-type labels.',
 'The receiving desk accepted the seven complete requests.'],
 [31,'Extension requests','33333',2,
 'Extension handover · Three cases expire on Friday. Contact the owners today and keep the two later deadlines on the normal rota.',
 'I used AI to extract dates from messages because the deadline can occur anywhere in the thread.',
 'I included the cut-off and asked for a table of expiry date, owner and next action.',
 'I compared the three Friday dates with the original extension forms.',
 'I replaced the contacts with team aliases before drafting.',
 'The coordinator assigned the three reminders at handover.'],
 [45,'Reopened case handover','33343',3,
 'Reopened cases · Return five cases to the original desk. Two have an outstanding accessibility request and need a separate callback. Keep those details in the restricted register.',
 'AI condensed multiple status updates because reopening can generate several messages per case.',
 'I supplied our reopening rules and requested one row per case with owner and due date.',
 'I verified the five original owners against the assignment history.',
 'I removed accessibility details from the shared text and had the duty lead inspect the redacted copy.',
 'The desk used the handover to route the five cases and schedule two callbacks.']
 ],feedback:'The latest handover has a clear release check. Repeat it on a second case type before we make this the team template.',validator:'Lee Tan · Service Lead'},
 {id:31,family:'capacity',name:'Casey Ng',role:'Planning manager',years:11,series:'Capacity decisions for the planning committee',
 context:'Casey prepares forecasts for three teams. Two recent planning cycles were compressed after a reporting change. The academy wants to check whether the evidence in the decision papers has weakened.',
 transition:'From producing forecasts to governing their use',strength:'Defines operational thresholds and keeps approval with a named owner.',support:'Protect time for reconciliation. Pair-review the next two papers and restore the comparison with manual planning time.',
 goal:{index:2,level:4,count:4},
 training:[
 [15,'Forecast release criteria',0,'Define a threshold for escalation and who owns the decision.','Compare two forecasts with a manual plan and identify conditions for a pause.','Forecast pack and responsibility matrix'],
 [25,'Stress-testing demand prompts',1,'Test a prompt against several demand patterns.','Run normal, peak and missing-week examples. Record where each version fails.','Scenario cards and prompt comparison grid'],
 [38,'Reconciling capacity forecasts',2,'Correct mismatched totals before allocating capacity.','Rebuild the denominator and reconcile leave, vacancies and duplicated hours.','Capacity workbook and exception log']],
 samples:[
 [4,'Seasonal cover brief','44444',0,
 'Committee paper · Keep one reserve shift. There are 88 available hours against 96 required. The model counted a cancelled shift twice. Review the eight-hour gap on Friday.',
 'AI drafted the gap analysis. The committee had to sign off any shortfall greater than four hours.',
 'The first table included cancelled shifts. I changed the prompt to exclude them and list the excluded rows.',
 'I reconciled the roster to 88 available hours and corrected the forecast gap from zero to eight.',
 'I removed absence reasons and asked the workforce lead to review the extract.',
 'Preparing the cover note took 32 minutes compared with 48 for the previous three-team pack.'],
 [11,'Induction capacity plan','44444',0,
 'Planning paper · Offer 36 induction places. The room file lists 40 seats, but four are held for facilitators. Route any extra requests to the next intake.',
 'AI compared room allocations. The lead retained approval and no plan could exceed usable seats.',
 'After the draft included staff seats, I added a reserved-seat deduction to each output row.',
 'I reconciled 40 seats with four facilitator bookings and corrected the available total to 36.',
 'I replaced attendee names with group totals and had the training lead approve the plan.',
 'The allocation review took 28 minutes against 40 for the last intake of the same size.'],
 [18,'Year-end demand scenarios','45444',1,
 'Demand paper · Hold current staffing. Requests rose from 500 to 550, below the 12% trigger. The original estimate of 14% included repeat submissions.',
 'AI drafted the scenarios. Only the committee could add shifts after growth exceeded 12%.',
 'I compared two prompt formats across normal, peak and incomplete weeks. Only the source-by-week format flagged every missing week.',
 'I removed 20 repeats from 570 rows and recomputed growth as 50 ÷ 500, or 10%.',
 'I checked that only aggregate totals remained and asked the planning lead to sign off the release.',
 'The scenario pack took 45 minutes against 65 for the previous three-scenario run.'],
 [32,'December support rota','43343',2,
 'Rota paper · Hold two afternoons for overflow during the launch. Reopen the decision if pending requests exceed 60. The shortened planning meeting left the sensitivity check outstanding.',
 'AI summarised likely peaks and the committee kept authority over changes at the 60-request trigger.',
 'I supplied launch dates and requested a table of expected cases by afternoon.',
 'I checked the published launch dates against the calendar but left the demand calculation untested.',
 'I excluded individual leave entries and had the rota owner clear the extract.',
 'The rota owner reserved the two afternoons. I did not capture preparation time.'],
 [46,'January capacity reservation','43343',3,
 'Reservation paper · Hold one provisional review day in January. The booking sheet lists 72 cases. Ask the committee to revisit the allocation above 80. Confirm the treatment of carry-overs first.',
 'AI grouped bookings for the paper. The committee retained approval when the count crossed 80.',
 'I supplied the January booking window and asked for a weekly capacity table.',
 'I checked 72 against the booking sheet. I left the carry-over adjustment unreconciled when the deadline moved.',
 'I removed identifying comments and the committee secretary checked the circulated extract.',
 'The chair reserved one day using this paper. There was no comparison with the previous cycle.']
 ],feedback:'The last two papers omitted checks shown earlier. We will protect a review slot and check the next forecast together.',validator:'Dana Lee · Committee Chair'}
];

const asDay=n=>offsetDay('2026-11-02',n);
function makeProfile(bio){
 const {id,name,training,samples}=bio;
 const courses=training.map(([d,title,pillar,goal,outline,materials],j)=>({
  id:'lab-'+id+'-'+j,seed:true,title,day:asDay(d),pillar,goals:[goal],outline,materials,source:'Academy workshop · '+criteria[pillar]+'\n'+goal+'\n'+outline+'\n'+materials
 }));
 const projects=samples.map(([d,title,levels,link,brief,...notes],w)=>{
  const day=asDay(d),last=w===samples.length-1;
  const raw=brief+'\n\nAI working notes\n'+notes.join('\n');
  const matches=notes.map((quote,i)=>({score:+levels[i],quote,reason:criteria[i]+' · '+rubric[i][+levels[i]-1]}));
  return {id:'work-'+id+'-'+w,seed:true,comparable:true,comparison:{family:bio.family,rubric:comparisonRubric,difficulty:'standard',assistance:'independent',verified:true},title,day,date:displayDay(day),logged:day+'T07:00:00.000Z',raw,
   applied:null,quality:id===7&&w?[2,3,3,4,4,5][w-1]:null,
   courseId:link?courses[link-1].id:'',method:'Synthetic academy review',status:'Reviewed',
   feedback:last?bio.feedback:'',validator:last?bio.validator:'',matches}
 });
 return {id,title:name,goals:objectives,labels:criteria,projects,courses,goal:{...bio.goal}}
}
// Keep previous local work and its original course context. Replace only demo records.
function upgradeDemo(saved){
 if(saved.dataset===5)return saved;
 if(saved.dataset===4){
  // Only the unchanged original samples have known assessment conditions.
  // Leave old local records (including their original checkbox) and drafts untouched.
  for(const profile of saved.profiles){
   const original=academy.find(b=>b.id===profile.id);
   if(!original)continue;
   const seed=makeProfile(original).projects;
   for(const p of profile.projects){
    const source=seed.find(s=>s.id===p.id&&s.raw===p.raw&&s.day===p.day);
    if(source&&p.seed===true&&p.comparable===true&&reviewed(p)&&!p.comparison)p.comparison=source.comparison
   }
  }
  return {...saved,dataset:5}
 }
 const profiles=academy.map(makeProfile);
 for(const person of profiles){
  const old=saved.profiles.find(p=>p.id===person.id);
  if(!old)continue;
  const added=old.projects.filter(p=>!p.seed);
  const links=new Set([...historyOf({...old,projects:added}),...Object.values(saved.drafts||{})].map(p=>p.courseId));
  for(const c of old.courses){
   if(c.id.startsWith('class-')||c.seed){
    if(links.has(c.id))person.courses.push({...c,archived:true})
   }else person.courses.push(c)
  }
  person.projects=person.projects.concat(added).sort(chron);
  if(old.goal)person.goal={...old.goal};
 }
 return {...saved,profiles,dataset:5}
}

const profileBio=p=>academy.find(b=>b.id===p.id);
const identity=p=>p.title+' · '+profileBio(p).role;
const initials=p=>p.title.split(' ').map(s=>s[0]).join('');
const tenure=p=>profileBio(p).years+' year'+(profileBio(p).years===1?'':'s')+' in organisation';
const levelReady=s=>s.scores.every(n=>n!=null&&n>=4);
