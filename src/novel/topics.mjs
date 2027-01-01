// A topic that goes wrong twice gets its own lesson before the next chapter.
import {BUILTIN_UNITS} from './lesson-seed.mjs';
import {TOPIC_LESSONS} from './topic-lessons.mjs';
import {ALT_LESSONS} from './topic-lessons-alt.mjs';
import {verbWords} from './focus.mjs';

export const TOPIC_MISSES=2,TOPIC_EXERCISES=4;
// Skills that cut across lessons: a sentence can fail on them while its verb is right.
const drill=(id,rows)=>({id,tasks:rows.map(([prompt,answer])=>({prompt,answers:[answer]}))});
const EXTRA=[
 drill('artigos',[['У меня есть брат.','Eu tenho um irmão.'],['Я вижу детей.','Eu vejo as crianças.'],['Стол новый.','A mesa é nova.'],['У них есть машина.','Eles têm um carro.']]),
 drill('contracoes',[['Я прошу прощения за опоздание.','Eu peço desculpa pelo atraso.'],['Я убегаю от собаки.','Eu fujo do cachorro.'],['Книга на столе.','O livro está na mesa.'],['Спасибо за помощь.','Obrigado pela ajuda.']]),
];
const items=[...BUILTIN_UNITS.flatMap(u=>u.items),...EXTRA];
export function topicStudy(profile){
 const study=profile.topicStudy??={version:2,topics:{},session:null};
 // Earlier saves blamed the lesson topic for any mistake: sort those mistakes by cause once.
 if(study.version===1){
  const old=Object.entries(study.topics);study.version=2;study.topics={};
  for(const [itemId,t] of old)for(const m of t.mistakes)noteTopicMiss(profile,{itemId,prompt:m.prompt,answers:[m.right]},m.answer);
  if(study.session&&!(study.topics[study.session.id]?.misses>=TOPIC_MISSES))study.session=null;
 }
 return study;
}
const itemById=id=>items.find(i=>i.id===id);

export function noteTopicMiss(profile,task,answer){
 const right=task?.answers?.[0];if(!right)return;
 for(const id of causes(task.itemId,answer,right)){
  const t=topicStudy(profile).topics[id]??={misses:0,mistakes:[]};
  t.misses++;t.mistakes=[...t.mistakes.filter(m=>m.prompt!==task.prompt),{prompt:task.prompt,answer,right}].slice(-3);
 }
}
const tokens=s=>String(s??'').toLocaleLowerCase('pt-BR').match(/\p{L}+/gu)??[];
const bare=s=>s.normalize('NFD').replace(/\p{M}/gu,'');
const ARTICLES=new Set(['o','a','os','as','um','uma']);
const CONTRACTIONS=new Set(['pelo','pela','pelos','pelas','no','na','nos','nas','num','numa','do','da','dos','das','ao','à','aos','às']);
// What actually went wrong: the lesson's own verb, an article, or a preposition merged with one.
function causes(itemId,answer,right){
 const want=tokens(right),have=tokens(answer).map(bare),has=w=>have.includes(bare(w)),found=[];
 const key=[...verbWords(right),...want.filter(w=>w==='de')];
 if(TOPIC_LESSONS[itemId]&&(!key.length||!key.every(has)))found.push(itemId);
 const line=' '+have.join(' ')+' ';
 if(want.some((w,i)=>ARTICLES.has(w)&&want[i+1]&&has(want[i+1])&&!line.includes(' '+bare(w)+' '+bare(want[i+1])+' ')))found.push('artigos');
 if(want.some(w=>CONTRACTIONS.has(w)&&!has(w)))found.push('contracoes');
 return [...new Set(found)];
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
