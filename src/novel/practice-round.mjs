import {assessAnswer} from './answer-grade.mjs';

export function newRound(){
 return {rows:Array.from({length:5},()=>({answer:'',hinted:false})),review:false};
}
export function resumeRound(novel){
 if(novel.round)return novel.round;
 const round=newRound();
 // Legacy saves counted even skipped questions as complete. Require actual replies.
 for(let i=0;i<novel.completed;i++){
  const answer=novel.practiceReplies?.[i];
  if(answer)round.rows[i]={answer,grade:{kind:'exact',score:1},submitted:true};
 }
 const current=round.rows[novel.completed];
 if(current){
  current.hinted=!!(novel.hinted||novel.attempted);
  current.answer=novel.feedback?.answer||'';
  if(novel.feedback?.score===1&&current.answer){
   current.submitted=true;current.grade={kind:'exact',score:1};
  }
 }
 novel.feedback=null;
 return novel.round=round;
}
// Before grading any answered question can be reopened; afterwards only the unsolved ones.
export const reachable=(round,i)=>round.review?round.rows[i].grade?.score!==1:!!round.rows[i].submitted||i===round.rows.findIndex(row=>!row.submitted);
export function openQuestion(round,i){
 if(checking(round)||!reachable(round,i))return false;
 // An erased reply no longer counts as answered.
 if(!round.review)for(const row of round.rows)if(!row.answer.trim())row.submitted=false;
 round.at=i;return true;
}
export function currentIndex(round){
 if(round.rows[round.at]&&(!round.review||round.rows[round.at].grade?.score!==1))return round.at;
 return round.rows.findIndex(row=>round.review?row.grade?.score!==1:!row.submitted);
}
export function passed(round){
 return round?.rows?.length===5&&round.rows.every(row=>row.grade?.score===1&&row.answer?.trim());
}
export function correction(row,task){
 const grade=row.grade;
 if(grade?.kind==='spelling')return 'Проверь знаки над буквами. Напиши «'+grade.correction+'».';
 const why=grade?.kind==='wrong'?(grade.reason||'Проверь смысл фразы.'):'Этот вариант не удалось подтвердить.';
 const example=task.answers[0].trim().replace(/\.$/,'');
 if(example.length>5&&why.toLowerCase().includes(example.toLowerCase()))return why;
 return why+' Например, «'+example+'».';
}
const running=new WeakMap();
export const checking=round=>running.has(round);

// Save only plain data. A second render while grading shares the existing request.
export function submitRound(round,tasks,options){
 if(checking(round))return running.get(round);
 const work=run(round,tasks,options).finally(()=>running.delete(round));
 running.set(round,work);
 return work;
}
async function run(round,tasks,{post,settings,connection,record,valid=()=>true}){
 const index=currentIndex(round);
 if(index<0||passed(round))return;
 const row=round.rows[index];
 row.answer=row.answer.trim();
 if(!row.answer)return;
 const retry=round.review;
 if(!retry)delete round.at;
 if(!retry&&round.rows.some((r,i)=>i!==index&&!r.submitted)){
  row.submitted=true;return;
 }
 const pending=[],grades=new Map();
 for(const [i,r] of round.rows.entries()){
  if(retry?i!==index:r.grade?.score===1)continue;
  const task=tasks[i];
  const reference=retry&&r.grade?.kind==='spelling'?[...task.answers,r.grade.correction]:task.answers;
  const grade=await assessAnswer(r.answer,{...task,answers:reference},{post,enabled:false,localEnabled:settings.qwenGrading!==false});
  if(!valid())return;
  grades.set(i,grade);
  if(grade.score===null&&!retry){
   pending.push({id:i+1,prompt:task.prompt,answers:task.answers,answer:r.answer,label:task.label});
  }
 }
 if(pending.length&&settings.semanticGrading!==false){
  const cn=connection?.();
  if(cn?.sharing&&cn.model){
   try{
    const {results}=await post('/api/curriculum/grade-batch',{model:cn.model,allowAnswerCheck:true,items:pending});
    for(const {id} of pending){
     const matches=results.filter(x=>x.id===id);
     if(matches.length===1&&[0,.5,1].includes(matches[0].grade?.score))grades.set(id-1,matches[0].grade);
    }
   }catch(error){console.warn('grade-batch',error.status||error.name);round.notice='ИИ-модель недоступна. Исправь неподтверждённые ответы по примерам.';}
  }else round.notice='ИИ-модель не подключена. Исправь неподтверждённые ответы по примерам.';
 }
 if(!valid())return;
 for(const [i,grade] of grades){
  const r=round.rows[i];
  if(grade.score===0||grade.score===1&&!retry&&r.hinted)r.missed=true;
  if(grade.score!==null)record(tasks[i],r.answer,grade,retry||r.hinted);
  r.grade=grade;r.submitted=true;
 }
 round.review=true;
}
