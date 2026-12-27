import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {assessAnswer,localAnswerGrade,gradeFeedback} from '../src/novel/answer-grade.mjs';
import {parseGrade} from '../curriculum-grade-api.mjs';
import {makeCurriculumImportApi} from '../curriculum-import-api.mjs';
const task={prompt:'Переведи «Это не кофе».',answers:['Não é café.'],label:'Глагол ser'};
test('Local grading awards half for omitted diacritics and displays the exact correction',()=>{
 assert.equal(localAnswerGrade('  NÃO é café  ',task).score,1);
 for(const a of ['Não e café','Não é cafe','Nao e cafe','Não e cafe']){
  const g=localAnswerGrade(a,task);assert.equal(g.score,.5);
  assert.match(gradeFeedback(g,task,false),/½.*Não é café/);
 }
 assert.equal(localAnswerGrade('Não ê cafe',task).score,null);
 assert.equal(localAnswerGrade('É um café',task).score,null);
 assert.equal(localAnswerGrade('Não é chá',task).score,null);
 assert.equal(localAnswerGrade('e', {answers:['é','e']}).score,1);
 assert.equal(localAnswerGrade('acao',{answers:['ação']}).score,.5);
});
test('Unknown phrasing remains ungraded without permission or on failure; local matches never use network',async()=>{
 let calls=0;
 const post=async()=>{calls++;return {kind:'paraphrase',score:1};};
 const opts={post,connection:()=>({sharing:true,model:'test'})};
 assert.equal((await assessAnswer('Isso não é café.',task,opts)).score,null);
 assert.equal((await assessAnswer('Não e cafe',task,{...opts,enabled:true})).score,.5);
 assert.equal(calls,0);
 assert.equal((await assessAnswer('Isso não é café.',task,{...opts,enabled:true})).kind,'paraphrase');
 assert.equal(calls,1);
 assert.equal((await assessAnswer('Isso não é café.',task,{...opts,enabled:true,post:async()=>{throw Error('network');}})).score,null);
 assert.equal(parseGrade({verdict:'spelling',correction:'É chá'},'e cafe').score,null);
 assert.equal(parseGrade({verdict:'spelling',correction:'Não é café'},'Nao e cafe').score,.5);
 assert.equal(parseGrade({verdict:'wrong'},'É café').score,0);
});
test('Grading and topic preview share explicit opt in and do not transmit profile or mark progress',async()=>{
 const received=[];
 const handler=makeCurriculumImportApi({status:async()=>({sharing:true}),models:async()=>[{slug:'test'}],analyse:async(_model,policy,data)=>{
  received.push(JSON.parse(data));
  if(policy.includes('перефразировку'))return {verdict:'paraphrase',reason:'Смысл сохранён.'};
  return {page:{title:'Попросить пересесть',summary:'Вежливый вопрос в автобусе.'},items:[{label:'Posso trocar',tasks:[{prompt:'Спроси, можно ли пересесть.',answers:['Posso trocar de lugar?']}]}]};
 }});
 const server=createServer((req,res)=>handler(req,res,new URL(req.url,'http://127.0.0.1')));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const run=(path,body)=>fetch('http://127.0.0.1:'+server.address().port+'/api/curriculum/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'test',...body})});
  const a={...task,answer:'Isso não é café.',profile:{private:'nothing'}};
  assert.equal((await run('grade-answer',a)).status,400);
  assert.deepEqual(await (await run('grade-answer',{...a,allowAnswerCheck:true})).json(),{kind:'paraphrase',score:1,reason:'Смысл сохранён.'});
  assert.deepEqual(Object.keys(received[0]),['answer','prompt','answers','target']);
  const topic={shareText:true,units:[{title:'Unidade 7',enabled:true,progress:35,private:'nothing'}]};
  const draft=await (await run('propose-topic',topic)).json();
  assert.equal(draft.title,'Попросить пересесть');assert.equal(draft.items.length,1);
  assert.equal(received[1].marks[0].private,undefined);
  assert.equal((await run('propose-topic',{...topic,units:[{title:draft.title}]})).status,400);
 }finally{await new Promise(r=>server.close(r));}
});
