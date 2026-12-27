import test from 'node:test';
import assert from 'node:assert/strict';
import {doorEvent,frameCueCrossing,planScene} from '../src/novel/visual-plan.mjs';
import {regionsFor} from '../src/novel/regions.mjs';
const B=text=>({speaker:'Рассказчик',text});
const scene=(beats,variants,canonical=true)=>({id:'context',title:'Детали сцены',background:'station',weather:'rain',beats:beats.map(B),visuals:{policy:2,basePrompt:'Keep one camera.',variants,...(canonical?{canonical:'station-nox-v1'}:{})}});
const v=(id,beat,anchor,layer,subject,state,regions=regionsFor('face'))=>({id,beat,anchor,layer,subject,state,regions,editPrompt:'One anchored visual edit'});
test('Actual door actions are distinct from wishes, refusals, requests and nearby nouns',()=>{
 for(const line of ['Не открывай дверь.','Нокс хотел открыть дверь.','Дверь не открылась.','Если дверь откроется, то войдём.','Нокс сказал: «Дверь открылась».','Нокс открыл окно у двери.','Дверь открылась?'])assert.equal(doorEvent(line),undefined,line);
 for(const [line,state] of [['Нокс помолчал. Дверь открылась.','open'],['Нокс закрыл старую дверь.','closed'],['Нокс не ответил, и дверь с треском распахнулась.','open'],['Нокс молча закрывает дверь.','closed']])assert.equal(doorEvent(line)?.state,state,line);
});
test('Use the approved persistent door over an emotion, reveal it only at the narrated phrase',()=>{
 const line='Нокс отпрянул. Затем дверь открылась, и в зал ворвался ветер.';
 const p=planScene(scene([line,'Он спокойно говорит.','Нокс закрыл дверь.'],[v('reaction',0,'Нокс отпрянул','character','nox','startled')]));
 assert.equal(p.beatStartFrames[0],'base');
 assert.equal(p.frames[1].patch,'station-door-open');
 assert.equal(p.frames[1].id,p.beatFrames[1]);
 assert.equal(p.endStates['world:door'].state,'closed');
 assert.equal(p.generationCount,0);
 const cue=p.frameCues[0];
 const at=line.indexOf(cue.anchor)+cue.anchor.length;
 assert.equal(frameCueCrossing(cue,line,0,at-1),false);
 assert.equal(frameCueCrossing(cue,line,at-1,at),true);
 assert.equal(frameCueCrossing(cue,line,at,line.length),false);
});
test('Reject unanchored or ambient requests and preserve stable objects on a new masked edit',()=>{
 const p=planScene(scene(['Начался дождь.','Нокс открыл дверь.','Нокс отпрянул.','Нокс резко улыбнулся.','Нокс сказал, что пора.'],[
  v('rain',0,'Начался дождь','world','weather','rain'),
  v('jump',2,'Нокс отпрянул','character','nox','startled'),
  v('smile',3,'Нокс резко улыбнулся','character','nox','happy'),
  v('speech',4,'Нокс сказал','character','nox','furious'),
 ]));
 assert.equal(p.beatFrames[0],'base');
 assert.equal(p.generationCount,1);
 assert.equal(p.frames.find(x=>x.id==='jump').protectedRegions.length,regionsFor('door').length);
 assert.ok(!p.frames.some(x=>['smile','speech'].includes(x.id)));
 assert.equal(p.continuationFrame,p.beatFrames[1]);
});
test('The modern plan limits FLUX to two fresh edits; same-state and invented requests do not add frames',()=>{
 const lines=['Лампа погасла.','Книга раскрылась.','Чашка разбилась.','Камера осталась на месте.'];
 const p=planScene(scene(lines,[
  v('lamp',0,'Лампа погасла','world','lamp','off'),
  v('book',1,'Книга раскрылась','world','book','open'),
  v('cup',2,'Чашка разбилась','world','cup','broken'),
  v('fiction',3,'Нокс рассмеялся','character','nox','laugh'),
 ],false));
 assert.deepEqual(p.frames.map(f=>f.id),['base','lamp','book']);
 assert.equal(p.decisions.at(-1).reason,'visual-budget');
});
