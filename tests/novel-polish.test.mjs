import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {createGeneratorService} from '../generator-service.mjs';import {pickGenerator,generatorURL} from '../generation-router.mjs';
import {rememberAnswer,learningContext,learningStats} from '../src/novel/learning-memory.mjs';import {freshState,recordAttempt} from '../src/learning.js';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=','base64');
test('GPU service requires pairing, protects control panel, queues jobs and ignores arbitrary paths',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'ll-generator-'));let calls=0,received;
 const server=await createGeneratorService({token:'test-only-pairing-key',storage:folder,health:async()=>({ready:true,missing:[]}),render:async options=>{calls++;received=options;await new Promise(r=>setTimeout(r,20));await writeFile(options.outputPath,png);}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,headers={Authorization:'Bearer test-only-pairing-key','Content-Type':'application/json'};
 try{
  assert.equal((await fetch(base+'/v1/render',{method:'POST',body:'{}'})).status,401);
  assert.equal((await fetch(base+'/',{headers:{'cf-connecting-ip':'203.0.113.5'}})).status,403);
  assert.equal((await(await fetch(base+'/v1/health')).json()).authorized,false);
  const body={kind:'base',prompt:'A blank station',seed:3,async:true,writing:'none',inheritPath:'C:/private-file',canonical:'invented',outputPath:'C:/forbidden'};
  const first=await(await fetch(base+'/v1/render',{method:'POST',headers,body:JSON.stringify(body)})).json();
  const second=await(await fetch(base+'/v1/render',{method:'POST',headers,body:JSON.stringify(body)})).json();assert.equal(second.jobId,first.jobId);
  let status;for(let i=0;i<30;i++){status=await(await fetch(base+'/v1/jobs/'+first.jobId,{headers})).json();if(status.state==='ready')break;await new Promise(r=>setTimeout(r,5));}
  assert.equal(status.state,'ready');assert.equal(Buffer.from(status.image,'base64').subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(calls,1);assert.equal(received.inheritPath,undefined);assert.equal(received.canonical,undefined);assert.ok(resolve(received.outputPath).startsWith(resolve(folder)));
 }finally{await new Promise(r=>server.close(r));await rm(folder,{recursive:true,force:true});}
});
test('Author GPU is always preferred; local fallback is used only when author is unavailable',async()=>{
 const config={author:{url:'https://author.example'},local:{url:'http://127.0.0.1:4180'}};const calls=[];
 let result=await pickGenerator(config,async endpoint=>{calls.push(endpoint.url);return {ready:true};});assert.equal(result.source,'author');assert.equal(calls.length,1);
 result=await pickGenerator(config,async endpoint=>endpoint===config.local?{ready:true}:null);assert.equal(result.source,'local');
 result=await pickGenerator(config,async()=>null);assert.equal(result.online,false);
 assert.throws(()=>generatorURL('http://public.example'));assert.throws(()=>generatorURL('file:///C:/private'));assert.equal(generatorURL('http://192.168.1.2:4180'),'http://192.168.1.2:4180');
});
test('Learning context persists aggregate history, real answers, hints and vocabulary across reload',()=>{
 const profile=freshState(),task={skill:'aqui',prompt:'Я здесь'};
 for(let i=0;i<50;i++){recordAttempt(profile,'aqui',{correct:true,hinted:i===0});rememberAnswer(profile,{task,answer:'Eu estou aqui',correct:true,hinted:i===0,sceneId:'station',at:i+1});}
 const saved=JSON.parse(JSON.stringify(profile)),context=learningContext(saved);assert.equal(context.totalAnswers,50);assert.equal(context.recentAnswers.length,30);assert.equal(context.words.length,3);assert.equal(context.constructs[0].independent,49);assert.equal(context.newVocabularyAllowed,false);assert.deepEqual(learningStats(saved),{constructs:1,words:3,answers:50});
});
test('Rain uses a quiet seamless recording and the bank contains different footstep materials',async()=>{
 const bank=JSON.parse(await readFile(new URL('../public/audio/bank.json',import.meta.url),'utf8'));assert.ok(bank.sounds.length>=20);assert.ok(bank.rainLoop.boundaryJump<.003);assert.ok(bank.rainLoop.rms<.04);assert.ok(bank.sounds.find(s=>s.id==='rain').seconds>25);
 const concrete=await readFile(new URL('../public/audio/steps.wav',import.meta.url)),wood=await readFile(new URL('../public/audio/steps-wood.wav',import.meta.url));assert.notDeepEqual(concrete,wood);assert.equal(concrete.subarray(0,4).toString(),'RIFF');
});
test('Player saves and full learning log are isolated and survive a server restart',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'ll-player-')),old=process.env.LIVING_LANGUAGE_DATA_DIR;process.env.LIVING_LANGUAGE_DATA_DIR=folder;
 process.env.LIVING_LANGUAGE_AUTH_DIR=join(folder,'auth');const {createGameServer}=await import('../server.mjs');let server=createGameServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));let base='http://127.0.0.1:'+server.address().port;
 const player='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
 try{
  const profile=freshState();rememberAnswer(profile,{task:{skill:'aqui',prompt:'Я здесь'},answer:'Eu estou aqui',correct:true,hinted:false,sceneId:'test'});
  assert.equal((await fetch(base+'/api/progress?player='+player,{method:'POST',body:JSON.stringify(profile)})).status,200);
  assert.equal((await fetch(base+'/api/learning/attempt?player='+player,{method:'POST',body:JSON.stringify(profile.learningMemory.recent[0])})).status,200);
  assert.equal(await(await fetch(base+'/api/progress?player='+other)).json(),null);
  await new Promise(r=>server.close(r));server=createGameServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
  const saved=await(await fetch(base+'/api/progress?player='+player)).json();assert.equal(saved.learningMemory.totalAnswers,1);
  const log=await readFile(join(folder,'players',player,'learning-history.jsonl'),'utf8');assert.equal(JSON.parse(log.trim()).answer,'Eu estou aqui');
  const providers=await(await fetch(base+'/api/novel/providers')).json();assert.equal(providers.ollama,undefined);
  const rejected=await fetch(base+'/api/novel/continue',{method:'POST',body:JSON.stringify({provider:'ollama',model:'test',action:'Дальше',novel:{completed:5,scene:{}}})});assert.equal(rejected.status,400);
 }finally{await new Promise(r=>server.close(r));if(old===undefined)delete process.env.LIVING_LANGUAGE_DATA_DIR;else process.env.LIVING_LANGUAGE_DATA_DIR=old;delete process.env.LIVING_LANGUAGE_AUTH_DIR;await rm(folder,{recursive:true,force:true});}
});
