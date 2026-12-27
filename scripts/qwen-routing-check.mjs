// End-to-end local check. Opt out of every external request, including fallback.
import {createGameServer} from '../server.mjs';
import {once} from 'node:events';
import {assessAnswer} from '../src/novel/answer-grade.mjs';
import {cases,holdout} from './qwen-cases.mjs';
import assert from 'node:assert/strict';
const server=createGameServer().listen(0,'127.0.0.1');
await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
const post=async(path,value)=>{
 assert.equal(value.allowAnswerCheck,false);
 const res=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
 assert.ok(res.ok);
 return res.json();
};
try{
 assert.equal((await (await fetch(base+'/api/qwen/status')).json()).ready,true);
 for(const sample of [cases,holdout]){
  const ms=[];let deferred=0;
  for(const [prompt,ref,answer,expected] of sample){
   const now=Date.now();
   const grade=await assessAnswer(answer,{prompt,answers:[ref],kind:'production'},{post,localEnabled:true,enabled:false});
   if(grade.score===null){deferred++;continue;}
   assert.equal(grade.provider,'qwen4');assert.equal(expected,'paraphrase');assert.equal(grade.score,1);
   ms.push(Date.now()-now);
  }
  console.log({size:sample.length,confirmed:ms.length,deferred,ms});
  assert.ok(ms.length);
 }
}finally{server.close();}
