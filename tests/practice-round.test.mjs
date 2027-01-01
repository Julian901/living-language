import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {openQuestion,correction,newRound,passed,currentIndex,resumeRound,submitRound} from '../src/novel/practice-round.mjs';
import {freshState} from '../src/learning.js';
import {createNovel,canContinue,advanceNovel} from '../src/novel/story.mjs';
import {makeCurriculumImportApi} from '../curriculum-import-api.mjs';
import {parseBatch} from '../curriculum-grade-api.mjs';
const tasks=createNovel(freshState()).scene.tasks;
const answers=tasks.map(t=>t.answers[0]);
const config=overrides=>({settings:freshState().settings,connection:()=>({model:'test',sharing:true}),record:()=>{},...overrides});
function answer(round,value,opts){
 round.rows[currentIndex(round)].answer=value;
 return submitRound(round,tasks,opts);
}
test('One batch on the fifth answer, correct replies retained, retries local only',async t=>{
 assert.equal(freshState().settings.semanticGrading,true);
 const requests=[],records=[];
 const handler=makeCurriculumImportApi({status:async()=>({sharing:true}),models:async()=>[{slug:'test'}],analyse:async(_,rules,input)=>{
  requests.push(JSON.parse(input));return {results:[{id:4,verdict:'wrong',reason:'Проверь отрицание.'},{id:2,verdict:'paraphrase'},{id:5,verdict:'wrong'}]};
 }});
 const server=createServer((req,res)=>handler(req,res,new URL(req.url,'http://localhost')));
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const opts=config({record:(...args)=>records.push(args),post:async(url,body)=>{
  const res=await fetch('http://127.0.0.1:'+server.address().port+url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  return res.json();
 }});
 let round=newRound();
 for(const input of [answers[0],'A gente é professor.',answers[2],'Eles são de Portugal.'])await answer(round,input,opts);
 assert.equal(requests.length,0);assert.equal(records.length,0);
 const p=answer(round,'somos',opts);await Promise.all([p,submitRound(round,tasks,opts)]);
 assert.deepEqual(requests.map(batch=>batch.map(x=>x.id)),[[2,4,5]]);
 assert.equal(currentIndex(round),3);assert.equal(records.length,5);
 assert.equal(round.rows[1].answer,'A gente é professor.');
 round=structuredClone(round);
 const n={...createNovel(freshState()),round,completed:5,phase:'action'};
 assert.equal(canContinue(n),false);
 await answer(round,'Ainda não.',opts);
 assert.equal(currentIndex(round),3);
 await answer(round,answers[3],opts);
 assert.equal(currentIndex(round),4);assert.equal(passed(round),false);
 await answer(round,answers[4],opts);
 assert.ok(passed(round));assert.ok(canContinue(n));assert.equal(requests.length,1);
 assert.equal(records.at(-1)[3],true);
 assert.equal(advanceNovel(n,n.scene,'Fico.').round,null);
});
test('No cloud call for exact answers or missing diacritics, half credit requires manual correction',async()=>{
 const r=newRound();let calls=0;const opts=config({post:async()=>{calls++}});
 for(const [i,a] of answers.entries())await answer(r,i===2?'Ela e medica.':a,opts);
 assert.equal(currentIndex(r),2);assert.equal(r.rows[2].grade.score,.5);assert.equal(r.rows[2].answer,'Ela e medica.');
 await answer(r,answers[2],opts);assert.ok(passed(r));assert.equal(calls,0);
});
test('Disabled, disconnected or failed checks never bypass corrections',async()=>{
 for(const mode of ['disabled','offline','failed']){
  const r=newRound();let calls=0;
  const opts=config({settings:{semanticGrading:mode!=='disabled'},connection:()=>({sharing:mode!=='offline',model:'test'}),post:async()=>{calls++;throw Error('offline')}});
  for(const a of [...answers.slice(0,4),'errado'])await answer(r,a,opts);
  assert.equal(calls,mode==='failed'?1:0);assert.equal(currentIndex(r),4);
  await answer(r,answers[4],opts);assert.ok(passed(r));
 }
});
test('Duplicate and missing result ids cannot approve an answer',()=>{
 const rows=parseBatch({results:[{id:1,verdict:'paraphrase'},{id:1,verdict:'paraphrase'},{id:4,verdict:'paraphrase'}]},[{id:1},{id:3}]);
 assert.deepEqual(rows.map(x=>x.grade.score),[null,null]);
});
test('Old save retains the previous grade and editable pending answer',async()=>{
 const n={completed:1,practiceReplies:[answers[0]],feedback:{answer:'teste',score:null}};
 const r=resumeRound(n);assert.equal(currentIndex(r),1);assert.equal(r.rows[1].answer,'teste');
 let count=0;
 for(const a of answers.slice(1))await answer(r,a,config({record:()=>count++}));
 assert.equal(count,4);assert.ok(passed(r));
});

test('Correction does not repeat an example already supplied by the grader',()=>{
 const reason='Пропущено отрицание. Нужно «Eles não são de Portugal».';
 assert.equal(correction({grade:{kind:'wrong',reason}},{answers:['Eles não são de Portugal.']}),reason);
});
test('An earlier question can be reopened before grading',async()=>{
 const round=newRound(),opts=config({post:async()=>({results:[]})});
 await answer(round,'a',opts);await answer(round,'b',opts);
 assert.equal(openQuestion(round,4),false);
 assert.ok(openQuestion(round,0));
 await answer(round,'c',opts);
 assert.equal(round.rows[0].answer,'c');
 assert.equal(currentIndex(round),2);
});
