// A topic that goes wrong twice gets its own lesson before the next chapter.
import {BUILTIN_UNITS} from './lesson-seed.mjs';
import {TOPIC_LESSONS} from './topic-lessons.mjs';
import {ALT_LESSONS} from './topic-lessons-alt.mjs';

export const TOPIC_MISSES=2,TOPIC_EXERCISES=4;
export const topicStudy=profile=>profile.topicStudy??={version:1,topics:{},session:null};
const items=BUILTIN_UNITS.flatMap(u=>u.items);
const itemById=id=>items.find(i=>i.id===id);

export function noteTopicMiss(profile,task,answer){
 const id=task?.itemId;if(!TOPIC_LESSONS[id])return;
 const t=topicStudy(profile).topics[id]??={misses:0,mistakes:[]};
 t.misses++;t.mistakes=[...t.mistakes.filter(m=>m.prompt!==task.prompt),{prompt:task.prompt,answer,right:task.answers[0]}].slice(-3);
}
export function backfillTopics(profile,history){
 for(const event of history){
  if(event.correct||event.ungraded||event.score===.5)continue;
  for(const item of items){
   const task=item.tasks.find(t=>t.kind==='production'&&event.prompt?.endsWith(t.prompt));
   if(task){noteTopicMiss(profile,{...task,itemId:item.id},event.answer);break;}
  }
 }
}
export const dueTopic=profile=>Object.entries(topicStudy(profile).topics).filter(([id,t])=>TOPIC_LESSONS[id]&&t.misses>=TOPIC_MISSES).sort((a,b)=>b[1].misses-a[1].misses)[0]?.[0]??null;
// The wording changes by itself each time the topic stays unclear.
export function startTopic(profile,id=dueTopic(profile),variant=0){
 const study=topicStudy(profile);if(!TOPIC_LESSONS[id])return null;
 study.topics[id]??={misses:0,mistakes:[]};
 // Exercises the learner failed come first.
 const failed=study.topics[id].mistakes.map(m=>m.prompt);
 const tasks=itemById(id).tasks.map((t,index)=>({index,rank:failed.some(p=>p.endsWith(t.prompt))?0:1})).sort((a,b)=>a.rank-b.rank||a.index-b.index).slice(0,TOPIC_EXERCISES);
 return study.session={id,variant,at:0,queue:[{kind:'lesson'},...tasks.map(t=>({kind:'task',index:t.index}))]};
}
export function topicStep(profile){
 const {id,queue,at,variant=0}=topicStudy(profile).session,step=queue[at],all=[TOPIC_LESSONS[id],...ALT_LESSONS[id]??[]],content=all[variant%all.length];
 if(step.kind==='lesson')return {lesson:content,mistakes:topicStudy(profile).topics[id].mistakes,at,total:queue.length};
 const task=itemById(id).tasks[step.index];
 return {title:content.title,prompt:task.prompt,answers:task.answers,at,total:queue.length};
}
export function advanceTopic(profile,right){
 const study=topicStudy(profile),session=study.session,step=session.queue[session.at];
 if(!right&&(step.retry??0)<2)session.queue.push({...step,retry:(step.retry??0)+1});
 if(++session.at<session.queue.length)return false;
 study.topics[session.id]={misses:0,mistakes:[]};study.session=null;return true;
}
