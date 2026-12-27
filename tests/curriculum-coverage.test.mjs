import {test} from 'node:test';import assert from 'node:assert/strict';
import {listUnits,ensureCurriculum,addImportedUnit,addInterest,addGeneratedTopic,discardGeneratedTopic,hasUnfinishedGeneratedTopic,recordUnitAttempt,setUnitEnabled,renameUnit,nextSuggestion,planTasks} from '../src/novel/curriculum.mjs';
import {freshState} from '../src/learning.js';
const DAY=86400000,at=100*DAY;
const typed=(unit,item,task)=>({unitId:unit.id,itemId:item.id,taskId:task.id});
const select=(p,id)=>listUnits(p).forEach(u=>setUnitEnabled(p,u.id,u.id===id));
const see=(p,id,t=at)=>listUnits(p,t).find(u=>u.id===id);
const single=(p,title='10 слов')=>addInterest(p,{title,description:'Десять разных предметов.',items:[{label:'Вещи',kind:'vocabulary',tasks:['casa','rio','mesa','livro','janela','trem','carta','copo','porta','cadeira'].map((word,i)=>({prompt:'Предмет № '+i,answers:[word]}))}]});
const hit=(p,t,when,score=1,extra={})=>recordUnitAttempt(p,t,{correct:score===1,grade:{score},now:when,...extra});
test('1,000 repeats and alternative versions do not certify the other nine words; all ten really are assigned',()=>{
 const p=freshState(),u=single(p);select(p,u.id);const item=u.items[0],one=typed(u,item,item.tasks[0]);
 for(let k=0;k<1000;k++)hit(p,one,at+k);let v=see(p,u.id,at+3000);assert.equal(v.coverage.total,10);assert.equal(v.coverage.full,1);assert.equal(v.progress,4);assert.equal(v.coverage.mastered,0);
 hit(p,one,at+DAY);hit(p,one,at+4*DAY);v=see(p,u.id,at+4*DAY);assert.equal(v.progress,10);assert.equal(v.coverage.mastered,1);assert.equal(v.coverageTargets.filter(t=>t.status==='unseen').length,9);
 const nine=new Set();for(let k=0;k<9;k++){const [a]=planTasks(p,{unitId:u.id,count:1,now:at+4*DAY});assert.notEqual(a.taskId,one.taskId);nine.add(a.coverageId);hit(p,a,at+4*DAY);}
 assert.equal(nine.size,9);assert.equal(see(p,u.id,at+4*DAY).coverage.full,10);assert.ok(see(p,u.id,at+4*DAY).progress<100);
});
test('Portuguese form alternatives with the same proposition count once, not as independent new targets',()=>{
 const p=freshState(),u=addInterest(p,{title:'На вокзале',description:'Короткие реплики',items:[{label:'Ответить',tasks:[{prompt:'Я здесь.',answers:['Eu estou aqui.','Tô aqui.']},{prompt:'Подтверди своё присутствие.',answers:['Tô aqui.','Estou aqui.']},{prompt:'Я рядом с домом.',answers:['Eu estou perto de casa.']}]}]});
 const i=u.items[0],r=i.tasks.map(t=>typed(u,i,t));for(let k=0;k<1000;k++)hit(p,r[k%2],at+k);
 const v=see(p,u.id,at+5000);assert.equal(v.coverage.total,2);assert.equal(v.progress,20);assert.equal(v.coverage.full,1);
});
test('Half credit is genuinely half of the available milestone, never independently full or mastered. Prompted repeats stay uncredited.',()=>{
 const p=freshState(),u=single(p),i=u.items[0],t=typed(u,i,i.tasks[0]);
 for(let k=0;k<10;k++)hit(p,t,at+k,.5);let a=see(p,u.id,at).coverage;assert.equal(a.percent,2);assert.equal(a.full,0);assert.equal(a.partial,1);
 hit(p,t,at+DAY,.5);hit(p,t,at+4*DAY,.5);assert.equal(see(p,u.id,at+4*DAY).coverage.full,0);
 hit(p,t,at+4*DAY,1,{hinted:true});assert.equal(see(p,u.id,at+4*DAY).coverage.full,0);
 hit(p,t,at+4*DAY+1);assert.equal(see(p,u.id,at+4*DAY+1).progress,4);
 hit(p,t,at+5*DAY+1,.5);assert.equal(see(p,u.id,at+5*DAY+1).progress,5.5);assert.equal(see(p,u.id,at+5*DAY+1).coverage.mastered,0);
});
test('Each item requires three separated unassisted recalls; before then no completion or automatic continuation',()=>{
 const p=freshState(),u=single(p),i=u.items[0],all=i.tasks.map(t=>typed(u,i,t));select(p,u.id);
 for(const t of all)hit(p,t,at);assert.equal(see(p,u.id,at).progress,40);
 for(const t of all)hit(p,t,at+DAY);assert.equal(see(p,u.id,at+DAY).progress,70);
 for(const t of all.slice(0,9))hit(p,t,at+4*DAY);assert.equal(see(p,u.id,at+4*DAY).progress,97);assert.equal(nextSuggestion(p,at+4*DAY),null);
 hit(p,all[9],at+4*DAY);let v=see(p,u.id,at+4*DAY);assert.equal(v.progress,100);assert.equal(v.coverage.mastered,10);
 hit(p,all[9],at+4*DAY+1,0);assert.ok(see(p,u.id,at+4*DAY+1).progress<100);
 const q=JSON.parse(JSON.stringify(p));renameUnit(q,u.id,'Назвал иначе');setUnitEnabled(q,u.id,false);assert.ok(!recordUnitAttempt(q,all[9],{correct:true}));setUnitEnabled(q,u.id,true);assert.deepEqual(see(q,u.id,at+4*DAY+1).coverage,see(p,u.id,at+4*DAY+1).coverage);
});
test('v0.8 aggregate certification never turns into false proof of an entire list; only attested variant IDs migrate',()=>{
 const p=freshState(),u=single(p),i=u.items[0],c=ensureCurriculum(p);delete c.coverageVersion;delete c.targetEvidence;
 c.evidence[u.id+'/'+i.id]={attempts:1000,independent:999,retained:true,longRetained:true,variants:[i.tasks[0].id],due:at+5*DAY};
 const v=see(p,u.id);assert.equal(v.coverage.full,1);assert.equal(v.coverage.mastered,0);assert.equal(v.progress,4);assert.equal(v.coverageTargets.filter(t=>t.status==='unseen').length,9);
});
test('A PDF with usable bilingual entries creates tests for each item; unverified OCR words and unaligned metadata remain visibly reference-only',()=>{
 const p=freshState(),u=addImportedUnit(p,{title:'Unidade 26',description:'Comida',source:{kind:'pdf'},pages:[{page:1,title:'Comida',words:['pão — хлеб','queijo — cheese','folheto'],verbCandidates:['incerto'],constructions:['tomar café — пить кофе'],grammar:['Описание без задания']}],items:[]});
 const v=see(p,u.id);assert.equal(v.coverage.total,3);assert.equal(v.coverage.referenceOnly,3);assert.ok(v.sourceReferences.some(x=>x.kind==='candidate'&&x.text==='incerto'));assert.ok(v.coverageTargets.some(x=>x.label.includes('queijo')));assert.ok(v.coverageTargets.every(x=>x.page===1));
});
test('Every builtin source construction is represented; table forms/lexical diacritics are distinct and page-attributed',()=>{
 const units=listUnits(freshState());for(const u of units)for(const p of u.pages)for(const c of p.constructions){assert.ok(u.items.some(i=>i.tasks.some(t=>t.page===p.page&&t.sourceEntry===c)),c)}
 const u=units.find(u=>u.id==='u11'),forms=u.coverageTargets.filter(t=>t.kind==='verb-form'&&t.id.includes(':ter:'));assert.equal(forms.length,4);assert.ok(forms.some(t=>t.label.includes('eles têm')));assert.ok(forms.some(t=>t.label.includes('você tem')));
 assert.ok(units.find(u=>u.id==='u9').coverageTargets.some(t=>t.label.includes('ajudar')));
});
test('AI material requires explicit acceptance, equivalent proposals are not duplicated, disabled unfinished topics still block new proposals, discard cannot remove lessons',()=>{
 const p=freshState(),data={title:'В банке',description:'Попросить выписку',prompt:'Мне нужна выписка.',answers:['Preciso de um extrato.']};
 const a=addGeneratedTopic(p,data,at);assert.equal(a.source.kind,'ai');setUnitEnabled(p,a.id,false);assert.ok(hasUnfinishedGeneratedTopic(p,at));
 assert.throws(()=>addGeneratedTopic(p,{...data,title:'Atendimento'},at),/незавершённую/);assert.throws(()=>discardGeneratedTopic(p,'u1'));assert.equal(discardGeneratedTopic(p,a.id),true);
 const b=addGeneratedTopic(p,data,at);select(p,b.id);const [t]=planTasks(p,{unitId:b.id,count:1,now:at});for(const x of [at,at+DAY,at+4*DAY])hit(p,t,x);
 assert.equal(hasUnfinishedGeneratedTopic(p,at+4*DAY),false);assert.throws(()=>addGeneratedTopic(p,{...data,title:'Тот же ответ'},at+4*DAY),/уже/);
});
test('A PDF word with a structured English gloss and a reviewed exercise for the same answer has a single denominator',()=>{
 const p=freshState(),u=addImportedUnit(p,{title:'Words',pages:[{page:1,words:[{pt:'janela',en:'window'}]}],items:[{page:1,label:'Слово',tasks:[{prompt:'Переведи «окно».',answers:['janela']}]}]});
 assert.equal(see(p,u.id).coverage.total,1);assert.equal(see(p,u.id).coverage.referenceOnly,0);
});
