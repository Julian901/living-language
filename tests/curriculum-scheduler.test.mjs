import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState} from '../src/learning.js';
import {listUnits,setUnitEnabled,planTasks,recordUnitAttempt,nextSuggestion,dismissSuggestion,addImportedUnit,gradeTask} from '../src/novel/curriculum.mjs';
import {prepareStoryTurn} from '../novel-api.mjs';
import {createNovel,validateScene} from '../src/novel/story.mjs';
const DAY=86400000;
const only=(p,id)=>listUnits(p).forEach(u=>setUnitEnabled(p,u.id,u.id===id));
test('Curriculum evidence requires independent answers spread across days',()=>{
 const p=freshState();only(p,'u7');const now=20*DAY;
 const [t]=planTasks(p,{count:1,now});recordUnitAttempt(p,t,{correct:true,hinted:true,now});
 assert.equal(listUnits(p,now).find(u=>u.id==='u7').progress,0);
 for(let i=0;i<5;i++)recordUnitAttempt(p,t,{correct:true,now:now+1000+i});
 const score=listUnits(p,now+2000).find(u=>u.id==='u7').items.find(x=>x.id===t.itemId);
 assert.ok(score.progress>0&&score.progress<80);
 assert.equal(nextSuggestion(p,now+2000),null);
 assert.equal(gradeTask('Ontem ela pode ir.',{unitId:'u14',answers:['Ontem ela pôde ir.']}),false);
});
test('Only selected topics may shape a story and suggested topics are not auto-added',()=>{
 const p=freshState();only(p,'u7');const novel=createNovel(p),initial=listUnits(p).length;
 const {plannedTasks,context}=prepareStoryTurn({action:'Pergunto primeiro.',novel,profile:p});
 assert.equal(plannedTasks.length,5);
 assert.ok(plannedTasks.every(t=>t.unitId==='u7'));
 assert.deepEqual(JSON.parse(context).learning.selected.map(u=>u.id),['u7']);
 const contaminated={...novel.scene,tasks:[{unitId:'u9',itemId:'unknown',answers:['fabricated']} ]};
 const checked=validateScene(contaminated,p,{plannedTasks});
 assert.ok(checked.tasks.every(t=>t.unitId==='u7'&&!t.answers.includes('fabricated')));
 assert.equal(listUnits(p).length,initial);
 assert.equal(dismissSuggestion(p),false);
});
test('Same PDF data under a different name cannot pollute the catalogue',()=>{
 const p=freshState();
 const unit={title:'Unidade 24',description:'Exemplo de prova',source:{kind:'pdf',filename:'Unit24.pdf',sha256:'a'.repeat(64)},items:[{label:'Dizer a hora',tasks:[{prompt:'Скажи: Уже восемь.',answers:['Já são oito.']}]}]};
 const first=addImportedUnit(p,unit);
 assert.ok(listUnits(p).some(x=>x.id===first.id&&x.enabled));
 assert.throws(()=>addImportedUnit(p,{...unit,title:'Outro nome'}),/базе/);
});
