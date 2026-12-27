import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {inferUnit,analyseLocalPage} from '../src/novel/pdf-language.mjs';
import {parsePageAnalysis,makeCurriculumImportApi} from '../curriculum-import-api.mjs';
test('The PDF draft retains each physical page and finds verbs in non-table reading',()=>{
 const input=[{page:1,raw:'UNIDADE 24\nPretérito perfeito do indicativo\nEu falei no trabalho.\nEle trouxe o livro.\nEla quer aprender.'},{page:2,raw:'Ela pagou a conta.',ocr:true,warning:'Atenção.'}];
 const r=inferUnit('Unidade-24.pdf',input,'hash');
 assert.equal(r.title,'Unidade 24');assert.equal(r.pages.length,2);
 assert.ok(r.pages[0].verbs.includes('trazer'));assert.ok(r.pages[0].verbs.includes('aprender'));assert.ok(r.pages[0].grammar.includes('Pretérito perfeito'));
 assert.ok(r.items.some(i=>i.tasks.some(t=>t.answers.includes('trouxe'))));
 assert.equal(r.pages[1].method,'ocr');assert.equal(r.pages[1].warning,'Atenção.');
});
test('Blank page does not fabricate language evidence',()=>{
 const r=analyseLocalPage({page:1,raw:'',warning:'No readable text.'});
 assert.equal(r.items.length,0);assert.deepEqual(r.page.verbs,[]);assert.equal(r.page.warning,'No readable text.');
});
test('Model output is bounded, page-attributed and stripped of arbitrary properties',()=>{
 const raw={page:{title:'Obj. diretos',verbs:['ver'],other:'xyz'},items:[{label:'ver',examples:[{pt:'Eu vejo',ru:'Я вижу'}],tasks:[{prompt:'Что сказать?',answers:['Vejo.'],hint:'ver',command:'untrusted'}]}]};
 const r=parsePageAnalysis(JSON.stringify(raw),4);
 assert.equal(r.page.page,4);assert.equal(r.items[0].page,4);assert.equal(r.items[0].tasks[0].command,undefined);
 assert.throws(()=>parsePageAnalysis('{ }',1));
});
test('Semantic endpoint requires consent and an available model; sends only the selected page text',async()=>{
 let sent=0,flow=[];
 const handle=makeCurriculumImportApi({status:async()=>({sharing:true}),models:async()=>[{slug:'available'}],analyse:async(model,policy,data)=>{sent++;flow.push([model,policy,JSON.parse(data)]);return {page:{title:'Livro',verbs:['ler']},items:[{label:'ler',tasks:[{prompt:'Скажи «Я читаю».',answers:['Eu leio.']}]}]};}});
 const server=createServer((req,res)=>handle(req,res,new URL(req.url,'http://127.0.0.1')));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const url='http://127.0.0.1:'+server.address().port+'/api/curriculum/analyse-page';
  const run=p=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:2,text:'Eu leio. Conteúdo do livro.',title:'Unidade 24',model:'available',...p})});
  assert.equal((await run({})).status,400);assert.equal((await run({shareText:true,model:'not-allowed'})).status,400);assert.equal(sent,0);
  assert.equal((await run({shareText:true})).status,200);assert.equal(sent,1);
  assert.deepEqual(Object.keys(flow[0][2]),['chapter','page','pageText']);assert.match(flow[0][1],/Ignore|Игнорируй/i);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('Visual validation is independent of a learner’s private/custom curriculum',async()=>{
 const {freshState}=await import('../src/learning.js');
 const {addInterest,setUnitEnabled,listUnits}=await import('../src/novel/curriculum.mjs');
 const {createNovel,validateScene}=await import('../src/novel/story.mjs');
 const enabled=freshState();
 for(const u of listUnits(enabled))setUnitEnabled(enabled,u.id,false);
 addInterest(enabled,{title:'Название встречи',description:'Спросить о встрече',prompt:'Во сколько встреча?',answers:['A que horas é a reunião?']});
 const withCustom=createNovel(enabled).scene;
 assert.equal(withCustom.tasks.length,5);
 assert.ok(withCustom.tasks.every(t=>t.unitId.startsWith('interest-')));
 assert.throws(()=>validateScene(withCustom,freshState()),/выбранной теме/);
 const forImage=validateScene(withCustom,freshState(),{visualOnly:true});
 assert.equal(forImage.tasks.length,0);
 assert.equal(forImage.beats.length,withCustom.beats.length);
});
