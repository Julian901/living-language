import {variantReason} from './answer-variants.mjs';
const clean=s=>String(s??'').normalize('NFC').toLocaleLowerCase('pt-BR').replace(/[‘’]/g,"'").replace(/[^\p{L}\p{M}\p{N}'-]+/gu,' ').trim().replace(/\s+/g,' ');
const bare=s=>s.normalize('NFD').replace(/\p{M}/gu,'');
const clusters=s=>(s.normalize('NFD').match(/\P{M}\p{M}*/gu)||[]);
export function onlyMissingMarks(given,expected){
 const a=clean(given),b=clean(expected);
 if(!a||a===b||bare(a)!==bare(b))return false;
 const A=clusters(a),B=clusters(b);
 return A.length===B.length&&A.every((q,i)=>q===B[i]||q===bare(B[i]));
}
export function localAnswerGrade(answer,task){
 const value=clean(answer),answers=task?.answers||[];
 if(value&&answers.some(x=>clean(x)===value))return {kind:'exact',score:1};
 const correction=answers.find(x=>onlyMissingMarks(answer,x));
 if(correction)return {kind:'spelling',score:.5,correction};
 return {kind:'ungraded',score:null};
}
export async function assessAnswer(answer,task,{post,connection,enabled,localEnabled=false,onPending}={}){
 const local=localAnswerGrade(answer,task);
 if(local.score!==null)return local;
 const cn=connection?.();
 const allowAnswerCheck=!!(enabled&&cn?.sharing&&cn.model);
 const allowLocal=!allowAnswerCheck&&localEnabled&&['production','construction'].includes(task.kind)&&!!variantReason({prompt:task.prompt,answers:task.answers,answer});
 if(!enabled&&!allowLocal)return local;
 if(!post||(!allowAnswerCheck&&!allowLocal))return {...local,reason:'Для проверки свободной формулировки подключи ИИ-модель в настройках.'};
 onPending?.();
 try{
  return await post('/api/curriculum/grade-answer',{model:cn?.model,allowAnswerCheck,allowLocal,answer,prompt:task.prompt,answers:task.answers,label:task.label});
 }catch{return {...local,reason:'Проверка недоступна. Ответ можно оставить без оценки.'};}
}
export function gradeFeedback(grade,task,supported){
 if(grade.kind==='spelling')return 'Смысл верный. ½ балла: пропущен знак в написании. Правильно: '+grade.correction;
 if(grade.kind==='paraphrase')return 'Верно.'+(grade.reason?' '+grade.reason:'');
 if(grade.kind==='exact')return task.kind==='verb-form'?'Верно. '+task.explanation:'Верно.';
 if(grade.kind==='wrong')return (grade.reason||'Ответ меняет смысл или не использует нужную форму.')+' Один из вариантов: '+task.answers[0];
 return grade.reason||'Я не узнаю этот вариант. Попробуй сказать иначе или включи проверку через ИИ.';
}
