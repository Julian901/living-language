import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {freshState} from '../src/learning.js';
import {createNovel,advanceNovel,canContinue,replanNovelPractice} from '../src/novel/story.mjs';
import {STORY_LENGTHS,arcForTurn,chapterLabel,ensureStoryArc,finalChapter,finishStory} from '../src/novel/story-arc.mjs';
import {handleNovelApi,prepareStoryTurn} from '../novel-api.mjs';

test('All story lengths reach an unextendable finale at the chosen chapter',()=>{
 for(const total of STORY_LENGTHS.filter(n=>n<=20)){
  const profile=freshState();let n=createNovel(profile,{length:total});
  const stage=[];
  for(let i=1;i<total;i++){
   n.completed=5;n.phase='action';
   stage.push(arcForTurn(n).stage);
   n=advanceNovel(n,n.scene,'Делаю ход.');
  }
  assert.deepEqual(stage.slice(-3),['converge','last-choice','finale']);
  assert.equal(finalChapter(n),true);
  assert.match(chapterLabel(n),new RegExp('Финал.*'+total+' из '+total));
  assert.equal(n.scene.tasks.length,0);
  assert.equal(n.scene.choices.length,0);
  assert.equal(n.scene.actionQuestion,undefined);
  assert.equal(canContinue(n),false);
  assert.throws(()=>advanceNovel(n,n.scene,'Ещё один ход'),/финал/);
  assert.throws(()=>finishStory(n),/дочитай/);
  n.beat=n.scene.beats.length-1;
  assert.equal(JSON.parse(JSON.stringify(finishStory(n))).phase,'ended');
  assert.equal(replanNovelPractice(n,profile),false);
 }
});
test('An old long save gets two chapters to finish, not a reset or an immediate cutoff',()=>{
 const n={chapter:38,history:[{action:'Выбираю помочь'}]};
 assert.equal(ensureStoryArc(n).total,41);
 assert.equal(arcForTurn(n).stage,'last-choice');
 assert.equal(ensureStoryArc(n,8).total,41);
 assert.equal(n.chapter,38);assert.equal(n.history.length,1);
});
test('Final turn does not require active courses',()=>{
 const p=freshState(),n=createNovel(p);
 n.chapter=8;n.phase='action';n.scene.tasks=[];
 assert.equal(canContinue(n),true);
 const {arc,plannedTasks,context}=prepareStoryTurn({action:'Я остаюсь.',novel:n,profile:p});
 assert.equal(arc.stage,'finale');assert.equal(plannedTasks.length,0);
 assert.equal('learning' in JSON.parse(context),false);
 assert.equal(p.curriculum.targetEvidence&&Object.keys(p.curriculum.targetEvidence).length,0);
});
test('Server requests a true ending, discards proposed continuation and rejects chapter after the end',async()=>{
 const p=freshState(),n=createNovel(p);
 n.chapter=8;n.completed=5;n.phase='action';
 let calls=0;
 const generate=async(_model,instructions,context)=>{
  calls++;assert.match(instructions,/последняя глава/);assert.equal(JSON.parse(context).arc.chapter,10);
  return JSON.stringify({id:'ending',title:'Рассвет',background:'station',weather:'clear',beats:[{speaker:'Нокс',text:'Всё прояснилось.'},{speaker:'Рассказчик',text:'Светает.'}],tasks:[{answers:['x']}],choices:['ещё'],actionQuestion:'Снова?',memory:{summary:'Готово',openThreads:['ещё']}});
 };
 const server=createServer((req,res)=>handleNovelApi(req,res,new URL(req.url,'http://127.0.0.1'),{generate}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const post=novel=>fetch('http://127.0.0.1:'+server.address().port+'/api/novel/continue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'Я остаюсь.',provider:'chatgpt',model:'fixture',profile:p,novel})});
  let r=await post(n);assert.equal(r.status,200);
  const {scene}=await r.json();assert.deepEqual(scene.tasks,[]);assert.deepEqual(scene.choices,[]);assert.deepEqual(scene.memory.openThreads,[]);assert.equal(scene.actionQuestion,undefined);
  r=await post(advanceNovel(n,scene,'Я остаюсь.'));assert.equal(r.status,409);assert.equal(calls,1);
 }finally{await new Promise(r=>server.close(r));}
});

test('An endless story ends three chapters after the writer says it is ready, or at the cap',()=>{
 const play=readyAt=>{
  const profile=freshState();let n=createNovel(profile,{length:21});
  while(!finalChapter(n)){
   n.completed=5;n.phase='action';
   n=advanceNovel(n,{...n.scene,closing:n.chapter+2===readyAt},'Делаю ход.');
  }
  return n.chapter+1;
 };
 assert.equal(play(12),15);
 assert.equal(play(0),30);
});
