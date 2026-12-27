import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {cases,holdout} from '../scripts/qwen-cases.mjs';
import {confirmVariant} from '../qwen.mjs';
import {assessAnswer} from '../src/novel/answer-grade.mjs';
import {makeCurriculumImportApi} from '../curriculum-import-api.mjs';
import {freshState} from '../src/learning.js';
import {createNovel} from '../src/novel/story.mjs';
import {prepareStoryTurn} from '../novel-api.mjs';
import {curriculumContext} from '../src/novel/curriculum.mjs';

test('Even an always-yes local model cannot accept the negative controls',async()=>{
 let confirmed=0;
 const extra=[
  ['Он останавливает машину.','Ele para o carro.','Ele pro carro.','wrong'],
  ['Мы идём вместе.','Nós vamos juntos.','A gente vai juntos.','wrong'],
  ['Я читал.','Eu lia um livro.','Lia um livro.','ungraded'],
  ['Переведи дословно.','Eu vou para casa.','Eu vou pra casa.','ungraded']
 ];
 for(const [prompt,r,answer,expected] of [...cases,...holdout,...extra]){
  const grade=await confirmVariant({prompt,answers:[r],answer},async()=>'paraphrase');
  if(grade){assert.equal(expected,'paraphrase',answer);confirmed++;}
 }
 assert.equal(confirmed,18);
});
const task={kind:'production',prompt:'Я иду в школу.',answers:['Eu vou para a escola.']};
const candidate='Eu vou pra escola.';
test('Exact checks skip both providers, local routing is independent of cloud consent',async()=>{
 const posted=[];
 const opts={connection:()=>({sharing:true,model:'test'}),post:async(_,v)=>posted.push(v),localEnabled:true};
 await assessAnswer(task.answers[0],task,opts);
 await assessAnswer('Eu vou pra casa.',task,opts);
 await assessAnswer(candidate,{...task,kind:'verb-form'},opts);
 await assessAnswer(candidate,task,{...opts,localEnabled:false});
 assert.equal(posted.length,0);
 await assessAnswer(candidate,task,opts);
 assert.equal(posted[0].allowLocal,true);assert.equal(posted[0].allowAnswerCheck,false);
 await assessAnswer(candidate,task,{...opts,enabled:true});
 assert.equal(posted[1].allowAnswerCheck,true);
});
test('Only a positive local decision skips the cloud, never fall back without opt-in',async t=>{
 let calls=0,decision='paraphrase';
 const handler=makeCurriculumImportApi({
  local:input=>confirmVariant(input,async()=>{if(decision==='offline')throw Error();return decision;}),
  status:async()=>{calls++;return {sharing:true};},models:async()=>[{slug:'test'}],
  analyse:async()=>({verdict:'wrong',reason:'Ошибка.'})
 });
 const server=createServer((req,res)=>handler(req,res,new URL(req.url,'http://localhost')));
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close());
 const run=async allowAnswerCheck=>(await fetch('http://127.0.0.1:'+server.address().port+'/api/curriculum/grade-answer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...task,answer:candidate,allowLocal:true,allowAnswerCheck,model:'test'})})).json();
 assert.equal((await run(true)).provider,'qwen4');assert.equal(calls,0);
 for(decision of ['wrong','invalid','ungraded','offline'])assert.equal((await run(false)).score,null);
 assert.equal(calls,0);assert.equal((await run(true)).kind,'wrong');assert.equal(calls,1);
});
test('Compact story input retains the actual exercises, dialogue, memory and learning evidence',()=>{
 const profile=freshState(),novel=createNovel(profile);
 novel.storyMemory={summary:'Ключ',facts:['Билет у Нокса'],openThreads:['Кто звонил?']};
 const action='Жду на станции.';
 const {context,plannedTasks}=prepareStoryTurn({action,novel,profile});
 const compact=JSON.parse(context),full=curriculumContext(profile,{tasks:plannedTasks});
 assert.equal(compact.action,action);assert.deepEqual(compact.memory,novel.storyMemory);
 assert.deepEqual(compact.scene.beats,novel.scene.beats.map(({speaker,text})=>({speaker,text})));
 assert.deepEqual(compact.learning.recentEvidence,full.recentEvidence);
 assert.deepEqual(compact.learning.plannedTasks,plannedTasks.map(({unitId,itemId,taskId,label,prompt,answers,reason})=>({unitId,itemId,taskId,label,prompt,answers,reason})));
 assert.ok(JSON.stringify(compact.learning).length<JSON.stringify(full).length);
});
