import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState} from '../src/learning.js';
import {addInterest,setUnitEnabled,listUnits,planTasks,recordUnitAttempt} from '../src/novel/curriculum.mjs';
const day=86400000;
test('a thousand correct repeats cannot hide nine out of ten untested words',()=>{
 const profile=freshState();for(const u of listUnits(profile))setUnitEnabled(profile,u.id,false);
 const words=['casa','mesa','livro','água','praia','rua','pão','jardim','ruído','escola'];
 const u=addInterest(profile,{title:'Десять разных слов',description:'Десять слов для проверки охвата',items:[{label:'Бытовые слова',kind:'vocabulary',tasks:words.map((a,i)=>({prompt:'Напиши слово '+(i+1),answers:[a]}))}]});
 const [task]=planTasks(profile,{unitId:u.id,count:1,now:0});
 for(let i=0;i<1000;i++)recordUnitAttempt(profile,task,{score:1,now:(i+1)*day});
 const view=listUnits(profile,1000*day).find(x=>x.id===u.id);
 assert.equal(view.coverage.total,10);assert.equal(view.coverage.mastered,1);assert.equal(view.progress,10);
 const next=planTasks(profile,{unitId:u.id,count:5,now:1000*day});
 assert.ok(next.every(t=>t.answers[0]!==task.answers[0]));
});
