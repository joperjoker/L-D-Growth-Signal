// Each record holds four time series. Index zero is the day-one work sample.
const criteria=['Structure','Judgement','Verification of AI output','Clarity'];
const weeks=['Baseline',...Array.from({length:6},(_,i)=>'Week '+(i+1))];
const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
const learner={id:7,scores:[
 [2,3,3,3,4,4,5],
 [2,2,3,3,3,4,4],
 [1,1,2,2,3,4,4],
 [3,3,4,4,4,5,5]
],quality:[2,3,3,4,4,5],applied:[false,false,true,false,true,true]};
const learnerMeans=weeks.map((_,w)=>mean(learner.scores.map(row=>row[w])));
const profiles=[
[[1.7,1.8,1.7,1.8,1.7,1.8,1.7],[1.5,1.5,1.6,1.5,1.6,1.5,1.5],[1.3,1.3,1.4,1.4,1.4,1.4,1.3],[1.8,1.7,1.7,1.7,1.7,1.7,1.8]],
[[2.6,2.9,3.2,3.5,3.7,4.1,4.3],[2.3,2.6,2.9,3.2,3.4,3.7,4],[1.9,2.1,2.2,2.2,2.8,3.6,3.8],[2.8,3,3.3,3.7,4,4.2,4.5]],
[[3.6,3.9,4.1,4.2,4.5,4.7,4.8],[3.4,3.5,3.7,3.9,4.1,4.4,4.6],[2.9,3,3.1,3.1,3.7,4.2,4.5],[3.9,4,4.2,4.4,4.5,4.7,4.9]]
];
// Rotate fractional scores among the 13 learners in each profile. All ratings remain integers.
const cohort=[learner];
let id=1;
profiles.forEach((profile,g)=>{
 for(let i=0;i<13;i++){
   if(id===7)id++;
   const scores=profile.map((row,c)=>row.map((v,w)=>{
     const rank=(i*5+c*4+Math.floor(w/2)*2+g)%13;
     return Math.floor(v)+Number(rank<Math.round(13*(v-Math.floor(v))));
   }));
   cohort.push({id:id++,scores});
 }
});
const start=l=>mean(l.scores.map(row=>row[0]));
const sorted=[...cohort].sort((a,b)=>start(a)-start(b)||a.id-b.id);
const thirds=[sorted.slice(0,13),sorted.slice(13,27),sorted.slice(27)];
const heat=criteria.map((_,c)=>weeks.map((_,w)=>mean(cohort.map(l=>l.scores[c][w]))));
const trend=group=>weeks.map((_,w)=>mean(group.map(l=>mean(l.scores.map(row=>row[w])))));
const byGroup=thirds.map(trend),overall=trend(cohort);
